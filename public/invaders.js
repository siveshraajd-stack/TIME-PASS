// Word Invaders: type falling words; press space to fire a charged nova
const cv=$('#cv'),cx=cv.getContext('2d'),zin=$('#ztype');
let Z=null;
function zapStart(){
  cancelAnimationFrame(Z&&Z.raf);
  Z={words:[],bits:[],score:0,lives:3,charge:0,target:null,last:performance.now(),next:0,time:0};
  zin.value=''; zin.focus(); Z.raf=requestAnimationFrame(tick);
}
function boom(w){
  for(let i=0;i<22;i++) Z.bits.push({x:w.x+30,y:w.y,vx:Math.random()*240-120,vy:Math.random()*240-120,t:.7});
  Z.words.splice(Z.words.indexOf(w),1); if(Z.target===w) Z.target=null;
}
function tick(now){
  if(!$('#zap').classList.contains('on')) return;
  const dt=Math.min(.05,(now-Z.last)/1000); Z.last=now; Z.time+=dt; Z.next-=dt;
  if(Z.next<=0){
    const free=WORDS.filter(w=>!Z.words.some(o=>o.w[0]===w[0])), w=free[Math.floor(Math.random()*free.length)];
    if(w) Z.words.push({w,n:0,x:20+Math.random()*(cv.width-110),y:0,v:28+Z.time*.7});
    Z.next=Math.max(.7,2.2-Z.time/50);
  }
  cx.clearRect(0,0,cv.width,cv.height); cx.font='bold 22px monospace';
  for(const w of [...Z.words]){
    w.y+=w.v*dt;
    if(w.y>cv.height-24){ Z.lives--; boom(w); beep(90); continue; }
    if(w===Z.target){ cx.strokeStyle='#4de1ff'; cx.beginPath(); cx.moveTo(cv.width/2,cv.height); cx.lineTo(w.x+20,w.y); cx.stroke(); }
    cx.fillStyle='#9dff6b'; cx.fillText(w.w.slice(0,w.n),w.x,w.y);
    cx.fillStyle=w===Z.target?'#ffd23f':'#fff'; cx.fillText(w.w.slice(w.n),w.x+cx.measureText(w.w.slice(0,w.n)).width,w.y);
  }
  Z.bits=Z.bits.filter(b=>(b.t-=dt)>0);
  for(const b of Z.bits){ b.x+=b.vx*dt; b.y+=b.vy*dt; cx.fillStyle='#ff5da2'; cx.fillRect(b.x,b.y,4,4); }
  $('#zinfo').textContent=`Score ${Z.score}   Lives ${'❤'.repeat(Math.max(0,Z.lives))}   ${Z.charge>=8?'Nova ready: press space':'Nova '+Z.charge+'/8'}`;
  if(Z.lives<=0){
    let best=0; try{best=+localStorage.getItem('zap')||0; localStorage.setItem('zap',Math.max(best,Z.score))}catch{}
    $('#zinfo').textContent=`Game over. Score ${Z.score}, best ${Math.max(best,Z.score)}. Press Restart.`; return;
  }
  Z.raf=requestAnimationFrame(tick);
}
zin.addEventListener('input',()=>{
  const typed=zin.value.toLowerCase(); zin.value='';
  if(!Z||Z.lives<=0) return;
  for(const c of typed){
    if(c===' '){ if(Z.charge>=8){ Z.charge=0; [...Z.words].forEach(w=>{Z.score+=w.w.length;boom(w)}); beep(900); } continue; }
    const t=Z.target||Z.words.find(w=>w.w[0]===c);
    if(t&&t.w[t.n]===c){ Z.target=t; t.n++; beep(500+t.n*60); if(t.n===t.w.length){ Z.score+=t.w.length*10; Z.charge++; boom(t); } }
    else { Z.charge=Math.max(0,Z.charge-1); beep(120); }
  }
});
$('#zagain').onclick=zapStart;
document.addEventListener('click',e=>{ if(e.target.closest('[data-go="zap"]')) zapStart(); });
