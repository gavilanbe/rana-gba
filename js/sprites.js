// =====================================================================
//  Sprites: flor, mosquito, rana (buffer + contorno automático),
//  lengua y guía del tirachinas
// =====================================================================
import { C } from './config.js';
import { ctx } from './screen.js';
import { rrect, P, fEll, oEll, dRing, pLine, outline, mkBuf } from './raster.js';
import { drawText, textW } from './font.js';
import { FROG, G, F } from './state.js';

// ---------------------------------------------------------------------
//  FLOR · hp 3/2/1/0 (buffer + contorno)
// ---------------------------------------------------------------------
const [FLB,flc]=mkBuf(28,28);
export function drawFlower(f){
  const bob=Math.sin(f.wob)*0.9;
  const hx=f.hurtT>0?Math.round(Math.sin(f.hurtT*1.4)*2):0;
  const x=f.x+hx, y=f.y+bob;

  // hoja bajo la flor
  fEll(ctx,x+5,y+6,6,3,C.padD);
  fEll(ctx,x+5,y+5.5,5,2.2,C.padH);

  if(f.hp<=0){
    pLine(ctx,x,y+4,x-1,y-3,C.wiltO,2);
    P(ctx,x-1,y-4,C.wilt);P(ctx,x,y-4,C.wilt);
    fEll(ctx,x-6,y+5,2,1,C.pD); fEll(ctx,x+7,y+3,2,1,C.pD);
    return;
  }

  flc.clearRect(0,0,28,28);
  const ccx=14, ccy=14;
  const swa=f.wob*0.12;
  if(f.hp===3){
    for(let i=0;i<8;i++){
      const a=i/8*6.2832+swa;
      fEll(flc,ccx+Math.cos(a)*7,ccy+Math.sin(a)*5.6,3.4,2.6,C.pD);
    }
    for(let i=0;i<8;i++){
      const a=i/8*6.2832+swa;
      fEll(flc,ccx+Math.cos(a)*6,ccy+Math.sin(a)*4.8,2.4,1.8,C.p);
    }
    for(let i=0;i<5;i++){
      const a=i/5*6.2832+swa+0.6;
      fEll(flc,ccx+Math.cos(a)*3.2,ccy+Math.sin(a)*2.6,2,1.5,C.pH);
    }
  }else if(f.hp===2){
    for(let i=0;i<8;i++){
      if(i===1||i===5) continue; // pétalos arrancados
      const a=i/8*6.2832+swa;
      fEll(flc,ccx+Math.cos(a)*6.6,ccy+Math.sin(a)*5.2,3,2.3,C.pD);
      fEll(flc,ccx+Math.cos(a)*5.8,ccy+Math.sin(a)*4.5,2,1.5,C.p);
    }
    for(let i=0;i<4;i++){
      const a=i/4*6.2832+swa+0.7;
      fEll(flc,ccx+Math.cos(a)*3,ccy+Math.sin(a)*2.4,1.8,1.3,C.pH);
    }
  }else{
    // mustia: pétalos marrones caídos
    for(const a of [0.5,1.3,1.9,2.6]){
      fEll(flc,ccx+Math.cos(a)*5.5,ccy+2+Math.sin(a)*3.5,3,2,C.wiltD);
      fEll(flc,ccx+Math.cos(a)*5,ccy+2.4+Math.sin(a)*3.2,1.8,1.2,C.wilt);
    }
  }
  const dull=f.hp===1, dy2=dull?1.5:0;
  fEll(flc,ccx,ccy+dy2,3.4,2.8,C.coreD);
  fEll(flc,ccx,ccy-0.4+dy2,2.8,2.2,dull?C.wilt:C.core);
  P(flc,ccx-1,ccy-1+dy2,dull?C.wiltD:'#fff8b0');
  P(flc,ccx+1,ccy+dy2,C.coreD);
  outline(flc,28,28,f.hp>=2?C.pO:C.wiltO);
  ctx.drawImage(FLB,Math.round(x-14),Math.round(y-14));

  if(f.hurtT>34){
    ctx.globalAlpha=0.7; ctx.fillStyle='#fff';
    ctx.fillRect(Math.round(x-8),Math.round(y-8),16,16);
    ctx.globalAlpha=1;
  }
}

