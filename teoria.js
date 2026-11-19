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
function glider(x,y,s=1,rot=0,col='var(--sc-red)'){if(window.ART)return ART.glider(x,y,s,rot);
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
    if(mode==='t'){w.svg.innerHTML=ART.paper()+`<rect x="160" y="30" width="40" height="150" rx="20" fill="var(--paper)" stroke="var(--line)" stroke-width="3"/><rect x="172" y="70" width="16" height="100" rx="8" fill="var(--sc-red)"/><circle cx="180" cy="178" r="24" fill="var(--sc-red)"/>${[40,70,100,130].map(y=>`<line x1="200" y1="${y}" x2="212" y2="${y}" stroke="var(--muted)" stroke-width="2"/>`).join('')}<text x="250" y="110" class="wbig">18 °C</text><text x="250" y="136" class="wl" fill="var(--muted)">un numero basta</text>`;
      w.read.innerHTML=readRow([['Grandezza','scalare'],['Serve','solo il numero']]);return}
    const d=+w.q('#'+id+'d').value,s=+w.q('#'+id+'s').value;w.q('#'+id+'d-o').textContent='da '+DIRS[Math.round(d/22.5)%16];w.q('#'+id+'s-o').textContent=s+' km/h';
    const to=(d+180)*Math.PI/180,len=20+s*2.6,cx=180,cy=112;const dx=Math.sin(to)*len,dy=-Math.cos(to)*len;
    const sockA=(d+180)%360,fill=Math.min(1,s/25);
    w.svg.innerHTML=ART.paper()+`<circle cx="${cx}" cy="${cy}" r="88" fill="none" stroke="var(--line)" stroke-dasharray="3 5"/>${['N','E','S','O'].map((t,i)=>{const a=i*Math.PI/2;return `<text x="${cx+Math.sin(a)*100}" y="${cy-Math.cos(a)*100+5}" text-anchor="middle" class="wl" fill="var(--muted)">${t}</text>`}).join('')}
      ${arrow(cx-dx,cy-dy,cx+dx,cy+dy,'var(--sc-navy)',5)}
      ${ART.sock(300,130,(d+180)%360,fill)}`;
    w.read.innerHTML=readRow([['Grandezza','vettoriale'],['Intensità',s+' km/h'],['Direzione e verso','da '+DIRS[Math.round(d/22.5)%16]]]);
  };
  wireSeg(w,id+'m',v=>{mode=v;w.q('#'+id+'-vc').hidden=v!=='v';draw()});w.q('#'+id+'d').oninput=draw;w.q('#'+id+'s').oninput=draw;draw();
};

/* 2 · massa e peso */
W.massapeso=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'p',[['t','Terra'],['l','Luna']],'t')+rng(id+'m','Pilota con vela e imbrago',60,130,1,90),true);
  let g=9.81;
  const draw=()=>{const m=+w.q('#'+id+'m').value;w.q('#'+id+'m-o').textContent=m+' kg';const P=m*g,len=P/1300*130;
    const moon=g<5;w.svg.innerHTML=(moon?`<rect width="360" height="220" fill="#0b1426"/>${ART.stars(26)}<circle cx="300" cy="44" r="16" fill="#4f8fc4"/><path d="M292 38q6 -4 12 2q-4 6 -10 4z" fill="#6fae5a"/><path d="M0 182Q180 172 360 182V220H0Z" fill="#b9bdc4"/><ellipse cx="60" cy="200" rx="14" ry="4" fill="#9a9ea6"/><ellipse cx="290" cy="196" rx="9" ry="3" fill="#9a9ea6"/>`:ART.sky()+ART.farHills(170,.5)+ART.ground(182))+
      `<g transform="translate(150 186) scale(3.1)"><rect x="-9.5" y="-27" width="7" height="13" rx="2.5" fill="#1f3a4d"/>${ART.pilotStand(0,false,0)}</g>`+
      arrow(190,108,190,108+Math.max(14,len*0.6),'var(--sc-red)',5,'peso',176,104)+
      `<rect x="214" y="40" width="134" height="132" rx="10" fill="rgba(255,255,255,.9)"/><text x="226" y="62" class="wl" fill="var(--muted)">MASSA</text><text x="226" y="86" class="wbig">${m} kg</text>
      <text x="226" y="114" class="wl" fill="var(--sc-red)">PESO</text><text x="226" y="138" class="wbig" fill="var(--sc-red)">${f0(P)} N</text>
      <text x="226" y="158" class="wl" fill="var(--muted)">≈ ${f0(P/9.81)} «chili» terrestri</text>`;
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
    w.svg.innerHTML=ART.paper()+`<rect x="0" y="150" width="360" height="70" fill="${COL[surf]}"/>${surf==='aria'?Array.from({length:30},(_,i)=>`<circle cx="${6+i*12}" cy="156" r="1.6" fill="#fff"/>`).join(''):''}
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
    const wing=`<g transform="translate(110 130) scale(1.25)"><path d="M${-70*k-24} ${-10-40*k}Q0 ${-60-40*k} ${70*k+24} ${-10-40*k}Q0 ${-30-40*k} ${-70*k-24} ${-10-40*k}Z" fill="url(#lv-wing)" opacity="${.35+.65*k}"/>${k<.5?`<rect x="-28" y="-6" width="56" height="44" rx="10" fill="var(--sc-navy)" opacity="${1-k*2}"/><text x="0" y="22" text-anchor="middle" class="wl" fill="#fff" opacity="${1-k*2}">SACCA</text>`:''}${k>.5?Array.from({length:10},(_,i)=>`<circle cx="${-60+i*13}" cy="${-62+Math.sin(i)*4}" r="2.3" fill="var(--sc-sky)"/>`).join(''):''}</g>`;
    w.svg.innerHTML=ART.paper()+wing+bar(220,7,20,'var(--sc-red)','peso','7 kg')+bar(285,mass,20,'var(--sc-navy)','da muovere',f0(mass)+' kg');
    w.read.innerHTML=readRow([['Peso in volo','7 kg','var(--sc-red)'],['Aria nei cassoni',k>.9?'≈ 10 m³ · 12 kg':'—'],['Massa da muovere',f0(mass)+' kg','var(--sc-navy)']]);
  };
  loop(el,dt=>{const t=st==='volo'?1:0;if(Math.abs(k-t)>.001){k+=(t-k)*Math.min(1,dt*(reduce()?20:3));draw()}});
  wireSeg(w,id+'s',v=>st=v);draw();
};

/* 5 · vettore trascinabile */
W.vettore=el=>{const w=frame(el,'','<p class="hint" style="margin:0">Trascina la punta della freccia.</p>',true);
  const O=[90,150];let P=[210,70];
  const draw=()=>{let g='<rect width="360" height="220" fill="#fbfdff"/>';for(let x=10;x<360;x+=20)g+=`<line x1="${x}" y1="0" x2="${x}" y2="220" stroke="var(--line)" stroke-width=".6"/>`;for(let y=10;y<220;y+=20)g+=`<line x1="0" y1="${y}" x2="360" y2="${y}" stroke="var(--line)" stroke-width=".6"/>`;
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
      const team=(x0,dir)=>[0,1,2].map(i=>`<g transform="translate(${x0+dir*i*26} 150) scale(${-dir*1.9} 1.9)">${ART.pilotStand(0,false,-16)}</g>`).join('');
      w.svg.innerHTML=ART.sky()+ART.farHills(150,.45)+ART.flat(150)+team(60,-1)+team(300,1)+`<line x1="20" y1="118" x2="340" y2="118" stroke="#a8875a" stroke-width="3.5"/><rect x="176" y="110" width="8" height="16" fill="var(--sc-red)"/>${arrow(180,62,180-l*sc,62,'var(--sc-navy)',4,l+' kg',180-l*sc,50)}${arrow(180,62,180+r*sc,62,'var(--sc-navy)',4,r+' kg',180+r*sc-30,50)}${Math.abs(R)>0?arrow(180,188,180+R*sc,188,'var(--sc-red)',6,'risultante '+Math.abs(R)+' kg',R>0?180:180+R*sc,210):`<text x="180" y="200" text-anchor="middle" class="wl" fill="var(--ok)">equilibrio: risultante zero</text>`}`;
      w.read.innerHTML=readRow([['Risultante',Math.abs(R)+' kg','var(--sc-red)'],['Verso',R>0?'destra':R<0?'sinistra':'—']]);return}
    const a=+w.q('#'+id+'g').value*Math.PI/180,F=+w.q('#'+id+'f').value;w.q('#'+id+'g-o').textContent=f0(a*180/Math.PI)+'°';w.q('#'+id+'f-o').textContent=F+' kg';
    const sc=1.2,O=[70,110],v1=[Math.cos(a)*F*sc,-Math.sin(a)*F*sc],v2=[Math.cos(a)*F*sc,Math.sin(a)*F*sc],R=[v1[0]+v2[0],0];
    w.svg.innerHTML=`<rect x="0" y="22" width="360" height="176" fill="url(#lv-water)"/><rect x="0" y="0" width="360" height="24" fill="url(#lv-grass)"/><rect x="0" y="196" width="360" height="24" fill="url(#lv-grass)"/>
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
    w.svg.innerHTML=ART.paper()+`<line x1="${O[0]-t[0]*200}" y1="${O[1]-t[1]*200}" x2="${O[0]+t[0]*220}" y2="${O[1]+t[1]*220}" stroke="var(--sc-sky)" stroke-width="2" stroke-dasharray="7 6"/><text x="20" y="${O[1]-t[1]*150-8}" class="wl" fill="var(--sc-sky)">traiettoria</text>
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
    w.svg.innerHTML=ART.sky()+ART.cloud(40,40,.9)+ART.farHills(200,.5)+`${glider(130,120,1.4,0)}${arrow(130,126,130,126+110*.6,'var(--sc-navy)',4,'peso',140,190)}${arrow(130,62,130,62-Math.max(10,R*.45),'var(--sc-red)',4,'forza dell’aria',140,62-R*.45+10)}
      <g transform="translate(270 110)"><circle r="56" fill="#fff" stroke="var(--line)" stroke-width="3"/>${[20,30,40].map(s=>{const a=(-120+(s-15)/30*240)*Math.PI/180;return `<text x="${Math.sin(a)*42}" y="${-Math.cos(a)*42+4}" text-anchor="middle" class="wl" fill="var(--muted)">${s}</text>`}).join('')}<line x1="0" y1="0" x2="${Math.sin((-120+(v-15)/30*240)*Math.PI/180)*46}" y2="${-Math.cos((-120+(v-15)/30*240)*Math.PI/180)*46}" stroke="var(--sc-red)" stroke-width="4" stroke-linecap="round"/><circle r="5" fill="var(--sc-navy)"/><text y="34" text-anchor="middle" class="wl" fill="var(--muted)">km/h</text></g>`;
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
    let g='';for(let x=-60;x<420;x+=60)g+=ART.tree(x-off,201,.9)+((x/60)%2?ART.house(x-off+30,202,.8):'');
    let c='';for(let x=-90;x<450;x+=120)c+=ART.cloud(((x+cl)%540+540)%540-90,40,.9);
    w.svg.innerHTML=ART.sky()+`${c}`+ART.farHills(190,.45)+`<rect y="190" width="360" height="30" fill="url(#lv-grass)"/>${g}${glider(180,110,1.3,0)}
      ${arrow(140,150,140+VA*2.2,150,'var(--sc-navy)',4,'all’aria 30',140,170)}${wv?arrow(wv<0?300:60,60,(wv<0?300:60)+wv*3,60,'#2f6f97',4,'vento',wv<0?250:60,50):''}`;
    w.read.innerHTML=readRow([['Velocità all’aria','30 km/h'],['Vento',(wv>0?'+':wv<0?'−':'')+Math.abs(wv)+' km/h'],['Velocità al suolo',(VA+wv)+' km/h','var(--sc-red)']]);
  });
};

/* 10 · accelerazione */
W.accelerazione=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'a','Accelerazione',.5,3,.25,1.5)+`<button class="btn primary small" type="button" id="${id}-go">Parti</button>`,true);
  let t=0,run=false;const VD=25/3.6;
  const draw=()=>{const a=+w.q('#'+id+'a').value;w.q('#'+id+'a-o').textContent=f1(a)+' m/s²';const v=Math.min(a*t,12);
    const X=s=>40+s*28,Y=v=>180-v*12;let pts='';for(let s=0;s<=Math.min(t,10);s+=.1)pts+=`${X(s).toFixed(1)},${Y(Math.min(a*s,12)).toFixed(1)} `;
    w.svg.innerHTML=ART.paper()+`<line x1="40" y1="180" x2="330" y2="180" stroke="var(--muted)"/><line x1="40" y1="180" x2="40" y2="30" stroke="var(--muted)"/>${[0,2,4,6,8,10].map(s=>`<text x="${X(s)}" y="196" text-anchor="middle" class="wl" fill="var(--muted)">${s}s</text>`).join('')}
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
      w.svg.innerHTML=ART.sky()+ART.mountain(-20,200,90,40,120,330,false,true)+ART.mountain(150,380,280,60,120,330,false,true)+`<rect y="120" width="360" height="100" fill="#f4f8fb"/>
        <g transform="translate(180 ${120+sink}) scale(3)">${ART.pilotStand(0,false,0)}${piede==='ciaspole'?'<ellipse cx="-3" cy="0" rx="9" ry="1.6" fill="#556270"/><ellipse cx="4" cy="0" rx="9" ry="1.6" fill="#556270"/>':''}</g>
        ${arrow(300,40,300,110,'var(--sc-navy)',4,'90 kg',306,80)}<rect y="120" width="360" height="100" fill="#f4f8fb" opacity=".86"/><line x1="0" y1="120" x2="360" y2="120" stroke="var(--line)" stroke-width="2"/><text x="348" y="208" text-anchor="end" class="wl" fill="var(--muted)">NEVE FRESCA · sprofondi ${f0(sink*0.8)} cm</text>`;
      w.read.innerHTML=readRow([['Forza','90 kg'],['Superficie',f1(A*10000/100)+' dm²'],['Pressione',f0(P/1000)+' kPa','var(--sc-red)']]);return}
    const h=+w.q('#'+id+'h').value,T=20-0.65*h/100;w.q('#'+id+'h-o').textContent=f0(h)+' m';const y=190-h/3000*160;
    w.svg.innerHTML=`<defs><linearGradient id="${id}gr" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f2b04a"/><stop offset="1" stop-color="#8fc3ea"/></linearGradient></defs><rect x="0" y="0" width="360" height="220" fill="url(#lv-sky)"/>${ART.sun(320,30,10)}${ART.mountain(20,180,90,70,190,320,true,true)}${ART.mountain(110,250,170,30,190,320,true,true)}<rect y="190" width="360" height="30" fill="url(#lv-grass)"/>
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
/* ---------- kit grafico comune (stile illustrato + tavola tecnica) ---------- */
(()=>{
const D=Math.PI/180;
/* gradienti condivisi, iniettati una sola volta nel documento */
function defs(){if(document.getElementById('lv-defs'))return;const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='lv-defs';s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');s.style.position='absolute';
 s.innerHTML=`<defs>
 <linearGradient id="lv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f86c9"/><stop offset=".65" stop-color="#9fcdee"/><stop offset="1" stop-color="#e2f2fb"/></linearGradient>
 <linearGradient id="lv-skyN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a33"/><stop offset="1" stop-color="#2b3f66"/></linearGradient>
 <linearGradient id="lv-skyE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6fa8"/><stop offset=".6" stop-color="#e9a77a"/><stop offset="1" stop-color="#f7d6a8"/></linearGradient>
 <linearGradient id="lv-skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8a97"/><stop offset="1" stop-color="#c3ccd4"/></linearGradient>
 <linearGradient id="lv-skyS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c4a5c"/><stop offset="1" stop-color="#8592a0"/></linearGradient>
 <linearGradient id="lv-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ccc6f"/><stop offset="1" stop-color="#5f9a48"/></linearGradient>
 <linearGradient id="lv-grassD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f8f4c"/><stop offset="1" stop-color="#3f6f37"/></linearGradient>
 <linearGradient id="lv-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb0c8"/><stop offset="1" stop-color="#b9d2e3"/></linearGradient>
 <linearGradient id="lv-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f8fc4"/><stop offset="1" stop-color="#2e6a9c"/></linearGradient>
 <linearGradient id="lv-rockL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9a27e"/><stop offset="1" stop-color="#b48a66"/></linearGradient>
 <linearGradient id="lv-wing" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c0352a"/><stop offset=".5" stop-color="#f26b3a"/><stop offset="1" stop-color="#c0352a"/></linearGradient>
 <linearGradient id="lv-foil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7a07a"/><stop offset="1" stop-color="#d9472f"/></linearGradient>
 <linearGradient id="lv-foilL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde1d4"/><stop offset="1" stop-color="#f6b9a2"/></linearGradient>
 <linearGradient id="lv-rock" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8c7a68"/><stop offset="1" stop-color="#6b5b4c"/></linearGradient>
 <linearGradient id="lv-wingS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f26b3a"/><stop offset="1" stop-color="#b8302a"/></linearGradient>
 <radialGradient id="lv-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#ffd25a"/><stop offset="1" stop-color="#ffd25a" stop-opacity="0"/></radialGradient>
 <radialGradient id="lv-th" cx=".5" cy="1" r=".9"><stop offset="0" stop-color="#ff9a5a" stop-opacity=".55"/><stop offset="1" stop-color="#ff9a5a" stop-opacity="0"/></radialGradient>
 <radialGradient id="lv-bub" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffc79a"/><stop offset="1" stop-color="#e0703a"/></radialGradient>
 <linearGradient id="lv-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6ee"/></linearGradient>
 <linearGradient id="lv-cloudD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f9cab"/><stop offset="1" stop-color="#55657a"/></linearGradient>
 <pattern id="lv-grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#dbe6ee" stroke-width=".6"/></pattern>
 </defs>`;(document.body||document.documentElement).appendChild(s)}
if(document.body)defs();else document.addEventListener('DOMContentLoaded',defs);

const SK='#f1c6a0',JK='#1f4e79',JK2='#163a5c',HM='#f2b33d',HM2='#c98a00',HR='#2a3640',HR2='#3b4954',BT='#1b2128',LEG='#3a4048',RES='#b43128';
const F='font-family="Inter,system-ui,sans-serif"';
const A={};
A.sky=(k='day',w=360,h=220)=>`<rect width="${w}" height="${h}" fill="url(#lv-${{day:'sky',night:'skyN',evening:'skyE',grey:'skyG',storm:'skyS'}[k]||'sky'})"/>`;
A.paper=()=>`<rect width="360" height="220" fill="#fbfdff"/><rect width="360" height="220" fill="url(#lv-grid)"/>`;
A.sun=(x,y,r=12)=>`<circle cx="${x}" cy="${y}" r="${r*2.6}" fill="url(#lv-sun)"/><circle cx="${x}" cy="${y}" r="${r*.8}" fill="#fff3b8"/>`;
A.moon=(x,y,r=11)=>`<circle cx="${x}" cy="${y}" r="${r*2.2}" fill="#f2e3a0" opacity=".12"/><path d="M${x} ${y-r}A${r} ${r} 0 1 0 ${x+r*.85} ${y+r*.5}A${r*.75} ${r*.75} 0 1 1 ${x} ${y-r}Z" fill="#f4e6a8"/>`;
A.stars=(n=18)=>[...Array(n)].map((_,i)=>`<circle cx="${(i*67)%360}" cy="${(i*29)%110+6}" r="${i%3?.7:1.1}" fill="#fff" opacity=".8"/>`).join('');
A.cloud=(x,y,s=1,dark=false,o=1)=>`<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}" fill="url(#lv-${dark?'cloudD':'cloud'})"><ellipse cx="-14" cy="2" rx="12" ry="9"/><ellipse cx="1" cy="-6" rx="15" ry="13"/><ellipse cx="16" cy="1" rx="11" ry="9"/><rect x="-25" y="1" width="51" height="10" rx="5"/></g>`;
A.farHills=(y=150,o=.55)=>`<path d="M0 ${y}L60 ${y-26}L110 ${y-14}L180 ${y-52}L230 ${y-28}L290 ${y-40}L360 ${y-12}V220H0Z" fill="url(#lv-far)" opacity="${o}"/>`;
A.ground=(y=195,h)=>`<path d="M0 ${y}Q180 ${y-8} 360 ${y}V${y+(h||40)}H0Z" fill="url(#lv-grass)"/>`;
A.flat=(y=195)=>`<rect y="${y}" width="360" height="${220-y}" fill="url(#lv-grass)"/><rect y="${y}" width="360" height="2" fill="#b6dc8e" opacity=".7"/>`;
/* montagna con il lato al sole più chiaro: sunX = ascissa del sole */
A.mountain=(x0,x1,px,py,by,sunX=360,rock=false,snow=false)=>{const lit=rock?'#d6b18c':'#a3d077',sh=rock?'#a57e5d':'#4f8a3c',mid=rock?'#c49a74':'#7db35e';const left=sunX<px;
 let g=`<path d="M${x0} ${by}L${px} ${py}L${px} ${by}Z" fill="${left?lit:sh}"/><path d="M${px} ${py}L${x1} ${by}L${px} ${by}Z" fill="${left?sh:lit}"/><path d="M${px} ${py}L${(px+(left?x0:x1))/2} ${by}" stroke="${mid}" stroke-width="2" opacity=".5"/>`;
 if(snow){const k=.18;g+=`<path d="M${px} ${py}L${px+(x0-px)*k} ${py+(by-py)*k}L${px-(px-x0)*k*.4} ${py+(by-py)*k*.8}L${px} ${py+(by-py)*k*1.1}L${px+(x1-px)*k*.5} ${py+(by-py)*k*.85}L${px+(x1-px)*k} ${py+(by-py)*k}Z" fill="#f4f8fb"/>`}return g};
/* pendio con un versante: profilo a punti, colore secondo il sole */
A.slope=(pts,sunLeft=true,base=220)=>{const d='M'+pts.map(p=>p.join(' ')).join('L')+`L${pts[pts.length-1][0]} ${base}L${pts[0][0]} ${base}Z`;return `<path d="${d}" fill="url(#lv-grass)"/>`+pts.slice(1).map((p,i)=>{const q=pts[i];const facesLeft=p[1]<q[1];/* sale verso destra => versante rivolto a sinistra */const lit=facesLeft===sunLeft;return lit?'':`<path d="M${q[0]} ${q[1]}L${p[0]} ${p[1]}L${p[0]} ${base}L${q[0]} ${base}Z" fill="#2f5f2a" opacity=".22"/>`}).join('')};
A.tree=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-1.8" y="-9" width="3.6" height="9" fill="#6b4a2f"/><ellipse cx="0" cy="-17" rx="9" ry="11" fill="#3f7a35"/><ellipse cx="-3" cy="-20" rx="5" ry="6" fill="#5c9a47"/></g>`;
A.house=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-10" y="-13" width="20" height="13" fill="#efe4d3" stroke="#b9a68f" stroke-width=".6"/><path d="M-12.5 -13L0 -23L12.5 -13Z" fill="#b9564e"/><rect x="-3" y="-7" width="5" height="7" fill="#7a5a3a"/><rect x="4" y="-10" width="4" height="4" fill="#9fcdee"/></g>`;
A.sock=(x,y,dir,k)=>{const L=10+k*22,dr=(1-k)*22;return `<g transform="translate(${x} ${y})"><line x1="0" y1="0" x2="0" y2="24" stroke="#5b6b75" stroke-width="1.6"/><g transform="rotate(${dir+dr*(Math.sin(dir*D)>=0?1:-1)})"><path d="M-4.5 0L4.5 0L2.6 ${-L}L-2.6 ${-L}Z" fill="#e86b3a"/><path d="M-4 ${-L*.33}L4 ${-L*.33}M-3.4 ${-L*.66}L3.4 ${-L*.66}" stroke="#fff" stroke-width="2.2"/></g><circle r="2" fill="#2a3640"/></g>`};

/* ---- pilota ---- */
A.pilotFront=(sw=0)=>`<g>
 <path d="M-6.5 -7L-6 1M6.5 -7L6 1" stroke="${HR}" stroke-width="1.1"/>
 <path d="M-3.2 8L-3.6 10.4L${-4+sw} 15" stroke="${LEG}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M3.2 8L3.6 10.4L${4+sw} 15" stroke="${LEG}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
 <ellipse cx="${-4.1+sw}" cy="15.6" rx="2" ry="1.4" fill="${BT}"/><ellipse cx="${4.1+sw}" cy="15.6" rx="2" ry="1.4" fill="${BT}"/>
 <path d="M-7.5 1.5Q-8 8 -5 9.5H5Q8 8 7.5 1.5Z" fill="${HR}"/><path d="M-7.5 1.5H7.5" stroke="${HR2}" stroke-width="1.2"/>
 <rect x="-3.2" y="3" width="6.4" height="4.2" rx="1.2" fill="${RES}"/><path d="M-1.4 5.1h2.8" stroke="#fff" stroke-width=".6"/>
 <path d="M-4.6 -5.2Q-5.2 -1 -4.2 2.4H4.2Q5.2 -1 4.6 -5.2Q0 -7 -4.6 -5.2Z" fill="${JK}"/><path d="M0 -6V2.2" stroke="${JK2}" stroke-width=".6"/>
 <path d="M-4.4 -4.6L-6.8 -9.6M4.4 -4.6L6.8 -9.6" stroke="${JK}" stroke-width="2.3" stroke-linecap="round"/>
 <circle cx="-6.9" cy="-10" r="1.2" fill="${BT}"/><circle cx="6.9" cy="-10" r="1.2" fill="${BT}"/><path d="M-7.6 -11.2h1.4v-.8h-1.4zM6.2 -11.2h1.4v-.8h-1.4z" fill="${RES}"/>
 <path d="M-1.4 -6.6h2.8v1.2h-2.8z" fill="${SK}"/><circle cy="-9.4" r="3.9" fill="${HM}"/><ellipse cy="-7.6" rx="2.7" ry="2.5" fill="${SK}"/>
 <path d="M-3.2 -9.6Q0 -8.6 3.2 -9.6L3 -8.2Q0 -7.3 -3 -8.2Z" fill="#20303c"/><path d="M-1.8 -11.8q1.8 -1 3.6 0" stroke="#fff" stroke-width=".6" opacity=".6" fill="none"/></g>`;
A.pilotSide=(sw=0)=>`<g>
 <path d="M5.6 -10.6L.6 -7.5" stroke="${HR}" stroke-width=".5"/><path d="M-.6 -7.5L-.2 -1" stroke="${HR}" stroke-width="1.1"/>
 <path d="M-7.4 -6.5Q-8.8 0 -7.6 6.2Q-6.8 8.6 -3.6 8.6H7.6Q9 8.6 9 7.2V6.2Q9 5 7.4 5H-2.6Q-4.6 -1 -4 -7.2Z" fill="${HR}"/><rect x="-6.4" y="8.2" width="7.4" height="3.6" rx="1.4" fill="${RES}"/>
 <path d="M0 4.6L8 4.9" stroke="${LEG}" stroke-width="3" stroke-linecap="round"/><path d="M8 4.9L${9.2+sw*.6} 11.4" stroke="${LEG}" stroke-width="2.6" stroke-linecap="round"/>
 <path d="M${7.6+sw*.6} 11L${12+sw*.6} 11.4Q${12.6+sw*.6} 13 ${11.6+sw*.6} 13.2H${7.8+sw*.6}Z" fill="${BT}"/>
 <path d="M-3.8 -4.6Q-5 0 -2.6 5.2H3Q3.6 0 1.4 -5Q-1.2 -6.4 -3.8 -4.6Z" fill="${JK}"/><path d="M-3 .6h5.4" stroke="${HR}" stroke-width="1.2"/>
 <path d="M-.6 -4.2Q3.6 -4.6 5.4 -9" stroke="${JK}" stroke-width="2.3" stroke-linecap="round" fill="none"/><circle cx="5.6" cy="-9.4" r="1.2" fill="${BT}"/><path d="M5 -11h1.6v-.8H5z" fill="${RES}"/>
 <path d="M-.9 -6.6h2.2v1.4H-.9z" fill="${SK}"/><circle cx="-.3" cy="-9.6" r="3.9" fill="${HM}"/><path d="M.8 -9.6Q3.4 -9.4 3.8 -7.2Q3 -5.8 1 -6.2Z" fill="${SK}"/><path d="M1.2 -10.2L3.9 -9.6L3.8 -8.4L1.2 -8.8Z" fill="#20303c"/></g>`;
/* pilota in piedi (a terra), di profilo verso destra; ph = fase di corsa 0..1, run=true corre; origine ai piedi */
A.pilotStand=(ph=0,run=false,lean=0)=>{const a=run?Math.sin(ph*2*Math.PI):0,b=run?Math.sin(ph*2*Math.PI+Math.PI):0;
 const leg=(k,c)=>{const hx=0,hy=-12,kx=hx+3*k+1,ky=-6+Math.abs(k)*.6,fx=hx+5.5*k,fy=0-Math.max(0,-k)*1.6;return `<path d="M${hx} ${hy}L${kx} ${ky}L${fx} ${fy}" stroke="${c}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M${fx-1.5} ${fy-1.2}h4.2q1 0 1 1.2v.6h-5.2z" fill="${BT}"/>`};
 return `<g transform="rotate(${lean} 0 -12)">${leg(b,'#2c3238')}
 <path d="M-6 -24Q-7.6 -18 -5.6 -12.6H2Q2.6 -14 1.8 -15.6H-3.4Q-4 -20 -3.6 -24Z" fill="${HR}"/><rect x="-6.6" y="-16.4" width="4.2" height="4.4" rx="1" fill="${RES}"/>
 <path d="M-3.2 -24.6Q-4.4 -19 -2.4 -12.6H2.2Q3 -19 1.4 -24.4Q-1 -25.6 -3.2 -24.6Z" fill="${JK}"/>
 ${leg(a,LEG)}
 <path d="M-.6 -23.4Q${2.6+a*1.2} ${-19.6} ${4.2+a} ${-17.2}" stroke="${JK}" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="${4.4+a}" cy="-16.9" r="1.15" fill="${BT}"/>
 <path d="M-1 -26.6h2v1.4h-2z" fill="${SK}"/><circle cx="-.2" cy="-29.4" r="3.7" fill="${HM}"/><path d="M.9 -29.4Q3.2 -29.2 3.6 -27.2Q2.8 -25.9 1 -26.3Z" fill="${SK}"/><path d="M1.2 -30L3.7 -29.4L3.6 -28.3L1.2 -28.7Z" fill="#20303c"/></g>`};

/* vela vista di fronte (o 3/4), con cassoni; origine al pilota; span in unità */
A.wingFront=(cx,cy,span=120,o={})=>{const h=span*.28,t=o.thick||8,cells=o.cells||13;let g=`<path d="M${cx-span/2} ${cy}Q${cx} ${cy-h*1.6} ${cx+span/2} ${cy}L${cx+span/2-5} ${cy+t}Q${cx} ${cy-h*1.6+t+4} ${cx-span/2+5} ${cy+t}Z" fill="${o.fill||'url(#lv-wing)'}"/>`;
 for(let i=1;i<cells;i++){const u=i/cells,x=cx-span/2+span*u,y=cy-(1-(2*u-1)**2)*h*.8;g+=`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x+(u-.5)*-6).toFixed(1)}" y2="${(y+t+ (1-(2*u-1)**2)*2).toFixed(1)}" stroke="#7a1e14" stroke-width=".7" opacity=".5"/>`}
 g+=`<path d="M${cx-span/2+4} ${cy+1}Q${cx} ${cy-h*1.6+3} ${cx+span/2-4} ${cy+1}" stroke="#ffb08a" stroke-width="1.2" fill="none" opacity=".6"/>`;return g};
/* parapendio completo (vela 3/4 + cordini + pilota di fronte); come WGH.glider: (x,y) = pilota */
A.glider=(x,y,s=1,rot=0,col,sw=0)=>{let g=`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-34 -36Q0 -60 34 -36L30 -30Q0 -50 -30 -30Z" fill="${col&&col!=='var(--sc-red)'?col:'url(#lv-wing)'}"/>`;
 for(let k=-3;k<=3;k++)g+=`<path d="M${k*9.5} ${-36-Math.cos(k/3.3)*14}L${k*8.5} ${-31-Math.cos(k/3.3)*11}" stroke="#7a1e14" stroke-width=".7" opacity=".55"/>`;
 g+=`<g stroke="#2a3640" stroke-width=".45" opacity=".55">${[-30,-20,-10,0,10,20,30].map(k=>`<line x1="${k}" y1="${(-30-Math.cos(k/30)*10).toFixed(1)}" x2="${k>0?4:-4}" y2="-4"/>`).join('')}</g><g transform="scale(.62)">${A.pilotFront(sw)}</g></g>`;return g};
/* vela di profilo (laterale) con pilota seduto; (x,y) = pilota, guarda a destra */
A.gliderSide=(x,y,s=1,pitch=0,sw=0,brake=0)=>`<g transform="translate(${x} ${y}) rotate(${pitch}) scale(${s})"><path d="M-22 -40Q-6 -50 16 -44Q20 -43 22 -40Q4 -42 -22 -38Z" fill="url(#lv-wingS)"/><path d="M-22 -38Q-22 -${36-brake*.06} -${22+brake*.04} -${36-brake*.1}" stroke="#b8302a" stroke-width="2" fill="none"/>
 <g stroke="#2a3640" stroke-width=".45" opacity=".6"><line x1="18" y1="-41" x2="3" y2="-6"/><line x1="6" y1="-43" x2="2" y2="-6"/><line x1="-8" y1="-42" x2="1" y2="-6"/><line x1="-20" y1="-39" x2="0" y2="-6"/></g><g transform="scale(.62)">${A.pilotSide(sw)}</g></g>`;

/* richiami e didascalie tecniche */
A.callout=(x1,y1,x2,y2,t,c='#0a2330',anc='start')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width=".7"/><circle cx="${x1}" cy="${y1}" r="1.8" fill="${c}"/><text x="${x2+(anc==='start'?4:-4)}" y="${y2+3.5}" class="wl" fill="${c}" text-anchor="${anc}">${t}</text>`;
A.fig=(t,light=true,y=211)=>`<text x="12" y="${y}" ${F} font-size="10" font-weight="700" letter-spacing="1.4" fill="${light?'#fff':'#0a2330'}" opacity=".95">${t}</text>`;
A.pill=(x,y,t,bg='rgba(10,35,48,.62)',c='#fff')=>`<g><rect x="${x}" y="${y}" width="${t.length*6.3+16}" height="18" rx="9" fill="${bg}"/><text x="${x+8}" y="${y+12.6}" ${F} font-size="10.5" font-weight="700" fill="${c}">${t}</text></g>`;
A.particles=(n,seed=1)=>[...Array(n)].map((_,i)=>({x:((i*9301+seed*49297)%233280)/233280,y:((i*4271+seed*7)%1000)/1000,s:.6+((i*37)%10)/12}));
A.D=D;window.ART=A;
/* il parapendio illustrato sostituisce quello vecchio in tutte le schede */
if(window.WGH){WGH.glider=A.glider;WGH.A=A}
})();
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
let LASTW=null;function arcWing(cx,cy,R,span,cells,hl,o={}){LASTW=[cx,cy,R,span];let g='';const a0=-span/2,da=span/cells;
  for(let i=0;i<cells;i++){const a1=(a0+i*da)*D,a2=(a0+(i+1)*da)*D;const t=o.thick||14;
    const p=[[cx+Math.sin(a1)*R,cy-Math.cos(a1)*R],[cx+Math.sin(a2)*R,cy-Math.cos(a2)*R],[cx+Math.sin(a2)*(R-t),cy-Math.cos(a2)*(R-t)],[cx+Math.sin(a1)*(R-t),cy-Math.cos(a1)*(R-t)]];
    let col=typeof hl==='function'?hl(i):(o.fill||'url(#lv-foil)');if(col==='url(#lv-foil)'){const u=Math.abs(i-(cells-1)/2)/(cells/2);col=`hsl(${12+u*4} ${78-u*8}% ${58-u*10}%)`}g+=`<path d="M${p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}Z" fill="${col}" stroke="${o.cellLine||'#9a2f22'}" stroke-width="${o.sw||.6}"/>`}
  return g}
const pilotFront=(x,y,s=1)=>{let ln='';if(LASTW){const [cx,cy,R,span]=LASTW;LASTW=null;const hy=y+2*s-13*s*1.35;for(const f of[-.5,-.22,.22,.5]){const a=f*span*Math.PI/180,wx=cx+Math.sin(a)*R,wy=cy-Math.cos(a)*R;if(wy<hy-8)ln+=`<line x1="${wx.toFixed(1)}" y1="${wy.toFixed(1)}" x2="${(x+Math.sign(f)*9*s).toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#2a3640" stroke-width=".55" opacity=".6"/>`}}return ln+`<g transform="translate(${x} ${y+2*s}) scale(${s*1.35})">${ART.pilotFront(0)}</g>`};

/* ===== capitolo 2 ===== */
W.vela=el=>{const id='w'+(++uid);
  const parts=[['estradosso','Estradosso'],['intradosso','Intradosso'],['attacco','Bordo d’attacco'],['uscita','Bordo d’uscita'],['centine','Centine'],['cassoni','Cassoni'],['fori','Fori intercassoni'],['campanatura','Campanatura'],['stab','Stabilizzatori']];
  const TXT={estradosso:'il telo superiore, il dorso della vela',intradosso:'il telo inferiore, dove si attaccano i cordini',attacco:'la parte davanti, con le bocche da cui entra l’aria',uscita:'la parte dietro, cucita e chiusa',centine:'le pareti che danno la forma del profilo',cassoni:'lo spazio tra due centine, pieno d’aria',fori:'i fori nelle centine: l’aria passa da un cassone all’altro',campanatura:'la forma ad arco vista di fronte',stab:'le bande alle estremità che aiutano a tenere la direzione'};
  const w=frame(el,'',chips(id+'c',parts,'cassoni'),true);let on='cassoni';
  const draw=()=>{const h=k=>on===k;
    const front=arcWing(110,170,120,110,13,i=>h('cassoni')&&i===6?RED:h('stab')&&(i===0||i===12)?RED:'url(#lv-foil)',{thick:22,cellLine:h('centine')?RED:'#b9564e',sw:h('centine')?2.4:.8});
    const camp=h('campanatura')?`<path d="M${110+Math.sin(-55*D)*134} ${170-Math.cos(-55*D)*134}A134 134 0 0 1 ${110+Math.sin(55*D)*134} ${170-Math.cos(55*D)*134}" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="6 5"/>`:'';
    const p=foilPts(240,120,110,0,.16,.04);const pp=a=>a.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L');
    let prof=`<path d="M${pp(p.up)}L${pp(p.lo.slice().reverse())}Z" fill="${h('centine')?'url(#lv-foil)':'url(#lv-foilL)'}" stroke="#b9564e" stroke-width="1.5"/>`;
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
    let g=`<path d="M${pp(up)}L${pp(lo.slice().reverse())}Z" fill="url(#lv-foilL)" stroke="#b9564e" stroke-width="1.5"/>`;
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
  const draw=()=>{const open=w.q('#'+id+'-x').checked,h=k=>on===k?RED:'#1b2128';
    w.svg.innerHTML=`<path d="M90 70 L210 60 L250 130 L120 150 Z" fill="${on==='dorsale'?'url(#lv-foil)':'#dfe6ee'}" stroke="${on==='dorsale'?RED:LINE}" stroke-width="3"/>
      <rect x="110" y="132" width="140" height="14" rx="5" fill="${MUTED}"/>
      <path d="M128 60 L170 60 L185 130 L130 130 Z" fill="#2f669c"/><rect x="141" y="54" width="10" height="8" fill="#f1c6a0"/><circle cx="146" cy="42" r="16" fill="#f2b33d"/><ellipse cx="149" cy="50" rx="10" ry="9" fill="#f1c6a0"/><path d="M136 42Q148 46 160 42L159 48Q148 51 137 48Z" fill="#20303c"/><path d="M136 33q10 -6 20 0" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>
      <path d="M170 120 L250 112 L300 150" stroke="#3a4048" stroke-width="20" stroke-linecap="round" fill="none"/>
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
    if(m.L>.01)g+=arrow(xc,yc,xc,yc+Ly,OK,3,'portanza',xc-58,yc+Ly+4);
    if(Dx>2)g+=arrow(xc,yc,xc+Dx,yc,'#e0a24a',3,'resistenza',xc+Dx-40,yc+18);
    if(m.L>.01&&Dx>2)g+=arrow(xc,yc,xc+Dx,yc+Ly,NAVY,3.5,'risultante',xc+Dx+6,yc+Ly-4);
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
    let g=`<rect width="360" height="220" fill="url(#lv-sky)"/><path d="M0 120 L360 200 V220 H0Z" fill="url(#lv-grass)"/>`;
    for(let i=0;i<8;i++)g+=`<line x1="${(i*55-x*1.5+400)%400-20}" y1="${40+i%3*22}" x2="${(i*55-x*1.5+400)%400+8}" y2="${40+i%3*22}" stroke="#fff" stroke-width="2"/>`;
    g+=ART.wingFront(gx,wy+6,104,{thick:6,cells:11})+`<g stroke="${INK}" stroke-width=".7" opacity=".6"><line x1="${gx-48}" y1="${wy}" x2="${gx}" y2="${gy-14}"/><line x1="${gx+48}" y1="${wy}" x2="${gx}" y2="${gy-14}"/></g>`;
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
    let g=`<rect width="360" height="220" fill="url(#lv-sky)"/><path d="M0 70 L50 70 L130 210 H0Z" fill="url(#lv-rock)"/><rect y="200" width="360" height="20" fill="url(#lv-grass)"/>`;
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
    w.svg.innerHTML=`<rect width="360" height="220" fill="url(#lv-sky)"/><path d="M0 ${y0} L40 ${y0} L70 190 H0Z" fill="url(#lv-rock)"/><rect y="190" width="360" height="30" fill="url(#lv-grass)"/>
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
    let g=`<path d="M${pp(p.up)}L${pp(p.lo.slice().reverse())}Z" fill="url(#lv-foilL)" stroke="#b9564e" stroke-width="1.5"/>`;const h=k=>on===k;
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
  const draw=()=>{const a=+w.q('#'+id+'a').value;w.q('#'+id+'a-o').textContent=a+'°';const p=foilPts(70,115,220,a,.14,.05);let g=foil(70,115,220,a,'url(#lv-foilL)',{stroke:'#b9564e'});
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
    g+=`<line x1="40" y1="${186-th}" x2="340" y2="${186-th}" stroke="${MUTED}" stroke-dasharray="5 5"/><text x="340" y="${180-th}" text-anchor="end" class="wl" fill="${MUTED}">fine dello strato limite</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Strato limite',tur?'turbolento, spesso':'laminare, sottile'],['Attrito',tur?'maggiore':'minore',RED],['Aderenza',tur?'resta attaccato più a lungo':'si stacca prima']]);});
  wireSeg(w,id+'m',v=>mode=v);
};

