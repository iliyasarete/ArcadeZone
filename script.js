const $=s=>document.querySelector(s);
const store={get:(k,d)=>+(localStorage.getItem("az_"+k)||d),set:(k,v)=>localStorage.setItem("az_"+k,v)};
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function topScores(){const s=[["🐍",store.get("snakeBest",0)],["🐦",store.get("flapBest",0)],["🔢",store.get("gBest",0)]];$("#topScores").innerHTML="🏆 "+s.map(x=>`${x[0]} ${x[1]}`).join(" · ")}
topScores();
// Tabs
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>{document.querySelectorAll("#tabs button").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".game").forEach(g=>g.classList.toggle("active",g.id==="g-"+b.dataset.game));stopAll()});
function stopAll(){snake.on=false;flap.on=false;br.on=false;clearInterval(memTimer)}

/* ---------- SNAKE ---------- */
const sc=$("#snakeCanvas"),sctx=sc.getContext("2d"),C=21,cell=420/C;
const snake={body:[{x:10,y:10}],dir:{x:1,y:0},next:{x:1,y:0},food:{x:15,y:10},on:false,timer:null,score:0};
function placeFood(){do{snake.food={x:Math.floor(Math.random()*C),y:Math.floor(Math.random()*C)}}while(snake.body.some(b=>b.x===snake.food.x&&b.y===snake.food.y))}
function drawSnake(){
 sctx.fillStyle="#120a2a";sctx.fillRect(0,0,420,420);
 sctx.strokeStyle="#ffffff10";for(let i=0;i<=C;i++){sctx.beginPath();sctx.moveTo(i*cell,0);sctx.lineTo(i*cell,420);sctx.moveTo(0,i*cell);sctx.lineTo(420,i*cell);sctx.stroke()}
 sctx.fillStyle="#facc15";sctx.beginPath();sctx.arc((snake.food.x+.5)*cell,(snake.food.y+.5)*cell,cell*.35,0,7);sctx.fill();
 snake.body.forEach((b,i)=>{sctx.fillStyle=i===0?"#4ade80":"#22c55e";const r=6;sctx.beginPath();sctx.roundRect(b.x*cell+2,b.y*cell+2,cell-4,cell-4,r);sctx.fill();if(i===0){sctx.fillStyle="#052e16";sctx.beginPath();sctx.arc(b.x*cell+cell*.35,b.y*cell+cell*.4,2.5,0,7);sctx.arc(b.x*cell+cell*.65,b.y*cell+cell*.4,2.5,0,7);sctx.fill()}});
}
function snakeStep(){
 snake.dir=snake.next;let h={x:snake.body[0].x+snake.dir.x,y:snake.body[0].y+snake.dir.y};
 if(h.x<0||h.y<0||h.x>=C||h.y>=C||snake.body.some(b=>b.x===h.x&&b.y===h.y)){endSnake(false);return}
 snake.body.unshift(h);
 if(h.x===snake.food.x&&h.y===snake.food.y){snake.score+=10;$("#snakeScore").textContent=snake.score;placeFood()}else snake.body.pop();
 drawSnake();
}
function endSnake(again){snake.on=false;clearInterval(snake.timer);const best=Math.max(store.get("snakeBest",0),snake.score);store.set("snakeBest",best);$("#snakeBest").textContent=best;topScores();$("#snakeHint").textContent=`💀 Game over! Score ${snake.score} · Best ${best}. Press Start to play again.`;toast(`🐍 Score ${snake.score}`)}
function startSnake(){snake.body=[{x:10,y:10}];snake.dir=snake.next={x:1,y:0};snake.score=0;$("#snakeScore").textContent=0;placeFood();drawSnake();snake.on=true;clearInterval(snake.timer);snake.timer=setInterval(snakeStep,+$("#snakeSpeed").value);$("#snakeHint").textContent="🐍 Go! Eat the 🍎, don't bite yourself."}
$("#snakeBtn").onclick=startSnake;$("#snakeSpeed").onchange=()=>snake.on&&startSnake();
$("#snakeBest").textContent=store.get("snakeBest",0);drawSnake();
document.addEventListener("keydown",e=>{
 const m={ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0},w:{x:0,y:-1},s:{x:0,y:1},a:{x:-1,y:0},d:{x:1,y:0},W:{x:0,y:-1},S:{x:0,y:1},A:{x:-1,y:0},D:{x:1,y:0}};
 if(m[e.key]&&$("#g-snake").classList.contains("active")){e.preventDefault();const n=m[e.key];if(n.x!==-snake.dir.x||n.y!==-snake.dir.y)snake.next=n}
});
document.querySelectorAll("#g-snake .touch button").forEach(b=>b.onclick=()=>{const m={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}}[b.dataset.dir];if(m.x!==-snake.dir.x||m.y!==-snake.dir.y)snake.next=m});

