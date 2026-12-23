/* fizLOGOS MG02/MG03 · mount(root) → {stop,redraw}. Isolated CSS class namespace. */
(function(g){
'use strict';
const P=g.FizMGPhysics;
function fmt(value, digits = 2) {
  const rounded = value.toFixed(digits);
  return (Number(rounded) === 0 ? (0).toFixed(digits) : rounded).replace('.', ',').replace('-', '−');
}
const c = {
  b: '#1B4D6E', r: '#B83B24', g: '#235C46', o: '#9A671F',
  ink: '#171614', grid: '#DDD6C9', paper: '#FCFBF8'
};
const range = (id, label, min, max, step, value) => `<label class="mg-field">
  ${label}
  <span data-out="${id}" aria-hidden="true"></span>
  <input data-in="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">
</label>`;
const sel = (id, label, options) => `<label class="mg-field">
  ${label}
  <select data-in="${id}">${options.map(([value, name]) =>
    `<option value="${value}">${name}</option>`).join('')}</select>
</label>`;
const buttons=`<div class="mg-buttons"><div class="sim-mode-switch" role="group" aria-label="Tryb wizualizacji"><button type="button" data-view="anim" aria-pressed="true">Animacja</button><button type="button" data-view="static" aria-pressed="false">Statyczna</button></div><button type="button" data-action="play">Odtwórz</button><button type="button" data-action="reset">Od początku</button></div>`;
const visual = '<div class="mg-visual" data-el="visual" tabindex="0" role="group" aria-label="Wizualizacja z przewijaniem poziomym"></div>';
const svg=(body,desc,w=600,h=330)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${desc}"><rect width="${w}" height="${h}" rx="4" fill="${c.paper}"/>${body}</svg>`;
const text=(x,y,s,color=c.ink,anchor='start',size=14)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-size="${size}" font-family="Arial,sans-serif">${s}</text>`;
const line=(x,y,X,Y,color=c.grid,sw=1,dash='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${color}" stroke-width="${sw}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
const path=(pts,color,sw=2,dash='')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linejoin="round" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
function arrow(x, y, endX, endY, color = c.ink) {
  const length = Math.hypot(endX - x, endY - y);
  if (length < 0.1) return '';
  const unitX = (endX - x) / length;
  const unitY = (endY - y) / length;
  const head = Math.min(9, length * 0.45);
  const baseX = endX - head * unitX;
  const baseY = endY - head * unitY;
  const offsetX = head * unitY / 2;
  const offsetY = head * unitX / 2;
  return line(x, y, endX, endY, color, 2.4) +
    `<path d="M${endX} ${endY}
      L${baseX + offsetX} ${baseY - offsetY}
      L${baseX - offsetX} ${baseY + offsetY}Z" fill="${color}"/>`;
}
const circle=(x,y,r,fill,stroke=c.ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const read=(pairs)=>pairs.map(([label,val])=>`<div><span>${label}</span><strong>${val}</strong></div>`).join('');
function common(root, html, { draw, step, reset, change, rewind = () => {} }) {
  root.innerHTML = html;
  const panel = root.firstElementChild;
  const find = selector => panel.querySelector(selector);
  const get = id => find(`[data-in="${id}"]`);
  const val = id => Number(get(id).value);
  const play = find('[data-action="play"]');
  const viewBtns = [...panel.querySelectorAll('[data-view]')];
  let viewMode = 'anim';
  let raf = 0;
  let running = false;
  let last = null;
  let stopped = false;
  const api = { find, get, val, output };

  function syncViewMode(nextMode) {
    viewMode = nextMode;
    viewBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === viewMode)));
    play.disabled = viewMode === 'static';
  }

  function output(id, value) {
    find(`[data-out="${id}"]`).textContent = value;
    get(id).setAttribute('aria-valuetext', value);
  }

  function pause() {
    running = false;
    cancelAnimationFrame(raf);
    last = null;
    play.textContent = 'Odtwórz';
  }

  function redraw() {
    if (!stopped) draw(api);
  }

  function frame(now) {
    if (!running || stopped) return;
    const dt = last === null ? 0 : Math.min(0.1, (now - last) / 1000);
    last = now;
    const keepPlaying = step(api, dt);
    redraw();
    if (keepPlaying) raf = requestAnimationFrame(frame);
    else pause();
  }

  function start() {
    running = true;
    play.textContent = 'Pauza';
    raf = requestAnimationFrame(frame);
  }

  viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.view;
      if (next === viewMode) return;
      if (next === 'static') pause();
      syncViewMode(next);
      redraw();
    });
  });

  play.addEventListener('click', () => {
    if (viewMode === 'static') return;
    if (running) {
      pause();
      return;
    }
    if (stopped) return;
    rewind(api);
    start();
  });
  find('[data-action="reset"]').addEventListener('click', () => {
    pause();
    syncViewMode('anim');
    reset(api);
    redraw();
  });
  panel.querySelectorAll('input, select').forEach(control => {
    control.addEventListener('input', () => {
      pause();
      change(api, control.dataset.in);
      redraw();
    });
  });
  redraw();
  start();
  return {
    stop() {
      pause();
      stopped = true;
    },
    redraw
  };
}
function mountLorentz(root){
 const html=`<article class="mg-lab" data-kind="lorentz">
   <h3>Tor ładunku w jednorodnym polu magnetycznym</h3>
   <p>Przewidź, w którą stronę zakrzywi się tor. Zmień znak ładunku, a potem ustaw pole na zero lub kąt na 0° albo 180°.</p>
   <div class="mg-controls">
     ${sel('q','Znak ładunku',[[1,'+1 mC'],[-1,'−1 mC']])}
     ${range('B','Indukcja B',0,2,.1,1)}
     ${range('alpha','Kąt α względem osi pola',0,180,5,90)}
     ${range('t','Czas modelu',0,12,.001,0)}
   </div>
   ${buttons}
   ${visual}
   <div class="mg-read" data-el="read"></div>
   <p data-el="summary" class="mg-summary"></p>
   <details>
     <summary>Model i interpretacja</summary>
     <p>Modelowa cząstka ma masę 1 g, moduł ładunku 1 mC i prędkość początkową 2 m/s.
       Uwzględniamy wyłącznie pole magnetyczne. Oś s wskazuje w głąb kartki i wyznacza zwrot B
       dla B &gt; 0. Przy zerowym polu oś s pozostaje kierunkiem odniesienia dla kąta α.
       Rzut boczny pokazuje przemieszczenie wzdłuż osi s. Strzałki v⊥ i F mają osobne skale.
       Promień r jest zdefiniowany dla B &gt; 0 i v⊥ &gt; 0.</p>
     <p>F = q(v × B), |F| = |q|vB sin α, r = mv⊥/(|q|B), E<sub>k</sub> = mv²/2, F · v = 0.</p>
   </details>
 </article>`;
 let time = 0;
 function draw(a){const B=a.val('B'),al=a.val('alpha'),q=a.val('q'),t=time,z=P.lorentz(B,al,q,t);
  a.output('B',fmt(B,1)+' T');a.output('alpha',al+'°');a.output('t',fmt(t,2)+' s');
  const all=Array.from({length:301},(_,i)=>P.lorentz(B,al,q,12*i/300));
  const xs=all.map(p=>p.x),ys=all.map(p=>p.y), minX=Math.min(0,...xs),maxX=Math.max(0,...xs),minY=Math.min(0,...ys),maxY=Math.max(0,...ys);
  const scale=Math.min(190/Math.max(maxX-minX,.4),155/Math.max(maxY-minY,.4));
  const ox=150-scale*(minX+maxX)/2,oy=161+scale*(minY+maxY)/2;
  const map=p=>[ox+scale*p.x,oy-scale*p.y];
  const sm=all.map(p=>p.s),lo=Math.min(0,...sm),hi=Math.max(0,...sm),sc=Math.min(220/Math.max(hi-lo,.4),190/Math.max(maxX-minX,.4));
  const sx=450-sc*(lo+hi)/2,sy=161+sc*(minX+maxX)/2, side=p=>[sx+sc*p.s,sy-sc*p.x];
  const [x,y]=map(z),[X,Y]=side(z);let d=text(14,22,'A · Rzut poprzeczny (x, y)',c.ink,'start',15)+text(314,22,'B · Rzut boczny (s, x)',c.ink,'start',15)+line(300,8,300,318);
  for(let i=40;i<280;i+=40)for(let j=48;j<274;j+=40)if(B>0)d+=circle(i,j,5,'none',c.grid)+line(i-3,j-3,i+3,j+3,c.grid)+line(i-3,j+3,i+3,j-3,c.grid);
  d+=line(16,oy,284,oy,c.grid)+line(ox,38,ox,284,c.grid)+line(316,sy,584,sy,c.grid)+line(sx,38,sx,284,c.grid);
  const trace=Array.from({length:Math.max(2,Math.ceil(t*25)+1)},(_,i)=>i); // sampling independent of rendering time
  const past=trace.map((_,i)=>P.lorentz(B,al,q,t*i/(trace.length-1)));
  d+=path(all.map(map),'#857E72',1.3,'4 4')+path(all.map(side),'#857E72',1.3,'4 4')+path(past.map(map),c.b,3)+path(past.map(side),c.b,3);
  d+=circle(ox,oy,3,c.ink)+circle(sx,sy,3,c.ink)+circle(x,y,7,q>0?c.r:c.g)+circle(X,Y,7,q>0?c.r:c.g);
  d+=text(x,y+4,q>0?'+':'−','#FFFFFF','middle',12)+text(X,Y+4,q>0?'+':'−','#FFFFFF','middle',12);
  if(z.vp>1e-10){let vx=x+z.vx*20,vy=y-z.vy*20;d+=arrow(x,y,vx,vy,c.g)+text(vx+5,vy-5,'v⊥',c.g,'start',12);}
  if(z.F>1e-12){let fx=x+z.fx/.004*42,fy=y-z.fy/.004*42;d+=arrow(x,y,fx,fy,c.r)+text(fx+5,fy-5,'F',c.r,'start',12);}
  d+=text(15,301,B>0?'⊗ B w głąb kartki':'B = 0',c.b)+text(15,318,'v⊥: zielona  •  F: czerwona',c.ink,'start',12)+text(315,301,'s →  •  x ↑',c.ink)+text(315,318,'Linia przerywana: przewidywany tor',c.ink,'start',12);
  // scale bars in each orthographic view; arrow vectors are independent of spatial scale
  for(const [x0,k] of [[205,scale],[505,sc]]){let meters=10**Math.floor(Math.log10(55/k));let len=meters*k;d+=line(x0,274,x0+len,274,c.ink,2)+text(x0+len/2,268,fmt(meters,meters<1?2:0)+' m',c.ink,'middle',11);}
  a.find('[data-el="visual"]').innerHTML=svg(d,'Dwa rzuty toru: poprzeczny z wektorami siły i prędkości oraz boczny wzdłuż pola. Opis liczbowy poniżej.');
  a.find('[data-el="read"]').innerHTML=read([['Siła |F|',fmt(z.F*1000,3)+' mN'],['Promień r',z.r===null?'— (brak okręgu)':fmt(z.r,3)+' m'],['v⊥ / v∥',fmt(z.vp,2)+' / '+fmt(z.vs,2)+' m/s'],['Energia kinetyczna',fmt(z.E*1000,3)+' mJ'],['Moc F · v',fmt(z.power,6)+' W'],['Położenie (x; y; s)',[z.x,z.y,z.s].map(x=>fmt(x,2)).join('; ')+' m']]);
  a.find('[data-el="summary"]').textContent=z.F<1e-12?'Siła wynosi zero. Ruch prostoliniowy; rzut poprzeczny może być punktem. Energia nie zmienia się.':`Ładunek ${q>0?'dodatni':'ujemny'}: początkowa siła ${q>0?'w górę':'w dół'}. ${Math.abs(z.vs)<1e-10?'Tor kołowy.':'Tor śrubowy.'} Obecnie Fₓ = ${fmt(z.fx*1000,3)} mN, Fᵧ = ${fmt(z.fy*1000,3)} mN. Energia stała.`;
 }
 return common(root, html, {
   draw,
   step(a, dt) {
     time = Math.min(12, time + dt);
     a.get('t').value = time;
     return time < 12;
   },
   rewind(a) {
     if (time < 12) return;
     time = 0;
     a.get('t').value = time;
   },
   reset(a) {
     time = 0;
     a.get('t').value = time;
   },
   change(a, input) {
     time = input === 't' ? a.val('t') : 0;
     a.get('t').value = time;
   }
 });
}
function mountInduction(root){
 const html=`<article class="mg-lab" data-kind="induction">
   <h3>Magnes w ruchu względem cewki</h3>
   <p>Porównaj strumień i SEM w tym samym położeniu przy ruchu w obu kierunkach.
     Ustaw prędkość na zero. Nawet przy dużym strumieniu SEM spada wtedy do zera.</p>
   <div class="mg-controls">
     ${range('x','Położenie magnesu x',-.4,.4,.001,-.25)}
     ${range('u','Prędkość ruchu u',-.2,.2,.01,.1)}
   </div>
   ${buttons}
   ${visual}
   <div class="mg-read" data-el="read"></div>
   <p data-el="summary" class="mg-summary"></p>
   <details>
     <summary>Model i interpretacja</summary>
     <p>Normalna n wskazuje w prawo (+x). Patrząc od prawej, dodatni obieg biegnie przeciwnie
       do ruchu wskazówek zegara. Północny biegun magnesu jest po prawej stronie. Cewka ma
       N = 200 zwojów, a opór obwodu wynosi R = 20 Ω. Strumień przez pojedynczy zwój spełnia
       Φ(x) = Φ₀[1 + (x/a)²]<sup>−3/2</sup>, gdzie Φ₀ = 2 mWb, a a = 0,10 m. Magnes modelujemy
       jako punktowy dipol na osi kołowego zwoju. Pomijamy samoindukcję i przyjmujemy stały opór.
       Wtedy SEM = −N(dΦ/dx)u oraz I = SEM/R.</p>
     <p>Wykresy pokazują pełny przejazd przy aktualnie ustawionej prędkości. Kropki wskazują bieżący
       czas na tej trajektorii. Przy u = 0 obie krzywe są stałe na pokazanym odcinku 5 s.
       Po dotarciu do brzegu magnes zatrzymuje się. Pauza zatrzymuje upływ czasu modelu
       i zachowuje ustawioną prędkość.</p>
   </details>
 </article>`;
 let position = -0.25;
 let edgeSpeed = 0;
 function draw(a){const x=position,u=a.val('u'),z=P.induction(x,u);a.output('x',fmt(x,3)+' m');a.output('u',fmt(u,2)+' m/s');
 const X=300+x*520,y=100;let d=text(15,22,'A · Cewka i magnes na wspólnej osi',c.ink,'start',15)+line(30,y,570,y,c.grid,1,'5 4');
 // draw magnet before coil so overlapping conceptual dipole is legible
 d+=`<rect x="${X-36}" y="${y-15}" width="36" height="30" fill="#D9E5EB" stroke="${c.ink}"/><rect x="${X}" y="${y-15}" width="36" height="30" fill="#EFD8D0" stroke="${c.ink}"/>`+text(X-18,y+5,'S',c.b,'middle')+text(X+18,y+5,'N',c.r,'middle');
 for(let k=-2;k<=2;k++)d+=`<ellipse cx="${300+k*8}" cy="${y}" rx="9" ry="47" fill="none" stroke="${c.o}" stroke-width="2.4"/>`;
 d+=arrow(324,49,385,49,c.b)+text(390,54,'n (+x)',c.b)+text(15,161,'Dodatni obieg: ↺ od prawej',c.ink);
 if(u)d+=arrow(X,67,X+Math.sign(u)*Math.abs(u)*250,67,c.ink);else d+=text(X,67,'u = 0',c.ink,'middle');
 d+=line(284,147,284,178,c.ink,1.5)+line(284,178,291,178,c.ink,1.5)+circle(304,178,13,'#FCFBF8')+text(304,183,'A',c.ink,'middle')+line(317,178,325,178,c.ink,1.5)+line(325,178,325,100,c.ink,1.5)+line(325,100,325-1,100,c.ink,1.5);
 const dir=z.I>1e-12?'↺ (+)':z.I< -1e-12?'↻ (−)':'I = 0';d+=text(565,161,dir,c.r,'end',17);
 // two synchronized graphs, same time domain; fixed y scales, model pass from edge to edge
 const h=u===0?5:.8/Math.abs(u), start=u===0?x:-Math.sign(u)*.4, now=u===0?0:(x-start)/u;
 const graphs=[{top:215,label:'B · Φ(t) [mWb]  /  t [s]',max:2.2,min:0,color:c.b,f:p=>p.phi*1000},{top:370,label:'C · SEM(t) [V]  /  t [s]',max:.8,min:-.8,color:c.r,f:p=>p.emf}];
 for(const o of graphs){const y0=o.top+15,bottom=o.top+104, gx=t=>66+510*t/h,gy=v=>bottom-(v-o.min)/(o.max-o.min)*(bottom-y0);
  d+=text(15,o.top,o.label,o.color,'start',15);for(let i=0;i<=4;i++){const vv=o.min+(o.max-o.min)*i/4;d+=line(66,gy(vv),576,gy(vv),i===2&&o.min<0?c.ink:c.grid)+text(60,gy(vv)+4,fmt(vv,2),c.ink,'end',11);}
  const samples=Array.from({length:201},(_,i)=>{let t=h*i/200;return [gx(t),gy(o.f(P.induction(start+u*t,u)))];});
  d+=path(samples,o.color,2.6)+line(gx(now),y0,gx(now),bottom,c.ink,1.3,'4 3')+circle(gx(now),gy(o.f(z)),4,o.color,o.color)+line(66,y0,66,bottom,c.ink);
  for(let i=0;i<=4;i++){let tt=h*i/4;d+=text(gx(tt),bottom+15,fmt(tt,1),c.ink,'middle',11);}
 }
 a.find('[data-el="visual"]').innerHTML=svg(d,'Magnes i cewka oraz dwa wykresy na wspólnej osi czasu pełnego przejazdu, z kropkami w aktualnym czasie. Znaki i odczyty liczbowe poniżej.',600,510);
 a.find('[data-el="read"]').innerHTML=read([['Strumień Φ',fmt(z.phi*1000,3)+' mWb'],['Zmiana dΦ/dt',fmt(z.derivative*u*1000,3)+' mWb/s'],['SEM',fmt(z.emf,4)+' V'],['Prąd I',fmt(z.I*1000,3)+' mA'],['Zwrot obiegu',dir],['Czas modelowego przejazdu',u===0?'—':fmt(now,2)+' / '+fmt(h,2)+' s']]);
 a.find('[data-el="summary"]').textContent=Math.abs(z.emf)<1e-12?(u===0?'Magnes nieruchomy: dΦ/dt = 0, SEM = 0.':'W środku cewki strumień osiąga maksimum, chwilowa SEM = 0.'):`Strumień ${z.derivative*u>0?'rośnie':'maleje'}, SEM ${z.emf>0?'dodatnia':'ujemna'}, prąd ${z.emf>0?'przeciwnie do wskazówek zegara':'zgodnie ze wskazówkami zegara'} patrząc od prawej.`;
 }
 return common(root, html, {
   draw,
   step(a, dt) {
     const speed = a.val('u');
     if (speed === 0) return false;
     // Store the exact position. The range input rounds its value to a 1 mm step.
     const next = position + speed * dt;
     const reachedEdge = speed > 0 ? next >= 0.4 : next <= -0.4;
     position = Math.max(-0.4, Math.min(0.4, next));
     a.get('x').value = position;
     if (reachedEdge) {
       edgeSpeed = speed;
       a.get('u').value = 0;
     }
     return !reachedEdge;
   },
   reset(a) {
     position = -0.25;
     edgeSpeed = 0;
     a.get('x').value = position;
     a.get('u').value = 0.1;
   },
   rewind(a) {
     if (edgeSpeed && Math.abs(position) >= 0.4 && a.val('u') === 0) a.get('u').value = -edgeSpeed;
     edgeSpeed = 0;
   },
   change(a, input) {
     if (input === 'x') position = a.val('x');
     if (input === 'u') edgeSpeed = 0;
   }
 });
}
g.FizMG={mountLorentz,mountInduction};
})(globalThis);
