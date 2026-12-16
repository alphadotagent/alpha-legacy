const clean=v=>typeof v==='string'?v.trim():'';
export function recommendationDraft(input){
 const name=clean(input.name),purpose=clean(input.purpose),contribution=clean(input.contribution);
 const missing=[!name&&'nombre',!purpose&&'destino',!contribution&&'aporte'].filter(Boolean);
 if(missing.length)return {ok:false,missing};
 const org=clean(input.org),recipient=clean(input.recipient)||'A quien corresponda:';
 const lines=[clean(input.date),recipient,'De nuestra consideración:',(org?'En representación de '+org+', recomendamos':'Recomendamos')+' a '+name+' para '+purpose+'.',clean(input.background),contribution,clean(input.honors),clean(input.endorsement),'Atentamente,'];
 return {ok:true,text:lines.filter(Boolean).join('\n\n'),signoff:[clean(input.signer),clean(input.role),org].filter(Boolean).join('\n')};
}
export function setupRecommendation(data,settings,byId){
 const $=byId;
 const names=['name','purpose','recipient','date','org','signer','role','background','contribution','honors','endorsement'];
 const read=()=>Object.fromEntries(names.map(k=>[k,$('recom-'+k).value]));
 function write(fields){for(const k of names)$('recom-'+k).value=typeof fields[k]==='string'?fields[k]:'';}
 const selector=$('recom-profile');for(const p of data.persons){const o=document.createElement('option');o.value=p.id;o.textContent=p.name;selector.append(o);}
 const defaults=()=>({org:settings.organization,signer:settings.signer,role:settings.signerRole||''});
 let baseline;function fill(profile){selector.value=profile?.id||'';write({...defaults(),...(profile?{...profile.recommendation,name:profile.name}:{}),honors:''});baseline=JSON.stringify(read());}
 selector.addEventListener('change',()=>{const p=data.persons.find(x=>x.id===selector.value);if(JSON.stringify(read())!==baseline&&!window.confirm('¿Reemplazar los campos con los datos de este perfil?')){selector.value=lastProfile;return;}fill(p);lastProfile=selector.value;});
 let lastProfile='';fill();
 return {toggle(on){$('recom-ux').hidden=!on;},select(p){fill(p);lastProfile=selector.value;},compose(){return recommendationDraft(read());}};
}