W.vortici=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Velocità',22,45,1,30)+seg(id+'a',[['5','Allungamento 5'],['7','Allungamento 7']],'5')+`<label class="wg-check"><input type="checkbox" id="${id}-g"> Vicino al suolo</label>`,true);let A=5;
  loop(el,(dt,t)=>{const v=+w.q('#'+id+'v').value,gnd=w.q('#'+id+'-g').checked;w.q('#'+id+'v-o').textContent=v+' km/h';const I=(30/v)**2*(5/A)*(gnd?.55:1);
    const span=A===7?130:110;let g=arcWing(180,190,150,span,15,()=> 'url(#lv-foil)',{thick:A===7?14:20});
    for(const s of [-1,1]){const a=s*span/2*D,x=180+Math.sin(a)*140,y=190-Math.cos(a)*140;const r=12+I*20;
      for(let k=0;k<3;k++)g+=`<ellipse cx="${x+s*8}" cy="${y+6}" rx="${r-k*5}" ry="${(r-k*5)*.75}" fill="none" stroke="${SKY}" stroke-width="2.5" stroke-dasharray="10 6" stroke-dashoffset="${(-t*60*s*(1+I))%32}"/>`}
    g+=pilotFront(180,170,.8)+(gnd?`<rect y="206" width="360" height="14" fill="url(#lv-grass)"/>`:'');
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Vortici marginali',I>1.3?'forti':I>.7?'medi':'deboli',RED],['Resistenza indotta','≈ '+f0(I*100)+'%']]);});
  wireSeg(w,id+'a',v=>A=+v);
};

W.angoli=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'b','Freni',0,90,5,0),true);
  const draw=()=>{const b=+w.q('#'+id+'b').value/100;w.q('#'+id+'b-o').textContent=f0(b*100)+'%';const inc=8+b*8,E=8.2-14*(b-.25)**2,pl=Math.atan(1/E)/D,as=inc-pl;
    const O=[180,110];let g=`<line x1="20" y1="${O[1]}" x2="340" y2="${O[1]}" stroke="${MUTED}" stroke-dasharray="6 5"/><text x="300" y="${O[1]-6}" class="wl" fill="${MUTED}">orizzonte</text>`;
    const tr=pl*D;g+=`<line x1="${O[0]-160*Math.cos(tr)}" y1="${O[1]-160*Math.sin(tr)}" x2="${O[0]+160*Math.cos(tr)}" y2="${O[1]+160*Math.sin(tr)}" stroke="${SKY}" stroke-width="2.5"/><text x="${O[0]+110}" y="${O[1]+110*Math.sin(tr)+18}" class="wl" fill="${SKY}">traiettoria</text>`;
    g+=foil(O[0]-80,O[1],160,as,'url(#lv-foilL)',{stroke:'#b9564e'});const ca=as*D;g+=`<line x1="${O[0]-80}" y1="${O[1]}" x2="${O[0]-80+160*Math.cos(ca)}" y2="${O[1]-160*Math.sin(ca)}" stroke="${RED}" stroke-width="2"/><text x="${O[0]+70}" y="${O[1]-160*Math.sin(ca)-6}" class="wl" fill="${RED}">corda</text>`;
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
    const pt=(v,col,lab,dy=-8)=>`<circle cx="${X(v*s)}" cy="${Y(POL.sink(v)*s)}" r="5" fill="${col}"/><text x="${X(v*s)+(lab==='max efficienza'?14:6)}" y="${Y(POL.sink(v)*s)+dy}" class="wl" fill="${col}">${lab}</text>`;
    const climb=vz>=POL.sink(minS)*s;
    if(!climb)g+=`<line x1="${ox}" y1="${Y(vz)}" x2="${X(best*s)+(X(best*s)-ox)*.5}" y2="${Y(POL.sink(best)*s)+(Y(POL.sink(best)*s)-Y(vz))*.5}" stroke="${OK}" stroke-width="2" stroke-dasharray="6 4"/>`;
    if(mode!=='base')g+=`<circle cx="${ox}" cy="${Y(vz)}" r="4" fill="${OK}"/>`;
    g+=`<text x="${X(POL.vmax*s)+4}" y="${Y(POL.sink(POL.vmax)*s)+20}" text-anchor="end" class="wl" fill="${MUTED}">max velocità</text><circle cx="${X(POL.vmax*s)}" cy="${Y(POL.sink(POL.vmax)*s)}" r="5" fill="${MUTED}"/>`+pt(minS,SKY,'minima caduta',-10)+pt(POL.vs,MUTED,'stallo',16)+(climb?'':pt(best,OK,'max efficienza',5));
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
    const L=l*sx,C=cm*sx*1.25;let g=`<path d="M${180-L/2} 70 Q180 ${70-C*.3} ${180+L/2} 70 Q${180+L/2-4} ${70+C*.5} ${180+L/2-12} ${70+C*.6} Q180 ${70+C*1.25} ${180-L/2+12} ${70+C*.6} Q${180-L/2+4} ${70+C*.5} ${180-L/2} 70Z" fill="url(#lv-wing)" stroke="#b9564e"/>`;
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
    let s=`<g transform="translate(110 120) rotate(${-b})">${arcWing(0,60,90,110,11,()=>'url(#lv-foil)',{thick:16})}${pilotFront(0,52,.9)}</g>`+arrow(110,150,110,150+38*g*.8,NAVY,3,'carico × '+f1(g),118,150+38*g*.8);
    s+=`<g transform="translate(250 60)"><rect x="-60" y="0" width="120" height="70" rx="6" fill="#fff" stroke="${NAVY}" stroke-width="2"/><text x="0" y="18" text-anchor="middle" class="wl" fill="${NAVY}">TARGHETTA</text><text x="0" y="40" text-anchor="middle" class="wl" fill="${INK}">peso in volo</text><text x="0" y="58" text-anchor="middle" class="wl" fill="${inR?OK:RED}">${lo} – ${hi} kg</text></g>`;
    w.svg.innerHTML=s;w.read.innerHTML=readRow([['Carico alare',f1(cl)+' kg/m²',RED],['Fattore di carico',f1(g)+' g'],['In virata la vela regge',f0(P*g)+' kg'],['Gamma',inR?'dentro':'fuori!',inR?OK:RED]]);};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.svergola=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'f',[['0','Freni rilasciati'],['1','Freni tirati']],'0'),true);let fr=0;
  const draw=()=>{const ic=fr?13:7,ie=fr?16:4.5;let g=`<text x="20" y="40" class="wl" fill="${MUTED}">CENTRO</text>`+foil(110,60,170,ic-4,'url(#lv-foilL)',{stroke:'#b9564e'})+`<text x="300" y="60" class="wl" fill="${INK}">${ic}°</text>`;
    g+=`<text x="20" y="140" class="wl" fill="${MUTED}">ESTREMITÀ</text>`+foil(140,160,110,ie-4,ie>15?RED:'url(#lv-foilL)',{stroke:'#b9564e',t:.11})+`<text x="300" y="160" class="wl" fill="${ie>15?RED:INK}">${ie}°${ie>15?' vicino allo stallo':''}</text>`;
    g+=`<line x1="20" y1="60" x2="340" y2="60" stroke="${SKY}" stroke-dasharray="5 5"/><line x1="20" y1="160" x2="340" y2="160" stroke="${SKY}" stroke-dasharray="5 5"/><text x="20" y="210" class="wl" fill="${SKY}">--- vento relativo</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Incidenza al centro',ic+'°'],['Alle estremità',ie+'°',RED],['Stallano prima',fr?'le estremità':'—']]);};
  wireSeg(w,id+'f',v=>{fr=+v;draw()});draw();
};

W.assi=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'a',[['imb','Imbardata'],['rol','Rollio'],['bec','Beccheggio']],'imb'),true);let ax='imb';
  loop(el,(dt,t)=>{const s=Math.sin(t*2)*(reduce()?0:1);let g='';
    if(ax==='imb'){g+=`<line x1="180" y1="10" x2="180" y2="210" stroke="${RED}" stroke-width="2" stroke-dasharray="6 4"/><g transform="translate(180 0) scale(${Math.cos(s*.6)} 1) translate(-180 0)">${arcWing(180,190,140,110,13,i=>i<6?'url(#lv-foil)':'#d48f88',{thick:20})}</g>${pilotFront(180,170,.9)}`}
    if(ax==='rol'){g+=`<circle cx="180" cy="110" r="5" fill="${RED}"/><text x="190" y="104" class="wl" fill="${RED}">asse longitudinale (verso di te)</text><g transform="rotate(${s*18} 180 110)">${arcWing(180,190,140,110,13,()=>'url(#lv-foil)',{thick:20})}${pilotFront(180,170,.9)}</g>`}
    if(ax==='bec'){g+=`<line x1="20" y1="70" x2="340" y2="70" stroke="${RED}" stroke-width="2" stroke-dasharray="6 4"/><g transform="rotate(${s*14} 180 150)">${foil(120,70,120,s*10,'url(#lv-foil)',{stroke:'#b9564e'})}<line x1="160" y1="72" x2="180" y2="170" stroke="${INK}" stroke-width=".8"/><line x1="220" y1="74" x2="180" y2="170" stroke="${INK}" stroke-width=".8"/>${(LASTW=null,pilotFront(180,180,.9))}</g>`}
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Movimento',{imb:'imbardata: la vela gira a destra e sinistra',rol:'rollio: la vela si inclina su un fianco',bec:'beccheggio: la vela va avanti e indietro'}[ax]],['Asse',{imb:'verticale',rol:'longitudinale',bec:'trasversale'}[ax],RED]]);});
  wireSeg(w,id+'a',v=>ax=v);
};

W.pendolo=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['rol','Di fronte (rollio)'],['bec','Di lato (beccheggio)']],'rol')+`<button class="btn primary small" type="button" id="${id}-go">Raffica</button>`+`<label class="wg-check"><input type="checkbox" id="${id}-p"> Il pilota accompagna con i comandi</label>`,true);let m='rol',th=0,om=0;
  loop(el,dt=>{const damp=w.q('#'+id+'-p').checked?2.2:.45;om+=(-9*Math.sin(th)-damp*om)*dt;th+=om*dt;
    const L=130,px=180,py=40,bx=px+Math.sin(th)*L,by=py+Math.cos(th)*L;let g=`<line x1="${px}" y1="${py}" x2="${px}" y2="${py+L+20}" stroke="${MUTED}" stroke-dasharray="5 5"/>`;
    g+=m==='rol'?`<g transform="rotate(${-th/D*.5} ${px} ${py+60})">${arcWing(px,py+60,70,110,11,()=>'url(#lv-foil)',{thick:14})}</g>`:foil(px-55,py-6,110,-th/D*.4,'url(#lv-foil)',{stroke:'#b9564e'});
    g+=`<line x1="${px-30}" y1="${py+4}" x2="${bx}" y2="${by}" stroke="${INK}" stroke-width=".8"/><line x1="${px+30}" y1="${py+4}" x2="${bx}" y2="${by}" stroke="${INK}" stroke-width=".8"/>`+(LASTW=null,pilotFront(bx,by+8,1));
    g+=arrow(bx,by+30,bx,by+80,NAVY,3,'peso',bx+6,by+70);
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Oscillazione',f0(Math.abs(th)/D)+'°',RED],['Tende a','tornare sotto la vela']]);});
  wireSeg(w,id+'m',v=>m=v);w.q('#'+id+'-go').onclick=()=>{om=1.3};
};

W.imbardata=el=>{const id='w'+(++uid);
  const w=frame(el,'',`<button class="btn primary small" type="button" id="${id}-go">Raffica di lato</button>`,true);let wind=0,yaw=0;
  loop(el,dt=>{yaw+=(wind-yaw)*Math.min(1,dt*1.4);const rel=wind-yaw,cx=180,cy=120;let g='';
    for(let i=0;i<5;i++){const y=30+i*40,a=wind*D;g+=arrow(20+Math.sin(a)*30,y,20+Math.sin(a)*30+Math.cos(a)*40*0+60*Math.cos(a)-0,y-Math.sin(a)*60,SKY,2.5)}
    g+=`<g transform="rotate(${-yaw} ${cx} ${cy})"><path d="M${cx-115} ${cy-6} Q${cx} ${cy-26} ${cx+115} ${cy-6} Q${cx+112} ${cy+8} ${cx+100} ${cy+12} Q${cx} ${cy+34} ${cx-100} ${cy+12} Q${cx-112} ${cy+8} ${cx-115} ${cy-6}Z" fill="url(#lv-foil)" stroke="#b9564e"/><line x1="${cx}" y1="${cy+20}" x2="${cx}" y2="${cy+70}" stroke="${INK}" stroke-width=".8"/><circle cx="${cx}" cy="${cy+74}" r="6" fill="${NAVY}"/><text x="${cx}" y="${cy-30}" text-anchor="middle" class="wl" fill="${MUTED}">bordo d’attacco</text>`;
    const Lw=k=>30*(1+k*rel/35);g+=arrow(cx-60,cy,cx-60,cy-Lw(-1),OK,4,'portanza',cx-110,cy-Lw(-1)-4)+arrow(cx+60,cy,cx+60,cy-Lw(1),OK,4)+`</g>`;
    g+=`<text x="${cx}" y="210" text-anchor="middle" class="wl" fill="${MUTED}">vista dall’alto · il vento arriva da sinistra</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Vento relativo',Math.abs(rel)<1?'frontale':'di lato'],['La vela',Math.abs(rel)<1?'è allineata':'ruota verso il vento',RED]]);});
  w.q('#'+id+'-go').onclick=()=>{wind=wind?0:30};
};

