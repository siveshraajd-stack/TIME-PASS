const $=s=>document.querySelector(s);
const WORDS='code stack queue night campus signal friend rapid logic array bright storm pixel ghost quest river laser orbit train smart brave focus spark cloud tiger'.split(' ');
const CODE=['for (int i = 0; i < n; i++) { sum += a[i]; }','while (l <= r) { int m = l + (r - l) / 2; }','vector<int> v(n, 0); sort(v.begin(), v.end());','if (head == nullptr) return head; stack<char> s;'];
let ws,me,G=null;
function go(id){ document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===id)); if(id!=='play') G=null; }
function rng(seed){ return()=>(seed=(seed*48271)%2147483647)/2147483647; }
function solo(mode){
  const d=new Date(), r=mode==='daily'?rng(d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()):Math.random;
  const text=mode==='code'?CODE[Math.floor(r()*CODE.length)]:Array.from({length:18},()=>WORDS[Math.floor(r()*WORDS.length)]).join(' ');
  const key=mode==='daily'?'daily-'+d.toDateString():mode+':'+(mode==='code'?text:'');
  let ghost=null; try{ghost=JSON.parse(localStorage.getItem(key))}catch{}
  begin(text,mode,{key,ghost});
}
function begin(text,mode,extra={}){
  go('play'); G={text,mode,pos:0,miss:0,combo:0,start:0,times:[],done:false,...extra};
  $('#boss').hidden=mode!=='raid'&&mode!=='tug'; $('#face').textContent=mode==='tug'?(extra.team?'You are team Cyan':'You are team Pink'):'👾'; $('#track').innerHTML=''; $('#msg').textContent=extra.ghost?'Your ghost is waiting. Start typing.':'Start typing.';
  $('#type').value=''; $('#type').disabled=false; $('#type').focus(); $('#text').className=''; draw();
}
const wpm=()=>G.start?Math.round(G.pos/5/(Math.max(1000,Date.now()-G.start)/60000)):0;
function draw(){
  const t=G.text,p=G.pos, el=$('#text'); el.textContent='';
  [['s',t.slice(0,p)],['u',t[p]||''],['span',t.slice(p+1)]].forEach(([tag,v])=>{const n=document.createElement(tag);n.textContent=v;el.append(n)});
  $('#wpm').textContent=wpm()+' wpm'; $('#acc').textContent=(p+G.miss?Math.round(p/(p+G.miss)*100):100)+'%'; $('#combo').textContent='Combo '+G.combo;
  const c=(t[p]||'').toLowerCase(); document.querySelectorAll('#kb b').forEach(k=>k.classList.toggle('next',k.dataset.k===c));
}
function runners(list){
  const tr=$('#track'); tr.textContent='';
  list.forEach(r=>{const d=document.createElement('div'),s=document.createElement('span');s.textContent=r.icon+' '+r.name;s.style.left=r.f*75+'%';d.append(s);tr.append(d)});
}
let actx;
function beep(f){ try{actx=actx||new AudioContext(); const o=actx.createOscillator(),g=actx.createGain(); o.frequency.value=f; g.gain.value=.04; o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime+.05);}catch{} }
$('#type').addEventListener('input',e=>{
  const typed=e.target.value; e.target.value='';
  if(!G||G.done) return;
  for(const ch of typed){
    if(G.pos>=G.text.length) break;
    G.start=G.start||Date.now();
    const ok=ch===G.text[G.pos];
    if(ok){ G.pos++; G.combo++; G.times.push(Date.now()-G.start); beep(400+Math.min(G.combo,30)*15);
      if(G.net&&G.mode==='battle'&&G.combo%20===0){ tx({t:'attack',kind:G.combo%40?'blur':'flip'}); $('#msg').textContent='Attack sent!'; } }
    else { G.miss++; G.combo=0; beep(120); const b=$('#text'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
    if(G.net) tx({t:'prog',pos:G.pos,wpm:wpm(),miss:!ok});
  }
  draw();
  if(G.pos>=G.text.length){
    G.done=true; $('#msg').textContent=`Finished at ${wpm()} wpm.`+(G.net?' Waiting for the others.':' Tap the title to play again.');
    if(!G.net){ const time=G.times.at(-1); if(!G.ghost||time<G.ghost.at(-1)){ try{localStorage.setItem(G.key,JSON.stringify(G.times))}catch{} $('#msg').textContent+=' New best!'; } }
  }
});
setInterval(()=>{
  if(!G||G.net) return;
  const list=[{icon:'🚀',name:'You',f:G.pos/G.text.length}];
  if(G.ghost){ const el=G.start?Date.now()-G.start:0; list.push({icon:'👻',name:'Best run',f:G.ghost.filter(t=>t<=el).length/G.text.length}); }
  runners(list); if(G.start&&!G.done) $('#wpm').textContent=wpm()+' wpm';
},150);
const tx=m=>ws&&ws.readyState===1&&ws.send(JSON.stringify(m));
if(location.protocol.startsWith('http')){
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);
  ws.onopen=()=>{ $('#net').textContent='Connected to arena'; tx({t:'name',name:$('#name').value}); };
  ws.onclose=()=>$('#net').textContent='Disconnected. Refresh to rejoin.';
  ws.onmessage=e=>{
    const m=JSON.parse(e.data);
    if(m.t==='you') me=m.id;
    if(m.t==='state'){
      $('#join').textContent='Friends join your hotspot and open: '+(m.ips.join(' or ')||location.origin);
      const who=$('#who'); who.textContent=''; m.players.forEach(p=>{const li=document.createElement('li');li.textContent=p.name+(p.id===me?' (you)':'');who.append(li)});
      if(G&&G.net&&m.race){ runners(m.players.filter(p=>p.playing).map(p=>({icon:p.done?'🏁':'🚀',name:`${p.name} ${p.wpm}`,f:p.pos/G.text.length}))); $('#hp').style.width=(m.race.mode==='tug'?Math.max(0,Math.min(100,50+m.race.rope*1.25)):m.race.hp/m.race.max*100)+'%'; }
    }
    if(m.t==='go'){ begin(m.text,m.mode,{net:true,team:m.team}); $('#hp').style.width=m.mode==='tug'?'50%':'100%'; $('#msg').textContent=m.mode==='raid'?'Damage the boss together. Typos heal it.':m.mode==='tug'?'Type to pull. Pink fills the bar, Cyan empties it.':'Every 20 clean keys attacks your rivals.'; }
    if(m.t==='hit'&&G){ $('#text').className=m.kind; $('#msg').textContent=m.from+' hit you!'; setTimeout(()=>$('#text').className='',2500); }
    if(m.t==='end'&&G){ G.done=true; $('#type').disabled=true; const rank=m.players.filter(p=>p.playing).sort((a,b)=>b.pos-a.pos||b.wpm-a.wpm).map((p,i)=>`${i+1}. ${p.name} (${p.wpm} wpm)`).join('  '); $('#msg').textContent=`${m.msg} ${rank}`; }
  };
}
$('#name').value='Player'+Math.floor(Math.random()*90+10);
$('#name').onchange=e=>tx({t:'name',name:e.target.value});
['qwertyuiop','asdfghjkl','zxcvbnm',' '].forEach(row=>{const d=document.createElement('div');[...row].forEach(c=>{const k=document.createElement('b');k.dataset.k=c;k.textContent=c===' '?'space':c;if(c===' ')k.style.flexBasis='260px';d.append(k)});$('#kb').append(d)});
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.go){ go(b.dataset.go); if(b.dataset.go==='bug') bugStart(); if(b.dataset.go==='dots') dotsStart(); if(b.dataset.go==='lobby'&&(!ws||ws.readyState!==1)) $('#join').textContent='Friend play needs the server. Run start.bat or "node server.js", then open http://localhost:3000.'; }
  if(b.dataset.solo) solo(b.dataset.solo);
  if(b.dataset.start) tx({t:'start',mode:b.dataset.start});
});
go('home');
