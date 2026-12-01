import {curriculum,dictations,completions,corrections,reviewTopics,levelBands} from "./data.js";

const STORE="ni-una-falta-progress-v1";
const defaultState={
  name:"Estudiant",level:1,xp:0,streak:0,lastPractice:"",completed:0,studySeconds:0,accuracy:0,
  attempts:0,perfect:0,theme:"light",voiceRate:.82,history:[],mistakes:{},daily:{},achievements:[],
  drafts:{},sessions:[]
};
let state=load();
let route=location.hash.slice(1)||state.lastRoute||"dashboard";
let studyStart=Date.now();
const sessionId=`${Date.now()}-${Math.random().toString(36).slice(2,8)}`;

function load(){
  try{
    const saved=JSON.parse(localStorage.getItem(STORE)||"{}");
    const merged={...defaultState,...saved};
    merged.level=Math.min(curriculum.length,Math.max(1,Number(merged.level)||1));
    merged.drafts=merged.drafts||{};
    merged.sessions=Array.isArray(merged.sessions)?merged.sessions:[];
    return merged;
  }catch{return {...defaultState,drafts:{},sessions:[]}}
}
function save(){
  if(state.sessions.length){
    const active=state.sessions.find(s=>s.id===sessionId);
    if(active){active.lastActive=new Date().toISOString();active.route=route}
  }
  localStorage.setItem(STORE,JSON.stringify(state));
}
function beginSession(){
  state.sessions.unshift({id:sessionId,startedAt:new Date().toISOString(),lastActive:new Date().toISOString(),route,completed:0,xp:0});
  state.sessions=state.sessions.slice(0,20);
  save();
}
function pickExercise(pool){return [...pool].sort((a,b)=>Math.abs(a.level-state.level)-Math.abs(b.level-state.level)||a.level-b.level)[0]}
function draftKey(id){return `${route}:${id}`}
function bindDrafts(){
  document.querySelectorAll("[data-draft]").forEach(el=>{
    const key=el.dataset.draft;
    if(Object.prototype.hasOwnProperty.call(state.drafts,key))el.value=state.drafts[key];
    el.addEventListener("input",()=>{state.drafts[key]=el.value;save()});
  });
}
function esc(s){const d=document.createElement("div");d.textContent=s;return d.innerHTML}
function xpForNext(l){return curriculum[l-1]?.xp||100}
function getXPInLevel(){let prev=0;for(let i=0;i<state.level-1;i++)prev+=xpForNext(i+1);return state.xp-prev}
function levelProgress(){const target=xpForNext(state.level);return Math.min(100,Math.round(getXPInLevel()/target*100))}
function addXP(amount,meta){
  state.xp+=amount;state.completed++;state.studySeconds+=Math.max(30,Math.round((Date.now()-studyStart)/1000));
  state.history.unshift({date:new Date().toISOString(),title:meta.title,category:meta.category,score:meta.score,sessionId});
  state.history=state.history.slice(0,100);
  const active=state.sessions.find(s=>s.id===sessionId);
  if(active){active.completed++;active.xp+=amount}
  let up=false;
  while(state.level<curriculum.length&&state.xp>=curriculum.slice(0,state.level).reduce((sum,x)=>sum+xpForNext(x.level),0)){
    state.level++;up=true;
  }
  updateAchievements();save();
  if(up)toast(`Has pujat al nivell ${state.level}`);
  return up;
}
function recordMistake(category){state.mistakes[category]=(state.mistakes[category]||0)+1}
function updateAchievements(){
  const checks=[
    ["primera-passa",state.completed>=1,"Primera passa"],["sense-faltes",state.perfect>=1,"Sense faltes"],
    ["constancia",state.streak>=7,"Constància"],["domini",state.level>=20,"Domini ortogràfic"],
    ["excel·lencia",state.level>=100,"Excel·lència"],["mestre",state.level>=200,"Mestre de la llengua"],
    ["excel·lencia-escrita",state.level>=300,"Excel·lència escrita"]
  ];
  for(const [id,ok,name]of checks){if(ok&&!state.achievements.includes(id))state.achievements.push(id)}
  const today=new Date().toISOString().slice(0,10);
  if(state.lastPractice!==today){const yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);state.streak=state.lastPractice===yesterday?state.streak+1:1;state.lastPractice=today}
}
function toast(message){const el=document.createElement("div");el.className="toast";el.textContent=message;document.body.appendChild(el);setTimeout(()=>el.remove(),2800)}
function navigate(name){location.hash=name}
window.addEventListener("hashchange",()=>{route=location.hash.slice(1)||"dashboard";state.lastRoute=route;save();render();window.scrollTo({top:0,behavior:"smooth"})});