W.tesa=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'a','Angolo d’incidenza',1,12,1,7)+`<label class="wg-check"><input type="checkbox" id="${id}-c" checked> Mostra le componenti orizzontali</label>`,true);
  const draw=()=>{const a=+w.q('#'+id+'a').value,comp=w.q('#'+id+'-c').checked;w.q('#'+id+'a-o').textContent=a+'°';const k=a/7,low=a<3;
    let g=arcWing(180,200,140,(low?96:120),15,i=>low&&(i<2||i>12)?'#c9a7a3':'url(#lv-wing)',{thick:20});
    for(let i=0;i<15;i++){const ang=(-60+(i+.5)*8)*D;const x=180+Math.sin(ang)*140,y=200-Math.cos(ang)*140,L=26*k;
      g+=arrow(x,y,x+Math.sin(ang)*L,y-Math.cos(ang)*L,NAVY,2);if(comp&&Math.abs(ang)>.3)g+=arrow(x+Math.sin(ang)*L,y-Math.cos(ang)*L,x+Math.sin(ang)*L+Math.sin(ang)*L*.8,y-Math.cos(ang)*L,RED,2)}
    g+=pilotFront(180,190,.9);if(low)g+=`<text x="180" y="20" text-anchor="middle" class="wl" fill="${RED}">INCIDENZA BASSA: LE ESTREMITÀ POSSONO CHIUDERSI</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Pressione interna',a<3?'scarsa':a<6?'sufficiente':'buona',a<3?RED:OK],['Componenti orizzontali',comp?'tirano le metà verso l’esterno':'—']]);};
  w.qa('input').forEach(i=>i.oninput=i.onchange=draw);draw();
};
})();
/* ---------- capitolo 4: tecnica di pilotaggio ---------- */
(()=>{
const {arrow,glider,frame,rng,seg,wireSeg,readRow,loop,f0,f1}=WGH;const W=WG;let uid=3000;
const D=Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const RED='var(--sc-red)',NAVY='var(--sc-navy)',SKY='var(--sc-sky)',MUTED='var(--muted)',LINE='var(--line)',INK='var(--ink)',OK='var(--ok)',WARN='#c98a00';
const chips=(id,items,on)=>`<div class="wg-chips" id="${id}">${items.map(([k,l])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${k===on}">${l}</button>`).join('')}</div>`;
function wireChips(w,id,cb){const g=w.q('#'+id);g.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v)}}
const chk=(id,l,on)=>`<label class="wg-check"><input type="checkbox" id="${id}"${on?' checked':''}> ${l}</label>`;
const BG=ART.sky(),GRASS='url(#lv-grass)',GRASS2='#6f9f52';
const tl=(x,y,t,c=MUTED,a='start')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="wl" fill="${c}">${t}</text>`;
const tree=(x,y,s=1)=>ART.tree(x,y,s);
const house=(x,y)=>ART.house(x,y);
const person=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s*.85})">${ART.pilotStand(0,false,0)}</g>`;
const verdict=(ok,t)=>`<p class="wg-def"><strong style="color:${ok===true?'var(--ok)':ok===false?'var(--sc-red)':WARN}">${ok===true?'✓ ':ok===false?'✗ ':'! '}</strong>${t}</p>`;
/* vela vista di fronte, semplice */
const wingFront=(cx,cy,span=120,col,edge)=>ART.wingFront(cx,cy,span,col&&col!=='#e8b4b0'?{fill:col}:{});
const vtop=(x,y,rot,s=1,col)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-22 2Q0 -8 22 2L20 6Q0 -2 -20 6Z" fill="${col||'url(#lv-wing)'}"/><path d="M-12 0L-11 5M-4 -2.6L-4 3M4 -2.6L4 3M12 0L11 5" stroke="#7a1e14" stroke-width=".6" opacity=".5"/><circle cy="10" r="3.2" fill="#f2b33d"/><circle cy="10" r="1.6" fill="#1f4e79"/></g>`;
const sock=(x,y,dir,k)=>{/* dir: gradi verso cui soffia (0 = su), k 0..1 */const L=8+k*22,dr=(1-k)*14;return `<g transform="translate(${x} ${y}) rotate(${dir})"><line x1="0" y1="0" x2="0" y2="0" /><path d="M-5 0L5 0L${3} ${-L}L${-3} ${-L}Z" transform="rotate(${dr})" fill="#e86b3a" stroke="#fff" stroke-width=".8"/><circle r="2.5" fill="${INK}"/></g>`};

/* ===== 4A · Prima di volare ===== */
W.pendio=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'p','Pendenza',5,45,1,22)+rng(id+'v','Vento frontale',0,40,1,10)+chk(id+'o','Ostacoli davanti (alberi, cavi)')+chk(id+'s','Spazio per correre e fermarsi',true),true);
  const draw=()=>{const p=+w.q('#'+id+'p').value,v=+w.q('#'+id+'v').value,ob=w.q('#'+id+'o').checked,sp=w.q('#'+id+'s').checked;
    w.q('#'+id+'p-o').textContent=p+'°';w.q('#'+id+'v-o').textContent=v+' km/h';
    const x0=30,y0=70,y=x=>y0+Math.tan(p*D)*(x-x0);const ye=Math.min(215,y(360));
    let g=BG+`<path d="M0 ${y0}H${x0}L360 ${y(360)}V220H0Z" fill="${GRASS}"/>`;
    for(let i=0;i<Math.round(v/6);i++){const yy=40+i*16;g+=arrow(345,yy,345-18-v*1.6,yy+Math.tan(p*D)*-6,'#2f6f97',2.5)}
    g+=person(70,y(70)+1,1.5)+`<path d="M${x0-20} ${y0-2}Q${x0-10} ${y0-14} ${x0} ${y0-2}" fill="${RED}" opacity=".85"/>`;
    if(ob){g+=tree(200,y(200)+2,1.2)+tree(230,y(230)+2,1.1)+`<line x1="150" y1="${y(150)-40}" x2="330" y2="${y(330)-40}" stroke="${INK}" stroke-width="1.2"/>`}
    g+=`<path d="M${x0+40} ${y0}A40 40 0 0 1 ${x0+40*Math.cos(p*D)} ${y0+40*Math.sin(p*D)}" fill="none" stroke="${NAVY}"/>`+tl(x0+46,y0+12+p*.3,p+'°',NAVY);
    w.svg.innerHTML=g;
    let ok=true,t=[];if(p<10){ok=null;t.push('pendio poco inclinato: servirà una corsa lunga e decisa')}else if(p>35){ok=false;t.push('troppo ripido: difficile gonfiare, controllare la vela e fermarsi se qualcosa va storto')}else t.push('pendenza adatta: la vela si stacca dopo pochi passi');
    if(v>25){ok=false;t.push('vento troppo forte per un allievo')}else if(v>15&&ok)ok=null,t.push('vento sostenuto: serve una buona tecnica di gonfiaggio');
    if(ob){ok=false;t.push('ostacoli davanti alla traiettoria di decollo')}if(!sp){ok=false;t.push('nessuno spazio per interrompere il decollo')}
    w.read.innerHTML=verdict(ok,t.join('; ')+'.')};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.campo=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'l','Lunghezza del prato',40,300,10,150)+`<div class="wg-chips">${chk(id+'a','Alberi ai bordi')}${chk(id+'c','Linea elettrica')}${chk(id+'h','Case vicine')}${chk(id+'t','Terreno in pendenza')}</div>`,true);
  const draw=()=>{const L=+w.q('#'+id+'l').value,a=w.q('#'+id+'a').checked,c=w.q('#'+id+'c').checked,h=w.q('#'+id+'h').checked,t=w.q('#'+id+'t').checked;w.q('#'+id+'l-o').textContent=L+' m';
    const fw=L*.9,fh=90,x0=180-fw/2,y0=60;
    let g=`<rect width="360" height="220" fill="#b7d39a"/><rect x="${x0}" y="${y0}" width="${fw}" height="${fh}" fill="${GRASS}" stroke="#fff" stroke-dasharray="5 4"/>`;
    if(t)g+=`<path d="M${x0} ${y0+fh}L${x0+fw} ${y0}" stroke="#fff" opacity=".4" stroke-width="10"/>`+tl(x0+8,y0+fh-8,'pendenza',INK);
    if(a)for(let i=0;i<6;i++)g+=tree(x0-14+(i%2)*(fw+28),y0+18+Math.floor(i/2)*32,.9);
    if(h)g+=house(x0+fw+30,y0+fh+30)+house(x0+fw+60,y0+fh+18);
    if(c)g+=`<line x1="0" y1="${y0+fh+28}" x2="360" y2="${y0+fh+8}" stroke="${INK}" stroke-width="1.5"/><line x1="0" y1="${y0+fh+33}" x2="360" y2="${y0+fh+13}" stroke="${INK}" stroke-width="1.5"/>`+tl(300,y0+fh+30,'cavi',INK);
    g+=sock(x0+fw-14,y0+14,-90,.6)+tl(x0+fw/2,y0-8,L+' m',NAVY,'middle');
    w.svg.innerHTML=g;
    let ok=true,m=[];if(L<80){ok=false;m.push('prato troppo corto per i primi voli')}else if(L<130){ok=null;m.push('prato utilizzabile, ma lascia poco margine agli errori')}else m.push('prato ampio: c’è margine per gli errori di valutazione');
    if(c){ok=false;m.push('i cavi elettrici sono tra gli ostacoli più pericolosi: difficili da vedere')}if(a&&ok)ok=null;if(a)m.push('gli alberi accorciano il prato utile e creano turbolenza sottovento');if(h)m.push('case vicine: rotori e poco spazio in caso di errore');if(t)m.push('pendenza: meglio atterrare risalendo il pendio, non scendendo');
    w.read.innerHTML=verdict(ok,m.join('; ')+'.')};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.preparazione=el=>{const id='w'+(++uid);
  const S=[['1','Stendi'],['2','Bordo d’attacco'],['3','Cordini'],['4','Bretelle']];
  const T={'1':'Stendi la vela sull’estradosso, aperta a <strong>ferro di cavallo</strong> (arco), con il centro più lontano da te delle estremità.',
    '2':'Il <strong>bordo d’attacco</strong> deve essere libero e con le bocche aperte verso l’alto: niente pieghe, sassi o erba dentro i cassoni.',
    '3':'Separa i cordini fila per fila, dalle <strong>A</strong> (davanti) alle <strong>D</strong> e ai freni: nessun nodo, nessun cordino sopra la vela.',
    '4':'Le <strong>bretelle</strong> sono dritte, non girate, i moschettoni chiusi e le maniglie dei freni al loro posto.'};
  const w=frame(el,'',seg(id+'s',S,'1'),true);let st='1';
  const draw=()=>{const s=+st;let g=`<rect width="360" height="220" fill="#b7d39a"/>`;
    /* vela vista dall'alto a ferro di cavallo */
    const cx=180,cy=210,R1=170,R2=135;const a0=-62*D,a1=62*D;const P=(R,a)=>[cx+Math.sin(a)*R,cy-Math.cos(a)*R];
    let d='M'+P(R1,a0).join(' ');for(let i=1;i<=24;i++)d+='L'+P(R1,a0+(a1-a0)*i/24).join(' ');for(let i=24;i>=0;i--)d+='L'+P(R2,a0+(a1-a0)*i/24).join(' ');
    g+=`<path d="${d}Z" fill="#f26b3a" stroke="${s===1?RED:'#b9564e'}" stroke-width="${s===1?3:1}"/>`;
    for(let i=1;i<12;i++){const a=a0+(a1-a0)*i/12;g+=`<line x1="${P(R2,a)[0]}" y1="${P(R2,a)[1]}" x2="${P(R1,a)[0]}" y2="${P(R1,a)[1]}" stroke="#9a2f22" stroke-width=".7"/>`}
    let e='M'+P(R2,a0).join(' ');for(let i=1;i<=24;i++)e+='L'+P(R2,a0+(a1-a0)*i/24).join(' ');
    if(s===2)g+=`<path d="${e}" fill="none" stroke="${RED}" stroke-width="5"/>`;
    const rows=[['A',RED],['B',NAVY],['C','#2f6f97'],['D','#7a5aa0']];
    for(let r=0;r<4;r++)for(let i=0;i<7;i++){const a=a0+(a1-a0)*(i+.5)/7;const q=P(R2-2-r*0,a);const px=cx+(r-1.5)*6,py=195;g+=`<line x1="${q[0]}" y1="${q[1]+r*3}" x2="${px}" y2="${py}" stroke="${s===3?rows[r][1]:INK}" stroke-width="${s===3?1:.5}" opacity="${s===3?.9:.35}"/>`}
    g+=person(cx,215,.8)+`<rect x="${cx-12}" y="180" width="6" height="18" fill="${s===4?RED:NAVY}"/><rect x="${cx+6}" y="180" width="6" height="18" fill="${s===4?RED:NAVY}"/>`;
    if(s===3)g+=rows.map((r,i)=>tl(14,30+i*14,'fila '+r[0],r[1])).join('');
    g+=tl(cx,26,'VISTA DALL’ALTO',MUTED,'middle');
    w.svg.innerHTML=g;w.read.innerHTML=`<p class="wg-def">${T[st]}</p>`};
  wireSeg(w,id+'s',v=>{st=v;draw()});draw();
};

W.pettorale=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'p','Distanza tra i moschettoni (pettorale)',36,52,1,44),true);let ph=0;
  loop(el,(dt,t)=>{const p=+w.q('#'+id+'p').value;w.q('#'+id+'p-o').textContent=p+' cm';ph+=dt;
    const k=(p-36)/16,amp=(4+k*10)*Math.sin(ph*1.6)*Math.max(.3,Math.sin(ph*.4)**2);
    let g=BG+`<g transform="rotate(${amp} 180 170)">`+wingFront(180,60,170)+`<g stroke="${INK}" stroke-width=".7" opacity=".6"><line x1="98" y1="62" x2="${180-p*.55}" y2="150"/><line x1="140" y1="40" x2="${180-p*.55}" y2="150"/><line x1="262" y1="62" x2="${180+p*.55}" y2="150"/><line x1="220" y1="40" x2="${180+p*.55}" y2="150"/></g></g>`;
    g+=`<rect x="${180-p*.55}" y="150" width="${p*1.1}" height="5" rx="2" fill="${RED}"/><g transform="translate(180 168) scale(2.2)">${ART.pilotFront(0)}</g>`+tl(180,205,p+' cm',RED,'middle');
    w.svg.innerHTML=g;
    w.read.innerHTML=readRow([['Pettorale',p<41?'chiuso':p>47?'aperto':'medio'],['La vela',p<41?'più stabile, si sente meno':p>47?'più reattiva al peso, si muove di più':'equilibrio tra stabilità e sensibilità']]);
  });
};

W.impugnatura=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['f','Decollo frontale'],['r','Decollo rovescio']],'f'),true);let m='f';
  const draw=()=>{let g=BG+`<rect y="185" width="360" height="35" fill="${GRASS}"/>`;
    if(m==='f'){g+=wingFront(180,40,200,'#f26b3a')+tl(180,22,'vela dietro di te',MUTED,'middle');
      g+=`<g transform="translate(180 146) scale(2.6)">${ART.pilotFront(0)}</g>`;
      
      g+=`<line x1="162" y1="120" x2="105" y2="48" stroke="${RED}" stroke-width="2"/><line x1="198" y1="120" x2="255" y2="48" stroke="${RED}" stroke-width="2"/>`+tl(70,115,'bretelle A',RED)+tl(240,118,'bretelle A',RED);
      g+=`<circle cx="162" cy="121" r="5" fill="#f2b33d" opacity=".9"/><circle cx="198" cy="121" r="5" fill="#f2b33d" opacity=".9"/>`+tl(180,205,'freni in mano, A tra pollice e indice',INK,'middle')}
    else{g+=wingFront(180,40,200,'#f26b3a')+tl(180,22,'vela davanti a te',MUTED,'middle');
      g+=`<g transform="translate(180 146) scale(2.6)">${ART.pilotFront(0)}</g>`;
      
      g+=`<path d="M162 120L255 48M198 120L105 48" stroke="${RED}" stroke-width="2"/>`+tl(180,86,'bretelle incrociate',RED,'middle');
      g+=`<circle cx="162" cy="121" r="5" fill="#f2b33d" opacity=".9"/><circle cx="198" cy="121" r="5" fill="#f2b33d" opacity=".9"/>`+tl(180,205,'una mano sulle A, l’altra sulle bretelle posteriori',INK,'middle')}
    w.svg.innerHTML=g;
    w.read.innerHTML=`<p class="wg-def">${m==='f'?'<strong>Frontale:</strong> dai le spalle alla vela. Le maniglie dei freni restano sempre nelle mani; le bretelle anteriori si tengono con braccia aperte e leggermente indietro, senza tirarle in basso.':'<strong>Rovescio:</strong> guardi la vela e la controlli mentre sale. Le bretelle sono incrociate: prima di girarti ricordati da che parte devi ruotare per scioglierle.'}</p>`};
  wireSeg(w,id+'m',v=>{m=v;draw()});draw();
};

W.checklist=el=>{const id='w'+(++uid);
  const items=[['pil','Pilota: casco allacciato, cosciali e pettorale chiusi, emergenza al suo posto'],['bre','Bretelle e cordini: dritti, liberi, moschettoni chiusi, freni in mano'],['vel','Vela: aperta ad arco, bordo d’attacco libero'],['ven','Vento: direzione e intensità adatte'],['spa','Spazio: davanti libero, nessuno in decollo o in volo vicino']];
  const w=frame(el,'',items.map(([k,l])=>chk(id+k,l)).join(''),true);
  const draw=()=>{const on=items.map(([k])=>w.q('#'+id+k).checked);const n=on.filter(Boolean).length;
    let g=BG;const cx=180,cy=110,R=70;g+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${LINE}" stroke-width="14"/>`;
    on.forEach((o,i)=>{const a1=(-90+i*72+3)*D,a2=(-90+(i+1)*72-3)*D;g+=`<path d="M${cx+Math.cos(a1)*R} ${cy+Math.sin(a1)*R}A${R} ${R} 0 0 1 ${cx+Math.cos(a2)*R} ${cy+Math.sin(a2)*R}" fill="none" stroke="${o?OK:'#cfd8de'}" stroke-width="14"/>`;
      const am=(-90+i*72+36)*D;g+=tl(cx+Math.cos(am)*(R+26),cy+Math.sin(am)*(R+26)+4,['PILOTA','BRETELLE','VELA','VENTO','SPAZIO'][i],o?OK:MUTED,'middle')});
    g+=`<text x="${cx}" y="${cy+10}" text-anchor="middle" class="wl wbig" fill="${n===5?OK:INK}" style="font-size:30px">${n}/5</text>`;
    w.svg.innerHTML=g;w.read.innerHTML=verdict(n===5?true:null,n===5?'Controlli completi: puoi gonfiare.':'Mancano '+(5-n)+' controlli: non partire finché non sono tutti fatti.')};
  w.qa('input').forEach(i=>i.onchange=draw);draw();
};

