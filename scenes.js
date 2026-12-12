// Example VSL parts. Coordinates are in studs, with the vertical axis on Y.
function makeScene(kind) {
  const parts = [];
  const add = (label, x, y, z, w, h, d, color, neon=false) => {
    parts.push({label, x, y:y+h/2, z, w, h, d, color, neon});
  };
  const stone='7694B8', ice='BCD9F4', night='172F53', blue='2375D6', glow='57EDFF';
  const both=[-1,1];
  const pad=(x,y,z,s,accent) => {
    add('Base',x,y,z,s-.6,.65,s-.6,night);
    add('Trim',x,y+.65,z,s,.16,s,accent,true);
    add('Deck',x,y+.81,z,s,.35,s,stone);
  };
  if(kind==='citadel'){
    add('Foundation',0,0,0,21,1,17,night);
    add('Ledge',0,1,0,22,.5,18,stone);
    add('Court',0,1.5,0,21,.25,17,'47608A');
    for(let i=0;i<6;i++) add('Stair',0,0,11.7-i*.8,5.5,.29*(i+1),.8,ice);
    for(const side of both) {
      add('Wall',side*5,1.75,5.5,6,4.5,1.6,stone);
      add('WallCap',side*5,6.25,5.5,6,.4,2,ice);
      add('Side',side*8,1.75,0,1.5,4,11,stone);
      add('Parapet',side*8,5.75,0,1.9,.42,11,ice);
      for(let j=-2;j<=2;j++) add('Battlement',side*8,6.17,j*1.65,1.7,.8,.95,ice);
      add('ArchPost',side*2,1.75,5.55,.65,4,2,ice);
      add('Portal',side*1.58,1.75,5.7,.17,3.8,1.7,glow,true);
      for(let j=0;j<3;j++) add('Merlon',side*(2.6+j*1.4),6.65,5.5,.8,.85,1.7,ice);
      for(let i=0;i<3;i++){
        add('BridgePost',side*3.08,0,8+i*1.9,.54,2.4-i*.46,.54,night);
        add('Lantern',side*3.08,2.4-i*.46,8+i*1.9,.52,.7,.52,'FFD47C',true);
      }
    }
    add('Arch',0,5.55,5.5,4,1.1,2,ice);
    add('Portal',0,5.31,5.7,3.2,.24,1.7,glow,true);
    add('Gate',0,1.75,5.22,3,3.56,.35,'2351C2');
    add('Keystone',0,6.65,5.5,1.2,1.35,2.2,ice);
    add('Gem',0,6.9,6.65,.5,.6,.12,glow,true);
    add('Hall',0,1.75,-1.5,12,4,7,night);
    add('Terrace',0,5.75,-1.5,12.5,.46,7.5,ice);
    function tower(x,z,base,rise,size,roof) {
      const top=base+rise;
      add('Tower',x,base,z,size,rise,size,stone);
      add('Plinth',x,base,z,size+.45,.8,size+.45,night);
      add('Band',x,base+.8,z,size+.3,.3,size+.3,ice);
      add('Cornice',x,top,z,size+.55,.55,size+.55,night);
      add('Light',x,top+.55,z,size+.35,.2,size+.35,glow,true);
      add('Crown',x,top+.75,z,size+.75,.5,size+.75,ice);
      for(const sign of both){
        for(const off of [-.21,.21]) {
          add('Window',x+off*size,top-2.55,z+sign*(size/2+.04),.44,1.75,.08,glow,true);
          add('Window',x+sign*(size/2+.04),top-2.55,z+off*size,.08,1.75,.44,glow,true);
        }
      }
      if(roof) {
        for(let j=0;j<6;j++) {
          const width=(size+.6)*(6-j)/6;
          add('Roof',x,top+1.25+j*.75,z,width,.75,width,j===0?night:blue);
        }
        add('Pole',x,top+5.75,z,.12,1.9,.12,ice);
        add('Banner',x+.78,top+6.66,z,1.5,.94,.14,'FF905C');
      } else {
        for(const a of both) for(const b of both) add('Crenel',x+a*size*.39,top+1.25,z+b*size*.39,.99,.98,.99,ice);
      }
    }
    for (const side of both) {
      tower(side*8,-5.5,1.75,8,3.5,true);
      tower(side*8,5.5,1.75,5.8,3.9,false);
    }
    tower(0,-2,6.21,6.25,5.9,true);
  } else if(kind==='city'){
    add('District',0,0,0,24,1,24,night);
    add('Avenue',0,1,0,24,.05,2.6,'09182F');
    add('Avenue',0,1,0,2.6,.05,24,'09182F');
    for(let i=-5;i<=5;i++){
      add('Lane',i*2,1.06,0,.8,.05,.09,ice);
      if(i) add('Lane',0,1.06,i*2,.09,.05,.8,ice);
    }
    const heights=[7,13,9,6,10,18,14,9,6,11,8,4,4,6,4,3];
    heights.forEach((height,i)=>{
      const x=[-9,-3.85,3.85,9][i%4], z=[-9,-3.85,3.85,9][i>>2];
      const accent=[glow,'B586FF','5BA3FF','FF86BC','FFB374'][i%5];
      add('Plot',x,1,z,4.9,.5,4.9,'405C85');
      add('Tower',x,1.5,z,3.7,height,3.7,i%2?'304C85':'203566');
      for(let n=1;n<height;n+=1.35){
        add('Window',x,1.5+n,z+1.88,2.9,.3,.06,accent,true);
        add('Window',x+1.88,1.5+n,z,.06,.3,2.9,accent,true);
      }
      add('Cornice',x,1.5+height,z,3.8,.24,3.8,accent,true);
      add('Roof',x,1.74+height,z,3.6,.3,3.6,stone);
      add('Vent',x-.75,2.04+height,z,1,1,1.5,night);
      if(height>9) {
        add('Antenna',x,2.04+height,z,.16,2.5,.16,ice);
        add('Beacon',x,4.54+height,z,.27,.32,.27,'FF697A',true);
      }
    });
  } else {
    const path=[[-9,9],[-5,9],[-1,9],[3,9],[8,9],[9,4],[9,0],[9,-4],[8,-9],[3,-9],[-2,-9],[-7,-9],[-9,-5],[-9,0],[-5,1],[-1,1],[3,0]];
    path.forEach(([x,z],j)=>{
      const y=j*.85;
      const accent=['6BE9FF','89FFCF','FFB46E','BE99FF'][Math.floor(j/5)];
      pad(x,y,z,j===16?5:3,accent);
      if(j%4===0){
        for(const side of both){
          add('Post',x+side*1.32,y+1.16,z,.32,3.4,.46,night);
          add('Stripe',x+side*1.32,y+1.16,z+.24,.19,3.2,.07,accent,true);
        }
        add('Checkpoint',x,y+4.56,z,3.1,.35,.56,accent,true);
      }else{
        add('Token',x,y+1.87,z,.58,.9,.24,'FFD369',true);
      }
    });
  }
  // Build low layers first. Each entry lowers to a single part creation.
  return parts.sort((a,b)=>(a.y-a.h/2)-(b.y-b.h/2)).map((item,i)=>{
    item.name=item.label+'_'+String(i+1).padStart(3,'0');
    return item;
  });
}
function partVSL(p) {
  const xyz=(...numbers)=>numbers.map(n=>+n.toFixed(3)).join(', ');
  return ['mk.prt(): '+p.name, '    clr: '+p.color, '    mat: '+(p.neon?'Neon':'SmoothPlastic'),
    '    cords: '+xyz(p.x,p.y,p.z),'    size: '+xyz(p.w,p.h,p.d),'    anchored: true'].join('\n');
}
