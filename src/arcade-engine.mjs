/* Bug Rush game simulation, independent from GitHub data. All artwork and SFX are original. */
export class DashModel {
 constructor(random=Math.random,duration=25){this.random=random;this.duration=duration;this.reset()}
 reset(){this.elapsed=0;this.lives=3;this.score=0;this.combo=0;this.maxCombo=0;this.caught=0;this.shield=0;this.player=2;this.target=2;this.blocks=[];this.spawnTimer=.36;this.done=false;this.nextId=1;this.events=[];this.blocks.push({id:this.nextId++,lane:2,y:32,type:'commit'});}
 get level(){return this.elapsed<8?1:this.elapsed<16?2:3}
 get remaining(){return Math.max(0,this.duration-this.elapsed)}
 get multiplier(){return Math.min(4,1+Math.floor(this.combo/3))}
 move(dir){this.target=Math.max(0,Math.min(4,this.target+dir))}
 lane(n){this.target=Math.max(0,Math.min(4,Math.round(n)))}
 spawn(){const r=this.random(),type=r<.11?'gold':r<.19?'shield':r<.44?'bug':'commit'; const lane=Math.floor(this.random()*5);this.blocks.push({id:this.nextId++,lane,y:-14,type});if(this.level>=2&&this.random()<.18){const lane2=(lane+1+Math.floor(this.random()*4))%5;this.blocks.push({id:this.nextId++,lane:lane2,y:-14,type:this.random()<.6?'commit':'bug'})}}
 step(seconds){ if(this.done)return []; const dt=Math.max(0,Math.min(.05,Number(seconds)||0));this.events=[];this.elapsed=Math.min(this.duration,this.elapsed+dt);
  const delta=this.target-this.player;this.player+=Math.sign(delta)*Math.min(Math.abs(delta),dt*10);
  this.spawnTimer-=dt;if(this.spawnTimer<=0&&this.remaining>1.35){this.spawn();this.spawnTimer+=Math.max(.32,.72-this.elapsed*.013)}
  const speed=112+this.elapsed*4.0;
  for(const b of this.blocks){const old=b.y;b.y+=speed*dt;
    if(b.y>=274&&old<294&&Math.abs(b.lane-this.player)<.61){b.dead=true;this.hit(b)}
    else if(b.y>318){b.dead=true;if(b.type==='commit'||b.type==='gold'){if(this.combo>=3)this.events.push({kind:'miss',lane:b.lane});this.combo=0}}
  }
  this.blocks=this.blocks.filter(b=>!b.dead);if(this.lives<=0||this.remaining<=0){this.done=true;this.events.push({kind:'end',survived:this.lives>0})}return this.events;
 }
 hit(b){if(b.type==='bug'){if(this.shield){this.shield=0;this.events.push({kind:'blocked',lane:b.lane})}else{this.lives=Math.max(0,this.lives-1);this.combo=0;this.events.push({kind:'damage',lane:b.lane})}return}
  if(b.type==='shield'){this.shield=1;this.events.push({kind:'shield',lane:b.lane});return}
  this.combo++;this.caught++;this.maxCombo=Math.max(this.maxCombo,this.combo);const points=(b.type==='gold'?30:10)*this.multiplier;this.score+=points;this.events.push({kind:b.type==='gold'?'gold':'collect',lane:b.lane,points,combo:this.combo,multiplier:this.multiplier});
 }
}