/* ===== 4B · Il decollo ===== */
W.posizione=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'d','Distanza dalla vela',0,100,5,55),true);
  const draw=()=>{const d=+w.q('#'+id+'d').value;w.q('#'+id+'d-o').textContent=d<35?'troppo vicino':d>75?'troppo lontano':'giusta';
    const px=110+d*1.5,wx=330;let g=BG+`<rect y="170" width="360" height="50" fill="${GRASS}"/>`;
    g+=`<path d="M${wx-110} 170Q${wx-55} 150 ${wx} 168L${wx} 172L${wx-110} 172Z" fill="#f26b3a" stroke="#b9564e"/>`;
    const sag=d<35?24:d>75?-2:4,col=d>75?RED:d<35?WARN:OK;
    g+=`<path d="M${px} 150Q${(px+wx-100)/2} ${160+sag} ${wx-100} 168" fill="none" stroke="${col}" stroke-width="1.6"/><path d="M${px} 150Q${(px+wx-40)/2} ${158+sag} ${wx-40} 162" fill="none" stroke="${col}" stroke-width="1.2"/>`;
    g+=person(px,170,1.1)+tl(20,30,d<35?'cordini molli: la vela parte storta':d>75?'cordini già tesi: strattone e vela che si alza a scatti':'cordini appena in tensione: vela pronta',col);
    w.svg.innerHTML=g;w.read.innerHTML=verdict(d>=35&&d<=75?true:false,d<35?'Sei troppo vicino: i cordini toccano terra e la vela salirà in modo disordinato.':d>75?'Sei troppo lontano: tiri la vela prima di correre e rischi di trascinarla.':'Posizione corretta: al centro della vela, con i cordini appena in tensione.')};
  w.q('#'+id+'d').oninput=draw;draw();
};

W.gonfiaggio=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['p','In piano'],['s','In pendenza']],'p')+`<button type="button" class="btn primary small" id="${id}-go">Gonfia</button>`,true);let m='p',th=0,run=false;
  const go=()=>{th=0;run=true};
  loop(el,dt=>{const s0=m==='s'?28:0;if(run){th=Math.min(90,th+dt*(th<20?25:55));if(th>=90)run=false}
    const px=170,py=165,slope=m==='s'?.28:0,gy=x=>py+(x-px)*slope*-1;
    let g=BG+`<path d="M0 ${gy(0)+5}L360 ${gy(360)+5}V220H0Z" fill="${GRASS}"/>`;
    const a=(s0+(90-s0)*th/90)*D,R=110,wx=px+Math.cos(a)*R*-1+(1-th/90)*0,wy=py-30-Math.sin(a)*R+(th<1?0:0);
    const hx=px-Math.cos(a)*R,hy=py-35-Math.sin(a)*(R-10);
    g+=`<path d="M${px-112} ${py-35-112*.0}A112 112 0 0 1 ${px} ${py-147}" fill="none" stroke="${LINE}" stroke-dasharray="4 4"/>`;
    g+=`<g transform="translate(${hx} ${hy}) rotate(${-90+a/D})"><path d="M-11 -33Q9 0 -11 33Q-2 0 -11 -33Z" fill="url(#lv-wingS)"/></g><line x1="${hx}" y1="${hy}" x2="${px}" y2="${py-25}" stroke="${INK}" stroke-width=".8"/>`;
    g+=person(px,py,1.1)+tl(px-150,30,f0(s0+(90-s0)*th/90)+'°',NAVY)+tl(px-150,46,m==='s'?'in pendenza la vela parte già sollevata':'in piano: arco di 90°',NAVY);
    w.svg.innerHTML=g;
    const ph=th<5?'vela a terra':th<35?'fase di carico: la vela si riempie':th<80?'risalita: accompagni con le A':'vela sopra la testa: controlla e corri';
    w.read.innerHTML=readRow([['Fase',ph],['Angolo',f0(s0+(90-s0)*th/90)+'°']]);
  });
  wireSeg(w,id+'m',v=>{m=v;th=0;run=false});w.q('#'+id+'-go').onclick=go;
};

W.correzioni=el=>{const id='w'+(++uid);
  const P={dx:['Vela spostata a destra','Spostati sotto la vela, verso destra, e frena poco a sinistra. Prima ti rimetti sotto, poi corri.'],ar:['Vela arretrata','Continua a spingere con le A e corri in avanti: la vela non è ancora salita sopra la testa.'],su:['La vela ti supera','Frena in modo deciso ma dosato su entrambi i lati per fermarla sopra di te.'],ch:['Cassone chiuso','Piccola pompata sul freno del lato chiuso mantenendo la direzione. Se non si riapre, interrompi il decollo.']};
  const w=frame(el,'',chips(id+'c',Object.entries(P).map(([k,v])=>[k,v[0]]),'dx'),true);let on='dx';
  const draw=()=>{let g=BG+`<rect y="180" width="360" height="40" fill="${GRASS}"/>`;const px=180,py=180;
    if(on==='dx'){g+=`<g transform="rotate(28 ${px} ${py})">${wingFront(px,60,170)}</g>`+arrow(px,195,px+50,195,OK,3,'tu',px+56,199)}
    if(on==='ar'){g+=`<g transform="translate(-60 40) rotate(-35 ${px} 60)">${wingFront(px,60,170)}</g>`+arrow(px,195,px+60,195,OK,3,'corri',px+66,199)}
    if(on==='su'){g+=`<g transform="translate(70 30) rotate(30 ${px} 60)">${wingFront(px,60,170)}</g>`+arrow(px-20,130,px-20,165,OK,3,'freni',px-14,160)}
    if(on==='ch'){g+=wingFront(px,60,170)+`<path d="M${px+55} 46Q${px+75} 60 ${px+85} 60L${px+78} 64Q${px+70} 62 ${px+55} 52Z" fill="#b9564e"/>`+tl(px+90,40,'chiusura',RED)}
    g+=`<g stroke="${INK}" stroke-width=".6" opacity=".4"><line x1="${px-60}" y1="70" x2="${px}" y2="155"/><line x1="${px+60}" y1="70" x2="${px}" y2="155"/></g>`+person(px,py,1.1);
    w.svg.innerHTML=g;w.read.innerHTML=`<p class="wg-def"><strong>${P[on][0]}:</strong> ${P[on][1]}</p>`};
  wireChips(w,id+'c',v=>{on=v;draw()});draw();
};

W.corsa=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Vento (negativo = alle spalle)',-10,25,1,0)+rng(id+'d','Velocità all’aria per decollare',20,30,1,25),true);
  const draw=()=>{const v=+w.q('#'+id+'v').value,vd=+w.q('#'+id+'d').value,c=vd-v;w.q('#'+id+'v-o').textContent=(v<0?'alle spalle ':v>0?'frontale ':'')+Math.abs(v)+' km/h';w.q('#'+id+'d-o').textContent=vd+' km/h';
    const sc=6;let g=BG+`<rect y="170" width="360" height="50" fill="${GRASS}"/>`;
    const bar=(y,val,col,lab)=>`<rect x="40" y="${y}" width="${Math.max(0,val)*sc}" height="18" rx="4" fill="${col}"/>`+tl(40,y-4,lab+': '+val+' km/h',col);
    g+=bar(40,vd,NAVY,'all’aria serve')+bar(90,Math.abs(v),v>=0?'#2f6f97':WARN,v>=0?'te la dà il vento':'il vento te la toglie')+bar(140,Math.max(0,c),c>20?RED:OK,'devi correre');
    w.svg.innerHTML=g;
    w.read.innerHTML=verdict(c<=12?true:c<=20?null:false,c<=12?'Pochi passi di corsa: condizione comoda.':c<=20?'Serve una corsa lunga e decisa: non smettere troppo presto.':'Nessuno corre a '+c+' km/h: con vento alle spalle non si decolla.')};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.decvento=el=>{const id='w'+(++uid);
  const SEQ={n:['Fronte a valle, freni e A in mano','Corsa decisa: la vela sale','Controlli la vela senza fermarti','Continui a correre fino a staccarti'],s:['Di fronte alla vela, bretelle incrociate','Gonfiaggio dolce, avanzi verso la vela','Freni per fermarla sopra di te','Ti giri e bastano pochi passi']};
  const w=frame(el,'',seg(id+'m',[['n','Vento nullo'],['s','Vento sostenuto']],'n'),true);let m='n',k=0,acc=0;
  loop(el,dt=>{acc+=dt;if(acc>1.6){acc=0;k=(k+1)%4}const s=SEQ[m];
    let g=BG+`<rect y="170" width="360" height="50" fill="${GRASS}"/>`;
    for(let i=0;i<4;i++){const x=45+i*90,on=i===k,a=[5,40,85,90][i];
      g+=`<rect x="${x-40}" y="20" width="80" height="140" rx="8" fill="${on?'#fff':'rgba(255,255,255,.35)'}" stroke="${on?RED:LINE}" stroke-width="${on?2:1}"/>`;
      const hx=x-Math.cos(a*D)*38*(m==='s'?-1:1),hy=130-Math.sin(a*D)*55;
      g+=`<line x1="${hx}" y1="${hy}" x2="${x}" y2="128" stroke="${INK}" stroke-width=".6"/><ellipse cx="${hx}" cy="${hy}" rx="${a>60?20:8}" ry="${a>60?6:14}" fill="${RED}" opacity="${on?1:.5}"/>`+person(x+(m==='n'&&i>0?i*3:0),150,.8);
      g+=tl(x,182,(i+1)+'',on?RED:MUTED,'middle')}
    w.svg.innerHTML=g;w.read.innerHTML=`<p class="wg-def"><strong>${k+1}.</strong> ${s[k]}</p>`});
  wireSeg(w,id+'m',v=>{m=v;k=0;acc=0});
};

W.distacco=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'b','Freni al distacco',0,60,5,20)+chk(id+'a','Mi aggrappo alle bretelle')+chk(id+'s','Mi siedo subito'),true);let x=0;
  loop(el,dt=>{const b=+w.q('#'+id+'b').value,ag=w.q('#'+id+'a').checked,si=w.q('#'+id+'s').checked;w.q('#'+id+'b-o').textContent=b+'%';
    x=(x+dt*60)%330;const gy=X=>120+(X-20)*.35;
    let g=BG+`<path d="M0 120L20 120L360 ${gy(360)}V220H0Z" fill="${GRASS}"/>`;
    const good=b>=10&&b<=30;const lift=good?1:b<10?.45:.2;
    const py=X=>{const t=Math.max(0,X-60);return Math.min(gy(X)-2,120-2+ (X-20)*.35 - t*lift*.55 + (b>30? Math.max(0,X-140)*.6:0))};
    let d='M20 118';for(let X=20;X<=340;X+=10)d+=`L${X} ${py(X)}`;g+=`<path d="${d}" fill="none" stroke="${good?OK:RED}" stroke-width="2" stroke-dasharray="6 4"/>`;
    const X=20+x,Y=py(X);g+=glider(X,Y,.9,0);
    if(ag||si)g+=tl(200,30,ag?'bretelle tirate: la vela si chiude o rallenta':'seduto troppo presto: le gambe non sono pronte',RED,'middle');
    w.svg.innerHTML=g;
    const t=ag?'Le mani restano sui freni: tirare le bretelle deforma la vela.':si?'Continua a correre finché i piedi non lasciano il suolo, poi siediti con calma.':b<10?'Pochi freni: la vela vola veloce, ti stacchi tardi e corri a lungo.':b>30?'Troppi freni: la vela rallenta, perde portanza e rischi di ricadere.':'Una piccola frenata al momento giusto trasforma la velocità in quota: distacco pulito.';
    w.read.innerHTML=verdict(!ag&&!si&&good?true:false,t)});
};

W.errori=el=>{const id='w'+(++uid);
  const E={giu:['Guarda per terra','Lo sguardo va in avanti, verso il punto in cui vuoi andare: guardando i piedi si perde la direzione e si rallenta.'],stop:['Smette di correre','Smettere quando la vela sale fa perdere la velocità all’aria: si corre finché i piedi non si staccano da soli.'],bre:['Tira le bretelle','Le mani lasciano le A appena la vela è salita e stanno sui freni, alte e simmetriche.'],tra:['Corre di traverso','Si corre nella direzione del vento e della pendenza, sotto la vela: di traverso la vela si sposta e scappa di lato.'],fre:['Frena troppo','Troppi freni in corsa fanno rallentare la vela e la riportano indietro: si frena poco e solo per correggere.']};
  const w=frame(el,'',chips(id+'c',Object.entries(E).map(([k,v])=>[k,v[0]]),'giu'),true);let on='giu';
  const draw=()=>{let g=BG+`<path d="M0 110L360 200V220H0Z" fill="${GRASS}"/>`;const px=170,py=110+150*.25;
    const rot=on==='tra'?35:0;g+=`<g transform="rotate(${rot} ${px} ${py-60})">${wingFront(px,py-110,150)}</g>`;
    g+=person(px,py,1.1);
    if(on==='giu')g+=arrow(px+6,py-24,px+20,py-4,RED,2)+tl(px+26,py-4,'sguardo',RED);
    if(on==='stop')g+=tl(px+30,py-40,'STOP',RED)+`<path d="M${px-10} ${py+4}h20" stroke="${RED}" stroke-width="3"/>`;
    if(on==='bre')g+=arrow(px-40,py-80,px-12,py-20,RED,2)+arrow(px+40,py-80,px+12,py-20,RED,2);
    if(on==='tra')g+=arrow(px,py+12,px+70,py+30,RED,3,'traiettoria',px+60,py+48);
    if(on==='fre')g+=arrow(px-30,py-30,px-30,py,RED,3)+arrow(px+30,py-30,px+30,py,RED,3);
    g+=tl(14,24,'Cosa sta sbagliando?',INK);w.svg.innerHTML=g;w.read.innerHTML=`<p class="wg-def"><strong>${E[on][0]}.</strong> ${E[on][1]}</p>`};
  wireChips(w,id+'c',v=>{on=v;draw()});draw();
};

/* ===== 4C · In volo ===== */
W.freni=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'b','Freni',0,100,5,0),true);let ph=0;
  loop(el,dt=>{const b=+w.q('#'+id+'b').value;w.q('#'+id+'b-o').textContent=b+'%';ph+=dt;
    const v=b<85?38-b*.16-(b>40?(b-40)*.12:0):18,st=b>=85;
    let g=BG;const n=Math.round(v/4);for(let i=0;i<n;i++){const y=40+((i*37)%120),x=((ph*v*4+i*90)%420)-40;g+=`<line x1="${360-x}" y1="${y}" x2="${360-x+12+v}" y2="${y}" stroke="#fff" stroke-width="2"/>`}
    const fl=b/100*30;g+=`<path d="M60 110Q70 80 150 76Q250 74 300 ${100+fl*.3}L300 ${104+fl}Q240 106 150 108Q90 112 60 110Z" fill="${st?'#c9c9c9':RED}"/>`;
    g+=tl(300,140+fl*.4,'bordo d’uscita',MUTED,'end')+`<rect x="40" y="170" width="280" height="12" rx="6" fill="${LINE}"/><rect x="40" y="170" width="${b*2.8}" height="12" rx="6" fill="${b<15?SKY:b<45?OK:b<80?WARN:RED}"/>`;
    w.svg.innerHTML=g;
    const s=b<15?'velocità di trim: aria forte sul viso, comandi leggeri':b<45?'velocità ridotta, la vela è ben in pressione: freni più duri':b<85?'molto lento: comandi duri, poco rumore d’aria. Attenzione':'stallo: la vela smette di volare';
    w.read.innerHTML=readRow([['Velocità',st?'stallo':'≈ '+f0(v)+' km/h',st?RED:NAVY],['Cosa senti',s]])});
};

W.puntofisso=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Vento frontale',0,25,1,8)+rng(id+'x','Distanza del punto',1500,3500,100,2500)+`<button type="button" class="btn primary small" id="${id}-go">Riparti</button>`,true);let t=0;
  loop(el,dt=>{const v=+w.q('#'+id+'v').value,X=+w.q('#'+id+'x').value;w.q('#'+id+'v-o').textContent=v+' km/h';w.q('#'+id+'x-o').textContent=X+' m';t=Math.min(1,t+dt*.08);
    const H=350,Va=36,E=8,Eg=E*(Va-v)/Va,reach=H*Eg;const dx=Math.min(reach,X)*t*.92,h=H-dx/Eg,dist=X-dx;
    const ang=Math.atan2(h,dist)/D,gl=Math.atan(1/Eg)/D,diff=ang-gl;
    let g=BG;const sx=x=>20+x/3600*300,sy=y=>160-y/400*130;
    g+=`<rect y="160" width="360" height="60" fill="${GRASS}"/><line x1="${sx(0)}" y1="${sy(H)}" x2="${sx(H*Eg)}" y2="${sy(0)}" stroke="${NAVY}" stroke-dasharray="5 4"/>`;
    g+=`<circle cx="${sx(X)}" cy="160" r="5" fill="${RED}"/>`+tl(sx(X),178,'punto',RED,'middle')+glider(sx(dx),sy(h),.6,0);
    /* vista del pilota */
    g+=`<rect x="232" y="12" width="118" height="92" rx="8" fill="#fff" stroke="${LINE}"/>`+tl(291,26,'COSA VEDI',MUTED,'middle')+`<line x1="242" y1="58" x2="340" y2="58" stroke="${LINE}"/><path d="M286 58h10M291 53v10" stroke="${NAVY}" stroke-width="2"/>`;
    g+=`<circle cx="291" cy="${clamp(58+diff*3.5,32,98)}" r="5" fill="${RED}"/>`;
    w.svg.innerHTML=g;const ok=reach>=X;
    w.read.innerHTML=verdict(ok?(reach>X*1.15?null:true):false,ok?(reach>X*1.15?'Il punto scende sotto il riferimento: lo superi, hai quota in più.':'Il punto resta fermo nel riferimento: ci arrivi.'):'Il punto sale verso l’orizzonte: non ci arrivi, cambia obiettivo.')});
  w.q('#'+id+'-go').onclick=()=>{t=0};
};

W.coni=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'h','Quota sul terreno',100,1000,50,500)+rng(id+'v','Vento',0,30,1,10)+rng(id+'a','Aria verticale',-2,1,.1,0),true);
  const draw=()=>{const h=+w.q('#'+id+'h').value,v=+w.q('#'+id+'v').value,a=+w.q('#'+id+'a').value;w.q('#'+id+'h-o').textContent=h+' m';w.q('#'+id+'v-o').textContent=v+' km/h';w.q('#'+id+'a-o').textContent=(a>0?'+':'')+f1(a)+' m/s';
    const Va=10,s=1.25-a;let g=`<rect width="360" height="220" fill="#b7d39a"/>`;const cx=150,cy=110,k=.018;
    if(s<=0.05){g+=`<circle cx="${cx}" cy="${cy}" r="100" fill="${SKY}" opacity=".4"/>`+tl(cx,cy-110+30,'stai salendo: il cono si allarga',NAVY,'middle')+vtop(cx,cy,0);w.svg.innerHTML=g;w.read.innerHTML=verdict(true,'Con aria che sale più di quanto scendi, guadagni quota: puoi arrivare più lontano.');return}
    const T=h/s,R=Va*T,sh=v/3.6*T;g+=`<ellipse cx="${cx+sh*k}" cy="${cy}" rx="${R*k}" ry="${R*k}" fill="${SKY}" opacity=".35" stroke="${NAVY}"/>`;
    g+=vtop(cx,cy,0)+arrow(20,20,20+v*2,20,NAVY,2.5,'vento',24,36)+tl(cx+sh*k,cy+R*k+14>210?205:cy+R*k+14,'raggiungibile',NAVY,'middle');
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Controvento',f1((R-sh)/1000)+' km'],['Sottovento',f1((R+sh)/1000)+' km'],['Tempo di volo',f0(T/60)+' min']])};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.virata=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'b','Inclinazione della vela',0,60,5,30),true);
  const draw=()=>{const b=+w.q('#'+id+'b').value;w.q('#'+id+'b-o').textContent=b+'°';const gg=1/Math.cos(b*D);
    const cx=170,cy=150;let g=BG+`<g transform="rotate(${-b} ${cx} ${cy})">${wingFront(cx,40,190)}<g stroke="${INK}" stroke-width=".7" opacity=".6"><line x1="${cx-90}" y1="44" x2="${cx}" y2="${cy}"/><line x1="${cx+90}" y1="44" x2="${cx}" y2="${cy}"/></g></g>`;
    g+=`<g transform="translate(${cx} ${cy-6}) rotate(${-b}) scale(1.6)">${ART.pilotFront(b/20)}</g>`;const L=40;
    g+=arrow(cx,cy,cx,cy+L,INK,3,'peso',cx-34,cy+L-2);if(b>0)g+=arrow(cx,cy,cx+L*Math.tan(b*D),cy,WARN,3,'centrifuga',cx+L*Math.tan(b*D)+4,cy-4);
    g+=arrow(cx,cy,cx+L*Math.tan(b*D),cy+L,RED,3.5,'peso apparente',cx+L*Math.tan(b*D)-30,cy+L+14);
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Carico','×'+f1(gg)+' g',RED],['Velocità di stallo','×'+f1(Math.sqrt(gg))],['Caduta',b<20?'quasi uguale':b<45?'aumenta':'aumenta molto']])};
  w.q('#'+id+'b').oninput=draw;draw();
};

W.deriva=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Vento',0,30,1,15)+rng(id+'d','Da dove viene il vento',0,350,10,90),true);
  const draw=()=>{const v=+w.q('#'+id+'v').value,d=+w.q('#'+id+'d').value;w.q('#'+id+'v-o').textContent=v+' km/h';w.q('#'+id+'d-o').textContent=['nord','nord-est','est','sud-est','sud','sud-ovest','ovest','nord-ovest'][Math.round(d/45)%8];
    const Va=36,k=3,cx=150,cy=175;const wx=-Math.sin(d*D)*v,wy=Math.cos(d*D)*v;/* vento soffia verso opposto alla provenienza (y verso basso positivo) */
    const ax=0,ay=-Va,gx=ax+wx,gy=ay+wy;let g=`<rect width="360" height="220" fill="#b7d39a"/>`;
    g+=arrow(cx,cy,cx+ax*k,cy+ay*k,NAVY,3,'rispetto all’aria',cx+6,cy+ay*k+8)+arrow(cx+ax*k,cy+ay*k,cx+gx*k,cy+gy*k,'#2f6f97',3,'vento',cx+gx*k+6,cy+gy*k-6)+arrow(cx,cy,cx+gx*k,cy+gy*k,RED,3.5);
    g+=vtop(cx,cy,0,1.2)+tl(cx+gx*k/2+10,cy+gy*k/2+14,'rispetto al suolo',RED);
    w.svg.innerHTML=g;const Vg=Math.hypot(gx,gy),dr=Math.atan2(gx,-gy)/D;
    w.read.innerHTML=readRow([['Velocità al suolo',f0(Vg)+' km/h',RED],['Deriva',f0(Math.abs(dr))+'° '+(dr>1?'a destra':dr<-1?'a sinistra':'')],['La vela punta','dritto in alto']])};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.viravento=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['0','Vento nullo'],['10','Debole'],['20','Forte']],'10'),true);let m=10,t=0,tr=[];
  loop(el,dt=>{t+=dt*.9;const R=34,om=1.4,Va=R*om,wpx=m*1.2;const x=60+wpx*t+R*Math.sin(om*t),y=110-R*Math.cos(om*t);
    if(x>380){t=0;tr=[]}tr.push([x,y]);if(tr.length>400)tr.shift();
    let g=`<rect width="360" height="220" fill="#b7d39a"/>`;g+=`<path d="M${tr.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${RED}" stroke-width="2"/>`;
    g+=`<circle cx="${60+wpx*t}" cy="110" r="${R}" fill="none" stroke="${NAVY}" stroke-dasharray="4 4"/>`+vtop(x,y,om*t/D+90,.7);
    if(m)g+=arrow(14,200,14+m*3,200,'#2f6f97',3,'vento',20+m*3,204);
    g+=tl(14,22,'— rispetto al suolo',RED)+tl(14,38,'- - rispetto all’aria',NAVY);w.svg.innerHTML=g;
    w.read.innerHTML=`<p class="wg-def">${m===0?'Senza vento la traccia al suolo è un cerchio, uguale a quella nell’aria.':m===10?'Il cerchio nell’aria è sempre uguale, ma il vento lo trascina: al suolo controvento la curva si stringe, a favore si allarga.':'Con vento forte la traccia al suolo diventa un ricciolo allungato: in poco tempo sei molto più sottovento.'}</p>`});
  wireSeg(w,id+'m',v=>{m=+v;t=0;tr=[]});
};

