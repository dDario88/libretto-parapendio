/* Libretto di volo · teoria: grafiche animate e interattive.
   Caricato solo quando si apre Studio → Teoria. */
/* ---------- grafiche interattive della teoria ---------- */
window.WG=(()=>{
const NS='http://www.w3.org/2000/svg';
const f1=n=>(Math.round(n*10)/10).toLocaleString('it-IT');
const f0=n=>Math.round(n).toLocaleString('it-IT');
const C={navy:'var(--sc-navy)',red:'var(--sc-red)',sky:'var(--sc-sky)',ink:'var(--ink)',muted:'var(--muted)',line:'var(--line)',amber:'var(--amber)',ok:'var(--ok)',paper:'var(--paper)',olive:'var(--olive)'};
let uid=0;
function arrow(x1,y1,x2,y2,col,w=3,label,lx,ly){
  const a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);if(L<2)return '';
  const h=Math.min(12,L*.45),bx=x2-Math.cos(a)*h,by=y2-Math.sin(a)*h;
  const p1=[bx+Math.sin(a)*h*.5,by-Math.cos(a)*h*.5],p2=[bx-Math.sin(a)*h*.5,by+Math.cos(a)*h*.5];
  return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2.toFixed(1)} ${y2.toFixed(1)}L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}Z" fill="${col}"/>`+(label?`<text x="${(lx??x2+6).toFixed(1)}" y="${(ly??y2).toFixed(1)}" class="wl" fill="${col}">${label}</text>`:'');
}
function glider(x,y,s=1,rot=0,col='var(--sc-red)'){
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-26 -30Q0 -48 26 -30Q0 -38 -26 -30Z" fill="${col}"/><g stroke="var(--ink)" stroke-width=".8" opacity=".7"><line x1="-24" y1="-30" x2="-2" y2="0"/><line x1="-8" y1="-35" x2="-1" y2="0"/><line x1="8" y1="-35" x2="1" y2="0"/><line x1="24" y1="-30" x2="2" y2="0"/></g><path d="M-5 0h10l2 8h-14z" fill="var(--sc-navy)"/><circle cx="0" cy="-3" r="3.4" fill="var(--sc-navy)"/></g>`;
}
function frame(el,inner,ctrls,read){
  el.innerHTML=`<div class="wg"><svg viewBox="0 0 360 220" class="wg-svg" role="img"></svg>${read?`<div class="wg-read" aria-live="polite"></div>`:''}<div class="wg-ctl">${ctrls||''}</div></div>`;
  return {svg:el.querySelector('svg'),read:el.querySelector('.wg-read'),q:s=>el.querySelector(s),qa:s=>el.querySelectorAll(s)};
}
const rng=(id,l,min,max,step,val)=>`<label class="wg-r"><span>${l} <output id="${id}-o"></output></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const seg=(id,opts,on)=>`<div class="seg wg-seg" role="group" id="${id}">${opts.map(([k,l])=>`<button type="button" data-v="${k}" aria-pressed="${k===on}">${l}</button>`).join('')}</div>`;
function wireSeg(w,id,cb){const g=w.q('#'+id);g.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v)}}
const readRow=items=>items.map(([k,v,c])=>`<div><span>${k}</span><strong${c?` style="color:${c}"`:''}>${v}</strong></div>`).join('');
const loop=(el,fn)=>{let last=performance.now();const t=now=>{if(!el.isConnected)return;const dt=Math.min(.05,(now-last)/1000);last=now;fn(dt,now/1000);requestAnimationFrame(t)};requestAnimationFrame(t)};
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

const W={};

/* 1 · scalari e vettoriali */
W.scalari=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['t','Temperatura'],['v','Vento']],'t')+`<div id="${id}-vc" hidden>${rng(id+'d','Direzione',0,345,15,300)}${rng(id+'s','Intensità',0,40,1,15)}</div>`,true);
  let mode='t';const DIRS=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO'];
  const draw=()=>{
    if(mode==='t'){w.svg.innerHTML=`<rect x="160" y="30" width="40" height="150" rx="20" fill="var(--paper)" stroke="var(--line)" stroke-width="3"/><rect x="172" y="70" width="16" height="100" rx="8" fill="var(--sc-red)"/><circle cx="180" cy="178" r="24" fill="var(--sc-red)"/>${[40,70,100,130].map(y=>`<line x1="200" y1="${y}" x2="212" y2="${y}" stroke="var(--muted)" stroke-width="2"/>`).join('')}<text x="250" y="110" class="wbig">18 °C</text><text x="250" y="136" class="wl" fill="var(--muted)">un numero basta</text>`;
      w.read.innerHTML=readRow([['Grandezza','scalare'],['Serve','solo il numero']]);return}
    const d=+w.q('#'+id+'d').value,s=+w.q('#'+id+'s').value;w.q('#'+id+'d-o').textContent='da '+DIRS[Math.round(d/22.5)%16];w.q('#'+id+'s-o').textContent=s+' km/h';
    const to=(d+180)*Math.PI/180,len=20+s*2.6,cx=180,cy=112;const dx=Math.sin(to)*len,dy=-Math.cos(to)*len;
    const sockA=(d+180)%360,fill=Math.min(1,s/25);
    w.svg.innerHTML=`<circle cx="${cx}" cy="${cy}" r="88" fill="none" stroke="var(--line)" stroke-dasharray="3 5"/>${['N','E','S','O'].map((t,i)=>{const a=i*Math.PI/2;return `<text x="${cx+Math.sin(a)*100}" y="${cy-Math.cos(a)*100+5}" text-anchor="middle" class="wl" fill="var(--muted)">${t}</text>`}).join('')}
      ${arrow(cx-dx,cy-dy,cx+dx,cy+dy,'var(--sc-navy)',5)}
      <g transform="translate(300 170)"><line x1="0" y1="0" x2="0" y2="-60" stroke="var(--muted)" stroke-width="3"/><g transform="translate(0 -58) rotate(${sockA-90})"><g transform="scale(1 ${0.35+0.65*fill}) rotate(${(1-fill)*60})">${['var(--sc-red)','#fff','var(--sc-red)','#fff'].map((c,i)=>`<rect x="${i*10}" y="${-7+i}" width="10" height="${14-2*i}" fill="${c}" stroke="var(--line)" stroke-width=".5"/>`).join('')}</g></g></g>`;
    w.read.innerHTML=readRow([['Grandezza','vettoriale'],['Intensità',s+' km/h'],['Direzione e verso','da '+DIRS[Math.round(d/22.5)%16]]]);
  };
  wireSeg(w,id+'m',v=>{mode=v;w.q('#'+id+'-vc').hidden=v!=='v';draw()});w.q('#'+id+'d').oninput=draw;w.q('#'+id+'s').oninput=draw;draw();
};

/* 2 · massa e peso */
W.massapeso=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'p',[['t','Terra'],['l','Luna']],'t')+rng(id+'m','Pilota con vela e imbrago',60,130,1,90),true);
  let g=9.81;
  const draw=()=>{const m=+w.q('#'+id+'m').value;w.q('#'+id+'m-o').textContent=m+' kg';const P=m*g,len=P/1300*130;
    w.svg.innerHTML=`<rect x="0" y="182" width="360" height="38" fill="${g>5?'#7da86a':'#bfc3c9'}"/>${g<5?'<circle cx="60" cy="200" r="7" fill="#a3a8af"/><circle cx="300" cy="196" r="5" fill="#a3a8af"/>':''}
      <rect x="120" y="168" width="80" height="14" rx="4" fill="var(--sc-navy)"/><rect x="138" y="160" width="44" height="8" rx="3" fill="var(--muted)"/>
      ${glider(160,150,1.25,0)}
      ${arrow(160,152,160,152+Math.max(8,len*0.55),'var(--sc-red)',4)}
      <text x="230" y="60" class="wl" fill="var(--muted)">MASSA</text><text x="230" y="84" class="wbig">${m} kg</text>
      <text x="230" y="120" class="wl" fill="var(--sc-red)">PESO</text><text x="230" y="144" class="wbig" fill="var(--sc-red)">${f0(P)} N</text>
      <text x="230" y="164" class="wl" fill="var(--muted)">≈ ${f0(P/9.81)} «chili» terrestri</text>`;
    w.read.innerHTML=readRow([['Gravità',f1(g)+' m/s²'],['Massa',m+' kg'],['Peso',f0(P)+' N','var(--sc-red)']]);
  };
  wireSeg(w,id+'p',v=>{g=v==='t'?9.81:1.62;draw()});w.q('#'+id+'m').oninput=draw;draw();
};

/* 3 · inerzia */
W.inerzia=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'s',[['asfalto','Asfalto'],['marmo','Marmo'],['aria','Cuscino d’aria']],'asfalto')+seg(id+'m',[['1','Disco leggero'],['10','Disco pesante']],'1')+`<button class="btn primary small" type="button" id="${id}-go">Spingi</button>`,true);
  const MU={asfalto:2.4,marmo:.7,aria:.05},COL={asfalto:'#6b7280',marmo:'#d9dde3',aria:'#cfe6f7'};
  let surf='asfalto',m=1,x=30,v=0,push=0,maxX=30;
  const draw=()=>{const r=m>5?22:15;
    w.svg.innerHTML=`<rect x="0" y="150" width="360" height="70" fill="${COL[surf]}"/>${surf==='aria'?Array.from({length:30},(_,i)=>`<circle cx="${6+i*12}" cy="156" r="1.6" fill="#fff"/>`).join(''):''}
      <line x1="${maxX}" y1="140" x2="${maxX}" y2="152" stroke="var(--sc-red)" stroke-width="2"/>
      <rect x="${x-r*1.4}" y="${150-r}" width="${r*2.8}" height="${r}" rx="${r*.4}" fill="${m>5?'var(--sc-navy)':'var(--olive)'}"/><text x="${x}" y="${150-r*.5+4}" text-anchor="middle" class="wl" fill="#fff">${m} kg</text>
      ${push>0?arrow(x-60,150-r*0.5,x-r*1.4-4,150-r*0.5,'var(--sc-red)',4,'spinta',x-60,130):''}
      ${v>0.05&&push<=0?arrow(x+r*1.5,110,x+r*1.5+Math.min(60,v*0.35),110,'var(--sc-navy)',3,'velocità',x+r*1.5,96):''}
      <text x="12" y="30" class="wl" fill="var(--muted)">STESSA SPINTA, PER MEZZO SECONDO</text><text x="348" y="205" text-anchor="end" class="wl" fill="${surf==='asfalto'?'#fff':'var(--sc-navy)'}">${{asfalto:'ASFALTO: TANTO ATTRITO',marmo:'MARMO: POCO ATTRITO',aria:'CUSCINO D’ARIA: QUASI NIENTE'}[surf]}</text>`;
    w.read.innerHTML=readRow([['Massa',m+' kg'],['Velocità',f1(v/40)+' m/s'],['Strada fatta',f1((x-30)/40)+' m']]);
  };
  loop(el,dt=>{if(push>0){v+=180/m*dt*6;push-=dt}else if(v>0){v=Math.max(0,v-MU[surf]*60*dt)}
    x+=v*dt;if(x>335){x=335;v=0}maxX=Math.max(maxX,x);draw()});
  const reset=()=>{x=30;v=0;push=0;maxX=30;draw()};
  wireSeg(w,id+'s',s=>{surf=s;reset()});wireSeg(w,id+'m',s=>{m=+s;reset()});
  w.q('#'+id+'-go').onclick=()=>{reset();push=.5};draw();
};

/* 4 · Archimede */
W.archimede=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'s',[['sacca','Nella sacca'],['volo','Gonfia, in volo']],'sacca'),true);
  let st='sacca',k=0;
  const draw=()=>{const bar=(x,v,max,col,lab,val)=>`<rect x="${x}" y="${190-v/max*130}" width="44" height="${v/max*130}" rx="6" fill="${col}"/><text x="${x+22}" y="205" text-anchor="middle" class="wl" fill="var(--muted)">${lab}</text><text x="${x+22}" y="${182-v/max*130}" text-anchor="middle" class="wl" fill="${col}">${val}</text>`;
    const mass=7+12*k;
    const wing=`<g transform="translate(110 130) scale(1.25)"><path d="M${-70*k-24} ${-10-40*k}Q0 ${-60-40*k} ${70*k+24} ${-10-40*k}Q0 ${-30-40*k} ${-70*k-24} ${-10-40*k}Z" fill="var(--sc-red)" opacity="${.35+.65*k}"/>${k<.5?`<rect x="-28" y="-6" width="56" height="44" rx="10" fill="var(--sc-navy)" opacity="${1-k*2}"/><text x="0" y="22" text-anchor="middle" class="wl" fill="#fff" opacity="${1-k*2}">SACCA</text>`:''}${k>.5?Array.from({length:10},(_,i)=>`<circle cx="${-60+i*13}" cy="${-62+Math.sin(i)*4}" r="2.3" fill="var(--sc-sky)"/>`).join(''):''}</g>`;
    w.svg.innerHTML=wing+bar(220,7,20,'var(--sc-red)','peso','7 kg')+bar(285,mass,20,'var(--sc-navy)','da muovere',f0(mass)+' kg');
    w.read.innerHTML=readRow([['Peso in volo','7 kg','var(--sc-red)'],['Aria nei cassoni',k>.9?'≈ 10 m³ · 12 kg':'—'],['Massa da muovere',f0(mass)+' kg','var(--sc-navy)']]);
  };
  loop(el,dt=>{const t=st==='volo'?1:0;if(Math.abs(k-t)>.001){k+=(t-k)*Math.min(1,dt*(reduce()?20:3));draw()}});
  wireSeg(w,id+'s',v=>st=v);draw();
};

/* 5 · vettore trascinabile */
W.vettore=el=>{const w=frame(el,'','<p class="hint" style="margin:0">Trascina la punta della freccia.</p>',true);
  const O=[90,150];let P=[210,70];
  const draw=()=>{let g='';for(let x=10;x<360;x+=20)g+=`<line x1="${x}" y1="0" x2="${x}" y2="220" stroke="var(--line)" stroke-width=".6"/>`;for(let y=10;y<220;y+=20)g+=`<line x1="0" y1="${y}" x2="360" y2="${y}" stroke="var(--line)" stroke-width=".6"/>`;
    const dx=P[0]-O[0],dy=P[1]-O[1],L=Math.hypot(dx,dy),ang=(Math.atan2(-dy,dx)*180/Math.PI+360)%360;
    const ext=[O[0]-dx*2,O[1]-dy*2,O[0]+dx*3,O[1]+dy*3];
    w.svg.innerHTML=g+`<line x1="${ext[0]}" y1="${ext[1]}" x2="${ext[2]}" y2="${ext[3]}" stroke="var(--sc-sky)" stroke-width="2" stroke-dasharray="6 5"/>`+arrow(O[0],O[1],P[0],P[1],'var(--sc-red)',5)+`<circle cx="${O[0]}" cy="${O[1]}" r="6" fill="var(--sc-navy)"/><circle cx="${P[0]}" cy="${P[1]}" r="16" fill="var(--sc-red)" opacity=".18" class="wdrag"/><text x="${O[0]-8}" y="${O[1]+22}" class="wl" fill="var(--sc-navy)">punto di applicazione</text>`;
    const dir=Math.abs(dy)<6?'orizzontale':Math.abs(dx)<6?'verticale':'inclinata di '+f0(ang%180>90?180-ang%180:ang%180)+'°';
    const verso=(Math.abs(dx)>=Math.abs(dy))?(dx>0?'verso destra':'verso sinistra'):(dy<0?'verso l’alto':'verso il basso');
    w.read.innerHTML=readRow([['Direzione',dir],['Verso',verso],['Intensità',f0(L/20*10)+' kg','var(--sc-red)']]);
  };
  let drag=false;const pt=e=>{const r=w.svg.getBoundingClientRect();return [(e.clientX-r.left)/r.width*360,(e.clientY-r.top)/r.height*220]};
  w.svg.addEventListener('pointerdown',e=>{const p=pt(e);if(Math.hypot(p[0]-P[0],p[1]-P[1])<40){drag=true;w.svg.setPointerCapture(e.pointerId)}});
  w.svg.addEventListener('pointermove',e=>{if(!drag)return;const p=pt(e);P=[Math.max(8,Math.min(352,Math.round(p[0]/10)*10)),Math.max(8,Math.min(212,Math.round(p[1]/10)*10))];draw()});
  w.svg.addEventListener('pointerup',()=>drag=false);w.svg.style.touchAction='none';draw();
};

/* 6 · somma */
W.somma=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['fune','Tiro alla fune'],['canoa','La canoa']],'fune')+`<div id="${id}-a">${rng(id+'l','Squadra sinistra',0,300,10,200)}${rng(id+'r','Squadra destra',0,300,10,150)}</div><div id="${id}-b" hidden>${rng(id+'g','Angolo delle corde',0,80,5,40)}${rng(id+'f','Forza su ogni corda',20,100,5,60)}</div>`,true);
  let mode='fune';
  const draw=()=>{
    if(mode==='fune'){const l=+w.q('#'+id+'l').value,r=+w.q('#'+id+'r').value;w.q('#'+id+'l-o').textContent=l+' kg';w.q('#'+id+'r-o').textContent=r+' kg';const R=r-l,sc=.45;
      w.svg.innerHTML=`<line x1="20" y1="90" x2="340" y2="90" stroke="#a8875a" stroke-width="4"/><rect x="176" y="80" width="8" height="20" fill="var(--sc-red)"/>${arrow(180,60,180-l*sc,60,'var(--sc-navy)',4,l+' kg',180-l*sc,48)}${arrow(180,60,180+r*sc,60,'var(--sc-navy)',4,r+' kg',180+r*sc-30,48)}${Math.abs(R)>0?arrow(180,150,180+R*sc,150,'var(--sc-red)',6,'risultante '+Math.abs(R)+' kg',R>0?180:180+R*sc,176):`<text x="180" y="156" text-anchor="middle" class="wl" fill="var(--ok)">equilibrio: risultante zero</text>`}`;
      w.read.innerHTML=readRow([['Risultante',Math.abs(R)+' kg','var(--sc-red)'],['Verso',R>0?'destra':R<0?'sinistra':'—']]);return}
    const a=+w.q('#'+id+'g').value*Math.PI/180,F=+w.q('#'+id+'f').value;w.q('#'+id+'g-o').textContent=f0(a*180/Math.PI)+'°';w.q('#'+id+'f-o').textContent=F+' kg';
    const sc=1.2,O=[70,110],v1=[Math.cos(a)*F*sc,-Math.sin(a)*F*sc],v2=[Math.cos(a)*F*sc,Math.sin(a)*F*sc],R=[v1[0]+v2[0],0];
    w.svg.innerHTML=`<rect x="0" y="0" width="360" height="22" fill="#7da86a"/><rect x="0" y="198" width="360" height="22" fill="#7da86a"/><rect x="0" y="22" width="360" height="176" fill="#cfe6f7"/>
      <path d="M${O[0]-26} ${O[1]}q8 -9 26 -9h18q8 0 12 9q-4 9 -12 9h-18q-18 0 -26 -9z" fill="var(--sc-red)"/>
      <path d="M${O[0]+v1[0]} ${O[1]+v1[1]}L${O[0]+R[0]} ${O[1]}L${O[0]+v2[0]} ${O[1]+v2[1]}" fill="none" stroke="var(--muted)" stroke-dasharray="5 4"/>
      ${arrow(O[0],O[1],O[0]+v1[0],O[1]+v1[1],'var(--sc-navy)',3.5)}${arrow(O[0],O[1],O[0]+v2[0],O[1]+v2[1],'var(--sc-navy)',3.5)}${arrow(O[0],O[1],O[0]+R[0],O[1],'var(--sc-red)',6,'risultante')}`;
    w.read.innerHTML=readRow([['Due corde',F+' + '+F+' kg'],['Risultante',f0(2*F*Math.cos(a))+' kg','var(--sc-red)'],['Persa di lato',f0(2*F-2*F*Math.cos(a))+' kg']]);
  };
  wireSeg(w,id+'m',v=>{mode=v;w.q('#'+id+'-a').hidden=v!=='fune';w.q('#'+id+'-b').hidden=v==='fune';draw()});
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

/* 7 · scomposizione del peso in planata */
W.scomponi=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'a','Pendenza della traiettoria',3,40,1,15)+rng(id+'m','Pilota con attrezzatura',60,130,5,90),true);
  const draw=()=>{const deg=+w.q('#'+id+'a').value,m=+w.q('#'+id+'m').value,a=deg*Math.PI/180;w.q('#'+id+'a-o').textContent=deg+'°';w.q('#'+id+'m-o').textContent=m+' kg';
    const O=[170,80],L=m*1.1,par=m*Math.sin(a),per=m*Math.cos(a);
    const t=[Math.cos(a),Math.sin(a)],nrm=[Math.sin(a),-Math.cos(a)];
    const P=[O[0],O[1]+L],A=[O[0]+t[0]*par*1.1*Math.sin(a)/Math.sin(a),O[1]+t[1]*par*1.1],B=[O[0]-nrm[0]*per*1.1,O[1]-nrm[1]*per*1.1];
    w.svg.innerHTML=`<line x1="${O[0]-t[0]*200}" y1="${O[1]-t[1]*200}" x2="${O[0]+t[0]*220}" y2="${O[1]+t[1]*220}" stroke="var(--sc-sky)" stroke-width="2" stroke-dasharray="7 6"/><text x="20" y="${O[1]-t[1]*150-8}" class="wl" fill="var(--sc-sky)">traiettoria</text>
      <path d="M${A[0]} ${A[1]}L${P[0]} ${P[1]}L${B[0]} ${B[1]}" fill="none" stroke="var(--muted)" stroke-dasharray="4 4"/>
      ${glider(O[0],O[1],1,deg)}
      ${arrow(O[0],O[1],P[0],P[1],'var(--sc-navy)',4,'peso '+m+' kg',P[0]+8,P[1])}
      ${arrow(O[0],O[1],A[0],A[1],'var(--sc-red)',5,'fa avanzare',A[0]+6,A[1]-8)}
      ${arrow(O[0],O[1],B[0],B[1],'var(--olive)',4,'grava sulla vela',B[0]-110,B[1]+16)}`;
    w.read.innerHTML=readRow([['Lungo la traiettoria',f1(par)+' kg','var(--sc-red)'],['Contro la vela',f1(per)+' kg','var(--olive)']]);
  };
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

/* 8 · equilibrio */
W.equilibrio=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'b',[['0','Mani alte'],['1','Freni a metà'],['2','Molto frenato']],'0'),true);
  const VT=[38,30,24];let v=38,tgt=38;
  const draw=()=>{const d=tgt-v,imb=Math.max(-1,Math.min(1,d/8)),R=110+(-imb)*30;
    w.svg.innerHTML=`${glider(130,120,1.4,0)}${arrow(130,126,130,126+110*.6,'var(--sc-navy)',4,'peso',140,190)}${arrow(130,62,130,62-Math.max(10,R*.45),'var(--sc-red)',4,'forza dell’aria',140,62-R*.45+10)}
      <g transform="translate(270 110)"><circle r="56" fill="var(--paper)" stroke="var(--line)" stroke-width="3"/>${[20,30,40].map(s=>{const a=(-120+(s-15)/30*240)*Math.PI/180;return `<text x="${Math.sin(a)*42}" y="${-Math.cos(a)*42+4}" text-anchor="middle" class="wl" fill="var(--muted)">${s}</text>`}).join('')}<line x1="0" y1="0" x2="${Math.sin((-120+(v-15)/30*240)*Math.PI/180)*46}" y2="${-Math.cos((-120+(v-15)/30*240)*Math.PI/180)*46}" stroke="var(--sc-red)" stroke-width="4" stroke-linecap="round"/><circle r="5" fill="var(--sc-navy)"/><text y="34" text-anchor="middle" class="wl" fill="var(--muted)">km/h</text></g>`;
    const eq=Math.abs(d)<.4;
    w.read.innerHTML=readRow([['Velocità',f0(v)+' km/h'],['Forze',eq?'in equilibrio':d<0?'la vela rallenta':'la vela accelera',eq?'var(--ok)':'var(--sc-red)']]);
  };
  loop(el,dt=>{const nv=v+(tgt-v)*Math.min(1,dt*(reduce()?20:1.1));if(Math.abs(nv-v)>.001){v=nv;draw()}});
  wireSeg(w,id+'b',b=>{tgt=VT[+b];draw()});draw();
};

/* 9 · velocità all'aria e al suolo */
W.velocita=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'w','Vento',-20,20,1,-10)+`<p class="hint" style="margin:0">A sinistra vento contro, a destra vento a favore.</p>`,true);
  const VA=30;let off=0,cl=0;
  loop(el,(dt,t)=>{const wv=+w.q('#'+id+'w').value,gs=VA+wv;off=(off+gs*dt*4)%60;cl=(cl+wv*dt*4)%360;
    w.q('#'+id+'w-o').textContent=wv===0?'calmo':Math.abs(wv)+' km/h '+(wv<0?'contro':'a favore');
    let g='';for(let x=-60;x<420;x+=60)g+=`<path d="M${x-off} 200l10 -16l10 16z" fill="#4f7a66"/><rect x="${x-off+30}" y="196" width="10" height="6" fill="#e9dcc6"/>`;
    let c='';for(let x=-90;x<450;x+=120)c+=`<g transform="translate(${((x+cl)%540+540)%540-90} 40)"><ellipse rx="22" ry="9" fill="#fff"/><ellipse cx="14" cy="-5" rx="14" ry="9" fill="#fff"/></g>`;
    w.svg.innerHTML=`<rect width="360" height="190" fill="#cfe6f7"/>${c}<rect y="190" width="360" height="30" fill="#7da86a"/>${g}${glider(180,110,1.3,0)}
      ${arrow(140,150,140+VA*2.2,150,'var(--sc-navy)',4,'all’aria 30',140,170)}${wv?arrow(wv<0?300:60,60,(wv<0?300:60)+wv*3,60,'var(--sc-sky)',4,'vento',wv<0?250:60,50):''}`;
    w.read.innerHTML=readRow([['Velocità all’aria','30 km/h'],['Vento',(wv>0?'+':wv<0?'−':'')+Math.abs(wv)+' km/h'],['Velocità al suolo',(VA+wv)+' km/h','var(--sc-red)']]);
  });
};

/* 10 · accelerazione */
W.accelerazione=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'a','Accelerazione',.5,3,.25,1.5)+`<button class="btn primary small" type="button" id="${id}-go">Parti</button>`,true);
  let t=0,run=false;const VD=25/3.6;
  const draw=()=>{const a=+w.q('#'+id+'a').value;w.q('#'+id+'a-o').textContent=f1(a)+' m/s²';const v=Math.min(a*t,12);
    const X=s=>40+s*28,Y=v=>180-v*12;let pts='';for(let s=0;s<=Math.min(t,10);s+=.1)pts+=`${X(s).toFixed(1)},${Y(Math.min(a*s,12)).toFixed(1)} `;
    w.svg.innerHTML=`<line x1="40" y1="180" x2="330" y2="180" stroke="var(--muted)"/><line x1="40" y1="180" x2="40" y2="30" stroke="var(--muted)"/>${[0,2,4,6,8,10].map(s=>`<text x="${X(s)}" y="196" text-anchor="middle" class="wl" fill="var(--muted)">${s}s</text>`).join('')}
      <line x1="40" y1="${Y(VD)}" x2="330" y2="${Y(VD)}" stroke="var(--ok)" stroke-dasharray="6 5"/><text x="330" y="${Y(VD)-6}" text-anchor="end" class="wl" fill="var(--ok)">velocità di decollo ≈ 25 km/h</text>
      <polyline points="${pts}" fill="none" stroke="var(--sc-red)" stroke-width="3.5"/>${t>0?`<circle cx="${X(Math.min(t,10))}" cy="${Y(v)}" r="6" fill="var(--sc-red)"/>`:''}<text x="8" y="24" class="wl" fill="var(--muted)">velocità (m/s)</text>`;
    w.read.innerHTML=readRow([['Tempo',f1(t)+' s'],['Velocità',f1(v)+' m/s · '+f0(v*3.6)+' km/h','var(--sc-red)'],['Decollo dopo',f1(VD/a)+' s']]);
  };
  loop(el,dt=>{if(run){t+=dt*(reduce()?4:1.6);if(t>=10){t=10;run=false}draw()}});
  w.q('#'+id+'-go').onclick=()=>{t=0;run=true};w.q('#'+id+'a').oninput=()=>{t=0;run=false;draw()};draw();
};

/* 11 · pressione e gradiente termico */
W.pressione=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['neve','Pressione'],['quota','Gradiente termico']],'neve')+`<div id="${id}-a">${seg(id+'p',[['scarponi','Scarponi'],['ciaspole','Ciaspole']],'scarponi')}</div><div id="${id}-b" hidden>${rng(id+'h','Quota',0,3000,100,1000)}</div>`,true);
  let mode='neve',piede='scarponi';
  const draw=()=>{
    if(mode==='neve'){const A=piede==='scarponi'?0.06:0.4,P=90*9.81/A,sink=Math.min(70,P/14000*60);
      w.svg.innerHTML=`<rect y="120" width="360" height="100" fill="#f4f8fb"/><rect y="120" width="360" height="100" fill="none" stroke="var(--line)"/>
        <g transform="translate(180 ${70+sink})"><circle cy="-40" r="12" fill="var(--sc-navy)"/><rect x="-14" y="-28" width="28" height="44" rx="8" fill="var(--sc-red)"/>${piede==='scarponi'?'<rect x="-16" y="16" width="12" height="34" fill="var(--sc-navy)"/><rect x="4" y="16" width="12" height="34" fill="var(--sc-navy)"/>':'<rect x="-16" y="16" width="12" height="34" fill="var(--sc-navy)"/><rect x="4" y="16" width="12" height="34" fill="var(--sc-navy)"/><ellipse cx="-30" cy="52" rx="34" ry="6" fill="var(--olive)"/><ellipse cx="30" cy="52" rx="34" ry="6" fill="var(--olive)"/>'}</g>
        ${arrow(300,40,300,110,'var(--sc-navy)',4,'90 kg',306,80)}<rect y="120" width="360" height="100" fill="#f4f8fb" opacity=".82"/><line x1="0" y1="120" x2="360" y2="120" stroke="var(--line)" stroke-width="2"/><text x="12" y="140" class="wl" fill="var(--muted)">NEVE FRESCA · sprofondi ${f0(sink*0.8)} cm</text>`;
      w.read.innerHTML=readRow([['Forza','90 kg'],['Superficie',f1(A*10000/100)+' dm²'],['Pressione',f0(P/1000)+' kPa','var(--sc-red)']]);return}
    const h=+w.q('#'+id+'h').value,T=20-0.65*h/100;w.q('#'+id+'h-o').textContent=f0(h)+' m';const y=190-h/3000*160;
    w.svg.innerHTML=`<defs><linearGradient id="${id}gr" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f2b04a"/><stop offset="1" stop-color="#8fc3ea"/></linearGradient></defs><rect x="20" y="30" width="200" height="160" fill="url(#${id}gr)" opacity=".5"/><path d="M20 190l70-120 40 50 40-90 50 160z" fill="#5f7f6f"/>
      ${[0,1000,2000,3000].map(q=>`<text x="226" y="${190-q/3000*160+4}" class="wl" fill="var(--muted)">${q} m</text>`).join('')}${glider(120,y,.9,0)}
      <g transform="translate(300 40)"><rect x="-10" y="0" width="20" height="130" rx="10" fill="var(--paper)" stroke="var(--line)" stroke-width="2"/><rect x="-5" y="${130-Math.max(4,(T+5)/30*120)}" width="10" height="${Math.max(4,(T+5)/30*120)}" fill="var(--sc-red)"/><circle cy="138" r="14" fill="var(--sc-red)"/></g><text x="300" y="214" text-anchor="middle" class="wl" fill="var(--sc-red)">${f1(T)} °C</text>`;
    w.read.innerHTML=readRow([['Al suolo','20 °C'],['A '+f0(h)+' m',f1(T)+' °C','var(--sc-red)'],['Gradiente medio','−0,65 °C / 100 m']]);
  };
  wireSeg(w,id+'m',v=>{mode=v;w.q('#'+id+'-a').hidden=v!=='neve';w.q('#'+id+'-b').hidden=v==='neve';draw()});
  wireSeg(w,id+'p',v=>{piede=v;draw()});w.q('#'+id+'h').oninput=draw;draw();
};
window.WGH={arrow,glider,frame,rng,seg,wireSeg,readRow,loop,reduce,f0,f1};
return W;
})();


window.ANIM={
  brezze:[['Di lato',`<svg class="an an-brezze" viewBox="0 0 360 280" role="img" aria-label="Vista di lato: di giorno l'aria risale i pendii verso le cime, di notte scende verso il fondovalle"> <defs> <linearGradient id="abz-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#ffd166"/></linearGradient> <marker id="abz-arw" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff8a3d"/></marker> <marker id="abz-arc" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#9fd3ff"/></marker> </defs> <rect class="abz-sky" width="360" height="230"/><rect y="230" width="360" height="50" fill="#0a2330"/> <g class="abz-stars" fill="#fff"><circle cx="40" cy="30" r="1.2"/><circle cx="96" cy="18" r="1"/><circle cx="150" cy="40" r="1.3"/><circle cx="210" cy="22" r="1"/><circle cx="268" cy="36" r="1.2"/><circle cx="318" cy="16" r="1"/><circle cx="182" cy="12" r="0.9"/></g> <g class="abz-sunarm"><circle class="abz-sun" cx="180" cy="40" r="15" fill="url(#abz-sun)"/></g> <g class="abz-moon"><circle cx="292" cy="38" r="10" fill="#e8eef8"/><circle cx="297" cy="34" r="9" class="abz-moonbite"/></g> <path d="M0 230V70l40 -18 32 14 38 46 40 54 30 40H0z" fill="#5f7f6f"/> <path d="M360 230V64l-44 -16 -30 18 -40 50 -38 52 -28 38H360z" fill="#557565"/> <path class="abz-litL" d="M0 70l40 -18 32 14 38 46 40 54 30 40H0z" fill="#f2b04a"/> <path class="abz-litR" d="M360 64l-44 -16 -30 18 -40 50 -38 52 -28 38H360z" fill="#f2b04a"/> <path d="M0 206h360v24H0z" fill="#4c7a45"/> <ellipse cx="180" cy="212" rx="44" ry="7" fill="#5b93bf"/> <g fill="#e9dcc6"><rect x="112" y="200" width="9" height="7"/><rect x="236" y="199" width="10" height="8"/></g> <path class="abz-cold" d="M112 206 Q180 176 248 206Z" fill="#9fd3ff"/> <g class="abz-day" fill="none" stroke-width="3.4" stroke-linecap="round"> <path class="abz-flow" d="M150 196 C120 160 90 120 52 76" stroke="#ff8a3d" marker-end="url(#abz-arw)"/> <path class="abz-flow d2" d="M128 200 C104 168 80 132 30 92" stroke="#ff8a3d" marker-end="url(#abz-arw)"/> <path class="abz-flow" d="M212 196 C240 160 268 118 308 74" stroke="#ff8a3d" marker-end="url(#abz-arw)"/> <path class="abz-flow d2" d="M234 200 C258 168 282 132 334 90" stroke="#ff8a3d" marker-end="url(#abz-arw)"/> <g transform="translate(84 92)"><g class="abz-bob"><path d="M-12 -1Q0 -10 12 -1Q0 -6 -12 -1Z" fill="#b43128"/><path d="M-10 -1L0 9 10 -1" stroke="#1b2232" stroke-width=".8" fill="none"/><circle cx="0" cy="10" r="2" fill="#1b2232" stroke="none"/></g></g> </g> <g class="abz-night" fill="none" stroke-width="3.4" stroke-linecap="round"> <path class="abz-flow" d="M48 80 C86 124 116 162 146 194" stroke="#9fd3ff" marker-end="url(#abz-arc)"/> <path class="abz-flow d2" d="M26 98 C76 136 100 170 124 198" stroke="#9fd3ff" marker-end="url(#abz-arc)"/> <path class="abz-flow" d="M312 78 C272 122 242 160 214 194" stroke="#9fd3ff" marker-end="url(#abz-arc)"/> <path class="abz-flow d2" d="M336 94 C286 134 262 168 238 198" stroke="#9fd3ff" marker-end="url(#abz-arc)"/> </g> <g font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="700"> <g class="abz-capday"><text x="14" y="249" font-size="11" letter-spacing="1.4" fill="#ffd166">GIORNO · LUNGO I PENDII</text><text x="14" y="269" font-size="14" fill="#fff">il sole scalda i pendii: l'aria sale</text></g> <g class="abz-capnight"><text x="14" y="249" font-size="11" letter-spacing="1.4" fill="#9fd3ff">NOTTE · LUNGO I PENDII</text><text x="14" y="269" font-size="14" fill="#fff">i pendii si raffreddano: l'aria scende</text></g> </g> </svg>`],['Dall\'alto',`<svg class="an an-brezze" viewBox="0 0 360 280" role="img" aria-label="Vista dall'alto: di giorno l'aria risale la valle e i versanti verso le montagne, di notte scende i versanti ed esce dalla valle verso la pianura"> <defs> <marker id="abt-arw" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff8a3d"/></marker> <marker id="abt-arc" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#9fd3ff"/></marker> </defs> <rect width="360" height="230" fill="#5f7f6f"/> <path class="abz-litL" d="M0 0H170C182 50 160 80 172 110C186 150 158 190 170 196H0Z" fill="#f2b04a"/> <path class="abz-litR" d="M360 0H190C200 50 182 80 194 110C210 150 188 190 192 196H360Z" fill="#f2b04a"/> <g fill="none" stroke="#3f5a4d" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"> <path d="M58 6 L70 40 L52 78 L66 118 L50 160 L62 194"/> <path d="M302 6 L290 44 L310 82 L294 122 L312 160 L298 194"/> </g> <g fill="#e8eef0" stroke="#3f5a4d" stroke-width="1.5" stroke-linejoin="round"> <path d="M64 30l7 12h-14z"/><path d="M56 112l7 12h-14z"/><path d="M296 38l7 12h-14z"/><path d="M300 116l7 12h-14z"/> </g> <path d="M180 230 C170 190 196 150 182 110 C172 80 190 50 180 4" fill="none" stroke="#7da86a" stroke-width="44" stroke-linecap="round"/> <path d="M180 230 C170 190 196 150 182 110 C172 80 190 50 180 4" fill="none" stroke="#5b93bf" stroke-width="3"/> <rect x="0" y="198" width="360" height="32" fill="#86b06f"/> <g fill="#e9dcc6"><rect x="150" y="160" width="7" height="6"/><rect x="196" y="92" width="7" height="6"/><rect x="120" y="208" width="8" height="7"/><rect x="230" y="212" width="8" height="7"/></g> <rect class="abz-dark" width="360" height="230" fill="#0d1d33"/> <g font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="700" font-size="12" letter-spacing="1" fill="#fff"> <text x="352" y="224" text-anchor="end">PIANURA</text> <text x="352" y="16" text-anchor="end">TESTATA DELLA VALLE</text> <text x="8" y="16">CRESTA</text> </g> <g class="abz-day" fill="none" stroke-linecap="round"> <path class="abz-flow" d="M180 226 C170 190 196 150 182 110 C172 80 190 50 180 26" stroke="#ff8a3d" stroke-width="4.5" marker-end="url(#abt-arw)"/> <g stroke="#ff8a3d" stroke-width="3"> <path class="abz-flow d2" d="M158 66 L84 58" marker-end="url(#abt-arw)"/><path class="abz-flow d2" d="M160 138 L80 132" marker-end="url(#abt-arw)"/> <path class="abz-flow d2" d="M202 72 L278 64" marker-end="url(#abt-arw)"/><path class="abz-flow d2" d="M204 146 L282 140" marker-end="url(#abt-arw)"/> </g> <circle cx="22" cy="40" r="9" fill="#ffd166" stroke="none"/> </g> <g class="abz-night" fill="none" stroke-linecap="round"> <path class="abz-flow" d="M180 26 C190 50 172 80 182 110 C196 150 170 190 180 226" stroke="#9fd3ff" stroke-width="4.5" marker-end="url(#abt-arc)"/> <g stroke="#9fd3ff" stroke-width="3"> <path class="abz-flow d2" d="M84 58 L158 66" marker-end="url(#abt-arc)"/><path class="abz-flow d2" d="M80 132 L160 138" marker-end="url(#abt-arc)"/> <path class="abz-flow d2" d="M278 64 L202 72" marker-end="url(#abt-arc)"/><path class="abz-flow d2" d="M282 140 L204 146" marker-end="url(#abt-arc)"/> </g> <path d="M26 31a9 9 0 1 0 6 15a7 7 0 1 1-6-15z" fill="#e8eef8" stroke="none"/> </g> <rect y="230" width="360" height="50" fill="#0a2330"/> <g font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="700"> <g class="abz-capday"><text x="14" y="249" font-size="11" letter-spacing="1.4" fill="#ffd166">GIORNO · BREZZA DI VALLE</text><text x="14" y="269" font-size="14" fill="#fff">l'aria risale la valle e i versanti verso le cime</text></g> <g class="abz-capnight"><text x="14" y="249" font-size="11" letter-spacing="1.4" fill="#9fd3ff">NOTTE · BREZZA DI MONTE</text><text x="14" y="269" font-size="14" fill="#fff">l'aria scende i versanti ed esce verso la pianura</text></g> </g> </svg>`]]
};

