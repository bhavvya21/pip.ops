import hashlib
import os
import secrets
from contextlib import asynccontextmanager
from typing import Literal
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from . import store
from .graph import execute

@asynccontextmanager
async def lifespan(app):
    if len(os.getenv('PIP_API_TOKEN',''))<20:
        raise RuntimeError('Set PIP_API_TOKEN to a random token of at least 20 characters')
    store.initialize()
    yield

app=FastAPI(title='Pip Operations API',lifespan=lifespan)
app.add_middleware(CORSMiddleware,allow_origins=os.getenv('PIP_CORS_ORIGINS','http://localhost:5173,http://127.0.0.1:5173').split(','),allow_methods=['GET','POST'],allow_headers=['Authorization','Content-Type'])
bearer=HTTPBearer()

def owner(credentials:HTTPAuthorizationCredentials=Depends(bearer)):
    expected=os.getenv('PIP_API_TOKEN','')
    if not expected or not secrets.compare_digest(credentials.credentials,expected):
        raise HTTPException(401,'Invalid workspace token')
    return hashlib.sha256(expected.encode()).hexdigest()[:24]

class Document(BaseModel):
    id:str=Field(max_length=100)
    name:str=Field(max_length=255)
    kind:Literal['CSV','TXT','MD']
    content:str=Field(max_length=1_000_000)
    size:str=''

class RunRequest(BaseModel):
    prompt:str=Field(min_length=3,max_length=4000)
    documents:list[Document]=Field(default_factory=list,max_length=30)

class Decision(BaseModel):
    decision:Literal['approved','rejected']

@app.get('/api/health')
def health(workspace=Depends(owner)):
    return {'status':'ok','mode':os.getenv('PIP_MODE','demo')}

@app.get('/api/runs')
def runs(workspace=Depends(owner)):
    return store.list_runs(workspace)

@app.post('/api/runs')
async def create_run(request:RunRequest,workspace=Depends(owner)):
    if sum(len(d.content) for d in request.documents)>2_000_000:
        raise HTTPException(413,'Combined documents exceed 2 MB')
    try:
        result=await execute(request.prompt,[d.model_dump() for d in request.documents])
        result['documents']=[d.model_dump() for d in request.documents]
        return store.save_run(workspace,result)
    except ValueError as exc:
        raise HTTPException(422,str(exc)) from exc
    except Exception as exc:
        import logging
        logging.getLogger('pip').exception('Workflow failed')
        raise HTTPException(503,'Workflow failed or timed out. No external action was executed. Check server logs.') from exc

@app.get('/api/runs/{run_id}')
def run(run_id:str,workspace=Depends(owner)):
    result=store.get_run(workspace,run_id)
    if result is None:raise HTTPException(404,'Run not found')
    return result

@app.post('/api/runs/{run_id}/actions/{action_id}')
def decide(run_id:str,action_id:str,request:Decision,workspace=Depends(owner)):
    try:return store.decide_action(workspace,run_id,action_id,request.decision)
    except KeyError as exc:raise HTTPException(404,'Run or action not found') from exc
    except ValueError as exc:raise HTTPException(409,str(exc)) from exc
