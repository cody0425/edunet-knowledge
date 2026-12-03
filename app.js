const fmt=s=>`${Math.floor(s/60).toString().padStart(2,'0')}:${Math.floor(s%60).toString().padStart(2,'0')}`;
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let counties=[],filter='all';const resetPlayers=new WeakMap();
function init(data){
 counties=data;
 const group=document.querySelector('.filters');group.querySelectorAll('button').forEach(b=>b.remove());
 for(const c of [{id:'all',name:'全部縣市'},...data]){const b=document.createElement('button');b.dataset.city=c.id;b.textContent=c.name;b.setAttribute('aria-pressed',String(c.id==='all'));b.onclick=()=>{filter=c.id;apply()};group.insertBefore(b,document.querySelector('#resultCount'));}
 const stats=document.querySelectorAll('.stats b');stats[0].textContent=data.length;stats[1].textContent=data.reduce((n,c)=>n+c.videos.length,0);stats[2].textContent=data.length;
 for(const c of data){
  const card=document.createElement('article');card.className='county';card.id=c.id;
  card.innerHTML=`<div class="county-head"><h2 class="city-name">${esc(c.name)}<small>${esc(c.en)}</small></h2><p class="topic">${esc(c.topic)}</p><div class="tags">${c.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div></div><div class="county-body"><div class="resources"><div class="video-tabs" role="group" aria-label="${esc(c.name)}影片">${c.videos.map((v,i)=>`<button data-index="${i}" aria-pressed="false">影片${i+1} · ${fmt(v[1])}</button>`).join('')}</div><div class="video-stage"></div><p class="video-caption"></p><a class="drive-open" target="_blank" rel="noopener">在Google Drive開啟影片</a><p class="seek-note" role="status" hidden></p><div class="docs">${[['summary','報告與答詢摘錄'],['reader','主題式知識讀本']].map(([key,label])=>`<div class="doc"><b>${label}</b><a href="document.html?county=${encodeURIComponent(c.id)}&type=${key}" target="_blank" rel="noopener">${key==='reader'?'圖文讀本':'線上閱讀'}</a><a href="${esc(c.drive[key].url)}" target="_blank" rel="noopener">Word文件</a></div>`).join('')}</div><details><summary>主題與時間碼</summary><div class="chapters"></div></details></div><aside class="highlights"><h3>這個縣市的重點</h3><ul>${c.points.map(p=>`<li><b>${esc(p[0])}</b>${esc(p[1])}</li>`).join('')}</ul><p class="caution">閱讀提醒｜${esc(c.note)}</p></aside></div>`;
  document.querySelector('#cards').append(card);
  const stage=card.querySelector('.video-stage'),note=card.querySelector('.seek-note');let current=0;
  function select(index,play=false,time=null){
   current=index;const v=c.videos[current],remote=c.drive.videos[v[0]];
   stage.replaceChildren();
   function embed(){const frame=document.createElement('iframe');frame.className='drive-player';frame.title=`${c.name}簡報影片${current+1} ${v[0]}`;frame.src=`https://drive.google.com/file/d/${encodeURIComponent(remote.id)}/preview`;frame.allow='autoplay; fullscreen';frame.allowFullscreen=true;stage.replaceChildren(frame);}
   if(play)embed();else{const cover=document.createElement('button');cover.className='video-cover';cover.setAttribute('aria-label',`載入${c.name}影片${current+1}`);cover.innerHTML=`<span><b>${esc(c.name)}</b><small>載入Google Drive播放器</small></span>`;cover.onclick=embed;stage.append(cover);}
   card.querySelector('.video-caption').textContent=`${v[0]}.MOV · ${v[2]} · ${fmt(v[1])}`;
   card.querySelector('.drive-open').href=remote.url;
   card.querySelectorAll('.video-tabs button').forEach((b,i)=>{b.classList.toggle('selected',i===index);b.setAttribute('aria-pressed',String(i===index));});
   note.hidden=time===null;if(time!==null)note.textContent=`已選取影片${index+1}。請將播放器進度移至 ${fmt(time)}，時間由 ${v[0]}.MOV 的00:00起算。`;
  }
  card.querySelectorAll('.video-tabs button').forEach(b=>b.onclick=()=>{card.querySelectorAll('.chapters button').forEach(x=>x.setAttribute('aria-pressed','false'));select(Number(b.dataset.index));});
  const chapters=c.chapters.length?c.chapters:c.videos.map(v=>({stem:v[0],time:0,label:v[2]}));
  for(const ch of chapters){const i=c.videos.findIndex(v=>v[0]===ch.stem);if(i<0)continue;const b=document.createElement('button');b.textContent=`影片${i+1} ${fmt(ch.time)} · ${ch.label}`;b.setAttribute('aria-pressed','false');b.onclick=()=>{card.querySelectorAll('.chapters button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));select(i,true,ch.time);stage.scrollIntoView({behavior:'smooth',block:'center'});};card.querySelector('.chapters').append(b);}
  resetPlayers.set(card,()=>select(current));select(0);
 }
 apply();if(location.hash){const target=document.getElementById(location.hash.slice(1));if(target)target.scrollIntoView();}
}
function apply(){const q=document.querySelector('#search').value.trim().toLowerCase();let n=0;counties.forEach(c=>{const text=JSON.stringify([c.name,c.topic,c.tags,c.points,c.note,c.chapters]).toLowerCase();const show=(filter==='all'||filter===c.id)&&text.includes(q);const card=document.getElementById(c.id);card.hidden=!show;if(!show&&card.querySelector('iframe'))resetPlayers.get(card)();if(show)n++;});document.querySelector('#resultCount').textContent=`顯示 ${n} 個縣市`;document.querySelector('#empty').hidden=n!==0;document.querySelectorAll('[data-city]').forEach(b=>{const active=b.dataset.city===filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});}
document.querySelector('#search').addEventListener('input',apply);
try{init(countyData);}catch(error){document.querySelector('#cards').textContent='資料載入失敗，請重新整理頁面。';console.error(error);}