/* ---------- capitoli 2 e 3 ---------- */
(()=>{
const {arrow,glider,frame,rng,seg,wireSeg,readRow,loop,reduce,f0,f1}=WGH;const W=WG;let uid=1000;
const D=Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
/* profilo alare: punti lungo la corda, ruotati di ang (gradi, positivo = naso su) */
function foilPts(x0,y0,c,ang,t=.14,m=.05,type){const up=[],lo=[];const r=-ang*D,cs=Math.cos(r),sn=Math.sin(r);
  for(let i=0;i<=40;i++){const x=(1-Math.cos(Math.PI*i/40))/2;let yt=5*t*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1015*x**4);
    let yc=m*(x<.4?(2*.4*x-x*x)/.16:((1-.8)+2*.4*x-x*x)/.36);let u=yc+yt,l=yc-yt;
    if(type==='cc'){l=yc+yt*.15-.02*Math.sin(Math.PI*x)}else if(type==='pc'){l=Math.min(0,yc-yt)*0}else if(type==='sim'){u=yt;l=-yt}
    up.push([x,u]);lo.push([x,l])}
  const tr=([x,y])=>[x0+(x*c)*cs-(-y*c)*sn,y0+(x*c)*sn+(-y*c)*cs];return {up:up.map(tr),lo:lo.map(tr),tr}}
function foil(x0,y0,c,ang,fill='var(--sc-red)',o={}){const p=foilPts(x0,y0,c,ang,o.t,o.m,o.type);
  return `<path d="M${p.up.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}L${p.lo.slice().reverse().map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}Z" fill="${fill}" ${o.stroke?`stroke="${o.stroke}" stroke-width="1.5"`:''}/>`}
const chips=(id,items,on)=>`<div class="wg-chips" id="${id}">${items.map(([k,l])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${k===on}">${l}</button>`).join('')}</div>`;
function wireChips(w,id,cb){const g=w.q('#'+id);g.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v)}}
const RED='var(--sc-red)',NAVY='var(--sc-navy)',SKY='var(--sc-sky)',MUTED='var(--muted)',LINE='var(--line)',INK='var(--ink)',OK='var(--ok)';
const note=t=>`<p class="wg-note">${t}</p>`;
/* arco della vela vista di fronte */
function arcWing(cx,cy,R,span,cells,hl,o={}){let g='';const a0=-span/2,da=span/cells;
  for(let i=0;i<cells;i++){const a1=(a0+i*da)*D,a2=(a0+(i+1)*da)*D;const t=o.thick||14;
    const p=[[cx+Math.sin(a1)*R,cy-Math.cos(a1)*R],[cx+Math.sin(a2)*R,cy-Math.cos(a2)*R],[cx+Math.sin(a2)*(R-t),cy-Math.cos(a2)*(R-t)],[cx+Math.sin(a1)*(R-t),cy-Math.cos(a1)*(R-t)]];
    const col=typeof hl==='function'?hl(i):(o.fill||'#e8b4b0');g+=`<path d="M${p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}Z" fill="${col}" stroke="${o.cellLine||'#b9564e'}" stroke-width="${o.sw||.8}"/>`}
  return g}
const pilotFront=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-10" r="5" fill="${NAVY}"/><path d="M-8 -4h16l3 16h-22z" fill="${NAVY}"/><path d="M-9 12l-3 14M9 12l3 14" stroke="${NAVY}" stroke-width="4" stroke-linecap="round"/></g>`;

