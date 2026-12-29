// Geometry in local grip coordinates. The gun, sights and muzzle rotate as one
// with the wrist and the lighting is the same as for a skinned character.
(function(global){
  "use strict";
  const {sub,cross,unit}=global.CastMotion;
  const colors=["17202c","354458","627182","aab7c4","f4d88a","885b39","5cdcff","ff7859","6f2427","fff9e5","243129","7a98b1"];
  const cache={};
  function mesh(type) {
    if (cache[type]) return cache[type];
    const p=[],indices=[];
    function face(points,c) {
      const base=p.length,n=unit(cross(sub(points[1],points[0]),sub(points[2],points[0])));
      for(const v of points)p.push({v,n,c});
      for(let i=1;i<points.length-1;i++)indices.push(base,base+i,base+i+1);
    }
    function plate(points,z,d,c) {
      const front=points.map(([x,y])=>[x,y,z+d/2]),back=points.map(([x,y])=>[x,y,z-d/2]);
      face(front,c); face([...back].reverse(),c);
      for(let i=0;i<points.length;i++) {
        const j=(i+1)%points.length;
        face([front[i],back[i],back[j],front[j]],c);
      }
    }
    const box=(x,y,z,w,h,d,c)=>plate([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],z,d,c);
    function tube(x,y,z,length,r,c,tip=r) {
      const ring=(a,b)=>Array.from({length:10},(_,i)=>{
        const theta=i*Math.PI*.2;
        return [a,y+b*Math.cos(theta),z+b*Math.sin(theta)];
      });
      const a=ring(x,r),b=ring(x+length,tip);
      for(let k=0;k<10;k++){
        const n=(k+1)%10;
        face([a[k],a[n],b[n],b[k]],c);
      }
      face(a.reverse(),c); face(b,c);
    }
    if(type==="rifle" || type==="heavy") {
      const heavy=type==="heavy";
      plate([[-177,-17],[-96,23],[-18,22],[5,51],[-188,47]],0,38,1);
      box(-188,-16,0,12,68,41,0);
      box(-163,44,0,88,10,41,2);
      box(-121,22,0,24,25,42,5);
      plate([[-20,-29],[2,-32],[23,17],[2,22]],0,24,0);
      box(-23,17,0,173,44,41,1);
      box(-20,49,0,159,14,44,2);
      box(5,25,22,61,17,2,0);
      box(12,29,23,35,9,3,3);
      box(49,-23,0,heavy?79:46,46,39,0);
      box(54,-18,0,heavy?68:37,34,42,2);
      box(125,20,0,141,37,36,heavy?10:0);
      for(let j=0;j<8;j++)box(138+15*j,30,0,7,22,39,2);
      for(let j=0;j<2;j++)box(11+67*j,58,0,17,22,32,0);
      tube(-26,82,0,125,13,1);
      tube(-40,82,0,27,19,0);
      tube(94,82,0,34,14,2,23);
      tube(128,82,0,22,23,0);
      tube(149,82,0,3,21,4);
      tube(152,82,0,2,19,6);
      box(38,94,0,20,9,23,2);
      box(241,57,0,13,9,20,4);
      tube(261,40,0,195,heavy?22:9,2);
      tube(271,40,0,41,15,1);
      tube(397,40,0,55,14,0);
      tube(442,40,0,61,17,1);
      for(let i=0;i<3;i++)tube(442+i*21,40,0,6,18,i?0:4);
      tube(502,40,0,3,12,0);
      if(heavy) {
        box(265,4,0,104,16,38,1);
        tube(303,11,0,163,10,0);
      }
    } else if(type==="gun"){
      plate([[-16,-31],[3,-31],[23,24],[-2,26]],0,24,1);
      box(-13,17,0,117,22,27,0);
      box(-16,33,0,127,20,29,3);
      box(92,52,0,9,5,14,4);
      box(8,38,15,42,9,2,1);
      for(let j=0;j<4;j++)box(-12+6*j,36,0,3,14,32,2);
      tube(109,43,0,10,10,0);
    } else if(type==="blade"){
      tube(-88,0,0,153,12,5);tube(-94,0,0,14,16,4);
      plate([[36,-68],[57,-55],[90,0],[57,55],[36,68],[56,0]],0,23,4);
      plate([[65,-25],[424,-16],[514,17],[104,27],[68,23]],0,12,3);
      plate([[80,-23],[418,-16],[502,15],[394,-3],[102,-10]],0,14,9);
      plate([[96,-6],[340,4],[101,11]],0,13,1);
      box(57,-9,0,33,18,23,6);
    } else if(type==="axe" || type==="hammer") {
      tube(-138,0,0,586,14,5);
      for(const x of [-145,-28,39,305,414])tube(x,0,0,22,19,4);
      if(type==="axe"){
        plate([[301,-38],[221,-99],[264,-137],[345,-166],[435,-131],[476,-78],[405,-9],[430,55],[368,35],[301,47]],0,38,1);
        plate([[222,-99],[264,-137],[345,-166],[435,-131],[476,-78],[414,-104],[340,-126],[263,-113]],0,42,9);
        plate([[297,-53],[342,-101],[420,-61],[366,-70]],0,46,4);
        box(328,-42,0,48,86,60,2);
      } else {
        box(282,-107,0,119,202,102,1);
        box(276,-86,0,131,28,112,4);box(276,59,0,131,28,112,4);
        plate([[282,0],[342,41],[401,0],[342,-42]],0,112,2);
        plate([[312,0],[342,31],[370,0],[342,-31]],0,119,6);
      }
    } else if(type==="spear" || type==="staff" || type==="pole") {
      tube(-410,0,0,855,10,5);
      for(const x of [-413,-71,61,391,434])tube(x,0,0,18,13,4);
      if(type==="pole"){tube(436,0,0,190,13,8);tube(589,0,0,45,18,4);}
      else if(type==="spear") {
        plate([[441,0],[507,-35],[673,0],[507,35]],0,14,3);
        plate([[468,0],[507,-26],[662,0],[511,0]],0,17,9);
      } else {
        tube(448,0,0,66,13,4,44);tube(511,0,0,64,37,6,4);
        for(const s of [-1,1])box(494,39*s-5,0,57,10,15,4);
      }
    } else if(type==="bow"){
      for(const s of [-1,1]) {
        plate([[0,-8],[126*s,0],[246*s,32],[304*s,85],[337*s,144],[260*s,75],[116*s,32],[0,16]],0,24,1);
        plate([[36*s,-8],[126*s,0],[246*s,32],[263*s,52],[116*s,14],[36*s,6]],0,26,4);
        plate([[246*s,32],[324*s,86],[332*s,158],[304*s,96],[268*s,74]],0,28,4);
        plate([[110*s,19],[242*s,40],[192*s,47]],0,27,6);
        tube(Math.min(0,s*58),8,0,58,13,5);
        tube(s*56-9,8,0,18,22,4);
      }
    } else if(type==="shield") {
      box(-17,-123,0,24,250,222,5);box(7,-148,0,22,304,241,1);
      for(const z of [-107,107])box(25,-145,z,8,300,15,4);
      box(25,-141,0,11,288,17,3);box(26,2,0,14,20,202,3);
    }
    const raw=new ArrayBuffer(24*p.length);
    const view=new DataView(raw);
    p.forEach(({v,n,c},i)=>{
      for(let j=0;j<3;j++){
        view.setInt16(i*24+j*2,Math.round(v[j]*30),true);
        view.setInt8(i*24+6+j,Math.round(n[j]*127));
      }
      view.setUint16(i*24+10,Math.round(65535*(c+.5)/colors.length),true);
      view.setUint8(i*24+18,255);
    });
    const canvas=document.createElement("canvas");
    canvas.width=colors.length;canvas.height=1;
    const g=canvas.getContext("2d");
    colors.forEach((s,i)=>{g.fillStyle="#"+s;g.fillRect(i,0,1,1);});
    return cache[type]={vertices:new Uint8Array(raw),indices:Uint16Array.from(indices),image:canvas,solid:true};
  }
  global.CastGear={mesh};
})(globalThis);
