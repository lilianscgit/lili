// Lê a exportação do LinkedIn no próprio navegador. O Excel não é enviado. O nome só é enviado se a pessoa marcar a autorização e clicar em Enviar.
const LINK='https://lilianscgit.github.io/lili/gerar.html';
async function xlsx(buf){const v=new DataView(buf),u=new Uint8Array(buf),td=new TextDecoder;let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;if(e<0)throw 0;
 let p=v.getUint32(e+16,true),n=v.getUint16(e+10,true);const files={};
 while(n--){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),o=v.getUint32(p+42,true),name=td.decode(u.subarray(p+46,p+46+nl));
  const s=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true);files[name]=[m,u.subarray(s,s+cs)];p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
 const xml=async f=>{const[m,b]=files[f],s=new Blob([b]).stream();return new DOMParser().parseFromString(await new Response(m?s.pipeThrough(new DecompressionStream('deflate-raw')):s).text(),'text/xml')};
 const tag=(x,t)=>[...x.getElementsByTagNameNS('*',t)],txt=x=>tag(x,'t').map(t=>t.textContent).join('');
 const ss=files['xl/sharedStrings.xml']?tag(await xml('xl/sharedStrings.xml'),'si').map(txt):[];
 const col=r=>[...r.replace(/\d/g,'')].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0)-1,out=[];
 for(const f of Object.keys(files).filter(f=>/^xl\/worksheets\/sheet\d+\.xml$/.test(f)).sort((a,b)=>a.match(/\d+/)-b.match(/\d+/)))
  out.push(tag(await xml(f),'row').map(r=>{const a=[];tag(r,'c').forEach((c,i)=>{const t=c.getAttribute('t'),val=tag(c,'v')[0]?.textContent??'';a[c.getAttribute('r')?col(c.getAttribute('r')):i]=t=='s'?ss[val]:t=='inlineStr'?txt(c):val});return Array.from(a,x=>(x??'').trim())}));
 return out}
const DR=/^(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})$/,int=s=>/^-?[\d.,\s]+$/.test(s||'')?+s.replace(/[.,\s]/g,''):null;
function title(url){let s=url.split('/posts/')[1]||'';try{s=decodeURIComponent(s)}catch{}
 s=s.replace(/^[^_]*_/,'').replace(/-(share|ugcPost|activity)-\d+.*$/i,'').replace(/aex/g,'ç').replace(/aet(?=o)/g,'ã').replace(/aez/g,'é').replace(/aej/g,'ó').replace(/-+/g,' ').trim();return s?s[0].toUpperCase()+s.slice(1):'Post sem título'}
