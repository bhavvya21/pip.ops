import os
os.environ['PIP_API_TOKEN']='test-workspace-token-long-enough'
os.environ['DATABASE_URL']='sqlite:///./test-pip.db'
os.environ['PIP_MODE']='demo'
from fastapi.testclient import TestClient
from backend.main import app
from backend.tools import aggregate_refunds

def test_metrics_and_query_injection_is_data():
    result=aggregate_refunds([dict(id='test',kind='CSV',content="period,reason,count\nprevious,'); DROP TABLE refunds; --,2\ncurrent,'); DROP TABLE refunds; --,5")])
    assert result['previous']==2 and result['current']==5
    assert result['change']==150

def test_auth_approval_and_persistence():
    headers={'Authorization':'Bearer '+os.environ['PIP_API_TOKEN']}
    with TestClient(app) as c:
        assert c.get('/api/runs').status_code in (401,403)
        assert c.get('/api/runs',headers={'Authorization':'Bearer wrong'}).status_code==401
        response=c.post('/api/runs',json={'prompt':'Analyze refunds'},headers=headers)
        assert response.status_code==200,response.text
        run=response.json()
        assert run['data']['current']==88
        assert len(run['steps'])==5
        assert run['actions'][0]['status']=='pending'
        path=f"/api/runs/{run['id']}/actions/{run['actions'][0]['id']}"
        approved=c.post(path,json={'decision':'approved'},headers=headers)
        assert approved.status_code==200
        assert approved.json()['status']=='Complete'
        assert len(approved.json()['audit'])==1
        assert c.post(path,json={'decision':'approved'},headers=headers).status_code==200
        assert c.post(path,json={'decision':'rejected'},headers=headers).status_code==409
        assert c.get('/api/runs/'+run['id'],headers=headers).json()['actions'][0]['status']=='approved'
        assert c.post('/api/runs',json={'prompt':'refunds','documents':[dict(id='x',name='bad.csv',kind='CSV',content='period,reason,count\ncurrent,Quality,-3')]},headers=headers).status_code==422
