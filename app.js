(function(){
  const $ = (q,ctx=document)=>ctx.querySelector(q);
  const $$ = (q,ctx=document)=>Array.from(ctx.querySelectorAll(q));

  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = localStorage.getItem('bg_theme');
  const theme = savedTheme || (prefersDark ? 'dark' : 'light');
  if(theme==='dark') document.documentElement.setAttribute('data-theme','dark');
  const themeToggle = $('#themeToggle');
  if(themeToggle){
    themeToggle.addEventListener('click',()=>{
      const isDark = document.documentElement.getAttribute('data-theme')==='dark';
      if(isDark){
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('bg_theme','light');
      }else{
        document.documentElement.setAttribute('data-theme','dark');
        localStorage.setItem('bg_theme','dark');
      }
    });
  }

  const g = $('#gauge');
  const gValue = $('#gValue');
  const gState = $('#gState');
  const gFg = $('.g-fg');
  const C = 2*Math.PI*100;
  let brs = 35;
  function setGauge(v){
    brs = Math.max(0,Math.min(100,Math.round(v)));
    const offset = C*(1 - brs/100);
    if(gFg) gFg.style.strokeDashoffset = offset.toString();
    if(gValue) gValue.textContent = String(brs);
    if(gState){
      if(brs<40){gState.textContent='Maintain Focus'}
      else if(brs<70){gState.textContent='Caution'}
      else if(brs<85){gState.textContent='High Risk'}
      else{gState.textContent='Critical'}
    }
  }
  if(g) setGauge(brs);

  const insights = $('#insights');
  const closeInsights = $('#closeInsights');
  if(g && insights){
    g.addEventListener('click',()=>{insights.classList.add('open');insights.setAttribute('aria-hidden','false');});
  }
  if(closeInsights && insights){
    closeInsights.addEventListener('click',()=>{insights.classList.remove('open');insights.setAttribute('aria-hidden','true');});
  }

  const form = $('#settingsForm');
  const hardStop = $('#hardStop');
  const settingsMsg = $('#settingsMsg');
  const toast = $('#toast');
  let toastHandler;
  const countdownEl = $('#countdownTimer');
  let countdownInterval = null;

  function showToast(msg,action){
    if(!toast){ return; }
    toast.textContent = msg + (action?' Tap to log a break.':'');
    toast.classList.add('show');
    clearTimeout(toastHandler);
    toastHandler = setTimeout(()=>toast.classList.remove('show'),8000);
  }

  function validateTime(t){
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
  }

  function nextStopDate(timeStr){
    if(!validateTime(timeStr)) return null;
    const [hh, mm] = timeStr.split(':').map(Number);
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
    if(target <= now) target.setDate(target.getDate() + 1);
    return target;
  }

  function formatHMS(ms){
    const totalSec = Math.max(0, Math.floor(ms/1000));
    const h = Math.floor(totalSec/3600);
    const m = Math.floor((totalSec%3600)/60);
    const s = totalSec%60;
    const pad = v => String(v).padStart(2,'0');
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  function startCountdown(timeStr){
    if(!countdownEl || !validateTime(timeStr)){
      if(countdownEl) countdownEl.textContent = 'Set a Hard Stop to start the countdown.';
      return;
    }
    if(countdownInterval) clearInterval(countdownInterval);
    const tick = () => {
      const target = nextStopDate(timeStr);
      if(!target){
        countdownEl.textContent = 'Set a Hard Stop to start the countdown.';
        return;
      }
      const ms = target - new Date();
      countdownEl.textContent = `Next Hard Stop in ${formatHMS(ms)} (at ${timeStr})`;
    };
    tick();
    countdownInterval = setInterval(tick, 1000);
  }

  if(form){
    form.addEventListener('submit',(e)=>{
      e.preventDefault();
      const t = (hardStop && (hardStop.value || hardStop.placeholder)) || '';
      if(!validateTime(t)){
        if(settingsMsg) settingsMsg.textContent = 'Enter a valid 24‑hour time, e.g., 18:00.';
        return;
      }
      localStorage.setItem('bg_hard_stop',t);
      if(settingsMsg) settingsMsg.textContent = 'Boundary Enforcement Agent active. Non‑urgent notifications will be deferred after ' + t + '.';
      showToast('Hard Stop set for '+t);
      startCountdown(t);
    });
  }

  const startFocus = $('#startFocus');
  const bumpBRS = $('#bumpBRS');
  const logEl = $('#log');
  let focusStart = null;
  let focusTimer = null;
  const FOCUS_SIM_MS = 15000;

  function readLog(){
    try{ return JSON.parse(localStorage.getItem('bg_log')||'[]'); }catch{ return []; }
  }
  function writeLog(items){ localStorage.setItem('bg_log',JSON.stringify(items)); }
  function renderLog(){
    if(!logEl) return;
    const items = readLog();
    logEl.innerHTML = '';
    items.slice().reverse().forEach(it=>{
      const li = document.createElement('li');
      li.textContent = `${it.type} — ${new Date(it.timestamp).toLocaleString()} — Duration: ${it.duration}m — BRS: ${it.brs}`;
      logEl.appendChild(li);
    });
  }
  renderLog();

  // Mini chart + KPIs (homepage hero)
  function initMiniChart(){
    const pathEl = document.getElementById('miniChartPath');
    const kpiPrevented = document.getElementById('kpiPrevented');
    const kpiBreaks = document.getElementById('kpiBreaks');
    const kpiMinutes = document.getElementById('kpiMinutes');
    if(!pathEl || !kpiPrevented || !kpiBreaks || !kpiMinutes) return;

    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const items = readLog().filter(it=>{
      const t = new Date(it.timestamp);
      return t >= start && t <= now;
    });
    const breaks = items.length;
    const minutes = items.reduce((s,it)=>s + (Number(it.duration)||0), 0);
    const prevented = Math.min(40, Math.round(minutes * 0.6)); // simple estimate

    kpiBreaks.textContent = String(breaks);
    kpiMinutes.textContent = `${minutes}m`;
    kpiPrevented.textContent = `${prevented}%`;

    // Build a 12-point series for sparkline (daily prevented minutes)
    const daysInMonth = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
    const daily = new Array(daysInMonth).fill(0);
    items.forEach(it=>{
      const t = new Date(it.timestamp);
      const d = t.getDate()-1;
      daily[d] += Number(it.duration)||0;
    });
    const sliceLen = 12;
    const step = Math.max(1, Math.floor(daysInMonth / sliceLen));
    const series = [];
    for(let i=0;i<daysInMonth;i+=step){
      const chunk = daily.slice(i, i+step);
      const avg = chunk.length? chunk.reduce((a,b)=>a+b,0)/chunk.length : 0;
      series.push(avg);
      if(series.length===sliceLen) break;
    }
    while(series.length<sliceLen) series.push(0);

    const W=300, H=140, P=6;
    const min = Math.min(...series);
    const max = Math.max(...series);
    const rng = Math.max(1, max - min);
    const points = series.map((v,i)=>{
      const x = P + (i*(W-2*P)/(series.length-1));
      const yNorm = (v - min)/rng;
      const y = H - (P + yNorm*(H-2*P));
      return [x,y];
    });
    const d = points.map((p,i)=> (i? 'L':'M') + p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
    pathEl.setAttribute('d', d);
  }
  initMiniChart();

  function triggerNudge(reason){
    showToast(reason==='brs'?'Time for a break? Your BRS is rising.':'You have been in intense focus. Time for a break?','break');
    if(!toast) return;
    const onClick = ()=>{
      toast.removeEventListener('click',onClick);
      toast.classList.remove('show');
      const now = Date.now();
      const dur = focusStart? Math.max(1, Math.round((now - focusStart)/60000)) : 5;
      const entry = {type:'Break Taken',timestamp:new Date().toISOString(),duration:dur,brs:brs};
      const items = readLog(); items.push(entry); writeLog(items); renderLog();
      focusStart = null; clearTimeout(focusTimer); focusTimer = null;
      setGauge(Math.max(0,brs-10));
      initMiniChart();
    };
    toast.addEventListener('click',onClick,{once:true});
  }

  if(startFocus){
    startFocus.addEventListener('click',()=>{
      if(focusTimer) clearTimeout(focusTimer);
      focusStart = Date.now();
      showToast('Focus mode started. Nudge in ~15s (demo).');
      focusTimer = setTimeout(()=>{triggerNudge('focus')},FOCUS_SIM_MS);
    });
  }

  if(bumpBRS){
    bumpBRS.addEventListener('click',()=>{
      setGauge(75);
      triggerNudge('brs');
    });
  }

  const savedStop = localStorage.getItem('bg_hard_stop');
  if(savedStop && hardStop){
    hardStop.value = savedStop;
    if(settingsMsg) settingsMsg.textContent = 'Hard Stop: '+savedStop+' (active)';
    startCountdown(savedStop);
  }else{
    if(countdownEl) countdownEl.textContent = 'Set a Hard Stop to start the countdown.';
  }

  // Glossary search filter
  const glossarySearch = $('#glossarySearch');
  const glossaryTable = $('#glossaryTable');
  if(glossarySearch && glossaryTable){
    const rows = $$('tbody tr', glossaryTable);
    glossarySearch.addEventListener('input',()=>{
      const q = glossarySearch.value.toLowerCase().trim();
      rows.forEach(r=>{
        const t = r.textContent.toLowerCase();
        r.style.display = t.includes(q) ? '' : 'none';
      });
    });
  }

  // Contact form fallback (local preview)
  const contactForm = $('#contactForm');
  const contactMsg = $('#contactMsg');
  if(contactForm){
    contactForm.addEventListener('submit',(e)=>{
      e.preventDefault();
      if(contactMsg){ contactMsg.textContent = 'Thanks — we will reach out within 1 business day.'; }
      showToast('Request sent.');
    });
  }
})();
