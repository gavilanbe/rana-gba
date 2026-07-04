// =====================================================================
//  Lógica de juego: oleadas, mosquitos y la máquina de estados de la rana
// =====================================================================
import { W, H, C } from './config.js';
import { sfx } from './audio.js';
import {
  FROG, G, F, setF, flowers, resetFlowers, onPad,
  burst, ripple, floatTxt, saveBest,
} from './state.js';

export function start(){
  G.scene='play'; G.score=0; G.wave=1; G.waveT=0; G.waveMsg=100;
  G.spawnEvery=160; G.spawnT=70; G.mosqs=[]; G.parts=[]; G.floats=[]; G.t=0;
  resetFlowers(); setF('idle'); sfx.wave();
}

// ---------------------------------------------------------------------
//  MOSQUITOS
// ---------------------------------------------------------------------
function spawnMosq(){
  const alive=flowers.filter(f=>f.hp>0);
  if(!alive.length) return;
  const tgt=alive[(Math.random()*alive.length)|0];
  const side=Math.random()*4|0;
  let x,y;
  if(side===0){x=-12;y=Math.random()*H;}
  else if(side===1){x=W+12;y=Math.random()*H;}
  else if(side===2){x=Math.random()*W;y=-12;}
  else{x=Math.random()*W;y=H+12;}
  G.mosqs.push({x,y,tgt,state:'fly',spd:0.26+G.wave*0.05+Math.random()*0.14,
    wob:Math.random()*6.28,biteT:0,fx:1});
}
function updMosq(m){
  m.wob+=0.24;
  if(m.state==='fly'){
    if(m.tgt.hp<=0){
      const a=flowers.filter(f=>f.hp>0);
      if(!a.length) return;
      m.tgt=a[(Math.random()*a.length)|0];
    }
    const tx=m.tgt.x+Math.sin(m.wob*0.31)*4, ty=m.tgt.y-11+Math.cos(m.wob*0.22)*2;
    const dx=tx-m.x, dy=ty-m.y, d=Math.hypot(dx,dy);
    m.fx=dx>=0?1:-1;
    if(d<4){ m.state='bite'; m.biteT=0; }
    else{ m.x+=dx/d*m.spd+Math.sin(m.wob)*0.42; m.y+=dy/d*m.spd+Math.cos(m.wob*0.7)*0.34; }
  }else if(m.state==='bite'){
    m.biteT++;
    m.x=m.tgt.x+Math.sin(m.wob*0.4)*1.5;
    m.y=m.tgt.y-10+Math.sin(m.wob)*0.8;
    if(m.tgt.hp<=0){ m.state='fly'; return; }
    if(m.biteT>150){
      m.biteT=0;
      m.tgt.hp--; m.tgt.hurtT=44;
      sfx.hurt(); G.shake=7;
      if(['idle','blink'].includes(F.state)) setF('hurt');
      burst(m.tgt.x,m.tgt.y-4,C.p,10);
      burst(m.tgt.x,m.tgt.y-4,C.pD,5);
      if(!flowers.some(f=>f.hp>0)) gameOver();
    }
  }
}
function gameOver(){
  G.scene='over'; G.t=0; setF('dead');
  G.best=Math.max(G.best,G.score);
  saveBest(G.best);
  sfx.over(); G.shake=12;
}

// =====================================================================
//  UPDATE
// =====================================================================
export function update(){
  G.t++;
  if(G.shake>0)G.shake--;
  F.breath+=0.042;

  if(G.t%64===0) ripple(20+Math.random()*(W-40),20+Math.random()*(H-40));
  G.ripples=G.ripples.filter(r=>{r.r+=0.35;r.life--;return r.life>0;});
  G.parts=G.parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=0.045;p.life--;return p.life>0;});
  G.floats=G.floats.filter(f=>{f.y-=0.35;f.life--;return f.life>0;});
  flowers.forEach(f=>{f.wob+=0.045;if(f.hurtT>0)f.hurtT--;});

  // mirada: la rana sigue al mosquito más cercano
  if(['idle','blink','hurt','happy','gulp','sleep'].includes(F.state)){
    let best=null,bd=1e9;
    for(const m of G.mosqs){const d=Math.hypot(m.x-FROG.x,m.y-FROG.y);if(d<bd){bd=d;best=m;}}
    let tx=0,ty=0;
    if(best){tx=Math.max(-2,Math.min(2,(best.x-FROG.x)/40));ty=Math.max(-1.5,Math.min(1.5,(best.y-FROG.y)/40));}
    F.lookX+=(tx-F.lookX)*0.15; F.lookY+=(ty-F.lookY)*0.15;
  }else if(F.state==='aim'||F.state==='shoot'||F.state==='retract'){
    const a=F.state==='aim'?F.aimAng:F.tongueAng;
    F.lookX=Math.cos(a)*2; F.lookY=Math.sin(a)*1.5;
  }

  F.st++;
  if(G.scene!=='play'){ return; }

  // oleadas
  G.waveT++;
  if(G.waveMsg>0)G.waveMsg--;
  if(G.waveT>60*20){
    G.waveT=0; G.wave++; G.waveMsg=100;
    G.spawnEvery=Math.max(46,160-G.wave*15);
    sfx.wave();
  }
  G.spawnT--;
  if(G.spawnT<=0){
    spawnMosq();
    if(G.wave>=3&&Math.random()<0.4) spawnMosq();
    G.spawnT=G.spawnEvery+Math.random()*40;
  }
  G.mosqs.forEach(updMosq);

  // máquina de estados de la rana
  switch(F.state){
    case 'idle':
      if(--F.blinkT<=0){setF('blink');F.blinkT=100+Math.random()*150|0;}
      break;
    case 'blink': if(F.st>8) setF('idle'); break;
    case 'hurt': if(F.st>38) setF('idle'); break;
    case 'aim': break;
    case 'shoot':{
      F.tongueLen+=7.5+F.aimPow*4;
      const tx=FROG.x+Math.cos(F.tongueAng)*F.tongueLen;
      const ty=FROG.y-8+Math.sin(F.tongueAng)*F.tongueLen;
      for(const m of G.mosqs){
        if(m.state==='caught')continue;
        if(Math.hypot(m.x-tx,m.y-ty)<9){
          const bonus=m.state==='bite'?5:0;
          m.state='caught'; F.caught=m;
          G.score+=10+bonus;
          floatTxt(tx,ty-8,'+'+(10+bonus),C.gold);
          sfx.catch(); burst(tx,ty,C.wing,7);
          setF('retract'); break;
        }
      }
      if(F.state==='shoot'&&F.tongueLen>=F.tongueMax){
        if(!onPad(tx,ty)){ ripple(tx,ty); burst(tx,ty,C.foam,6); }
        setF('retract');
      }
      break;
    }
    case 'retract':{
      F.tongueLen-=9.5;
      if(F.caught){
        F.caught.x=FROG.x+Math.cos(F.tongueAng)*F.tongueLen;
        F.caught.y=FROG.y-8+Math.sin(F.tongueAng)*F.tongueLen;
      }
      if(F.tongueLen<=0){
        F.tongueLen=0;
        if(F.caught){
          G.mosqs=G.mosqs.filter(m=>m!==F.caught);
          F.caught=null; setF('gulp'); sfx.gulp();
        }else setF('idle');
      }
      break;
    }
    case 'gulp': if(F.st>24) setF('happy'); break;
    case 'happy': if(F.st>30) setF('idle'); break;
  }
}
