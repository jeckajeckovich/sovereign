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

// Street elevations and working yards. All pieces share the city instance batches.
export function frontage(k,box,tube,part,index,pop){
 const slate=0x294653, lime=0xf6e7c8, teal=0x408688, tile=0xae5138, iron=0x566163, amber=0xe6ab46, timber=0x995e35
 function arcade(x,y,z,n,color){
  for(let i=0;i<n;i++){
   const a=x+(i-(n-1)/2)*.35
   box(i%2?lime:color,a,y,z,.35,.1,.7)
   box(i%2?lime:color,a,y-.09,z+.32,.35,.17,.07)
  }
  for(const i of [-1,1])box(slate,x+i*n*.17,y/2,z+.28,.06,y,.06)
 }
 function mast(x,z,h,c){
  tube(iron,x,h/2,z,.12,h,.12)
  box(c,x+.35,h-.23,z,.7,.42,.07)
 }
 function rack(x,z,n,c){
  for(let i=0;i<n;i++){
   box(timber,x,.19+i*.42,z,1.06,.11,.63)
   for(let j=-1;j<=1;j++)box(c,x+j*.32,.4+i*.42,z,.29,.32,.57)
  }
 }
 function stack(x,z,h,w,c){
  tube(c,x,h/2,z,w,h,w)
  for(let i=0;i<3;i++)tube(i===1?tile:lime,x,h-.12-i*.18,z,w+.04,.18,w+.04)
  tube(slate,x,h+.01,z,w*.82,.04,w*.82)
 }
 function truss(x,z,h,w){
  for(const i of [-1,1])box(iron,x+i*w/2,h/2,z,.13,h,.15)
  for(let i=0;i<4;i++)box(amber,x,(i+.5)*h/4,z,Math.hypot(w,h/4),.09,.11,(i%2?1:-1)*Math.atan2(h/4,w))
  box(iron,x,h,z,w+.38,.21,.4)
 }
 function garden(x,z,n){
  box(lime,x,.21,z,n*.42,.32,.45)
  for(let i=0;i<n;i++)part(3,i%2?0x56803f:0x91ad51,x+.42*(i-(n-1)/2),.49,z,.58,.59,.57)
 }
 switch(k){
 case 'housing':{
  if(pop<10000||index%3===0){garden(-1.39,-1.51,3);box(timber,1.78,.53,-.9,.15,.94,.14);box(tile,1.78,1,-.9,.35,.24,.28);break}
  const floors=Math.min(9,3+Math.floor(Math.log2(pop/10000))+index%3)
  for(let i=0;i<floors;i++){
   const y=i*1.02, w=i===floors-1?2.45:3.48
   box(index%2?lime:0xcf8761,0,y+.51,-.27,w,1.02,2.32)
   for(const side of [-1,1]){
    box(slate,0,y+.57,-.27+side*1.17,w-.29,.54,.07)
    for(let j=-2;j<=2;j++)box(lime,j*w*.16,y+.57,-.27+side*1.22,.07,.56,.07)
    box(teal,side*w*.5,y+.56,-.38,.08,.51,1.55)
   }
   const x=(i%2?1:-1)*w*.2
   box(lime,x,y+.1,1.17,1.36,.14,.64)
   box(teal,x,y+.32,1.45,1.35,.36,.07)
  }
  box(slate,0,floors*1.02,-.25,2.72,.19,2.55)
  box(lime,-.61,floors*1.02+.32,-.58,.74,.52,.8)
  arcade(-.4,1.08,1.25,4,tile);return true
 }
 case 'office':arcade(-.42,1.25,1.54,7,teal);mast(-1.41,-.74,6.9,amber);break
 case 'hotel':for(let i=1;i<=3;i++)for(const x of [-1.28,0,1.28]){box(lime,x,i*1.16,.79,1.11,.13,.48);box(teal,x,i*1.16+.21,1.02,1.07,.36,.06)}break
 case 'clinic':box(lime,1.42,.25,1.68,1.28,.34,.58);arcade(-1.1,1.14,1.61,4,tile);break
 case 'school':mast(1.64,1.35,2.7,teal);for(let i=0;i<4;i++)box(lime,.4,.2,.48+i*.23,.92,.04,.06);break
 case 'university':box(lime,0,3.14,-.36,.96,1.9,.95);part(2,teal,0,4.54,-.36,1.39,1.16,1.39);part(3,slate,0,3.61,.14,.61,.61,.07);box(lime,0,3.69,.19,.04,.21,.05);break
 case 'research':truss(-1.39,-1,4.2,.53);tube(teal,-1.4,4.38,-1,1,.19,1,.58);break
 case 'port':for(let z of [0,2]){box(teal,1.36,3.27,z,.57,.59,.68);box(lime,1.36,3.57,z,.63,.1,.77);for(let x of [.77,1.23])tube(slate,x,2.89,z+1.69,.04,1.81,.04);box(amber,1,2,z+1.69,.85,.19,.42)}break
 case 'warehouse':for(let x of [-.67,.67,1.61]){box(slate,x,.75,.91,.8,1.38,.09);for(let i=1;i<6;i++)box(iron,x,i*.23,.98,.73,.09,.07)}box(amber,.46,1.53,1.27,3.12,.13,.83);break
 case 'farm':stack(-1.4,-1.23,2.21,.9,timber);part(2,tile,-1.4,2.55,-1.23,1.15,.71,1.15);break
 case 'riceFarm':for(let i=-1;i<=1;i++)box(timber,i*1.27,.44,1.46,1.2,.13,.52);tube(iron,1.7,.7,1.3,.17,1.4,.17);break
 case 'garden':arcade(1.18,1.61,1.26,4,0x609445);rack(1.2,1.25,2,amber);break
 case 'fishery':mast(-1.76,1.31,2.96,tile);for(let i=0;i<4;i++)tube(teal,-1.23+i*.38,.39,1.37,.34,.68,.34);break
 case 'forestry':truss(-1.43,1,2.7,.65);box(amber,-.53,2.74,1,2.6,.18,.18);tube(iron,.64,1.97,1,.05,1.53,.05);break
 case 'sawmill':for(let j=-3;j<=3;j++)tube(iron,j*.51,.86,1.34,.28,.19,.28);rack(-1.46,1.53,2,0xd5a867);break
 case 'mill':for(let i=-2;i<=2;i++)box(lime,i*.73,3,1.56,.6,.15,.08);rack(1.48,1.66,2,lime);break
 case 'bakery':stack(-1.44,-.68,3.61,.56,tile);for(let j=-2;j<=2;j++)part(3,amber,j*.35,.55,1.6,.32,.28,.45);break
 case 'mine':truss(0,-.74,4,1.5);tube(tile,0,4.42,-.74,1.12,.25,1.12,Math.PI/2);break
 case 'coalMine':truss(1.51,1.45,2.31,.58);box(amber,1.46,2.4,1.45,.94,.28,.75);break
 case 'copperMine':for(let i=0;i<4;i++)box(0xb76b43,-1.4+i*.48,.53,1.57,.43,.74,.61);truss(1.65,1.3,2.5,.58);break
 case 'quarry':for(let x of [.66,1.34])tube(slate,x,.48,1.42,.56,.21,.56,Math.PI/2);box(teal,.69,1.39,1,.47,.6,.67);box(amber,.01,1.81,1,1.81,.19,.25,-.67);break
 case 'oilfield':stack(-1.31,-1.19,1.96,.94,iron);box(amber,-.61,.57,-1.23,1.4,.14,.18);break
 case 'refinery':truss(1.51,1.45,4.6,.55);stack(1.54,1.46,5,.24,iron);break
 case 'steelworks':stack(-1.58,-1.22,5.5,.63,iron);box(iron,-.57,3.93,-1.2,2.35,.42,.5);break
 case 'factory':for(let x of [-1.51,1.51])truss(x,1.69,2.18,.45);box(amber,0,2.26,1.69,3.62,.26,.31);break
 case 'cementWorks':box(iron,0,4.56,0,3.57,.22,.61);truss(0,1.67,4.63,.52);break
 case 'fertilizerWorks':for(let i=-1;i<=1;i++)rack(i*1.17,1.57,2,0xcfcfb2);break
 case 'electronicsWorks':for(let x of [-1,0,1])for(let j=-2;j<=2;j++)box(teal,x,2.76,.43*j,.67,.07,.34);break
 case 'pharma':for(let i=0;i<3;i++)tube(teal,-1.14+i*.45,3.87,0,.34,.74,.34);arcade(-.65,1.19,1.18,5,teal);break
 case 'armsWorks':truss(-1.62,1.27,2.15,.69);rack(1.32,1.49,3,iron);break
 case 'ammoWorks':for(let x of [-1.46,1.46])box(0x687e46,x,.51,1.43,.97,.93,.8);box(iron,0,.84,1.55,.19,1.6,.2);break
 case 'power':for(let i=-1;i<=1;i++){tube(iron,i*.8,1.15,1.66,.18,2.22,.18);for(let j=0;j<4;j++)tube(teal,i*.8,1.71+j*.16,1.66,.38,.09,.38)}break
 case 'solar':for(let z=-1;z<=1;z++)for(let x=-3;x<=3;x++)box(0x95bbca,x*.51,.697+x*.12,z,.036,.04,.85);break
 case 'water':for(let i=0;i<10;i++)box(lime,.36,.4+i*.36,-.91,.3,.053,.14);tube(iron,.5,1.91,-.91,.06,3.7,.06);break
 case 'treatment':for(let x of [-1,1])for(let z of [-1,1]){box(slate,x,.93,z,1.73,.11,.13);tube(amber,x,1.1,z,.43,.45,.43)}break
 case 'recycling':box(iron,0,1.82,1.16,3.72,.13,.78);for(let i of [-1,1])tube(amber,i*1.74,.89,1.2,.12,1.8,.12);break
 }
 return false
}