/* ===== capitolo 2 ===== */
W.vela=el=>{const id='w'+(++uid);
  const parts=[['estradosso','Estradosso'],['intradosso','Intradosso'],['attacco','Bordo d’attacco'],['uscita','Bordo d’uscita'],['centine','Centine'],['cassoni','Cassoni'],['fori','Fori intercassoni'],['campanatura','Campanatura'],['stab','Stabilizzatori']];
  const TXT={estradosso:'il telo superiore, il dorso della vela',intradosso:'il telo inferiore, dove si attaccano i cordini',attacco:'la parte davanti, con le bocche da cui entra l’aria',uscita:'la parte dietro, cucita e chiusa',centine:'le pareti che danno la forma del profilo',cassoni:'lo spazio tra due centine, pieno d’aria',fori:'i fori nelle centine: l’aria passa da un cassone all’altro',campanatura:'la forma ad arco vista di fronte',stab:'le bande alle estremità che aiutano a tenere la direzione'};
  const w=frame(el,'',chips(id+'c',parts,'cassoni'),true);let on='cassoni';
  const draw=()=>{const h=k=>on===k;
    const front=arcWing(110,170,120,110,13,i=>h('cassoni')&&i===6?RED:h('stab')&&(i===0||i===12)?RED:'#e8b4b0',{thick:22,cellLine:h('centine')?RED:'#b9564e',sw:h('centine')?2.4:.8});
    const camp=h('campanatura')?`<path d="M${110+Math.sin(-55*D)*134} ${170-Math.cos(-55*D)*134}A134 134 0 0 1 ${110+Math.sin(55*D)*134} ${170-Math.cos(55*D)*134}" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="6 5"/>`:'';
    const p=foilPts(240,120,110,0,.16,.04);const pp=a=>a.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L');
    let prof=`<path d="M${pp(p.up)}L${pp(p.lo.slice().reverse())}Z" fill="${h('centine')?'#f3c7c2':'#f6dcd9'}" stroke="#b9564e" stroke-width="1.5"/>`;
    prof+=`<path d="M${pp(p.up)}" fill="none" stroke="${h('estradosso')?RED:'#b9564e'}" stroke-width="${h('estradosso')?5:1.5}"/><path d="M${pp(p.lo)}" fill="none" stroke="${h('intradosso')?RED:'#b9564e'}" stroke-width="${h('intradosso')?5:1.5}"/>`;
    prof+=[.3,.5,.68].map(x=>{const [a,b]=p.tr([x,.025]);return `<circle cx="${a}" cy="${b}" r="5.5" fill="${h('fori')?RED:'#fff'}" stroke="#b9564e"/>`}).join('');
    if(h('attacco'))prof+=`<circle cx="${p.up[0][0]+3}" cy="${p.up[0][1]+2}" r="11" fill="none" stroke="${RED}" stroke-width="3"/>`;
    if(h('uscita'))prof+=`<circle cx="${p.up[40][0]}" cy="${p.up[40][1]}" r="9" fill="none" stroke="${RED}" stroke-width="3"/>`;
    w.svg.innerHTML=`<text x="110" y="208" text-anchor="middle" class="wl" fill="${MUTED}">VISTA DI FRONTE</text><text x="295" y="208" text-anchor="middle" class="wl" fill="${MUTED}">UNA CENTINA</text>${front}${camp}${prof}`;
    w.read.innerHTML=`<p class="wg-def"><strong>${parts.find(x=>x[0]===on)[1]}:</strong> ${TXT[on]}.</p>`};
  wireChips(w,id+'c',v=>{on=v;draw()});draw();
};

