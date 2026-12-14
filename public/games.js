// Bug hunt: [lines, index of the broken line, reason]
const BUGS=[
 [['int sum = 0;','for (int i = 0; i <= n; i++)','  sum += a[i];'],1,'i <= n reads past the end of the array.'],
 [['int l = 0, r = n - 1;','while (l <= r) {','  int m = (l + r) / 2;','  if (a[m] < x) l = m;','  else r = m - 1; }'],3,'l = m can loop forever. Use m + 1.'],
 [['Node* t = head;','while (t != nullptr) {','  delete t;','  t = t->next; }'],3,'t is read after it was deleted.'],
 [['stack<int> s;','int x = s.top();','s.push(5);'],1,'top() on an empty stack is undefined.'],
 [['int fact(int n) {','  return n * fact(n - 1);','}'],1,'There is no base case, so it recurses forever.']];
let bi,score,t0;
function bugStart(){ bi=0; score=0; bugShow(); }
function bugShow(){
  const box=$('#code'); box.textContent='';
  if(bi>=BUGS.length){ $('#bugInfo').textContent=`Final score: ${score}. Pass the device and beat it.`; return; }
  const [lines,bad,why]=BUGS[bi]; t0=Date.now(); let answered=false;
  $('#bugInfo').textContent=`Round ${bi+1} of ${BUGS.length}. Tap the broken line. Faster answers score more.`;
  lines.forEach((line,i)=>{const b=document.createElement('button');b.textContent=line;b.onclick=()=>{
    if(answered) return; answered=true;
    const pts=i===bad?Math.max(20,100-Math.floor((Date.now()-t0)/500)):0; score+=pts;
    $('#bugInfo').textContent=`${pts?'Correct, +'+pts:'Missed'}. ${why}`; box.children[bad].style.background='#1f7a4d';
    setTimeout(()=>{bi++; if($('#bug').classList.contains('on')) bugShow();},2200);
  };box.append(b)});
}
// Dots and boxes, 4 x 4
function dotsStart(){
  const g=$('#grid'); g.textContent=''; let turn=0; const names=['🔥','🧊'], sc=[0,0], cells=[];
  const say=()=>$('#turn').textContent=sc[0]+sc[1]===16?(sc[0]===sc[1]?'Draw!':names[sc[0]>sc[1]?0:1]+' wins!'):`${names[turn]} to move.  🔥 ${sc[0]}  🧊 ${sc[1]}`;
  for(let y=0;y<9;y++){ cells[y]=[]; for(let x=0;x<9;x++){
    const edge=(x+y)%2===1, el=document.createElement(edge?'button':x%2?'span':'i'); cells[y][x]=el; g.append(el);
    if(edge){ el.setAttribute('aria-label',`line ${y} ${x}`); el.onclick=()=>{
      if(el.dataset.on) return; el.dataset.on=1; el.style.background=turn?'#4de1ff':'#ff5da2'; let got=0;
      for(let by=1;by<9;by+=2) for(let bx=1;bx<9;bx+=2){ const box=cells[by][bx];
        if(!box.textContent&&[cells[by-1][bx],cells[by+1][bx],cells[by][bx-1],cells[by][bx+1]].every(s=>s.dataset.on)){ box.textContent=names[turn]; sc[turn]++; got++; } }
      if(!got) turn=1-turn; say(); }; }
  } }
  say();
}
$('#again').onclick=dotsStart;
