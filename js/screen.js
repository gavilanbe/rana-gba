// =====================================================================
//  Pantalla: canvas 240x160 escalado a la ventana (letterbox)
// =====================================================================
import { W, H } from './config.js';

export const cv = document.getElementById('c');
export const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

export function fit(){
  const vw = (window.visualViewport ? visualViewport.width  : innerWidth);
  const vh = (window.visualViewport ? visualViewport.height : innerHeight);
  const s = Math.min((vw-8)/W, (vh-8)/H);
  cv.style.width  = (W*s)+'px';
  cv.style.height = (H*s)+'px';
}
addEventListener('resize', fit);
addEventListener('orientationchange', fit);
if (window.visualViewport) visualViewport.addEventListener('resize', fit);
fit();
