// Monta o relatório a partir dos dados D: {days,fol,aud,posts,total,imp,reach,name,...}
const $=s=>document.querySelector(s),LP=new Intl.NumberFormat('pt-BR',{useGrouping:'always'}),nf=n=>LP.format(n),n1=n=>n.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1}),pc=n=>n1(n)+'%';
const M=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],ML=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),sum=(a,i)=>a.reduce((t,x)=>t+x[i],0);
const el=(p,t,a,txt)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;p.append(e);return e};
const LEAD=/^(diret|direct|gerente|manager|dirigente|cxo|vice|vp$|parceiro|partner|propriet|owner|socio)/i;
const SH={'Atividades dos serviços de tecnologia da informação':'Serviços de TI','Tecnologia, Informação e Internet':'Tecnologia e internet','Atividades de serviços financeiros':'Serviços financeiros','Segurança de redes e computadores':'Segurança de redes','Atividades de consultoria em gestão empresarial':'Consultoria em gestão','Hospitais e atividades de atenção à saúde humana':'Saúde','Parceiro':'Sócio ou parceiro','Dirigente (CEO, COO, CFO, CMO)':'CEO, COO, CFO, CMO','Vice-Presidente':'Vice-presidente'};
const short=s=>SH[s]||s.replace(/ e Região$/,'').replace(/ (funcionários|employees)$/,'');
let D,YR,redraw=()=>{};
const dt=s=>{const[y,m,d]=s.split('-');return`${+d} ${M[m-1]}${y==YR?'':' '+y}`},dl=s=>{const[y,m,d]=s.split('-');return`${+d} de ${ML[m-1]} de ${y}`};
// soma por mês ou trimestre, sem os períodos com poucos dias
function group(key,min){const g=new Map;for(const d of D.days){const k=key(d[0]);if(!g.has(k))g.set(k,[k,0,0,0]);const v=g.get(k);v[1]+=d[1];v[2]+=d[2];v[3]++}return[...g.values()].filter(v=>v[3]>=min&&v[1]>0)}
function analyse(d){D=d;YR=D.days.at(-1)[0].slice(0,4);
 D.imp??=sum(D.days,1);D.eng=sum(D.days,2);D.rate=D.eng/D.imp*100;D.nf??=sum(D.fol,1);
 D.lead=sum((D.aud.lvl||[]).filter(r=>LEAD.test(r[0])),1);
 D.year=D.days.length>=360;
 const q=group(s=>s.slice(0,4)+'-'+Math.ceil(s.slice(5,7)/3),15),sy=q.every(x=>x[0].slice(0,4)==YR);
 D.per=q.length>1?q.map(x=>[x[0][5]+'º tri'+(sy?'':' '+x[0].slice(2,4)),...x.slice(1)]):group(s=>s.slice(0,7),5).map(x=>[M[x[0].slice(5)-1],...x.slice(1)]);
 D.unit=q.length>1?'trimestre':'mês';
 D.P=D.posts.map(p=>[...p,p[4]==null?null:p[4]/p[3]*100]);
 D.best=[...D.P].filter(p=>p[4]!=null).sort((a,b)=>b[4]-a[4])[0];
 if(!D.ev){const pk=[];for(const x of[...D.days].sort((a,b)=>b[1]-a[1])){if(pk.length==5||!x[1])break;if(pk.every(o=>Math.abs(new Date(o)-new Date(x[0]))>5*864e5))pk.push(x[0])}D.ev=pk.sort()}
 return D}
