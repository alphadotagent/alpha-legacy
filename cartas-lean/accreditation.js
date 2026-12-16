const expected=['name','first_name','last_name','email','phone_number','numero_azar','animo_inicial','animo_inicial_pct','motivacion','palabra_azar','checkin_local_at','is_manual','ganador','cancelado'];
const norm=s=>s.normalize('NFKC').trim().toLowerCase();
const compact=s=>s.trim().replace(/\s+/g,' ');
function delimiter(s){let counts={',':0,';':0,'\t':0},q=false;for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(q&&s[i+1]==='"'){i++;continue}q=!q;continue;}if(!q&&/[\r\n]/.test(c))break;if(!q&&c in counts)counts[c]++;}return Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];}
export function parseCsv(text){
 const s=text.replace(/^\uFEFF/,'').replace(/^\s*sep=[;,][\r\n]+/i,'').trimStart();const sep=delimiter(s);let row=[],rows=[],value='',quoted=false,closed=false,started=false;
 const cell=()=>{row.push(value);value='';started=false;closed=false;};
 const line=()=>{cell();if(row.some(x=>x.trim()))rows.push(row);row=[];if(rows.length>2001)throw new Error('Importa hasta 2.000 filas por vez.');};
 for(let i=0;i<s.length;i++){let c=s[i];if(quoted){if(c==='"'){if(s[i+1]==='"'){value+='"';i++;}else{quoted=false;closed=true;}}else value+=c;continue;}
 if(c===sep){cell();continue;}if(c==='\r'||c==='\n'){if(c==='\r'&&s[i+1]==='\n')i++;line();continue;}if(closed){if(c===' '||c==='\t')continue;throw new Error('Hay texto después de un campo entre comillas.');}
 if(c==='"'){if(started&&value.trim())throw new Error('Hay comillas sin escapar.');quoted=true;started=true;value='';continue;}started=true;value+=c;}
 if(quoted)throw new Error('Hay un campo entre comillas que quedó abierto.');if(started||closed||row.length||value)line();if(!rows.length)throw new Error('El CSV está vacío.');return rows;
}
function bool(s){const v=norm(s);if(['','0','false','no','n','off','falso'].includes(v))return false;if(['1','true','sí','si','s','yes','on','verdadero'].includes(v))return true;return null;}
const pad=x=>String(x).padStart(2,'0');
function time(s){
 const normalized=s.trim().replace(/^([0-3]\d)\/([01]\d)\/(\d{4})(?=\s)/,'$3-$2-$1');
 const m=/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,6})?)?(?:Z|[+-]\d{2}:?\d{2})?$/.exec(normalized);
 if(!m)return null;const [y,mo,d,h,mi,sec]=m.slice(1).map(Number);const check=new Date(Date.UTC(y,mo-1,d));if(y<2000||check.getUTCFullYear()!==y||check.getUTCMonth()!==mo-1||check.getUTCDate()!==d||h>23||mi>59||(sec||0)>59)return null;
 return y+'-'+pad(mo)+'-'+pad(d)+' '+pad(h)+':'+pad(mi)+':'+pad(sec||0);
}
export function classifyCsv(text,eventDay=null,emailSink=null){
 const [head,...rows]=parseCsv(text);const cols=head.map(norm);if(cols.length!==new Set(cols).size||expected.some(x=>!cols.includes(x)))throw new Error('No coincide con el formato de acreditación: faltan columnas o hay encabezados repetidos.');
 const idx=Object.fromEntries(expected.map(k=>[k,cols.indexOf(k)]));const stats={rows:rows.length,ready:0,duplicates:0,canceled:0,absent:0,review:0};const groups=new Map(),issues=[];const review=(numbers,reason)=>{stats.review+=numbers.length;for(const row of numbers)if(issues.length<60)issues.push({row,reason});};
 for(const [i,row] of rows.entries()){
  if(row.length!==cols.length){review([i+2],'Columnas distintas al encabezado.');continue;}
  const get=k=>row[idx[k]]||'';const name=compact(get('name'))||compact(get('first_name')+' '+get('last_name'));
  const cancel=bool(get('cancelado'));const entered=get('checkin_local_at').trim();
  if(cancel===null||!name||name.length>180){review([i+2],cancel===null?'Valor de cancelación no reconocido.':'Nombre faltante o demasiado largo.');continue;}
  const at=entered?time(entered):null;
  if(!cancel&&entered&&(!at||(eventDay&&!at.startsWith(eventDay+' ')))){review([i+2],at?'Check-in fuera de la fecha del evento.':'Fecha u hora de check-in no reconocida.');continue;}
  const label=norm(name);const email=norm(get('email'));const number=get('phone_number').replace(/\D/g,'');
  const hasId=!!(email||number);const k=label+'|'+(email?'email:'+email:number?'phone:'+number:'none');
  if(!groups.has(k))groups.set(k,[]);groups.get(k).push({name,cancel,at,hasId,i,email,manual:bool(get('is_manual'))===true});
 }
 const candidates=[];
 const acceptedByName=new Map();
 for(const group of groups.values()){
  const pos=group.filter(x=>!x.cancel&&x.at);
  if(group.some(x=>x.cancel)&&pos.length){review(group.map(x=>x.i+2),'La misma persona aparece cancelada y con check-in.');continue;}
  if(!pos.length){stats.canceled+=group.filter(x=>x.cancel).length;stats.absent+=group.filter(x=>!x.cancel).length;continue;}
  if(!group[0].hasId&&group.length>1){review(group.map(x=>x.i+2),'Nombre repetido sin identificador de origen.');continue;}
  pos.sort((a,b)=>a.at.localeCompare(b.at));const first=pos[0];const key=norm(first.name);
  if(!acceptedByName.has(key))acceptedByName.set(key,[]);
  acceptedByName.get(key).push({first,group,pos});
 }
 for(const matched of acceptedByName.values()){
  if(matched.length>1){review(matched.flatMap(m=>m.group.map(x=>x.i+2)),'Nombre coincidente con referencias distintas.');continue;}
  const {first,group,pos}=matched[0];stats.duplicates+=pos.length-1;stats.absent+=group.length-pos.length;
  const localId='local-'+(first.i+2);const emails=[...new Set(group.map(x=>x.email).filter(Boolean))];if(emailSink&&emails.length===1)emailSink(localId,emails[0]);
  candidates.push({id:localId,name:first.name,at:first.at,manual:first.manual,approved:false,role:'',contribution:'',evidence:''});
 }
 candidates.sort((a,b)=>a.name.localeCompare(b.name,'es'));stats.ready=candidates.length;return {stats,candidates,issues:issues.sort((a,b)=>a.row-b.row)};
}