/* ---------- FLAPPY ---------- */
const fc=$("#flapCanvas"),fctx=fc.getContext("2d");
const flap={x:70,y:220,v:0,pipes:[],score:0,on:false,raf:null,frame:0};
$("#flapBest").textContent=store.get("flapBest",0);
function drawFlap(){
 const g=fctx.createLinearGradient(0,0,0,480);g.addColorStop(0,"#1e1b4b");g.addColorStop(1,"#701a75");fctx.fillStyle=g;fctx.fillRect(0,0,420,480);
 fctx.fillStyle="#facc15";for(let i=0;i<30;i++){fctx.globalAlpha=.5;fctx.fillRect((i*97)%420,(i*61)%300,3,3)}fctx.globalAlpha=1;
 flap.pipes.forEach(p=>{fctx.fillStyle="#22c55e";fctx.fillRect(p.x,0,62,p.top);fctx.fillRect(p.x,480-p.bot,62,p.bot);fctx.fillStyle="#16a34a";fctx.fillRect(p.x-4,p.top-24,70,24);fctx.fillRect(p.x-4,480-p.bot,70,24)});
 fctx.font="36px serif";fctx.save();fctx.translate(flap.x,flap.y);fctx.rotate(Math.max(-.4,Math.min(.8,flap.v*.05)));fctx.fillText("🐦",-18,12);fctx.restore();
 if(!flap.on){fctx.fillStyle="#ffffff22";fctx.font="700 20px sans-serif";fctx.textAlign="center"}
}
function flapStep(){
 flap.frame++;flap.v+=.45;flap.y+=flap.v;
 if(flap.frame%95===0){const top=60+Math.random()*220;flap.pipes.push({x:440,top,bot:480-top-140,passed:false})}
 flap.pipes.forEach(p=>{p.x-=2.6;if(!p.passed&&p.x<flap.x){p.passed=true;flap.score++;$("#flapScore").textContent=flap.score}});
 flap.pipes=flap.pipes.filter(p=>p.x>-80);
 const hit=flap.y<10||flap.y>470||flap.pipes.some(p=>flap.x+14>p.x&&flap.x-14<p.x+62&&((flap.y-12)<p.top||(flap.y+12)>480-p.bot));
 drawFlap();
 if(hit){endFlap();return}
 if(flap.on)flap.raf=requestAnimationFrame(flapStep);
}
function endFlap(){flap.on=false;const best=Math.max(store.get("flapBest",0),flap.score);store.set("flapBest",best);$("#flapBest").textContent=best;topScores();$("#flapHint").textContent=`💀 Crashed! Score ${flap.score} · Best ${best}. Press Start.`;toast(`🐦 Score ${flap.score}`)}
function startFlap(){flap.y=220;flap.v=0;flap.pipes=[];flap.score=0;flap.frame=0;$("#flapScore").textContent=0;flap.on=true;drawFlap();flapStep()}
$("#flapBtn").onclick=startFlap;
function flapAction(){if(!$("#g-flappy").classList.contains("active"))return;if(!flap.on)startFlap();flap.v=-7.5}
fc.addEventListener("pointerdown",e=>{e.preventDefault();flapAction()});
document.addEventListener("keydown",e=>{if(e.code==="Space"&&$("#g-flappy").classList.contains("active")){e.preventDefault();flapAction()}});
drawFlap();