W.cavi=el=>{const id='w'+(++uid);
  const w=frame(el,'',chips(id+'c',[['A','Fila A'],['B','Fila B'],['C','Fila C'],['D','Fila D'],['F','Freni']],'A')+rng(id+'f','Freno tirato',0,100,5,0),true);let on='A';
  const draw=()=>{const br=+w.q('#'+id+'f').value;w.q('#'+id+'f-o').textContent=br+'%';
    const c=200,x0=80,y0=60,p=foilPts(x0,y0,c,0,.13,.05);const pp=a=>a.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L');
    const tail=br/100*28;const lo=p.lo.map(([x,y],i)=>{const k=i/40;return [x,y+(k>.7?tail*((k-.7)/.3)**2:0)]}),up=p.up.map(([x,y],i)=>{const k=i/40;return [x,y+(k>.7?tail*((k-.7)/.3)**2:0)]});
    const P=[180,205];const rows={A:[.04,.08],B:[.28,.32],C:[.55,.6],D:[.8,.86],F:[.93,.98,1]};const load={A:38,B:32,C:18,D:12,F:0};
    let g=`<path d="M${pp(up)}L${pp(lo.slice().reverse())}Z" fill="#f6dcd9" stroke="#b9564e" stroke-width="1.5"/>`;
    for(const k of 'ABCDF'){const col=k===on?RED:k==='F'?'#e0a24a':MUTED;for(const x of rows[k]){const i=Math.round(x*40);g+=`<line x1="${lo[i][0]}" y1="${lo[i][1]}" x2="${P[0]+(k==='F'?14:0)}" y2="${P[1]}" stroke="${col}" stroke-width="${k===on?2.6:1}"/>`}}
    g+=`<circle cx="${P[0]}" cy="${P[1]}" r="5" fill="${NAVY}"/>`;
    w.svg.innerHTML=g;
    w.read.innerHTML=readRow(on==='F'?[['Freni','bordo d’uscita'],['Tirati',br+'%'],['Effetto',br?'vela più lenta':'—']]:[['Fila '+on,'≈ '+load[on]+'% del peso'],['Anteriori (A+B)','≈ 70%'],['Posteriori (C+D)','≈ 30%']]);
  };
  wireChips(w,id+'c',v=>{on=v;draw()});w.q('#'+id+'f').oninput=draw;draw();
};