/* ===== 4D · L'atterraggio ===== */
W.manica=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'d','Da dove viene il vento',0,350,10,270)+rng(id+'v','Intensità',0,30,1,12),true);
  const draw=()=>{const d=+w.q('#'+id+'d').value,v=+w.q('#'+id+'v').value;const nm=['nord','nord-est','est','sud-est','sud','sud-ovest','ovest','nord-ovest'][Math.round(d/45)%8];w.q('#'+id+'d-o').textContent=nm;w.q('#'+id+'v-o').textContent=v+' km/h';
    let g=`<rect width="360" height="220" fill="#b7d39a"/><rect x="60" y="40" width="240" height="140" fill="${GRASS}" stroke="#fff" stroke-dasharray="5 4"/>`;
    g+=sock(180,110,d+180,clamp(v/25,0,1))+tl(330,22,'N',INK,'middle')+arrow(330,40,330,28,INK,1.5);
    const ax=Math.sin(d*D),ay=-Math.cos(d*D);g+=arrow(180-ax*-80,110-ay*-80,180-ax*-30,110-ay*-30,OK,4);
    g+=tl(180-ax*-92,110-ay*-92+4,'atterri verso il vento',OK,'middle');
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Vento da',nm],['La manica',v<4?'pende: vento quasi nullo':v<12?'si alza a metà':v<20?'quasi orizzontale':'tesa e orizzontale: vento forte'],['Finale','controvento, verso '+nm]])};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.finestra=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Vento in atterraggio',0,25,1,8)+rng(id+'x','Tua distanza dal prato',0,600,10,320)+rng(id+'h','Tua quota',0,150,5,60),true);
  const draw=()=>{const v=+w.q('#'+id+'v').value,X=+w.q('#'+id+'x').value,H=+w.q('#'+id+'h').value;w.q('#'+id+'v-o').textContent=v+' km/h';w.q('#'+id+'x-o').textContent=X+' m';w.q('#'+id+'h-o').textContent=H+' m';
    const E=8,Va=36,Eg=E*(Va-v)/Va,Lf=150;const sx=x=>250-x*.36,sy=y=>180-y*1.0;/* x = distanza prima dell'inizio prato */
    let g=BG+`<rect y="180" width="360" height="40" fill="#b7d39a"/><rect x="${sx(0)}" y="178" width="${Lf*.36}" height="6" fill="${GRASS}"/>`;
    const low=x=>x/Eg,high=x=>(x+Lf)/Eg;const P=[];for(let x=0;x<=700;x+=20)P.push([sx(x),sy(Math.min(160,low(x)))]);const Q=[];for(let x=700;x>=-Lf;x-=20)Q.push([sx(x),sy(Math.min(160,high(x)))]);
    g+=`<path d="M${P.map(p=>p.join(' ')).join('L')}L${Q.map(p=>p.join(' ')).join('L')}Z" fill="${OK}" opacity=".22"/>`;
    const inn=H>=low(X)&&H<=high(X);g+=glider(sx(X),sy(H),.6,0,inn?OK:RED)+tl(sx(0)+30,198,'prato',INK,'middle')+tl(14,24,'zona verde: la finestra',OK);
    w.svg.innerHTML=g;w.read.innerHTML=verdict(inn,inn?'Sei dentro la finestra: planando dritto arrivi nel prato.':H<low(X)?'Troppo basso: planando dritto non arrivi all’inizio del prato.':'Troppo alto: dritto andresti oltre la fine del prato, devi perdere quota prima.')};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

W.attaccoC=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['d','Circuito destro'],['s','Circuito sinistro']],'s')+seg(id+'c',[['ok','Quota giusta'],['alto','Troppo alto'],['basso','Troppo basso']],'ok'),true);let m='s',c='ok',t=0;
  loop(el,dt=>{t=(t+dt*.09)%1;const sg=m==='s'?1:-1,fx=230,fy=110;
    const base=[[60,110-sg*70],[60,110-sg*70]];
    const pts=[[40,110-sg*60],[90,110-sg*60],[200,110-sg*60],[300,110-sg*60],[300,110],[270,110],[fx-60,110]];
    const ph=['360° sulla linea d’attacco','sottovento','sottovento','base','finale','finale','atterraggio'];
    let g=`<rect width="360" height="220" fill="#b7d39a"/><rect x="${fx-130}" y="${fy-25}" width="150" height="50" fill="${GRASS}" stroke="#fff" stroke-dasharray="5 4"/>`;
    g+=sock(fx+10,fy-18,90,.5)+arrow(345,200,315,200,'#2f6f97',3,'vento',300,190);
    let path=[[40,110-sg*60]];
    if(c==='alto'){path=[[40,110-sg*60],[70,110-sg*35],[100,110-sg*60],[140,110-sg*85],[200,110-sg*60]]}else path.push([200,110-sg*60]);
    path.push([300,110-sg*60]);path.push(c==='basso'?[250,110]:[300,110]);path.push([fx-60,110]);
    const seglen=[];let tot=0;for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);seglen.push(l);tot+=l}
    g+=`<circle cx="40" cy="${110-sg*60}" r="16" fill="none" stroke="${NAVY}" stroke-dasharray="3 3"/><path d="M${path.map(p=>p.join(' ')).join('L')}" fill="none" stroke="${NAVY}" stroke-width="2" stroke-dasharray="6 4"/>`;
    let d=t*tot,i=0;while(i<seglen.length-1&&d>seglen[i]){d-=seglen[i];i++}const p0=path[i],p1=path[i+1],u=d/seglen[i];const x=p0[0]+(p1[0]-p0[0])*u,y=p0[1]+(p1[1]-p0[1])*u;
    g+=vtop(x,y,Math.atan2(p1[1]-p0[1],p1[0]-p0[0])/D+90,.7);
    const fase=i===seglen.length-1?'finale controvento':Math.abs(p1[1]-110)<1&&Math.abs(p0[1]-110)>1?'base':c==='alto'&&i<4?'esse per perdere quota':'sottovento';
    g+=tl(14,22,'fase: '+fase,RED);w.svg.innerHTML=g;
    w.read.innerHTML=`<p class="wg-def">${c==='ok'?'Arrivi sulla linea d’attacco, perdi quota con dei 360°, poi sottovento, base e finale controvento.':c==='alto'?'<strong>Troppo alto:</strong> allunghi il sottovento o fai delle esse prima della base, senza perdere di vista il prato.':'<strong>Troppo basso:</strong> accorci il circuito e anticipi la base: meglio un finale corto che non arrivare.'}</p>`});
  wireSeg(w,id+'m',v=>{m=v});wireSeg(w,id+'c',v=>{c=v;t=0});
};

W.finale=el=>{const id='w'+(++uid);
  const w=frame(el,'',`<button type="button" class="btn primary small" id="${id}-go">Rivedi l’atterraggio</button>`,true);let t=0;
  loop(el,dt=>{t=Math.min(1,t+dt*.13);const x=20+t*300;const h=t<.6?120*(1-t/.6)+30*(t/.6)*0+ (1-t/.6)*0:0;
    const H=t<.62?8-t/.62*5.5:t<.85?2.5-(t-.62)/.23*2:Math.max(0,.5-(t-.85)/.15*.5);
    const b=t<.62?5:t<.85?5+(t-.62)/.23*45:50+(t-.85)/.15*50;const y=180-H*16;
    let g=BG+`<rect y="180" width="360" height="40" fill="${GRASS}"/>`;
    g+=glider(x,y,.9,t>.85?-8:0)+`<rect x="20" y="200" width="320" height="10" rx="5" fill="${LINE}"/><rect x="20" y="200" width="${b*3.2}" height="10" rx="5" fill="${b<10?SKY:b<60?WARN:RED}"/>`+tl(20,196,'freni '+f0(b)+'%',INK);
    w.svg.innerHTML=g;
    const ph=t<.62?'mani alte: la vela ha velocità e riserva di energia':t<.85?'a 2–3 m frena in modo progressivo: la vela rallenta e si appiattisce':t<1?'a mezzo metro affonda i freni: la richiamata ti posa a terra':'a terra: un passo o due e controlla la vela';
    w.read.innerHTML=readRow([['Quota',f1(H)+' m'],['Fase',ph]])});
  w.q('#'+id+'-go').onclick=()=>{t=0};
};

W.otto=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['n','Vento nullo'],['m','Medio'],['i','Intenso'],['s','Attacco a S']],'m'),true);let m='m',t=0;
  loop(el,dt=>{t+=dt*.7;let g=`<rect width="360" height="220" fill="#b7d39a"/><rect x="210" y="70" width="130" height="80" fill="${GRASS}" stroke="#fff" stroke-dasharray="5 4"/>`;
    const lx=m==='i'?205:m==='m'?175:150;g+=`<line x1="${lx}" y1="20" x2="${lx}" y2="200" stroke="${RED}" stroke-dasharray="5 4"/>`+tl(lx-4,16,'linea d’attacco',RED,'end')+arrow(345,205,315,205,'#2f6f97',3);
    const pt=u=>{if(m==='s'){const k=(u%(2*Math.PI))/(2*Math.PI);return [80+k*140,110+48*Math.sin(u*2)]}const a=m==='n'?22:m==='m'?16:10,b=58;return [lx+a*Math.sin(u*2)*(m==='n'?1.4:1),110+b*Math.sin(u)]};
    let d='';for(let u=0;u<=6.3;u+=.1){const p=pt(u);d+=(d?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}
    g+=`<path d="${d}" fill="none" stroke="${NAVY}" stroke-width="2" stroke-dasharray="6 4"/>`;
    const p=pt(t),q=pt(t+.05);g+=vtop(p[0],p[1],Math.atan2(q[1]-p[1],q[0]-p[0])/D+90,.7);w.svg.innerHTML=g;
    w.read.innerHTML=`<p class="wg-def">${m==='n'?'<strong>Vento nullo:</strong> le virate al suolo sono larghe come in aria; stringile, oppure arretra un po’ la linea d’attacco.':m==='m'?'<strong>Vento medio:</strong> linea d’attacco leggermente arretrata, virate più larghe che con vento forte; all’ultimo puoi allargare l’ultima curva.':m==='i'?'<strong>Vento intenso:</strong> la finestra è ampia ma la penetrazione è ridotta: non arretrare oltre l’inizio del prato.':'<strong>Attacco a S:</strong> parti più indietro e fai virate come negli otto, ma avanzando un poco a ogni curva verso il prato. Utile con vento debole o nullo.'}</p>`});
  wireSeg(w,id+'m',v=>{m=v;t=0});
};

W.ripiega=el=>{const id='w'+(++uid);
  const S=[['1','Controlli'],['2','Distendi'],['3','Ripiega'],['4','Sgonfia'],['5','Arrotola']];
  const T={'1':'Controlla strappi sull’estradosso, cavi sfilacciati, maillon chiusi e il nodo dei freni ben stretto.','2':'Distendi la vela con l’estradosso verso il basso, cordini senza nodi, bretelle all’altezza del cassone centrale.','3':'Porta le estremità verso il centro, a fisarmonica, sovrapponendo i cassoni.','4':'Togli l’aria rimasta partendo dal bordo d’uscita verso il bordo d’attacco.','5':'Dal bordo d’uscita ripiega in più parti fino alla larghezza della sacca. Non lasciarla al sole più del necessario.'};
  const w=frame(el,'',seg(id+'s',S,'1'),true);let st='1';
  const draw=()=>{const s=+st;let g=`<rect width="360" height="220" fill="#b7d39a"/>`;
    const W_=s<=2?300:s===3?70:s===4?70:60,H_=s<=3?60:s===4?50:30,x=180-W_/2,y=s===5?120:70;
    if(s<=2){g+=`<path d="M${x} ${y+H_}Q180 ${y-30} ${x+W_} ${y+H_}L${x+W_-20} ${y+H_+20}Q180 ${y} ${x+20} ${y+H_+20}Z" fill="${s===1?'#f26b3a':'#c9452f'}" stroke="#b9564e"/>`}
    else{for(let i=0;i<(s===5?3:7);i++)g+=`<rect x="${x+(s===5?0:i*2)}" y="${y+i*(s===5?12:4)}" width="${W_}" height="${s===5?12:H_}" rx="3" fill="${i%2?'#c9452f':'#f26b3a'}" stroke="#b9564e"/>`;if(s===4)g+=arrow(180,y+90,180,y+60,'#2f6f97',3,'aria fuori',186,y+90)}
    if(s===1)g+=`<circle cx="120" cy="80" r="14" fill="none" stroke="${RED}" stroke-width="2"/>`+tl(140,64,'strappi?',RED);
    if(s===5)g+=`<rect x="140" y="160" width="80" height="44" rx="10" fill="${NAVY}"/>`+tl(180,186,'sacca',SKY,'middle');
    w.svg.innerHTML=g;w.read.innerHTML=`<p class="wg-def"><strong>${s}.</strong> ${T[st]}</p>`};
  wireSeg(w,id+'s',v=>{st=v;draw()});draw();
};
})();
/* ---------- capitolo 5: meteorologia ---------- */
(()=>{
const {arrow,glider,frame,rng,seg,wireSeg,readRow,loop,f0,f1}=WGH;const W=WG;let uid=5000;
const D=Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const RED='var(--sc-red)',NAVY='var(--sc-navy)',SKY='var(--sc-sky)',MUTED='var(--muted)',LINE='var(--line)',INK='var(--ink)',OK='var(--ok)',WARN='#c98a00',BLUE='#3b7fc4',WARM='#e0703a';
const chips=(id,items,on)=>`<div class="wg-chips" id="${id}">${items.map(([k,l])=>`<button type="button" class="chip" data-v="${k}" aria-pressed="${k===on}">${l}</button>`).join('')}</div>`;
function wireChips(w,id,cb){const g=w.q('#'+id);g.onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));cb(b.dataset.v)}}
const chk=(id,l,on)=>`<label class="wg-check"><input type="checkbox" id="${id}"${on?' checked':''}> ${l}</label>`;
const BG=ART.sky(),NIGHT=ART.sky('night')+ART.stars(),GRASS='url(#lv-grass)';let SUNX=360;
const tl=(x,y,t,c=MUTED,a='start')=>`<text x="${x}" y="${y}" text-anchor="${a}" class="wl" fill="${c}">${t}</text>`;
const def=t=>`<p class="wg-def">${t}</p>`;
const cloud=(x,y,s=1,c='#fff',o=1)=>ART.cloud(x,y,s,!(c==='#fff'||c==='#f4f6f8'||c==='#eef2f6'||c==='#dfe6ee'),o);
const sun=(x,y,r=12)=>ART.sun(x,y,r);
const moon=(x,y)=>ART.moon(x,y);
const mtn=(x0,x1,px,py,by,c='#7fa86a')=>{const sx=SUNX;SUNX=360;return ART.mountain(x0,x1,px,py,by,sx,c!=='#7fa86a',false)};
const flowDash=(d,t,col=BLUE,w=2.5)=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="10 8" stroke-dashoffset="${(-t*40).toFixed(1)}" stroke-linecap="round"/>`;
const swirl=(x,y,r,t,col=BLUE,dir=1)=>{const a=t*3*dir;return `<g transform="rotate(${(a/D).toFixed(1)} ${x} ${y})"><path d="M${x+r} ${y}A${r} ${r} 0 1 1 ${x} ${y-r}" fill="none" stroke="${col}" stroke-width="2"/>${arrow(x+2,y-r,x-6*dir,y-r,col,2)}</g>`};

/* ===== 5A · L'aria ===== */
W.atmosfera=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'h','Quota',0,110,1,8),true);
  const TP=[[0,15],[11,-56],[20,-56],[50,-2],[85,-90],[110,10]];const T=h=>{for(let i=1;i<TP.length;i++)if(h<=TP[i][0]){const [a,ta]=TP[i-1],[b,tb]=TP[i];return lerp(ta,tb,(h-a)/(b-a))}return 10};
  const Y=h=>205-h*1.7,X=t=>150+t*1.2;const LAY=[[0,11,'troposfera','#cfe6f7'],[11,50,'stratosfera','#b9d8ef'],[50,85,'mesosfera','#9fc3e3'],[85,110,'termosfera','#7ea7cf']];
  const draw=()=>{const h=+w.q('#'+id+'h').value;w.q('#'+id+'h-o').textContent=h+' km';
    let g='<rect width="360" height="220" fill="#7ea7cf"/>';LAY.forEach(([a,b,n,c])=>{g+=`<rect x="0" y="${Y(b)}" width="360" height="${Y(a)-Y(b)}" fill="${c}"/>`+tl(352,(Y(a)+Y(b))/2+4,n,NAVY,'end')});
    let d='';for(let k=0;k<=110;k+=1)d+=(d?'L':'M')+X(T(k)).toFixed(1)+' '+Y(k).toFixed(1);g+=`<path d="${d}" fill="none" stroke="${RED}" stroke-width="2.5"/>`;
    g+=`<line x1="0" y1="${Y(h)}" x2="360" y2="${Y(h)}" stroke="${NAVY}" stroke-dasharray="4 3"/><circle cx="${X(T(h))}" cy="${Y(h)}" r="5" fill="${RED}"/>`+tl(8,Y(h)-4,h+' km',NAVY)+`<rect y="205" width="360" height="15" fill="${GRASS}"/>`;
    w.svg.innerHTML=g;const L=LAY.find(([a,b])=>h>=a&&h<=b)||LAY[3];
    w.read.innerHTML=readRow([['Strato',L[2]],['Temperatura','≈ '+f0(T(h))+' °C',RED],['Qui',h<=11?'nuvole, vento, meteo: è dove voliamo':h<=50?'la temperatura torna a salire (ozono)':h<=85?'la temperatura ricomincia a scendere':'aurore boreali']])};
  w.q('#'+id+'h').oninput=draw;draw();
};

W.pressquota=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'h','Quota',0,11000,100,0),true);
  const P=h=>1013*Math.pow(.5,h/5500);
  const draw=()=>{const h=+w.q('#'+id+'h').value;w.q('#'+id+'h-o').textContent=h+' m';
    let g=BG;for(let i=0;i<220;i++){const yy=(i*37)%200,hh=(200-yy)/200*11000,dens=Math.pow(.5,hh/5500);if(((i*53)%100)/100<dens)g+=`<circle cx="${20+(i*71)%140}" cy="${yy+5}" r="2" fill="${NAVY}" opacity=".45"/>`}
    const y=205-h/11000*190;g+=`<rect y="205" width="360" height="15" fill="${GRASS}"/><line x1="10" y1="${y}" x2="170" y2="${y}" stroke="${RED}" stroke-width="2"/>`+glider(90,y-2,.6);
    g+=`<rect x="200" y="30" width="140" height="150" rx="10" fill="#fff" stroke="${LINE}"/>`+tl(270,52,'BAROMETRO',MUTED,'middle')+`<text x="270" y="110" text-anchor="middle" class="wl wbig" style="font-size:34px" fill="${NAVY}">${f0(P(h))}</text>`+tl(270,132,'hPa',MUTED,'middle');
    g+=`<rect x="220" y="150" width="100" height="10" rx="5" fill="${LINE}"/><rect x="220" y="150" width="${P(h)/1013*100}" height="10" rx="5" fill="${RED}"/>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Pressione',f0(P(h))+' hPa',RED],['Rispetto al mare',f0(P(h)/1013*100)+'%'],['Perché','sopra di te c’è meno aria che pesa']])};
  w.q('#'+id+'h').oninput=draw;draw();
};

W.calore=el=>{const id='w'+(++uid);
  const M={i:['Irraggiamento','Il sole scalda il suolo con le sue onde; l’aria, attraversata dai raggi, quasi non si scalda. Sabbia, asfalto e rocce si scaldano molto, l’acqua poco.'],c:['Conduzione','Per contatto: il suolo caldo scalda il sottile strato d’aria che lo tocca. L’aria è un cattivo conduttore e trasmette poco il calore verso l’alto.'],v:['Convezione','Masse d’aria scaldate salgono, portando con sé il calore verso l’alto: è il principio delle termiche.'],a:['Avvezione','Masse d’aria si spostano in orizzontale e portano il calore in altri luoghi, come la Corrente del Golfo.']};
  const w=frame(el,'',seg(id+'m',Object.entries(M).map(([k,v])=>[k,v[0]]),'i'),true);let m='i';
  loop(el,(dt,t)=>{let g=BG+`<rect y="170" width="360" height="50" fill="${m==='a'?'#4f86b8':GRASS}"/>`;
    if(m==='i'){g+=sun(60,40,16);for(let k=0;k<4;k++){const u=((t*.5+k/4)%1);g+=`<line x1="${70+k*30}" y1="${50}" x2="${70+k*30+u*160}" y2="${50+u*120}" stroke="#f2b33d" stroke-width="3" opacity="${1-u*.5}"/>`}g+=`<rect x="200" y="165" width="80" height="8" fill="#555"/>`+tl(240,190,'asfalto: caldo',RED,'middle')}
    if(m==='c'){g+=`<rect x="0" y="150" width="360" height="20" fill="url(#gC${id})"/><defs><linearGradient id="gC${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${WARM}" stop-opacity=".9"/><stop offset="1" stop-color="${WARM}" stop-opacity="0"/></linearGradient></defs>`+tl(180,140,'solo lo strato a contatto si scalda',RED,'middle')}
    if(m==='v'){for(let k=0;k<5;k++){const u=((t*.25+k/5)%1);g+=`<ellipse cx="${120+(k%3)*50}" cy="${165-u*140}" rx="${10+u*8}" ry="${7+u*5}" fill="${WARM}" opacity="${.85-u*.6}"/>`}}
    if(m==='a'){g+=`<path d="M200 170L240 150L360 140V170Z" fill="${GRASS}"/>`;const u=(t*.3)%1;g+=`<rect x="${-80+u*300}" y="90" width="110" height="40" rx="18" fill="${WARM}" opacity=".7"/>`+arrow(20,150,140,150,WARM,3)}
    w.svg.innerHTML=g;w.read.innerHTML=def(`<strong>${M[m][0]}:</strong> ${M[m][1]}`)});
  wireSeg(w,id+'m',v=>{m=v});
};

W.umidita=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'t','Temperatura dell’aria',-10,30,1,10)+rng(id+'v','Vapore contenuto (g per kg)',1,28,.1,3.8),true);
  const TB=[[-10,1.8],[0,3.8],[10,7.8],[20,14.7],[30,28]];const MX=t=>{for(let i=1;i<TB.length;i++)if(t<=TB[i][0])return lerp(TB[i-1][1],TB[i][1],(t-TB[i-1][0])/10);return 28};
  const draw=()=>{const t=+w.q('#'+id+'t').value,v=+w.q('#'+id+'v').value,mx=MX(t),ur=Math.min(100,v/mx*100);w.q('#'+id+'t-o').textContent=t+' °C';w.q('#'+id+'v-o').textContent=f1(v)+' g';
    const R=20+Math.sqrt(mx)*12,r=20+Math.sqrt(Math.min(v,mx))*12;let g=BG;
    g+=`<circle cx="130" cy="110" r="${R}" fill="#fff" stroke="${NAVY}" stroke-dasharray="5 4"/><circle cx="130" cy="110" r="${r}" fill="${BLUE}" opacity=".45"/>`;
    if(v>mx)for(let k=0;k<12;k++)g+=`<circle cx="${100+(k*23)%60}" cy="${150+(k*17)%40}" r="3" fill="${BLUE}"/>`;
    g+=tl(130,110-R-6,'quanto può contenere: '+f1(mx)+' g',NAVY,'middle');
    g+=`<rect x="250" y="40" width="22" height="150" rx="10" fill="#fff" stroke="${LINE}"/><rect x="254" y="${186-ur*1.42}" width="14" height="${ur*1.42}" rx="6" fill="${ur>=100?RED:BLUE}"/>`+tl(282,50,'100%',NAVY)+tl(282,190,'0%',NAVY);
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Umidità relativa',f0(ur)+'%',ur>=100?RED:BLUE],['Stato',v>mx?'saturo: il vapore in eccesso diventa acqua':ur>90?'quasi saturo':'il vapore resta invisibile']])};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

/* ===== 5B · Gradienti e stabilità ===== */
W.gradtermico=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'h','Quota sopra l’asfalto',0,200,5,0),true);const TP=[[0,30],[50,25],[100,24],[200,23]];
  const T=h=>{for(let i=1;i<TP.length;i++)if(h<=TP[i][0])return lerp(TP[i-1][1],TP[i][1],(h-TP[i-1][0])/(TP[i][0]-TP[i-1][0]));return 23};
  const draw=()=>{const h=+w.q('#'+id+'h').value;w.q('#'+id+'h-o').textContent=h+' m';const Y=k=>195-k*.85;
    let g=BG+`<rect y="195" width="360" height="25" fill="#555"/><line x1="120" y1="195" x2="120" y2="20" stroke="${NAVY}" stroke-width="2"/>`;
    TP.forEach(([k,t])=>g+=`<line x1="114" y1="${Y(k)}" x2="126" y2="${Y(k)}" stroke="${NAVY}"/>`+tl(108,Y(k)+4,t+'°',NAVY,'end')+tl(132,Y(k)+4,k+' m',NAVY));
    g+=`<circle cx="120" cy="${Y(h)}" r="6" fill="${RED}"/>`;const k=(T(h)-20)/10;
    g+=`<rect x="250" y="30" width="20" height="150" rx="10" fill="#fff" stroke="${LINE}"/><rect x="254" y="${176-k*140}" width="12" height="${k*140}" rx="6" fill="${RED}"/>`+tl(282,40,f1(T(h))+' °C',RED);
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Temperatura',f1(T(h))+' °C',RED],['Variazione',h<50?'fortissima nei primi metri':'più graduale salendo'],['Media in troposfera','≈ 0,65 °C ogni 100 m']])};
  w.q('#'+id+'h').oninput=draw;draw();
};

