// =====================================================================
//  Input: el tirachinas (ratón y táctil comparten gesto)
// =====================================================================
import { W, H } from './config.js';
import { cv } from './screen.js';
import { G, F, setF, resetFlowers } from './state.js';
import { sfx, ensureAC } from './audio.js';
import { start } from './game.js';

const IN={down:false,sx:0,sy:0};

function cpos(e){
  const r=cv.getBoundingClientRect(), t=e.touches?e.touches[0]:e;
  return {x:(t.clientX-r.left)/r.width*W, y:(t.clientY-r.top)/r.height*H};
}
function onDown(e){
  e.preventDefault();
  ensureAC();
  if(G.scene==='title'){ start(); return; }
  if(G.scene==='over'){ if(G.t>50){G.scene='title'; G.t=0; setF('sleep'); G.mosqs=[]; resetFlowers();} return; }
  if(['idle','blink','happy','gulp','hurt'].includes(F.state)){
    const p=cpos(e); IN.down=true; IN.sx=p.x; IN.sy=p.y;
    F.aimPow=0; setF('aim'); sfx.stretch();
  }
}
function onMove(e){
  e.preventDefault();
  if(!IN.down) return;
  const p=cpos(e);
  const dx=IN.sx-p.x, dy=IN.sy-p.y;
  const d=Math.hypot(dx,dy);
  F.aimAng=Math.atan2(dy,dx);
  F.aimPow=Math.min(1,d/64);
}
function onUp(e){
  e.preventDefault();
  if(!IN.down) return;
  IN.down=false;
  if(F.state==='aim'){
    if(F.aimPow<0.12){ setF('idle'); return; }
    F.tongueAng=F.aimAng;
    F.tongueMax=34+F.aimPow*112;
    F.tongueLen=8; F.caught=null;
    setF('shoot'); sfx.shoot();
  }
}

export function initInput(){
  cv.addEventListener('mousedown',onDown);
  cv.addEventListener('touchstart',onDown,{passive:false});
  addEventListener('mousemove',onMove);
  addEventListener('touchmove',onMove,{passive:false});
  addEventListener('mouseup',onUp);
  addEventListener('touchend',onUp,{passive:false});
  // sin menú contextual por mantener pulsado en móvil
  cv.addEventListener('contextmenu',e=>e.preventDefault());
}
