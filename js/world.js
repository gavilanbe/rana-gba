// =====================================================================
//  Fondo: agua con bandas + trama, destellos, nenúfares y espadañas
// =====================================================================
import { W, H, C } from './config.js';
import { ctx } from './screen.js';
import { rrect, P, fEll, oEll, dRing, pLine } from './raster.js';
import { G } from './state.js';

const SPARK=[];
for(let i=0;i<14;i++)SPARK.push({x:Math.random()*W|0,y:Math.random()*H|0,ph:Math.random()*6.28});

export function drawWater(){
  rrect(ctx,0,0,W,26,C.w1);
  rrect(ctx,0,26,W,86,C.w2);
  rrect(ctx,0,112,W,48,C.w3);
  // trama de transición (dither ajedrez)
  for(let y=22;y<30;y++)for(let x=(y&1);x<W;x+=2)P(ctx,x,y,y<26?C.w2:C.w1);
  for(let y=108;y<116;y++)for(let x=(y&1);x<W;x+=2)P(ctx,x,y,y<112?C.w3:C.w2);
  // olitas horizontales en movimiento
  ctx.fillStyle=C.w4;
  for(let y=8;y<H;y+=13){
    const off=Math.round(Math.sin(G.t*0.022+y*0.55)*5);
    for(let x=-24;x<W;x+=32){
      const xx=x+off+((y/13|0)%2)*16;
      ctx.fillRect(xx,y,7,1); ctx.fillRect(xx+9,y,3,1);
    }
  }
  // destellos que titilan
  for(const s of SPARK){
    const ph=(Math.sin(G.t*0.05+s.ph)+1)/2;
    if(ph>0.72){
      P(ctx,s.x,s.y,C.foam);
      if(ph>0.9){P(ctx,s.x-1,s.y,C.w4);P(ctx,s.x+1,s.y,C.w4);P(ctx,s.x,s.y-1,C.w4);P(ctx,s.x,s.y+1,C.w4);}
    }
  }
  // ondas expansivas
  for(const r of G.ripples){
    oEll(ctx,r.x,r.y,r.r*1.5,r.r*0.6,r.life>14?C.w4:C.foam);
  }
}

// nenúfar secundario
export function miniPad(cx,cy,rx,ry,ph){
  const b=Math.sin(G.t*0.028+ph)*0.8;
  fEll(ctx,cx+1,cy+2+b,rx,ry,C.shadow);
  fEll(ctx,cx,cy+b,rx,ry,C.padO);
  fEll(ctx,cx,cy-1+b,rx-1,ry-1,C.pad);
  fEll(ctx,cx-rx*0.25,cy-1-ry*0.3+b,rx*0.5,ry*0.4,C.padH);
  // muesca
  ctx.fillStyle=C.w2;
  for(let x=0;x<rx;x++){
    const hh=Math.max(1,Math.round(x*0.32));
    ctx.fillRect(Math.round(cx+x),Math.round(cy-1+b-hh/2),1,hh);
  }
}

export function drawReeds(){
  for(const [bx,by,h,ph] of [[13,162,46,0],[23,164,37,2],[6,163,31,4]]){
    const sw=Math.sin(G.t*0.02+ph)*1.6;
    pLine(ctx,bx,by,bx+sw,by-h,C.reedO,2);
    pLine(ctx,bx,by,bx+sw,by-h,C.reed,1);
    pLine(ctx,bx+1,by-h*0.4,bx+7+sw,by-h*0.72,C.reed,1);
    P(ctx,bx+7+sw,by-h*0.72,C.reedH);
    // mazorca
    rrect(ctx,bx+sw-2,by-h-10,5,11,C.wiltO);
    rrect(ctx,bx+sw-1,by-h-9,3,9,C.cat);
    rrect(ctx,bx+sw-1,by-h-9,1,9,C.catH);
    pLine(ctx,bx+sw,by-h-10,bx+sw,by-h-13,C.reedH,1);
  }
}

// nenúfar principal
export function drawPad(){
  const bob=Math.sin(G.t*0.03);
  const cx=120, cy=95+bob;
  fEll(ctx,cx+3,cy+5,88,49,C.shadow);
  fEll(ctx,cx,cy,88,49,C.padO);
  fEll(ctx,cx,cy-1,85,46,C.padD);
  fEll(ctx,cx,cy-2,83,44,C.pad);
  // zona iluminada con trama en el borde
  fEll(ctx,cx-14,cy-13,58,26,C.padH);
  dRing(ctx,cx-14,cy-13,64,30,58,26,C.padH);
  fEll(ctx,cx-22,cy-18,30,11,C.padL);
  dRing(ctx,cx-22,cy-18,36,14,30,11,C.padL);
  // muesca clásica hacia la derecha
  ctx.fillStyle=C.w2;
  for(let x=0;x<86;x++){
    const hh=Math.max(1,Math.round(x*0.30));
    ctx.fillRect(cx+x,Math.round(cy-2-hh/2),1,hh);
  }
  pLine(ctx,cx,cy-2,cx+85,cy-2-13,C.padO,1);
  pLine(ctx,cx,cy-2,cx+85,cy-2+12,C.padO,1);
  // nervaduras
  for(let a=0;a<8;a++){
    const ang=a/8*6.2832+0.55;
    pLine(ctx,cx,cy-2,cx+Math.cos(ang)*70,cy-2+Math.sin(ang)*36,C.padD,1);
  }
  // gotas de agua decorativas
  for(const [gx,gy] of [[78,110],[168,62]]){
    fEll(ctx,gx,gy+bob,3,2,C.w3);
    fEll(ctx,gx,gy-0.5+bob,2.2,1.4,C.w4);
    P(ctx,gx-1,gy-1+bob,C.foam);
  }
}