function parse(sheets,file){const all=sheets.flat(2).map(s=>DR.exec(s)).filter(Boolean),dmy=all.some(m=>+m[1]>12)||!all.some(m=>+m[2]>12);
 const iso=s=>{const m=DR.exec(s||'');if(m)return`${m[3]}-${(dmy?m[2]:m[1]).padStart(2,'0')}-${(dmy?m[1]:m[2]).padStart(2,'0')}`;return/^4\d{4}(\.\d+)?$/.test(s)?new Date((s-25569)*864e5).toISOString().slice(0,10):null};
 const D={days:[],fol:[],aud:{},posts:[],edit:true};let demo=false,E=new Map,I=new Map;
 for(const S of sheets){const head=S.findIndex(r=>r.length>=7&&/linkedin\.com/.test(r[0]||r[4]||'')&&/linkedin\.com/.test((r[0]||'')+(r[4]||''))&&(!r[4]||/linkedin\.com/.test(r[4])));
  if(head>=0){for(const r of S.slice(head)){if(/linkedin\.com/.test(r[0]))E.set(r[0],[iso(r[1]),int(r[2])]);if(/linkedin\.com/.test(r[4]||''))I.set(r[4],[iso(r[5]),int(r[6])])}continue}
  const rows=S.filter(r=>iso(r[0]));
  if(rows.length&&rows.every(r=>int(r[1])!=null&&int(r[2])!=null))D.days=rows.map(r=>[iso(r[0]),int(r[1]),int(r[2])]);
  else if(rows.length&&rows.every(r=>int(r[1])!=null)){const g={};rows.forEach(r=>{const k=iso(r[0]).slice(0,7);g[k]=(g[k]||0)+int(r[1])});D.fol=Object.entries(g).sort();D.total=int(S[0][1])}
  else if(S.length<=4&&S.length>=3&&int(S[1]?.[1])!=null){D.imp=int(S[1][1]);D.reach=int(S[2][1])}
  else if(!demo&&S.length>4&&S.slice(1).every(r=>r.length>=3)&&S.some(r=>/%/.test(r[2])||(+r[2]>0&&+r[2]<1))){demo=true;for(const r of S.slice(1)){const k=/experi|senior/i.test(r[0])?'lvl':/tamanho|size|tamaño/i.test(r[0])?'size':/setor|industr|sector/i.test(r[0])?'sec':/locali|location|ubica/i.test(r[0])?'loc':0,m=/^(\d+)([.,]\d+)?\s*%$/.exec(r[2]),v=m?+m[1]:+r[2]>0&&+r[2]<1?Math.round(r[2]*100):0;if(k&&v)(D.aud[k]??=[]).push([r[1],v])}}}
 if(!D.days.length||D.reach==null||D.total==null)throw 0;
 D.days.sort((a,b)=>a[0]<b[0]?-1:1);
 const pub=[...I].filter(([u,x])=>/^https:\/\/www\.linkedin\.com\//.test(u)&&x[0]&&x[1]).sort((a,b)=>b[1][1]-a[1][1]).map(([u,x])=>[u,x[0],title(u),x[1],E.get(u)?.[1]??null]);D.posts=pub.slice(0,10);D.more=pub.slice(10);
 D.name=(/AggregateAnalytics_(.+?)_\d{4}-\d\d-\d\d/.exec(file)?.[1]||'').replace(/_+/g,' ');return D}
function postText(){const b=D.best;return[`📊 ${D.year?'Meu ano':`Meus últimos ${D.days.length} dias`} no LinkedIn, em números`,`👀 ${nf(D.imp)} impressões\n🌎 ${nf(D.reach)} pessoas alcançadas\n🚀 ${nf(D.nf)} novos seguidores, ${nf(D.total)} no total\n💬 ${pc(D.rate)} de engajamento${D.lead?`\n🎯 ${D.lead}% do público em cargos de liderança`:''}`,b?`🏆 O post que mais gerou conversa: ${b[2]}, com ${nf(b[4])} engajamentos.`:'','🙏 Agradeço a todos que acompanham, comentam e compartilham.',`━━━━━━━━━━━━━━\n👉 GERE AS SUAS ESTATÍSTICAS\nÉ gratuito, e o seu Excel não sai do navegador:\n🔗 ${LINK}\n━━━━━━━━━━━━━━`,'#LinkedIn #MarcaPessoal'].filter(Boolean).join('\n\n')}
function card(){const c=$('#card'),x=c.getContext('2d'),W=c.width=1080,H=c.height=1350,F='"Red Hat Display",system-ui,sans-serif',T=(s,X,Y,z,col,w=500,mw=920)=>{x.font=`${w} ${z}px ${F}`;while(x.measureText(s).width>mw&&z>20)x.font=`${w} ${--z}px ${F}`;x.fillStyle=col;x.fillText(s,X,Y)};
 x.fillStyle='#062f36';x.fillRect(0,0,W,H);T(D.name||'Meu LinkedIn',80,130,46,'#fff',700);T(`${dl(D.days[0][0])} a ${dl(D.days.at(-1)[0])}`,80,180,30,'#b5d0d2');
 T(nf(D.total),80,370,170,'#fff',800);T('seguidores'+(D.lead?`, ${D.lead}% em cargos de liderança`:''),80,430,42,'#ffb84d',700);
 const t=510,h=300,mx=Math.max(...D.days.map(d=>d[1]),1),X=i=>80+i/Math.max(1,D.days.length-1)*920,Y=v=>t+h*(1-v/mx);
 x.beginPath();D.days.forEach((d,i)=>x[i?'lineTo':'moveTo'](X(i),Y(d[1])));x.strokeStyle='#5fd6ca';x.lineWidth=4;x.lineJoin='round';x.stroke();x.lineTo(1000,t+h);x.lineTo(80,t+h);x.fillStyle='#5fd6ca29';x.fill();
 for(const e of D.ev){const i=D.days.findIndex(d=>d[0]==e);x.beginPath();x.arc(X(i),Y(D.days[i][1]),11,0,7);x.fillStyle='#ffb84d';x.fill()}
 T('Impressões por dia',80,860,28,'#b5d0d2');
 [[nf(D.imp),'impressões'],[nf(D.reach),'pessoas alcançadas'],[nf(D.nf),'novos seguidores'],[pc(D.rate),'de engajamento']].forEach(([a,b],i)=>{const cx=80+i%2*480,cy=965+(i>>1)*145;T(a,cx,cy,82,'#fff',800,430);T(b,cx,cy+42,31,'#b5d0d2',500,430)});
 x.fillStyle='#ffb84d';x.beginPath();x.roundRect(80,1212,500,82,12);x.fill();T('Gere as suas estatísticas',112,1265,35,'#2b1a00',800,436);T(LINK.replace('https://',''),610,1262,26,'#fff',500,390)}
let dirty=false;const sync=()=>{if(!dirty)$('#txt').value=postText();card()};
async function load(f){const er=$('#err');er.hidden=true;try{if(!f)return;const d=parse(await xlsx(await f.arrayBuffer()),f.name);dirty=false;render(d);$('#name').value=D.name;$('#quem').value=D.name;$('#ok').checked=false;$('#env').disabled=true;$('#avmsg').hidden=true;$('#intro').hidden=true;$('#post').hidden=$('#foot').parentNode.hidden=false;redraw();sync();document.fonts?.load('800 40px "Red Hat Display"').then(card);scrollTo(0,0)}catch(e){console.error(e);er.textContent='Não consegui ler este arquivo. Use o Excel exportado do LinkedIn, sem alterações. O nome dele começa com AggregateAnalytics.';er.hidden=false}$('#file').value=''}
$('#file').onchange=e=>load(e.target.files[0]);
const dz=$('.drop');for(const t of['dragover','drop','dragleave'])dz.addEventListener(t,e=>{e.preventDefault();dz.classList.toggle('over',t=='dragover');if(t=='drop')load(e.dataTransfer.files[0])});
$('#name').oninput=e=>{D.name=e.target.value;$('#nm').textContent=D.name;card()};
$('#txt').oninput=()=>dirty=true;
$('#app').addEventListener('focusout',e=>{const i=e.target.dataset?.i;if(i!=null){D.P[i][2]=e.target.textContent.trim()||'Post sem título';marks();sync()}});
$('#copy').onclick=async e=>{try{await navigator.clipboard.writeText($('#txt').value)}catch{$('#txt').select();document.execCommand('copy')}e.target.textContent='Texto copiado';setTimeout(()=>e.target.textContent='Copiar texto',2500)};
const say=t=>{$('#msg').textContent=t;$('#msg').hidden=false},png=()=>new Promise(r=>$('#card').toBlob(r)),go=()=>window.open('https://www.linkedin.com/feed/?shareActive=true&text='+encodeURIComponent($('#txt').value),'_blank');
const NOPOP='O navegador bloqueou a nova aba. Permita pop-ups para este site e clique de novo.';
$('#open').onclick=()=>{go()?say('No LinkedIn, espere o cartão com o botão aparecer abaixo do texto e publique.'):say(NOPOP)};
$('#img').onclick=async()=>{const t=$('#txt').value;
 if(matchMedia('(pointer:coarse)').matches){const f=new File([await png()],'meu-linkedin.png',{type:'image/png'});if(navigator.canShare?.({files:[f]})){try{await navigator.clipboard.writeText(t)}catch{}say('Escolha o LinkedIn. Se o texto não aparecer, cole: ele já está copiado.');try{await navigator.share({files:[f],text:t})}catch{}return}}
 try{await navigator.clipboard.write([new ClipboardItem({'image/png':png()})])}catch{$('#png').click();return say(go()?'Não consegui copiar a imagem, então ela foi baixada. No LinkedIn, adicione o arquivo ao post.':NOPOP)}
 say(go()?'Imagem copiada. No LinkedIn, clique no texto do post e cole com '+(/Mac/.test(navigator.platform)?'Cmd':'Ctrl')+' + V.':NOPOP)};
$('#png').onclick=()=>$('#card').toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='meu-linkedin.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)});
$('#again').onclick=()=>{$('#app').innerHTML='';$('#post').hidden=$('#foot').parentNode.hidden=true;$('#intro').hidden=false;redraw=()=>{};scrollTo(0,0)};
const AVISO='https://script.google.com/macros/s/AKfycbxZtqTm02KaUVtpt5Zfg6aMh9R5W6XYIolsMTrqz9TXK9s5np_cvwduhkcQ0hBszbKp/exec';
$('#ok').onchange=e=>$('#env').disabled=!e.target.checked;
$('#aviso').onsubmit=async e=>{e.preventDefault();const b=$('#env'),n=$('#quem').value.trim(),m=t=>{$('#avmsg').textContent=t;$('#avmsg').hidden=false};if(!$('#ok').checked||b.disabled)return;if(n.length<2)return m('Escreva o seu nome antes de enviar.');
 b.disabled=true;b.textContent='Enviando';try{const r=await(await fetch(AVISO,{method:'POST',body:new URLSearchParams({nome:n})})).json();if(!r.ok)throw 0;$('#ok').checked=false;m('Nome enviado. Obrigada por avisar!')}catch{b.disabled=false;m('Não consegui enviar o seu nome. Tente de novo em alguns instantes.')}b.textContent='Enviar meu nome'};
