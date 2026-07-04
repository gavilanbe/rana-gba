// =====================================================================
//  Audio chip (onda cuadrada por Web Audio)
// =====================================================================
let AC=null;

// el contexto de audio necesita un gesto del usuario en iOS/Android
export function ensureAC(){
  if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(AC && AC.state==='suspended'){ AC.resume().catch(()=>{}); }
}

function beep(f,d,ty,v,sl){
  try{
    if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)();
    const o=AC.createOscillator(),g=AC.createGain();
    o.type=ty||'square'; o.frequency.value=f;
    if(sl) o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),AC.currentTime+d);
    g.gain.value=v||0.06; g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+d);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime+d);
  }catch(e){}
}

export const sfx={
  stretch:()=>beep(110,0.07,'square',0.035),
  shoot:()=>beep(170,0.13,'square',0.07,620),
  catch:()=>{beep(660,0.06,'square',0.07);setTimeout(()=>beep(990,0.09,'square',0.07),55);},
  gulp:()=>beep(240,0.13,'triangle',0.1,-140),
  hurt:()=>{beep(320,0.14,'square',0.08,-210);setTimeout(()=>beep(170,0.2,'square',0.08,-90),95);},
  wave:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,0.1,'square',0.06),i*85)),
  over:()=>[392,330,262,196].forEach((f,i)=>setTimeout(()=>beep(f,0.26,'square',0.07),i*175)),
};
