{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const S=['國','英','數A','數B','社','自'],FULL={國:'國文',英:'英文',數A:'數A',數B:'數B',社:'社會',自:'自然'};
const YEARS=[115,114,113,112],ORD='底後均前頂';
const T=[['較穩','t0'],['有機會','t1'],['挑戰','t2'],['差距較大','t3'],['檢定未過','t4'],['需另外判讀','t5']];
let D=[],R,byCode={},st={sc:{國:12,英:11,數A:9,數B:0,社:12,自:9,ear:''},demo:true,base:115,tier:-1,g:'',m:'',reg:'',pub:'',q:'',spec:true,sort:'hard',n:30,open:[],group:'資訊',mq:'',full:[],list:[]};
const parts=k=>k.match(/數A|數B|國|英|社|自/g),sum=k=>parts(k).reduce((a,x)=>a+st.sc[x],0),names=k=>parts(k).map(x=>FULL[x]).join('＋');
const hx=t=>`style="--c:var(--${T[t][1]})"`;

// 把 y 年的門檻換算成基準年中排名最接近的級分；同樣接近時取較高的級分
const eqc={};
function conv(k,v,y){const b=st.base;if(y==b)return v;const id=k+v+y+b;if(id in eqc)return eqc[id];
  const p=R.cum[y][k][v],B=R.cum[b][k];let best=0,g=1e9;B.forEach((c,i)=>{const d=Math.abs(c-p);if(d<=g+1e-9){g=d;best=i}});return eqc[id]=best}

function judge(d){
  const [,,,,req,ear,rule,,,,,,hist,,fl]=d,why=[],std=R.std[st.base];
  S.forEach((s,i)=>{const q=req[i];if(q!='-'&&st.sc[s]<std[s][q])why.push(st.sc[s]?`${FULL[s]}要${q}標 ${std[s][q]}，你是 ${st.sc[s]}`:`${FULL[s]}要${q}標，你沒有這科成績`)});
  if(ear){const o='FCBA',x=st.sc.ear;if(!x||o.indexOf(x)<o.indexOf(ear))why.push(`英聽要 ${ear} 級${x?`，你是 ${x} 級`:'，你還沒填'}`)}
  const miss=[...new Set(rule.flatMap(r=>parts(r[1])))].filter(s=>!st.sc[s]);
  if(miss.length)why.push(`篩選要看${miss.map(s=>FULL[s]).join('、')}，你沒有這科成績`);
  const ys=[];hist.forEach((h,i)=>{if(!h||h[0]!=1)return;const y=YEARS[i],steps=h[1].map(([k,v])=>{const t=conv(k,v,y);return{k,v,t,diff:sum(k)-t,tol:parts(k).length<3?1:2}});
    ys.push({y,steps,pass:steps.every(s=>s.diff>=0),clear:steps.every(s=>s.diff>=1),near:steps.every(s=>s.diff>=-s.tol)})});
  let t,msg;
  if(why.length){t=4;msg=why[0]}
  else if(/[ANH]/.test(fl)){t=5;msg=/A/.test(fl)?'另外要看 APCS 成績':/N/.test(fl)?'不是用學測倍率篩選':'可能另有術科或其他篩選'}
  else if(!ys.length){t=5;msg='沒有規則相同的年份可以比較'}
  else{
    const n=ys.length,p=ys.filter(y=>y.pass).length,L=ys[0],w=L.steps.reduce((a,b)=>b.diff/b.tol<a.diff/a.tol?b:a);
    if(n>1&&ys.every(y=>y.clear)&&!fl.includes('m')&&L.y==115)t=0;
    else if(L.pass&&p*2>=n)t=1;else if(p||ys.some(y=>y.near))t=2;else t=3;
    msg=`${n} 個可比年份通過 ${p} 個；最關鍵是${names(w.k)}，${w.diff>0?`比 ${L.y} 年門檻高 ${w.diff}`:w.diff?`比 ${L.y} 年門檻低 ${-w.diff}`:`剛好等於 ${L.y} 年門檻`}`}
  return{t,msg,why,ys}}
let J=new Map;
const jd=d=>{let j=J.get(d[0]);if(!j)J.set(d[0],j=judge(d));return j};
// 門檻高低：取最近一年各關中最前面的全國百分比
function hard(d){if(d.h!==undefined)return d.h;let r=999;for(let i=0;i<4;i++){const h=d[12][i];if(h&&h[0]<2){r=Math.min(...h[1].map(([k,v])=>R.cum[YEARS[i]][k][v]));break}}return d.h=r}

const FL={A:'APCS 組：除了學測，還要看大學程式設計先修檢測（APCS）成績，請查簡章。',N:'沒有列出學測倍率篩選，可能用術科、資格或其他方式選才，請查簡章。',H:'預計甄試人數和學測倍率算出來的人數對不上，可能還有術科、APCS 或其他篩選，請查簡章。',Y:'青年儲蓄帳戶組：有特定申請資格，一般應屆生通常不適用。',U:'這類招生組常限定申請資格，例如經濟或文化不利的學生，請先確認簡章。',P:'公費生：通常有服務義務或身分限制，請先看清楚規定。',S:'這一組名稱特殊，可能有申請資格或另外的條件，請先看簡章。',m:'116 的倍率和 115 不同，門檻可能跟著變動。',q:'116 的招生名額和 115 差了兩成以上，門檻可能跟著變動。',u:'這一組的 116 規則還沒有和另一個來源比對，請先查甄選會簡章。'};
function detail(d){
  const j=jd(d),[code,,,quota,req,ear,rule,pct,s2,num,date,tie,hist,adm,fl,mi]=d,m=R.majors[mi],std=R.std[st.base];
  const rq=S.map((s,i)=>req[i]=='-'?'':`<li>${FULL[s]}${req[i]}標（${st.base} 年為 ${std[s][req[i]]} 級分）${st.sc[s]>=std[s][req[i]]?'<span class="ok">達到</span>':'<span class="no">未達</span>'}</li>`).join('')+(ear?`<li>英聽 ${E(ear)} 級以上</li>`:'');
  const yr=YEARS.map((y,i)=>{const h=hist[i];if(!h)return`<div class="yr"><b>${y} 年</b>　沒有對應的門檻資料</div>`;
    if(h[0]==2)return`<div class="yr"><b>${y} 年</b>　${E(h[1])}<br><span class="note">數字無法辨識，不採用</span></div>`;
    if(!h[0])return`<div class="yr"><b>${y} 年</b>　${h[1].map(([k,v])=>names(k)+' '+v).join('、')}<br><span class="note">篩選科目或順序和 116 不同，只供參考，不列入判斷</span></div>`;
    return`<div class="yr"><b>${y} 年</b>${h[1].map(([k,v])=>{const t=conv(k,v,y),x=sum(k)-t;return`<div>${names(k)} ${v}（全國前 ${R.cum[y][k][v]}%）${y!=st.base?`，換算 ${st.base} 年約 ${t}`:''}　你 ${sum(k)} <span class="${x<0?'no':'ok'}">${x<0?'差 '+-x:x?'高 '+x:'剛好'}</span></div>`}).join('')}</div>`}).join('');
  const ad=YEARS.map((y,i)=>{const a=adm[i];return a?`<li>${y} 年：${a[0]=='正取'?'只錄取到正取':a[0]=='無'?'無人錄取':'遞補到'+E(a[0])}${a[1]?`，約等於二階第 ${a[1]} 名`:''}</li>`:''}).join('');
  return`<div class="dx">${[...fl].map(f=>`<p class="warn full">${FL[f]}</p>`).join('')}
<div class="full intro"><h4>這個系在學什麼：${E(m[0])}</h4><p>${E(m[2])}</p><p class="note">${E(m[4])}</p><button class="btn" data-major="${mi}" style="margin-top:8px">看完整介紹與同類校系</button></div>
<div><h4>第一關：檢定標準</h4>${rq?`<ul>${rq}</ul>`:'<p>沒有檢定標準。</p>'}
<h4 style="margin-top:12px">第二關：倍率篩選（招生 ${quota} 名）</h4>${rule.length?`<ul>${rule.map(([x,k])=>`<li>${names(k)}：${x} 倍，約留下 ${Math.ceil(quota*x-1e-9)} 人</li>`).join('')}</ul>`:'<p>沒有列出學測倍率。</p>'}${tie?`<p class="note">同分時的比較順序：${E(tie)}</p>`:''}
<h4 style="margin-top:12px">第三關：二階甄試</h4><p>學測佔 ${E(pct)}；${E(s2)}</p><p>預計 ${num} 人參加，日期 ${E(date)||'未列'}</p></div>
<div><h4>歷年一階最低通過級分</h4>${yr}${ad?`<h4 style="margin-top:12px">最後錄取到第幾名</h4><ul>${ad}</ul>`:''}</div>
<p class="note full">校系代碼 ${E(code)}。科系介紹是本站撰寫的一般說明；歷年門檻與遞補名次整理自甄選會公告。正式規則請以甄選會簡章為準。</p></div>`}
function row(d){const j=jd(d),o=st.open.includes(d[0]),s=st.list.includes(d[0]);
  return`<div class="d" data-c="${d[0]}"><div class="dh"><span class="tag" ${hx(j.t)}>${T[j.t][0]}</span><button class="nm" data-open="${d[0]}" aria-expanded="${o}"><span>${E(R.schools[d[1]][0])}</span><b>${E(d[2])}</b><span>${E(j.msg)}　${o?'收合':'看詳細'}</span></button><button class="btn star" data-star="${d[0]}" aria-pressed="${s}">${s?'已加入':'加入清單'}</button></div>${o?detail(d):''}</div>`}

function filt(){const q=st.q.trim().toLowerCase().split(/\s+/).filter(Boolean).map(x=>x.replace(/台/g,'臺'));
  return D.filter(d=>{const m=R.majors[d[15]],s=R.schools[d[1]];
    if(st.g&&!m[1].includes(st.g)||st.m!==''&&d[15]!=st.m||st.reg!==''&&s[1]!=st.reg||st.pub!==''&&s[2]!=st.pub)return 0;
    if(st.spec&&/[YUP]/.test(d[14]))return 0;
    if(q.length){const t=(s[0]+d[2]+m[0]+d[0]).toLowerCase().replace(/台/g,'臺');if(!q.every(x=>t.includes(x)))return 0}return 1})}
function results(){const F=filt(),c=T.map(()=>0);F.forEach(d=>c[jd(d).t]++);const mx=Math.max(1,...c);
  $('sumh').textContent=`符合條件的 ${F.length.toLocaleString()} 個系組`;
  $('tiers').innerHTML=T.map((t,i)=>`<button class="tier" ${hx(i)} data-tier="${i}" aria-pressed="${st.tier==i}"><b>${t[0]}</b><span><i style="width:${c[i]/mx*100}%"></i></span><span>${c[i]}</span></button>`).join('');
  const L=F.filter(d=>st.tier<0||jd(d).t==st.tier);
  L.sort((a,b)=>st.sort=='school'?a[0].localeCompare(b[0]):(st.tier<0?jd(a).t-jd(b).t:0)||(st.sort=='hard'?hard(a)-hard(b):hard(b)-hard(a)));
  $('cnt').textContent=L.length?`${st.tier<0?'全部':T[st.tier][0]}：${L.length.toLocaleString()} 個，顯示前 ${Math.min(st.n,L.length)} 個`:'沒有符合的系組，請放寬篩選條件。';
  $('res').innerHTML=L.slice(0,st.n).map(row).join('')+(L.length>st.n?'<p style="padding:16px 0"><button class="btn f" data-more>再看 30 個</button></p>':'');}
function card(){$('card').innerHTML=S.map(s=>`<div class="row"><b id="l${s}">${FULL[s]}</b><div class="bub" role="group" aria-labelledby="l${s}">${[0,...Array(15).keys()].map((_,i)=>`<button data-s="${s}" data-v="${i}" aria-pressed="${st.sc[s]==i}" aria-label="${FULL[s]} ${i?i+' 級分':'未考'}">${i||'無'}</button>`).join('')}</div></div>`).join('')+
  `<div class="row"><b id="lear">英聽</b><div class="bub ear" role="group" aria-labelledby="lear">${['','A','B','C','F'].map(v=>`<button data-ear="${v}" aria-pressed="${st.sc.ear==v}">${v||'未填'}</button>`).join('')}</div></div>`;$('demo').hidden=!st.demo}
function filters(){const gs=GROUPS.map(g=>g[0]),ms=R.majors.map((m,i)=>[m,i]).filter(([m])=>!st.g||m[1].includes(st.g));
  const o=(v,t,c)=>`<option value="${E(v)}"${String(c)===String(v)?' selected':''}>${E(t)}</option>`;
  $('fil1').innerHTML=`<div class="fil"><label class="f">搜尋學校或科系<input type="search" id="q" value="${E(st.q)}" placeholder="例如：成功大學、護理、資訊"></label>
<label class="f">學群<select id="g">${o('','全部學群',st.g)+gs.map(g=>o(g,g,st.g)).join('')}</select></label>
<label class="f">學類<select id="m">${o('','全部學類',st.m)+ms.map(([m,i])=>o(i,m[0],st.m)).join('')}</select></label>
<label class="f">地區（校本部）<select id="reg">${o('','全部地區',st.reg)+['北部','中部','南部','東部與宜蘭','離島'].map((r,i)=>o(i,r,st.reg)).join('')}</select></label>
<label class="f">公私立<select id="pub">${o('','全部',st.pub)+o(0,'公立',st.pub)+o(1,'私立',st.pub)}</select></label></div>
<div style="display:flex;flex-wrap:wrap;gap:4px 24px;align-items:center"><label class="chk"><input type="checkbox" id="spec"${st.spec?' checked':''}>隱藏特殊資格組（青年儲蓄帳戶、公費生、聯合招生等）</label><label class="chk">排序<select id="sort" style="width:auto">${o('hard','歷年門檻高的在前',st.sort)+o('easy','歷年門檻低的在前',st.sort)+o('school','依學校',st.sort)}</select></label></div>`;}

function explore(){const q=st.mq.trim();
  $('groups').innerHTML=GROUPS.map(([g,t])=>`<button data-group="${g}" aria-pressed="${!q&&st.group==g}"><b>${g}</b><span>${t}</span></button>`).join('');
  const N={};D.forEach(d=>(N[d[15]]??=[]).push(d));
  const L=R.majors.map((m,i)=>[m,i]).filter(([m,i])=>q?(m[0]+m[2]+m[3]+m[5]).includes(q)||(N[i]||[]).some(d=>d[2].includes(q)):m[1].includes(st.group));
  $('mj').innerHTML=`<h2 style="margin-bottom:14px">${q?`和「${E(q)}」有關的學類`:E(st.group)+(st.group=='跨領域'?'':'學群')}：${L.length} 個學類</h2>`+(L.map(([m,i])=>{let a=N[i]||[];const o=st.full.includes(i),jn=a.map(jd),ok=jn.filter(x=>x.t<3).length;
   if(o)a=[...a].sort((x,y)=>hard(x)-hard(y));
   return`<article class="mj" id="major-${i}"><div><h3>${E(m[0])}</h3><p class="note">${m[1].map(E).join('、')}</p><p style="margin-top:8px">${a.length} 個系組${st.demo?'':`，你的成績有 ${ok} 個落在較穩、有機會或挑戰`}</p><button class="btn" data-full="${i}" aria-expanded="${o}" style="margin-top:8px">${o?'收合校系':'列出所有校系'}</button></div><dl><dt>在學什麼</dt><dd>${E(m[2])}</dd><dt>會修的課</dt><dd>${E(m[3])}</dd><dt>先知道這些</dt><dd>${E(m[4])}</dd><dt>畢業後可能做什麼</dt><dd>${E(m[5])}</dd></dl>${o?`<div class="all">${a.map(row).join('')}</div>`:''}</article>`}).join('')||'<p>找不到，換個關鍵字試試。</p>')}

const span=s=>{const x=[...s.matchAll(/(\d+)\/(\d+)/g)].map(m=>m[1]*31+ +m[2]);return s.includes('至')&&x.length==2?Array.from({length:x[1]-x[0]+1},(_,i)=>x[0]+i):x};
function list(){$('ln').textContent=st.list.length?`（${st.list.length}）`:'';const L=st.list.map(c=>byCode[c]).filter(Boolean),c=T.map(()=>0);L.forEach(d=>c[jd(d).t]++);
  if(!L.length){$('lst').innerHTML='<h2>清單還是空的</h2><p style="margin:10px 0 16px">在落點分析或認識科系裡按「加入清單」，把想比較的校系放在這裡。最後最多可以申請 6 個。</p><a href="#explore">先去認識科系</a>';return}
  const w=[];if(L.length>6)w.push(`目前有 ${L.length} 個，正式報名最多 6 個，還要再刪 ${L.length-6} 個。`);
  if(c[0]+c[1]==0)w.push('清單裡沒有「較穩」或「有機會」的校系，建議至少放一兩個。');
  if(c[4])w.push(`有 ${c[4]} 個檢定未過，一階會直接被淘汰。`);if(c[5])w.push(`有 ${c[5]} 個要另外判讀，請打開詳細查看原因。`);
  for(let i=0;i<L.length;i++)for(let k=i+1;k<L.length;k++){const a=span(L[i][10]),b=new Set(span(L[k][10]));if(a.some(x=>b.has(x)))w.push(`二階日期可能重疊：${R.schools[L[i][1]][0]}${L[i][2]}（${L[i][10]}）和 ${R.schools[L[k][1]][0]}${L[k][2]}（${L[k][10]}）。`)}
  $('lst').innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin-bottom:12px"><h2>我的清單：${L.length} 個校系</h2><button class="btn f" id="copy">複製清單文字</button></div>${st.demo?'<p class="warn" style="margin-bottom:10px">現在是用示範成績判斷，請先到落點分析填自己的級分。</p>':''}${w.length?`<div class="warn"><ul style="margin:0;padding-left:1.2em">${w.slice(0,12).map(x=>`<li>${E(x)}</li>`).join('')}</ul>${w.length>12?`<p>另外還有 ${w.length-12} 則提醒，先刪減清單會更清楚。</p>`:''}</div>`:''}<div style="margin-top:14px">${L.map(row).join('')}</div><p class="note" style="margin-top:14px">清單只記校系，存在這台裝置的瀏覽器裡；成績不會存。用公用電腦時，離開前請把清單移除。</p>`}
const cur=()=>{const h=location.hash.slice(1);return['score','explore','list','about'].includes(h)?h:'score'};
function view(){const v=cur();for(const x of['score','explore','list','about'])$('v-'+x).hidden=x!=v;document.querySelectorAll('nav a').forEach(a=>a.hash=='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));draw()}
function draw(){const v=cur();if(v=='score')results();if(v=='explore')explore();list();window.claude?.hot?.snapshot?.(()=>st)}
function toast(t){$('toast').textContent=t;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').textContent='',2500)}
const save=()=>{try{localStorage.setItem('gsat-list',JSON.stringify(st.list))}catch{}};
const flip=(a,x)=>{const i=a.indexOf(x);i<0?a.push(x):a.splice(i,1)};
const focusBack=q=>[...document.querySelectorAll(q)].find(e=>e.offsetParent)?.focus({preventScroll:true});

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;
  if(x.s||x.ear!==undefined){if(st.demo){st.demo=false;for(const s of S)st.sc[s]=0;st.sc.ear='';toast('已清掉示範成績，請把有考的科目都填好')}x.s?st.sc[x.s]=+x.v:st.sc.ear=x.ear;J=new Map;card();draw();focusBack(x.s?`[data-s="${x.s}"][data-v="${x.v}"]`:`[data-ear="${x.ear}"]`)}
  else if(b.id=='clr'){st.demo=false;for(const s of S)st.sc[s]=0;st.sc.ear='';J=new Map;card();draw()}
  else if(x.tier){st.tier=st.tier==x.tier?-1:+x.tier;st.n=30;draw();focusBack(`[data-tier="${x.tier}"]`)}
  else if(x.open){flip(st.open,x.open);draw();focusBack(`[data-open="${x.open}"]`)}
  else if(x.star){flip(st.list,x.star);save();draw();focusBack(`[data-star="${x.star}"]`)}
  else if('more'in x){st.n+=30;draw()}
  else if(x.group){st.group=x.group;st.mq='';$('mq').value='';draw();$('mj').scrollIntoView({block:'start'})}
  else if(x.full){flip(st.full,+x.full);draw();focusBack(`[data-full="${x.full}"]`)}
  else if(x.major){const m=R.majors[x.major];st.group=m[1][0];st.mq='';$('mq').value='';if(location.hash=='#explore')draw();else location.hash='explore';setTimeout(()=>$('major-'+x.major)?.scrollIntoView({block:'start'}),60)}
  else if(b.id=='copy'){const t=st.list.map((c,i)=>{const d=byCode[c];return`${i+1}. ${R.schools[d[1]][0]} ${d[2]}（${c}）${T[jd(d).t][0]}｜二階 ${d[10]||'未列'}`}).join('\n');navigator.clipboard.writeText(t+'\n（落點僅供參考，以正式簡章為準）').then(()=>toast('已複製'),()=>toast('無法複製，請手動選取文字'))}});
document.addEventListener('change',e=>{const i=e.target.id;if(i=='base'){st.base=+e.target.value;J=new Map}else if(['g','m','reg','pub','sort'].includes(i)){st[i]=e.target.value;if(i=='g')st.m='';st.n=30;filters();$(i).focus()}else if(i=='spec')st.spec=e.target.checked;else return;draw()});
let tm;document.addEventListener('input',e=>{const i=e.target.id;if(i!='q'&&i!='mq')return;st[i]=e.target.value;st.n=30;clearTimeout(tm);tm=setTimeout(draw,180)});
addEventListener('hashchange',()=>{view();scrollTo(0,0)});

async function start(s){
  try{const l=JSON.parse(localStorage.getItem('gsat-list'));if(Array.isArray(l))st.list=l}catch{}
  if(s?.sc)st={...st,...s};
  try{const get=async(f,p)=>{const r=await fetch(f);if(!r.ok)throw 0;if(!p||!r.body)return r.json();const rd=r.body.getReader(),c=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;c.push(value);n+=value.length;$('load').textContent=`正在載入 2,240 個系組的資料…已收到 ${Math.round(n/1024)} KB`}return JSON.parse(await new Blob(c).text())};
    [D,R]=await Promise.all([get('departments.json',1),get('reference.json')])}catch{$('load').textContent='資料載入失敗，請重新整理頁面。';return}
  D.forEach(d=>byCode[d[0]]=d);st.list=st.list.filter(c=>byCode[c]);$('load').hidden=true;$('base').value=st.base;$('mq').value=st.mq;
  $('cmp').innerHTML=COMPARE.map(([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`).join('');$('dates').innerHTML=DATES.map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('');
  card();filters();view()}
if(location.hostname=='localhost')window.__t={get st(){return st},judge,conv,get D(){return D},get R(){return R},reset(){J=new Map}};
const h=window.claude?.hot;h?.ready?h.ready(start):start(h?.data)
}