const postOn=d=>[...D.P,...(D.more||[])].filter(p=>p[1]==d).sort((a,b)=>b[3]-a[3])[0];
function tipFor(box){const t=document.createElement('div');t.className='tip';box.append(t);return{show(x,y,h){t.innerHTML=h;const w=t.offsetWidth,W=box.clientWidth;t.style.transform=`translate(${Math.max(0,Math.min(W-w,x-w/2))}px,${Math.max(0,y-t.offsetHeight-12)}px)`;t.style.opacity=1},hide(){t.style.opacity=0}}}
let dots={};
const scale=()=>{const mx=Math.max(...D.days.map(d=>d[1]),4),p=10**Math.floor(Math.log10(mx/4));return{mx:mx*1.04,st:[1,2,5,10].map(k=>k*p).find(s=>mx/s<4)}};
function daily(){const box=$('#daily');box._t??=tipFor(box);box.querySelector('svg')?.remove();const W=box.clientWidth,H=W<560?210:270,b=24,top=14,n=D.days.length,{mx,st}=scale(),X=i=>i/Math.max(1,n-1)*W,Y=v=>top+(H-b-top)*(1-v/mx),pk=D.days.reduce((a,x)=>x[1]>a[1]?x:a);
 const s=el(box,'svg',{height:H,viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':`Impressões por dia. O maior dia foi ${dt(pk[0])}, com ${nf(pk[1])} impressões.`});
 for(let g=st;g<=mx;g+=st){el(s,'line',{x1:0,x2:W,y1:Y(g),y2:Y(g),stroke:'#1d545c'});el(s,'text',{x:0,y:Y(g)-5,fill:'#b5d0d2'},nf(g))}
 const pts=D.days.map((d,i)=>`${X(i).toFixed(1)},${Y(d[1]).toFixed(1)}`).join('L');
 el(s,'path',{d:`M0,${Y(0)}L${pts}L${W},${Y(0)}Z`,fill:'#5fd6ca','fill-opacity':.16});
 el(s,'path',{d:'M'+pts,fill:'none',stroke:'#5fd6ca','stroke-width':W<560?1.4:2,'stroke-linejoin':'round'});
 D.days.forEach((d,i)=>{if(d[0].endsWith('-01')&&X(i)<W-24){const m=+d[0].slice(5,7);if(W>=560||n<200||m%3==1)el(s,'text',{x:X(i),y:H-3,fill:'#b5d0d2'},M[m-1])}});
 dots={};D.ev.forEach(d=>{const i=D.days.findIndex(x=>x[0]==d);dots[d]=el(s,'circle',{cx:X(i),cy:Y(D.days[i][1]),r:6,fill:'#ffb84d',stroke:'#062f36','stroke-width':2})});
 const c=el(s,'line',{y1:top,y2:H-b,stroke:'#fff','stroke-opacity':0});
 s.onpointermove=e=>{const r=s.getBoundingClientRect(),i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left)/W*(n-1)))),d=D.days[i];c.setAttribute('x1',X(i));c.setAttribute('x2',X(i));c.setAttribute('stroke-opacity',.5);box._t.show(X(i),r.top-box.getBoundingClientRect().top+Y(d[1]),`<b>${nf(d[1])} impressões</b><br>${dt(d[0])}${d[2]<0?'':`, ${nf(d[2])} engajamentos`}`)};
 s.onpointerleave=()=>{box._t.hide();c.setAttribute('stroke-opacity',0)}}
function marks(){$('#marks').innerHTML=D.ev.map(d=>{const p=postOn(d),v=D.days.find(x=>x[0]==d)[1];return`<li><a data-d="${d}"${p&&p[0]?` href="${esc(p[0])}"`:''}><time datetime="${d}">${dt(d)}</time><span>${p?esc(p[2]):'Pico de impressões'}</span><small>${nf(v)} impressões no dia</small></a></li>`}).join('');
 document.querySelectorAll('#marks a').forEach(a=>{const r=n=>()=>dots[a.dataset.d]?.setAttribute('r',n);a.onmouseenter=a.onfocus=r(10);a.onmouseleave=a.onblur=r(6)})}
function cols(id,rows,f,hi,tipf){const B=$(id);B._t??=tipFor(B);B.querySelector('svg')?.remove();const W=B.clientWidth,H=260,b=26,top=26,n=rows.length,st=W/n,bw=Math.min(n>6?44:72,st*.68),mx=Math.max(...rows.map(r=>r[1]))||1;
 const s=el(B,'svg',{height:H,viewBox:`0 0 ${W} ${H}`,role:'img','aria-label':rows.map(r=>r[0]+': '+f(r[1])).join('; ')});
 rows.forEach((r,i)=>{const h=Math.max(4,(H-b-top)*r[1]/mx),x=i*st+(st-bw)/2,y=H-b-h;
 el(s,'path',{d:`M${x},${H-b}V${y+4}q0,-4 4,-4H${x+bw-4}q4,0 4,4V${H-b}Z`,fill:hi(r,i)?'#0b7a75':'#a9c2c3'});
 el(s,'text',{x:x+bw/2,y:y-8,'text-anchor':'middle',fill:'#0a2c32','font-weight':600,style:st<34?'font-size:11px':n<6?'font-size:16px':''},f(r[1]));
 el(s,'text',{x:x+bw/2,y:H-6,'text-anchor':'middle',fill:'#4b666b'},r[0]);
 const z=el(s,'rect',{x:i*st,y:0,width:st,height:H,fill:'transparent'});z.onpointerenter=()=>B._t.show(x+bw/2,y,tipf(r));z.onpointerleave=()=>B._t.hide()});
 el(s,'line',{x1:0,x2:W,y1:H-b,y2:H-b,stroke:'#87a5a7'})}