function icons(name){
  return {dashboard:"⌂",dictation:"◉",completion:"▣",correction:"✓",review:"◫",daily:"✦",stats:"⌁",settings:"⚙"}[name]||"·";
}
const nav=[["dashboard","Inici"],["dictation","Dictats"],["completion","Completa textos"],["correction","Corregeix faltes"],["review","Repàs"],["daily","Repte diari"],["stats","Estadístiques"],["settings","Configuració"]];

function shell(content){
  document.documentElement.dataset.theme=state.theme;
  document.querySelector("#app").innerHTML=`
  <div class="app-shell">
    <aside class="sidebar">
      <div class="brand"><span class="brand-mark">✏️</span><span>ni-una-falta</span></div>
      <nav class="nav-list">${nav.map(([key,label])=>`<button class="nav-btn ${route===key?"active":""}" data-route="${key}"><span class="nav-icon">${icons(key)}</span>${label}</button>`).join("")}</nav>
      <div class="sidebar-bottom"><div class="status-pill">NIVELL ${state.level} · ${state.xp} XP</div></div>
    </aside>
    <main class="main">
      <div class="mobile-header"><div class="brand"><span class="brand-mark">✏️</span><span>ni-una-falta</span></div><button class="icon-btn" data-route="settings">⚙</button></div>
      <div class="topbar"><button class="icon-btn" id="themeTop" title="Canvia el tema">${state.theme==="dark"?"☀":"◐"}</button></div>
      ${content}
    </main>
  </div>
  <nav class="mobile-nav">${nav.slice(0,6).map(([key,label])=>`<button class="${route===key?"active":""}" data-route="${key}" title="${label}">${icons(key)}</button>`).join("")}</nav>`;
  document.querySelectorAll("[data-route]").forEach(b=>b.onclick=()=>navigate(b.dataset.route));
  const theme=document.querySelector("#themeTop");if(theme)theme.onclick=toggleTheme;
}