W.bretelle=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'a','Acceleratore',0,100,5,0)+chips(id+'c',[['A','A'],['A2','A esterna (orecchie)'],['B','B'],['C','C'],['D','D con freno']],'A'),true);let on='A';
  const draw=()=>{const acc=+w.q('#'+id+'a').value/100;w.q('#'+id+'a-o').textContent=f0(acc*100)+'%';
    const xs={A:40,A2:62,B:84,C:106,D:128},short={A:30,A2:30,B:20,C:8,D:0};let g='';
    for(const k in xs){const top=40+short[k]*acc,col=k===on?RED:NAVY;g+=`<rect x="${xs[k]-6}" y="${top}" width="12" height="${150-top}" rx="3" fill="${col}" opacity="${k===on?1:.8}"/><circle cx="${xs[k]}" cy="${top}" r="5" fill="#fff" stroke="${col}" stroke-width="2"/><text x="${xs[k]}" y="${top-10}" text-anchor="middle" class="wl" fill="${col}">${k==='A2'?'A’':k}</text>`}
    g+=`<rect x="122" y="120" width="22" height="14" rx="4" fill="#e0a24a"/><text x="150" y="132" class="wl" fill="${MUTED}">maniglia del freno</text>`;
    g+=`<circle cx="40" cy="170" r="5" fill="none" stroke="${MUTED}" stroke-width="2"/><circle cx="84" cy="168" r="5" fill="none" stroke="${MUTED}" stroke-width="2"/><path d="M40 175 L60 ${200-acc*8} L120 ${200-acc*8}" stroke="#e0a24a" stroke-width="2.5" fill="none"/><rect x="110" y="${196-acc*8}" width="40" height="8" rx="2" fill="#e0a24a"/><text x="155" y="${204-acc*8}" class="wl" fill="${MUTED}">pedana</text>`;
    g+=`<line x1="20" y1="150" x2="150" y2="150" stroke="${INK}" stroke-width="2"/><text x="20" y="166" class="wl" fill="${MUTED}">all’imbrago</text>`;
    g+=`<g transform="translate(270 110)">${foil(-55,0,110,6-acc*5,RED)}<text x="0" y="60" text-anchor="middle" class="wl" fill="${MUTED}">assetto della vela</text></g>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Bretelle anteriori','accorciate di '+f0(acc*15)+' cm'],['Incidenza',acc?'più piccola':'normale'],['Velocità','≈ '+f0(38+acc*12)+' km/h',RED]]);
  };
  wireChips(w,id+'c',v=>{on=v;draw()});w.q('#'+id+'a').oninput=draw;draw();
};

W.imbrago=el=>{const id='w'+(++uid);
  const parts=[['cosciali','Cosciali'],['pettorale','Pettorale'],['spallacci','Spallacci'],['dorsale','Protezione dorsale'],['emergenza','Emergenza'],['cinghia','Cinghia di sicurezza']];
  const w=frame(el,'',chips(id+'c',parts,'cosciali')+`<label class="wg-check"><input type="checkbox" id="${id}-x"> Cosciali aperti</label>`,true);let on='cosciali';
  const draw=()=>{const open=w.q('#'+id+'-x').checked,h=k=>on===k?RED:NAVY;
    w.svg.innerHTML=`<path d="M90 70 L210 60 L250 130 L120 150 Z" fill="${on==='dorsale'?'#f3c7c2':'#dfe6ee'}" stroke="${on==='dorsale'?RED:LINE}" stroke-width="3"/>
      <rect x="110" y="132" width="140" height="14" rx="5" fill="${MUTED}"/>
      <circle cx="140" cy="44" r="16" fill="${NAVY}"/><path d="M128 60 L170 60 L185 130 L130 130 Z" fill="#9db6cb"/>
      <path d="M170 120 L250 112 L300 150" stroke="#9db6cb" stroke-width="20" stroke-linecap="round" fill="none"/>
      <path d="M128 62 L150 128 M168 62 L150 128" stroke="${h('spallacci')}" stroke-width="6" fill="none"/>
      <line x1="125" y1="96" x2="175" y2="96" stroke="${h('pettorale')}" stroke-width="7"/>
      ${open?'':`<path d="M150 128 C180 140 220 128 235 118" stroke="${h('cosciali')}" stroke-width="7" fill="none"/>`}
      ${open?`<text x="200" y="185" class="wl" fill="${RED}">COSCIALI APERTI: NON DECOLLARE</text>`:''}
      <line x1="150" y1="96" x2="150" y2="128" stroke="${h('cinghia')}" stroke-width="5"/>
      <rect x="60" y="150" width="70" height="30" rx="8" fill="${on==='emergenza'?RED:'#c8d3de'}"/><rect x="84" y="140" width="22" height="12" rx="3" fill="#e0a24a"/><text x="95" y="198" text-anchor="middle" class="wl" fill="${MUTED}">emergenza</text>`;
    const T={cosciali:'tengono le gambe nell’imbrago: si chiudono sempre per primi',pettorale:'unisce le due metà davanti al petto e regola la distanza tra le bretelle',spallacci:'tengono la schiena aderente allo schienale',dorsale:'attutisce un urto in caso di impatto',emergenza:'il contenitore del paracadute d’emergenza, con la maniglia ben visibile',cinghia:'collega pettorale e cosciali: se dimentichi i cosciali, non scivoli fuori'};
    w.read.innerHTML=`<p class="wg-def"><strong>${parts.find(x=>x[0]===on)[1]}:</strong> ${T[on]}.</p>`};
  wireChips(w,id+'c',v=>{on=v;draw()});w.q('#'+id+'-x').onchange=draw;draw();
};

/* ===== capitolo 3 ===== */
W.galleria=(el,mode='oggetti')=>{const id='w'+(++uid);
  const opts=mode==='lastre'?[['perp','Lastra di taglio'],['par','Lastra parallela'],['incl','Lastra inclinata'],['curva','Lastra curva'],['prof','Profilo']]:mode==='oggetti'?[['par','Mano piatta'],['perp','Mano di taglio'],['incl','Mano inclinata'],['prof','Profilo alare']]:null;
  const w=frame(el,'',(opts?seg(id+'o',opts,opts[2][0]):'')+(mode==='stallo'||mode==='lastre'?rng(id+'a','Angolo d’incidenza',0,24,1,mode==='stallo'?8:10):''),true);
  let obj=opts?opts[2][0]:'prof';const xc=170,yc=110;const parts=Array.from({length:70},()=>({x:Math.random()*360,l:Math.floor(Math.random()*9)}));
  const model=()=>{let a=mode==='stallo'||mode==='lastre'?+w.q('#'+id+'a').value:12;if(obj==='par')a=0;if(obj==='perp')a=90;
    let L,Dr,sep=false;if(obj==='perp'){L=0;Dr=1.2;sep=true}else if(obj==='par'){L=0;Dr=.02}
    else{const k={incl:.055,curva:.075,prof:.09}[obj];const crit={incl:10,curva:12,prof:15}[obj];
      if(a<=crit){L=.1*(obj!=='incl')+k*a;Dr=.02+.0012*a*a*(obj==='incl'?1.6:1)}else{L=(.1*(obj!=='incl')+k*crit)*Math.max(.45,1-(a-crit)*.07);Dr=.02+.0012*crit*crit+.05*(a-crit);sep=true}}
    return {a,L,Dr,sep}};
  const lineY=(x,y0,m)=>{const dy=y0-yc,side=dy<0?-1:1,h=m.a===90?38:Math.max(6,Math.sin(m.a*D)*60+8);
    let y=y0+side*h*.9*Math.exp(-((((x-xc)/60)**2)))*Math.exp(-Math.abs(dy)/70);
    y+=(x>xc-40?1:0)*m.L*55*(1-Math.exp(-Math.max(0,x-xc+40)/90))*Math.exp(-Math.abs(dy)/140);
    return y};
  const draw=(t)=>{const m=model();if(w.q('#'+id+'a-o'))w.q('#'+id+'a-o').textContent=m.a+'°';
    let g=`<rect width="360" height="220" fill="#eaf3fa"/>`;const ys=[20,42,64,86,134,156,178,200,110];
    for(const y0 of ys){if(y0===110&&obj!=='par')continue;let d='';for(let x=0;x<=360;x+=8){let y=lineY(x,y0,m);if(m.sep&&x>xc&&Math.abs(y0-yc)<70&&y0<yc+10)y+=Math.sin(x/9+t*6+y0)*(x-xc)/40*3;d+=(x?'L':'M')+x+' '+y.toFixed(1)}g+=`<path d="${d}" fill="none" stroke="${SKY}" stroke-width="1.6"/>`}
    for(const p of parts){if(!reduce())p.x+=2.4;if(p.x>360)p.x=0;const y0=ys[p.l];if(y0===110&&obj!=='par')continue;g+=`<circle cx="${p.x}" cy="${lineY(p.x,y0,m)}" r="2" fill="${NAVY}" opacity=".55"/>`}
    if(m.sep)for(let i=0;i<6;i++){const x=xc+35+i*22,y=yc-8+Math.sin(t*3+i)*10;g+=`<path d="M${x} ${y} a8 8 0 1 1 -8 -8" fill="none" stroke="${RED}" stroke-width="1.5" opacity=".7"/>`}
    if(obj==='prof'||obj==='curva')g+=foil(xc-60,yc,120,m.a,obj==='curva'?'none':RED,obj==='curva'?{t:.012,m:.08,stroke:RED}:{});
    else{const a=m.a*D;g+=`<line x1="${xc-60*Math.cos(a)}" y1="${yc+60*Math.sin(a)}" x2="${xc+60*Math.cos(a)}" y2="${yc-60*Math.sin(a)}" stroke="${RED}" stroke-width="6" stroke-linecap="round"/>`}
    const sc=70,Lx=0,Ly=-m.L*sc,Dx=m.Dr*sc*1.1;
    if(m.L>.01)g+=arrow(xc,yc,xc,yc+Ly,OK,3,'portanza',xc+6,yc+Ly+10);
    if(Dx>2)g+=arrow(xc,yc,xc+Dx,yc,'#e0a24a',3,'resistenza',xc+Dx-40,yc+18);
    if(m.L>.01&&Dx>2)g+=arrow(xc,yc,xc+Dx,yc+Ly,NAVY,3.5,'risultante',xc+Dx+4,yc+Ly);
    g+=`<text x="10" y="16" class="wl" fill="${MUTED}">VENTO RELATIVO →</text>`;
    if(m.sep&&mode==='stallo')g+=`<rect x="232" y="186" width="120" height="26" rx="6" fill="${RED}"/><text x="292" y="203" text-anchor="middle" class="wl" fill="#fff">STALLO: FILETTI STACCATI</text>`;
    w.svg.innerHTML=g;
    w.read.innerHTML=readRow([['Portanza',m.L<.01?'nulla':m.L<.5?'piccola':m.L<1?'buona':'grande',OK],['Resistenza',m.Dr<.05?'minima':m.Dr<.3?'piccola':'grande','#c2410c'],['Filetti',m.sep?'staccati, vortici':'aderenti']]);
  };
  if(opts)wireSeg(w,id+'o',v=>{obj=v});loop(el,(dt,t)=>draw(t));
};

W.decollo=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'c','La tua corsa',0,20,1,8)+rng(id+'v','Vento frontale',0,20,1,10),true);let lift=0,x=0;
  loop(el,(dt,t)=>{const c=+w.q('#'+id+'c').value,v=+w.q('#'+id+'v').value,va=c+v;w.q('#'+id+'c-o').textContent=c+' km/h';w.q('#'+id+'v-o').textContent=v+' km/h';
    const frac=clamp((va-12)/13,0,1),fly=va>=25;lift+=((fly?1:0)-lift)*Math.min(1,dt*2);x=(x+c*dt*3)%60;
    const gx=150,gy=150-lift*40,wy=gy-80+(va<8?60:va<12?30:0);
    let g=`<rect width="360" height="220" fill="#cfe6f7"/><path d="M0 120 L360 200 V220 H0Z" fill="#7da86a"/>`;
    for(let i=0;i<8;i++)g+=`<line x1="${(i*55-x*1.5+400)%400-20}" y1="${40+i%3*22}" x2="${(i*55-x*1.5+400)%400+8}" y2="${40+i%3*22}" stroke="#fff" stroke-width="2"/>`;
    g+=`<path d="M${gx-50} ${wy}Q${gx} ${wy-30} ${gx+50} ${wy}Q${gx} ${wy-14} ${gx-50} ${wy}Z" fill="${RED}"/><g stroke="${INK}" stroke-width=".7" opacity=".6"><line x1="${gx-48}" y1="${wy}" x2="${gx}" y2="${gy-14}"/><line x1="${gx+48}" y1="${wy}" x2="${gx}" y2="${gy-14}"/></g>`;
    g+=pilotFront(gx,gy-6,1);
    g+=`<g transform="translate(300 40)"><rect x="-12" y="0" width="24" height="120" rx="6" fill="#fff" stroke="${LINE}"/><rect x="-8" y="${116-frac*112}" width="16" height="${frac*112}" rx="4" fill="${fly?OK:RED}"/><text x="0" y="136" text-anchor="middle" class="wl" fill="${MUTED}">peso retto</text><text x="0" y="-6" text-anchor="middle" class="wl" fill="${INK}">${f0(frac*100)}%</text></g>`;
    w.svg.innerHTML=g;
    const fase=va<8?'la vela è a terra o si alza appena':va<12?'la vela sale sopra la testa':va<20?'la vela regge sé stessa, tu ancora no':va<25?'ti senti alleggerire: continua a correre!':'la vela regge tutto: decolli';
    w.read.innerHTML=readRow([['Velocità all’aria',va+' km/h',RED],['Fase',fase]]);
  });
};

W.planata=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['calma','Aria calma'],['termica','In una termica +2 m/s']],'calma')+`<button class="btn primary small" type="button" id="${id}-go">Decolla</button>`,true);let mode='calma',t=0,run=false;
  const draw=()=>{const sink=1.1,vz=mode==='termica'?2:0,h=clamp(300+(vz-sink)*t,0,600),x=60+t*9;
    let g=`<rect width="360" height="220" fill="#cfe6f7"/><path d="M0 70 L50 70 L130 210 H0Z" fill="#5f7f6f"/><rect y="200" width="360" height="20" fill="#7da86a"/>`;
    if(mode==='termica')g+=`<path d="M200 200 C190 150 230 120 210 40" stroke="#f2a65a" stroke-width="40" opacity=".25" fill="none"/>`;
    const px=Math.min(x,330),py=200-h*0.43;g+=glider(px,py,.7,0);
    g+=`<g transform="translate(22 90)"><rect x="-8" y="0" width="16" height="100" rx="4" fill="#fff" stroke="${LINE}"/><rect x="-5" y="${100-h/6}" width="10" height="${h/6}" rx="3" fill="${RED}"/><text x="0" y="-6" text-anchor="middle" class="wl" fill="${INK}">quota</text></g>`;
    w.svg.innerHTML=g;
    w.read.innerHTML=readRow([['Rispetto all’aria','scendi a 1,1 m/s'],['Aria',vz?'sale a 2 m/s':'ferma'],['Rispetto al suolo',(vz-sink>0?'sali a ':'scendi a ')+f1(Math.abs(vz-sink))+' m/s',RED]]);};
  loop(el,dt=>{if(run){t+=dt*(reduce()?6:3);if(t>30){run=false}}draw()});
  wireSeg(w,id+'m',v=>{mode=v;t=0;run=false});w.q('#'+id+'-go').onclick=()=>{t=0;run=true};
};

W.efficienza=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'e','Efficienza della vela',4,10,.5,8)+rng(id+'h','Dislivello',100,1000,50,400)+rng(id+'v','Vento contro',0,25,1,0),true);
  const draw=()=>{const E=+w.q('#'+id+'e').value,H=+w.q('#'+id+'h').value,v=+w.q('#'+id+'v').value,VA=35;w.q('#'+id+'e-o').textContent=f1(E);w.q('#'+id+'h-o').textContent=H+' m';w.q('#'+id+'v-o').textContent=v+' km/h';
    const dist=H*E*(VA-v)/VA,AT=2500,sx=x=>40+x/4500*300,y0=190-H/1000*150;
    w.svg.innerHTML=`<rect width="360" height="220" fill="#cfe6f7"/><path d="M0 ${y0} L40 ${y0} L70 190 H0Z" fill="#5f7f6f"/><rect y="190" width="360" height="30" fill="#7da86a"/>
      <rect x="${sx(AT)-14}" y="186" width="28" height="6" fill="#e9dcc6"/><text x="${sx(AT)}" y="210" text-anchor="middle" class="wl" fill="${INK}">atterraggio 2,5 km</text>
      <line x1="40" y1="${y0}" x2="${sx(dist)}" y2="190" stroke="${dist>=AT?OK:RED}" stroke-width="3" stroke-dasharray="7 5"/>${glider(48,y0-4,.55,Math.atan(H/dist)/D)}
      <circle cx="${sx(dist)}" cy="190" r="5" fill="${dist>=AT?OK:RED}"/>`;
    w.read.innerHTML=readRow([['Planata',f1(dist/1000)+' km',dist>=AT?OK:RED],['Atterraggio',dist>=AT?'lo raggiungi':'non ci arrivi']]);};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.risultante=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'i','Intensità della forza dell’aria',60,100,1,80)+rng(id+'d','Inclinazione',-20,20,1,0)+note('Il peso del sistema è 80 kg.'),true);
  const draw=()=>{const R=+w.q('#'+id+'i').value,d=+w.q('#'+id+'d').value;w.q('#'+id+'i-o').textContent=R+' kg';w.q('#'+id+'d-o').textContent=(d>0?'avanti ':d<0?'indietro ':'')+Math.abs(d)+'°';
    const Rx=R*Math.sin(d*D),Ry=R*Math.cos(d*D),nx=Rx,ny=Ry-80,sc=1.1,O=[140,110];
    let g=glider(O[0],O[1]+30,1.2,0)+arrow(O[0],O[1]-20,O[0]+Rx*sc,O[1]-20-Ry*sc*.9,OK,4,'aria '+R,O[0]+Rx*sc+6,O[1]-Ry*sc*.9)+arrow(O[0],O[1]+40,O[0],O[1]+40+80*.65,NAVY,4,'peso 80',O[0]+8,O[1]+100);
    if(Math.hypot(nx,ny)>1)g+=arrow(280,110,280+nx*2.2,110-ny*2.2,RED,5,'risultante',250,200);else g+=`<text x="280" y="114" text-anchor="middle" class="wl" fill="${OK}">EQUILIBRIO</text>`;
    w.svg.innerHTML=g;
    let v='volo uniforme: forze in equilibrio';if(Math.abs(nx)>1.5&&Math.abs(ny)<2)v=nx>0?'la vela accelera in avanti':'la vela rallenta';else if(ny>2)v='il parapendio salirebbe sempre più veloce';else if(ny<-2)v='il parapendio cadrebbe accelerando';
    w.read.innerHTML=readRow([['Che cosa succede',v,Math.hypot(nx,ny)>1?RED:OK]]);};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.carrello=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'a','Pendenza del piano',8,40,1,20)+`<button class="btn primary small" type="button" id="${id}-go">Lascia andare</button>`,true);let s=0,v=0,t=0,run=false,hist=[];
  const draw=()=>{const a=+w.q('#'+id+'a').value*D;w.q('#'+id+'a-o').textContent=f0(a/D)+'°';const k=.02,vt=Math.sqrt(9.81*Math.sin(a)/k);
    const L=300,x0=30,y0=40,ex=x0+L*Math.cos(a),ey=y0+L*Math.sin(a);const pos=Math.min(s*4,L-30)+20,cx=x0+pos*Math.cos(a),cy=y0+pos*Math.sin(a);
    const tr=9.81*Math.sin(a),res=k*v*v,nx=-Math.sin(a),ny=Math.cos(a);
    let g=`<line x1="${x0}" y1="${y0}" x2="${ex}" y2="${ey}" stroke="${INK}" stroke-width="3"/><g transform="translate(${cx} ${cy}) rotate(${a/D})"><rect x="-18" y="-16" width="36" height="12" rx="3" fill="${RED}"/><circle cx="-10" cy="-3" r="4" fill="${NAVY}"/><circle cx="10" cy="-3" r="4" fill="${NAVY}"/></g>`;
    const C=[cx+nx*-10,cy+ny*-10],u=[Math.cos(a),Math.sin(a)];
    g+=arrow(C[0],C[1],C[0]+u[0]*tr*5,C[1]+u[1]*tr*5,RED,3,'trazione',C[0]+u[0]*tr*5+4,C[1]+u[1]*tr*5+12);
    if(res>.2)g+=arrow(C[0],C[1],C[0]-u[0]*res*5,C[1]-u[1]*res*5,'#e0a24a',3,'resistenza',C[0]-u[0]*res*5-60,C[1]-u[1]*res*5-6);
    g+=arrow(C[0],C[1],C[0],C[1]+50,NAVY,2.5);
    let pts='';hist.forEach(([tt,vv])=>pts+=`${(220+tt*12).toFixed(1)},${(200-vv*3).toFixed(1)} `);
    g+=`<rect x="214" y="120" width="140" height="90" fill="var(--paper)" stroke="${LINE}"/><line x1="220" y1="${200-vt*3}" x2="350" y2="${200-vt*3}" stroke="${OK}" stroke-dasharray="4 4"/><polyline points="${pts}" fill="none" stroke="${RED}" stroke-width="2.5"/><text x="220" y="134" class="wl" fill="${MUTED}">velocità nel tempo</text>`;
    w.svg.innerHTML=g;
    w.read.innerHTML=readRow([['Velocità',f1(v)+' m/s',RED],['Trazione / resistenza',res>tr*.97?'uguali: velocità costante':'trazione più forte: accelera']]);};
  loop(el,dt=>{if(run){const a=+w.q('#'+id+'a').value*D;for(let i=0;i<4;i++){v+=(9.81*Math.sin(a)-.02*v*v)*dt/4*1.5}s+=v*dt*.3;t+=dt*1.5;if(hist.length<200)hist.push([t,v]);if(t>10)run=false}draw()});
  w.q('#'+id+'-go').onclick=()=>{s=0;v=0;t=0;hist=[];run=true};w.q('#'+id+'a').oninput=()=>{run=false;s=0;v=0;t=0;hist=[];draw()};
};

W.ripartizione=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'e','Efficienza',3,10,.5,6),true);
  const draw=()=>{const E=+w.q('#'+id+'e').value;w.q('#'+id+'e-o').textContent=f1(E);const g0=Math.atan(1/E),Wt=90,P=Wt*Math.cos(g0),R=Wt*Math.sin(g0),sc=1.3,O=[180,105];
    const t=[Math.cos(g0),Math.sin(g0)],n=[Math.sin(g0),-Math.cos(g0)];
    let g=`<line x1="${O[0]-t[0]*200}" y1="${O[1]-t[1]*200}" x2="${O[0]+t[0]*200}" y2="${O[1]+t[1]*200}" stroke="${SKY}" stroke-width="2" stroke-dasharray="7 6"/>`+glider(O[0],O[1]+20,1,g0/D);
    g+=arrow(O[0],O[1],O[0]+n[0]*P*sc,O[1]+n[1]*P*sc,OK,3.5,'portanza '+f0(P),O[0]+n[0]*P*sc+6,O[1]+n[1]*P*sc);
    g+=arrow(O[0],O[1],O[0]-t[0]*R*sc*3,O[1]-t[1]*R*sc*3,'#e0a24a',3.5,'resistenza '+f1(R)+' (×3)',O[0]-t[0]*R*sc*3-120,O[1]-t[1]*R*sc*3-6);
    g+=arrow(O[0],O[1],O[0],O[1]-Wt*sc,NAVY,2,'',0,0)+`<text x="${O[0]+6}" y="${O[1]-Wt*sc+10}" class="wl" fill="${NAVY}">risultante 90</text>`;
    g+=arrow(O[0],O[1]+30,O[0],O[1]+30+Wt*.85,NAVY,4,'peso 90 kg',O[0]+8,O[1]+30+Wt*.85);
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Portanza',f1(P)+' kg',OK],['Resistenza',f1(R)+' kg','#c2410c'],['Portanza / resistenza',f1(P/R)+' = efficienza']]);};
  w.q('#'+id+'e').oninput=draw;draw();
};

W.profilo=el=>{const id='w'+(++uid);
  const parts=[['attacco','Bordo d’attacco'],['uscita','Bordo d’uscita'],['estradosso','Estradosso'],['intradosso','Intradosso'],['corda','Corda'],['spessore','Spessore massimo'],['mediana','Linea mediana'],['freccia','Freccia']];
  const w=frame(el,'',seg(id+'t',[['cc','Concavo-convesso'],['pc','Piano-convesso'],['asim','Biconvesso'],['sim','Simmetrico']],'asim')+chips(id+'c',parts,'corda'),false);let on='corda',type='asim';
  const draw=()=>{const p=foilPts(40,120,280,0,type==='cc'?.08:.14,type==='sim'?0:.05,type);const pp=a=>a.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L');
    let g=`<path d="M${pp(p.up)}L${pp(p.lo.slice().reverse())}Z" fill="#f6dcd9" stroke="#b9564e" stroke-width="1.5"/>`;const h=k=>on===k;
    if(h('estradosso'))g+=`<path d="M${pp(p.up)}" fill="none" stroke="${RED}" stroke-width="5"/>`;
    if(h('intradosso'))g+=`<path d="M${pp(p.lo)}" fill="none" stroke="${RED}" stroke-width="5"/>`;
    if(h('attacco'))g+=`<circle cx="42" cy="120" r="14" fill="none" stroke="${RED}" stroke-width="3"/>`;
    if(h('uscita'))g+=`<circle cx="320" cy="${p.up[40][1]}" r="12" fill="none" stroke="${RED}" stroke-width="3"/>`;
    if(h('corda'))g+=`<line x1="40" y1="120" x2="320" y2="${p.up[40][1]}" stroke="${RED}" stroke-width="3"/>`;
    const mid=p.up.map((q,i)=>[(q[0]+p.lo[i][0])/2,(q[1]+p.lo[i][1])/2]);
    if(h('mediana')||h('freccia'))g+=`<path d="M${pp(mid)}" fill="none" stroke="${h('mediana')?RED:MUTED}" stroke-width="${h('mediana')?3:1.5}" stroke-dasharray="6 4"/>`;
    if(h('freccia')){const i=mid.reduce((b,q,k)=>q[1]<mid[b][1]?k:b,0);g+=`<line x1="40" y1="120" x2="320" y2="${p.up[40][1]}" stroke="${MUTED}"/><line x1="${mid[i][0]}" y1="${mid[i][1]}" x2="${mid[i][0]}" y2="120" stroke="${RED}" stroke-width="3"/>`}
    if(h('spessore')){let b=0;p.up.forEach((q,i)=>{if(p.lo[i][1]-q[1]>p.lo[b][1]-p.up[b][1])b=i});g+=arrow(p.up[b][0],p.lo[b][1],p.up[b][0],p.up[b][1],RED,3)+arrow(p.up[b][0],p.up[b][1],p.up[b][0],p.lo[b][1],RED,3)}
    g+=`<text x="180" y="200" text-anchor="middle" class="wl" fill="${RED}">${parts.find(x=>x[0]===on)[1].toUpperCase()}</text>`;
    w.svg.innerHTML=g};
  wireChips(w,id+'c',v=>{on=v;draw()});wireSeg(w,id+'t',v=>{type=v;draw()});draw();
};

W.newton=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Velocità all’aria',15,45,1,35),true);const P=Array.from({length:60},()=>({x:Math.random()*360,y:30+Math.random()*160}));
  loop(el,dt=>{const v=+w.q('#'+id+'v').value;w.q('#'+id+'v-o').textContent=v+' km/h';const k=(v/35)**2;
    let g=`<rect width="360" height="220" fill="#eaf3fa"/>`+foil(110,105,130,6,RED);
    for(const p of P){if(!reduce())p.x+=v*dt*4;if(p.x>360){p.x=0;p.y=30+Math.random()*160}
      const after=Math.max(0,p.x-120),dy=after*.25*k*Math.exp(-Math.abs(p.y-105)/60);g+=`<circle cx="${p.x}" cy="${p.y+dy}" r="2.3" fill="${NAVY}" opacity=".6"/>`}
    g+=arrow(300,120,300,120+40*k,SKY,4,'aria spinta giù',230,175+40*k-40);g+=arrow(175,95,175,95-50*k,OK,5,'reazione: portanza',182,95-50*k+10);
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Aria deviata',k>1.2?'tanta':k>.6?'media':'poca'],['Portanza','≈ '+f0(90*k)+' kg',OK]]);});
};

W.bernoulli=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['stanza','Le palline'],['foglio','Il foglio']],'stanza')+rng(id+'f','Velocità del flusso',0,10,1,0),true);let mode='stanza';
  const B=Array.from({length:36},(_,i)=>({x:30+Math.random()*300,y:40+Math.random()*130,vx:(Math.random()-.5)*120,vy:(Math.random()-.5)*120,fl:false}));let hits=0,rate=0;
  loop(el,dt=>{const f=+w.q('#'+id+'f').value;w.q('#'+id+'f-o').textContent=f?f+' / 10':'ferma';
    if(mode==='foglio'){const lift=f*4;w.svg.innerHTML=`<circle cx="70" cy="70" r="26" fill="#f1d3b8"/><circle cx="78" cy="64" r="3" fill="${NAVY}"/><path d="M92 76 q8 2 12 0" stroke="${NAVY}" stroke-width="2" fill="none"/>${f?arrow(110,80,200,80,SKY,3,'soffio',150,72):''}<path d="M105 92 C170 ${92-lift*.2} 230 ${110-lift} 300 ${130-lift*1.6}" stroke="${RED}" stroke-width="5" fill="none"/><text x="200" y="190" text-anchor="middle" class="wl" fill="${MUTED}">${f?'sopra l’aria è veloce: pressione più bassa, il foglio sale':'nessun soffio: il foglio pende'}</text>`;
      w.read.innerHTML=readRow([['Sopra il foglio',f?'pressione più bassa':'come sotto'],['Il foglio',f?'si alza':'pende',RED]]);return}
    const nf=Math.round(f/10*B.length*.8);B.forEach((b,i)=>{const want=i<nf;if(want&&!b.fl){b.fl=true;b.vy=0;b.vx=260+Math.random()*80}if(!want&&b.fl){b.fl=false;b.vx=(Math.random()-.5)*120;b.vy=(Math.random()-.5)*120}
      b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.fl){b.y+=(Math.random()-.5)*2;if(b.x>340)b.x=20}else{if(b.x<22||b.x>338)b.vx*=-1;if(b.y<34)b.vy=Math.abs(b.vy);if(b.y>176){b.vy=-Math.abs(b.vy);hits++}}});
    rate+=(hits/dt-rate)*Math.min(1,dt*1.5);hits=0;
    let g=`<rect x="16" y="28" width="328" height="156" fill="#eaf3fa" stroke="${LINE}"/><rect x="16" y="180" width="328" height="6" fill="${NAVY}"/>`;
    B.forEach(b=>g+=b.fl?`<line x1="${b.x-14}" y1="${b.y}" x2="${b.x}" y2="${b.y}" stroke="${SKY}" stroke-width="2"/><circle cx="${b.x}" cy="${b.y}" r="4" fill="${SKY}"/>`:`<circle cx="${b.x}" cy="${b.y}" r="4" fill="${RED}"/>`);
    g+=`<text x="20" y="206" class="wl" fill="${MUTED}">urti sul pavimento = pressione statica</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Pressione statica',f0(rate/ (B.length*0.45)*100)+'%',RED],['Pressione dinamica',f?'cresce con il flusso':'nulla']]);
  });
  wireSeg(w,id+'m',v=>mode=v);
};

