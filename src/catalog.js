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

