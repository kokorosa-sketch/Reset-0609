(function(){
  const splashScreen = document.getElementById('splash');
  const screens = {
    entry: document.getElementById('entry'),
    home: document.getElementById('home'),
    confirm: document.getElementById('confirm'),
    workout: document.getElementById('workout'),
    complete: document.getElementById('complete')
  };
  const backgroundPages = ['home','confirm','workout','complete'];

  function show(name){
    Object.values(screens).forEach(s=>s.classList.remove('active'));
    screens[name].classList.add('active');
    document.body.classList.toggle('shared-bg', backgroundPages.includes(name));
    if(name === 'complete'){
      screens.complete.classList.add('celebrate');
      setTimeout(()=>{
        screens.complete.classList.remove('celebrate');
      }, 2400);
    }
  }

  // Navigation bindings
  document.getElementById('skipLogin').addEventListener('click',()=>show('home'));
  document.getElementById('startReset').addEventListener('click',()=>show('confirm'));
  document.getElementById('backToHome').addEventListener('click',()=>show('home'));
  document.getElementById('startNow').addEventListener('click',()=>startSession());

  // Completion actions
  document.getElementById('another').addEventListener('click',()=>{
    startSession(300);
  });
  document.getElementById('finish').addEventListener('click',()=>show('home'));

  // Reflection options - simple UI feedback (no tracking)
  document.querySelectorAll('.ref').forEach(btn=>{
    btn.addEventListener('click',()=>{
      document.querySelectorAll('.ref').forEach(b=>b.classList.remove('selected'));
      btn.classList.add('selected');
    });
  });

  // Workout sequence (gentle, calm names)
  const defaultSequence = [
    {name:'Slow Squats', secs:120},
    {name:'Shoulder Rolls', secs:120},
    {name:'Standing Side Reach', secs:120},
    {name:'Gentle Lunges', secs:120},
    {name:'Calf Stretch & Breathe', secs:120}
  ];

  // Elements
  const timerEl = document.getElementById('timer');
  const currentEl = document.getElementById('currentExercise');
  const nextEl = document.getElementById('nextExercise');
  const microcopy = document.getElementById('microcopy');
  const pauseBtn = document.getElementById('pauseBtn');
  const skipBtn = document.getElementById('skipBtn');
  const endBtn = document.getElementById('endBtn');

  let totalSeconds = 600; // default 10 minutes
  let remaining = 0;
  let interval = null;
  let seq = [];
  let idx = 0;
  let exerciseRemaining = 0;
  let paused = false;

  function formatTime(s){
    const m = Math.floor(s/60).toString().padStart(2,'0');
    const sec = (s%60).toString().padStart(2,'0');
    return `${m}:${sec}`;
  }

  function updateDisplay(){
    timerEl.textContent = formatTime(remaining);
    if(seq[idx]){
      currentEl.textContent = seq[idx].name;
      const next = seq[idx+1] ? seq[idx+1].name : 'Finish soon';
      nextEl.textContent = `Next: ${next}`;
    } else {
      currentEl.textContent = '';
      nextEl.textContent = '';
    }
  }

  function tick(){
    if(paused) return;
    if(remaining<=0){
      endSession();
      return;
    }
    remaining--;
    exerciseRemaining--;
    if(exerciseRemaining<=0){
      idx++;
      if(seq[idx]) exerciseRemaining = seq[idx].secs;
    }
    // gentle microcopy cues
    if(remaining%30===0) microcopy.textContent = ['Breathe slowly','You\u2019re doing great','Keep a comfortable pace'][Math.floor(Math.random()*3)];
    updateDisplay();
  }

  function startSession(customTotal){
    seq = JSON.parse(JSON.stringify(defaultSequence));
    if(customTotal && customTotal<600){
      const ratio = customTotal / 600;
      seq.forEach(s=>s.secs = Math.max(20, Math.round(s.secs*ratio)));
      totalSeconds = customTotal;
    } else {
      totalSeconds = 600;
    }
    remaining = totalSeconds;
    idx = 0;
    exerciseRemaining = seq[0].secs;
    paused = false;
    pauseBtn.textContent = 'Pause';
    show('workout');
    updateDisplay();
    clearInterval(interval);
    interval = setInterval(tick,1000);
  }

  function endSession(){
    clearInterval(interval);
    // show completion with gentle microcopy
    microcopy.textContent = '';
    show('complete');
  }

  pauseBtn.addEventListener('click',()=>{
    paused = !paused;
    pauseBtn.textContent = paused ? 'Resume' : 'Pause';
    microcopy.textContent = paused ? 'Paused — take a breath' : 'Breathe slowly';
  });

  skipBtn.addEventListener('click',()=>{
    if(idx >= seq.length) return;
    remaining = Math.max(0, remaining - exerciseRemaining);
    if(idx < seq.length - 1){
      idx++;
      exerciseRemaining = seq[idx].secs;
      updateDisplay();
    } else {
      endSession();
    }
  });

  endBtn.addEventListener('click',()=>{
    endSession();
  });

  microcopy.textContent = 'Breathe slowly';

  setTimeout(()=>{
    if(splashScreen){
      splashScreen.classList.add('fade-out');
      show('entry');
      setTimeout(()=>{
        splashScreen.classList.remove('active','fade-out');
      }, 900);
    } else {
      show('entry');
    }
  }, 1200);

})();