W.adiabatico=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['su','Sale'],['giu','Scende']],'su'),true);let m='su',t=0;
  loop(el,dt=>{t=(t+dt*.12)%1.15;const u=Math.min(1,t);const h=m==='su'?u*1000:1000-u*1000,T=20-h/100,P=1013*Math.pow(.5,h/5500);
    const y=190-h*.16,r=14+h*.006;let g=BG+`<rect y="190" width="360" height="30" fill="${GRASS}"/><line x1="70" y1="190" x2="70" y2="26" stroke="${NAVY}"/>`;
    for(let k=0;k<=1000;k+=200)g+=tl(62,190-k*.16+4,k+'',MUTED,'end');
    g+=`<ellipse cx="160" cy="${y}" rx="${r*1.25}" ry="${r}" fill="${T>15?WARM:T>12?'#e8a06a':'#c9b3a3'}"/>`+tl(160,y+4,f0(T)+'°',NAVY,'middle');
    g+=arrow(220,110,220,m==='su'?70:150,NAVY,3)+tl(232,96,m==='su'?'si espande':'si comprime',NAVY)+tl(232,112,m==='su'?'e si raffredda':'e si scalda',NAVY);
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Quota',f0(h)+' m'],['Temperatura della bolla',f1(T)+' °C',RED],['Pressione',f0(P)+' hPa']])});
  wireSeg(w,id+'m',v=>{m=v;t=0});
};

W.bolla=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'o','Ora del giorno',7,15,.25,9),true);let B=[],acc=0;
  loop(el,dt=>{const o=+w.q('#'+id+'o').value;w.q('#'+id+'o-o').textContent=Math.floor(o)+':'+String(Math.round((o%1)*60)).padStart(2,'0');
    const sole=Math.sin(clamp((o-6)/8,0,1)*Math.PI/2),Tr=14+sole*18,Tp=14+sole*7,d=Tr-Tp;
    acc+=dt*Math.max(0,d-2)*.25;if(acc>1){acc=0;B.push({y:178,s:clamp(26-d*1.2,8,26),v:6+d*3})}
    B.forEach(b=>{b.y-=b.v*dt;b.s+=dt*1.5});B=B.filter(b=>b.y>-30);
    let g=BG+`<rect y="180" width="360" height="40" fill="${GRASS}"/><path d="M130 180Q170 168 210 180Z" fill="#9b8f80"/>`;
    g+=`<rect x="128" y="${180-clamp(d*1.6,0,30)}" width="84" height="${clamp(d*1.6,0,30)}" fill="${WARM}" opacity=".35"/>`;
    B.forEach(b=>g+=`<ellipse cx="170" cy="${b.y}" rx="${b.s*1.3}" ry="${b.s}" fill="${WARM}" opacity=".7"/>`);
    g+=tl(170,204,'roccia '+f0(Tr)+'°',RED,'middle')+tl(300,204,'prato '+f0(Tp)+'°',NAVY,'middle')+sun(320,30+ (1-sole)*60,12);
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Differenza',f1(d)+' °C',RED],['Bolle',d<2?'nessuna: il suolo non è ancora abbastanza caldo':d<6?'grandi, lente e rade':'piccole, veloci e frequenti']])});
};

/* diagramma di stato: base, saturo, inversione */
W.stato=(el,opt='base')=>{const id='w'+(++uid);
  const ctl=opt==='base'?seg(id+'m',[['10','Ore 10'],['12','Ore 12'],['c','Prova tu']],'10')+`<div id="${id}-c" hidden>${rng(id+'g','Gradiente termico (°C/100 m)',.3,1.5,.1,.6)}</div>`:
    opt==='saturo'?rng(id+'r','Quota del punto di rugiada',300,1000,50,700):rng(id+'i','Base dell’inversione',300,900,50,500)+chk(id+'k','Termica molto calda (+3 °C)');
  const w=frame(el,'',ctl,true);let m='10',t=0;const Hm=opt==='base'?1000:opt==='saturo'?1500:1200;
  const amb=h=>{if(opt==='saturo'){if(h<=400)return 18-1.5*h/100;if(h<=900)return 12-.8*(h-400)/100;return 8+(h-900)/100}
    if(opt==='inversione'){const ib=+w.q('#'+id+'i').value;if(h<=ib)return 18-.8*h/100;if(h<=ib+100)return 18-.8*ib/100+2*(h-ib)/100;return 18-.8*ib/100+2-.8*(h-ib-100)/100}
    if(m==='10')return 18-.5*h/100;if(m==='12'){if(h<=300)return 18-1.2*h/100;if(h<=500)return 14.4-(h-300)/100;return 12.4-.2*(h-500)/100}return 18-(+w.q('#'+id+'g').value)*h/100};
  const bub=h=>{const T0=20+(opt==='inversione'&&w.q('#'+id+'k').checked?3:0);if(opt==='saturo'){const r=+w.q('#'+id+'r').value;return h<=r?T0-h/100:T0-r/100-.6*(h-r)/100}return T0-h/100};
  loop(el,dt=>{if(opt==='base'){const g=w.q('#'+id+'g');if(g)w.q('#'+id+'g-o').textContent=f1(+g.value)}if(opt==='saturo')w.q('#'+id+'r-o').textContent=w.q('#'+id+'r').value+' m';if(opt==='inversione')w.q('#'+id+'i-o').textContent=w.q('#'+id+'i').value+' m';
    let he=Hm;for(let h=10;h<=Hm;h+=5)if(bub(h)<=amb(h)){he=h;break}
    t=(t+dt*.18)%1.3;const hb=Math.min(he,Math.min(1,t)*Hm);
    const X=T=>150+(T-6)*12.5,Y=h=>195-h/Hm*175;
    let g=`<rect width="360" height="220" fill="#f6f9fb"/><line x1="150" y1="195" x2="350" y2="195" stroke="${INK}"/><line x1="150" y1="195" x2="150" y2="15" stroke="${INK}"/>`;
    for(let T=8;T<=22;T+=2)g+=tl(X(T),208,T+'',MUTED,'middle');for(let h=0;h<=Hm;h+=200)g+=tl(146,Y(h)+4,h+'',MUTED,'end');
    const path=f=>{let d='';for(let h=0;h<=Hm;h+=10)d+=(d?'L':'M')+X(f(h)).toFixed(1)+' '+Y(h).toFixed(1);return d};
    g+=`<path d="${path(amb)}" fill="none" stroke="${NAVY}" stroke-width="2.5" stroke-dasharray="7 4"/><path d="${path(bub)}" fill="none" stroke="${RED}" stroke-width="2.5"/>`;
    if(opt==='saturo'){const r=+w.q('#'+id+'r').value;g+=`<line x1="150" y1="${Y(r)}" x2="350" y2="${Y(r)}" stroke="${BLUE}" stroke-dasharray="3 3"/>`+tl(346,Y(r)-4,'base della nube',BLUE,'end');g+=cloud(70,Y(r)-14,.9,'#fff')+`<path d="M44 ${Y(r)-4}L44 ${Y(Math.min(he,Hm))+14}Q70 ${Y(Math.min(he,Hm))-6} 96 ${Y(Math.min(he,Hm))+14}L96 ${Y(r)-4}Z" fill="url(#lv-cloud)" opacity=".9"/>`}
    if(opt==='inversione'){const ib=+w.q('#'+id+'i').value;g+=`<rect x="150" y="${Y(ib+100)}" width="200" height="${Y(ib)-Y(ib+100)}" fill="${WARN}" opacity=".18"/>`+tl(346,Y(ib+100)-4,'inversione',WARN,'end')}
    if(he<Hm)g+=`<line x1="150" y1="${Y(he)}" x2="350" y2="${Y(he)}" stroke="${OK}"/>`+tl(346,Y(he)+14,'equilibrio: '+he+' m',OK,'end');
    g+=`<ellipse cx="80" cy="${Y(hb)}" rx="17" ry="12" fill="${WARM}"/>`+tl(80,Y(hb)+4,f1(bub(hb))+'°',NAVY,'middle')+tl(30,Y(hb)+4,f1(amb(hb))+'°',NAVY,'middle');
    g+=tl(160,24,'— bolla',RED)+tl(230,24,'- - aria intorno',NAVY);w.svg.innerHTML=g;
    const d0=bub(100)-amb(100),d1=bub(Math.min(he,Hm)*.8)-amb(Math.min(he,Hm)*.8);
    w.read.innerHTML=def(he>=Hm?'La bolla resta sempre più calda dell’aria intorno: continua a salire.':`La bolla sale finché è più calda dell’aria intorno e si ferma a <strong>${he} m</strong>, dove le temperature si eguagliano.`+(opt==='base'&&m==='12'?' Nei primi 300 m la differenza cresce (instabilità), poi resta costante (indifferenza), poi cala (stabilità).':''))});
  if(opt==='base')wireSeg(w,id+'m',v=>{m=v;t=0;w.q('#'+id+'-c').hidden=v!=='c'});
};

W.stabilita=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'g','Gradiente termico verticale (°C ogni 100 m)',.4,1.6,.05,.6),true);let x=0,v=0;
  loop(el,(dt,t)=>{const g0=+w.q('#'+id+'g').value;w.q('#'+id+'g-o').textContent=f1(g0)+(Math.abs(g0-1)<.05?'0':'');
    const k=Math.abs(g0-1)<.051?0:g0<1?-1:1;/* -1 conca, 0 piano, 1 cima */
    const shape=xx=>k===0?0:k<0?(xx*xx)/250:-(xx*xx)/250;
    if(k<0){v+=(-x*3)*dt;v*=.985}else if(k>0){v+=x*1.2*dt+ (Math.abs(x)<1?.5*dt:0)}else{v*=.95}
    x+=v*dt*30;if(Math.abs(x)>140||k===0&&Math.abs(x)>60){x=k<0?40:0;v=0}if(k<0&&Math.abs(v)<.01&&Math.abs(x)<1)x=40;
    let g=BG;let d='M20 140';for(let xx=-160;xx<=160;xx+=8)d+=`L${180+xx} ${140+shape(xx)}`;g+=`<path d="${d}L340 220H20Z" fill="${GRASS}"/>`;
    g+=`<circle cx="${180+x}" cy="${140+shape(x)-10}" r="10" fill="${RED}"/>`;w.svg.innerHTML=g;
    w.read.innerHTML=readRow([['Atmosfera',k<0?'stabile':k>0?'instabile':'indifferente',k<0?NAVY:k>0?RED:WARN],['La bolla',k<0?'si raffredda più dell’aria intorno: rallenta e si ferma':k>0?'resta più calda dell’aria intorno: accelera salendo':'resta dove la metti'],['Confronto','con 1 °C ogni 100 m (adiabatico secco)']])});
};

W.stratolimite=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['c','Senza vento'],['v','Vento e ostacolo']],'c'),true);let m='c',B=[],acc=0;
  loop(el,(dt,t)=>{let g=BG+`<rect y="180" width="360" height="40" fill="${GRASS}"/>`;
    g+=`<rect x="0" y="${m==='c'?166:170}" width="${m==='c'?360:250}" height="${m==='c'?14:10}" fill="${WARM}" opacity=".55"/>`+tl(10,160,'strato limite termico',WARM);
    g+=`<rect x="0" y="40" width="360" height="40" fill="#9fc3e3" opacity=".4"/>`+tl(10,36,'aria più fredda sopra',NAVY);
    if(m==='v'){g+=`<rect x="260" y="140" width="28" height="40" fill="#b9a68f"/><rect x="292" y="150" width="22" height="30" fill="#c9b8a2"/>`;for(let k=0;k<3;k++){const u=((t*.4+k/3)%1);g+=arrow(20+u*200,175,40+u*200,175,BLUE,2)}
      acc+=dt;if(acc>1.2){acc=0;B.push({y:140,s:10})}B.forEach(b=>{b.y-=dt*25;b.s+=dt*2});B=B.filter(b=>b.y>0);B.forEach(b=>g+=`<ellipse cx="275" cy="${b.y}" rx="${b.s*1.3}" ry="${b.s}" fill="${WARM}" opacity=".7"/>`)}
    w.svg.innerHTML=g;w.read.innerHTML=def(m==='c'?'Il suolo uniforme scalda lo strato d’aria a contatto, ma niente lo spinge a staccarsi: resta schiacciato a terra sotto l’aria più fredda.':'Il vento sposta lo strato caldo contro un ostacolo (case, alberi, una collina) che fa da trampolino: lì si staccano le bolle.')});
  wireSeg(w,id+'m',v=>{m=v;B=[]});
};

