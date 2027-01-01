(()=>{
Object.defineProperty(document,'cookie',{get:()=>'',set:()=>{}});
const data=['Avery Lake','Ellis Pine','Jules Hall','Sam West','Taylor Lane','Reese Hill','Alex Shore','Cameron Oak'].map((n,i)=>({patientId:101+i,demographics:{patient_first_name:n.split(' ')[0],patient_last_name:n.split(' ')[1],age:35+i*5,sex:i%2?'Female':'Male'}}));
const store=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}})
class Local extends EventTarget{
 open(method,url){this.responseURL=url;this.readyState=1}
 abort(){} setRequestHeader(){}getAllResponseHeaders(){return 'content-type: application/json'}getResponseHeader(){return 'application/json'}
 send(body){let u=this.responseURL.split('?')[0],q=JSON.parse(body||'{}').query||'',n=+(q.match(/(?:over|above|older than|age|>)\s*(\d{1,2})\b/i)||[])[1]||0;
 let rows=data.filter(p=>p.demographics.age>n);
 let response={ok:true,status:'ok',patients:data,pagination:{page:1,limit:8,total:8,pages:1},notes:[],patient:data.find(p=>u.endsWith('/'+p.patientId)),data:rows,totalFound:rows.length,returnedCount:rows.length,rawCount:rows.length,summary:'Synthetic sample · age above '+n+' · '+rows.length+' results',intent:'population',query:{collection:'patients',filter:{age:{$gt:n}}}};
 if(u.endsWith('/preview'))Object.assign(response,{action:'preview',planToken:'demo',queryPreview:{description:'Offline example. Only the age threshold is applied to eight fictional records. Other criteria are ignored.',collection:'patients',filter:{age:{$gt:n}}}});
 this.status=200;this.statusText='OK';this.readyState=4;this.responseText=JSON.stringify(response);this.response=this.responseType==='json'?response:this.responseText;setTimeout(()=>this.dispatchEvent(new Event('load')),90)}
}window.XMLHttpRequest=Local
})()
