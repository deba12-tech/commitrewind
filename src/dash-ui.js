const CRDash=(()=>{
 let model=new DashModel(),status='idle',canvas=null,ctx2=null,root=null,raf=0,previous=0,bestRun=0,deviceBest=0,callback=()=>{},particles=[],ripples=[],flashUntil=0,shakeUntil=0,announce='',lastLevel=1;
 try{deviceBest=Math.max(0,Number(localStorage.getItem('commit-rewind-bug-rush-best'))||0)}catch{}
 const $game=id=>root?.querySelector('#'+id);
 const W=360,H=320, laneX=n=>37+n*71.5;
 const colors={bg:'#131b2a',grid:'#1b3040',lime:'#d9fa67',red:'#ff685d',amber:'#ffd277',cyan:'#84d9ff',muted:'#8b9eb3',paper:'#ecf7e4'};
 function gameMarkup(){return '<span class="story-tag">BONUS / BUG RUSH</span><h2 class="dash-title">Ship or crash.</h2><p class="sub dash-instructions">Catch commits, dodge bugs, and chain combos. Survive 25 seconds.</p><div class="dash-stage" id="dashStage"><div class="dash-hud" aria-label="Live game stats"><div><small>TIME</small><b id="dashTime">25</b></div><div><small>HP</small><b id="dashLives">3</b></div><div><small>XP</small><b id="dashXp">0</b></div><div><small>COMBO</small><b id="dashCombo">×1</b></div></div><div class="dash-board"><canvas id="dashCanvas" width="360" height="320" aria-label="Bug Rush, move the shuttle left and right to collect green commits and avoid red bugs"></canvas><div class="dash-overlay" id="dashOverlay"><div class="dash-overlay-inner"><div class="dash-pixel-icon" aria-hidden="true">▦</div><b id="dashStateText">BUG RUSH</b><span id="dashOverlayDetail">25 seconds · 3 lives</span><button id="dashAction" type="button" class="dash-start">START RUN</button></div></div></div><div class="dash-controls"><button type="button" id="dashLeft" aria-label="Move shuttle left">◀ LEFT</button><button type="button" id="dashPause" aria-label="Pause or resume game" disabled>Ⅱ PAUSE</button><button type="button" id="dashRight" aria-label="Move shuttle right">RIGHT ▶</button></div><p class="dash-legend"><span><i class="green"></i> +10 commit</span><span><i class="gold"></i> +30 PR</span><span><i class="red"></i> bug</span><span><i class="cyan"></i> shield</span></p><div id="dashMessage" class="dash-message" role="status">Arrow keys / A D / tap the lanes. Arcade XP is for fun.</div><div class="dash-best">DEVICE BEST <b id="dashBest">0</b><span id="dashWave">WAVE 1 / 3</span><button id="dashExpand" type="button" aria-label="Fullscreen arcade game">FULLSCREEN</button></div></div>'}
 function write(id,v){const e=$game(id);if(e&&e.textContent!==String(v))e.textContent=String(v)}
 function emitScore(){bestRun=Math.max(bestRun,model.score);callback(bestRun)}
 function resetSession(){stopLoop();model=new DashModel();status='idle';bestRun=0;particles=[];ripples=[];announce='';flashUntil=0;shakeUntil=0;lastLevel=1;callback(bestRun);if(root)update()}
 function mount(el,onScore){root=el;callback=onScore||(()=>{});canvas=$game('dashCanvas');if(!canvas)return;ctx2=canvas.getContext('2d',{alpha:false});ctx2.imageSmoothingEnabled=false;
   $game('dashAction').addEventListener('click',()=>status==='paused'?resume():start());
   $game('dashPause').addEventListener('click',()=>status==='running'?pause():status==='paused'?resume():start());
   const expand=$game('dashExpand');if(expand){expand.addEventListener('click',toggleFullscreen);if(!document.fullscreenEnabled||!$game('dashStage')?.requestFullscreen){expand.disabled=true;expand.title='Fullscreen is not supported in this browser.'}}
   for(const [name,dir] of [['dashLeft',-1],['dashRight',1]]){const b=$game(name);b.addEventListener('click',()=>move(dir))}
   let held=false;canvas.addEventListener('pointerdown',e=>{if(status!=='running')return;held=true;canvas.setPointerCapture?.(e.pointerId);pointer(e)});
   canvas.addEventListener('pointermove',e=>{if(held&&status==='running')pointer(e)});
   canvas.addEventListener('pointerup',()=>held=false);canvas.addEventListener('pointercancel',()=>held=false);
   update();draw(performance.now())
 }
 function pointer(e){const r=canvas.getBoundingClientRect();model.lane(((e.clientX-r.left)/r.width)*5-.5)}
 function move(dir){if(status!=='running')return;const old=model.target;model.move(dir);if(old!==model.target)CRSound.play('move')}
 function lane(n){if(status==='running')model.lane(n)}
 function stopLoop(){if(raf)cancelAnimationFrame(raf);raf=0;previous=0}
 function unmount(){const stage=$game('dashStage');if(stage&&document.fullscreenElement===stage)document.exitFullscreen().catch(()=>{});if(status==='running'){status='paused';announce='Paused — continue when ready.'}stopLoop();canvas=null;ctx2=null;root=null}
 async function toggleFullscreen(){const stage=$game('dashStage');if(!stage)return;try{if(document.fullscreenElement===stage)await document.exitFullscreen();else await stage.requestFullscreen();CRSound.play('click')}catch{announce='Fullscreen not available here. You can still play in the card.';update()}}
 document.addEventListener('fullscreenchange',()=>{if(!root)return;const b=$game('dashExpand'),isFull=document.fullscreenElement===$game('dashStage');if(b){b.textContent=isFull?'EXIT FULL':'FULLSCREEN';b.setAttribute('aria-label',isFull?'Exit fullscreen game':'Fullscreen arcade game')}});
 function start(){if(!root)return;CRAnalytics.event('bug_rush_started');stopLoop();model.reset();status='running';particles=[];ripples=[];announce='GO! Catch the green commits.';lastLevel=1;CRSound.unlock();CRSound.play('power');update();previous=0;raf=requestAnimationFrame(loop)}
 function pause(){if(status!=='running')return;status='paused';stopLoop();announce='Paused — continue when ready.';update();draw(performance.now())}
 function resume(){if(status!=='paused')return;status='running';announce='Back to the run.';CRSound.unlock();CRSound.play('click');update();previous=0;raf=requestAnimationFrame(loop)}
 function finish(){status='finished';stopLoop();if(model.score>deviceBest){deviceBest=model.score;try{localStorage.setItem('commit-rewind-bug-rush-best',String(deviceBest))}catch{}}announce=model.lives>0?'DEPLOY SUCCESS! Run complete.':'BUILD FAILED. Retry to beat your best.';emitScore();CRSound.play(model.lives>0?'finish':'gameover');update();draw(performance.now())}
 function event(e,now){const x=laneX(e.lane??model.player);
  if(e.kind==='collect'||e.kind==='gold'){CRSound.play(e.kind);announce='+'+e.points+' XP · '+(e.combo>1?e.combo+' chain!':'commit collected');burst(x,280,e.kind==='gold'?colors.amber:colors.lime,now,e.multiplier);ripples.push({x,y:270,at:now,text:'+'+e.points,color:e.kind==='gold'?colors.amber:colors.lime})}
  else if(e.kind==='damage'){CRSound.play('damage');announce='BUG HIT! '+model.lives+' lives left.';if(!matchMedia('(prefers-reduced-motion: reduce)').matches){flashUntil=now+250;shakeUntil=now+220;}burst(x,280,colors.red,now,2)}
  else if(e.kind==='shield'){CRSound.play('shield');announce='SHIELD ONLINE · protects one bug';burst(x,280,colors.cyan,now,2)}
  else if(e.kind==='blocked'){CRSound.play('blocked');announce='SHIELD ABSORBED THE BUG';burst(x,280,colors.cyan,now,2)}
  else if(e.kind==='miss'&&model.combo===0){CRSound.play('miss');announce='Combo reset. Build another chain.'}
 }
 function burst(x,y,color,now,mult){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<7+mult*3;i++){const a=i*2.399,spd=35+Math.random()*70;particles.push({x,y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,at:now,color,size:3+Math.random()*3})}}
 function loop(now){if(status!=='running'||!ctx2)return;let dt=previous?Math.min(.25,(now-previous)/1000):0;previous=now;const events=[];while(dt>0&&!model.done){const step=Math.min(.05,dt);events.push(...model.step(step));dt-=step}for(const e of events)event(e,now);
   if(model.level!==lastLevel){lastLevel=model.level;announce='WAVE '+model.level+'! Traffic is getting faster.';CRSound.play('ready')}
   emitScore();draw(now);update();if(model.done){finish();return}raf=requestAnimationFrame(loop)
 }
 function update(){if(!root)return;write('dashTime',Math.ceil(model.remaining));write('dashLives',model.lives+(model.shield?' +S':''));write('dashXp',model.score);write('dashCombo','×'+model.multiplier);write('dashBest',Math.max(deviceBest,bestRun));write('dashWave','WAVE '+model.level+' / 3');write('dashMessage',announce||'Arrow keys / A D / tap a lane. Arcade XP is for fun.');
   const overlay=$game('dashOverlay'),action=$game('dashAction'),p=$game('dashPause');
   if(overlay)overlay.hidden=status==='running'; if(p){p.disabled=status==='idle'||status==='finished';p.textContent=status==='paused'?'▶ RESUME':'Ⅱ PAUSE';}
   if(status==='idle'){write('dashStateText','BUG RUSH');write('dashOverlayDetail','25 seconds · 3 lives');write('dashAction','START RUN')}
   if(status==='paused'){write('dashStateText','PAUSED');write('dashOverlayDetail',Math.ceil(model.remaining)+' seconds left');write('dashAction','RESUME RUN')}
   if(status==='finished'){write('dashStateText',model.lives>0?'DEPLOY SUCCESS':'BUILD FAILED');write('dashOverlayDetail',model.score+' XP · '+model.caught+' commits · best chain '+model.maxCombo);write('dashAction','RETRY RUN')}
 }
 function rect(x,y,w,h,col){ctx2.fillStyle=col;ctx2.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function drawBlock(b){const x=laneX(b.lane),y=b.y; if(b.type==='bug'){rect(x-14,y-12,28,24,'#6f303c');rect(x-11,y-16,7,6,colors.red);rect(x+4,y-16,7,6,colors.red);rect(x-17,y-5,6,9,colors.red);rect(x+11,y-5,6,9,colors.red);rect(x-9,y-9,18,18,colors.red);rect(x-5,y-4,3,3,'#171e2b');rect(x+2,y-4,3,3,'#171e2b');rect(x-4,y+3,8,2,'#171e2b')}
   else if(b.type==='shield'){rect(x-13,y-10,26,21,'#225e72');rect(x-9,y-13,18,4,colors.cyan);rect(x-12,y-8,4,14,colors.cyan);rect(x+8,y-8,4,14,colors.cyan);rect(x-8,y+6,16,4,colors.cyan);rect(x-5,y+10,10,4,colors.cyan);rect(x-2,y-6,4,11,colors.cyan)}
   else if(b.type==='gold'){rect(x-11,y-13,22,26,'#a46932');rect(x-14,y-10,28,20,colors.amber);rect(x-5,y-7,10,14,'#553d37');rect(x-2,y-4,4,8,colors.amber);rect(x-2,y-16,4,4,colors.paper);rect(x-2,y+12,4,4,colors.paper)}
   else{rect(x-13,y-11,26,23,'#4e6a35');rect(x-10,y-14,20,26,colors.lime);rect(x-14,y-9,28,17,colors.lime);rect(x-7,y-8,14,16,'#233c37');rect(x-4,y-2,8,4,colors.lime);rect(x-2,y-5,4,10,colors.lime)}
 }
 function draw(now){if(!ctx2||!canvas)return;const c=ctx2;rect(0,0,W,H,colors.bg);c.save();if(now<shakeUntil){c.translate(Math.sin(now/22)*3,0)}
  for(let i=0;i<5;i++){const x=laneX(i);rect(x-28,0,56,H,i%2===0?'#172537':'#152132');rect(x-35,0,1,H,colors.grid)}
  for(let y=0;y<H;y+=14){rect(0,y,W,1,'#223746')}
  for(let i=0;i<10;i++){let x=(i*77+19)%W, y=(i*41+Math.floor(model.elapsed*22))%H;rect(x,y,2,2,'#496479')}
  rect(0,293,W,27,'#253851');rect(0,293,W,2,'#657b87');for(let i=0;i<5;i++){rect(laneX(i)-18,305,36,3,'#52768a')}
  for(const b of model.blocks)drawBlock(b);
  const x=laneX(model.player),y=282;const thrust=status==='running'?3+Math.round(Math.sin(now/80)*3):0;
  rect(x-21,y+2,42,12,'#0b131e');rect(x-15,y-13,30,25,'#80bfd8');rect(x-21,y-2,42,12,'#8eddff');rect(x-9,y-20,18,14,'#c5f5ff');rect(x-5,y-17,10,7,'#24394f');rect(x-13,y+10,9,5,'#d9fa67');rect(x+4,y+10,9,5,'#d9fa67');if(thrust){rect(x-9,y+15,5,thrust,'#ffba56');rect(x+4,y+15,5,thrust,'#ffba56')}
  if(model.shield){c.strokeStyle=colors.cyan;c.lineWidth=2;c.strokeRect(x-26,y-26,52,45);rect(x-31,y-13,4,19,colors.cyan);rect(x+27,y-13,4,19,colors.cyan)}
  particles=particles.filter(p=>now-p.at<500);for(const p of particles){const dt=(now-p.at)/1000;c.globalAlpha=1-dt*2;rect(p.x+p.vx*dt,p.y+p.vy*dt+35*dt*dt,p.size,p.size,p.color);c.globalAlpha=1}
  ripples=ripples.filter(p=>now-p.at<850);for(const p of ripples){const dt=(now-p.at)/1000;c.globalAlpha=Math.max(0,1-dt/0.85);c.font='bold 14px monospace';c.textAlign='center';c.fillStyle=p.color;c.fillText(p.text,p.x,p.y-dt*46);c.globalAlpha=1}
  c.restore();
  if(now<flashUntil){c.globalAlpha=.22;rect(0,0,W,H,colors.red);c.globalAlpha=1}
  if(status==='idle'){c.globalAlpha=.8;rect(0,0,W,H,'#131b2a');c.globalAlpha=1}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&status==='running')pause()});
 return {markup:gameMarkup,mount,unmount,resetSession,move,lane,start,pause,resume,get status(){return status},get mounted(){return !!root},get bestRun(){return bestRun},get score(){return model.score},get stats(){return {score:model.score,caught:model.caught,maxCombo:model.maxCombo,lives:model.lives}}};
})();
