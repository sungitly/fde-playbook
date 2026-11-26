// Keep the doorway camera and the six baked views registered to one point.
export const home=[-.90,.57,5.07], initialYaw=.08, initialPitch=-.065, fov=52;
export const cubeFaces=[
 {name:'east',dir:[1,0,0],up:[0,1,0]}, {name:'west',dir:[-1,0,0],up:[0,1,0]},
 {name:'roof',dir:[0,1,0],up:[0,0,1]}, {name:'floor',dir:[0,-1,0],up:[0,0,-1]},
 {name:'door',dir:[0,0,1],up:[0,1,0]}, {name:'hall',dir:[0,0,-1],up:[0,1,0]}
];
export const sites=[
 {p:[2.05,.12,-1.87],r:[-.08,0,-.075],d:3.9},
 {p:[-4.7,.47,-3.45],r:[0,.10,.12],d:2.8},
 {p:[-2.75,-.13,-2.48],r:[0,.03,-1.47],d:2.85},
 {p:[-3.65,.44,-3.72],r:[0,0,0],d:2.52},
 {p:[-3.75,-.73,.25],r:[-1.24,0,.22],d:2.15,above:1.5},
 {p:[3.31,-.24,1.38],r:[-.21,-.12,0],d:1.97},
 {p:[-2.75,-.73,-2.48],r:[0,.04,-1.49],d:2.85},
 {p:[3.68,.13,-1.87],r:[-.05,0,.07],d:3.9}
];

for(const i of [0,7]){
 const site=sites[i], x=site.p[0]-2.75,z=site.p[2]+1.875;
 site.p[0]=2.75+Math.cos(-.42)*x+Math.sin(-.42)*z;
 site.p[2]=-1.875-Math.sin(-.42)*x+Math.cos(-.42)*z;
 site.r[1]=-.42;
}