// ---------------------------------------------------------------------
//  MOSQUITO · cuerpo cacheado con contorno + alas animadas
// ---------------------------------------------------------------------
const [MB,mbc]=mkBuf(24,20);
(function bakeMosq(){
  const c=mbc;
  // abdomen a rayas
  fEll(c,5,11,3,2.4,C.mD);
  fEll(c,7.5,10.5,3,2.4,C.mG);
  fEll(c,10,10,3,2.5,C.mD);
  P(c,4,9.5,C.mH);P(c,7,8.8,C.mH);
  // tórax
  fEll(c,13,9.5,3,3,C.mG);
  P(c,12,7,C.mH);P(c,14,7,C.mH);
  // cabeza
  fEll(c,17,9,2.2,2.2,C.mD);
  // ojo rojo grande
  rrect(c,17,8,2,2,C.red);
  P(c,17,8,'#ff9090');
  // proboscide (aguja)
  pLine(c,19,10,23,11,C.mO,1);
  // patas colgando
  pLine(c,11,12,9,16,C.mO,1);
  pLine(c,13,12,13,17,C.mO,1);
  pLine(c,15,11,17,15,C.mO,1);
  outline(c,24,20,C.mO);
})();

// mosquito de atrezzo (portada): cuerpo cacheado + alas según frame global
export function drawMosqAt(x,y){
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  ctx.drawImage(MB,-12,-10);
  ctx.globalAlpha=0.85;
  if((G.t>>2)&1) fEll(ctx,-1,-7,4.5,1.6,C.wing); else fEll(ctx,-2,-4.5,4,1.2,C.wing);
  ctx.globalAlpha=1;ctx.restore();
}

export function drawMosq(m){
  const wf=(G.t>>2)&1;
  const x=Math.round(m.x), y=Math.round(m.y+Math.sin(m.wob)*1);
  ctx.save();
  ctx.translate(x,y);
  if(m.fx<0) ctx.scale(-1,1);
  ctx.drawImage(MB,-12,-10);
  // alas encima (sin contorno = vibración)
  ctx.globalAlpha=0.85;
  if(wf){
    fEll(ctx,-1,-7,4.5,1.6,C.wing);
    fEll(ctx,3,-6.4,3.4,1.3,C.wing);
  }else{
    fEll(ctx,-2,-4.5,4,1.2,C.wing);
    fEll(ctx,2,-4,3,1,C.wing);
  }
  ctx.globalAlpha=1;
  ctx.restore();
  if(m.state==='bite'&&((G.t>>4)&1)){
    drawText(ctx,'!',x-1,y-17,C.red,1,C.blk);
  }
}

