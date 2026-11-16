import os
from sqlalchemy import create_engine, Column, String, JSON, select
from sqlalchemy.orm import declarative_base, Session

Base = declarative_base()

class Run(Base):
    __tablename__ = 'runs'
    id = Column(String, primary_key=True)
    owner = Column(String, nullable=False, index=True)
    payload = Column(JSON, nullable=False)

engine = create_engine(os.getenv('DATABASE_URL', 'sqlite:///./pip.db'))

def initialize():
    Base.metadata.create_all(engine)

def save_run(owner, payload):
    with Session(engine) as session, session.begin():
        session.add(Run(id=payload['id'], owner=owner, payload=payload))
    return payload

def list_runs(owner):
    with Session(engine) as session:
        return sorted([r.payload for r in session.scalars(select(Run).where(Run.owner==owner))],key=lambda r:r['created'],reverse=True)

def get_run(owner, run_id):
    with Session(engine) as session:
        r = session.scalar(select(Run).where(Run.id==run_id, Run.owner==owner))
        return r.payload if r else None

def decide_action(owner, run_id, action_id, decision):
    from datetime import datetime, timezone
    from copy import deepcopy
    with Session(engine) as session, session.begin():
        row = session.scalar(select(Run).where(Run.id==run_id,Run.owner==owner).with_for_update())
        if row is None:
            raise KeyError('Run not found')
        payload = deepcopy(row.payload)
        action = next((a for a in payload['actions'] if a['id']==action_id), None)
        if action is None:
            raise KeyError('Action not found')
        if action['status'] != 'pending':
            if action['status'] == decision:
                return payload
            raise ValueError('Decision already finalized')
        action.update(status=decision, decided=datetime.now(timezone.utc).isoformat())
        payload['status'] = 'Needs approval' if any(a['status']=='pending' for a in payload['actions']) else 'Complete'
        payload.setdefault('audit',[]).append(dict(action_id=action_id,decision=decision,at=action['decided'],actor=owner))
        # Decision records only. Adding an external dispatcher requires an idempotent outbox.
        row.payload = payload
        return payload