/* ===== 5C · Le ascendenze ===== */
W.termica=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Velocità di salita al centro',1,12,.5,4),true);const P=[...Array(40)].map((_,i)=>({x:(i*37)%120-60,y:(i*53)%200}));
  loop(el,(dt,t)=>{const v=+w.q('#'+id+'v').value;w.q('#'+id+'v-o').textContent=f1(v)+' m/s';
    let g=BG+`<rect y="195" width="360" height="25" fill="${GRASS}"/><path d="M150 195Q180 185 210 195Z" fill="#9b8f80"/><rect x="120" y="0" width="120" height="195" fill="${WARM}" opacity=".12"/>`;
    P.forEach(p=>{const core=1-Math.abs(p.x)/60;const vy=v*(core*1.2-.15);p.y-=vy*dt*8;if(p.y<0)p.y=195;if(p.y>195)p.y=0;const c=vy>0?WARM:BLUE;g+=`<line x1="${180+p.x}" y1="${p.y}" x2="${180+p.x}" y2="${p.y+ (vy>0?8:-8)}" stroke="${c}" stroke-width="2"/>`});
    for(const s of[-1,1])g+=arrow(180+s*80,60,180+s*80,110,BLUE,2.5);
    const a=t*1.2;g+=glider(180+Math.cos(a)*35,70+Math.sin(a)*6,.55);
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Al centro (core)','+'+f1(v)+' m/s',RED],['Ai bordi','discendenza'],['Tipo',v<=5?'condizioni normali':v<=8?'giornata forte, zone aride':'eccezionale: tipico sotto i temporali']])});
};

W.segnali=el=>{const id='w'+(++uid);
  const S={ron:['Rondini','Si addensano su e giù in una zona limitata: lì una corrente ascensionale trascina moscerini e insetti.',[90,70]],fal:['Falchi','Sfruttano le termiche per veleggiare: seguili con lo sguardo e guarda dove salgono.',[250,55]],cu:['Cumuli','Un cumulo in formazione (base piatta, contorni netti, che si gonfia) indica una termica sotto di sé.',[300,30]],fo:['Foglie e erba','Se in volo incontri foglie secche o erba, sono state strappate dal suolo dalla corrente in cui stai salendo.',[180,95]],ma:['Vento convergente','Quando al suolo il vento converge verso un punto da più direzioni, lì c’è l’innesco di una termica.',[150,175]]};
  const w=frame(el,'',chips(id+'c',Object.entries(S).map(([k,v])=>[k,v[0]]),'ron'),true);let on='ron';
  loop(el,(dt,t)=>{let g=BG+`<path d="M0 160L120 120L220 150L360 110V220H0Z" fill="${GRASS}"/>`+cloud(300,30,1.1);
    for(let k=0;k<6;k++){const a=t*2+k;g+=`<path d="M${90+Math.cos(a)*25-4} ${70+Math.sin(a*1.3)*15}l4 3l4 -3" stroke="${INK}" fill="none" stroke-width="1.5"/>`}
    g+=`<path d="M${250+Math.cos(t)*20-8} ${55+Math.sin(t)*6}q8 -6 16 0" stroke="${INK}" fill="none" stroke-width="2"/>`;
    for(let k=0;k<4;k++){const u=((t*.3+k/4)%1);g+=`<ellipse cx="${180+Math.sin(u*9+k)*8}" cy="${150-u*80}" rx="3" ry="1.5" fill="#b07a2e" transform="rotate(${u*500} ${180+Math.sin(u*9+k)*8} ${150-u*80})"/>`}
    for(const a of[0,120,240])g+=arrow(150+Math.cos(a*D)*50,175+Math.sin(a*D)*12,150+Math.cos(a*D)*14,175+Math.sin(a*D)*4,BLUE,2);
    const p=S[on][2];g+=`<circle cx="${p[0]}" cy="${p[1]}" r="30" fill="none" stroke="${RED}" stroke-width="2.5"/>`;
    w.svg.innerHTML=g;w.read.innerHTML=def(`<strong>${S[on][0]}:</strong> ${S[on][1]}`)});
  wireChips(w,id+'c',v=>{on=v});
};

W.ciclo=el=>{const id='w'+(++uid);
  const w=frame(el,'',`<p class="wg-note">Il grafico mostra la forza del vento che risale il decollo negli ultimi minuti.</p>`,true);const H=[];
  loop(el,(dt,t)=>{const c=(t%40)/40,cyc=c<.5?Math.sin(c/.5*Math.PI):0,v=4+cyc*10+Math.sin(t*3)*.6;H.push(v);if(H.length>300)H.shift();
    let g=BG+`<rect x="20" y="20" width="220" height="150" fill="#fff" stroke="${LINE}"/>`;let d='';H.forEach((q,i)=>d+=(d?'L':'M')+(20+i*220/300).toFixed(1)+' '+(165-q*9).toFixed(1));g+=`<path d="${d}" fill="none" stroke="${RED}" stroke-width="2"/>`+tl(24,34,'vento in decollo',MUTED);
    const k=clamp((v-4)/10,0,1);g+=`<line x1="290" y1="190" x2="290" y2="100" stroke="${INK}" stroke-width="2"/><g transform="translate(290 104) rotate(${-90+ (1-k)*70})"><path d="M0 -5L${12+k*34} -3L${12+k*34} 3L0 5Z" fill="#e86b3a"/></g>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Fase',cyc>.6?'corpo del ciclo: ascendenza forte':cyc>.05?(c<.25?'inizio del ciclo':'fine del ciclo'):'pausa tra due cicli'],['Ogni ciclo','dura qualche minuto']])});
};

W.termodin=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['d','Solo vento'],['t','Solo sole'],['td','Vento e sole']],'d'),true);let m='d';
  loop(el,(dt,t)=>{SUNX=40;let g=BG+mtn(80,380,250,60,200)+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`;
    if(m!=='t')for(let k=0;k<3;k++)g+=flowDash(`M0 ${170-k*18}L${110+k*20} ${170-k*18}Q${200+k*10} ${120-k*25} ${250} ${50-k*14}L${360} ${30-k*12}`,t);
    if(m!=='d'){g+=sun(40,30,12);for(let k=0;k<3;k++){const u=((t*.25+k/3)%1);const x=lerp(130,250,u*.8)+ (m==='td'?u*20:0),y=lerp(170,40,u);g+=`<ellipse cx="${x}" cy="${y}" rx="12" ry="8" fill="${WARM}" opacity="${.8-u*.5}"/>`}}
    w.svg.innerHTML=g;w.read.innerHTML=def(m==='d'?'<strong>Dinamica:</strong> il vento che incontra il pendio è costretto a salire. La salita dipende dall’intensità del vento, dalla pendenza e dalla forma del monte.':m==='t'?'<strong>Termica:</strong> il versante al sole scalda l’aria, che sale in bolle o colonne lungo il pendio.':'<strong>Termodinamica:</strong> vento e sole insieme. Secondo la stabilità dell’aria l’ascendenza sale a bolle o a colonne e può superare la vetta.')});
  wireSeg(w,id+'m',v=>{m=v});
};

W.sottovento=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Vento meteo',0,30,1,10),true);
  loop(el,(dt,t)=>{const v=+w.q('#'+id+'v').value;w.q('#'+id+'v-o').textContent=v+' km/h';
    SUNX=320;let g=BG+mtn(30,330,170,60,200)+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`+sun(320,30,12);
    g+=flowDash('M0 120L100 100Q170 50 190 52',t,BLUE,2+v/10)+arrow(0,90,30+v*1.5,90,BLUE,3,'vento',8,82);
    for(let k=0;k<3;k++){const u=((t*.25+k/3)%1);g+=`<ellipse cx="${lerp(290,190,u)}" cy="${lerp(185,60,u)}" rx="10" ry="7" fill="${WARM}" opacity="${.8-u*.5}"/>`}
    if(v>4)g+=swirl(215,70,10+v*.5,t,RED,-1)+swirl(250,100,6+v*.4,t,RED,-1);
    w.svg.innerHTML=g;w.read.innerHTML=verdict(v<12?null:false,v<12?'Vento debole e pendio al sole: le termiche di sottovento permettono di decollare e di volare, ma vicino alla cima diventano turbolente.':'Vento sostenuto: sottovento prevalgono i rotori. Il pendio non è volabile.')});
};
const verdict=(ok,t)=>`<p class="wg-def"><strong style="color:${ok===true?'var(--ok)':ok===false?'var(--sc-red)':WARN}">${ok===true?'✓ ':ok===false?'✗ ':'! '}</strong>${t}</p>`;

/* ===== 5D · Le nubi ===== */
W.nube=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'t','Temperatura al suolo',10,32,1,24)+rng(id+'r','Temperatura di rugiada',2,22,1,12),true);let t0=0;
  loop(el,dt=>{let T=+w.q('#'+id+'t').value,R=+w.q('#'+id+'r').value;if(R>T){R=T;w.q('#'+id+'r').value=T}w.q('#'+id+'t-o').textContent=T+' °C';w.q('#'+id+'r-o').textContent=R+' °C';
    const base=125*(T-R);t0=(t0+dt*.15)%1.2;const Y=h=>195-h/3000*180,hb=Math.min(base,Math.min(1,t0)*base);
    let g=BG+`<rect y="195" width="360" height="25" fill="${GRASS}"/><line x1="40" y1="${Y(base)}" x2="340" y2="${Y(base)}" stroke="${BLUE}" stroke-dasharray="4 3"/>`+tl(20,Y(base)-6,'base della nube '+f0(base)+' m',BLUE);
    g+=cloud(250,Y(base)-10,1.8);g+=`<ellipse cx="250" cy="${Y(hb)}" rx="16" ry="11" fill="${WARM}" opacity="${t0<1?1:0}"/>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Base della nube','≈ '+f0(base)+' m',BLUE],['Perché','salendo la bolla si raffredda e arriva al punto di rugiada'],['Regola pratica','≈ 125 m per ogni grado di differenza']])});
};

W.nubi=el=>{const id='w'+(++uid);
  const N={Ci:['Cirri','alte','7000–12000 m','Filamenti bianchi e sottili, come pennellate o «code di cavallo», spesso con un uncino in cima. Sono fatti di ghiaccio. Possono annunciare l’arrivo di una perturbazione.',[8,11]],
   Cc:['Cirrocumuli','alte','7000–12000 m','Tanti piccoli fiocchi bianchi, senza ombre, disposti in file o a increspature, come la sabbia mossa dal mare.',[7,10]],
   Cs:['Cirrostrati','alte','6000–10000 m','Un velo bianco sottile e uniforme che copre il cielo: il sole si vede ancora, spesso con un alone (cerchio luminoso) attorno.',[6,9]],
   Ac:['Altocumuli','medie','2500–7000 m','Batuffoli tondeggianti più grandi dei cirrocumuli, con la parte sotto un po’ grigia, in gruppi o file: il «cielo a pecorelle».',[3,5.5]],
   As:['Altostrati','medie','2000–6000 m','Strato grigio-azzurro uniforme. Il sole si vede pallido, come dietro un vetro smerigliato, e non fa ombre. Annuncia spesso la pioggia.',[2.5,5]],
   Sc:['Stratocumuli','basse','500–2500 m','Grossi ammassi grigi e tondeggianti, spesso uniti in rotoli con spazi di cielo azzurro tra uno e l’altro. Raramente portano pioggia.',[.8,1.8]],
   St:['Strati','basse','0–2000 m','Una coltre grigia uniforme e bassa, come nebbia sollevata dal suolo: nasconde le cime delle colline. Al massimo pioviggine.',[.9,1.9]],
   Ns:['Nembostrati','spessore verticale','500–6000 m','Uno strato spesso e scuro, senza forma, che oscura il sole: pioggia o neve continue per ore.',[.6,4.5]],
   Cu:['Cumuli','sviluppo verticale','500–3000 m','Nuvole bianche e gonfie a «cavolfiore», con contorni netti e base piatta e più scura. Sono le nubi delle termiche nelle giornate di bel tempo.',[1.2,2.8]],
   Cb:['Cumulonembi','sviluppo verticale','500–12000 m','Un’enorme torre che arriva fino a 10–12 km, con la cima allargata a incudine, la base scura, pioggia, grandine e fulmini. È il temporale: va sempre evitato.',[.8,11]]};
  const w=frame(el,'',chips(id+'c',Object.keys(N).map(k=>[k,N[k][0]]),'Cu'),true);let on='Cu';
  const Y=km=>200-km*15.5,X0=64;
  const puff=(x,y,r,grey=false)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#lv-${grey?'puffG':'puff'})"/>`;
  if(!document.getElementById('lv-puff')){const d=document.querySelector('#lv-defs defs');if(d)d.insertAdjacentHTML('beforeend','<radialGradient id="lv-puff" cx=".42" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#f3f6f9"/><stop offset="1" stop-color="#c9d3dd"/></radialGradient><radialGradient id="lv-puffG" cx=".42" cy=".3" r=".75"><stop offset="0" stop-color="#e6eaee"/><stop offset=".7" stop-color="#bcc5ce"/><stop offset="1" stop-color="#8e99a5"/></radialGradient>')}
  const rain=(x0,x1,y0,y1,t,c='#cfe0f0')=>{let g='';for(let k=0;k<26;k++){const x=x0+((k*37)%(x1-x0)),yy=y0+((t*70+k*23)%(y1-y0));g+=`<line x1="${x}" y1="${yy}" x2="${x-3}" y2="${yy+8}" stroke="${c}" stroke-width="1.3" opacity=".8"/>`}return g};
  const draw_=(k,t)=>{let g='';
    if(k==='Ci'){for(let i=0;i<9;i++){const x=76+i*31,y=Y(8.2+((i*7)%4)*.5);g+=`<path d="M${x} ${y}q30 -6 52 -20q6 -4 4 -9" fill="none" stroke="#fff" stroke-width="${2.4-(i%2)*.8}" stroke-linecap="round" opacity=".9"/><path d="M${x+6} ${y+5}q26 -4 40 -14" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/>`}}
    if(k==='Cc'){for(let r=0;r<4;r++)for(let i=0;i<14;i++){const x=80+i*19+(r%2)*9+Math.sin(r+i)*2,y=Y(8)-r*10+Math.sin(i*.8)*3;g+=`<ellipse cx="${x}" cy="${y}" rx="5" ry="3.2" fill="#fff" opacity=".95"/>`}}
    if(k==='Cs'){g+=`<rect x="${X0}" y="${Y(9)}" width="${360-X0}" height="${Y(6)-Y(9)}" fill="#fff" opacity=".55"/>`+ART.sun(250,Y(7.4),9)+`<circle cx="250" cy="${Y(7.4)}" r="30" fill="none" stroke="#fff" stroke-width="3" opacity=".75"/><circle cx="250" cy="${Y(7.4)}" r="33" fill="none" stroke="#f8d9b0" stroke-width="1.2" opacity=".7"/>`+tl(250,Y(7.4)+48,'alone','#fff','middle')}
    if(k==='Ac'){for(let r=0;r<3;r++)for(let i=0;i<9;i++){const x=82+i*31+(r%2)*15,y=Y(4.8)+r*16;g+=puff(x,y,8.5)+puff(x+8,y+2,6.5)}}
    if(k==='As'){g+=`<rect x="${X0}" y="${Y(5)}" width="${360-X0}" height="${Y(2.6)-Y(5)}" fill="#a9b8c8"/><circle cx="240" cy="${(Y(5)+Y(2.6))/2}" r="11" fill="#eef1f4" opacity=".75"/>`}
    if(k==='Sc'){for(let i=0;i<6;i++){const x=88+i*48,y=Y(1.3);g+=puff(x-12,y,10,true)+puff(x+12,y+1,11,true)+puff(x,y-6,13,true)+`<rect x="${x-22}" y="${y+2}" width="44" height="9" rx="4" fill="#9aa5b1"/>`}}
    if(k==='St'){g+=`<rect x="${X0}" y="${Y(1.9)}" width="${360-X0}" height="${Y(.55)-Y(1.9)}" fill="#aeb7c1" opacity=".93"/><rect x="${X0}" y="${Y(.55)}" width="${360-X0}" height="8" fill="#aeb7c1" opacity=".5"/><rect x="${X0}" y="${Y(1.9)}" width="${360-X0}" height="3" fill="#c9d0d7"/>`+tl(350,Y(1.9)-6,'le cime delle colline spariscono',NAVY,'end')}
    if(k==='Ns'){g+=`<path d="M${X0} ${Y(4.5)}Q200 ${Y(4.8)} 360 ${Y(4.4)}V${Y(.6)}H${X0}Z" fill="url(#lv-cloudD)"/>`+rain(X0+6,354,Y(.6),200,t,'#9fb6cc')}
    if(k==='Cu'){const cx=210,b=Y(1.2);g+=`<ellipse cx="${cx}" cy="${b+30}" rx="30" ry="40" fill="url(#lv-th)"/>`+[[-48,-12,15],[48,-12,14],[-30,-22,20],[30,-24,20],[-10,-36,24],[16,-40,22],[-2,-62,18],[22,-60,13],[-24,-52,13]].map(([dx,dy,r])=>puff(cx+dx,b+dy,r)).join('')+`<rect x="${cx-62}" y="${b-10}" width="124" height="10" rx="4" fill="#b5c0cb"/>`+tl(cx+70,b+4,'base piatta',NAVY)}
    if(k==='Cb'){const cx=210,b=Y(.8),top=Y(10.6);g+=`<path d="M${cx-48} ${b}V${Y(3)}Q${cx-60} ${Y(6)} ${cx-36} ${Y(8.6)}Q${cx-80} ${Y(9.6)} ${cx-110} ${top+6}H${cx+130}Q${cx+80} ${Y(9.6)} ${cx+40} ${Y(8.6)}Q${cx+64} ${Y(6)} ${cx+50} ${Y(3)}V${b}Z" fill="url(#lv-cloud)"/><path d="M${cx-48} ${b}V${Y(2.2)}H${cx+50}V${b}Z" fill="#5d6f82"/>`+[...Array(9)].map((_,k)=>puff(cx-46+(k%2)*96,Y(2.4+k*.65),12+(k%3)*3)).join('')+puff(cx-30,Y(8.4),14)+puff(cx+26,Y(8.5),14)+`<path d="M${cx-48} ${Y(2.2)}Q${cx} ${Y(2.6)} ${cx+50} ${Y(2.2)}" stroke="#8b99a8" stroke-width="3" fill="none"/>`+rain(cx-44,cx+46,b,200,t,'#cfe0f0');if((t%3)<.2)g+=`<path d="M${cx+6} ${b}L${cx-6} ${b+22}H${cx+6}L${cx-8} ${b+48}" stroke="#fff3a0" stroke-width="3" fill="none"/>`;g+=[...Array(9)].map((_,k)=>puff(cx-96+k*26,top+6+Math.abs(k-4)*1.5,9)).join('')+tl(cx+132,top+26,'incudine',NAVY,'end')}
    return g};
  loop(el,(dt,t)=>{const n=N[on];let g=ART.sky(on==='Ns'?'grey':'day')+`<rect x="0" y="0" width="${X0}" height="220" fill="rgba(255,255,255,.75)"/>`;
    const band=[[0,2,'basse'],[2,6,'medie'],[6,12,'alte']];
    band.forEach(([a,b,nm],i)=>g+=`<rect x="${X0-6}" y="${Y(b)}" width="6" height="${Y(a)-Y(b)}" fill="${['#9fb2c1','#6f93b3','#3f6f9f'][i]}"/>`+tl(X0-10,(Y(a)+Y(b))/2+4,nm,NAVY,'end'));
    for(const km of[2,6,10])g+=tl(X0-10,Y(km)+4,km+' km',MUTED,'end');
    const [a,b]=n[4];g+=`<rect x="${X0-6}" y="${Y(b)}" width="6" height="${Y(a)-Y(b)}" fill="${RED}"/>`;
    if(!(on==='Ns'||on==='As'||on==='Cs'||on==='St'))g+=ART.sun(330,26,9);
    g+=`<path d="M${X0} 200L110 186L150 194L200 178L250 192L300 182L360 190V220H${X0}Z" fill="url(#lv-grassD)"/><rect x="${X0}" y="200" width="${360-X0}" height="20" fill="url(#lv-grass)"/>`;
    g+=draw_(on,t);
    
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Nube',n[0]+' ('+on+')',RED],['Famiglia',n[1]],['Quota',n[2]]])+def(n[3])});
  wireChips(w,id+'c',v=>{on=v});
};

W.cumulo=el=>{const id='w'+(++uid);
  const F={h:['Humilis','Piccolo, bianco, appena nato: le termiche che lo generano sono ancora deboli.'],m:['Mediocris','Debole sviluppo verticale, protuberanze più marcate, ancora senza precipitazioni.'],c:['Congestus','Base piatta, scura ed estesa, forti protuberanze che si gonfiano: la termica sotto può essere molto intensa e dare precipitazioni.'],d:['Dissolvimento','La forma si rovescia, vertice in basso e base in alto, contorni sfrangiati: la termica non lo alimenta più. Cercane un altro.']};
  const w=frame(el,'',seg(id+'m',Object.entries(F).map(([k,v])=>[k,v[0]]),'h'),true);let m='h';
  loop(el,(dt,t)=>{let g=BG+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`;const p=1+Math.sin(t*1.5)*.03;
    if(m==='h')g+=cloud(180,110,1.2*p);
    if(m==='m')g+=cloud(180,110,1.6*p)+cloud(180,85,1.1*p);
    if(m==='c')g+=`<rect x="110" y="130" width="140" height="14" rx="6" fill="#8a96a3"/>`+cloud(180,120,2.2*p,'#f4f6f8')+cloud(170,85,1.7*p)+cloud(190,55,1.3*p)+arrow(180,195,180,150,WARM,4);
    if(m==='d')g+=`<path d="M120 60Q180 40 240 60L200 120Q180 130 160 120Z" fill="#fff" opacity=".7"/>`+[0,1,2].map(i=>`<circle cx="${140+i*40}" cy="${70+i%2*10}" r="12" fill="#fff" opacity=".5"/>`).join('');
    if(m!=='d')g+=`<ellipse cx="180" cy="${m==='c'?150:160}" rx="${m==='h'?22:m==='m'?30:40}" ry="${m==='c'?60:40}" fill="url(#lv-th)"/>`;
    w.svg.innerHTML=g;w.read.innerHTML=def(`<strong>${F[m][0]}:</strong> ${F[m][1]}`)});
  wireSeg(w,id+'m',v=>{m=v});
};

W.cumulonembo=el=>{const id='w'+(++uid);
  const F={f:['Formazione','Dal cumulo congesto: grosse bolle salgono all’interno fino a 30 m/s e portano la cima a grandi quote; attorno nasce una corrente di compenso che scende.'],m:['Maturità','Acqua, ghiaccio e grandine si ingrossano e cadono: correnti discendenti violente, fulmini, raffiche al suolo. Le correnti salgono e scendono a pochi metri di distanza.'],d:['Dissolvimento','La discendenza occupa tutta la nube, la pioggia diminuisce e può evaporare prima del suolo (virga) creando discendenze fredde e violente.']};
  const w=frame(el,'',seg(id+'m',Object.entries(F).map(([k,v])=>[k,v[0]]),'f'),true);let m='f';
  loop(el,(dt,t)=>{let g=BG+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`;
    g+=`<path d="M130 200V90Q120 60 150 40H90L180 18L290 40H220Q250 60 235 90V200Z" fill="${m==='d'?'#9aa7b5':'#4f6d8f'}" opacity=".85"/><line x1="40" y1="110" x2="330" y2="110" stroke="#fff" stroke-dasharray="5 4"/>`+tl(330,104,'isoterma 0 °C','#fff','end');
    const u=(t*.6)%1;if(m!=='d')g+=arrow(165,200-u*20,165,80-u*20,'#f2b33d',4);if(m!=='f'){g+=arrow(205,60+u*20,205,190+u*10,'#9fd0ff',4);for(let k=0;k<10;k++)g+=`<line x1="${145+k*9}" y1="${170+((t*60+k*13)%30)}" x2="${143+k*9}" y2="${178+((t*60+k*13)%30)}" stroke="#cfe6ff" stroke-width="1.5"/>`}
    if(m==='m'&&(t%3)<.15)g+=`<path d="M190 80L175 120H188L172 160" stroke="#fff3a0" stroke-width="3" fill="none"/>`;
    if(m==='d')g+=`<path d="M150 200Q170 180 140 160M200 200Q220 180 195 160" stroke="#cfe6ff" stroke-width="2" fill="none" stroke-dasharray="3 3"/>`+tl(260,180,'virga',NAVY);
    w.svg.innerHTML=g;w.read.innerHTML=def(`<strong>${F[m][0]}:</strong> ${F[m][1]} <strong>Il cumulonembo va evitato sempre.</strong>`)});
  wireSeg(w,id+'m',v=>{m=v});
};

W.sottocumulo=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'s','Posizione del sole',0,350,10,180)+rng(id+'v','Da dove viene il vento',0,350,10,180),true);
  const nm=a=>['nord','nord-est','est','sud-est','sud','sud-ovest','ovest','nord-ovest'][Math.round(a/45)%8];
  const draw=()=>{const s=+w.q('#'+id+'s').value,v=+w.q('#'+id+'v').value;w.q('#'+id+'s-o').textContent=nm(s);w.q('#'+id+'v-o').textContent=nm(v);
    const cx=180,cy=110,u=a=>[Math.sin(a*D),-Math.cos(a*D)];let dd=Math.abs(((s-v)%360+540)%360-180);
    let g=`<rect width="360" height="220" fill="#b7d39a"/><ellipse cx="${cx}" cy="${cy}" rx="60" ry="42" fill="#fff" opacity=".85"/>`+tl(cx,cy+4,'nube vista dall’alto',MUTED,'middle');
    const [sx,sy]=u(s);g+=sun(cx+sx*92,cy+sy*82,10);const [vx,vy]=u(v);for(const k of[-1,1]){const ox=-vy*k*46,oy=vx*k*46;g+=arrow(cx+vx*150+ox,cy+vy*100+oy,cx+vx*95+ox,cy+vy*66+oy,BLUE,3)}g+=tl(clamp(cx+vx*150-vy*46,14,320),clamp(cy+vy*100+vx*46-8,14,210),'vento',BLUE);
    let z,t;if(dd<=45){z=[vx*55,vy*40];t='Vento dalla stessa parte del sole: cerca l’ascendenza sopravvento alla nube.'}else if(dd>=135){z=[0,0];t='Vento e sole da parti opposte: cerca l’ascendenza verso il centro della nube.'}else{const a=Math.atan2(sx+vx,-(sy+vy));z=[Math.sin(a)*55,-Math.cos(a)*40];t='Sole e vento da direzioni diverse: cerca sopravvento, lungo la bisettrice tra la direzione del vento e quella del sole.'}
    g+=`<circle cx="${cx+z[0]}" cy="${cy+z[1]}" r="14" fill="${WARM}" opacity=".85"/>`+tl(cx+z[0],cy+z[1]-18,'qui',RED,'middle');
    w.svg.innerHTML=g;w.read.innerHTML=def(t)};
  w.qa('input').forEach(i=>i.oninput=draw);draw();
};

/* ===== 5E · Il vento ===== */
W.rosa=el=>{const id='w'+(++uid);
  const V=[['tra','Tramontana',0,'da nord'],['gre','Grecale',45,'da nord-est: dalla Grecia, vista da Malta'],['lev','Levante',90,'da est'],['sci','Scirocco',135,'da sud-est: vento caldo, dalla Siria'],['mez','Mezzogiorno',180,'da sud'],['lib','Libeccio',225,'da sud-ovest: dalla Libia, impetuoso sulle coste tirreniche'],['pon','Ponente',270,'da ovest'],['mae','Maestrale',315,'da nord-ovest: da Roma, la città «maestra»']];
  const w=frame(el,'',chips(id+'c',V.map(v=>[v[0],v[1]]),'gre'),true);let on='gre';
  const draw=()=>{const v=V.find(x=>x[0]===on),cx=180,cy=110;let g=`<rect width="360" height="220" fill="#f6f9fb"/><circle cx="${cx}" cy="${cy}" r="92" fill="none" stroke="${LINE}" stroke-width="10"/>`;
    V.forEach(([k,n,a])=>{const L=a%90?55:80,o=k===on,x=Math.sin(a*D),y=-Math.cos(a*D),px=Math.cos(a*D)*9,py=Math.sin(a*D)*9;
      g+=`<path d="M${cx+x*L} ${cy+y*L}L${cx+px} ${cy+py}L${cx-px} ${cy-py}Z" fill="${o?RED:a%90?'#9fb2c1':NAVY}"/>`+tl(cx+x*104,cy+y*104+4,n.slice(0,3).toUpperCase(),o?RED:MUTED,'middle')});
    g+=tl(cx,cy-112+6,'N',INK,'middle');w.svg.innerHTML=g;w.read.innerHTML=readRow([['Vento',v[1],RED],['Gradi',v[2]+'°'],['Provenienza',v[3]]])+`<p class="wg-note">Trucco: <strong>gre-sci-li-ma</strong> in senso orario = grecale, scirocco, libeccio, maestrale.</p>`};
  wireChips(w,id+'c',v=>{on=v;draw()});draw();
};

W.misura=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Vento',0,100,1,28),true);
  const draw=()=>{const v=+w.q('#'+id+'v').value;w.q('#'+id+'v-o').textContent=v+' km/h';const kt=v/1.85,ms=v/3.6;let r=Math.round(kt/5)*5;
    let g=`<rect width="360" height="220" fill="#f6f9fb"/>`;const x0=60,y0=110;g+=`<line x1="${x0}" y1="${y0}" x2="${x0+160}" y2="${y0}" stroke="${INK}" stroke-width="2.5"/>`+arrow(x0+150,y0,x0+172,y0,INK,2.5);
    let x=x0;while(r>=50){g+=`<path d="M${x} ${y0}L${x} ${y0-26}L${x+12} ${y0}Z" fill="${INK}"/>`;x+=16;r-=50}while(r>=10){g+=`<line x1="${x}" y1="${y0}" x2="${x-8}" y2="${y0-26}" stroke="${INK}" stroke-width="2.5"/>`;x+=10;r-=10}if(r>=5)g+=`<line x1="${x}" y1="${y0}" x2="${x-4}" y2="${y0-13}" stroke="${INK}" stroke-width="2.5"/>`;
    g+=tl(40,150,'tratto lungo 10 nodi · corto 5 · triangolo 50',MUTED)+tl(40,166,'la freccia punta dove va il vento',MUTED);
    const k=clamp(v/30,0,1);g+=`<line x1="300" y1="190" x2="300" y2="60" stroke="${INK}" stroke-width="2"/><g transform="translate(300 64) rotate(${-90+(1-k)*70})"><path d="M0 -6L${14+k*36} -3L${14+k*36} 3L0 6Z" fill="#e86b3a" stroke="#fff"/></g>`;
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['km/h',v],['m/s',f1(ms),RED],['nodi',f0(kt)]])};
  w.q('#'+id+'v').oninput=draw;draw();
};

W.isobare=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'d','Distanza tra le isobare',14,40,1,26)+chk(id+'c','Con la forza di Coriolis',true),true);
  loop(el,(dt,t)=>{const d=+w.q('#'+id+'d').value,co=w.q('#'+id+'c').checked;w.q('#'+id+'d-o').textContent=d<20?'vicine':d>32?'lontane':'medie';
    let g=`<rect width="360" height="220" fill="#f6f9fb"/>`;const cx=180,cy=110;
    for(let k=4;k>=1;k--)g+=`<ellipse cx="${cx}" cy="${cy}" rx="${k*d*1.5}" ry="${k*d}" fill="${BLUE}" opacity=".08" stroke="${NAVY}"/>`+(d>=22?tl(cx+k*d*1.5-4,cy-4,1000+k*5+'',MUTED,'end'):'');
    g+=`<text x="${cx}" y="${cy+6}" text-anchor="middle" class="wl wbig" style="font-size:18px" fill="${RED}">B</text>`;
    const sp=26/d;for(let k=0;k<8;k++){const a=k*45*D+t*.25*sp*(co?1:0),R=2.5*d,x=cx+Math.cos(a)*R*1.5,y=cy+Math.sin(a)*R;
      const dir=co?a-Math.PI/2-.35:a+Math.PI;const L=10+sp*10;g+=arrow(x,y,x+Math.cos(dir)*L*1.5,y+Math.sin(dir)*L,RED,2.5)}
    w.svg.innerHTML=g;w.read.innerHTML=readRow([['Vento',d<20?'forte':d>32?'debole':'moderato',RED],['Direzione',co?'quasi parallelo alle isobare, antiorario':'perpendicolare alle isobare, verso il centro']])});
};

W.coriolis=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['g','La giostra'],['t','La Terra'],['l','Il lavandino']],'g'),true);let m='g',t=0;
  loop(el,(dt,tt)=>{t=(t+dt*.25)%1.3;let g=`<rect width="360" height="220" fill="#f6f9fb"/>`;const cx=180,cy=110;
    if(m==='g'){g+=`<ellipse cx="${cx}" cy="${cy}" rx="140" ry="80" fill="${SKY}" opacity=".35" stroke="${NAVY}"/>`;for(let k=1;k<4;k++)g+=`<ellipse cx="${cx}" cy="${cy}" rx="${k*35}" ry="${k*20}" fill="none" stroke="${NAVY}" opacity=".3"/>`;
      let d='';const u=Math.min(1,t);for(let s=0;s<=u;s+=.02){const r=s*130,a=-s*1.8;d+=(d?'L':'M')+(cx+Math.cos(a)*r).toFixed(1)+' '+(cy-Math.sin(a)*r*.57).toFixed(1)}
      g+=`<line x1="${cx}" y1="${cy}" x2="${cx+130}" y2="${cy}" stroke="${MUTED}" stroke-dasharray="4 4"/><path d="${d}" fill="none" stroke="${RED}" stroke-width="2.5"/>`+tl(350,cy-6,'direzione voluta',MUTED,'end')+tl(20,24,'la giostra gira: chi cammina verso il bordo devia',NAVY)}
    if(m==='t'){g+=`<circle cx="${cx}" cy="${cy}" r="90" fill="${BLUE}" opacity=".4" stroke="${NAVY}"/><ellipse cx="${cx}" cy="${cy}" rx="90" ry="14" fill="none" stroke="${NAVY}" opacity=".4"/>`;
      g+=`<path d="M${cx} ${cy-80}Q${cx+30} ${cy-30} ${cx+60} ${cy+10}" fill="none" stroke="${RED}" stroke-width="2.5"/><line x1="${cx}" y1="${cy-80}" x2="${cx}" y2="${cy+10}" stroke="${MUTED}" stroke-dasharray="4 4"/>`+tl(20,24,'emisfero nord: deviazione verso destra',NAVY)}
    if(m==='l'){for(let k=0;k<14;k++){const a=-tt*1.2+k*.9,r=90-((tt*20+k*12)%90);g+=arrow(cx+Math.cos(a)*r*1.4,cy+Math.sin(a)*r*.7,cx+Math.cos(a-.3)*(r-6)*1.4,cy+Math.sin(a-.3)*(r-6)*.7,BLUE,2)}g+=`<circle cx="${cx}" cy="${cy}" r="6" fill="${INK}"/>`+tl(20,24,'l’acqua deviata a destra forma un vortice antiorario',NAVY)}
    w.svg.innerHTML=g;w.read.innerHTML=def(m==='g'?'Sulla giostra i punti vicino al centro vanno piano, quelli sul bordo veloci: spostandoti verso l’esterno la tua inerzia ti fa restare indietro e devii.':m==='t'?'Sulla Terra succede lo stesso: chi si muove tra poli ed equatore incontra punti che ruotano a velocità diverse. Nel nostro emisfero la deviazione è sempre verso destra.':'Le masse d’aria che corrono verso una bassa pressione sono deviate a destra e girano attorno al centro in senso antiorario: nasce il ciclone.')});
  wireSeg(w,id+'m',v=>{m=v;t=0});
};

W.scala=el=>{const id='w'+(++uid);
  const B=[[1,'Calma','il fumo sale verticale'],[5,'Bava di vento','le foglie si agitano'],[11,'Brezza leggera',''],[19,'Brezza tesa','le bandiere sventolano'],[28,'Vento moderato','i rami oscillano'],[38,'Vento teso','i rami oscillano vistosamente'],[49,'Vento fresco','mare forte'],[61,'Vento forte','si cammina con difficoltà'],[74,'Burrasca','i rami cominciano a rompersi'],[88,'Vento fortissimo','alberi sradicati'],[102,'Tempesta',''],[117,'Tempesta violenta','disastri'],[999,'Uragano','disastri']];
  const w=frame(el,'',rng(id+'v','Vento',0,130,1,15),true);
  const draw=()=>{const v=+w.q('#'+id+'v').value;w.q('#'+id+'v-o').textContent=v+' km/h';const gr=B.findIndex(b=>v<=b[0]);const cat=gr<=1?['debole',SKY]:gr<=3?['medio',OK]:gr===4?['forte',WARN]:gr===5?['attenzione',WARN]:['non volare',RED];
    let g=`<rect width="360" height="220" fill="#f6f9fb"/>`;B.forEach((b,i)=>{const c=i<=1?SKY:i<=3?OK:i<=5?WARN:RED;g+=`<rect x="${14+i*26}" y="${150-i*9}" width="22" height="${40+i*9}" rx="3" fill="${c}" opacity="${i===gr?1:.3}"/>`+tl(25+i*26,206,i,i===gr?INK:MUTED,'middle')});
    g+=tl(14,30,'grado '+gr+' · '+B[gr][1],INK);w.svg.innerHTML=g;
    w.read.innerHTML=readRow([['Per il parapendio',cat[0],cat[1]],['Si vede che',B[gr][2]||'—'],['m/s',f1(v/3.6)]])};
  w.q('#'+id+'v').oninput=draw;draw();
};

W.brezzevalle=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['g','Giorno'],['n','Notte'],['u','Un versante al sole']],'g'),true);let m='g';
  loop(el,(dt,t)=>{const n=m==='n';let g=(n?NIGHT:BG)+`<path d="M0 50L150 190H210L360 50V220H0Z" fill="${n?'#3d5a3a':'url(#lv-grass)'}"/>`+(m==='u'?`<path d="M0 50L150 190V220H0Z" fill="#1f3d1c" opacity=".35"/>`:'')+(n?`<path d="M0 50L150 190H210L360 50V220H0Z" fill="#0d1a33" opacity=".35"/>`:'');g+=n?moon(300,30):sun(m==='u'?320:180,26,12);
    const up=!n;const L=`M${up?160:40} ${up?180:70}L${up?40:160} ${up?70:180}`,R=`M${up?200:320} ${up?180:70}L${up?320:200} ${up?70:180}`;
    if(m==='u'){g+=flowDash('M200 180L320 70',t,WARM,3)+flowDash('M300 60Q180 20 60 70L150 175',t,BLUE,2.5)}else g+=flowDash(L,t,n?'#9fd0ff':WARM,3);if(m!=='u')g+=flowDash(R,t,n?'#9fd0ff':WARM,3);
    if(m!=='u')g+=flowDash(n?'M180 170L180 60':'M180 60L180 170',t,n?WARM:BLUE,2.5);
    w.svg.innerHTML=g;w.read.innerHTML=def(m==='g'?'Di giorno i pendii al sole scaldano l’aria, che risale i costoni; al centro della valle scende aria più fresca a sostituirla. Di giorno il vento di fondovalle va dalla pianura verso i monti.':m==='n'?'Di notte i pendii si raffreddano: l’aria fredda e pesante scivola verso il fondovalle e risale al centro. Il vento di fondovalle inverte il verso.':'Se un solo versante è al sole (qui quello di destra), l’aria sale da quel lato e scende da quello in ombra: un unico grande giro.')});
  wireSeg(w,id+'m',v=>{m=v});
};

