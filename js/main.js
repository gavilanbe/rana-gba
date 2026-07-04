// =====================================================================
//  RANA vs MOSQUITOS · fake-GBA 240x160
//  Punto de entrada: composición del frame y bucle principal.
//  Todo rasterizado a mano: elipses por scanline, Bresenham, dithering
//  en trama, contorno automático por sprite y fuente bitmap 3x5.
// =====================================================================
import { ctx } from './screen.js';
import { P } from './raster.js';
import { C } from './config.js';
import { drawText, textW } from './font.js';
import { FROG, G, setF, flowers, resetFlowers } from './state.js';
import { drawWater, miniPad, drawReeds, drawPad } from './world.js';
import { drawFlower, drawMosq, drawFrog, drawTongue, drawAim } from './sprites.js';
import { update } from './game.js';
import { drawUI, drawTitle, drawOver } from './ui.js';
import { initInput } from './input.js';

function frame(){
  update();
  ctx.save();
  if(G.shake>0) ctx.translate((Math.random()*5-2)|0,(Math.random()*5-2)|0);

  drawWater();
  miniPad(32,28,15,7,0);
  miniPad(214,50,11,5,2);
  miniPad(206,142,17,8,4);
  drawPad();
  drawReeds();

  flowers.filter(f=>f.y<FROG.y).forEach(drawFlower);
  drawAim();
  drawFrog();
  drawTongue();
  flowers.filter(f=>f.y>=FROG.y).forEach(drawFlower);
  G.mosqs.forEach(drawMosq);

  for(const p of G.parts) P(ctx,p.x,p.y,p.c);
  for(const f of G.floats){
    if(f.life>36||((f.life>>2)&1)) drawText(ctx,f.txt,f.x-textW(f.txt)/2,f.y,f.c,1,C.blk);
  }

  if(G.scene==='play') drawUI();
  if(G.scene==='title') drawTitle();
  if(G.scene==='over'){ drawUI(); drawOver(); }

  ctx.restore();
  requestAnimationFrame(frame);
}

initInput();
setF('sleep');
resetFlowers();
requestAnimationFrame(frame);