// ---------------------------------------------------------------------
//  LA RANA · buffer 64x56, contorno automático, expresiones
// ---------------------------------------------------------------------
const [FB,fb]=mkBuf(64,56);
export function drawFrog(){
  const s=F.state;
  const breath=Math.sin(F.breath);
  let sq=0, lean=0, hop=0;
  let mouth='closed', eyes='norm', blush=false, cheeks=false;

  if(s==='idle'){ sq=breath*0.9; }
  if(s==='blink'){ sq=breath*0.9; eyes='blink'; }
  if(s==='sleep'){ sq=1+breath*1.3; eyes='closed'; mouth='smile'; }
  if(s==='aim'){
    sq=2.2+F.aimPow*2.2;
    lean=-Math.cos(F.aimAng)*(2+F.aimPow*4);
    mouth=F.aimPow>0.5?'wide':'open';
    eyes='focus';
    if(F.aimPow>0.85) lean+=Math.sin(G.t*1.4)*0.8; // temblor a tope
  }
  if(s==='shoot'){ mouth='wide'; eyes='focus'; sq=-2.2; }
  if(s==='retract'){ mouth='wide'; eyes='focus'; sq=-1; }
  if(s==='gulp'){ mouth='chew'; eyes='closed'; cheeks=true; sq=Math.sin(F.st*0.55)*1.6; }
  if(s==='happy'){ mouth='smile'; eyes='happy'; blush=true; hop=-Math.abs(Math.sin(F.st*0.38))*4; sq=-1; }
  if(s==='hurt'){ mouth='frown'; eyes='x'; lean=Math.sin(F.st*1.2)*2.4; }
  if(s==='dead'){ mouth='frown'; eyes='spiral'; sq=3.5; }

  // sombra en el nenúfar
  fEll(ctx,FROG.x,FROG.y+13,17,4,C.shadow);

  // ------- cuerpo en buffer -------
  fb.clearRect(0,0,64,56);
  const cx=32+lean*0.7;
  const bodyY=33+sq*0.6, bry=12.5-sq*0.85, brx=17.5+(sq>0?sq*0.9:0);

  // muslos traseros
  fEll(fb,cx-brx-1,bodyY+4.5,5.5,4.5,C.fD);
  fEll(fb,cx+brx+1,bodyY+4.5,5.5,4.5,C.fD);
  fEll(fb,cx-brx-2,bodyY+3.5,3.5,2.8,C.fG);
  fEll(fb,cx+brx,bodyY+3.5,3.5,2.8,C.fG);
  // pies traseros con dedos
  for(const sd of [-1,1]){
    const fx=cx+sd*(brx+3), fy=bodyY+8.5;
    fEll(fb,fx,fy,3.5,1.6,C.fD);
    P(fb,fx+sd*4,fy,C.fD);P(fb,fx+sd*3,fy+1,C.fD);P(fb,fx+sd*4,fy-1,C.fD);
  }

  // cuerpo
  fEll(fb,cx,bodyY,brx,bry,C.fG);
  fEll(fb,cx,bodyY+bry-3.5,brx-3,3.5,C.fD);
  // lomo iluminado con trama
  fEll(fb,cx-2,bodyY-bry+4.5,brx-6,4,C.fH);
  dRing(fb,cx-2,bodyY-bry+4.5,brx-3.5,5.6,brx-6,4,C.fH);
  P(fb,cx-6,bodyY-bry+3,C.fL);P(fb,cx-5,bodyY-bry+3,C.fL);P(fb,cx-8,bodyY-bry+4,C.fL);

  // barriga
  fEll(fb,cx,bodyY+3.2,brx-5.5,bry-4.5,C.bellyS);
  fEll(fb,cx,bodyY+3.6,brx-6.5,bry-5.2,C.belly);
  dRing(fb,cx,bodyY+3.2,brx-5.5,bry-4.5,brx-6.5,bry-5.2,C.belly);
  // saco vocal latiendo (solo idle)
  if(s==='idle'||s==='blink'){
    const th=1.5+Math.max(0,breath)*1.4;
    fEll(fb,cx,bodyY-bry+9.5,4.5,th,C.belly);
  }

  // motas oscuras con brillo
  for(const [mx2,my2] of [[cx-12,bodyY-4],[cx+13,bodyY-2],[cx+9,bodyY-8],[cx-8,bodyY-9]]){
    fEll(fb,mx2,my2,1.8,1.2,C.fD);
    P(fb,mx2-1,my2-1,C.fH);
  }

  // carrillos hinchados al tragar
  if(cheeks){
    const cc=2.5+Math.sin(F.st*0.55)*1.2;
    fEll(fb,cx-brx+2,bodyY-4,3+cc*0.5,3.4,C.fG);
    fEll(fb,cx+brx-2,bodyY-4,3+cc*0.5,3.4,C.fG);
    fEll(fb,cx-brx+2,bodyY-4.6,2,1.4,C.fH);
    fEll(fb,cx+brx-2,bodyY-4.6,2,1.4,C.fH);
  }

  // patas delanteras apoyadas
  for(const sd of [-1,1]){
    const fx=cx+sd*8.5, fy=bodyY+bry-1;
    fEll(fb,fx,fy,4,2.4,C.fG);
    fEll(fb,fx-sd,fy-1,2.4,1.2,C.fH);
    P(fb,fx-2,fy+2,C.fD);P(fb,fx,fy+2.4,C.fD);P(fb,fx+2,fy+2,C.fD);
  }

  // ------- ojos saltones -------
  const eyY=15.5+sq*1.1;
  const lookX=Math.round(F.lookX), lookY=Math.round(F.lookY);
  for(const sd of [-1,1]){
    const ex=cx+sd*9.5;
    fEll(fb,ex,eyY,6.5,6.5,C.fG);
    fEll(fb,ex-1.5,eyY-3.5,3.4,2,C.fH);
    P(fb,ex-3,eyY-4.5,C.fL);
    fEll(fb,ex,eyY+0.6,4.6,4.6,'#f8f8f8');
    if(eyes==='norm'||eyes==='focus'){
      fEll(fb,ex+lookX,eyY+0.8+lookY,2.6,2.6,C.iris);
      fEll(fb,ex+lookX,eyY+1+lookY,1.5,1.5,C.blk);
      P(fb,ex+lookX-1,eyY-0.5+lookY,'#ffffff');
      P(fb,ex+lookX+1,eyY+2.4+lookY,C.irisD);
      if(eyes==='focus'){
        // párpado bajado en diagonal (ceño)
        fb.fillStyle=C.fG;
        for(let q=0;q<10;q++){
          const drop=sd<0? q*0.35 : (9-q)*0.35;
          fb.fillRect(Math.round(ex-4.5+q),Math.round(eyY-4.5),1,Math.round(2+drop));
        }
        for(let q=0;q<10;q++){
          const drop=sd<0? q*0.35 : (9-q)*0.35;
          P(fb,ex-4.5+q,eyY-2.5+drop,C.fD);
        }
      }
    }else if(eyes==='blink'||eyes==='closed'){
      fEll(fb,ex,eyY+0.6,4.6,4.6,C.fG);
      pLine(fb,ex-3,eyY+2,ex+3,eyY+2,C.fD,1);
      P(fb,ex-3,eyY+3,C.fD);P(fb,ex+3,eyY+3,C.fD);
    }else if(eyes==='happy'){
      fEll(fb,ex,eyY+0.6,4.6,4.6,C.fG);
      P(fb,ex-3,eyY+2,C.blk);P(fb,ex-2,eyY+1,C.blk);P(fb,ex-1,eyY,C.blk);
      P(fb,ex,eyY,C.blk);P(fb,ex+1,eyY,C.blk);P(fb,ex+2,eyY+1,C.blk);P(fb,ex+3,eyY+2,C.blk);
    }else if(eyes==='x'){
      pLine(fb,ex-2,eyY-1,ex+2,eyY+3,C.blk,1);
      pLine(fb,ex+2,eyY-1,ex-2,eyY+3,C.blk,1);
    }else if(eyes==='spiral'){
      const a=F.st*0.28+sd;
      fEll(fb,ex,eyY+1,2.6,2.6,'#d8d8d8');
      P(fb,ex,eyY+1,C.blk);
      P(fb,ex+Math.round(Math.cos(a)*2),eyY+1+Math.round(Math.sin(a)*2),C.blk);
      P(fb,ex+Math.round(Math.cos(a+2)*1.2),eyY+1+Math.round(Math.sin(a+2)*1.2),C.blk);
    }
  }
  // entrecejo + narinas
  fEll(fb,cx,eyY+3.5,3.2,2,C.fG);
  P(fb,cx-2,eyY+5,C.fD);P(fb,cx+2,eyY+5,C.fD);

  // colorete
  if(blush){
    rrect(fb,cx-13,eyY+8,3,1,C.t);rrect(fb,cx-12,eyY+9,2,1,C.t);
    rrect(fb,cx+10,eyY+8,3,1,C.t);rrect(fb,cx+10,eyY+9,2,1,C.t);
  }

  // ------- boca -------
  const my=eyY+9;
  if(mouth==='closed'){
    pLine(fb,cx-7,my,cx+7,my,C.fD,1);
    P(fb,cx-8,my-1,C.fD);P(fb,cx+8,my-1,C.fD);
  }else if(mouth==='smile'){
    pLine(fb,cx-6,my-1,cx-4,my+1,C.fD,1);
    pLine(fb,cx-4,my+1,cx+4,my+1,C.fD,1);
    pLine(fb,cx+4,my+1,cx+6,my-1,C.fD,1);
  }else if(mouth==='frown'){
    pLine(fb,cx-5,my+1,cx-3,my,C.fD,1);
    pLine(fb,cx-3,my,cx+3,my,C.fD,1);
    pLine(fb,cx+3,my,cx+5,my+1,C.fD,1);
    P(fb,cx-6,my+2,C.fD);P(fb,cx+6,my+2,C.fD);
  }else if(mouth==='open'){
    fEll(fb,cx,my,4.5,2.8,C.tO);
    fEll(fb,cx,my+0.8,3,1.6,C.t);
  }else if(mouth==='wide'){
    fEll(fb,cx,my+0.5,7.5,4.4,C.tO);
    fEll(fb,cx,my+1.4,5.5,2.8,C.tD);
    fEll(fb,cx,my+2,4,1.8,C.t);
    P(fb,cx-2,my+1,C.tH);
  }else if(mouth==='chew'){
    const ch=(F.st>>2)&1;
    pLine(fb,cx-6,my+ch,cx+6,my+ch,C.fD,2);
    P(fb,cx-7,my+ch-1,C.fD);P(fb,cx+7,my+ch-1,C.fD);
  }

  outline(fb,64,56,C.fO);
  ctx.drawImage(FB,Math.round(FROG.x-32),Math.round(FROG.y-33+hop));

  // gotitas de sudor
  if((s==='aim'&&F.aimPow>0.8)||s==='hurt'){
    const sy=FROG.y-18-((G.t>>2)%4);
    P(ctx,FROG.x+20,sy,C.foam);P(ctx,FROG.x+20,sy+1,C.w4);
    P(ctx,FROG.x+21,sy+2,C.foam);
  }
  // corazoncito feliz
  if(s==='happy'&&F.st<24){
    const hy=FROG.y-26-F.st*0.4;
    P(ctx,FROG.x-1,hy,C.t);P(ctx,FROG.x+1,hy,C.t);
    rrect(ctx,FROG.x-2,hy+1,5,1,C.t);
    rrect(ctx,FROG.x-1,hy+2,3,1,C.tD);
    P(ctx,FROG.x,hy+3,C.tD);
  }
  // Zzz durmiendo
  if(s==='sleep'){
    const zi=(G.t>>4)%3, zb=Math.sin(G.t*0.05)*1.5;
    if(zi>=0)drawText(ctx,'Z',FROG.x+20,FROG.y-24+zb,C.white,1,C.blk);
    if(zi>=1)drawText(ctx,'Z',FROG.x+26,FROG.y-31+zb,C.foam,1,C.blk);
    if(zi>=2)drawText(ctx,'Z',FROG.x+33,FROG.y-40+zb,C.white,2,C.blk);
  }
}

