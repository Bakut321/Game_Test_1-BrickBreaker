(() => {
  const $ = id => document.getElementById(id);
  const screens = ['homeScreen','gameScreen','pauseScreen','overScreen','completeScreen','howScreen'];
  const show = id => screens.forEach(s => $(s).classList.toggle('hidden', s !== id));
  const canvas = $('gameCanvas'), ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  let score=0, lives=3, level=1, running=false, paused=false, raf=0, last=0;
  let ball, paddle, bricks=[], particles=[], keys={}, pointerX=null, soundOn=true;
  let darkMode = localStorage.getItem('brickBreakerTheme') === 'dark';
  let audioContext = null;
  let best = Number(localStorage.getItem('brickBreakerBest') || 0);
  $('topBest').textContent = $('homeBest').textContent = best;
  function applyTheme(){
    document.body.classList.toggle('dark-mode', darkMode);
    $('themeBtn').textContent = darkMode ? '☀' : '☾';
    $('themeBtn').title = darkMode ? 'Aktifkan light mode' : 'Aktifkan dark mode';
    $('themeBtn').setAttribute('aria-label', $('themeBtn').title);
    if(typeof draw === 'function') draw();
  }

  function getAudioContext(){
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if(!AudioCtx) return null;
    if(!audioContext) audioContext = new AudioCtx();
    if(audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  function tone({freq=440,endFreq=freq,duration=.09,type='sine',volume=.045,delay=0}={}){
    if(!soundOn) return;
    const ac=getAudioContext(); if(!ac) return;
    const start=ac.currentTime+delay, osc=ac.createOscillator(), gain=ac.createGain();
    osc.type=type; osc.frequency.setValueAtTime(Math.max(1,freq),start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1,endFreq),start+duration);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(gain); gain.connect(ac.destination); osc.start(start); osc.stop(start+duration+.02);
  }
  function playSound(name){
    if(!soundOn) return;
    const sounds={
      click:()=>tone({freq:520,endFreq:680,duration:.055,type:'sine',volume:.025}),
      launch:()=>{tone({freq:330,endFreq:660,duration:.13,type:'triangle',volume:.045});},
      wall:()=>tone({freq:390,endFreq:300,duration:.045,type:'sine',volume:.018}),
      paddle:()=>{tone({freq:240,endFreq:430,duration:.11,type:'triangle',volume:.05});},
      hit:()=>tone({freq:560,endFreq:420,duration:.055,type:'square',volume:.018}),
      brick:()=>{tone({freq:720,endFreq:390,duration:.12,type:'triangle',volume:.055});tone({freq:980,endFreq:620,duration:.10,type:'sine',volume:.025,delay:.035});},
      life:()=>{tone({freq:330,endFreq:190,duration:.28,type:'sawtooth',volume:.045});},
      complete:()=>{[523,659,784,1047].forEach((f,i)=>tone({freq:f,endFreq:f*1.04,duration:.19,type:'sine',volume:.045,delay:i*.12}));},
      gameover:()=>{[440,370,294,220].forEach((f,i)=>tone({freq:f,endFreq:f*.78,duration:.24,type:'triangle',volume:.045,delay:i*.17}));}
    };
    if(sounds[name]) sounds[name]();
  }

  const palettes = [['#53aaff','#2785e9'],['#68d9ef','#35b9df'],['#8ce5df','#51cbbb'],['#a5c9ff','#78a7f4']];
  function roundedRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
  function initLevel(){
    bricks=[]; particles=[];
    // Baris bertambah setiap dua level, sampai maksimal 6 baris.
    const cols=9, rows=Math.min(3+Math.floor((level-1)/2),6), bw=76, bh=23, gap=8;
    const total=cols*bw+(cols-1)*gap, start=(W-total)/2, top=62;

    for(let row=0;row<rows;row++) for(let col=0;col<cols;col++){
      // Normal (1 HP), reinforced (2 HP), dan strong (3 HP).
      let hp=1;
      if(level>=3 && row===0) hp=2;
      if(level>=5 && row===1 && col%2===0) hp=2;
      if(level>=8 && row===0 && col%3===0) hp=3;

      const palette = hp===3
        ? ['#a98af5','#7655d8']
        : hp===2
          ? ['#ffcf70','#e99a32']
          : palettes[row%palettes.length];

      bricks.push({
        x:start+col*(bw+gap), y:top+row*(bh+9), w:bw, h:bh,
        hp, maxHp:hp, color:palette[0], dark:palette[1],
        type:hp===3?'strong':hp===2?'reinforced':'normal',
        alive:true
      });
    }

    paddle={x:W/2-58,y:H-42,w:116,h:13,speed:8};
    ball={x:W/2,y:H-65,r:10,vx:3.4+(level*.18),vy:-4.2-(level*.12),stuck:true};
    $('canvasHint').textContent='CLICK TO LAUNCH • SPACE TO PAUSE';
    $('canvasHint').style.opacity=1;
    updateHud();
  }
  function updateHud(){
    $('scoreValue').textContent=score; $('levelValue').textContent=level;
    $('livesValue').textContent='♥ '.repeat(lives).trim() || '—';
    $('levelProgress').style.width=(100*(bricks.filter(b=>b.alive).length?1-bricks.filter(b=>b.alive).length/bricks.length:1))+'%';
    $('brickCount').textContent='BRICKS: '+bricks.filter(b=>b.alive).length;
  }
  function startGame(reset=true){
    cancelAnimationFrame(raf);
    if(reset){score=0;lives=3;level=1;}
    initLevel(); running=true;paused=false;last=0;show('gameScreen');$('canvasHint').textContent='CLICK TO LAUNCH • SPACE TO PAUSE';$('canvasHint').style.opacity=1;
    raf=requestAnimationFrame(loop);
  }
  function pause(){if(!running)return;paused=true;running=false;cancelAnimationFrame(raf);show('pauseScreen');}
  function resume(){paused=false;running=true;last=0;show('gameScreen');raf=requestAnimationFrame(loop);}
  function finishGame(){running=false;cancelAnimationFrame(raf);playSound('gameover');best=Math.max(best,score);localStorage.setItem('brickBreakerBest',best);$('topBest').textContent=$('homeBest').textContent=best;$('finalScore').textContent=score;$('finalBest').textContent=best;show('overScreen');}
  function levelComplete(){running=false;cancelAnimationFrame(raf);playSound('complete');$('completeScore').textContent=score;show('completeScreen');}
  function spawnParticles(x,y,color){for(let i=0;i<9;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*3;particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:28,color});}}
  function drawBackground(){
    ctx.clearRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,darkMode?'#17243a':'#fbfdff');g.addColorStop(1,darkMode?'#101a2b':'#edf6ff');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.fillStyle=darkMode?'rgba(75,139,210,.10)':'rgba(111,181,240,.08)';ctx.beginPath();ctx.arc(0,H,150,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(W,H,190,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=darkMode?'rgba(145,183,225,.10)':'rgba(125,177,224,.13)';ctx.lineWidth=1;for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  }
  function draw(){
    drawBackground();
    bricks.forEach(b=>{if(!b.alive)return;ctx.save();ctx.shadowColor=b.dark+'55';ctx.shadowBlur=7;ctx.shadowOffsetY=3;const grad=ctx.createLinearGradient(b.x,b.y,b.x,b.y+b.h);grad.addColorStop(0,b.color);grad.addColorStop(1,b.dark);ctx.fillStyle=grad;roundedRect(ctx,b.x,b.y,b.w,b.h,6);ctx.shadowColor='transparent';ctx.strokeStyle='rgba(255,255,255,.65)';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='rgba(255,255,255,.24)';roundedRect(ctx,b.x+4,b.y+3,b.w-8,3,2);if(b.maxHp>1){ctx.fillStyle='#fff';ctx.font='900 11px Arial';ctx.textAlign='center';ctx.fillText(String(b.hp),b.x+b.w/2,b.y+16);}ctx.restore();});
    particles.forEach(p=>{ctx.globalAlpha=Math.max(0,p.life/28);ctx.fillStyle=p.color;roundedRect(ctx,p.x,p.y,4,4,2);ctx.globalAlpha=1;});
    ctx.save();ctx.shadowColor='#3b8ee866';ctx.shadowBlur=12;const pg=ctx.createLinearGradient(0,paddle.y,0,paddle.y+paddle.h);pg.addColorStop(0,'#73c5ff');pg.addColorStop(1,'#2378df');ctx.fillStyle=pg;roundedRect(ctx,paddle.x,paddle.y,paddle.w,paddle.h,8);ctx.shadowColor='transparent';ctx.strokeStyle='#fff';ctx.stroke();ctx.restore();
    ctx.save();ctx.shadowColor='rgba(35,105,190,.55)';ctx.shadowBlur=16;ctx.shadowOffsetY=2;const bg=ctx.createRadialGradient(ball.x-3,ball.y-4,1,ball.x,ball.y,ball.r+2);bg.addColorStop(0,'#ffffff');bg.addColorStop(.48,'#eaf6ff');bg.addColorStop(1,'#5b9fe8');ctx.fillStyle=bg;ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();ctx.shadowColor='transparent';ctx.lineWidth=2;ctx.strokeStyle='#347fc9';ctx.stroke();ctx.restore();
    ctx.fillStyle=darkMode?'rgba(205,220,242,.65)':'rgba(64,117,174,.5)';ctx.font='800 10px Nunito Sans,Arial';ctx.textAlign='center';ctx.fillText('LEVEL '+String(level).padStart(2,'0'),W/2,H-12);
  }
  function update(dt){
    const factor=Math.min(dt/16.67,2);
    if(keys.ArrowLeft||keys.a)paddle.x-=paddle.speed*factor;
    if(keys.ArrowRight||keys.d)paddle.x+=paddle.speed*factor;
    if(pointerX!==null){const target=pointerX-paddle.w/2;paddle.x+=(target-paddle.x)*Math.min(.35*factor,1);}
    paddle.x=Math.max(8,Math.min(W-paddle.w-8,paddle.x));
    if(ball.stuck){ball.x=paddle.x+paddle.w/2;ball.y=paddle.y-ball.r-2;}
    else{
      ball.x+=ball.vx*factor;ball.y+=ball.vy*factor;
      if(ball.x<ball.r||ball.x>W-ball.r){ball.vx*=-1;playSound('wall');ball.x=Math.max(ball.r,Math.min(W-ball.r,ball.x));}
      if(ball.y<ball.r+8){ball.vy=Math.abs(ball.vy);playSound('wall');ball.y=ball.r+8;}
      if(ball.vy>0&&ball.y+ball.r>=paddle.y&&ball.y-ball.r<=paddle.y+paddle.h&&ball.x>=paddle.x&&ball.x<=paddle.x+paddle.w){
        const hit=(ball.x-(paddle.x+paddle.w/2))/(paddle.w/2);ball.vx=hit*5.2;ball.vy=-Math.sqrt(Math.max(10,ball.vx*ball.vx+ball.vy*ball.vy));playSound('paddle');ball.y=paddle.y-ball.r-1;
      }
      if(ball.y>H+ball.r){lives--;playSound('life');updateHud();if(lives<=0){finishGame();return;}ball.stuck=true;ball.vx=3.4+(level*.18);ball.vy=-4.2-(level*.12);$('canvasHint').textContent='CLICK TO LAUNCH • SPACE TO PAUSE';$('canvasHint').style.opacity=1;}
      for(const b of bricks){if(!b.alive)continue;if(ball.x+ball.r>b.x&&ball.x-ball.r<b.x+b.w&&ball.y+ball.r>b.y&&ball.y-ball.r<b.y+b.h){
        const overlapX=Math.min(ball.x+ball.r-b.x,b.x+b.w-(ball.x-ball.r));const overlapY=Math.min(ball.y+ball.r-b.y,b.y+b.h-(ball.y-ball.r));
        if(overlapX<overlapY)ball.vx*=-1;else ball.vy*=-1;
        b.hp--;if(b.hp<=0){b.alive=false;score+=10;spawnParticles(ball.x,ball.y,b.color);playSound('brick');}else{score+=4;playSound('hit');}updateHud();break;
      }}
      if(bricks.every(b=>!b.alive)){updateHud();levelComplete();return;}
    }
    particles=particles.filter(p=>p.life-->0);particles.forEach(p=>{p.x+=p.vx*factor;p.y+=p.vy*factor;p.vy+=.06*factor;});
    updateHud();
  }
  function loop(t){if(!running)return;const dt=last?Math.min(t-last,34):16.67;last=t;update(dt);draw();if(running)raf=requestAnimationFrame(loop);}
  function launchOnClick(){if(running&&ball.stuck){ball.stuck=false;playSound('launch');$('canvasHint').style.opacity=0;}}
  canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect();pointerX=(e.clientX-r.left)*W/r.width;});
  canvas.addEventListener('mouseleave',()=>pointerX=null);
  canvas.addEventListener('touchmove',e=>{e.preventDefault();const r=canvas.getBoundingClientRect();pointerX=(e.touches[0].clientX-r.left)*W/r.width;},{passive:false});
  canvas.addEventListener('click',launchOnClick);
  window.addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
    if(e.code==='Space'){
      if(e.repeat) return;
      if(running) pause();
      else if(paused) resume();
      return;
    }
    keys[e.key]=true;
    if(e.key==='Escape'&&running) pause();
  });
  window.addEventListener('keyup',e=>{keys[e.key]=false;});
  $('playBtn').onclick=()=>startGame(true);$('pauseBtn').onclick=pause;$('resumeBtn').onclick=resume;
  $('themeBtn').onclick=()=>{darkMode=!darkMode;localStorage.setItem('brickBreakerTheme',darkMode?'dark':'light');applyTheme();playSound('click');};
  $('restartBtn').onclick=()=>startGame(true);$('againBtn').onclick=()=>startGame(true);
  $('nextBtn').onclick=()=>{level++;initLevel();show('gameScreen');running=true;last=0;raf=requestAnimationFrame(loop);};
  $('pauseHomeBtn').onclick=$('overHomeBtn').onclick=$('completeHomeBtn').onclick=()=>{running=false;cancelAnimationFrame(raf);show('homeScreen');};
  $('howBtn').onclick=()=>show('howScreen');$('howCloseBtn').onclick=()=>show('homeScreen');
  $('soundBtn').textContent='♫';$('soundBtn').title='Efek suara aktif';
  $('soundBtn').onclick=()=>{soundOn=!soundOn;$('soundBtn').textContent=soundOn?'♫':'♪';$('soundBtn').title=soundOn?'Efek suara aktif':'Efek suara nonaktif';if(soundOn){getAudioContext();playSound('click');}};
  document.addEventListener('click',e=>{if(e.target.closest('button') && !e.target.closest('#soundBtn')) playSound('click');});
  applyTheme();drawBackground();initLevel();draw();
})();