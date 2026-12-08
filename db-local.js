(function(){
  if(window.claude)return;
  const KEY="cics_local_db_v1",COLS=["submissions","updates","followups"],subs=[];
  let data={};try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
  const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
  const notify=c=>subs.filter(s=>s.c==c).forEach(s=>s.f());
  const copy=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const newId=()=>"d"+Date.now()+Math.random().toString(36).slice(2,6);
  const snap=c=>{const o=data[c]||{},docs=Object.keys(o).map(id=>({id,exists:true,data:()=>copy(o[id])}));return{docs,size:docs.length,empty:!docs.length}};
  function docRef(c,id){return{id,path:c+"/"+id,
    async get(){const v=(data[c]||{})[id];return{id,exists:v!==undefined,data:()=>copy(v)}},
    async set(d){const bucket=data[c]=data[c]||{},had=Object.prototype.hasOwnProperty.call(bucket,id),prev=bucket[id];bucket[id]=copy(d);try{save()}catch(e){if(had)bucket[id]=prev;else delete bucket[id];throw e}notify(c)},
    async delete(){const bucket=data[c]||{},had=Object.prototype.hasOwnProperty.call(bucket,id),prev=bucket[id];if(had)delete bucket[id];try{save()}catch(e){if(had)bucket[id]=prev;throw e}notify(c)}}}
  function col(c){return{
    async get(){return snap(c)},
    onSnapshot(f){const s={c,f:()=>f(snap(c))};subs.push(s);setTimeout(s.f,0);return()=>{const i=subs.indexOf(s);if(i>-1)subs.splice(i,1)}},
    doc:id=>docRef(c,id||newId()),
    async add(d){const r=docRef(c,newId());await r.set(d);return r}}}
  const db={collection:col,doc:p=>{const [c,id]=p.split("/");return docRef(c,id)}};
  const user={canEdit:async()=>true};
  const downloads={save:async({filename,data:d})=>{const a=document.createElement("a");a.href=URL.createObjectURL((d instanceof Blob?d:new Blob([d],{type:"text/csv"})));a.download=filename;document.body.appendChild(a);a.click();a.remove()}};
  window.addEventListener("storage",e=>{if(e.key==KEY){try{data=JSON.parse(e.newValue)||{}}catch(x){data={}}COLS.forEach(notify)}});
  const assets={upload:async b=>{const u=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});return{id:u,url:u,sizeBytes:b.size,contentType:b.type}}};
  window.claude={use:async n=>n=="db"?db:n=="user"?user:n=="downloads"?downloads:n=="assets"?assets:null};
})();
