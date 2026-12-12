// An explanatory cutaway. Coordinates are on the package plane, not a die floorplan.
const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
const rect = (x,y,w,h,fill,more='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
const line = (d,stroke,width=1,extra='') => `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="none" ${extra}/>`;
const group = (y,html) => `<g transform="translate(0 ${y})">${html}</g>`;
const plane = (y,html) => group(y,`<g transform="matrix(.89 .445 -.89 .445 320 25)">${html}</g>`);
const grad = (id,colors) => `<linearGradient id="${id}" x2="1" y2="1">${colors.map((v,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${v}"/>`).join('')}</linearGradient>`;
function slab(x,y,w,h,z,depth,face,edge,lit='#9ab9dc'){
  const a=x+w,b=y+h,k=depth/.89;
  return plane(z,line(`M${x} ${b}h${w}v-${h}`,edge,1)+
    `<path d="M${x} ${b}h${w}l${k} ${k}h-${w}z" fill="${edge}"/><path d="M${a} ${b}v-${h}l${k} ${k}v${h}z" fill="#162a43"/>`+
    rect(x,y,w,h,face,`stroke="${lit}" stroke-width="1.25"`));
}
function substrate(){
  const traces = repeat(4,k=>`<g transform="rotate(${k*90} 143 143)">${repeat(26,i=>{
    const x=8+i*10.8, j=14+(i%7)*6;
    return line(`M${x} 12 V-${j} l${x>143?24:-24} -24 v-118`,i%6===0?'#437b94':'#203950',i%4===0?1.8:.85)
      +`<circle cx="${x}" cy="-${j}" r="1.7" fill="#518aa3"/>`;
  })}</g>`);
  const pins = repeat(4,k=>`<g transform="rotate(${k*90} 143 143)">${repeat(43,i=>rect(9+i*6.32,4,3.4,5,'url(#cl-gold)'))}</g>`);
  return plane(49,traces)+plane(58,rect(0,0,286,286,'#020817','filter="url(#cl-shadow)"'))+
    slab(0,0,286,286,37,10,'url(#cl-board)','#1e3a50')+plane(37,pins)+
    slab(12,12,262,262,32,5,'url(#cl-alloy)','#537085','#d0e5f7')+
    slab(16,16,254,254,31,2,'#102339','#101822','#071627')+
    plane(30,repeat(4,k=>`<g transform="rotate(${k*90} 143 143)">${repeat(22,i=>rect(20+i*11,19,7,3.5,i%4?'#4c6983':'#d8bc89'))}
      ${line('M25 63V26H63M31 54V32H53M36 46V37H44','#739baa',.9)}</g>`));
}
function memory(active){
  return repeat(2,k=>repeat(4,i=>{
    const x=k?226:27,y=41+i*52;
    return slab(x,y,33,46,23,8,'#182e44','#32405a')+
      repeat(3,j=>slab(x,y,33,46,18-j*5,4,j===2?'url(#cl-hbm)':'#32697e','#204458',active?'#86eadd':'#6996ab'))+
      plane(8,rect(x+3,y+3,27,40,'url(#cl-cells)')+
        rect(x+5,y+6,4,4,'#b4fff0')+line(`M${x+4} ${y+35}h25`,'#69c9ca',1.2));
  }));
}
function engine(chip,active){
  let top='';
  if(chip==='gpu'){
    // Parallel tiles run independent groups of threads.
    top=repeat(4,j=>repeat(4,i=>{
      const x=78+i*33,y=51+j*47;
      return rect(x,y,31,44,'url(#cl-tile)','stroke="#6096be" stroke-width=".72"')+
        repeat(2,k=>rect(x+2+k*15,y+3,12,37,'url(#cl-lanes)'))+
        rect(x+14,y+2,2,39,'#183959')+
        rect(x+2,y+40,27,2,active&&(i+j)%3===0?'#ffdc96':'#91c4f8');
    }));
  }else if(chip==='tpu'){
    // Wavefront across a conceptual multiply-accumulate array.
    top=rect(78,48,130,16,'url(#cl-cells)')+rect(78,222,130,16,'url(#cl-cells)')+
      repeat(12,j=>repeat(10,i=>{
        const bright=(i+j)%8;
        return rect(79+i*13,66+j*13,11,11,bright<2&&active?'#ffe6ac':bright<4?'#88c2f7':'#386ca1','stroke="#a8d4f9" stroke-width=".6"')+
          rect(82+i*13,69+j*13,5,5,'#1a4871');
      }));
  }else{
    top=repeat(3,i=>repeat(4,j=>{
      const x=79+i*44,y=52+j*46;
      return rect(x,y,40,40,'url(#cl-tile)','stroke="#8ab5d4" stroke-width="1"')+
        rect(x+2,y+2,23,36,'url(#cl-lanes)')+
        repeat(7,k=>rect(x+28,y+3+5*k,9,3,active?'#ffcf8c':'#7eb5cf'));
    }));
  }
  return slab(68,37,150,212,13,17,'url(#cl-alloy)','#435879')+
    slab(72,41,142,204,7,6,'#12263b','#172e56',active?'#ccedff':'#6096be')+
    plane(7,top+line('M76 46h134M76 240h134','#82abc7',1));
}
function traffic(write,phase){
  // A bright pulse indicates the transfer discussed in this step only.
  const d=repeat(2,k=>repeat(4,i=>{
    const a=k?226:60,b=k?208:78,y=64+52*i;
    return repeat(5,n=>line(`M${a} ${y+n*3-6} H${b}`,'#e6b260',.9))+
      line(`M${write?b:a} ${y}H${write?a:b}`,'#fff7cb',3.6,'class="cl-pulse" pathLength="100"');
  }));
  const sweep=phase==='read'?'':repeat(4,i=>{
    const x=93+33*i;
    return line(phase==='back'?`M${x} 234V51`:`M${x} 51V234`,'#fff8ca',2.6,'class="cl-sweep" pathLength="100"');
  });
  return plane(6,d+sweep);
}
function label(x,y,end,tx,ty,word,color){
  return `<g><path d="M${x} ${y}H${end}L${tx} ${ty}" stroke="${color}" stroke-width="1.35" fill="none"/>
    <circle cx="${tx}" cy="${ty}" r="4" stroke="#082338" fill="${color}" stroke-width="1.5"/>
    <text x="${x}" y="${y-10}" font-size="19" font-weight="600" text-anchor="${x>320?'end':'start'}" fill="#f4f8ff">${word}</text></g>`;
}
export function chipArt(t,chip,phase){
  const unit={gpu:'Tensor Core',tpu:'MXU',ascend:'Cube + Vector'}[chip];
  const transfer=phase==='write'||phase==='cache';
  const caption=transfer?t('Write back to memory','写回高带宽内存'):t('Read from memory','读取高带宽内存');
  return `<svg class="cl-art" viewBox="0 0 640 355" role="img" aria-label="${unit} · ${caption}" xmlns="http://www.w3.org/2000/svg">
    <defs>${grad('cl-alloy',['#627e9c','#e5eef9','#657f9b','#9fbfde','#506588'])}
      ${grad('cl-board',['#33536a','#142d47','#32607a'])}
      ${grad('cl-tile',['#4477ad','#183761','#265392'])}
      ${grad('cl-gold',['#ffe2aa','#a77437'])}
      ${grad('cl-hbm',phase==='read'||transfer?['#8effe2','#2fa4ae','#326c88']:['#5aa8b1','#23415a'])}
      <filter id="cl-shadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>
      <pattern id="cl-cells" width="5" height="6" patternUnits="userSpaceOnUse"><path d="M0 0h5v6H0z" fill="none" stroke="#082c44" stroke-width="1"/><path d="M1 2h3" stroke="#8df6e3" stroke-width=".8"/></pattern>
      <pattern id="cl-lanes" width="6" height="9" patternUnits="userSpaceOnUse"><path d="M0 2h5M0 4h5M0 6h5" stroke="#78b7fe" stroke-width="1.45"/></pattern>
    </defs>
    ${substrate()}${memory(phase==='read'||transfer)}${engine(chip,phase!=='read')}${traffic(transfer,phase)}
    ${label(30,54,145,222,118,t('HBM','高带宽内存'),'#6ee2d1')}
    ${label(610,54,469,368,122,unit,'#a1cbff')}
    ${label(610,299,516,411,179,t('Data path','数据通路'),'#f1ca8a')}
  </svg>`;
}
