const seconds = 20;
const ink = '#1d0b2e', cream = '#fff3d6', lime = '#c6ff1a', pink = '#ff2d87';
const clamp = x => Math.min(1, Math.max(-1, x));

// The green band shows the counterweight needed to level the tray.
export function balance(t, thumb, phase) {
  const sway = Math.sin(t * 1.67 + phase) * .69 + Math.sin(t * 3.4) * .23;
  const target = sway * Math.min(1, t / 2) * (.72 + t / 70);
  const tilt = thumb - target;
  return { target, tilt, loss: Math.max(0, Math.abs(tilt) - .22) * 1.85 };
}

function play({ root, audio, rng, points = 20 }) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'width:100%;height:100%;touch-action:none;cursor:ew-resize';
  canvas.setAttribute('aria-label', 'Coffee run. Slide left or right to stay in the green.');
  root.append(canvas);
  const c = canvas.getContext('2d'), phase = rng() * Math.PI * 2;
  let w, h, unit, thumb = 0, shots = 11, last = 0, spill = -1, side = 1;
  function resize() {
    w = root.clientWidth; h = root.clientHeight;
    unit = Math.min(w / 390, h / 680);
    const d = Math.min(devicePixelRatio, 2);
    canvas.width = w * d; canvas.height = h * d;
    c.setTransform(d * unit, 0, 0, d * unit, d*w/2, d*h/2);
  }
  resize();
  const move = e => { thumb = clamp((e.clientX - w/2) / (145 * unit)); };
  canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); move(e); };
  canvas.onpointermove = e => { if (canvas.hasPointerCapture(e.pointerId)) move(e); };

  function paint(fill, line = 0) {
    c.fillStyle = fill; c.fill();
    if (line) { c.lineWidth = line; c.strokeStyle = ink; c.stroke(); }
  }
  function box(x,y,a,b,fill,r=0,line=0) {
    c.beginPath(); c.roundRect(x,y,a,b,r); paint(fill,line);
  }
  function oval(x,y,a,b,fill,line=0) {
    c.beginPath(); c.ellipse(x,y,a,b,0,0,Math.PI*2); paint(fill,line);
  }
  function label(text,y,size,color=ink,x=0) {
    c.fillStyle = color; c.font = size+'px Chango, sans-serif'; c.textAlign = 'center';
    c.fillText(text,x,y);
  }

  function hall(t, target) {
    const depth = Math.hypot(w,h)/unit;
    c.save();
    c.rotate(-target * .28);
    c.translate(0,-104);
    box(-depth,-depth,2*depth,2*depth,'#1c1420');
    // Receding ceiling lights, cubicles and employees pass in perspective.
    for (let i=8; i>=0; i--) {
      const z = 2 ** ((i + t % 1)*.78 - 3);
      c.save(); c.scale(z,z);
      box(-165,-147,330,294,'#46483a',0,4);
      box(-82,-138,164,13,'#c8d88c',4,3);
      box(-320,102,640,68,'#251c26',0,3);
      for (const s of [-1,1]) {
        c.save(); c.scale(s,1);
        oval(160,5,30,36,'#a8583a',4);
        oval(145,-5,13,15,cream,3); oval(139,-3,6,7,ink);
        box(105,5,32,42,ink,3);
        box(101,7,5,37,lime);
        box(84,39,280,85,'#566349',4,4);
        box(82,36,280,11,'#8b9270',4,3);
        box(94,60,30,36,'#a99a62',2,2);
        c.restore();
      }
      c.restore();
    }
    const door = 1 + 3 * Math.max(0,t-17)/3;
    c.scale(door,door);
    box(-68,-97,136,201,ink,8);
    box(-58,-88,116,190,'#93552a',4);
    box(-55,-52,110,32,ink,4);
    label('GORGE',-31,16,cream);
    oval(42,21,8,8,lime,3);
    c.restore();
    // the same dirty dark as the rest of the floor, and the light over the door going
    c.fillStyle = `rgba(20,8,26,${.1 + .12 * Math.max(0, Math.sin(t*2.3) * Math.sin(t*5.1))})`; c.fillRect(-depth,-depth,2*depth,2*depth);
    const v = c.createRadialGradient(0,-60,90,0,-20,Math.hypot(w,h)/unit*.56); v.addColorStop(0,'#14081a00'); v.addColorStop(1,'#0d0512ee');
    c.fillStyle = v; c.fillRect(-depth,-depth,2*depth,2*depth);
  }

  function cup(t, tilt) {
    c.save(); c.translate(0, 40+5*Math.sin(t*10));
    c.rotate(tilt*.46);
    oval(0,93,166,38,ink);
    oval(0,85,166,38,'#ff8a1f',5);
    oval(0,83,145,29,'#ffcd47');
    oval(86,17,47,44,cream,6); oval(90,16,25,22,'#782eb9',5);
    const glaze = c.createLinearGradient(-90,0,90,0);
    ['#f9adbb',cream,'#fff','#ffdaa3','#d56e97'].forEach((v,i)=>glaze.addColorStop(i/4,v));
    c.beginPath(); c.moveTo(-96,-27); c.lineTo(-79,65);
    c.bezierCurveTo(-74,113,74,113,79,65); c.lineTo(96,-27); paint(glaze,6);
    oval(0,-29,96,48,cream,6);
    oval(0,-29,86,38,'#66213b');
    c.save(); c.clip(); c.rotate(-tilt*.46);
    const level = -30+(11-shots)*3;
    oval(0,level,102,36,'#c86523');
    oval(0,level,77,30,'#fba949');
    oval(0,level,62,25,'#ae481e');
    label('$',level+13,39,cream);
    c.restore();
    label('WORLD’S',42,17); label('ONLY BOSS',64,17);
    const age = t-spill;
    if (age < .55) {
      for (let i=0; i<6; i++) {
        oval(side*(84+age*(100+i*30)), -30-age*i*75+age*age*700,7,10,'#ff9a38',2);
      }
      label('−1',-90-age*95,34,cream,side*85);
    }
    c.restore();
  }

  function draw(t, target, tilt) {
    hall(t,target);
    box(-166,-286,332,88,ink,21);
    label('COFFEE RUN',-250,27,cream);
    label(Math.ceil(seconds-t)+'s',-216,21,lime,116);
    for (let i=0; i<11; i++) box(-145+i*20,-235,16,21,i<Math.ceil(shots)?'#ffab32':'#5c4169',4);
    cup(t,tilt);
    box(-178,189,356,98,ink,24);
    label(t<4?'Keep the dot in green':Math.ceil(shots)+' / 11 shots left',220,17,cream);
    box(-150,245,300,10,'#946ab3',5);
    box(145*target-32,234,64,32,lime,15);
    oval(thumb*145,250,13,13,Math.abs(tilt)>.22?pink:cream,4);
  }

  return new Promise(resolve => {
    const start = performance.now();
    function frame(now) {
      if (!root.isConnected) return resolve({ score: 0 });
      if (w !== root.clientWidth || h !== root.clientHeight) resize();
      const t = Math.min(seconds, (now-start)/1000);
      const { target, tilt, loss } = balance(t,thumb,phase);
      root.coffee = { target, unit, w, h, shots };      // for src/dev/bot.cjs
      const before = Math.ceil(shots);
      shots = Math.max(0,shots-loss*(t-last));
      if (Math.ceil(shots)<before) {
        spill = t; side = Math.sign(tilt); audio.sfx('sell');
      }
      last = t;
      draw(t,target,tilt);
      if (t < seconds) return requestAnimationFrame(frame);
      audio.sfx(shots >= 6 ? 'win' : 'lose');
      box(-170,-62,340,106,ink,16);
      label(shots ? 'DELIVERED' : 'DECAF!',-17,29,lime);
      label(Math.ceil(shots)+' shots  /  +'+Math.round(shots/11*points)+' on the board',18,18,cream);
      setTimeout(()=>resolve({ score: shots/11 }), 1100);
    }
    requestAnimationFrame(frame);
  });
}

export default { id: 'coffee-run', title: 'Coffee run', seconds, play };