function posts(k){const num=v=>v==null?'–':nf(v);$('#posts').innerHTML=[...D.P].sort((x,y)=>(y[k]??-1)-(x[k]??-1)).map(p=>{const i=D.P.indexOf(p);return`<tr><td>${D.edit?`<span contenteditable="plaintext-only" role="textbox" aria-label="Título do post" data-i="${i}">${esc(p[2])}</span><small>${dt(p[1])}, <a href="${esc(p[0])}" target="_blank" rel="noopener">abrir post</a></small>`:`${p[0]?`<a href="${esc(p[0])}">${esc(p[2])}</a>`:`<b>${esc(p[2])}</b>`}<small>${dt(p[1])}</small>`}</td><td class="${k==3?'hi':''}">${nf(p[3])}</td><td class="opt ${k==4?'hi':''}">${num(p[4])}</td><td class="${k==5?'hi':''}">${p[5]==null?'–':pc(p[5])}</td></tr>`}).join('')}
const sec=(h,s,body)=>`<section><div class="wrap"><h2>${h}</h2><p class="sub">${s}</p>${body}</div></section>`;
function render(d){analyse(d);const C=D.copy||{},A=D.aud,f=D.per[0],l=D.per.at(-1),r=x=>x[2]/x[1]*100,big=D.per.reduce((a,x)=>x[1]>a[1]?x:a,D.per[0]),mxOf=a=>Math.max(...a.map(x=>x[1]));
 const block=(t,k,on)=>A[k]?.length?`<div><h3>${t}</h3>${k=='lvl'?'<div class="key"><span class="on">Liderança</span><span>Demais níveis</span></div>':''}${A[k].slice(0,k=='lvl'?8:6).map(x=>`<div class="bar${(on?on(x):x[1]==mxOf(A[k]))?' on':''}"><span>${esc(short(x[0]))}</span><i style="width:${x[1]/(k=='lvl'||k=='size'?Math.max(mxOf(A.lvl||[[0,1]]),mxOf(A.size||[[0,1]])):Math.max(mxOf(A.sec||[[0,1]]),mxOf(A.loc||[[0,1]])))*100}%"></i><b>${x[1]}%</b></div>`).join('')}</div>`:'';
 const top=k=>A[k]?.length?short([...A[k]].sort((a,b)=>b[1]-a[1])[0][0]):'';
 const up=f&&l&&f!=l?`A taxa de engajamento ${r(l)>r(f)?'subiu':'foi'} de ${pc(r(f))} para ${pc(r(l))}`:`A taxa de engajamento foi de ${pc(D.rate)}`;
 $('#app').innerHTML=`<header class="hero"><div class="wrap"><div class="top"><div class="who"><b id="nm">${esc(D.name)}</b><span>${esc(D.role||'')}</span></div>${D.edit?'<a class="btn" href="#post">Criar meu post</a>':D.profile?`<a class="btn" href="${esc(D.profile)}">Ver perfil no LinkedIn</a>`:''}</div>
<h1>${nf(D.total)} seguidores${D.lead?`, ${D.lead}% em cargos de liderança`:''}</h1>
<p class="lead">${C.lead||`${D.year?'Meu ano':'Meus resultados'} no LinkedIn, de ${dl(D.days[0][0])} a ${dl(D.days.at(-1)[0])}.`}</p>
<div class="chart" id="daily"><p class="cap">${C.cap||'Impressões por dia, com os maiores picos do período em destaque'}</p></div><ul class="marks" id="marks"></ul></div></header><main>
<dl class="wrap kpis"><div><dt>impressões</dt><dd class="num">${nf(D.imp)}</dd></div><div><dt>pessoas alcançadas</dt><dd class="num">${nf(D.reach)}</dd></div><div><dt>novos seguidores</dt><dd class="num">${nf(D.nf)}</dd></div><div><dt>de engajamento sobre impressões</dt><dd class="num">${pc(D.rate)}</dd></div></dl>
${D.per.length>1?sec(C.erH||up,C.erS||`O maior volume de impressões foi ${D.unit=='mês'?'em':'no'} ${big[0]}: ${nf(big[1])}.`,`<div class="two"><div><h3>Engajamentos por 100 impressões</h3><div class="chart" style="margin:0" id="qr"></div></div><div><h3>Impressões por ${D.unit}</h3><div class="chart" style="margin:0" id="qi"></div></div></div>`):''}
${Object.values(A).some(a=>a.length)?sec(C.auH||(top('sec')&&top('loc')?`${esc(top('sec'))} e ${esc(top('loc'))} lideram o público`:'Quem acompanha'),C.auS||(D.lead?`Cargos de liderança, de gerência a proprietários, somam ${D.lead}% do público.`:'Perfil do público no período.'),`<div class="aud"><div class="stack">${block('Nível de experiência','lvl',x=>LEAD.test(x[0]))}${block('Tamanho da empresa','size')}</div><div class="stack">${block('Setor','sec')}${block('Região','loc')}</div></div>`):''}
${D.P.length?sec(C.poH||(D.P.length>1?`Os ${D.P.length} posts que mais circularam`:'O post que mais circulou'),(C.poS||(D.best?`Entre eles, o de ${dt(D.best[1])} teve mais engajamentos: ${nf(D.best[4])}.`:''))+(D.edit?' Os títulos vêm do link de cada post. Clique em um título para corrigir.':''),`<div class="sort" role="group" aria-label="Ordenar posts"><button data-s="3" aria-pressed="true">Mais impressões</button><button data-s="4" aria-pressed="false">Mais engajamentos</button><button data-s="5" aria-pressed="false">Maior taxa</button></div><table><thead><tr><th>Post</th><th>Impressões</th><th class="opt">Engajamentos</th><th>Taxa</th></tr></thead><tbody id="posts"></tbody></table>`):''}
${D.fol.length?sec(`${nf(D.nf)} pessoas começaram a seguir`,C.foS||'Novos seguidores por mês. O primeiro e o último mês podem estar incompletos.',`<div class="chart" style="margin:0" id="fol"></div><details><summary>Ver a tabela mês a mês</summary><table><thead><tr><th>Mês</th><th>Impressões</th><th>Engajamentos</th><th>Novos seguidores</th></tr></thead><tbody>${D.fol.map(([k,v])=>{const a=D.days.filter(x=>x[0].startsWith(k));return`<tr><td>${M[k.slice(5)-1]} ${k.slice(0,4)}</td><td>${nf(sum(a,1))}</td><td>${nf(sum(a,2))}</td><td>${nf(v)}</td></tr>`}).join('')}</tbody></table></details>`):''}
</main>`;
 $('#foot').innerHTML=`<p>Fonte: exportação do LinkedIn Analytics, de ${dl(D.days[0][0])} a ${dl(D.days.at(-1)[0])}. Os gráficos por ${D.unit} deixam de fora períodos com poucos dias.</p><p>Novos seguidores não descontam quem deixou de seguir. Os percentuais de público são arredondados pelo LinkedIn, e categorias abaixo de 1% ficaram de fora.</p>`;
 marks();if(D.P.length){posts(3);const bs=document.querySelectorAll('.sort button');bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x==b));posts(+b.dataset.s)})}
 redraw=()=>{daily();const qt=x=>`<b>${nf(x[2][1])} impressões</b><br>${nf(x[2][2])} engajamentos`,br=Math.max(...D.per.map(r));if(D.per.length>1){cols('#qr',D.per.map(x=>[x[0],r(x),x]),n1,x=>x[1]==br,qt);cols('#qi',D.per.map(x=>[x[0],x[1],x]),nf,()=>false,qt)}if(D.fol.length){const mx=mxOf(D.fol);cols('#fol',D.fol.map(x=>[M[x[0].slice(5)-1],x[1],x]),nf,x=>x[1]==mx,x=>`<b>${nf(x[1])} novos seguidores</b><br>${M[x[2][0].slice(5)-1]} ${x[2][0].slice(0,4)}`)}};
 redraw();document.fonts?.ready.then(()=>redraw())}
let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!=lw){lw=innerWidth;redraw()}});
