"""Paired tool baseline vs graph. Optional LLM synthesis is the same for both."""
import asyncio
import json
import time
from .graph import execute, model_text, live
from .tools import aggregate_refunds, retrieve_documents, SAMPLE_CSV

async def main():
    cases=[('Why did refunds increase?',SAMPLE_CSV),('Analyze refunds','period,reason,count\nprevious,Late,0\ncurrent,Late,5'),('Review refund changes','period,reason,count\nprevious,Quality,20\ncurrent,Quality,10')]
    results=[]
    for title,csv in cases:
        docs=[dict(id='fixture',name='fixture.csv',kind='CSV',content=csv)]
        expected=aggregate_refunds(docs)
        for mode in ['single','multi']:
            start=time.perf_counter()
            try:
                if mode=='multi':
                    report=await execute(title,docs)
                else:
                    data=aggregate_refunds(docs)
                    evidence=retrieve_documents(title,docs)
                    tokens={'input':0,'output':0}
                    if live():
                        _,tokens=await model_text('Summarize supplied evidence and metrics. Cite source IDs. Distinguish association from cause. Propose an internal investigation only.',dict(question=title,evidence=evidence,metrics=data))
                    report=dict(data=data,tokens=tokens,actions=[{'status':'pending'}],steps=[])
                results.append(dict(case=title,mode=mode,completed=report['data']==expected,latency_ms=round((time.perf_counter()-start)*1000),tokens=report['tokens'],tool_failures=sum(len(s.get('failures',[])) for s in report['steps']),interventions=len(report['actions']),error=None))
            except Exception as exc:
                results.append(dict(case=title,mode=mode,completed=False,latency_ms=round((time.perf_counter()-start)*1000),error=type(exc).__name__))
    print(json.dumps({'note':'Small synthetic refund fixtures, not an enterprise accuracy benchmark. single uses the same tools in a direct pipeline; multi adds graph coordination and policy/review stages. Demo has no model calls.', 'results':results},indent=2))

if __name__=='__main__':asyncio.run(main())
