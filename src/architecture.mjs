// Local coordinates, Y up. Reuse the renderer's geometry batches.
export function civic(k,box,tube,part,hut){
 const brass=0xe5a13f,ink=0x304957,clay=0xad5036,ivory=0xf6eedc,glass=0x4e9099,concrete=0xb6b4a8,oak=0x9b673b
 function tower(x,z,w,d,n){
  box(ivory,x,n*.58,z,w,n*1.16,d)
  for(let i=0;i<n;i++){
   box(glass,x,.68+i*1.16,z,w+.03,.78,d+.04)
   box(concrete,x,1.18+i*1.16,z,w+.2,.14,d+.2)
  }
  for(let a of [-1,1])for(let b of [-1,1])box(ink,x+w*a*.49,n*.58,z+d*b*.49,.14,n*1.17,.14)
  box(ink,x,.46,z+d*.5,.58,.93,.1)
 }
 function tank(x,z,h,w,c=ivory){
  tube(c,x,h/2,z,w,h,w)
  for(let y of [.18,h-.15])tube(ink,x,y,z,w+.08,.12,w+.08)
  part(2,concrete,x,h+.18,z,w+.07,.4,w+.07)
 }
 function shed(x,z,w,d,h){
  box(ink,x,h/2,z,w,h,d)
  for(let i of [-1,1])for(let j=-2;j<=2;j++)box(glass,x+i*w*.5,h*.68,z+j*d*.18,.07,h*.29,d*.14)
  box(brass,x,h*.91,z+d*.51,w,.09,.19)
  for(let j=-1;j<=1;j++)box(concrete,x+j*w*.31,h*.43,z+d/2,w*.25,h*.83,.13)
  for(let j=-2;j<=2;j++)box(clay,x+w*j*.2,h+.14,z,w*.215,.14,d+.32,.24)
 }
 switch(k){
 case 'copperMine':
  for(let i=0;i<3;i++)tube(i===1?0x559e8c:clay,0,.22+i*.4,0,4-i*.94,.44,4-i*.94)
  shed(-1.22,-1,1.4,1.3,2);box(brass,.32,1.73,0,3.3,.24,.51,-.3);break
 case 'armsWorks':
  for(let j of [-1,1])shed(j*.94,0,1.72,3.2,1.66)
  box(ink,0,2.5,0,3.95,.27,.32);tank(1.34,-1,3.84,.52);break
 case 'ammoWorks':
  for(let j of [-1,0,1]){
   shed(j*1.36,-.66,1.12,1.84,1.14)
   box(oak,j*1.36,.46,1,1,.84,.93)
   box(ink,j*1.36,.49,1,.14,.9,.97)
  }break
 case 'refinery':
  for(let i=0;i<3;i++){tank(i-1,-.91,3+i*.89,.75);tube(brass,i-1,2.4,-.91,.92,.18,.92)}
  for(let i of [-1,1]){tank(i*.97,1,1.3,1.8);part(3,ivory,i*.97,1.27,1,1.78,.84,1.78)}
  box(clay,0,2.76,-.44,3.4,.16,.16);break
 case 'power':
  shed(-.92,.32,1.89,2.86,2.13)
  for(let j of [-1,1]){
   tube(concrete,1,.92,j*.98,1.82,1.84,1.82)
   tube(ivory,1,2.27,j*.98,1.46,1,1.46)
   tube(ink,1,2.8,j*.98,1.24,.08,1.24)
  }
  tank(-1.41,-1.21,5,.63,clay);break
 case 'fertilizerWorks':
  shed(0,-1,3.8,1.43,1.84)
  for(let i=-1;i<=1;i++){tank(i*1.21,.78,2.4,1.15,glass);part(2,ivory,i*1.21,2.72,.78,1.22,.72,1.22)}
  break
 case 'office':tower(-.7,0,2.1,2.6,5);tower(1,0,1.4,2.2,3);box(ink,0,.98,1.67,3,.12,.8);break
 case 'hotel':tower(0,-.35,3.7,1.9,4);box(glass,.65,.12,1.22,1.95,.14,.97);tube(ivory,-1,.8,1,.08,1.6,.08);part(2,clay,-1,1.6,1,1.45,.5,1.45);break
 case 'research':tower(0,0,3,2.8,2);part(3,ivory,0,2.6,0,2.5,2,2.5);tube(ink,0,3.8,0,.1,1.6,.1);break
 case 'school':hut(0,-.6,3.7,1.42,1.9,brass);hut(-1.2,.65,1.1,1.6,1.35,brass);box(ink,.6,.13,.94,1.68,.1,1);for(let j of [-1,1])box(ivory,.6+j*.8,.36,.94,.07,.46,.55);break
 case 'clinic':tower(0,0,3.4,2.8,3);box(ivory,0,3,1.5,1.38,1.38,.1);box(clay,0,3,1.6,1,.32,.15);box(clay,0,3,1.6,.32,1,.15);break
 case 'university':hut(0,-.35,3.8,2.1,2.45,ink);for(let j=-2;j<=2;j++)tube(ivory,j*.67,1.18,1.12,.25,2.36,.25);box(ivory,0,2.4,1.12,3.75,.25,.94);part(3,glass,0,3.3,-.4,1.72,1.85,1.72);break
 case 'warehouse':shed(0,-.35,4,2.45,1.8);for(let j=0;j<3;j++)box(oak,-1.55+j*.54,.38,1.42,.49,.65,.69);break
 case 'forestry':hut(-.85,-.45,2,1.6,1.42,glass);for(let j=0;j<4;j++)for(let i=0;i<4-j;i++)tube(oak,1.12,.25+j*.33,-.85+i*.45+j*.23,.44,1.69,.44,Math.PI/2);break
 case 'sawmill':shed(0,-.6,3.5,1.75,1.7);box(oak,0,.6,1,3.9,.29,1);tube(concrete,0,1,1,1.45,.16,1.45,Math.PI/2);tank(1.6,-.9,3.5,.64);break
 case 'bakery':hut(-.47,0,2.7,2.5,1.76,clay);tank(1.25,-.45,2.5,.92);for(let j=-2;j<=2;j++)box(j%2?ivory:brass,-.47+j*.43,1.2,1.52,.43,.14,.86);break
 case 'steelworks':shed(-.6,.24,2.6,2.6,2.3);for(let j=0;j<3;j++)tank(1.34,j-1,4.7-j*.65,.89,clay);box(ink,.42,3,0,2.5,.39,.42);break
 case 'factory':shed(0,0,3.7,3,2);for(let j of [-1,0,1])box(glass,j,2.55,0,.77,.32,2.65,.32);break
 case 'electronicsWorks':tower(0,0,3.5,2.85,2);for(let j=-1;j<=1;j++)box(ink,j,2.56,0,.81,.32,2.41);break
 case 'pharma':tower(-.71,0,2.42,2,3);for(let j=0;j<3;j++)tank(1.24,j-1,2.32,.85);break
 case 'cementWorks':for(let i of [-1,1])for(let j of [-1,1])tank(i*.85,j*.81,k==='cementWorks'?3.9:2.2,1.52,k==='cementWorks'?concrete:glass);box(ink,0,2,0,3,.3,.3);break
 case 'treatment':for(let x of [-1,1])for(let z of [-1,1]){tube(concrete,x,.38,z,1.78,.76,1.78);tube(glass,x,.77,z,1.55,.08,1.55);box(ivory,x,.84,z,1.7,.1,.12)}break
 case 'recycling':shed(0,-.78,3.6,1.4,1.55);for(let j=-1;j<=1;j++)box([glass,brass,clay][j+1],j,.51,.91,.87,1,1.4);break
 case 'port':for(let j of [-1,1])for(let n=0;n<6;n++){tube(ink,j*1.84,.31,n*.8,.16,.43,.16);box(ivory,j*1.94,.18,n*.8,.12,.22,.45)}box(brass,0,.27,2.38,.08,.04,4.5);for(let j=-1;j<=1;j++)for(let i=0;i<2;i++)box([glass,brass,clay][j+1],-1.3+i*.89,.49,j*1.15,.8,.86,1.09);box(oak,0,.12,2.3,4,.26,5);for(let i of [0,1]){let z=i*2;for(let a of [-1,1])box(brass,1+a*.71,1.8,z,.2,3.6,.26);box(brass,1,3.6,z,2,.25,.31);box(brass,1,3.8,z+1,.31,.21,3.9);tube(ink,1,2.95,z+2.75,.067,1.65,.067);box(ink,1,2.1,z+2.75,.8,.16,.35)}break
 case 'fishery':hut(-.55,0,2.6,2,1.5,glass);for(let i=0;i<3;i++){box(oak,1,.1,i,1.1,.23,1.1);tube(brass,1,.45,i,.67,.54,.67)}break
 case 'bridge':for(let i of [-1,1]){box(ink,0,.52,i,4,.14,.12);for(let j=-2;j<=2;j++)box(ink,j,.26,i,.11,.52,.11)}break
 default:return false
 }
 return true
}
