// Miniature expressions are inked in screen space. The head follows the real
// neck pivot, so the eyes remain readable even at 20 logical pixels.
(function(global){
  "use strict";
  const cache=new Map();
  function portrait(id,mood) {
    const canvas=document.createElement("canvas");
    const px=5;
    canvas.width=canvas.height=32*px;
    const g=canvas.getContext("2d");
    g.scale(px,px);
    g.lineJoin="round";g.lineCap="round";
    const fighter=id==="zheng-zha";
    const ink="#130f23",dark="#251a2b", hair=fighter?"#241d29":"#1c1f32",blue=fighter?"#4f3842":"#414860",shine=fighter?"#a36360":"#687996";
    const skin="#ffca91",lit="#ffe7af",warm="#e7986c",shade="#a6554d";
    const poly=(fill,pts,stroke="",w=1)=>{
      g.beginPath();
      for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
      g.closePath();
      if(stroke){g.lineWidth=w*2;g.strokeStyle=stroke;g.stroke();}
      g.fillStyle=fill;g.fill();
    };
    const line=(color,w,...pts)=>{
      g.beginPath();g.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
      g.lineWidth=w;g.strokeStyle=color;g.stroke();
    };
    const square=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    poly(skin,[7,13,11,7,22,6,27,10,28,15,27.5,20,28,22,27,25,23,28,19,29,13,28,9,25,6,20],ink,1.15);
    poly(warm,[7,13,20,7,26,9,27.5,15,26,13,22,14,17,13,13,15,13,19,11,22,14,26,20,28.9,13,28,8,25,5,19]);
    poly(lit,[22,13,26,11,27,15,26,18,25,21,24,20,22,20,20,16]);
    poly(shade,[6,14,14,11,12,21,15,26,12,25,10,23,8,24,6,22]);
    poly(skin,[6,19,8,18,11,20,10,24,8,24,6,22],dark,.8);
    line(shade,1.1,7.3,21,8.7,20.6,9.5,22.4);
    poly(hair,[6,20,3,17,4,16,2,12,4,12,3,9,6,9,5,6,8,6,9,3,11,4,13,1.8,16,3,20,1.6,20,3,24,2,24,4,28,5,27,6,29.3,9,28,9,28,13,25,11,23,12,22,10,19,12,19,10.5,16,12,14,11,12,15,12,18,10.5,20,9,17,6,17],ink,1);
    poly(blue,[4,12,6,9,8,9,8,7,11,7,14,4,14,6,19,4,18,6,23,4,23,5,27,6,25,8,22,6.5,20,8,19,7,14,9,13,8,9,12,9,10,6,14]);
    poly(shine,[6,9,9,5.8,10,6,13.5,4,12.3,6.8,9.8,7.4,10.4,8.3,8,8.3]);
    poly("#b2e7ef",[4.5,10.5,5,9.4,7,9.4,7.8,7,9.8,7,11,4.8,14,3.6,11.6,5.6,10,7.8,9,7.6,7.9,10.4]);
    poly("#74627a",[16,5,20,3.8,18,5.5,17,5.3,15,6.6]);
    poly("#efa65b",[24.4,4.8,27.1,5.6,26.7,6.4,28.3,8.7,26,7.2]);
    poly("#272232",[4,14,9,13,12,14,10.5,18,8,16,5,17]);
    line("#5b5263",1.15,5,13.4,8,13,11,14);
    if(fighter){
      poly(hair,[4,17,1,12,4,13,1,7,6,9,3,4,9,6,8,1,14,5,17,1,18,5,24,1,23,5,30,4,27,8,31,10,26,11,27,15,23,12,18,16,18,12,13,15,12,11,8,16,7,13],ink,.76);
      poly(blue,[4,10,8,11,6,7,13,9,11,5,16,8,17,4,19,7,23,4,22,8,27,6,25,10,19,9,20,12,17,10,12,12,13,10,8,13,7,11]);
      poly("#e77b66",[2,8,7,10,5,6,10,8,8,8.2,10,10,6,11]);
      poly("#8e4955",[18,8,24,6,22,8,26,8,21,9]);
      line("#823741",1.06,17,15.6,14,23.5);
    }
    // High-contrast irises, a short scar and a subdued mouth instead of
    // dimensional specular highlights. The closed eye is also the hit frame.
    if(mood==="hurt"||mood==="blink") {
      line(ink,1.45,14,21,19,19.4,21,20.1);line(ink,1.3,25,20.2,27,19.9);
    } else {
      poly("#fff7de",[14,17.7,21.3,18.6,21,22,18.3,22.8,15.5,21.8],dark,.52);
      poly("#fff7de",[24.1,18.3,27.5,16.5,27.1,21,26,21.9,24.7,21],dark,.45);
      poly(ink,[17.2,18,21.2,18.5,21,21.4,19.7,22.3,17.8,21.9,17.1,20.5]);
      square(ink,25.1,17.7,2.2,3.6);
      square(fighter?"#f54b36":"#ab6131",18,20.7,2.2,1);square(fighter?"#ff6346":"#db934b",25.4,20.4,1.3,.7);
      square("#fffbde",17.8,18.6,1.35,1.3);square("#fff5de",25,18.1,.9,.9);
      line(dark,1.06,13.6,17.7,17,17.85,21.2,18.65);
      line(ink,.94,24.5,18.4,27.5,16.85);
    }
    poly(ink,[13.3,14.1,16.5,14.3,22.2,17.4,21.1,17.55,15.4,16,13.3,16]);
    poly(ink,[24.1,17.2,26.4,14.2,27.9,13.65,27.6,15.7]);
    line(shade,.66,23,22.3,23.7,22.5);
    if(mood==="hurt")poly(dark,[20,25.6,21,24.3,23,24.4,24,26]);
    else line("#703942",.8,20,25,22,24.55,23.8,24.85);
    line("#bc6854",.61,13.3,24.8,16,22.7);
    line(lit,.5,14.2,24.8,16.5,22.9);
    return canvas;
  }
  function geometry(image) {
    const data=new ArrayBuffer(96);
    const view=new DataView(data);
    for(let i=0;i<4;i++){
      const x=i===1||i===2?1:0,y=i<2?0:1;
      view.setInt16(i*24,Math.round((x-.45)*30000),true);
      view.setInt16(i*24+2,Math.round((y-.1)*30000),true);
      view.setUint16(i*24+10,x*65535,true);
      view.setUint16(i*24+12,(1-y)*65535,true);
      view.setInt8(i*24+8,127);view.setUint8(i*24+18,255);
    }
    return {vertices:new Uint8Array(data),indices:new Uint16Array([0,1,2,0,2,3]),image,ink:true};
  }
  function mesh(id,mood){
    const key=id+"-"+mood;
    if(!cache.has(key))cache.set(key,geometry(portrait(id,mood)));
    return cache.get(key);
  }
  global.CastFaces={mesh,geometry};
})(globalThis);
