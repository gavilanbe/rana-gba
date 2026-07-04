// =====================================================================
//  Estado del juego: mundo (G), rana (F), flores y efectos
// =====================================================================
const BEST_KEY='rana-gba-best';
function loadBest(){ try{ return Number(localStorage.getItem(BEST_KEY))||0; }catch(e){ return 0; } }
export function saveBest(v){ try{ localStorage.setItem(BEST_KEY,String(v)); }catch(e){} }

export const FROG={x:120,y:84};

export const G={
  scene:'title', t:0, score:0, best:loadBest(), wave:1, waveT:0, waveMsg:0,
  spawnT:80, spawnEvery:160,
  mosqs:[], parts:[], ripples:[], floats:[],
  shake:0,
};

export const F={
  state:'sleep', st:0, blinkT:130, breath:0,
  aimAng:0, aimPow:0,
  tongueLen:0, tongueMax:0, tongueAng:0, caught:null,
  lookX:0, lookY:0,
};
export function setF(s){ F.state=s; F.st=0; }

export let flowers=[];
export function resetFlowers(){
  flowers.length=0;
  flowers.push(
    {x:60, y:72, hp:3, wob:0,   hurtT:0},
    {x:180,y:78, hp:3, wob:2.1, hurtT:0},
    {x:120,y:124,hp:3, wob:4.2, hurtT:0},
  );
}

// ¿el punto cae dentro del nenúfar principal?
export function onPad(x,y){
  const dx=(x-120)/86, dy=(y-95)/48;
  return dx*dx+dy*dy<1;
}

// ---- partículas / ondas / textos flotantes ----
export function burst(x,y,c,n){
  for(let i=0;i<n;i++){
    const a=Math.random()*6.28, s=0.4+Math.random()*1.3;
    G.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-0.5,c,life:16+Math.random()*16|0});
  }
}
export function ripple(x,y){ G.ripples.push({x,y,r:2,life:28}); }
export function floatTxt(x,y,txt,c){ G.floats.push({x,y,txt,c,life:44}); }