// ------- lengua -------
export function drawTongue(){
  if(!(F.state==='shoot'||F.state==='retract')||F.tongueLen<=0) return;
  const ox=FROG.x, oy=FROG.y-8;
  const tx=ox+Math.cos(F.tongueAng)*F.tongueLen;
  const ty=oy+Math.sin(F.tongueAng)*F.tongueLen;
  pLine(ctx,ox,oy,tx,ty,C.tO,4);
  pLine(ctx,ox,oy,tx,ty,C.tD,2);
  pLine(ctx,ox,oy-1,tx,ty-1,C.t,1);
  fEll(ctx,tx,ty,3.5,3.5,C.tO);
  fEll(ctx,tx,ty,2.5,2.5,C.t);
  P(ctx,tx-1,ty-1,C.tH);
}

// ------- guía tirachinas -------
export function drawAim(){
  if(F.state!=='aim'||F.aimPow<=0.1) return;
  const ang=F.aimAng,pow=F.aimPow;
  const ox=FROG.x,oy=FROG.y-8;
  // banda elástica hacia atrás
  const bx=ox-Math.cos(ang)*pow*24, by=oy-Math.sin(ang)*pow*24;
  for(let i=0;i<=8;i++){
    const t=i/8;
    P(ctx,ox+(bx-ox)*t,oy+(by-oy)*t,i%2?C.tD:C.tO);
  }
  fEll(ctx,bx,by,2,2,C.tD);
  // trayectoria punteada
  const L=34+pow*112;
  const dots=(L/7)|0;
  for(let i=1;i<=dots;i++){
    const t=i/dots;
    const dx=ox+Math.cos(ang)*L*t, dy=oy+Math.sin(ang)*L*t;
    if(((i+(G.t>>2))%2)===0) rrect(ctx,dx-1,dy-1,2,2,C.white);
  }
  // retícula en el destino
  const mx=ox+Math.cos(ang)*L, myy=oy+Math.sin(ang)*L;
  const rc=pow>0.8?C.red:C.gold;
  P(ctx,mx-3,myy,rc);P(ctx,mx+3,myy,rc);P(ctx,mx,myy-3,rc);P(ctx,mx,myy+3,rc);
  oEll(ctx,mx,myy,3,3,rc);
}