W.brezzemare=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['g','Giorno'],['n','Notte']],'g'),true);let m='g';
  loop(el,(dt,t)=>{const n=m==='n';let g=(n?NIGHT:BG)+`<rect x="0" y="160" width="180" height="60" fill="${n?'#3d5a3a':'#d9c98a'}"/><rect x="180" y="165" width="180" height="55" fill="${n?'#20406a':'#4f86b8'}"/>`+(n?moon(60,30):sun(60,30,12));
    const loopP=n?'M80 150L80 60L280 60L280 150L80 150':'M280 150L280 60L80 60L80 150L280 150';g+=`<path d="M80 150L80 60L280 60L280 150Z" fill="none" stroke="${LINE}" opacity=".2"/>`+flowDash(loopP,t,n?'#9fd0ff':WARM,3);
    g+=tl(90,195,'terra',INK)+tl(270,195,'mare','#fff');w.svg.innerHTML=g;
    w.read.innerHTML=def(n?'<strong>Brezza di terra:</strong> di notte la terra si raffredda prima del mare; l’aria fresca della terra scivola verso il mare.':'<strong>Brezza di mare:</strong> di giorno la terra si scalda più del mare; l’aria calda sale e richiama dal mare aria più fresca e densa.')});
  wireSeg(w,id+'m',v=>{m=v});
};

W.rotori=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['s','Sasso nel torrente'],['b','Barriera bassa'],['m','Montagna']],'m')+rng(id+'v','Velocità',5,40,1,20),true);let m='m';
  loop(el,(dt,t)=>{const v=+w.q('#'+id+'v').value;w.q('#'+id+'v-o').textContent=v+(m==='m'?' km/h':'');const k=v/20;
    let g=m==='m'?BG:`<rect width="360" height="220" fill="#4f86b8"/>`;const h=m==='b'?40:m==='s'?70:110,px=170;
    g+=m==='m'?mtn(60,280,px,200-h,200)+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`:`<ellipse cx="${px}" cy="200" rx="${m==='b'?110:55}" ry="${h}" fill="#8c8378"/>`;
    for(let j=0;j<3;j++){const y0=200-h-14-j*22;g+=flowDash(`M0 ${y0+h*.9}Q${px-60} ${y0+h*.9} ${px} ${y0}Q${px+70} ${y0+h*.3} 360 ${y0+h*.8}`,t*k,'#fff',2)}
    g+=swirl(px+55,200-h*.45,10+k*6,t*k,'#fff',-1)+(m!=='s'?swirl(px+95,195-h*.2,6+k*4,t*k,'#fff',-1):'')+tl(10,24,'sopravvento: sale · sottovento: scende e vortica',m==='m'?NAVY:'#fff');
    w.svg.innerHTML=g;w.read.innerHTML=def(m==='s'?'L’acqua sale un po’ davanti al sasso, lo aggira e dietro forma vortici di schiuma: le foglie restano intrappolate in una giostra.':m==='b'?'Un ostacolo basso viene scavalcato: a valle si crea un rimescolamento disordinato, seguito da ondulazioni che si smorzano.':'Davanti al monte l’aria sale, sulla cima accelera (effetto Venturi), dietro scende e forma vortici: i rotori. Più vento, rotori più forti e più estesi.')});
  wireSeg(w,id+'m',v=>{m=v});
};

W.ostacolo=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'a',[['s','Aria stabile'],['i','Aria instabile']],'s')+seg(id+'f',[['r','Profilo ripido'],['d','Profilo dolce']],'r'),true);let a='s',f='r';
  loop(el,(dt,t)=>{let g=BG+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`;const px=150;
    g+=f==='r'?`<path d="M30 200L${px} 80L${px+40} 200Z" fill="#7fa86a"/>`:`<path d="M60 200L${px} 80Q${px+90} 120 330 200Z" fill="#7fa86a"/>`;
    g+=flowDash(`M0 170L60 160Q${px-20} 90 ${px} 70Q${f==='r'?px+80:px+120} ${a==='i'?40:f==='r'?110:95} 360 ${a==='i'?50:120}`,t,BLUE,3);
    if(a==='i')for(let k=0;k<3;k++){const u=((t*.3+k/3)%1);g+=`<ellipse cx="${px-30+u*30}" cy="${150-u*120}" rx="9" ry="6" fill="${WARM}" opacity="${.8-u*.5}"/>`}
    if(f==='r')g+=swirl(px+40,150,a==='s'?16:10,t,RED,-1)+(a==='s'?swirl(px+80,175,10,t,RED,-1):'');
    w.svg.innerHTML=g;w.read.innerHTML=def((a==='s'?'<strong>Stabile:</strong> l’aria resta aderente al terreno e tende ad aggirare l’ostacolo; vento più forte sui fianchi e vortici sottovento. ':'<strong>Instabile:</strong> l’aria tende a staccarsi e salire: l’ascendenza scavalca il monte e i vortici sottovento si attenuano. ')+(f==='r'?'Con il profilo ripido dietro la cima si formano rotori.':'Con un profilo dolce, come un’ala (parte posteriore lunga circa tre volte l’altezza), la scia è piccola e i rotori quasi spariscono.'))});
  wireSeg(w,id+'a',v=>{a=v});wireSeg(w,id+'f',v=>{f=v});
};

W.gradvento=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'h','Quota sul prato',0,50,1,50),true);const V=h=>30*Math.pow(clamp(h,0,50)/50,.35);
  const draw=()=>{const h=+w.q('#'+id+'h').value;w.q('#'+id+'h-o').textContent=h+' m';const Y=k=>195-k*3.4;
    let g=BG+`<rect y="195" width="360" height="25" fill="${GRASS}"/>`;for(let k=5;k<=50;k+=9){const L=V(k)*3.5;g+=arrow(330,Y(k),330-L,Y(k),BLUE,2.5,f0(V(k))+' km/h',330-L-52,Y(k)+4)}
    g+=glider(120,Y(h)-6,.8)+tl(10,212,'vela: 35 km/h rispetto all’aria','#fff');
    w.svg.innerHTML=g;const vs=35-V(h);w.read.innerHTML=readRow([['Vento qui',f0(V(h))+' km/h',BLUE],['Velocità al suolo',f0(vs)+' km/h'],['Attenzione',h<20?'scendendo il vento cala: se arrivi lento puoi avvicinarti allo stallo':'riserva di velocità prima di entrare nel gradiente']])};
  w.q('#'+id+'h').oninput=draw;draw();
};

W.viragrad=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'b','Inclinazione in virata',0,50,5,35),true);
  const draw=()=>{const b=+w.q('#'+id+'b').value;w.q('#'+id+'b-o').textContent=b+'°';const cx=180,cy=170;
    let g=BG+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`;const tip=(s)=>[cx+s*90*Math.cos(b*D),cy-110-s*90*Math.sin(b*D)];
    g+=`<g transform="rotate(${-b} ${cx} ${cy-110})"><path d="M${cx-95} ${cy-110}Q${cx} ${cy-150} ${cx+95} ${cy-110}L${cx+88} ${cy-102}Q${cx} ${cy-138} ${cx-88} ${cy-102}Z" fill="url(#lv-wing)" stroke="#9a2f22" stroke-width=".6"/></g><line x1="${cx}" y1="${cy-110}" x2="${cx}" y2="${cy}" stroke="${INK}" stroke-width=".7"/><circle cx="${cx}" cy="${cy}" r="6" fill="${NAVY}"/>`;
    const [lx,ly]=tip(-1),[rx,ry]=tip(1);const v=y=>clamp((200-y)/150,0,1)*30;
    g+=arrow(lx-60,ly,lx-60+v(ly)*1.6,ly,BLUE,3,f0(v(ly))+' km/h',lx-60,ly-8)+arrow(rx-60,ry,rx-60+v(ry)*1.6,ry,BLUE,3,f0(v(ry))+' km/h',rx-80,ry+18);
    w.svg.innerHTML=g;w.read.innerHTML=def(`La semiala bassa, interna alla virata, è già lenta perché frenata e ha un’incidenza maggiore; nel gradiente riceve anche <strong>${f0(Math.abs(v(ly)-v(ry)))} km/h</strong> di vento in meno: può stallare. Niente virate strette vicino al suolo.`)};
  w.q('#'+id+'b').oninput=draw;draw();
};

W.shear=el=>{const id='w'+(++uid);
  const F={w:['Wind shear','Forte cambiamento di direzione e intensità del vento tra due masse d’aria che scorrono una sull’altra, per esempio sopra e sotto un’inversione. Al confine c’è turbolenza.'],d:['Discendenza che si allarga','Una forte discendenza, ad esempio sotto un temporale, tocca il suolo e si allarga in ogni direzione come l’acqua di una cascata: raffiche improvvise e violente.'],r:['Restituzione','La sera il suolo restituisce il calore immagazzinato durante il giorno: una salita debole ma estesa che allunga la planata serale. Tipica di fine estate e autunno.']};
  const w=frame(el,'',seg(id+'m',Object.entries(F).map(([k,v])=>[k,v[0]]),'w'),true);let m='w';
  loop(el,(dt,t)=>{let g=(m==='r'?'<rect width="360" height="220" fill="#f3c9a0"/>':BG)+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`;
    if(m==='w'){g+=flowDash('M0 70H360',t,BLUE,3)+flowDash('M360 130H0',t,RED,3)+`<path d="M0 100Q40 90 80 100T160 100T240 100T320 100T400 100" stroke="${INK}" fill="none" stroke-dasharray="3 3"/>`}
    if(m==='d'){g+=flowDash('M180 10V180Q180 195 120 195H20',t,BLUE,4)+flowDash('M180 10V180Q180 195 240 195H340',t,BLUE,4)+(cloud(180,20,2,'#5d6f82'))}
    if(m==='r'){for(let k=0;k<8;k++){const u=((t*.1+k/8)%1);g+=arrow(20+k*44,200-u*60,20+k*44,186-u*60,WARM,2)}}
    w.svg.innerHTML=g;w.read.innerHTML=def(`<strong>${F[m][0]}:</strong> ${F[m][1]}`)});
  wireSeg(w,id+'m',v=>{m=v});
};

/* ===== 5F · Masse d'aria e tempo ===== */
W.foehn=el=>{const id='w'+(++uid);
  const w=frame(el,'',`<button class="btn primary small" type="button" id="${id}-go">Rivedi</button>`,true);let t=0;
  const P=[[30,200,0,20],[95,150,500,15],[180,50,1500,10],[220,90,1000,12.5],[330,200,0,22.5]];
  loop(el,dt=>{t=Math.min(1,t+dt*.08);const seg_=t*4,i=Math.min(3,Math.floor(seg_)),u=seg_-i;const a=P[i],b=P[i+1];const x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u),T=lerp(a[3],b[3],u),h=lerp(a[2],b[2],u);
    let g=BG+mtn(20,340,180,50,200,'#c79a7a')+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`+cloud(120,95,2.4,'#dfe6ee')+cloud(165,60,1.5,'#eef2f6');
    for(let k=0;k<10;k++)g+=`<line x1="${80+k*8}" y1="${120+((t*400+k*11)%60)}" x2="${78+k*8}" y2="${126+((t*400+k*11)%60)}" stroke="${BLUE}" stroke-width="1.5"/>`;
    P.forEach(p=>g+=tl(p[0],p[1]+ (p[1]>190?16:-8),p[3]+'°',NAVY,'middle'));
    g+=`<ellipse cx="${x}" cy="${y-10}" rx="14" ry="10" fill="${T>16?WARM:'#e8a06a'}"/>`+tl(40,24,'Stau (sopravvento)',NAVY)+tl(320,24,'Foehn (sottovento)',RED,'end');
    w.svg.innerHTML=g;const fase=i===0?'sale secca: −1 °C ogni 100 m':i===1?'nube e pioggia: sale satura, −0,5 °C ogni 100 m':i===2?'scende ancora nella nube: si scalda poco':'scende secca: +1 °C ogni 100 m';
    w.read.innerHTML=readRow([['Quota',f0(h)+' m'],['Temperatura',f1(T)+' °C',RED],['Fase',fase]])});
  w.q('#'+id+'-go').onclick=()=>{t=0};
};

W.fronti=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['c','Fronte caldo'],['f','Fronte freddo']],'c'),true);let m='c';
  loop(el,(dt,t)=>{let g=BG+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`;
    if(m==='c'){g+=`<path d="M40 200L340 70V200Z" fill="#9fc3e3" opacity=".55"/>`+flowDash('M20 190L340 60',t,WARM,4)+`<rect x="120" y="130" width="160" height="22" rx="10" fill="#6f7f90"/>`+`<rect x="220" y="95" width="110" height="14" rx="7" fill="#aab6c3"/>`+`<path d="M280 60q20 -8 40 -2" stroke="#fff" stroke-width="3" fill="none"/>`+tl(330,52,'Ci',INK,'end')+tl(300,108,'As',INK)+tl(200,146,'Ns','#fff');for(let k=0;k<12;k++)g+=`<line x1="${130+k*12}" y1="${158+((t*50+k*9)%40)}" x2="${128+k*12}" y2="${166+((t*50+k*9)%40)}" stroke="${BLUE}"/>`;
      g+=`<line x1="20" y1="214" x2="200" y2="214" stroke="${RED}" stroke-width="3"/>`+[0,1,2,3].map(i=>`<path d="M${40+i*40} 214a7 7 0 0 1 14 0" fill="${RED}"/>`).join('')}
    else{g+=`<path d="M20 200L140 200Q170 120 120 60L20 60Z" fill="#9fc3e3" opacity=".7"/>`+flowDash('M360 190L200 190Q170 130 175 40',t,WARM,4)+`<path d="M150 200V80Q140 50 170 34H130L200 18L280 34H230Q250 60 235 80V200Z" fill="#4f6d8f" opacity=".8"/>`;
      g+=`<line x1="20" y1="214" x2="200" y2="214" stroke="${BLUE}" stroke-width="3"/>`+[0,1,2,3].map(i=>`<path d="M${40+i*40} 214l7 -10l7 10Z" fill="${BLUE}"/>`).join('')}
    w.svg.innerHTML=g;w.read.innerHTML=def(m==='c'?'<strong>Fronte caldo:</strong> l’aria calda scivola lentamente sopra la fredda (pendenza dolce). Nubi stratificate: cirri, cirrostrati, altostrati, nembostrati; piogge lunghe ma moderate. Sulle carte: linea con semicerchi rossi.':'<strong>Fronte freddo:</strong> l’aria fredda si incunea sotto la calda e la solleva in fretta (pendenza ripida, circa 1/50). Nubi a sviluppo verticale e temporali. Sulle carte: linea con triangoli blu.')});
  wireSeg(w,id+'m',v=>{m=v});
};

W.ciclone=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['n','Nascita'],['v','Vita'],['o','Occlusione'],['f','Morte']],'v'),true);let m='v';
  loop(el,(dt,t)=>{let g=`<rect width="360" height="220" fill="#f6f9fb"/>`;const cx=170,cy=105;
    const fr=(d,c,tri)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="3"/>`;
    if(m==='n'){g+=fr('M20 110Q100 90 170 110T340 105',INK)+tl(60,80,'aria fredda',BLUE)+tl(60,150,'aria calda',WARM)+arrow(200,80,140,92,BLUE,2.5)+arrow(120,140,190,125,WARM,2.5)}
    else{const n=m==='f'?2:4;for(let k=n;k>=1;k--)g+=`<ellipse cx="${cx}" cy="${cy}" rx="${k*30}" ry="${k*20}" fill="${BLUE}" fill-opacity=".07" stroke="${NAVY}" stroke-opacity=".5"/>`;
      g+=`<text x="${cx}" y="${cy+6}" text-anchor="middle" class="wl wbig" style="font-size:18px" fill="${RED}">B</text>`;
      if(m==='v'){g+=fr(`M${cx} ${cy}Q${cx+60} ${cy+10} ${cx+100} ${cy+60}`,RED)+fr(`M${cx} ${cy}Q${cx-20} ${cy+60} ${cx-70} ${cy+95}`,BLUE)+tl(cx+90,cy+80,'fronte caldo',RED)+tl(cx-150,cy+90,'fronte freddo',BLUE)+tl(cx+10,cy+70,'settore caldo',WARM)}
      if(m==='o')g+=fr(`M${cx} ${cy}Q${cx+20} ${cy+40} ${cx+30} ${cy+60}`,'#7a4fa0')+fr(`M${cx+30} ${cy+60}Q${cx+70} ${cy+70} ${cx+100} ${cy+95}`,RED)+fr(`M${cx+30} ${cy+60}Q${cx} ${cy+90} ${cx-30} ${cy+105}`,BLUE)+tl(cx+40,cy+40,'fronte occluso','#7a4fa0');
      for(let k=0;k<6;k++){const a=-t*.6+k*60*D,R=70;g+=arrow(cx+Math.cos(a)*R*1.4,cy+Math.sin(a)*R*.9,cx+Math.cos(a-.25)*R*1.4,cy+Math.sin(a-.25)*R*.9,MUTED,2)}}
    w.svg.innerHTML=g;w.read.innerHTML=def(m==='n'?'Il fronte polare comincia a ondulare: lembi d’aria calda salgono verso nord, lingue d’aria fredda scendono verso sud.':m==='v'?'Al centro la pressione è minima; il vento gira in senso antiorario. Il fronte caldo è seguito dal settore caldo e dal fronte freddo, più veloce.':m==='o'?'Il fronte freddo raggiunge il caldo partendo dal centro: l’aria calda è sollevata e si forma il fronte occluso.':'Le differenze tra le masse d’aria si attenuano, il fronte si dissolve e restano pochi banchi di nubi.')});
  wireSeg(w,id+'m',v=>{m=v});
};

W.perturbazione=el=>{const id='w'+(++uid);
  const F=[['Bel tempo','cielo azzurro, brezze locali','alta','—'],['Arrivano i cirri','il fronte caldo è a circa mille chilometri','scende','—'],['Cirrostrati e altostrati','il sole si vela, la temperatura sale','scende','da sud sud-ovest'],['Nembostrati','cielo grigio, piogge continue','scende','da sud sud-ovest'],['Settore caldo','strati, poche nubi a sviluppo verticale','quasi costante','da ovest'],['Fronte freddo','cumulonembi, rovesci e temporali, la temperatura cala','risale','da nord-ovest'],['Cielo di coda','aria secca e limpida, cumuli: ottime condizioni per volare','alta','da nord-ovest']];
  const w=frame(el,'',rng(id+'f','Passa il tempo',0,6,1,0),true);
  loop(el,(dt,t)=>{const f=+w.q('#'+id+'f').value;w.q('#'+id+'f-o').textContent=(f+1)+'/7';
    let g=`<rect width="360" height="220" fill="${f===3?'#8e9aa6':f===5?'#6f7f90':f===2||f===4?'#b7c7d6':'#7fb0dc'}"/><rect y="195" width="360" height="25" fill="${GRASS}"/>`;
    if(f===0||f===6)g+=sun(300,40,14);if(f===6)g+=cloud(90,80,1.2)+cloud(200,70,1);
    if(f===1)g+=sun(300,40,14)+`<path d="M40 40q30 -10 60 -2t60 -6M120 70q30 -10 60 -2" stroke="#fff" stroke-width="3" fill="none"/>`;
    if(f===2)g+=`<circle cx="300" cy="40" r="14" fill="#f2e3a0" opacity=".6"/><rect x="0" y="30" width="360" height="40" fill="#fff" opacity=".4"/><rect x="0" y="90" width="360" height="30" fill="#aab6c3" opacity=".8"/>`;
    if(f===3){g+=`<rect x="0" y="40" width="360" height="90" fill="#5d6f82"/>`;for(let k=0;k<30;k++)g+=`<line x1="${(k*13)%360}" y1="${130+((t*90+k*17)%65)}" x2="${(k*13)%360-3}" y2="${138+((t*90+k*17)%65)}" stroke="#cfe6ff"/>`}
    if(f===4)g+=`<rect x="0" y="100" width="360" height="25" fill="#c9d3dc"/>`;
    if(f===5){g+=`<path d="M130 195V80Q120 50 150 36H100L180 18L280 36H220Q245 60 230 80V195Z" fill="#41566d"/>`;for(let k=0;k<14;k++)g+=`<line x1="${140+k*6}" y1="${150+((t*90+k*17)%45)}" x2="${137+k*6}" y2="${158+((t*90+k*17)%45)}" stroke="#cfe6ff"/>`}
    w.svg.innerHTML=g;const p=F[f];w.read.innerHTML=readRow([['Fase',p[0],RED],['Pressione',p[2]],['Vento',p[3]]])+def(p[1])});
};

W.occluso=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['f','A carattere freddo'],['c','A carattere caldo']],'f'),true);let m='f';
  loop(el,(dt,t)=>{let g=BG+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`;const f=m==='f';
    g+=`<path d="M20 200L${f?150:110} 200Q${f?180:150} 140 ${f?130:120} 60L20 60Z" fill="${f?'#6fa3d6':'#9fc3e3'}" opacity=".8"/>`+tl(40,130,f?'aria più fredda':'aria fredda',NAVY);
    g+=`<path d="M340 200L${f?170:190} 200Q${f?200:230} 150 ${f?160:240} 80L340 80Z" fill="${f?'#9fc3e3':'#6fa3d6'}" opacity=".7"/>`+tl(330,150,f?'aria meno fredda':'aria più fredda',NAVY,'end');
    g+=flowDash('M200 40Q180 20 160 10',t,WARM,4)+tl(210,40,'aria calda sollevata',WARM);
    w.svg.innerHTML=g;w.read.innerHTML=def(f?'L’aria dietro il fronte freddo è più fredda di quella davanti al fronte caldo: si incunea sotto e al suolo c’è un fronte freddo.':'L’aria dietro il fronte freddo è meno fredda di quella davanti al caldo: scorre sopra, e al suolo c’è un fronte caldo.')});
  wireSeg(w,id+'m',v=>{m=v});
};

W.anticiclone=el=>{const id='w'+(++uid);
  const w=frame(el,'',seg(id+'m',[['e','D’estate'],['i','D’inverno']],'e'),true);let m='e';
  loop(el,(dt,t)=>{let g=`<rect width="360" height="220" fill="#f6f9fb"/>`;const cx=90,cy=110;
    for(let k=3;k>=1;k--)g+=`<ellipse cx="${cx}" cy="${cy}" rx="${k*24}" ry="${k*18}" fill="${WARM}" fill-opacity=".08" stroke="${NAVY}" stroke-opacity=".5"/>`;
    g+=`<text x="${cx}" y="${cy+6}" text-anchor="middle" class="wl wbig" style="font-size:18px" fill="${BLUE}">A</text>`;
    for(let k=0;k<6;k++){const a=t*.6+k*60*D,R=50;g+=arrow(cx+Math.cos(a)*R,cy+Math.sin(a)*R*.75,cx+Math.cos(a+.25)*R,cy+Math.sin(a+.25)*R*.75,MUTED,2)}
    g+=`<rect x="190" y="20" width="160" height="180" rx="10" fill="${m==='e'?'#cfe6f7':'#dde6ee'}"/>`+(SUNX=320,mtn(190,350,300,60,200,'#7fa86a'))+sun(320,40,10);
    if(m==='i')g+=`<rect x="190" y="150" width="160" height="50" fill="#fff" opacity=".85"/>`+tl(200,175,'nebbia in valle',NAVY);
    w.svg.innerHTML=g;w.read.innerHTML=def(m==='e'?'L’aria scende dal centro e si allarga in senso orario: bel tempo, venti deboli, spesso un’inversione da subsidenza tra 2000 e 4000 m. Ottimo per volare in montagna.':'D’inverno il suolo si raffredda di notte: inversione al suolo, nebbie e nubi basse che possono durare tutto il giorno nelle valli, mentre in montagna splende il sole.')});
  wireSeg(w,id+'m',v=>{m=v});
};

W.onde=el=>{const id='w'+(++uid);
  const w=frame(el,'',rng(id+'v','Vento stabile in quota',0,60,1,30),true);
  loop(el,(dt,t)=>{const v=+w.q('#'+id+'v').value;w.q('#'+id+'v-o').textContent=v+' km/h';const on=v>=20,A=on?clamp((v-15)/2,0,18):0;
    let g=BG+mtn(20,200,100,70,200,'#c79a7a')+`<rect y="200" width="360" height="20" fill="${GRASS}"/>`+cloud(60,80,1.6,'#5d6f82');
    let d='M0 60L100 55';for(let x=110;x<=360;x+=6)d+=`L${x} ${60+A*Math.sin((x-110)/90*2*Math.PI)}`;g+=flowDash(d,t,BLUE,3);
    if(on){for(const x of[178,268])g+=`<ellipse cx="${x}" cy="${60-A-8}" rx="26" ry="7" fill="#fff"/>`;g+=swirl(200,170,10+A*.4,t,RED,-1)+swirl(290,175,8+A*.3,t,RED,-1)}
    w.svg.innerHTML=g;w.read.innerHTML=on?readRow([['Onda','presente'],['Segni','nubi lenticolari sulle creste'],['Sotto','rotori ad asse orizzontale']])+verdict(false,'Ascendenze forti ma con vento e turbolenze: col parapendio è volo a rischio.'):def('Con vento debole l’aria scavalca la catena senza oscillare.')});
};
})();