W.venturi=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'s','Strozzatura',20,100,5,50),true);const P=Array.from({length:50},()=>({x:Math.random()*360,y:Math.random()}));
  loop(el,dt=>{const s=+w.q('#'+id+'s').value/100;w.q('#'+id+'s-o').textContent=f0((1-s)*100)+'% più stretto';const H=70,h=x=>H*(1-(1-s)*Math.exp(-((((x-180)/45)**2)))),cy=120;
    let top='',bot='';for(let x=0;x<=360;x+=6){top+=(x?'L':'M')+x+' '+(cy-h(x)/2).toFixed(1);bot+=(x?'L':'M')+x+' '+(cy+h(x)/2).toFixed(1)}
    let g=`<path d="${top}L360 0 H0Z" fill="#c8d3de"/><path d="${bot}L360 220 H0Z" fill="#c8d3de"/><path d="${top}" stroke="${NAVY}" stroke-width="2" fill="none"/><path d="${bot}" stroke="${NAVY}" stroke-width="2" fill="none"/>`;
    for(const p of P){const hh=h(p.x);if(!reduce())p.x+=dt*60*H/hh;if(p.x>360)p.x=0;g+=`<circle cx="${p.x}" cy="${cy+(p.y-.5)*hh*.9}" r="2.5" fill="${NAVY}"/>`}
    const pw=hh=>1-(H/hh)**2*.25;const m=(x,lab)=>{const p=clamp(pw(h(x)),-1,1),ht=Math.max(4,20+p*50);return `<rect x="${x-6}" y="${cy-h(x)/2-ht}" width="12" height="${ht}" fill="${SKY}" stroke="${NAVY}"/><text x="${x}" y="${cy-h(x)/2-ht-6}" text-anchor="middle" class="wl" fill="${INK}">${lab}</text>`};
    g+=m(60,'larga')+m(180,'stretta');w.svg.innerHTML=g;
    w.read.innerHTML=readRow([['Velocità nella strozzatura','× '+f1(1/(1-(1-s))),RED],['Pressione statica','più bassa dove è stretto']]);});
};

W.pressioni=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'a','Angolo d’incidenza',0,14,1,7),true);
  const draw=()=>{const a=+w.q('#'+id+'a').value;w.q('#'+id+'a-o').textContent=a+'°';const p=foilPts(70,115,220,a,.14,.05);let g=foil(70,115,220,a,'#f6dcd9',{stroke:'#b9564e'});
    const k=.3+a*.07;
    for(let i=2;i<38;i+=3){const x=i/40;const s=k*(x<.3?x/.3:1-(x-.3)/.8);const [x1,y1]=p.up[i];const ln=s*42;if(ln>3)g+=arrow(x1,y1,x1,y1-ln,OK,2)}
    for(let i=3;i<38;i+=4){const x=i/40;const s=k*.5*(1-x);const [x1,y1]=p.lo[i];const ln=s*40;if(ln>3)g+=arrow(x1,y1+ln,x1,y1,'#e0a24a',2)}
    g+=`<text x="12" y="20" class="wl" fill="${OK}">DEPRESSIONE SOPRA (≈ 2/3)</text><text x="12" y="210" class="wl" fill="#c2410c">PRESSIONE SOTTO (≈ 1/3)</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Incidenza',a+'°'],['Portanza','≈ '+f0(k/1.28*100)+'% della massima',OK]]);};
  w.q('#'+id+'a').oninput=draw;draw();
};

W.formula=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Velocità V',15,50,1,35)+rng(id+'s','Superficie S',18,32,1,25)+rng(id+'q','Quota (densità ρ)',0,4000,250,500)+rng(id+'c','Coefficiente Cp',.3,1.1,.05,.7),true);
  const draw=()=>{const V=+w.q('#'+id+'v').value,S=+w.q('#'+id+'s').value,q=+w.q('#'+id+'q').value,Cp=+w.q('#'+id+'c').value,rho=1.225*Math.exp(-q/8500);
    w.q('#'+id+'v-o').textContent=V+' km/h';w.q('#'+id+'s-o').textContent=S+' m²';w.q('#'+id+'q-o').textContent=q+' m · ρ '+rho.toFixed(2);w.q('#'+id+'c-o').textContent=Cp.toFixed(2);
    const P=.5*Cp*rho*(V/3.6)**2*S/9.81,ok=Math.abs(P-90)<6;
    w.svg.innerHTML=`<text x="180" y="40" text-anchor="middle" class="wbig">P = ½ · Cp · ρ · V² · S</text>
      <rect x="40" y="90" width="280" height="26" rx="6" fill="var(--bg)" stroke="${LINE}"/><rect x="40" y="90" width="${clamp(P/200*280,0,280)}" height="26" rx="6" fill="${ok?OK:P>90?'#e0a24a':RED}"/>
      <line x1="${40+90/200*280}" y1="80" x2="${40+90/200*280}" y2="126" stroke="${NAVY}" stroke-width="3"/><text x="${40+90/200*280}" y="74" text-anchor="middle" class="wl" fill="${NAVY}">peso 90 kg</text>
      <text x="40" y="150" class="wl" fill="${MUTED}">portanza: ${f0(P)} kg · ${ok?'regge il peso':P>90?'più del peso':'meno del peso'}</text>
      <text x="40" y="185" class="wl" fill="${MUTED}">velocità × 2 → portanza × 4</text>`;
    w.read.innerHTML=readRow([['Portanza',f0(P)+' kg',ok?OK:RED],['Densità dell’aria',rho.toFixed(2)+' kg/m³']]);};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.forme=el=>{const id='w'+(++uid);
  const S=[['lastra','Lastra',1.2],['sfera','Sfera',.47],['goccia','Goccia',.05],['profilo','Profilo',.012]];
  const w=frame(el,'',seg(id+'s',S.map(x=>[x[0],x[1]]),'sfera'),true);let on='sfera';
  loop(el,(dt,t)=>{const s=S.find(x=>x[0]===on),cd=s[2],xc=140,yc=110;let g=`<rect width="360" height="220" fill="#eaf3fa"/>`;
    for(const y0 of [40,65,90,130,155,180]){let d='';for(let x=0;x<=360;x+=8){const dy=y0-yc,bump=(on==='lastra'?46:on==='sfera'?34:24)*Math.exp(-((((x-xc)/(on==='goccia'||on==='profilo'?70:40))**2)))*Math.exp(-Math.abs(dy)/80)*Math.sign(dy);let y=y0+bump;if(x>xc&&Math.abs(dy)<60)y+=Math.sin(x/10+t*6)*cd*6*(x-xc)/80;d+=(x?'L':'M')+x+' '+y.toFixed(1)}g+=`<path d="${d}" fill="none" stroke="${SKY}" stroke-width="1.6"/>`}
    const wake=cd*90;for(let i=0;i<Math.round(cd*8)+1;i++){const x=xc+30+i*18,y=yc+Math.sin(t*4+i)*wake*.25;g+=`<path d="M${x} ${y} a${4+cd*6} ${4+cd*6} 0 1 1 -6 -6" fill="none" stroke="${RED}" stroke-width="1.4" opacity=".7"/>`}
    g+=on==='lastra'?`<rect x="${xc-4}" y="${yc-40}" width="8" height="80" fill="${NAVY}"/>`:on==='sfera'?`<circle cx="${xc}" cy="${yc}" r="28" fill="${NAVY}"/>`:on==='goccia'?`<path d="M${xc-28} ${yc}a28 28 0 0 1 28 -28 L${xc+80} ${yc} L${xc} ${yc+28} a28 28 0 0 1 -28 -28z" fill="${NAVY}"/>`:foil(xc-40,yc,150,0,NAVY,{t:.12,m:0});
    g+=`<rect x="250" y="190" width="100" height="10" rx="4" fill="var(--bg)" stroke="${LINE}"/><rect x="250" y="190" width="${cd/1.2*100}" height="10" rx="4" fill="${RED}"/><text x="250" y="184" class="wl" fill="${MUTED}">resistenza</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Stessa superficie frontale',s[1]],['Resistenza','≈ '+f0(cd/1.2*100)+'% della lastra',RED]]);});
  wireSeg(w,id+'s',v=>on=v);
};