function toggleTheme(){state.theme=state.theme==="dark"?"light":"dark";save();render()}
function formatTime(s){const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h} h ${m} min`:`${m} min`}

function dashboard(){
  const accuracy=state.attempts?Math.round(state.accuracy/state.attempts):0;
  const next=curriculum[state.level-1]||curriculum[curriculum.length-1];
  return `<div class="page-head"><div><span class="eyebrow">Tauler principal</span><h1>Hola, ${esc(state.name)}</h1><p class="muted">Segueix practicant: un petit esforç diari fa una gran diferència.</p></div></div>
  <div class="grid dashboard-grid">
    <div class="grid" style="gap:16px">
      <section class="card level-card"><span>El teu progrés actual</span><h2>Nivell ${state.level} <small style="font-size:14px;opacity:.8">/ ${curriculum.length}</small></h2><div class="progress-track"><div class="progress-fill" style="width:${levelProgress()}%"></div></div><div class="level-meta"><span>${getXPInLevel()} / ${xpForNext(state.level)} XP</span><span>${levelProgress()}%</span></div></section>
      <section class="grid metrics">
        ${metric("🔥",`${state.streak}`, "Dies de ratxa")}
        ${metric("✓",`${accuracy}%`, "Percentatge d'encerts")}
        ${metric("⌁",`${state.completed}`, "Exercicis completats")}
      </section>
      <section class="card recommendation"><span class="eyebrow">Recomanació</span><h2>Continua amb el nivell ${state.level}</h2><p class="muted">${esc(next.objective)}</p><button class="primary-btn" data-route="${routeForLevel(state.level)}">Iniciar activitat</button></section>
    </div>
    <aside class="grid" style="gap:16px;align-content:start">
      <section class="card"><span class="eyebrow">Resum</span><h2>${state.xp} XP</h2><p class="muted">Temps d'estudi: <strong>${formatTime(state.studySeconds)}</strong></p><div class="activity-row"><span>Perfectes</span><strong>${state.perfect}</strong></div><div class="activity-row"><span>Sessions</span><strong>${state.sessions.length}</strong></div></section>
      <section class="card"><span class="eyebrow">Objectiu següent</span><h2>${esc(next.title)}</h2><p class="muted">${esc(next.focus||next.objective)}</p></section>
    </aside>
  </div>
  <div class="page-head" style="margin-top:26px"><h2>Accés ràpid</h2></div>
  <div class="grid shortcuts">
    ${shortcut("dictation","◉","Dictats","Escolta i escriu")}
    ${shortcut("completion","▣","Completa textos","Omple els buits")}
    ${shortcut("correction","✓","Corregeix faltes","Revisa un text")}
    ${shortcut("review","◫","Repàs d'ortografia","Consulta les normes")}
    ${shortcut("daily","✦","Repte diari","Una pràctica nova")}
    ${shortcut("stats","⌁","Estadístiques","Analitza el progrés")}
  </div>`;
}
function metric(icon,value,label){return `<section class="card metric"><div class="metric-value">${icon} ${value}</div><div class="metric-label">${label}</div></section>`}
function shortcut(route,icon,title,sub){return `<button class="shortcut" data-route="${route}"><span class="shortcut-icon">${icon}</span><strong>${title}</strong><small>${sub}</small></button>`}
function routeForLevel(level){if(level%3===0)return "correction";if(level%3===2)return "completion";return "dictation"}

function exerciseShell(title,sub,content,side){
  const item=curriculum[state.level-1];
  return `<div class="page-head"><div><span class="eyebrow">${esc(sub)}</span><h1>${esc(title)}</h1></div></div><div class="mode-layout"><section class="card exercise-card">${content}</section><aside class="card"><span class="eyebrow">Objectiu</span><h3>Nivell ${state.level} / ${curriculum.length}</h3><p class="muted">${esc(item.objective)}</p><hr style="border:0;border-top:1px solid var(--line)"><p><strong>Dificultat</strong><br><span class="status-pill">${item.difficulty}/10 · ${esc(item.title)}</span></p>${side||""}</aside></div>`;
}

function dictationPage(){
  const item=pickExercise(dictations);
  const cat="Dictat";
  return exerciseShell("Dictat","Comprensió i ortografia",`
    <div style="display:flex;justify-content:space-between"><h2>${esc(item.title)}</h2><span class="status-pill">Nivell ${item.level}</span></div>
    <p class="muted">${esc(item.explanation)}</p>
    <div class="option-row">
      <button class="secondary-btn" id="playDictation">▶ Escolta el text</button>
      <button class="secondary-btn" id="repeatPhrase">↻ Repeteix</button>
      <label class="muted">Velocitat <select id="voiceSpeed"><option value=".65" ${state.voiceRate==.65?"selected":""}>Lenta</option><option value=".82" ${state.voiceRate==.82?"selected":""}>Normal</option><option value="1" ${state.voiceRate==1?"selected":""}>Ràpida</option></select></label>
    </div>
    <textarea class="exercise-textarea" id="dictationAnswer" data-draft="dictation-${item.id}" placeholder="Escriu aquí el dictat..." style="margin-top:16px"></textarea>
    <div class="exercise-footer"><span class="muted" id="dictationStatus">Preparat per escriure</span><button class="primary-btn" id="checkDictation">Corregir</button></div>
    <div id="dictationResult"></div>`,
    `<p class="muted">Si el navegador no ofereix veu catalana, podràs llegir el text original després de corregir.</p>`);
}

function completionPage(){
  const item=pickExercise(completions);
  const parts=item.text.split("_____");
  let html="";
  parts.forEach((p,i)=>{html+=esc(p);if(i<item.blanks.length)html+=` <input class="blank-input" id="blank-${i}" data-draft="completion-${item.id}-${i}" style="display:inline;width:150px;padding:8px" autocomplete="off"> `});
  return exerciseShell("Completa els textos","Gramàtica i vocabulari",`
    <div style="display:flex;justify-content:space-between"><h2>${esc(item.title)}</h2><span class="status-pill">${esc(item.category)}</span></div>
    <p style="font-size:18px;line-height:2">${html}</p>
    <div class="exercise-footer"><span class="muted">Escriu una resposta per a cada buit.</span><button class="primary-btn" id="checkCompletion">Corregir</button></div>
    <div id="completionResult"></div>`,
    `<p class="muted">Les majúscules i l’apòstrof també formen part de la resposta quan corresponen.</p>`);
}

function correctionPage(){
  const item=pickExercise(corrections);
  return exerciseShell("Corregeix les faltes","Revisió lingüística",`
    <div style="display:flex;justify-content:space-between"><h2>${esc(item.title)}</h2><span class="status-pill">${esc(item.category)}</span></div>
    <div class="feedback-item" style="margin-bottom:14px">${esc(item.erroneous)}</div>
    <textarea class="exercise-textarea" id="correctionAnswer" data-draft="correction-${item.id}" placeholder="Escriu el text completament corregit..."></textarea>
    <div class="exercise-footer"><span class="muted">Canvia només allò que calgui corregir.</span><button class="primary-btn" id="checkCorrection">Corregir</button></div>
    <div id="correctionResult"></div>`,
    `<p class="muted">Un text pot tenir diverses faltes. Conserva les idees i corregiu exclusivament la forma incorrecta.</p>`);
}

function reviewPage(topicId){
  if(topicId){const t=reviewTopics.find(x=>x.id===topicId);if(t)return exerciseShell(t.title,"Biblioteca d’aprenentatge",`
    <span class="status-pill">A partir del nivell ${t.level}</span>
    <h2 style="margin-top:16px">Explicació</h2><p>${esc(t.norm)}</p>
    <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px"><div class="feedback-item"><strong class="correct">Correcte</strong><br>${t.correct.map(x=>esc(x)).join("<br>")}</div><div class="feedback-item"><strong class="incorrect">Evita</strong><br>${t.incorrect.map(x=>esc(x)).join("<br>")}</div></div>
    <h3 style="margin-top:18px">Error freqüent</h3><p>${esc(t.errors)}</p>
    <div class="feedback-item"><strong>Prova-ho:</strong> ${esc(t.exercise)}</div>
    <button class="primary-btn" style="margin-top:18px" id="reviewPractice" data-mode="${t.id}">Fer un exercici curt</button>`)}
  return `<div class="page-head"><div><span class="eyebrow">Biblioteca</span><h1>Repàs d’ortografia</h1><p class="muted">Normes clares amb exemples i pràctica.</p></div></div><div class="grid topic-grid">${reviewTopics.map(t=>`
    <article class="card topic-card" data-topic="${t.id}"><div class="topic-icon">${esc(t.icon)}</div><h3>${esc(t.title)}</h3><p class="muted">Norma, exemples i exercici pràctic.</p><span class="status-pill">Nivell ${t.level}</span></article>`).join("")}</div>`;
}

function statsPage(){
  const accuracy=state.attempts?Math.round(state.accuracy/state.attempts):0;
  const points=state.history.slice(0,7).map(h=>h.score).reverse();
  const y=points.length?points:[0];
  const coords=y.map((v,i)=>`${20+i*(260/Math.max(1,y.length-1))},${210-v*1.7}`).join(" ");
  const topMistakes=Object.entries(state.mistakes).sort((a,b)=>b[1]-a[1]).slice(0,5);
  return `<div class="page-head"><div><span class="eyebrow">Anàlisi</span><h1>Estadístiques</h1><p class="muted">Visualitza l’evolució i les àrees que necessiten reforç.</p></div></div>
  <div class="grid stats-grid">
    <section class="card chart-card"><h2>Evolució de l'exactitud</h2><div class="chart-wrap"><svg viewBox="0 0 300 220" role="img" aria-label="Gràfic d'evolució"><path d="M20 210H280M20 210V20" fill="none" stroke="var(--line)"/><polyline points="${coords}" fill="none" stroke="var(--primary)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g fill="var(--primary)">${y.map((v,i)=>`<circle cx="${20+i*(260/Math.max(1,y.length-1))}" cy="${210-v*1.7}" r="5"/>`).join("")}</g></svg></div></section>
    <section class="card"><span class="eyebrow">Resum global</span><h2>${accuracy}%</h2><p class="muted">Exactitud mitjana</p><div class="activity-row"><span>Nivell</span><strong>${state.level}/${curriculum.length}</strong></div><div class="activity-row"><span>Exercicis</span><strong>${state.completed}</strong></div><div class="activity-row"><span>Temps</span><strong>${formatTime(state.studySeconds)}</strong></div></section>
  </div>
  <div class="grid" style="grid-template-columns:1fr 1fr;margin-top:16px">
    <section class="card"><h2>Faltes recurrents</h2>${topMistakes.length?topMistakes.map(([n,c])=>`<div class="bar-row"><span>${esc(n)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.min(100,c*20)}%"></div></div><strong>${c}</strong></div>`).join(""):`<p class="muted">Encara no hi ha errors registrats.</p>`}</section>
    <section class="card"><h2>Activitat recent</h2>${state.history.length?state.history.slice(0,6).map(h=>`<div class="activity-row"><span>${esc(h.title)}</span><strong>${h.score}%</strong></div>`).join(""):`<p class="muted">Completa un exercici per iniciar l’historial.</p>`}</section>
  </div>`;
}

function settingsPage(){
  return `<div class="page-head"><div><span class="eyebrow">Preferències</span><h1>Configuració</h1></div></div><section class="card">
  <div class="settings-row"><div><strong>Nom de l’usuari</strong><p class="muted" style="margin:4px 0 0">Es mostra al tauler principal.</p></div><input class="blank-input" id="nameSetting" value="${esc(state.name)}" style="max-width:220px"></div>
  <div class="settings-row"><div><strong>Tema fosc</strong><p class="muted" style="margin:4px 0 0">Adaptació visual nocturna.</p></div><button class="toggle ${state.theme==="dark"?"on":""}" id="themeToggle"><span></span></button></div>
  <div class="settings-row"><div><strong>Velocitat de la veu</strong><p class="muted" style="margin:4px 0 0">S’aplica als dictats.</p></div><select id="rateSetting" class="blank-input" style="max-width:150px"><option value=".65" ${state.voiceRate==.65?"selected":""}>Lenta</option><option value=".82" ${state.voiceRate==.82?"selected":""}>Normal</option><option value="1" ${state.voiceRate==1?"selected":""}>Ràpida</option></select></div>
  <div class="settings-row"><div><strong>Reinicia el progrés</strong><p class="muted" style="margin:4px 0 0">Esborrarà els nivells, XP i estadístiques d’aquest dispositiu.</p></div><button class="danger-btn" id="resetProgress">Reiniciar</button></div>
  </section>`;
}

function dailyPage(){
  const today=new Date().toISOString().slice(0,10);
  const done=state.daily[today];
  if(done)return `<div class="page-head"><div><span class="eyebrow">Repte diari</span><h1>Repte completat</h1></div></div><section class="card"><h2>Bon treball.</h2><p class="muted">Ja has completat el repte d’avui i has rebut 80 XP. Torna demà.</p><button class="primary-btn" data-route="dashboard">Tornar al tauler</button></section>`;
  const pool=[completions[1],corrections[0],completions[5]];
  const index=Math.floor(Date.now()/86400000)%pool.length;
  const item=pool[index];
  return exerciseShell("Repte diari","Exercici del dia",`
    <div style="display:flex;justify-content:space-between"><h2>Pràctica ràpida</h2><span class="status-pill">+80 XP</span></div>
    ${item.text?`<p style="line-height:2">${item.text.replace("_____",`<input class="blank-input" id="dailyAnswer" data-draft="daily-${today}" style="display:inline;width:160px;padding:8px">`)}</p>`:`<div class="feedback-item">${esc(item.erroneous)}</div><textarea class="exercise-textarea" id="dailyAnswer" data-draft="daily-${today}" placeholder="Escriu la versió corregida..." style="margin-top:12px"></textarea>`}
    <div class="exercise-footer"><span class="muted">Disponibilitat: avui</span><button class="primary-btn" id="checkDaily">Completar repte</button></div><div id="dailyResult"></div>`,
    `<p class="muted">El repte canvia cada dia i només es pot completar una vegada.</p>`);
}

function achievementsPage(){return ""}

function render(){
  let content="";
  if(route==="dashboard")content=dashboard();
  else if(route==="dictation")content=dictationPage();
  else if(route==="completion")content=completionPage();
  else if(route==="correction")content=correctionPage();
  else if(route==="review")content=reviewPage();
  else if(route==="stats")content=statsPage();
  else if(route==="settings")content=settingsPage();
  else if(route==="daily")content=dailyPage();
  else if(route.startsWith("review/"))content=reviewPage(route.split("/")[1]);
  else content=dashboard();
  shell(content);
  bindPage();
}

function scoreAttempt(score,category,title){
  state.attempts++;state.accuracy+=score;if(score===100)state.perfect++;
  if(score<100)recordMistake(category);
  addXP(Math.round(25+score*.25),{title,category,score});
}
function bindPage(){
  bindDrafts();
  document.querySelectorAll("[data-topic]").forEach(el=>el.onclick=()=>navigate("review/"+el.dataset.topic));
  const play=document.querySelector("#playDictation");
  if(play){
    const item=pickExercise(dictations);
    const speak=()=>{
      speechSynthesis.cancel();
      const voices=speechSynthesis.getVoices();
      const ca=voices.find(v=>/^ca(-|_|$)/i.test(v.lang)||v.lang.toLowerCase().includes("ca"));
      if(!ca){
        document.querySelector("#dictationStatus").textContent="No hi ha veu catalana: pots llegir el text original després de corregir.";
        toast("No s’ha detectat una veu catalana. Continues en mode lectura.");
        return;
      }
      const u=new SpeechSynthesisUtterance(item.text);u.voice=ca;u.lang="ca-ES";u.rate=state.voiceRate;speechSynthesis.speak(u);
    };
    play.onclick=speak;
    const repeat=document.querySelector("#repeatPhrase");if(repeat)repeat.onclick=speak;
    const speed=document.querySelector("#voiceSpeed");if(speed)speed.onchange=()=>{state.voiceRate=parseFloat(speed.value);save()};
    document.querySelector("#checkDictation").onclick=()=>{
      const answer=document.querySelector("#dictationAnswer").value.trim();
      if(!answer){toast("Escriu una resposta abans de corregir.");return}
      const result=compareText(item.text,answer);
      const el=document.querySelector("#dictationResult");
      el.innerHTML=`<div class="result-panel"><h3>${result.score===100?"Dictat perfecte":"Resultat del dictat"}</h3><p>Faltes: <strong>${result.errors}</strong> · Encerts: <strong>${result.score}%</strong></p><p class="diff-inside"><strong>Text original:</strong> ${esc(item.text)}</p><p class="diff-inside"><strong>Text escrit:</strong> ${highlightDiff(item.text,answer)}</p><div class="feedback-item">${esc(item.explanation)} Si el dispositiu no té veu catalana, pots llegir el text original des de dalt.</div></div>`;
      scoreAttempt(result.score,item.title,"Dictat");
    };
  }
  const cc=document.querySelector("#checkCompletion");if(cc){
    const item=pickExercise(completions);
    cc.onclick=()=>{let all=true;const details=[];
      item.blanks.forEach((answer,i)=>{const val=(document.querySelector("#blank-"+i)?.value||"").trim();const ok=normalize(val)===normalize(answer);all=all&&ok;details.push(`<div class="feedback-item ${ok?"correct":"incorrect"}"><strong>${i+1}.</strong> ${ok?"Correcte":"Resposta: "+esc(answer)} — ${esc(item.explanation)}</div>`)});
      const score=all?100:Math.round(details.filter(x=>x.includes("correct")).length/item.blanks.length*100);
      document.querySelector("#completionResult").innerHTML=`<div class="result-panel"><h3>${all?"Text completat":"Comprovació"}</h3>${details.join("")}</div>`;scoreAttempt(score,item.category,item.title);
    };
  }
  const cr=document.querySelector("#checkCorrection");if(cr){
    const item=pickExercise(corrections);
    cr.onclick=()=>{const ans=(document.querySelector("#correctionAnswer").value||"").trim();if(!ans){toast("Escriu la versió corregida.");return}
      const score=normalize(ans)===normalize(item.correct)?100:correctionScore(normalize(ans),normalize(item.correct));
      const fb=item.explanations.map(e=>`<div class="feedback-item">${esc(e)}</div>`).join("");
      document.querySelector("#correctionResult").innerHTML=`<div class="result-panel"><h3>${score===100?"Correcció completa":"Correcció orientada"}</h3><p><strong>Versió correcta:</strong> ${esc(item.correct)}</p><p><strong>La teva resposta:</strong> ${esc(ans)}</p><h3>Explicacions</h3>${fb}</div>`;scoreAttempt(score,item.category,item.title);
    };
  }
  const rp=document.querySelector("#reviewPractice");if(rp)rp.onclick=()=>navigate("completion");
  const td=document.querySelector("#themeToggle");if(td)td.onclick=toggleTheme;
  const ns=document.querySelector("#nameSetting");if(ns)ns.onchange=()=>{state.name=ns.value.trim()||"Estudiant";save();render()};
  const rs=document.querySelector("#rateSetting");if(rs)rs.onchange=()=>{state.voiceRate=parseFloat(rs.value);save()};
  const reset=document.querySelector("#resetProgress");if(reset)reset.onclick=()=>{if(confirm("Vols reiniciar completament el progrés? Aquesta acció no es pot desfer.")){localStorage.removeItem(STORE);state={...defaultState};save();navigate("dashboard");toast("El progrés s’ha reiniciat.")}};
  const cd=document.querySelector("#checkDaily");if(cd){
    cd.onclick=()=>{
      const today=new Date().toISOString().slice(0,10);
      const pool=[completions[1],corrections[0],completions[5]],idx=Math.floor(Date.now()/86400000)%pool.length,item=pool[idx];
      const val=(document.querySelector("#dailyAnswer").value||"").trim();
      let ok=item.text?normalize(val)===(idx===0?normalize("la biblioteca"):normalize(item.blanks?.[0]||"")):normalize(val)===normalize(item.correct);
      if(!item.text&&idx===1)ok=normalize(val)===normalize(item.correct);
      const score=ok?100:0;
      document.querySelector("#dailyResult").innerHTML=`<div class="result-panel"><h3>${ok?"Repte superat":"Resposta revisada"}</h3>${ok?"":`<p><strong>Resposta recomanada:</strong> ${esc(item.correct||item.blanks?.[0]||"")}</p>`}</div>`;
      if(ok&&!state.daily[today]){state.daily[today]=true;scoreAttempt(score,"Repte diari","Repte diari");state.xp+=80;save();toast("Repte completat: +80 XP")}
    };
  }
  const top=document.querySelector("#themeTop");if(top)top.onclick=toggleTheme;
}

function normalize(s){return s.toLocaleLowerCase("ca").replace(/[’]/g,"'").replace(/[.,;:!?]+$/,"").replace(/\s+/g," ").trim()}
function words(s){return s.trim().toLocaleLowerCase("ca").replace(/[.,;:!?]/g,"").split(/\s+/).filter(Boolean)}
function compareText(original,answer){
  const a=words(original),b=words(answer);let matches=0;const n=Math.max(a.length,b.length);
  for(let i=0;i<Math.min(a.length,b.length);i++)if(normalize(a[i])===normalize(b[i]))matches++;
  const score=n?Math.round(matches/n*100):0;return {score,errors:n-matches};
}
function correctionScore(a,b){const aw=words(a),bw=words(b);let matches=0;for(let i=0;i<Math.min(aw.length,bw.length);i++)if(normalize(aw[i])===normalize(bw[i]))matches++;return bw.length?Math.round(matches/bw.length*100):0}
function highlightDiff(original,answer){
  const a=words(original),b=words(answer);return b.map((w,i)=>normalize(w)===normalize(a[i]||"")?`<span class="diff-good">${esc(w)}</span>`:`<span class="diff-bad">${esc(w)}</span>`).join(" ");
}

updateAchievements();save();render();
