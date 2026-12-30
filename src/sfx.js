/* Short procedural UI/game sound effects, not songs or musical samples. */
const CRSound=(()=>{
 let enabled=true,ctx=null,master=null,lastSlide=0;
 try{enabled=localStorage.getItem('commit-rewind-sound-v1')!=='off'}catch{}
 const labels=()=>document.querySelectorAll('[data-sound-toggle]').forEach(el=>{el.textContent=enabled?'SFX ON':'SFX OFF';el.setAttribute('aria-pressed',String(enabled));el.setAttribute('aria-label',enabled?'Mute sound effects':'Enable sound effects');el.dataset.audioState=enabled?(ctx?.state||'awaiting-gesture'):'muted';el.title=enabled?(ctx?.state==='running'?'Retro sound effects active':'Sound starts after your first interaction'):'Sound effects muted'});
 function unlock(){if(!enabled)return false;try{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();master=ctx.createGain();master.gain.value=.27;master.connect(ctx.destination);ctx.addEventListener('statechange',labels)}
   if(ctx.state==='suspended')ctx.resume().then(labels).catch(()=>{});labels();return true}catch{return false}}
 function tone({f=420,to=f,d=.065,type='square',vol=.075,delay=0}={}){if(!ctx||!master||ctx.state!=='running'||!enabled)return;const t=ctx.currentTime+delay;try{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(40,to),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.015);o.onended=()=>{o.disconnect();g.disconnect()}}catch{}}
 function play(kind){if(!enabled||!ctx||ctx.state!=='running')return;
 const effects={
 click:{f:340,to:510,d:.045,vol:.065},slide:{f:520,to:300,d:.075,type:'triangle',vol:.09},
 power:{f:160,to:680,d:.23,type:'triangle',vol:.12},ready:{f:420,to:950,d:.14,type:'triangle',vol:.11},
 correct:{f:320,to:1020,d:.18,type:'square',vol:.09},wrong:{f:260,to:105,d:.18,type:'sawtooth',vol:.065},
 unlock:{f:240,to:1250,d:.34,type:'triangle',vol:.13},collect:{f:680,to:1120,d:.08,type:'square',vol:.075},
 gold:{f:310,to:1490,d:.17,type:'triangle',vol:.1},shield:{f:200,to:850,d:.2,type:'sine',vol:.11},
 blocked:{f:520,to:95,d:.12,type:'triangle',vol:.12},damage:{f:125,to:55,d:.20,type:'sawtooth',vol:.08},
 miss:{f:220,to:150,d:.055,type:'triangle',vol:.035},finish:{f:160,to:850,d:.3,type:'triangle',vol:.13},
 gameover:{f:220,to:52,d:.26,type:'square',vol:.08},move:{f:240,to:310,d:.028,type:'triangle',vol:.045}
 };
 if(kind==='slide'){const n=performance.now();if(n-lastSlide<90)return;lastSlide=n}
 tone(effects[kind]||effects.click);
 }
 function toggle(){enabled=!enabled;try{localStorage.setItem('commit-rewind-sound-v1',enabled?'on':'off')}catch{}labels();if(enabled){unlock();if(ctx&&master){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(.27,ctx.currentTime)}setTimeout(()=>play('click'),45)}else if(ctx&&master){/* Silences any effect already ringing. */master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(0,ctx.currentTime)}}
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-sound-toggle]'))unlock()},{passive:true,capture:true});
 document.addEventListener('keydown',e=>{if(!e.repeat)unlock()},{capture:true});
 document.addEventListener('click',e=>{const button=e.target.closest('[data-sound-toggle]');if(button){toggle();return}if(e.target.closest('#siteHead a,#profileForm button,#crtStart,#padStart,#padTheme,#copy,#download,#exit,#auto'))play('click')});
 labels();return {play,unlock,labels,get enabled(){return enabled},get status(){return ctx?.state||'uninitialized'}};
})();
