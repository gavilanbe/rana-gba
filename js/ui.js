// =====================================================================
//  UI: paneles con bisel GBA, marcador, portada y game over
// =====================================================================
import { W, H, C } from './config.js';
import { ctx } from './screen.js';
import { rrect, P, fEll } from './raster.js';
import { drawText, textC } from './font.js';
import { G, flowers } from './state.js';
import { drawMosqAt } from './sprites.js';

function panel(x,y,w,h){
  rrect(ctx,x-1,y-1,w+2,h+2,C.uiO);
  rrect(ctx,x,y,w,h,C.ui);
  rrect(ctx,x,y,w,1,C.uiH); rrect(ctx,x,y,1,h,C.uiH);
  rrect(ctx,x,y+h-1,w,1,C.uiS); rrect(ctx,x+w-1,y,1,h,C.uiS);
}

export function drawUI(){
  panel(3,3,72,13);
  drawText(ctx,'PTS',7,7,C.white,1);
  drawText(ctx,String(G.score).padStart(5,'0'),27,7,C.gold,1);
  panel(W-45,3,42,13);
  drawText(ctx,'OLA',W-41,7,C.white,1);
  drawText(ctx,String(G.wave),W-20,7,C.gold,1);
  // vida de las flores
  panel(96,3,46,13);
  flowers.forEach((f,i)=>{
    const x=101+i*14, y=6;
    if(f.hp>0){
      const col=f.hp===3?C.p:f.hp===2?C.pD:C.wilt;
      P(ctx,x+1,y,col);P(ctx,x+4,y,col);
      P(ctx,x,y+1,col);P(ctx,x+2,y+1,C.core);P(ctx,x+3,y+1,C.core);P(ctx,x+5,y+1,col);
      P(ctx,x,y+2,col);P(ctx,x+2,y+2,C.core);P(ctx,x+3,y+2,C.core);P(ctx,x+5,y+2,col);
      P(ctx,x+1,y+3,col);P(ctx,x+4,y+3,col);
      P(ctx,x+2,y+5,C.padD);P(ctx,x+3,y+6,C.padD);
    }else{
      P(ctx,x+2,y+2,'#444450');P(ctx,x+3,y+3,'#444450');P(ctx,x+2,y+5,'#30303a');
    }
  });
  if(G.waveMsg>0&&G.scene==='play'&&((G.waveMsg>>3)&1)){
    textC(ctx,'¡OLEADA '+G.wave+'!',30,C.gold,2,C.blk);
  }
  if(G.scene==='play'&&G.t<240&&G.wave===1&&((G.t>>4)&1)){
    textC(ctx,'ESTIRA Y SUELTA',146,C.white,1,C.blk);
  }
}

export function drawTitle(){
  ctx.fillStyle='rgba(6,10,30,0.42)'; ctx.fillRect(0,0,W,H);
  const bob=Math.sin(G.t*0.04)*2;
  textC(ctx,'RANA',24+bob,C.fH,3,C.fO);
  textC(ctx,'VS',47+bob,C.red,1,C.blk);
  textC(ctx,'MOSQUITOS',55+bob,C.tH,2,C.tO);
  if(G.best>0) textC(ctx,'RECORD '+G.best,74,C.gold,1,C.blk);
  if((G.t>>4)&1) textC(ctx,'- TOCA PARA EMPEZAR -',132,C.white,1,C.blk);
  textC(ctx,'ESTIRA Y SUELTA LA LENGUA',146,C.foam,1,C.blk);
  // mosquito de atrezzo cruzando
  const mx=(G.t*0.5)%(W+60)-30;
  drawMosqAt(mx, 20+Math.sin(G.t*0.1)*3);
}

export function drawOver(){
  ctx.fillStyle='rgba(8,4,18,0.72)'; ctx.fillRect(0,38,W,66);
  rrect(ctx,0,38,W,1,C.red); rrect(ctx,0,103,W,1,C.red);
  textC(ctx,'FIN DE LA PARTIDA',48,C.red,2,C.blk);
  textC(ctx,'LAS FLORES SE HAN MARCHITADO',66,C.white,1,C.blk);
  textC(ctx,'PTS '+G.score+' · RECORD '+G.best,80,C.gold,1,C.blk);
  if(G.t>50&&((G.t>>4)&1)) textC(ctx,'- TOCA PARA VOLVER -',92,C.white,1,C.blk);
}
