const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const {WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000, PUB=path.join(__dirname,'public');
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css'};
const ips=Object.values(os.networkInterfaces()).flat().filter(i=>i.family==='IPv4'&&!i.internal).map(i=>`http://${i.address}:${PORT}`);
const server=http.createServer((q,r)=>{
  const name=q.url.split('?')[0]; const file=path.join(PUB,path.basename(name==='/'?'index.html':name));
  fs.readFile(file,(e,d)=>{ if(e){r.writeHead(404);return r.end('Not found');}
    r.writeHead(200,{'Content-Type':TYPES[path.extname(file)]||'text/plain'}); r.end(d); });
});
const wss=new WebSocketServer({server,maxPayload:2048});
let players=new Map(), race=null, nextId=1;
const TEXTS=['the quiet library hides a loud mind that keeps typing long after the lights go out',
 'every bug you fix today teaches your fingers where the next one is hiding',
 'a small team with a sharp plan can beat a large crowd that only guesses',
 'when the network drops the real game begins so warm up your hands and race'];
const send=(ws,m)=>ws.readyState===1&&ws.send(JSON.stringify(m));
const all=m=>players.forEach((_,ws)=>send(ws,m));
const list=()=>[...players.values()];
const state=()=>all({t:'state',players:list(),race:race&&{mode:race.mode,hp:race.hp,rope:race.rope,max:race.max},ips});
function end(msg){ race=null; all({t:'end',msg,players:list()}); state(); }
wss.on('connection',ws=>{
  const p={id:nextId++,name:'Player',pos:0,wpm:0,done:false,playing:false};
  players.set(ws,p); send(ws,{t:'you',id:p.id}); state();
  ws.on('message',raw=>{
    let m; try{m=JSON.parse(raw)}catch{return}
    if(!m) return;
    if(m.t==='name') p.name=String(m.name).slice(0,14)||'Player';
    if(m.t==='start'&&!race){
      const text=TEXTS[Math.floor(Math.random()*TEXTS.length)];
      const mode=['raid','tug'].includes(m.mode)?m.mode:'battle';
      if(mode==='tug'&&players.size<2) return;
      list().forEach((x,i)=>x.team=i%2);
      list().forEach(x=>Object.assign(x,{pos:0,wpm:0,done:false,playing:true}));
      const max=Math.round(text.length*players.size*0.8);
      race={mode,text:mode==='tug'?TEXTS.join(' ')+' '+TEXTS.join(' '):text,rope:0,max,hp:max,end:Date.now()+93000};
      players.forEach((x,c)=>send(c,{t:'go',mode,text:race.text,team:x.team}));
    }
    if(race&&p.playing&&!p.done){
      if(m.t==='prog'){
        const pos=Math.min(race.text.length,Math.max(0,m.pos|0));
        if(race.mode==='raid') race.hp=Math.max(0,Math.min(race.max,race.hp-(pos-p.pos)+(m.miss?2:0)));
        if(race.mode==='tug'){ const size=list().filter(x=>x.playing&&x.team===p.team).length||1; race.rope+=(p.team?-1:1)*(pos-p.pos)/size; }
        p.pos=pos; p.wpm=m.wpm|0; p.done=pos>=race.text.length;
        if(race.mode==='raid'&&race.hp===0) return end('Boss defeated. The whole team wins!');
        if(race.mode==='tug'&&Math.abs(race.rope)>=40) return end((race.rope>0?'Pink':'Cyan')+' team wins the tug!');
        if(list().filter(x=>x.playing).every(x=>x.done))
          return end(race.mode==='raid'?'Text finished, but the boss survived.':'Race finished!');
      }
      if(m.t==='attack'&&race.mode==='battle')
        players.forEach((o,s)=>{ if(s!==ws&&o.playing&&!o.done) send(s,{t:'hit',from:p.name,kind:m.kind==='flip'?'flip':'blur'}); });
    }
    state();
  });
  ws.on('close',()=>{ players.delete(ws); if(race&&!list().some(x=>x.playing&&!x.done)) race=null; else if(race&&race.mode==='tug'&&new Set(list().filter(x=>x.playing).map(x=>x.team)).size<2) end('A team left, so the tug is over.'); state(); });
});
setInterval(()=>{ if(race&&Date.now()>race.end) end("Time's up!"); },1000);
server.listen(PORT,()=>console.log('NoNet Arena is running.\nThis laptop: http://localhost:'+PORT+'\nFriends on your hotspot: '+(ips.join('  ')||'turn the hotspot on, then restart')));