W.strato=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['lam','Laminare'],['tur','Turbolento'],['golf','Pallina da golf']],'lam'),true);let mode='lam';
  loop(el,(dt,t)=>{let g='';
    if(mode==='golf'){for(const [y,dimp] of [[60,false],[160,true]]){const x=110,wake=dimp?16:34;g+=`<circle cx="${x}" cy="${y}" r="24" fill="#fff" stroke="${NAVY}" stroke-width="2"/>`+(dimp?Array.from({length:10},(_,i)=>`<circle cx="${x+Math.cos(i)*14}" cy="${y+Math.sin(i*1.7)*14}" r="2.4" fill="${LINE}"/>`).join(''):'');
        g+=`<path d="M${x+20} ${y-wake/2}Q${x+150} ${y-wake/2+Math.sin(t*5)*4} ${x+230} ${y-wake*1.2/2}L${x+230} ${y+wake*1.2/2}Q${x+150} ${y+wake/2} ${x+20} ${y+wake/2}Z" fill="${RED}" opacity=".18"/><text x="${x+40}" y="${y-wake/2-6}" class="wl" fill="${MUTED}">${dimp?'con fossette: scia piccola':'liscia: scia grande'}</text>`}
      w.svg.innerHTML=g;w.read.innerHTML=readRow([['Fossette','strato limite turbolento'],['Effetto','scia più piccola, va più lontano',RED]]);return}
    const tur=mode==='tur',th=tur?120:70;g+=`<rect x="20" y="190" width="320" height="12" fill="${NAVY}"/><text x="24" y="214" class="wl" fill="${MUTED}">superficie della vela</text>`;
    for(let i=0;i<10;i++){const y=186-i*th/10,f=tur?Math.min(1,(i/10)**(1/6)):Math.min(1,i/10*(2-i/10)),L=20+f*200;const j=tur?Math.sin(t*9+i*2)*12*(1-f*.5):0;g+=arrow(60,y,60+L+j,y+(tur?Math.sin(t*7+i)*2:0),tur?RED:SKY,2)}
    g+=`<line x1="40" y1="${186-th}" x2="340" y2="${186-th}" stroke="${MUTED}" stroke-dasharray="5 5"/><text x="290" y="${180-th}" class="wl" fill="${MUTED}">fine dello strato limite</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Strato limite',tur?'turbolento, spesso':'laminare, sottile'],['Attrito',tur?'maggiore':'minore',RED],['Aderenza',tur?'resta attaccato più a lungo':'si stacca prima']]);});
  wireSeg(w,id+'m',v=>mode=v);
};

W.vortici=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Velocità',22,45,1,30)+seg(id+'a',[['5','Allungamento 5'],['7','Allungamento 7']],'5')+`<label class="wg-check"><input type="checkbox" id="${id}-g"> Vicino al suolo</label>`,true);let A=5;
  loop(el,(dt,t)=>{const v=+w.q('#'+id+'v').value,gnd=w.q('#'+id+'-g').checked;w.q('#'+id+'v-o').textContent=v+' km/h';const I=(30/v)**2*(5/A)*(gnd?.55:1);
    const span=A===7?130:110;let g=arcWing(180,190,150,span,15,()=> '#e8b4b0',{thick:A===7?14:20});
    for(const s of [-1,1]){const a=s*span/2*D,x=180+Math.sin(a)*140,y=190-Math.cos(a)*140;const r=12+I*20;
      for(let k=0;k<3;k++)g+=`<ellipse cx="${x+s*8}" cy="${y+6}" rx="${r-k*5}" ry="${(r-k*5)*.75}" fill="none" stroke="${SKY}" stroke-width="2.5" stroke-dasharray="10 6" stroke-dashoffset="${(-t*60*s*(1+I))%32}"/>`}
    g+=pilotFront(180,170,.8)+(gnd?`<rect y="206" width="360" height="14" fill="#7da86a"/>`:'');
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Vortici marginali',I>1.3?'forti':I>.7?'medi':'deboli',RED],['Resistenza indotta','≈ '+f0(I*100)+'%']]);});
  wireSeg(w,id+'a',v=>A=+v);
};

W.angoli=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'b','Freni',0,90,5,0),true);
  const draw=()=>{const b=+w.q('#'+id+'b').value/100;w.q('#'+id+'b-o').textContent=f0(b*100)+'%';const inc=8+b*8,E=8.2-14*(b-.25)**2,pl=Math.atan(1/E)/D,as=inc-pl;
    const O=[180,110];let g=`<line x1="20" y1="${O[1]}" x2="340" y2="${O[1]}" stroke="${MUTED}" stroke-dasharray="6 5"/><text x="300" y="${O[1]-6}" class="wl" fill="${MUTED}">orizzonte</text>`;
    const tr=pl*D;g+=`<line x1="${O[0]-160*Math.cos(tr)}" y1="${O[1]-160*Math.sin(tr)}" x2="${O[0]+160*Math.cos(tr)}" y2="${O[1]+160*Math.sin(tr)}" stroke="${SKY}" stroke-width="2.5"/><text x="${O[0]+110}" y="${O[1]+110*Math.sin(tr)+18}" class="wl" fill="${SKY}">traiettoria</text>`;
    g+=foil(O[0]-80,O[1],160,as,'#f6dcd9',{stroke:'#b9564e'});const ca=as*D;g+=`<line x1="${O[0]-80}" y1="${O[1]}" x2="${O[0]-80+160*Math.cos(ca)}" y2="${O[1]-160*Math.sin(ca)}" stroke="${RED}" stroke-width="2"/><text x="${O[0]+70}" y="${O[1]-160*Math.sin(ca)-6}" class="wl" fill="${RED}">corda</text>`;
    const arc=(r,a1,a2,col,lab,ly)=>{const p=d=>[O[0]-80+r*Math.cos(d*D),O[1]-r*Math.sin(d*D)];const [x1,y1]=p(a1),[x2,y2]=p(a2);return `<path d="M${x1} ${y1}A${r} ${r} 0 0 ${a2<a1?1:0} ${x2} ${y2}" fill="none" stroke="${col}" stroke-width="2.5"/><text x="${O[0]-80+r+6}" y="${ly}" class="wl" fill="${col}">${lab}</text>`};
    w.svg.innerHTML=g;
    w.read.innerHTML=readRow([['Incidenza',f1(inc)+'°',RED],['Assetto',f1(as)+'°'],['Planata',f1(pl)+'°',SKY]])+`<p class="wg-def">Planata = incidenza − assetto: ${f1(inc)}° − ${as<0?'('+f1(as)+'°)':f1(as)+'°'} = ${f1(pl)}°</p>`;};
  w.q('#'+id+'b').oninput=draw;draw();
};

W.pesostallo=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'b','Freni',0,100,5,30),true);
  const draw=()=>{const b=+w.q('#'+id+'b').value/100;w.q('#'+id+'b-o').textContent=f0(b*100)+'%';const v80=40-b*16,E=8.2-14*(b-.25)**2,st=b>=.98;
    let g='';[[60,'Roberto 60 kg',70],[100,'Mario 100 kg',150]].forEach(([m,l,y])=>{const v=v80*Math.sqrt(m/80);const ang=Math.atan(1/E);g+=`<line x1="20" y1="${y-20}" x2="340" y2="${y-20+320*Math.tan(ang)}" stroke="${SKY}" stroke-dasharray="6 5"/>`+glider(60+((Date.now()/30*v/40)%260),y-20+((60+((Date.now()/30*v/40)%260))-20)*Math.tan(ang),.6,ang/D)+`<text x="20" y="${y+30}" class="wl" fill="${INK}">${l}: ${f0(v)} km/h${st?' · STALLO':''}</text>`});
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Efficienza','uguale per entrambi: '+f1(E)],['Velocità di stallo','60 kg ≈ '+f0(24*Math.sqrt(60/80))+' · 100 kg ≈ '+f0(24*Math.sqrt(100/80))+' km/h',RED]]);};
  loop(el,draw);
};

/* polare delle velocità */
const POL=(()=>{const vs=6.4,vmax=11.4;const sink=v=>1.12+.075*(v-7.6)**2+.45*Math.exp(-(v-vs)*4);return {vs,vmax,sink}})();
W.polare=(el,mode='base')=>{const id='w'+(++uid);
  const ctl=rng(id+'b','Freni (posizione sulla curva)',0,100,1,30)+(mode==='vento'?rng(id+'w','Vento',-25,25,1,15):'')+(mode==='verticale'?rng(id+'z','Aria',-3,1,.1,-1.5):'')+(mode==='peso'?rng(id+'m','Peso totale',65,115,5,100):'');
  const w=frame(el,'',ctl,true);
  const draw=()=>{const b=+w.q('#'+id+'b').value/100,wind=mode==='vento'?+w.q('#'+id+'w').value:0,vz=mode==='verticale'?+w.q('#'+id+'z').value:0,m=mode==='peso'?+w.q('#'+id+'m').value:80,s=Math.sqrt(m/80);
    if(w.q('#'+id+'b-o'))w.q('#'+id+'b-o').textContent=b<.05?'rilasciati':b>.95?'quasi stallo':f0(b*100)+'%';
    if(mode==='vento')w.q('#'+id+'w-o').textContent=wind===0?'calmo':Math.abs(wind)+' km/h '+(wind>0?'contro':'a favore');
    if(mode==='verticale')w.q('#'+id+'z-o').textContent=vz===0?'ferma':(vz>0?'sale ':'scende ')+f1(Math.abs(vz))+' m/s';
    if(mode==='peso')w.q('#'+id+'m-o').textContent=m+' kg';
    const T0=mode==='verticale'?78:34,K=mode==='verticale'?48:62,X=v=>40+v*3.6*6,Y=wz=>T0+wz*K;const ox=X(wind/3.6),oy=Y(vz<0?-vz:-vz);
    const curve=(sc,col,wd)=>{let d='';for(let v=POL.vs;v<=POL.vmax+1e-6;v+=.1)d+=(v===POL.vs?'M':'L')+X(v*sc).toFixed(1)+' '+Y(POL.sink(v)*sc).toFixed(1);return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${wd}"/>`};
    let g=`<line x1="${X(0)}" y1="${Y(0)}" x2="350" y2="${Y(0)}" stroke="${MUTED}"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="210" stroke="${MUTED}"/><text x="350" y="${Y(0)-6}" text-anchor="end" class="wl" fill="${MUTED}">velocità orizzontale (km/h)</text><text x="${X(0)+4}" y="214" class="wl" fill="${MUTED}">caduta (m/s) ↓</text>`;
    for(const k of [10,20,30,40,50])g+=`<text x="${X(k/3.6)}" y="${Y(0)+12}" text-anchor="middle" class="wl" fill="${MUTED}">${k}</text>`;
    for(const k of (mode==='verticale'?[1,2]:[1,2,3]))g+=`<text x="${X(0)-6}" y="${Y(k)+4}" text-anchor="end" class="wl" fill="${MUTED}">${k}</text>`;
    if(mode==='peso')g+=curve(1/Math.sqrt(80/65)*1,LINE,2);
    g+=curve(s,NAVY,3);
    // punti caratteristici
    let best=POL.vs,bestR=-1e9,minS=POL.vs;for(let v=POL.vs;v<=POL.vmax;v+=.01){const vh=v*s,sk=POL.sink(v)*s;const num=vh-wind/3.6,den=sk+vz*-1*0+(-vz)*1;const r=den>0?num/den:-1;if(r>bestR){bestR=r;best=v}if(POL.sink(v)<POL.sink(minS))minS=v}
    const pt=(v,col,lab,dy=-8)=>`<circle cx="${X(v*s)}" cy="${Y(POL.sink(v)*s)}" r="5" fill="${col}"/><text x="${X(v*s)+6}" y="${Y(POL.sink(v)*s)+dy}" class="wl" fill="${col}">${lab}</text>`;
    const climb=vz>=POL.sink(minS)*s;
    if(!climb)g+=`<line x1="${ox}" y1="${Y(vz)}" x2="${X(best*s)+(X(best*s)-ox)*.5}" y2="${Y(POL.sink(best)*s)+(Y(POL.sink(best)*s)-Y(vz))*.5}" stroke="${OK}" stroke-width="2" stroke-dasharray="6 4"/>`;
    if(mode!=='base')g+=`<circle cx="${ox}" cy="${Y(vz)}" r="4" fill="${OK}"/>`;
    g+=`<text x="${X(POL.vmax*s)+4}" y="${Y(POL.sink(POL.vmax)*s)+20}" text-anchor="end" class="wl" fill="${MUTED}">max velocità</text><circle cx="${X(POL.vmax*s)}" cy="${Y(POL.sink(POL.vmax)*s)}" r="5" fill="${MUTED}"/>`+pt(minS,SKY,'minima caduta',-10)+pt(POL.vs,MUTED,'stallo',16)+(climb?'':pt(best,OK,'max efficienza',18));
    const cv=POL.vmax-b*(POL.vmax-POL.vs);g+=`<circle cx="${X(cv*s)}" cy="${Y(POL.sink(cv)*s)}" r="8" fill="none" stroke="${RED}" stroke-width="3"/>`;
    w.svg.innerHTML=g;
    const vh=cv*s,sk=POL.sink(cv)*s,gs=vh*3.6-wind,net=sk+vz*-1*-1;
    const rows=[['La tua velocità',f0(vh*3.6)+' km/h'],['Caduta',f1(sk)+' m/s'],['Efficienza aria',f1(vh/sk)]];
    if(mode==='vento')rows.push(['Efficienza al suolo',f1((vh*3.6-wind)/3.6/sk),RED]);
    if(mode==='verticale')rows.push([sk-vz<0?'Sali di':'Scendi di',f1(Math.abs(sk-vz))+' m/s',RED]);
    w.read.innerHTML=readRow(rows)+(climb?`<p class="wg-def">L’aria sale più di quanto scendi: vola vicino alla minima caduta.</p>`:mode!=='base'?`<p class="wg-def">La migliore velocità rispetto al suolo ora è ${f0(best*s*3.6)} km/h.</p>`:'');};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.coeff=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'a','Angolo d’incidenza',2,22,1,8),true);
  const Cp=a=>a<=15?.1+.07*a:(.1+.07*15)*Math.max(.5,1-(a-15)*.08),Cr=a=>.05+.0009*a*a+(a>15?.04*(a-15):0);
  const draw=()=>{const a=+w.q('#'+id+'a').value;w.q('#'+id+'a-o').textContent=a+'°';let g='';
    const plot=(x0,lab,f,max,col)=>{let d='';for(let x=2;x<=22;x+=.5)d+=(x===2?'M':'L')+(x0+(x-2)*7).toFixed(1)+' '+(190-f(x)/max*140).toFixed(1);
      return `<line x1="${x0}" y1="190" x2="${x0+145}" y2="190" stroke="${MUTED}"/><line x1="${x0}" y1="190" x2="${x0}" y2="40" stroke="${MUTED}"/><text x="${x0}" y="34" class="wl" fill="${col}">${lab}</text><path d="${d}" fill="none" stroke="${col}" stroke-width="3"/><circle cx="${x0+(a-2)*7}" cy="${190-f(a)/max*140}" r="6" fill="${RED}"/><line x1="${x0+13*7}" y1="44" x2="${x0+13*7}" y2="190" stroke="${RED}" stroke-dasharray="4 4"/><text x="${x0+13*7+3}" y="56" class="wl" fill="${RED}">stallo</text><text x="${x0+140}" y="206" text-anchor="end" class="wl" fill="${MUTED}">incidenza →</text>`};
    g+=plot(20,'Cp (portanza)',Cp,1.25,NAVY)+plot(195,'Cr (resistenza)',Cr,.85,'#e0a24a');
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Cp',Cp(a).toFixed(2),NAVY],['Cr',Cr(a).toFixed(2),'#c2410c'],['Cp / Cr',f1(Cp(a)/Cr(a)),RED]]);};
  w.q('#'+id+'a').oninput=draw;draw();
};

