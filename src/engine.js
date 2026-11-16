export const agents = [
 {name:'Pip',role:'Supervisor',color:'green',icon:'spark',description:'Turns your question into a clear plan and coordinates the team.'},
 {name:'Scout',role:'Research agent',color:'blue',icon:'search',description:'Finds relevant documents and keeps every claim tied to evidence.'},
 {name:'Dot',role:'Data analyst',color:'purple',icon:'chart',description:'Calculates trends, compares periods, and investigates anomalies.'},
 {name:'Sage',role:'Policy specialist',color:'orange',icon:'shield',description:'Checks procedures and flags actions that need your approval.'},
 {name:'Clover',role:'Reviewer',color:'pink',icon:'check',description:'Reviews findings and prepares a concise, actionable report.'}
];
export const sampleDocs = [
 {id:'DOC-001',name:'refunds_october.csv',kind:'CSV',size:'12 rows',content:'period,reason,count\nprevious,Delivery delays,18\ncurrent,Delivery delays,42\nprevious,Product quality,12\ncurrent,Product quality,17\nprevious,Wrong item,8\ncurrent,Wrong item,9\nprevious,Changed mind,7\ncurrent,Changed mind,8\nprevious,Billing issues,5\ncurrent,Billing issues,6\nprevious,Other,4\ncurrent,Other,6'},
 {id:'DOC-002',name:'customer_complaints.txt',kind:'TXT',size:'4 excerpts',content:'TICKET-104: My order arrived nine days late. I would like a refund.\nTICKET-118: Delivery date changed three times.\nTICKET-125: The item arrived damaged.\nTICKET-132: I received the wrong size.'},
 {id:'DOC-003',name:'refund_policy.txt',kind:'TXT',size:'1 policy',content:'Refunds require a support review and human authorization. Delivery delays beyond seven days may qualify. Never send customer communications or modify CRM records without explicit human approval.'}
];
export function analyze(docs){
 const csv=docs.find(d=>d.kind==='CSV'&&d.content.startsWith('period,reason,count'));
 const rows=(csv?.content||sampleDocs[0].content).trim().split(/\r?\n/).slice(1).map(line=>{const [period,reason,n]=line.split(',');return {period,reason,count:Number(n)}}).filter(r=>['previous','current'].includes(r.period)&&r.reason&&Number.isFinite(r.count)&&r.count>=0);
 const reasons=[...new Set(rows.map(r=>r.reason))].map(reason=>({reason,previous:rows.filter(r=>r.reason===reason&&r.period==='previous').reduce((s,r)=>s+r.count,0),current:rows.filter(r=>r.reason===reason&&r.period==='current').reduce((s,r)=>s+r.count,0)})).sort((a,b)=>(b.current-b.previous)-(a.current-a.previous));
 const previous=reasons.reduce((s,r)=>s+r.previous,0),current=reasons.reduce((s,r)=>s+r.current,0);
 return {previous,current,change:previous?Math.round((current-previous)/previous*100):null,reasons,source:csv?.id||'DOC-001',sample:!csv||csv.id==='DOC-001'};
}
export function makeRun(prompt,docs){
 const data=analyze(docs);const now=new Date().toISOString();
 const related=/refund|complaint|deliver|return/i.test(prompt);
 return {id:crypto.randomUUID(),title:prompt,created:now,status:related?'Needs approval':'Complete',mode:'demo',data,related,steps:agents.map((a,i)=>({agent:a.name,role:a.role,status:'Complete',latency:[120,210,80,90,160][i],tool:['planner','document.search','refund.aggregate','policy.check','report.review'][i],output:[`Plan: retrieve evidence, calculate refund trends, check policy, review findings.`,`${docs.length} documents available. Evidence uses ${data.source}.`,`${data.previous} → ${data.current} refunds. Counts calculated from CSV.`, 'Customer communications and record changes require approval.',related?'Report prepared; causal claims require further investigation.':'Demo is scoped to refund analysis. No conclusions drawn for this request.'][i]})),actions:related?[{id:crypto.randomUUID(),title:'Request a delivery-delay investigation',description:'Draft an internal operations follow-up using the refund evidence. This demo records your decision; it does not send a message.',status:'pending'}]:[],cost:0};
}
export function decide(run,id,decision){if(!['approved','rejected'].includes(decision))throw Error('Invalid decision');return {...run,actions:run.actions.map(a=>a.id===id&&a.status==='pending'?{...a,status:decision,decided:new Date().toISOString()}:a),status:'Complete'};}
