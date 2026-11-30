// One durable history write carries both the count and its replay watermark.
export function mergeWidgetCounts(history,entries,owner){
 const rows=JSON.parse(JSON.stringify(Array.isArray(history)?history:[])),acks=[];
 for(const event of entries||[]){const s=event.selection;if(event.owner!==owner||!s||typeof s.sessionId!=='string'||!s.sessionId||typeof event.id!=='string'||!Number.isSafeInteger(event.total)||event.total<0||event.total>1000000)continue;
  let row=rows.find(r=>r.sessionId===s.sessionId);if(!row){row={id:String(s.id||'free'),title:String(s.title||'Serbest Zikir').slice(0,100),target:Math.max(0,Number(s.target)||0),sessionId:s.sessionId,startedAt:s.startedAt||new Date().toISOString(),count:0,status:'active'};rows.unshift(row);}
  const marks=row.widgetApplied&&typeof row.widgetApplied==='object'?row.widgetApplied:{};const previous=Number(marks[event.id])||0,delta=Math.max(0,event.total-previous);row.widgetApplied={...marks,[event.id]:Math.max(previous,event.total)};
  if(delta){row.count=(Number(row.count)||0)+delta;row.updatedAt=new Date().toISOString();if(row.target>0&&row.count>=row.target){row.status='completed';row.completedAt=row.updatedAt;}}
  acks.push({id:event.id,total:event.total});
 }
 return {history:rows,acks};
}