W.allungamento=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'a','Allungamento',4,8,.1,5.2)+note('Superficie fissa: 25 m².'),true);
  const draw=()=>{const A=+w.q('#'+id+'a').value;w.q('#'+id+'a-o').textContent=f1(A);const S=25,l=Math.sqrt(A*S),cm=S/l,sx=300/12;
    const L=l*sx,C=cm*sx*1.25;let g=`<path d="M${180-L/2} 70 Q180 ${70-C*.3} ${180+L/2} 70 Q${180+L/2-4} ${70+C*.5} ${180+L/2-12} ${70+C*.6} Q180 ${70+C*1.25} ${180-L/2+12} ${70+C*.6} Q${180-L/2+4} ${70+C*.5} ${180-L/2} 70Z" fill="#f2b04a" stroke="#b9564e"/>`;
    for(let i=1;i<16;i++){const x=180-L/2+L*i/16;g+=`<line x1="${x}" y1="${70-C*.25*Math.sin(Math.PI*i/16)}" x2="${x}" y2="${70+C*.95*Math.sin(Math.PI*i/16)}" stroke="#b9564e" stroke-width=".6"/>`}
    g+=arrow(180-L/2,40,180+L/2,40,NAVY,2)+arrow(180+L/2,40,180-L/2,40,NAVY,2)+`<text x="180" y="34" text-anchor="middle" class="wl" fill="${NAVY}">apertura ${f1(l)} m</text>`;
    const bar=(y,lab,v,col)=>`<text x="20" y="${y}" class="wl" fill="${MUTED}">${lab}</text><rect x="150" y="${y-10}" width="190" height="10" rx="4" fill="var(--bg)" stroke="${LINE}"/><rect x="150" y="${y-10}" width="${clamp(v,0,1)*190}" height="10" rx="4" fill="${col}"/>`;
    g+=bar(160,'resistenza indotta',(5/A)*.6,'#e0a24a')+bar(180,'efficienza',(A-3)/5.5,OK)+bar(200,'tolleranza agli errori',1-(A-4)/4.5,NAVY);
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Apertura',f1(l)+' m'],['Corda media',f1(cm)+' m'],['Tipo',A<5.5?'vela scuola':A<6.5?'vela intermedia':'vela da prestazione',RED]]);};
  w.q('#'+id+'a').oninput=draw;draw();
};

W.carico=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'p','Peso totale in volo',60,130,1,95)+rng(id+'s','Superficie della vela',18,32,.5,26)+rng(id+'b','Inclinazione in virata',0,60,5,0),true);
  const draw=()=>{const P=+w.q('#'+id+'p').value,S=+w.q('#'+id+'s').value,b=+w.q('#'+id+'b').value;w.q('#'+id+'p-o').textContent=P+' kg';w.q('#'+id+'s-o').textContent=f1(S)+' m²';w.q('#'+id+'b-o').textContent=b+'°';
    const cl=P/S,g=1/Math.cos(b*D),lo=Math.round(S*3.1),hi=Math.round(S*3.9),inR=P>=lo&&P<=hi;
    let s=`<g transform="translate(110 120) rotate(${-b})">${arcWing(0,60,90,110,11,()=>'#e8b4b0',{thick:16})}${pilotFront(0,52,.9)}</g>`+arrow(110,150,110,150+38*g*.8,NAVY,3,'carico × '+f1(g),118,150+38*g*.8);
    s+=`<g transform="translate(250 60)"><rect x="-60" y="0" width="120" height="70" rx="6" fill="#fff" stroke="${NAVY}" stroke-width="2"/><text x="0" y="18" text-anchor="middle" class="wl" fill="${NAVY}">TARGHETTA</text><text x="0" y="40" text-anchor="middle" class="wl" fill="${INK}">peso in volo</text><text x="0" y="58" text-anchor="middle" class="wl" fill="${inR?OK:RED}">${lo} – ${hi} kg</text></g>`;
    w.svg.innerHTML=s;w.read.innerHTML=readRow([['Carico alare',f1(cl)+' kg/m²',RED],['Fattore di carico',f1(g)+' g'],['In virata la vela regge',f0(P*g)+' kg'],['Gamma',inR?'dentro':'fuori!',inR?OK:RED]]);};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.svergola=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'f',[['0','Freni rilasciati'],['1','Freni tirati']],'0'),true);let fr=0;
  const draw=()=>{const ic=fr?13:7,ie=fr?16:4.5;let g=`<text x="20" y="40" class="wl" fill="${MUTED}">CENTRO</text>`+foil(110,60,170,ic-4,'#f6dcd9',{stroke:'#b9564e'})+`<text x="300" y="60" class="wl" fill="${INK}">${ic}°</text>`;
    g+=`<text x="20" y="140" class="wl" fill="${MUTED}">ESTREMITÀ</text>`+foil(140,160,110,ie-4,ie>15?RED:'#f6dcd9',{stroke:'#b9564e',t:.11})+`<text x="300" y="160" class="wl" fill="${ie>15?RED:INK}">${ie}°${ie>15?' vicino allo stallo':''}</text>`;
    g+=`<line x1="20" y1="60" x2="340" y2="60" stroke="${SKY}" stroke-dasharray="5 5"/><line x1="20" y1="160" x2="340" y2="160" stroke="${SKY}" stroke-dasharray="5 5"/><text x="20" y="210" class="wl" fill="${SKY}">--- vento relativo</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Incidenza al centro',ic+'°'],['Alle estremità',ie+'°',RED],['Stallano prima',fr?'le estremità':'—']]);};
  wireSeg(w,id+'f',v=>{fr=+v;draw()});draw();
};

W.assi=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'a',[['imb','Imbardata'],['rol','Rollio'],['bec','Beccheggio']],'imb'),true);let ax='imb';
  loop(el,(dt,t)=>{const s=Math.sin(t*2)*(reduce()?0:1);let g='';
    if(ax==='imb'){g+=`<line x1="180" y1="10" x2="180" y2="210" stroke="${RED}" stroke-width="2" stroke-dasharray="6 4"/><g transform="translate(180 0) scale(${Math.cos(s*.6)} 1) translate(-180 0)">${arcWing(180,190,140,110,13,i=>i<6?'#e8b4b0':'#d48f88',{thick:20})}</g>${pilotFront(180,170,.9)}`}
    if(ax==='rol'){g+=`<circle cx="180" cy="110" r="5" fill="${RED}"/><text x="190" y="104" class="wl" fill="${RED}">asse longitudinale (verso di te)</text><g transform="rotate(${s*18} 180 110)">${arcWing(180,190,140,110,13,()=>'#e8b4b0',{thick:20})}${pilotFront(180,170,.9)}</g>`}
    if(ax==='bec'){g+=`<line x1="20" y1="70" x2="340" y2="70" stroke="${RED}" stroke-width="2" stroke-dasharray="6 4"/><g transform="rotate(${s*14} 180 150)">${foil(120,70,120,s*10,'#e8b4b0',{stroke:'#b9564e'})}<line x1="160" y1="72" x2="180" y2="170" stroke="${INK}" stroke-width=".8"/><line x1="220" y1="74" x2="180" y2="170" stroke="${INK}" stroke-width=".8"/>${pilotFront(180,180,.9)}</g>`}
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Movimento',{imb:'imbardata: la vela gira a destra e sinistra',rol:'rollio: la vela si inclina su un fianco',bec:'beccheggio: la vela va avanti e indietro'}[ax]],['Asse',{imb:'verticale',rol:'longitudinale',bec:'trasversale'}[ax],RED]]);});
  wireSeg(w,id+'a',v=>ax=v);
};

W.pendolo=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['rol','Di fronte (rollio)'],['bec','Di lato (beccheggio)']],'rol')+`<button class="btn primary small" type="button" id="${id}-go">Raffica</button>`+`<label class="wg-check"><input type="checkbox" id="${id}-p"> Il pilota accompagna con i comandi</label>`,true);let m='rol',th=0,om=0;
  loop(el,dt=>{const damp=w.q('#'+id+'-p').checked?2.2:.45;om+=(-9*Math.sin(th)-damp*om)*dt;th+=om*dt;
    const L=130,px=180,py=40,bx=px+Math.sin(th)*L,by=py+Math.cos(th)*L;let g=`<line x1="${px}" y1="${py}" x2="${px}" y2="${py+L+20}" stroke="${MUTED}" stroke-dasharray="5 5"/>`;
    g+=m==='rol'?`<g transform="rotate(${-th/D*.5} ${px} ${py+60})">${arcWing(px,py+60,70,110,11,()=>'#e8b4b0',{thick:14})}</g>`:foil(px-55,py-6,110,-th/D*.4,'#e8b4b0',{stroke:'#b9564e'});
    g+=`<line x1="${px-30}" y1="${py+4}" x2="${bx}" y2="${by}" stroke="${INK}" stroke-width=".8"/><line x1="${px+30}" y1="${py+4}" x2="${bx}" y2="${by}" stroke="${INK}" stroke-width=".8"/>`+pilotFront(bx,by+8,1);
    g+=arrow(bx,by+30,bx,by+80,NAVY,3,'peso',bx+6,by+70);
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Oscillazione',f0(Math.abs(th)/D)+'°',RED],['Tende a','tornare sotto la vela']]);});
  wireSeg(w,id+'m',v=>m=v);w.q('#'+id+'-go').onclick=()=>{om=1.3};
};

W.imbardata=el=>{const id='w'+(++uid);
  const w=frame(el,'',`<button class="btn primary small" type="button" id="${id}-go">Raffica di lato</button>`,true);let wind=0,yaw=0;
  loop(el,dt=>{yaw+=(wind-yaw)*Math.min(1,dt*1.4);const rel=wind-yaw,cx=180,cy=120;let g='';
    for(let i=0;i<5;i++){const y=30+i*40,a=wind*D;g+=arrow(20+Math.sin(a)*30,y,20+Math.sin(a)*30+Math.cos(a)*40*0+60*Math.cos(a)-0,y-Math.sin(a)*60,SKY,2.5)}
    g+=`<g transform="rotate(${-yaw} ${cx} ${cy})"><path d="M${cx-115} ${cy-6} Q${cx} ${cy-26} ${cx+115} ${cy-6} Q${cx+112} ${cy+8} ${cx+100} ${cy+12} Q${cx} ${cy+34} ${cx-100} ${cy+12} Q${cx-112} ${cy+8} ${cx-115} ${cy-6}Z" fill="#e8b4b0" stroke="#b9564e"/><line x1="${cx}" y1="${cy+20}" x2="${cx}" y2="${cy+70}" stroke="${INK}" stroke-width=".8"/><circle cx="${cx}" cy="${cy+74}" r="6" fill="${NAVY}"/><text x="${cx}" y="${cy-30}" text-anchor="middle" class="wl" fill="${MUTED}">bordo d’attacco</text>`;
    const Lw=k=>30*(1+k*rel/35);g+=arrow(cx-60,cy,cx-60,cy-Lw(-1),OK,4,'portanza',cx-110,cy-Lw(-1)-4)+arrow(cx+60,cy,cx+60,cy-Lw(1),OK,4)+`</g>`;
    g+=`<text x="${cx}" y="210" text-anchor="middle" class="wl" fill="${MUTED}">vista dall’alto · il vento arriva da sinistra</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Vento relativo',Math.abs(rel)<1?'frontale':'di lato'],['La vela',Math.abs(rel)<1?'è allineata':'ruota verso il vento',RED]]);});
  w.q('#'+id+'-go').onclick=()=>{wind=wind?0:30};
};

W.tesa=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'a','Angolo d’incidenza',1,12,1,7)+`<label class="wg-check"><input type="checkbox" id="${id}-c" checked> Mostra le componenti orizzontali</label>`,true);
  const draw=()=>{const a=+w.q('#'+id+'a').value,comp=w.q('#'+id+'-c').checked;w.q('#'+id+'a-o').textContent=a+'°';const k=a/7,low=a<3;
    let g=arcWing(180,200,140,(low?96:120),15,i=>low&&(i<2||i>12)?'#c9a7a3':'#f2b04a',{thick:20});
    for(let i=0;i<15;i++){const ang=(-60+(i+.5)*8)*D;const x=180+Math.sin(ang)*140,y=200-Math.cos(ang)*140,L=26*k;
      g+=arrow(x,y,x+Math.sin(ang)*L,y-Math.cos(ang)*L,NAVY,2);if(comp&&Math.abs(ang)>.3)g+=arrow(x+Math.sin(ang)*L,y-Math.cos(ang)*L,x+Math.sin(ang)*L+Math.sin(ang)*L*.8,y-Math.cos(ang)*L,RED,2)}
    g+=pilotFront(180,190,.9);if(low)g+=`<text x="180" y="20" text-anchor="middle" class="wl" fill="${RED}">INCIDENZA BASSA: LE ESTREMITÀ POSSONO CHIUDERSI</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Pressione interna',a<3?'scarsa':a<6?'sufficiente':'buona',a<3?RED:OK],['Componenti orizzontali',comp?'tirano le metà verso l’esterno':'—']]);};
  w.qa('input').forEach(i=>i.oninput=i.onchange=draw);draw();
};
})();
