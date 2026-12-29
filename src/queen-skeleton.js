// Bind coordinates of the exported Hive Queen. Right is +X, down is +Y,
// toward the camera is +Z. The packer and runtime share this exact joint order.
(function (global) {
  "use strict";
  const bones=[];
  function chain(points) {
    const links=[];
    for (let i=1;i<points.length;i++) {
      links.push(bones.length);
      bones.push([points[i-1],points[i]]);
    }
    return { points, links };
  }
  const spine=chain([[0,379,19],[0,309,33],[0,253,43],[0,188,33],[0,141,38],[0,65,15]]);
  const head=spine.links.at(-1);
  const jaw=chain([[0,134,49],[0,148,76]]).links[0];
  const sides=[-1,1].map(s=>{
    const mirror=points=>chain(points.map(([x,y,z])=>[x*s,y,z]));
    return {
      sign:s,
      arms:[
        mirror([[39,195,14],[88,219,6],[137,137,4],[247,236,32],[252,304,43],[242,336,46]]),
        mirror([[39,222,39],[87,268,52],[127,230,92],[198,315,150],[210,387,161],[193,426,167]])
      ],
      legs:[
        mirror([[27,327,4],[58,337,-17],[106,303,-51],[149,379,-85],[169,465,-102]]),
        mirror([[25,349,33],[55,372,44],[98,336,84],[106,424,111],[119,533,120]])
      ],
      rib:mirror([[12,246,53],[51,224,34]]).links[0],
      spineFin:mirror([[35,191,-10],[57,166,-131]]).links[0]
    };
  });
  const tail=chain([
    [0,378,17],[-18,422,-22],[-4,452,-50],[19,482,-77],[44,520,-92],[69,555,-91],
    [100,577,-88],[144,587,-84],[179,565,-80],[210,523,-80],[239,483,-77],[286,446,-89],
    [297,411,-94],[297,344,-94],[291,268,-91],[278,183,-79],[257,112,-53],
    [239,68,2],[222,51,47],[204,61,97],[211,117,157]
  ]);
  global.QueenSkeleton={bones,spine,head,jaw,sides,tail};
})(globalThis);