/* ---------- 2048 ---------- */
let grid,score2048=0;
$("#gBest").textContent=store.get("gBest",0);
function new2048(){grid=Array(16).fill(0);score2048=0;addTile();addTile();render2048()}
function addTile(){const e=grid.map((v,i)=>v?null:i).filter(v=>v!==null);if(!e.length)return;grid[e[Math.floor(Math.random()*e.length)]]=Math.random()<.9?2:4}
function render2048(gameOver){
 $("#gScore").textContent=score2048;
 const colors={0:"#ffffff14",2:"#fef3c7",4:"#fde68a",8:"#fbbf24",16:"#fb923c",32:"#f97316",64:"#ef4444",128:"#ec4899",256:"#a855f7",512:"#6366f1",1024:"#06b6d4",2048:"#facc15"};
 const b=$("#board2048");b.innerHTML="";
 grid.forEach(v=>{const d=document.createElement("div");d.className="tile";d.textContent=v||"";d.style.background=colors[v]||"#facc15";if(v>=8)d.style.color="#111";if(v===0)d.style.color="transparent";b.append(d)});
 if(gameOver){$("#board2048").style.opacity=.6;setTimeout(()=>toast("🔢 No moves left — New game!"),100)}
}
function slide(row){let a=row.filter(x=>x);let s=0;for(let i=0;i<3;i++)if(a[i]&&a[i]===a[i+1]){a[i]*=2;s+=a[i];a.splice(i+1,1)}while(a.length<4)a.push(0);return{a,s}}
function move2048(dir){
 let moved=false,gain=0;const old=grid.join(",");
 const idx=(r,c)=>r*4+c;
 for(let k=0;k<4;k++){
  let cells=[];
  for(let i=0;i<4;i++){cells.push(dir==="left"?idx(k,i):dir==="right"?idx(k,3-i):dir==="up"?idx(i,k):idx(3-i,k))}
  const row=cells.map(i=>grid[i]);const{a,s}=slide(row);gain+=s;a.forEach((v,i)=>grid[cells[i]]=v);
 }
 if(grid.join(",")!==old){score2048+=gain;addTile();if(score2048>store.get("gBest",0)){store.set("gBest",score2048);$("#gBest").textContent=score2048;topScores()}
  const over=!grid.includes(0)&&![0,1,2,3].some(()=>false)&&!canMove();render2048(over);if(grid.includes(2048))toast("🎉 2048! You legend!")}
}
function canMove(){for(let r=0;r<4;r++)for(let c=0;c<4;c++){const v=grid[r*4+c];if(!v)return true;if(c<3&&grid[r*4+c+1]===v)return true;if(r<3&&grid[(r+1)*4+c]===v)return true}return false}
$("#gNew").onclick=new2048;
document.addEventListener("keydown",e=>{if(!$("#g-g2048").classList.contains("active"))return;const m={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"}[e.key];if(m){e.preventDefault();move2048(m)}});
let tx=0,ty=0;const bd=$("#board2048");
bd.addEventListener("touchstart",e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
bd.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move2048(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"))},{passive:true});
document.querySelectorAll("#g-g2048 .touch button").forEach(b=>b.onclick=()=>move2048(b.dataset.dir));
new2048();

/* ---------- MEMORY ---------- */
let memFirst=null,memLock=false,memMoves=0,memMatched=0,memSec=0,memTimer=null;
function newMemory(){
 const cols=+$("#memDiff").value, pairs=cols===4?8:12;
 const emojis=["🍕","🚀","🐼","🎸","⚽","🌈","🍩","🦄","🐙","🎲","🌵","🍓"].slice(0,pairs);
 let deck=[...emojis,...emojis].sort(()=>Math.random()-.5);
 memFirst=null;memLock=false;memMoves=0;memMatched=0;memSec=0;clearInterval(memTimer);memTimer=setInterval(()=>{memSec++;$("#memTime").textContent=`${Math.floor(memSec/60)}:${String(memSec%60).padStart(2,"0")}`},1000);
 $("#memMoves").textContent=0;$("#memMatch").textContent=0;$("#memTime").textContent="0:00";
 const b=$("#memBoard");b.style.gridTemplateColumns=`repeat(${cols},1fr)`;b.innerHTML="";
 deck.forEach(em=>{
  const c=document.createElement("button");c.className="mcard";c.dataset.em=em;
  c.innerHTML=`<div class="in"><div class="face front">?</div><div class="face back">${em}</div></div>`;
  c.onclick=()=>{
   if(memLock||c.classList.contains("flip"))return;
   c.classList.add("flip");
   if(!memFirst){memFirst=c;return}
   memMoves++;$("#memMoves").textContent=memMoves;
   if(memFirst.dataset.em===em){memFirst.classList.add("matched");c.classList.add("matched");memFirst=null;memMatched++;$("#memMatch").textContent=memMatched;
     if(memMatched===pairs){clearInterval(memTimer);const t=$("#memTime").textContent;$("#memHint").innerHTML=`🏆 <b>Done!</b> ${memMoves} moves in ${t}. ${memMoves<=pairs?"✨ PERFECT memory!":"Press Shuffle to beat it!"}`;toast("🧠 Memory master!")}
   }else{memLock=true;const a=memFirst;memFirst=null;setTimeout(()=>{a.classList.remove("flip");c.classList.remove("flip");memLock=false},650)}
  };
  b.append(c);
 });
 $("#memHint").textContent="Flip two cards. Match all pairs in as few moves as possible.";
}
$("#memNew").onclick=newMemory;$("#memDiff").onchange=newMemory;newMemory();

/* ---------- TIC-TAC-TOE AI (minimax) ---------- */
let ttt={b:Array(9).fill(""),you:"❌",ai:"⭕",over:false},tttScore={you:0,draw:0,ai:0};
function winner(b){const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];for(const l of L)if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[0]]===b[l[2]])return{w:b[l[0]],line:l};return b.every(x=>x)?{w:"draw"}:null}
function minimax(b,isMax){const w=winner(b);if(w)return w.w===ttt.ai?10:w.w===ttt.you?-10:0;
 const moves=b.map((v,i)=>v?null:i).filter(v=>v!==null);
 if(isMax){let best=-1e9;for(const i of moves){b[i]=ttt.ai;best=Math.max(best,minimax(b,false));b[i]=""}return best}
 let best=1e9;for(const i of moves){b[i]=ttt.you;best=Math.min(best,minimax(b,true));b[i]=""}return best}
function aiMove(){let best=-1e9,move=-1;ttt.b.forEach((v,i)=>{if(!v){ttt.b[i]=ttt.ai;const s=minimax(ttt.b,false);ttt.b[i]="";if(s>best){best=s;move=i}}});if(move>=0)ttt.b[move]=ttt.ai}
function renderTTT(winLine){
 const b=$("#tttBoard");b.innerHTML="";
 ttt.b.forEach((v,i)=>{
  const c=document.createElement("button");c.className="cell"+(winLine&&winLine.includes(i)?" win":"");c.textContent=v;
  c.onclick=()=>{if(ttt.over||v||ttt.you!== "❌"&&false)return;if(ttt.b[i])return;ttt.b[i]=ttt.you;afterTTT()};
  b.append(c);
 });
}
function afterTTT(){
 let w=winner(ttt.b);renderTTT(w&&w.line);
 if(w){ttt.over=true;if(w.w==="draw"){tttScore.draw++;$("#tttMsg").textContent="🤝 Draw! The AI is good… try again."}else if(w.w===ttt.you){tttScore.you++;$("#tttMsg").textContent="🎉 YOU WIN! You beat the unbeatable AI!"}else{tttScore.ai++;$("#tttMsg").textContent="🤖 AI wins this round. Rematch?"}$("#tttYou").textContent=tttScore.you;$("#tttDraw").textContent=tttScore.draw;$("#tttAI").textContent=tttScore.ai;return}
 setTimeout(()=>{aiMove();let w2=winner(ttt.b);renderTTT(w2&&w2.line);if(w2)afterTTT2(w2);else $("#tttMsg").textContent="Your turn — "},350);
}
function afterTTT2(w){ttt.over=true;if(w.w==="draw"){tttScore.draw++;$("#tttMsg").textContent="🤝 Draw!"}else if(w.w===ttt.you){tttScore.you++;$("#tttMsg").textContent="🎉 YOU WIN!"}else{tttScore.ai++;$("#tttMsg").textContent="🤖 AI wins. Rematch?"} $("#tttYou").textContent=tttScore.you;$("#tttDraw").textContent=tttScore.draw;$("#tttAI").textContent=tttScore.ai}
$("#tttNew").onclick=()=>{ttt.b=Array(9).fill("");ttt.over=false;renderTTT();$("#tttMsg").textContent=ttt.you==="❌"?"You are ❌ — tap a cell.":"AI goes first…";if(ttt.you==="⭕"){aiMove();renderTTT()}};
$("#tttSide").onclick=function(){if(ttt.you==="❌"){ttt.you="⭕";ttt.ai="❌";this.textContent="Play as ❌ (first)"}else{ttt.you="❌";ttt.ai="⭕";this.textContent="Play as ⭕ (second)"}$("#tttNew").click()};
renderTTT();

/* ---------- BREAKOUT ---------- */
const bc=$("#brCanvas"),bctx=bc.getContext("2d");
const br={x:240,y:360,dx:3,dy:-3,px:195,pw:90,score:0,lives:3,on:false,raf:null,bricks:[]};
function buildBricks(){br.bricks=[];const cols=["#f472b6","#fb923c","#facc15","#4ade80","#22d3ee","#a78bfa"];for(let r=0;r<6;r++)for(let c=0;c<8;c++)br.bricks.push({x:18+c*57,y:36+r*24,w:50,h:16,color:cols[r],alive:true})}
function drawBr(){
 bctx.fillStyle="#120a2a";bctx.fillRect(0,0,480,420);
 br.bricks.forEach(b=>{if(b.alive){bctx.fillStyle=b.color;bctx.beginPath();bctx.roundRect(b.x,b.y,b.w,b.h,5);bctx.fill()}});
 bctx.fillStyle="#fff";bctx.beginPath();bctx.arc(br.x,br.y,8,0,7);bctx.fill();
 const g=bctx.createLinearGradient(br.px,0,br.px+br.pw,0);g.addColorStop(0,"#ec4899");g.addColorStop(1,"#22d3ee");bctx.fillStyle=g;bctx.beginPath();bctx.roundRect(br.px,388,br.pw,12,6);bctx.fill();
}
function brStep(){
 br.x+=br.dx;br.y+=br.dy;
 if(br.x<8||br.x>472)br.dx*=-1;if(br.y<8)br.dy*=-1;
 if(br.y>380&&br.x>br.px-8&&br.x<br.px+br.pw+8){br.dy=-Math.abs(br.dy);br.dy-=Math.abs(br.dx)*0.02}
 for(const b of br.bricks){if(b.alive&&br.x>b.x-8&&br.x<b.x+b.w+8&&br.y>b.y-8&&br.y<b.y+b.h+8){b.alive=false;br.dy*=-1;br.score+=10;$("#brScore").textContent=br.score;break}}
 if(br.y>425){
  br.lives--;$("#brLives").textContent="❤️".repeat(Math.max(0,br.lives))||"💀";
  if(br.lives<=0){br.on=false;drawBr();$("#brHint").textContent=`💀 Game over! Score ${br.score}. Press Start.`;toast(`🧱 Score ${br.score}`);return}
  br.x=240;br.y=360;br.dy=-3;br.dx=3;$("#brHint").textContent=`😬 Lost a ball — ${br.lives} left. Click Start to relaunch or just wait…`;br.on=false;drawBr();return;
 }
 if(br.bricks.every(b=>!b.alive)){$("#brHint").textContent="🏆 YOU CLEARED IT ALL! Press Start for a new wall.";br.on=false;drawBr();return}
 drawBr();if(br.on)br.raf=requestAnimationFrame(brStep);
}
function startBr(){br.x=240;br.y=360;br.dx=3;br.dy=-3;br.px=195;br.score=0;br.lives=3;$("#brScore").textContent=0;$("#brLives").textContent="❤️❤️❤️";buildBricks();br.on=true;drawBr();cancelAnimationFrame(br.raf);brStep()}
$("#brBtn").onclick=startBr;
bc.addEventListener("pointermove",e=>{const r=bc.getBoundingClientRect();br.px=Math.max(0,Math.min(480-br.pw,(e.clientX-r.left)*480/r.width-br.pw/2));if(!br.on)drawBr()});
document.addEventListener("keydown",e=>{if(!$("#g-breakout").classList.contains("active"))return;if(e.key==="ArrowLeft")br.px=Math.max(0,br.px-24);if(e.key==="ArrowRight")br.px=Math.min(480-br.pw,br.px+24)});
buildBricks();drawBr();
