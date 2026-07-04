// =====================================================================
//  Raster pixel-perfect: elipses por scanline, Bresenham, dithering
//  en trama y contorno automático. Cero antialias.
// =====================================================================
export function rrect(c,x,y,w,h,col){ c.fillStyle=col; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
export function P(c,x,y,col){ rrect(c,x,y,1,1,col); }

// elipse rellena por scanline (bordes duros)
export function fEll(c,cx,cy,rx,ry,col){
  rx=Math.max(rx,0.5); ry=Math.max(ry,0.5);
  c.fillStyle=col;
  const y0=Math.round(cy-ry), y1=Math.round(cy+ry);
  for(let y=y0;y<=y1;y++){
    const t=(y-cy)/ry, q=1-t*t;
    if(q<=0) continue;
    const hw=rx*Math.sqrt(q);
    if(hw<0.35) continue;
    const xa=Math.round(cx-hw);
    c.fillRect(xa,y,Math.max(1,Math.round(cx+hw)-xa),1);
  }
}
// contorno de elipse
export function oEll(c,cx,cy,rx,ry,col){
  c.fillStyle=col;
  const n=Math.max(20,(rx+ry)*2)|0;
  for(let i=0;i<n;i++){
    const a=i/n*6.2832;
    c.fillRect(Math.round(cx+Math.cos(a)*rx),Math.round(cy+Math.sin(a)*ry),1,1);
  }
}
// anillo con trama ajedrez entre dos elipses (dithering GBA)
export function dRing(c,cx,cy,rxA,ryA,rxB,ryB,col){
  c.fillStyle=col;
  const y0=Math.round(cy-ryA), y1=Math.round(cy+ryA);
  const x0=Math.round(cx-rxA), x1=Math.round(cx+rxA);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    if(((x+y)&1)===0) continue;
    const a=((x-cx)/rxA)**2+((y-cy)/ryA)**2;
    const b=((x-cx)/rxB)**2+((y-cy)/ryB)**2;
    if(a<1 && b>1) c.fillRect(x,y,1,1);
  }
}
// línea Bresenham con grosor
export function pLine(c,x0,y0,x1,y1,col,th){
  th=th||1;
  x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
  let dx=Math.abs(x1-x0), dy=Math.abs(y1-y0), sx=x0<x1?1:-1, sy=y0<y1?1:-1, err=dx-dy;
  c.fillStyle=col;
  const o=(th/2)|0;
  for(;;){
    c.fillRect(x0-o,y0-o,th,th);
    if(x0===x1&&y0===y1) break;
    const e2=2*err;
    if(e2>-dy){err-=dy;x0+=sx;}
    if(e2< dx){err+=dx;y0+=sy;}
  }
}
// contorno automático: pinta 'col' en todo pixel vacío pegado a uno sólido
export function outline(bctx,w,h,col){
  const img=bctx.getImageData(0,0,w,h), d=img.data;
  const sol=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++) sol[i]=d[i*4+3]>60?1:0;
  bctx.fillStyle=col;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x;
    if(sol[i]) continue;
    if((x>0&&sol[i-1])||(x<w-1&&sol[i+1])||(y>0&&sol[i-w])||(y<h-1&&sol[i+w]))
      bctx.fillRect(x,y,1,1);
  }
}
export function mkBuf(w,h){
  const b=document.createElement('canvas'); b.width=w; b.height=h;
  // willReadFrequently: outline() relee el buffer cada frame (getImageData)
  const x=b.getContext('2d',{willReadFrequently:true}); x.imageSmoothingEnabled=false;
  return [b,x];
}
