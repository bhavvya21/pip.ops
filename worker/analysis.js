export function parseCsv(input){
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<input.length;i++){const ch=input[i];if(ch==='"'){if(quoted&&input[i+1]==='"'){cell+='"';i++;}else if(!cell||quoted)quoted=!quoted;else cell+=ch;}else if(ch===','&&!quoted){row.push(cell);cell='';}else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&input[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell='';}else cell+=ch;}
 if(quoted)throw new Error('CSV has an unclosed quoted field.');row.push(cell);if(row.some(x=>x.trim()))rows.push(row);if(!rows.length)throw new Error('CSV is empty.');
 const headers=rows.shift().map(h=>h.replace(/^\uFEFF/,'').trim());if(new Set(headers).size!==headers.length||headers.some(x=>!x))throw new Error('CSV headers must be unique and nonempty.');if(rows.length>10000)throw new Error('CSV is limited to 10,000 rows.');
 return {headers,rows:rows.map((r,i)=>{if(r.length!==headers.length)throw new Error(`CSV row ${i+2} has ${r.length} columns; expected ${headers.length}.`);return Object.fromEntries(headers.map((h,j)=>[h,r[j].trim()]));})};
}
export function analyzeDocuments(docs){
 const tables=[];let refunds=null;
 for(const doc of docs.filter(d=>d.kind==='CSV')){
  const parsed=parseCsv(doc.content);const numeric=[];
  for(const h of parsed.headers){const cells=parsed.rows.map(r=>r[h]).filter(x=>x!=='');if(cells.length&&cells.every(v=>Number.isFinite(Number(v)))){const values=cells.map(Number);numeric.push({column:h,count:values.length,sum:values.reduce((a,b)=>a+b,0),min:Math.min(...values),max:Math.max(...values),mean:values.reduce((a,b)=>a+b,0)/values.length});}}
  tables.push({source:doc.id,name:doc.name,rows:parsed.rows.length,columns:parsed.headers,numeric});
  if(!refunds&&['period','reason','count'].every(h=>parsed.headers.includes(h))){
   const grouped=new Map();for(const r of parsed.rows){const n=Number(r.count);if(!['previous','current'].includes(r.period)||!r.reason||r.count===''||!Number.isSafeInteger(n)||n<0||n>1e9)throw new Error(`${doc.name}: refund rows require previous/current, a reason, and a nonnegative integer count.`);const item=grouped.get(r.reason)||{reason:r.reason,previous:0,current:0};item[r.period]+=n;grouped.set(r.reason,item);}
   const reasons=[...grouped.values()].sort((a,b)=>(b.current-b.previous)-(a.current-a.previous));const previous=reasons.reduce((s,r)=>s+r.previous,0),current=reasons.reduce((s,r)=>s+r.current,0);
   refunds={previous,current,change:previous?Math.round((current-previous)/previous*100):null,reasons,source:doc.id,name:doc.name,sample:!!doc.sample};
  }
 }
 return {tables,refunds,documents:docs.length,characters:docs.reduce((s,d)=>s+d.content.length,0)};
}
export function retrieve(prompt,docs){
 const words=[...new Set(prompt.toLowerCase().match(/[a-z0-9]{3,}/g)||[])];let pieces=[];
 for(const d of docs){for(let i=0;i<d.content.length;i+=1400){const text=d.content.slice(i,i+1600);const score=words.reduce((s,w)=>s+(text.toLowerCase().includes(w)?1:0),0);pieces.push({id:d.id,name:d.name,offset:i,text,score});}}
 return pieces.sort((a,b)=>b.score-a.score).slice(0,10);
}
export function factualReport(metrics,evidence){
 const r=metrics.refunds;let text=r?`The selected CSV contains ${r.previous} refunds in the previous period and ${r.current} in the current period. ${r.change===null?'A percentage change cannot be calculated because the baseline is zero.':`The change is ${r.change}%.`} Source: ${r.name} [${r.source}].\n\n${r.reasons.length?`${r.reasons[0].reason} has the largest change in count. `:''}Counts are not refund rates; total orders are not included. The data alone does not establish why refunds changed.`:`Analyzed ${metrics.documents} selected documents and ${metrics.tables.length} CSV tables. ${metrics.tables.map(t=>`${t.name}: ${t.rows} rows, ${t.columns.length} columns [${t.source}].`).join(' ')}`;
 if(!r)text+='\n\nNumerical summaries and retrieved excerpts are shown below. Free-form interpretation requires AI configuration; no generated interpretation is presented.';
 return text;
}
