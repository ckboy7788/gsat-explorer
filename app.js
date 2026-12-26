{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const S=['國','英','數A','數B','社','自'],FULL={國:'國文',英:'英文',數A:'數A',數B:'數B',社:'社會',自:'自然'};
const YEARS=[115,114,113,112],ORD='底後均前頂';
const T=[['較穩','t0'],['有機會','t1'],['挑戰','t2'],['差距較大','t3'],['檢定未過','t4'],['需另外判讀','t5']];
let D=[],R,byCode={},st={sc:{國:12,英:11,數A:9,數B:0,社:12,自:9,ear:''},demo:true,base:115,adj:'part',tier:-1,g:'',m:'',reg:'',pub:'',q:'',spec:true,sort:'hard',n:30,open:[],group:'資訊',mq:'',full:[],list:[],pq:'',ps:'',po:'w',pm:false,pn:30,onlyg:false,dq:null};
const parts=k=>k.match(/數A|數B|國|英|社|自/g),sum=k=>parts(k).reduce((a,x)=>a+st.sc[x],0),names=k=>parts(k).map(x=>FULL[x]).join('＋');
const hx=t=>`style="--c:var(--${T[t][1]})"`;

// 累積人數：從最高級分往下，累計到 v 級分的人數
const cnt=(y,k,v)=>R.cnt[y][k][v],pep=n=>(n>=1000?Math.round(n/100)*100:n>=100?Math.round(n/10)*10:Math.round(n)).toLocaleString();
// 名額調整的強度。part：門檻在前六成時，人數只跟著變動約三分之一；用 113 到 115 年實際門檻驗證，誤差比依比例全調小
const ADJ={part:s=>s<.6?1/3:0,full:()=>1,none:()=>0};
// 把 y 年第 j 關的門檻換成累積人數，依 116 名額×倍率調整，再對回基準年的級分；同樣接近時取較高的級分
function conv(d,i,j){const y=YEARS[i],b=st.base,[k,v]=d[12][i][1][j],n=cnt(y,k,v),q=d[16][i],r=q?d[3]*(d[6].find(x=>x[1]==k)?.[0]??q[1][j])/(q[0]*q[1][j]):1,N=n*r**ADJ[st.adj](n/cnt(y,k,0));
  if(!v||y==b&&N==n)return{t:v,n,N,r};let t=0,g=1e9;R.cnt[b][k].forEach((c,x)=>{const e=Math.abs(c-N);if(e<=g+1e-9){g=e;t=x}});return{t,n,N,r}}

function judge(d){
  const [,,,,req,ear,rule,,,,,,hist,,fl]=d,why=[],std=R.std[st.base];
  S.forEach((s,i)=>{const q=req[i];if(q!='-'&&st.sc[s]<std[s][q])why.push(st.sc[s]?`${FULL[s]}要${q}標 ${std[s][q]}，你是 ${st.sc[s]}`:`${FULL[s]}要${q}標，你沒有這科成績`)});
  if(ear){const o='FCBA',x=st.sc.ear;if(!x||o.indexOf(x)<o.indexOf(ear))why.push(`英聽要 ${ear} 級${x?`，你是 ${x} 級`:'，你還沒填'}`)}
  const miss=[...new Set(rule.flatMap(r=>parts(r[1])))].filter(s=>!st.sc[s]);
  if(miss.length)why.push(`篩選要看${miss.map(s=>FULL[s]).join('、')}，你沒有這科成績`);
  const ys=[];hist.forEach((h,i)=>{if(!h||h[0]!=1)return;const y=YEARS[i],steps=h[1].map(([k,v],j)=>{const c=conv(d,i,j);return{k,v,...c,diff:sum(k)-c.t,tol:parts(k).length<3?1:2}});
    ys.push({y,steps,pass:steps.every(s=>s.diff>=0),clear:steps.every(s=>s.diff>=1),near:steps.every(s=>s.diff>=-s.tol)})});
  let t,msg;
  if(why.length){t=4;msg=why[0]}
  else if(/[ANH]/.test(fl)){t=5;msg=/A/.test(fl)?'另外要看 APCS 成績':/N/.test(fl)?'不是用學測倍率篩選':'可能另有術科或其他篩選'}
  else if(!ys.length){t=5;msg='沒有規則相同的年份可以比較'}
  else{
    const n=ys.length,p=ys.filter(y=>y.pass).length,L=ys[0],w=L.steps.reduce((a,b)=>b.diff/b.tol<a.diff/a.tol?b:a);
    if(n>1&&ys.every(y=>y.clear)&&!fl.includes('m')&&L.y==115)t=0;
    else if(L.pass&&p*2>=n)t=1;else if(p||ys.some(y=>y.near))t=2;else t=3;
    msg=`${n} 個可比年份通過 ${p} 個；最關鍵是${names(w.k)}，${w.diff>0?`比換算門檻高 ${w.diff} 級分`:w.diff?`比換算門檻低 ${-w.diff} 級分`:'剛好等於換算門檻'}（累積約 ${pep(w.N)} 人，你約 ${pep(cnt(st.base,w.k,sum(w.k)))} 人）`}
  return{t,msg,why,ys}}
let J=new Map;
const jd=d=>{let j=J.get(d[0]);if(!j)J.set(d[0],j=judge(d));return j};
// 門檻高低：取最近一年各關中累積人數最少的一關
function hard(d){if(d.h!==undefined)return d.h;let r=1e9;for(let i=0;i<4;i++){const h=d[12][i];if(h&&h[0]<2){r=Math.min(...h[1].map(([k,v])=>cnt(YEARS[i],k,v)));break}}return d.h=r}

const FL={A:'APCS 組：除了學測，還要看大學程式設計先修檢測（APCS）成績，請查簡章。',N:'沒有列出學測倍率篩選，可能用術科、資格或其他方式選才，請查簡章。',H:'預計甄試人數和學測倍率算出來的人數對不上，可能還有術科、APCS 或其他篩選，請查簡章。',Y:'青年儲蓄帳戶組：有特定申請資格，一般應屆生通常不適用。',U:'這類招生組常限定申請資格，例如經濟或文化不利的學生，請先確認簡章。',P:'公費生：通常有服務義務或身分限制，請先看清楚規定。',S:'這一組名稱特殊，可能有申請資格或另外的條件，請先看簡章。',m:'116 的倍率和 115 不同，門檻可能跟著變動，所以不列入較穩。',q:'116 的招生名額和 115 差了兩成以上，門檻可能跟著變動。',u:'這一組的 116 規則還沒有和另一個來源比對，請先查甄選會簡章。'};
function detail(d){
  const j=jd(d),[code,,,quota,req,ear,rule,pct,s2,num,date,tie,hist,adm,fl,mi]=d,m=R.majors[mi],std=R.std[st.base];
  const rq=S.map((s,i)=>req[i]=='-'?'':`<li>${FULL[s]}${req[i]}標（${st.base} 年為 ${std[s][req[i]]} 級分）${st.sc[s]>=std[s][req[i]]?'<span class="ok">達到</span>':'<span class="no">未達</span>'}</li>`).join('')+(ear?`<li>英聽 ${E(ear)} 級以上</li>`:'');
  const yr=YEARS.map((y,i)=>{const h=hist[i];if(!h)return`<div class="yr"><b>${y} 年</b>　沒有對應的門檻資料</div>`;
    if(h[0]==2)return`<div class="yr"><b>${y} 年</b>　${E(h[1])}<br><span class="note">數字無法辨識，不採用</span></div>`;
    if(!h[0])return`<div class="yr"><b>${y} 年</b>　${h[1].map(([k,v])=>names(k)+' '+v).join('、')}<br><span class="note">篩選科目或順序和 116 不同，只供參考，不列入判斷</span></div>`;
    const q=d[16][i];return`<div class="yr"><b>${y} 年</b>${q?`<span class="note">　招生 ${q[0]} 名，116 年 ${quota} 名</span>`:'<span class="note">　沒有當年名額，人數不調整</span>'}${h[1].map(([k,v],j)=>{const c=conv(d,i,j),x=sum(k)-c.t,me=cnt(st.base,k,sum(k)),was=q?.[1][j],now=rule.find(e=>e[1]==k)?.[0];return`<div style="margin-top:4px">${names(k)} ${v} 級分，累積 ${c.n.toLocaleString()} 人${was&&now&&was!=now?`（倍率 ${was} 改 ${now}）`:''}${Math.abs(c.N-c.n)>=1?`，依名額倍率調整為約 ${pep(c.N)} 人`:''}<br>${y==st.base?'相當於約':`換成 ${st.base} 年約`} ${c.t} 級分；你 ${sum(k)} 級分，累積 ${me.toLocaleString()} 人 <span class="${x<0?'no':'ok'}">${x<0?'差 '+-x+' 級分':x?'高 '+x+' 級分':'剛好'}</span></div>`}).join('')}</div>`}).join('');
  const ad=YEARS.map((y,i)=>{const a=adm[i];return a?`<li>${y} 年：${a[0]=='正取'?'只錄取到正取':a[0]=='無'?'無人錄取':'遞補到'+E(a[0])}${a[1]?`，約等於二階第 ${a[1]} 名`:''}</li>`:''}).join('');
  return`<div class="dx">${[...fl].map(f=>`<p class="warn full">${FL[f]}</p>`).join('')}
<div class="full intro"><h4>這個系在學什麼：${E(m[0])}</h4><p>${E(m[2])}</p><p class="note">${E(m[4])}</p><button class="btn" data-major="${mi}" style="margin-top:8px">看完整介紹與同類校系</button></div>
<div><h4>第一關：檢定標準</h4>${rq?`<ul>${rq}</ul>`:'<p>沒有檢定標準。</p>'}
<h4 style="margin-top:12px">第二關：倍率篩選（招生 ${quota} 名）</h4>${rule.length?`<ul>${rule.map(([x,k])=>`<li>${names(k)}：${x} 倍，約留下 ${Math.ceil(quota*x-1e-9)} 人</li>`).join('')}</ul>`:'<p>沒有列出學測倍率。</p>'}${tie?`<p class="note">同分時的比較順序：${E(tie)}</p>`:''}
<h4 style="margin-top:12px">第三關：二階甄試</h4><p>學測佔 ${E(pct)}；${E(s2)}</p><p>預計 ${num} 人參加，日期 ${E(date)||'未列'}</p><p style="margin-top:6px">準備：<a href="#prep" data-go="${m[1][0]}">備審重點</a>${/面試|面談|口試/.test(s2)?`、<a href="#talk" data-go="${m[1][0]}">面試題</a>`:''}${tests(d).length?`、<a href="#paper" data-goq="${code}">筆試說明</a>`:''}</p></div>
<div><h4>歷年一階最低通過級分</h4>${yr}${ad?`<h4 style="margin-top:12px">最後錄取到第幾名</h4><ul>${ad}</ul>`:''}</div>
<p class="note full">校系代碼 ${E(code)}。科系介紹是本站撰寫的一般說明；歷年門檻與遞補名次整理自甄選會公告。正式規則請以甄選會簡章為準。</p></div>`}
function row(d){const j=jd(d),o=st.open.includes(d[0]),s=st.list.includes(d[0]);
  return`<div class="d${o?' open':''}" data-c="${d[0]}"><div class="dh"><span class="tag" ${hx(j.t)}>${T[j.t][0]}</span><button class="nm" data-open="${d[0]}" aria-expanded="${o}"><span>${E(R.schools[d[1]][0])}</span><b>${E(d[2])}</b><span>${E(j.msg)}　${o?'收合':'看詳細'}</span></button><button class="btn star" data-star="${d[0]}" aria-pressed="${s}">${s?'已加入':'加入清單'}</button></div>${o?detail(d):''}</div>`}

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
// 備審、面試、筆試分頁
const ext=(u,t)=>`<a href="${E(u)}" target="_blank" rel="noopener">${t}</a>`;
function picks(){document.querySelectorAll('[data-pick]').forEach(e=>e.innerHTML=GROUPS.map(([g])=>`<button data-pg="${g}" aria-pressed="${st.group==g}">${g}</button>`).join(''))}
const gname=g=>g=='跨領域'?'跨領域（不分系、學士班）':g+'學群',ul=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
function prep(){picks();const g=GUIDE[st.group];$('pg').innerHTML=`<div class="gd"><h3 style="font-size:22px;font-weight:900">${gname(st.group)}</h3><div class="two"><div><h3>大學想看到什麼</h3><p>${g.want}</p><p class="note" style="margin-top:8px">取自個別大學的準備指引，除另外註明外是 115 學年度，只是例子。你的系請看<a href="https://www.cac.edu.tw/apply115/guide.php" target="_blank" rel="noopener">甄選會準備指引專區</a>，116 版公布後改看新版。</p></div><div><h3>${st.group=='建築設計'?'作品集怎麼排':'可以拿出來的材料'}</h3>${ul(g.mats)}${g.matnote.map(x=>`<p>${x}</p>`).join('')}</div></div><p style="margin-top:16px"><a href="#talk">看${gname(st.group)}的面試題</a></p></div>`}
// 題目：[問題, 參考回答, 出處學系, 彙整單位, 連結]；沒有出處的是練習題
const ans=t=>`<details class="ans"><summary>看參考回答</summary><p>${E(t)}</p></details>`;
const qrow=q=>`<div class="q"><b>${E(q[0])}</b><span class="note">${q[2]?`${E(q[2])}，${ext(q[4],E(q[3]))}`:'練習題'}</span>${ans(q[1])}</div>`;
const ASKQ=[];{let i=0;for(const[c,l]of ASK)for(const q of l)ASKQ.push([q,'每個系都可能問：'+c,ASKA[i++],c])}
function pool(){const g=GUIDE[st.group].qs.map(q=>[q[0],gname(st.group)+(q[2]?`，${q[2]}`:'，練習題'),q[1]]);return st.onlyg?g:g.concat(ASKQ)}
function nextq(){const p=pool().filter(x=>x[0]!=st.dq?.[0]);st.dq=p[Math.floor(Math.random()*p.length)]}
function dcard(){if(!st.dq?.[2])nextq();$('dq').textContent=st.dq[0];$('dqs').textContent=st.dq[1];$('dqa').innerHTML=ans(st.dq[2]);$('onlyg').checked=!!st.onlyg}
function talk(){picks();dcard();const g=GUIDE[st.group];
  $('tg').innerHTML=`<div class="gd"><h3 style="font-size:22px;font-weight:900">${gname(st.group)}</h3><h3 style="margin-top:14px">面試前先問自己</h3>${ul(g.self)}<h3 style="margin:18px 0 6px">面試題</h3>${g.qs.map(qrow).join('')}${g.tip?`<p class="warn" style="margin-top:12px">${g.tip}</p>`:''}<p style="margin-top:16px"><a href="#prep">看${gname(st.group)}的備審重點</a></p></div>`;
  $('ask').innerHTML=ASK.map(([c,l])=>`<details><summary>${c}（${l.length} 題）</summary>${ASKQ.filter(q=>q[3]==c).map(q=>`<div class="q"><b>${E(q[0])}</b>${ans(q[2])}</div>`).join('')}</details>`).join('')}
// 二階項目中的筆試；不含術科與口試
const tests=d=>(d[8]||'').split('、').filter(x=>/筆試|測驗/.test(x)&&!/肢體|專長|術科|口試/.test(x));
const SUB=[['數學',/數學/],['物理',/物理/],['化學',/化學/],['生物',/生物/],['地球科學',/地球科學/],['英文',/英文/],['國文',/語文|國文|寫作筆試/],['閱讀寫作',/論文|心得/],['資訊',/電腦/],['自然綜合',/科學(概|觀)念/],['認識本系',/認識本系|座談|團體面談|團體面試|性向/]];
let PL=null;
function papers(){if(PL)return PL;PL=[];for(const d of D){const t=tests(d);if(!t.length)continue;const s=t.join('、'),n=PNOTE[d[0]],sub=new Set((n?.[2]||'').split(' ').filter(Boolean));for(const[k,r]of SUB)if(r.test(s))sub.add(k);if(!sub.size)sub.add('未註明');
    const dt=(d[10]||'').match(/(\d+)\/(\d+)/);PL.push({d,t,sub:[...sub],w:t.reduce((a,x)=>a+(+(x.match(/(\d+)%/)||[])[1]||0),0),dt:dt?dt[1]*31+ +dt[2]:999})}return PL}
function paper(){const A=papers(),q=st.pq.trim().toLowerCase().replace(/台/g,'臺').split(/\s+/).filter(Boolean);$('ph2').textContent=`${A.length} 個系組有筆試`;
  const c={};A.forEach(x=>x.sub.forEach(s=>c[s]=(c[s]||0)+1));$('ps').innerHTML='<option value="">全部科目</option>'+[...SUB.map(s=>s[0]),'其他','未註明'].filter(s=>c[s]).map(s=>`<option value="${s}"${st.ps==s?' selected':''}>${s=='認識本系'?'認識本系、座談附筆試':s}（${c[s]}）</option>`).join('');$('po').value=st.po;$('pm').checked=st.pm;$('pq').value=st.pq;
  const L=A.filter(x=>(!st.ps||x.sub.includes(st.ps))&&(!st.pm||st.list.includes(x.d[0]))&&q.every(k=>(R.schools[x.d[1]][0]+x.d[2]+x.d[0]+x.t).toLowerCase().includes(k))).sort((a,b)=>(st.po=='w'?b.w-a.w:st.po=='d'?a.dt-b.dt:0)||a.d[0].localeCompare(b.d[0]));
  $('pc').textContent=L.length?`${L.length} 個，顯示前 ${Math.min(st.pn,L.length)} 個`:st.pm&&!st.list.length?'我的清單還是空的，請先在落點分析或認識科系加入校系。':'沒有符合的系組。如果你要找的系不在這裡，代表 116 簡章整理裡沒有列筆試。';
  $('pl').innerHTML=L.slice(0,st.pn).map(({d,t,sub})=>{const n=PNOTE[d[0]],s=st.list.includes(d[0]);return`<div class="pp"><div><h3><span>${E(R.schools[d[1]][0])}</span>${E(d[2])}</h3><p class="it">${t.map(E).join('、')}</p><p class="note">甄試日期 ${E(d[10])||'未列'}</p></div><div><p>${n?`<b>115 年的說明</b>　${E(n[0])}`:sub[0]=='未註明'?'簡章整理沒有寫考什麼科目。':'還沒找到官方的範圍說明。'}${PAST.some(p=>p[2]==d[0])?'　<button class="lk" data-to="past">有考古題</button>':''}</p><p class="note" style="margin-top:4px">${n?`來源：${ext(PSRC[n[1]][1],E(PSRC[n[1]][0]))}　`:''}${ext(`https://www.cac.edu.tw/mobile_apply116/coLqrys_appLyk_cK84rTs6/html/116_${d[0]}.htm`,'116 校系分則')}</p><button class="btn star" data-star="${d[0]}" aria-pressed="${s}" style="margin-top:8px">${s?'已加入':'加入清單'}</button></div></div>`}).join('')+(L.length>st.pn?'<p style="padding:16px 0"><button class="btn f" data-pmore>再看 30 個</button></p>':'');
  $('past').innerHTML=PAST.map(([k,n,,l,t])=>`<div class="pp"><div><h3><span>${k}</span>${E(n)}</h3></div><div><p>${E(t)}</p><p style="margin-top:4px">${l.map(([y,u])=>ext(u,E(y)+' 學年度')).join('　')}</p></div></div>`).join('')}

const TABS=['prep','score','explore','list','about','talk','paper'],LOT=['score','explore','list','about'];
const cur=()=>{const h=location.hash.slice(1);return TABS.includes(h)?h:'score'};
function view(){const v=cur();for(const x of TABS)$('v-'+x).hidden=x!=v;const l=LOT.includes(v);$('sub').hidden=!l;const on=(q,t)=>document.querySelectorAll(q).forEach(a=>a.hash=='#'+t?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));on('#main a',l?'score':v);on('#sub a',v);draw()}
function draw(){const v=cur();if(v=='score')results();if(v=='explore')explore();if(v=='prep')prep();if(v=='talk')talk();if(v=='paper')paper();list();window.claude?.hot?.snapshot?.(()=>st)}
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
  else if('pmore'in x){st.pn+=30;draw()}
  else if(x.pg){st.group=x.pg;st.dq=null;draw();focusBack(`[data-pg="${x.pg}"]`)}
  else if(x.to)$(x.to).closest('.blk').scrollIntoView({block:'start'})
  else if(b.id=='next'){nextq();dcard()}
  else if(x.group){st.group=x.group;st.mq='';$('mq').value='';draw();$('mj').scrollIntoView({block:'start'})}
  else if(x.full){flip(st.full,+x.full);draw();focusBack(`[data-full="${x.full}"]`)}
  else if(x.major){const m=R.majors[x.major];st.group=m[1][0];st.mq='';$('mq').value='';if(location.hash=='#explore')draw();else location.hash='explore';setTimeout(()=>$('major-'+x.major)?.scrollIntoView({block:'start'}),60)}
  else if(b.id=='copy'){const t=st.list.map((c,i)=>{const d=byCode[c];return`${i+1}. ${R.schools[d[1]][0]} ${d[2]}（${c}）${T[jd(d).t][0]}｜二階 ${d[10]||'未列'}`}).join('\n');navigator.clipboard.writeText(t+'\n（落點僅供參考，以正式簡章為準）').then(()=>toast('已複製'),()=>toast('無法複製，請手動選取文字'))}});
document.addEventListener('click',e=>{const g=e.target.closest('[data-go],[data-goq]');if(!g)return;if(g.dataset.go){st.group=g.dataset.go;st.dq=null}else{st.pq=g.dataset.goq;st.ps='';st.pm=false}});
document.addEventListener('change',e=>{const i=e.target.id;if(i=='base'){st.base=+e.target.value;J=new Map}else if(['g','m','reg','pub','sort'].includes(i)){st[i]=e.target.value;if(i=='g')st.m='';st.n=30;filters();$(i).focus()}else if(i=='spec')st.spec=e.target.checked;else if(i=='onlyg'){st.onlyg=e.target.checked;st.dq=null}else if(i=='pm'){st.pm=e.target.checked;st.pn=30}else if(i=='ps'||i=='po'){st[i]=e.target.value;st.pn=30;draw();$(i).focus();return}else return;draw()});
let tm;document.addEventListener('input',e=>{const i=e.target.id;if(!['q','mq','pq'].includes(i))return;st[i]=e.target.value;st.n=st.pn=30;clearTimeout(tm);tm=setTimeout(draw,180)});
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
