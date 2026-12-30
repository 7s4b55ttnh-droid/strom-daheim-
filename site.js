/* Strom-Daheim – gemeinsame Bedienung aller Seiten:
   Menü, Hell/Dunkel, Kopfzeile über dunklen Bildern, Nach oben, Teilen, Drucken. */
(function(){
  var d=document,root=d.documentElement,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s,c){return (c||d).querySelector(s)}
  function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}

  /* Einbett-Modus (?einbetten=1): zeigt nur das Werkzeug, für fremde Websites per iframe (Anleitung: einbetten.html).
     Das Werkzeug ist der main>section, in dem ein Element mit data-emb liegt. Partnerlinks bleiben dort ausgeblendet. */
  if(/[?&]einbetten=1/.test(location.search)){
    var ek=null;$$('[data-emb]').forEach(function(x){var s=x.closest('main>section');if(s){s.classList.add('emb-keep');ek=s}});
    if(ek){root.classList.add('emb');
      var ec=d.createElement('p');ec.className='emb-cr';
      ec.innerHTML='Ein Werkzeug von <a href="'+location.origin+location.pathname+'">Strom-Daheim</a>';ek.appendChild(ec);
      $$('.emb-keep a[href]').forEach(function(a){if(a.getAttribute('href').charAt(0)!=='#'){a.target='_blank';a.rel='noopener'}})
      d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a&&a.getAttribute('href').charAt(0)!=='#'){a.target='_blank';a.rel='noopener'}},true)
      /* Höhe an die einbettende Seite melden, damit sie den Rahmen anpassen kann (Schnipsel auf einbetten.html) */
      var eh=0,es=function(){var h=Math.ceil(d.documentElement.scrollHeight);if(h!==eh){eh=h;try{parent.postMessage({daheimHoehe:h},'*')}catch(x){}}};
      if(window.parent!==window){es();addEventListener('load',es);if(window.ResizeObserver)new ResizeObserver(es).observe(d.body);else setInterval(es,800)}}
  }

  /* Zahlenfelder: Ein Feld vom Typ number verschluckt das deutsche Komma (aus 17,5 wird 175).
     Deshalb als Textfeld mit Zahlentastatur; die Rechner lesen Komma und Punkt. */
  $$('input.vin[type=number]').forEach(function(n){n.type='text';n.setAttribute('inputmode','decimal');n.setAttribute('autocomplete','off')});

  /* Hell/Dunkel: die Startseite hat einen eigenen Schalter, hier nur für die übrigen Seiten */
  var th=$('#th');
  function isDark(){var a=root.dataset.theme;return a?a==='dark':matchMedia('(prefers-color-scheme: dark)').matches}
  if(th&&!th.onclick){th.addEventListener('click',function(){var v=isDark()?'light':'dark';root.dataset.theme=v;try{localStorage.setItem('th',v)}catch(e){}})}

  /* Menü */
  var mb=$('#sh-mb'),sheet=$('#sh-sheet'),cl=$('#sh-close'),lastFocus=null;
  function openMenu(){if(!sheet)return;lastFocus=d.activeElement;sheet.hidden=false;mb.setAttribute('aria-expanded','true');root.style.overflow='hidden';(cl||sheet).focus()}
  function closeMenu(){if(!sheet||sheet.hidden)return;sheet.hidden=true;mb.setAttribute('aria-expanded','false');root.style.overflow='';if(lastFocus&&lastFocus.focus)lastFocus.focus()}
  if(mb&&sheet){
    mb.addEventListener('click',openMenu);
    if(cl)cl.addEventListener('click',closeMenu);
    sheet.addEventListener('click',function(e){if(e.target===sheet||e.target.closest('a'))closeMenu()});
    d.addEventListener('keydown',function(e){
      if(e.key==='Escape')closeMenu();
      if(e.key==='Tab'&&!sheet.hidden){var f=$$('a,button',sheet);if(!f.length)return;var a=f[0],z=f[f.length-1];
        if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus()}}
    });
    /* Inhaltsverzeichnis "Auf dieser Seite" aus den Abschnitten mit Überschrift */
    var toc=$('#sh-toc'),wrap=$('#sh-toc-wrap'),seen={};
    if(toc&&wrap){
      $$('main [id]').forEach(function(el){
        if(!/^(SECTION|DIV|ARTICLE)$/.test(el.tagName)||/^s\d$/.test(el.id))return;
        var h=el.querySelector('h2');if(!h||seen[h.textContent])return;
        if(h.closest('[id]')!==el&&!el.contains(h))return;
        seen[h.textContent]=1;
        var a=d.createElement('a');a.href='#'+el.id;a.textContent=h.textContent.replace(/\s+/g,' ').replace(/\.$/,'').trim();toc.appendChild(a);
      });
      if(toc.children.length>1)wrap.hidden=false;
    }
  }

  /* Kopfzeile dunkel, solange sie über einem dunklen Bild liegt */
  var sh=$('#sh'),darks=$$('.scene,.hero,.pic'),tick=0;
  function hdr(){tick=0;if(!sh)return;var y=52,on=false;for(var i=0;i<darks.length;i++){var r=darks[i].getBoundingClientRect();if(r.top<=y&&r.bottom>y){on=true;break}}sh.classList.toggle('ondark',on)}

  /* Nach oben */
  var tt=d.createElement('button');tt.className='totop';tt.type='button';tt.setAttribute('aria-label','Nach oben');
  tt.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';d.body.appendChild(tt);
  tt.addEventListener('click',function(){scrollTo({top:0,behavior:RM?'auto':'smooth'});var s=$('.skip');if(s)s.blur()});
  function onScroll(){if(!tick){tick=requestAnimationFrame(function(){hdr();tt.classList.toggle('on',scrollY>innerHeight*1.5)})}}
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);hdr();onScroll();

  /* Hinweis */
  var toastEl=null,toastT=0;
  function toast(msg){if(!toastEl){toastEl=d.createElement('div');toastEl.className='toast';toastEl.setAttribute('role','status');d.body.appendChild(toastEl)}
    toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove('on')},2600)}
  window.__toast=toast;

  /* Teilen: Text aus dem Ergebnis-Element plus Link zur Seite */
  d.addEventListener('click',function(e){
    var b=e.target.closest('[data-share]');if(!b)return;
    var src=d.getElementById(b.getAttribute('data-share')),sec=b.closest('[id]');
    var url=location.origin+location.pathname+(sec?'#'+sec.id:'');
    var text=(src?src.innerText.replace(/\s+/g,' ').trim():d.title)+' Rechne selbst nach:';
    if(navigator.share){navigator.share({title:d.title,text:text,url:url}).catch(function(){});return}
    var all=text+' '+url;
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(all).then(function(){toast('Ergebnis und Link kopiert')},function(){toast('Kopieren nicht möglich')})}
    else{toast('Kopieren nicht möglich')}
  });

  /* Drucken: vorher alle Aufklapptexte öffnen */
  d.addEventListener('click',function(e){if(e.target.closest('[data-print]'))print()});
  var closed=[];
  addEventListener('beforeprint',function(){closed=$$('details:not([open])');closed.forEach(function(x){x.open=true})});
  addEventListener('afterprint',function(){closed.forEach(function(x){x.open=false});closed=[]});
})();

/* Bewegung: Auswahl für Strom-Daheim */
window.__MOTION={reveal:'.card,.item,.hub a,.rows a,ol.steps>li,.tbl,.note,.res>div,.mods',count:'.opt .kw,.res b',tick:'.res b,.kpi b,#k1,#k2,#k3,#k4',
 extra:function(io){var H=innerHeight,A=[].filter.call(document.querySelectorAll('main>section:not(.scene)'),function(s){return s.getBoundingClientRect().top>=H});A.forEach(function(s){s.classList.add('ln');io.observe(s)})}};
/* Bewegung: Inhalte gleiten beim Scrollen sanft ins Bild, Ergebniszahlen zählen einmal hoch.
   Aus bei „Bewegung reduzieren“. Was beim Laden schon sichtbar ist, bleibt ruhig (schnelles Laden). */
(function(){
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var C=window.__MOTION||{},d=document,H=innerHeight;
  function ready(f){d.readyState==='loading'?d.addEventListener('DOMContentLoaded',f):f()}
  function count(el){var t=el.textContent,m=t.match(/^(\D*?)(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?(\D*)$/);
    if(!m||/[–-]/.test(t))return;var dec=m[3]?m[3].length-1:0,v=parseFloat((m[2]+(m[3]||'')).replace(/\./g,'').replace(',','.'));
    if(!(v>0))return;var t0=performance.now(),last=t;el.__c=t0+900;
    (function step(n){if(el.textContent!==last)return;var p=Math.min(1,(n-t0)/700),e=1-Math.pow(1-p,3);
      last=m[1]+(v*e).toLocaleString('de-DE',{minimumFractionDigits:dec,maximumFractionDigits:dec})+m[4];if(p>=1)last=t;el.textContent=last;if(p<1)requestAnimationFrame(step)})(t0)}
  ready(function(){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);
      el.classList.add('in');if(el.classList.contains('rv'))setTimeout(function(){el.classList.remove('rv','in');el.style.removeProperty('--rd')},1400);if(el.__cnt)el.__cnt.forEach(count);
      if(C.onIn)C.onIn(el)})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    /* Erst alles messen, dann ändern: verhindert wiederholtes Neuberechnen des Layouts */
    var L=[].filter.call(d.querySelectorAll(C.reveal||''),function(el){if(el.closest('.hero,.hd,.sh,.sh-sheet,.sheet-m,header,footer'))return false;
      var po=getComputedStyle(el.parentElement).overflowX;return po!=='auto'&&po!=='scroll'&&el.getBoundingClientRect().top>=H});
    L.forEach(function(el){var sib=0,p=el.previousElementSibling;while(p&&sib<5){if(p.matches(C.reveal))sib++;p=p.previousElementSibling}el.__rd=sib*70;
      if(C.count){var cs=[].slice.call(el.querySelectorAll(C.count));if(el.matches(C.count))cs.push(el);if(cs.length)el.__cnt=cs}});
    L.forEach(function(el){el.style.setProperty('--rd',el.__rd+'ms');el.classList.add('rv');io.observe(el)});
    if(C.extra)C.extra(io);
  });
})();

/* Menü: Themenlisten sind auf breiten Bildschirmen immer offen, auf dem Handy aufklappbar (offen ist das Thema der aktuellen Seite) */
(()=>{const D=[...document.querySelectorAll('#sh-sheet .sh-d')];if(!D.length)return;const mq=matchMedia('(min-width:861px)');
const set=()=>D.forEach(d=>{if(mq.matches){d.open=true;d.querySelector('summary').tabIndex=-1}else{d.querySelector('summary').tabIndex=0;if(!d.querySelector('[aria-current]')&&d.__auto!==0)d.open=false}});
D.forEach(d=>d.querySelector('summary').addEventListener('click',e=>{if(mq.matches)e.preventDefault();else d.__auto=0}));set();mq.addEventListener&&mq.addEventListener('change',set)})();

/* „Frag den Ratgeber“ (frag.js, lädt erst bei Bedarf): beantwortet ganze Sätze aus den geprüften Antworten der Seiten (frag.json). Nichts wird erzeugt, keine Frage verlässt das Gerät. */
window.__sdFrage=()=>window.sdFrag?Promise.resolve(window.sdFrag):(window.__sdFrageP=window.__sdFrageP||new Promise(r=>{const sc=document.querySelector('script[src*="site.js"]'),n=document.createElement('script');n.src=sc.src.replace(/site\.js.*$/,'frag.js');document.addEventListener('sdfrag',()=>r(window.sdFrag),{once:true});document.head.appendChild(n)}));

/* Suche im Menü (Index: /suche.json, wird beim Öffnen geladen). Ab zwei Wörtern kommt zuerst eine geprüfte Antwort aus frag.json, darunter die passenden Seiten. */
(()=>{const top=document.querySelector('#sh-sheet .sh-top');if(!top)return;
const w=document.createElement('div');w.className='sq';w.setAttribute('role','search');
w.innerHTML='<label class="vh" for="sq-in">Suchen oder eine Frage stellen</label><input id="sq-in" type="search" placeholder="Suchen oder Frage stellen" autocomplete="off" enterkeyhint="search"><ul id="sq-out" aria-live="polite"></ul>';
top.insertAdjacentElement('afterend',w);
const inp=w.querySelector('input'),out=w.querySelector('ul');let idx=null,lauf=0;
const norm=s=>s.toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const kurz=u=>u.replace(/^\//,'')||'index';
const load=()=>idx?Promise.resolve(idx):fetch('/suche.json').then(r=>r.json()).then(j=>(idx=j.map(e=>Object.assign(e,{n:norm(e.t+' '+e.d+' '+e.k)}))));
const zeile=e=>'<li><a href="'+esc(e.u)+'"><b>'+esc(e.t)+'</b><small>'+esc(e.d.slice(0,90))+'…</small></a></li>';
inp.addEventListener('focus',()=>{load();window.__sdFrage()},{once:true});
inp.addEventListener('input',()=>{const roh=inp.value.trim(),q=norm(roh),n=++lauf;if(q.length<2){out.innerHTML='';return}
load().then(L=>{const ws=q.replace(/[?!.,]/g,' ').trim().split(/\s+/);const r=L.filter(e=>ws.every(x=>e.n.includes(x))).sort((a,b)=>(norm(b.t).includes(ws[0])?1:0)-(norm(a.t).includes(ws[0])?1:0)).slice(0,8);
const zeig=(ant,S)=>{if(n!==lauf)return;const da={};let h='';
 if(ant)h+='<li class="sq-ant"><a href="'+esc(window.sdFrag.url(ant.u))+'"><small>Antwort aus dem Ratgeber</small><b>'+esc(ant.q)+'</b><span>'+esc(ant.a)+'</span><em>Mehr dazu: '+esc(ant.t)+'</em></a></li>';
 r.forEach(e=>{da[kurz(e.u)]=1;h+=zeile(e)});
 (S||[]).forEach(s=>{const e=L.find(x=>kurz(x.u)===kurz(s.u));if(e&&!da[kurz(e.u)]&&Object.keys(da).length<8){da[kurz(e.u)]=1;h+=zeile(e)}});
 out.innerHTML=h||'<li class="none">Nichts gefunden. Probier andere Worte.</li>'};
if(ws.length<2){zeig();return}
if(r.length)zeig();
window.__sdFrage().then(F=>F.frag(roh)).then(R=>{const a=R.antworten[0];zeig(a&&a.s>=.5?a:null,R.seiten.filter(s=>s.s>=.2))}).catch(()=>zeig())})});})();

/* Fragekasten „Noch eine Frage?“ am Ende jeder Seite mit geprüften Fragen (FAQ). Lädt erst, wenn man in die Nähe scrollt. */
(()=>{if(!/"FAQPage"/.test([...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>s.textContent).join('')))return;
const ft=document.querySelector('body>footer'),m=document.querySelector('main');if(!ft&&!m)return;
const s=document.createElement('section');s.className='fragk-sec';s.innerHTML='<div></div>';if(m)m.appendChild(s);else ft.parentNode.insertBefore(s,ft);
const go=()=>window.__sdFrage().then(F=>F.kasten(s.firstChild,{beispiel:'Zum Beispiel: Wie kalt muss der Kühlschrank sein?'}));
if('IntersectionObserver' in window){const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();go()}},{rootMargin:'700px'});io.observe(s)}else go()})();

/* ===== Seit 11.11.2026 ===== */
/* Seitenübergang: Seiten blenden weich ineinander, das angetippte Kachelbild wächst zum Titelbild der Zielseite
   (View Transitions; Browser ohne diese Technik wechseln wie bisher). Regeln dazu in site.css. */
(function(){
  if(!('onpagereveal' in window)||!window.CSS||!CSS.supports('view-transition-name','x'))return;
  var d=document,cur=null,HS=window.__VTHERO||'.hero';
  function hero(){return d.querySelector(HS)}
  function clear(){if(cur){cur.style.viewTransitionName='';cur=null}}
  function thumb(a){return a.querySelector('.ic.th,picture,img')}
  function mark(el){clear();var h=hero();if(h)h.style.viewTransitionName='none';el.style.viewTransitionName='vt-hero';cur=el}
  d.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||a.target||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.origin!==location.origin||a.pathname===location.pathname)return;
    var h=hero();if(h&&h.contains(a))return;
    var t=thumb(a);if(t)mark(t);else clear();
  },true);
  addEventListener('pagereveal',function(e){
    var h=hero();if(h)h.style.viewTransitionName='';
    if(!e.viewTransition){clear();return}
    if(!h){var f=window.navigation&&navigation.activation&&navigation.activation.from;
      if(f){try{var p=new URL(f.url).pathname,L=d.querySelectorAll('a[href="'+p+'"],a[href="'+p.slice(1)+'"]');
        for(var i=0;i<L.length;i++){var t=thumb(L[i]);if(!t)continue;var r=t.getBoundingClientRect();
          if(r.width>0&&r.bottom>0&&r.top<innerHeight){mark(t);break}}}catch(x){}}}
    e.viewTransition.finished.then(clear,clear);
  });
})();

/* Vorladen: Der Browser holt eine Seite schon, wenn man den Finger auf den Link legt oder mit der Maus darüber bleibt (wo vorhanden). */
(function(){try{if(!(HTMLScriptElement.supports&&HTMLScriptElement.supports('speculationrules')))return;
  var s=document.createElement('script');s.type='speculationrules';
  s.textContent=JSON.stringify({prefetch:[{where:{and:[{href_matches:'/*'},{not:{href_matches:'/*.xml'}},{not:{href_matches:'/*.json'}}]},eagerness:'moderate'}]});
  document.head.appendChild(s)}catch(e){}})();

/* Rechner-Ergebnisse leuchten kurz in der Akzentfarbe auf, wenn sie sich durch eine Eingabe ändern. */
(function(){
  if(!('MutationObserver' in window)||!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var sel=(window.__MOTION&&window.__MOTION.tick)||'.res b';
  addEventListener('load',function(){setTimeout(function(){
    var root=document.documentElement,V=(window.__MOTION&&window.__MOTION.tickVar)||'--sun';
    var mo=new MutationObserver(function(ms){var seen=[],now=performance.now();ms.forEach(function(m){
      var el=m.target.nodeType===1?m.target:m.target.parentElement;el=el&&el.closest(sel);
      if(!el||seen.indexOf(el)>=0||(el.__c||0)>now)return;seen.push(el);
      var c=getComputedStyle(root).getPropertyValue(V).trim();if(!c)return;
      if(el.__tk)el.__tk.cancel();el.__tk=el.animate([{color:c},{color:c,offset:.3},{}],{duration:800,easing:'ease-out'})})});
    [].forEach.call(document.querySelectorAll(sel),function(el){mo.observe(el,{childList:true,characterData:true,subtree:true})});
  },1500)});
})();

/* Mein Zuhause: Postleitzahl, Jahresverbrauch und Strompreis einmal eintragen, dann stehen sie in allen Rechnern.
   Gespeichert nur im Browser (localStorage "mzp", "mzk", "sp"), nichts wird übertragen. Erkannt werden:
   Strompreis = input.vin mit aria-label "Strompreis in …", Verbrauch = aria-label "Jahresverbrauch in Kilowattstunden" oder
   "Stromverbrauch (des Haushalts) in Kilowattstunden …", Postleitzahl = input mit id "…-plz".
   Ein geteilter Link (Adresse mit ?…) gewinnt gegen das Profil. window.MZ = {get,set,clear} nutzt auch start.html. */
(function(){
  var d=document,busy=0,told=0,last={},bar=null;
  var KX=/^(Jahresverbrauch|Stromverbrauch( des Haushalts)?) in Kilowattstunden/;
  function q(s){return [].slice.call(d.querySelectorAll(s))}
  function tsd(v){return String(v).replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
  var T={
    plz:{k:'mzp',f:function(){return q('input[id$="-plz"]')},p:function(v){v=String(v==null?'':v).trim();return /^\d{5}$/.test(v)?v:null},s:String,n:String},
    kwh:{k:'mzk',f:function(){return q('input.vin').filter(function(x){return KX.test(x.getAttribute('aria-label')||'')})},
      p:function(v){v=String(v==null?'':v).trim();if(/^\d{1,2}\.\d{3}$/.test(v))v=v.replace('.','');v=parseFloat(v.replace(',','.'));return v>=300&&v<=40000?Math.round(v):null},s:String,n:function(v){return tsd(v)+' kWh'}},
    ct:{k:'sp',f:function(){return q('input.vin[aria-label^="Strompreis in"]')},p:function(v){v=parseFloat(String(v==null?'':v).replace(',','.'));return v>=5&&v<=150?Math.round(v*100)/100:null},
      s:function(v){return String(v).replace('.',',')},n:function(v){return String(v).replace('.',',')+' ct'}}
  },ORD=['plz','kwh','ct'];
  function get(k){try{return T[k].p(localStorage.getItem(T[k].k))}catch(e){return null}}
  function all(){var o={};ORD.forEach(function(k){o[k]=get(k)});return o}
  function put(k,v){v=T[k].p(v);try{if(v==null)localStorage.removeItem(T[k].k);else localStorage.setItem(T[k].k,v)}catch(e){return false}return true}
  function say(m){if(window.__toast)window.__toast(m)}
  function text(){var o=all();return ORD.filter(function(k){return o[k]!=null}).map(function(k){return T[k].n(o[k])}).join(' · ')}
  function shared(){return /[?&](p|v|ct|k|b)=/.test(location.search)}
  function apply(quiet){var ch=0,sh=shared();busy=1;
    ORD.forEach(function(k){var v=get(k),f=T[k].f();if(!f.length)return;
      if(v!=null&&!(sh&&k!=='ct'))f.forEach(function(x){if(T[k].p(x.value)!==v){x.value=T[k].s(v);x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}));ch=1}});
      last[k]=T[k].p(f[0].value)});
    busy=0;if(ch&&!quiet)say('Gerechnet wird mit deinem Zuhause: '+text());draw()}
  function watch(){if(busy)return;setTimeout(function(){var sv=0;
    ORD.forEach(function(k){var f=T[k].f();if(!f.length)return;var v=T[k].p(f[0].value);if(v==null||v===last[k])return;last[k]=v;if(put(k,v))sv=k});
    if(sv){draw();if(!told){told=1;say('Gemerkt: '+T[sv].n(get(sv))+' gilt jetzt in allen Rechnern')}}},80)}
  function fields(){var n=[];ORD.forEach(function(k){n=n.concat(T[k].f())});return n}
  function draw(){
    if(d.documentElement.classList.contains('emb'))return;
    var t=text(),f=fields();
    if(!t||!f.length){if(bar){bar.remove();bar=null}return}
    if(!bar){f.sort(function(a,b){return a.compareDocumentPosition(b)&2?1:-1});
      var host=f[0].closest('.calc')||f[0].closest('.card')||f[0].parentElement;if(!host||!host.parentNode)return;
      bar=d.createElement('div');bar.className='mz-bar';bar.innerHTML='<span class="mz-t"><b>Mein Zuhause</b><span></span></span><button type="button" class="mz-e">Ändern</button>';
      host.parentNode.insertBefore(bar,host);bar.querySelector('.mz-e').addEventListener('click',edit)}
    bar.querySelector('.mz-t span').textContent=t}
  var dlg=null;
  function edit(){
    if(!dlg){dlg=d.createElement('dialog');dlg.className='mz-dlg';dlg.setAttribute('aria-labelledby','mz-h');
      dlg.innerHTML='<form method="dialog"><h2 id="mz-h">Mein Zuhause</h2><p>Diese drei Angaben stehen danach in allen Rechnern. Sie bleiben in deinem Browser und werden nicht übertragen.</p>'
        +'<label>Postleitzahl<input name="plz" inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="z. B. 34117"></label>'
        +'<label>Stromverbrauch im Jahr (kWh)<input name="kwh" inputmode="numeric" autocomplete="off" placeholder="z. B. 3500"></label>'
        +'<label>Strompreis (Cent pro kWh)<input name="ct" inputmode="decimal" autocomplete="off" placeholder="z. B. 32"></label>'
        +'<p class="mz-err" role="alert" hidden></p><div class="mz-b"><button value="ok" class="mz-ok">Speichern</button><button value="x" type="button" class="mz-x">Abbrechen</button><button value="del" type="button" class="mz-del">Alles löschen</button></div></form>';
      d.body.appendChild(dlg);
      dlg.querySelector('.mz-x').onclick=function(){dlg.close()};
      dlg.querySelector('.mz-del').onclick=function(){ORD.forEach(function(k){put(k,null)});dlg.close();draw();say('Mein Zuhause gelöscht')};
      dlg.querySelector('form').addEventListener('submit',function(e){var bad=[],fm=this;
        ORD.forEach(function(k){var raw=fm.elements[k].value.trim();if(raw&&T[k].p(raw)==null)bad.push(k==='plz'?'Postleitzahl (5 Ziffern)':k==='kwh'?'Verbrauch (300 bis 40.000 kWh)':'Strompreis (5 bis 150 Cent)')});
        var er=dlg.querySelector('.mz-err');if(bad.length){e.preventDefault();er.hidden=false;er.textContent='Bitte prüfen: '+bad.join(', ')+'.';return}
        er.hidden=true;ORD.forEach(function(k){put(k,fm.elements[k].value.trim()||null)});setTimeout(function(){apply(1);say(text()?'Gespeichert: '+text():'Mein Zuhause ist leer')},0)});
      dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()})}
    var o=all();ORD.forEach(function(k){dlg.querySelector('[name='+k+']').value=o[k]==null?'':T[k].s(o[k])});dlg.querySelector('.mz-err').hidden=true;
    if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
  window.MZ={get:all,set:function(o){ORD.forEach(function(k){if(k in o)put(k,o[k])});apply(1)},clear:function(){ORD.forEach(function(k){put(k,null)});draw()},edit:edit,text:text};
  addEventListener('load',function(){setTimeout(function(){apply();d.addEventListener('input',watch,true);d.addEventListener('change',watch,true);d.addEventListener('click',watch,true)},60)});
})();

/* Als App: Die Seite lässt sich auf den Startbildschirm legen (manifest.webmanifest). Erst wenn sie von dort geöffnet wird,
   meldet sich der Helfer sw.js an und legt besuchte Seiten auf dem Gerät ab, damit sie ohne Netz öffnen.
   In der Fußzeile steht dazu ein Knopf „Als App installieren“ mit kurzer Anleitung. */
(function(){
  var d=document,emb=d.documentElement.classList.contains('emb'),app=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  if(emb)return;
  if(app){if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})});return}
  var ev=null,dlg=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e});
  function open(){
    if(ev){ev.prompt();ev=null;return}
    if(!dlg){dlg=d.createElement('dialog');dlg.className='mz-dlg';dlg.setAttribute('aria-labelledby','app-h');
      var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
      dlg.innerHTML='<form method="dialog"><h2 id="app-h">Als App aufs Gerät</h2><p>'+d.title.split(' – ').pop()+' liegt dann wie eine App auf dem Startbildschirm. Seiten, die du geöffnet hast, gehen auch ohne Netz.</p>'
        +(ios?'<p><b>iPhone und iPad (Safari):</b> unten auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.</p>':'<p><b>Android (Chrome):</b> oben rechts auf die drei Punkte tippen, dann „Zum Startbildschirm hinzufügen“ oder „App installieren“.</p><p><b>iPhone (Safari):</b> auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.</p><p><b>Computer (Chrome, Edge):</b> in der Adresszeile auf das Installieren-Symbol klicken.</p>')
        +'<div class="mz-b"><button value="ok" class="mz-ok">Verstanden</button></div></form>';
      d.body.appendChild(dlg);dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()})}
    if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
  addEventListener('load',function(){var f=d.querySelector('footer .wrap');if(!f)return;var p=d.createElement('p');p.className='app-i';p.innerHTML='<button type="button">Als App installieren</button>';f.appendChild(p);p.firstChild.addEventListener('click',open)});
})();

/* Lexikon im Text: Fachbegriffe in Absätzen und Listen werden gepunktet unterstrichen; Antippen zeigt die Erklärung in einem Satz.
   Daten: /assets/lexikon.json (aus werkzeuge/lexikon.json, gebaut von werkzeuge/lexikon.py). Jeder Begriff höchstens einmal je Seite,
   höchstens 8 je Seite, nicht in Links, Überschriften, Knöpfen, Rechnern. Abschalten für einen Bereich: Attribut data-nolx. */
(function(){
  var d=document;if(d.documentElement.classList.contains('emb')||/^\/lexikon(\/|\.html)/.test(location.pathname))return;
  var pop=null,cur=null;
  function close(){if(pop){pop.hidden=true}if(cur){cur.setAttribute('aria-expanded','false');cur=null}}
  function open(el){
    if(cur===el){close();return}close();
    if(!pop){pop=d.createElement('div');pop.className='lx-pop';pop.id='lx-pop';pop.setAttribute('role','tooltip');d.body.appendChild(pop)}
    var t=el.__lx;pop.innerHTML='<b></b><p></p><a>Mehr im Lexikon</a>';pop.firstChild.textContent=t.n;pop.children[1].textContent=t.k;pop.lastChild.href=t.u;
    pop.hidden=false;cur=el;el.setAttribute('aria-expanded','true');
    var r=el.getBoundingClientRect(),w=Math.min(340,innerWidth-24);pop.style.width=w+'px';
    var x=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2)),h=pop.offsetHeight,up=r.bottom+h+14>innerHeight&&r.top-h-10>60;
    pop.style.left=(x+scrollX)+'px';pop.style.top=(up?r.top+scrollY-h-10:r.bottom+scrollY+10)+'px'}
  function mark(L){
    var rx,by={},words=[];
    L.forEach(function(t){if(t.l&&t.l.indexOf(location.pathname)>=0)return;t.w.forEach(function(w){by[w.toLowerCase()]=t;words.push(w)})});
    if(!words.length)return;words.sort(function(a,b){return b.length-a.length});
    try{rx=new RegExp('(?<![A-Za-zÄÖÜäöüß0-9-])('+words.map(function(w){return w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')(?![A-Za-zÄÖÜäöüß0-9-])')}catch(e){return}
    var main=d.querySelector('main');if(!main)return;
    var tw=d.createTreeWalker(main,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentElement;
      if(!p||!p.closest('p,li')||p.closest('a,button,h1,h2,h3,h4,label,summary,figcaption,.lx,.calc,.res,.hero,.kurz,.note,.cta,.chips,table,nav,script,style,[data-nolx],[hidden]'))return NodeFilter.FILTER_REJECT;
      return n.nodeValue.length>3?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}}),nodes=[],n,done={},cnt=0;
    while((n=tw.nextNode()))nodes.push(n);
    for(var i=0;i<nodes.length&&cnt<8;i++){var m=rx.exec(nodes[i].nodeValue);if(!m)continue;var t=by[m[1].toLowerCase()];if(!t||done[t.u])continue;done[t.u]=1;cnt++;
      var mid=nodes[i].splitText(m.index);mid.splitText(m[1].length);var sp=d.createElement('span');sp.className='lx';sp.tabIndex=0;sp.setAttribute('role','button');sp.setAttribute('aria-expanded','false');sp.setAttribute('aria-controls','lx-pop');sp.__lx=t;
      mid.parentNode.replaceChild(sp,mid);sp.appendChild(mid)}
    if(!cnt)return;
    d.addEventListener('click',function(e){var el=e.target.closest&&e.target.closest('.lx');if(el){open(el);return}if(pop&&!pop.hidden&&!e.target.closest('.lx-pop'))close()});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&cur){var c=cur;close();c.focus()}else if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('lx')){e.preventDefault();open(e.target)}});
    addEventListener('resize',close)}
  addEventListener('load',function(){setTimeout(function(){fetch('/assets/lexikon.json').then(function(r){return r.ok?r.json():[]}).then(mark).catch(function(){})},400)});
})();

/* KI-Kennzeichnung (seit 11.11.2026, Pflicht, Wunsch des Inhabers: dezent, aber klar). Läuft automatisch für alle Fotos aus assets/:
   - Foto in einer Link-Kachel (Galerie): keine Marke aufs Bild, sondern EINE Zeile über der Galerie (.ki-hinweis).
   - Foto in <figure> mit <figcaption>: Zusatz am Ende der Bildunterschrift (.ki-cap).
   - Alle anderen (Titelbild, Vorher/Nachher, Szenen): sehr kleine Marke "KI" in der Bildecke (.ki-marke).
   Nicht entfernen. Fotos immer als <img src="assets/..."> einbinden, nie als CSS-Hintergrund. */
(function(){
  var RX=/(^|\/)assets\/[^\/]+\.(jpe?g|webp|png)(\?|$)/i,list=[],T='KI',TL='Mit KI erstellt',G='Bilder mit KI erstellt.',C='KI-Bild.',GR=/(^|\/)assets\/(app|app-maskable|balkonkraftwerk-foerderung|lexikon|solar-atlas|solar-rechner|stromkosten|strompreis-archiv|strompreis-heute|was-lohnt-sich)(-[mt])?(-\d+)?\.(jpe?g|webp|png)(\?|$)/i;   /* seit 20.11.2026 auf Wunsch des Inhabers sehr klein: nur „KI“ in der Bildecke (Abkürzung genügt). Grafiken und Symbole (GR) brauchen keinen Hinweis. */
  function box(im){var a=im.parentElement;if(a&&a.tagName==='PICTURE')a=a.parentElement;return a}
  function put(m){var a=m.__a,im=m.__i,ar=a.getBoundingClientRect(),ir=im.getBoundingClientRect();
    if(!ir.width||!ar.width){m.hidden=true;return}m.hidden=false;
    m.style.right=(Math.max(0,ar.right-ir.right)-a.clientLeft+6)+'px';m.style.bottom=(Math.max(0,ar.bottom-ir.bottom)-a.clientTop+6)+'px'}
  function mark(im){if(im.__ki)return;var s=im.getAttribute('src')||'';if(!RX.test(s)||GR.test(s))return;im.__ki=1;
    var card=im.closest('a'),fig=im.closest('figure');
    if(card&&card.parentElement){var g=card.parentElement,p=g.previousElementSibling;
      var sec=g.closest('section');if(sec&&sec.querySelector('.ki-hinweis'))return;   /* eine Zeile je Abschnitt genügt */
      if(!(p&&p.classList.contains('ki-hinweis'))){var h=document.createElement('p');h.className='ki-hinweis';h.textContent=G;g.parentNode.insertBefore(h,g)}return}
    var fc=fig&&fig.querySelector('figcaption');
    if(fc){if(!fc.querySelector('.ki-cap')){var c=document.createElement('span');c.className='ki-cap';c.textContent=(fc.textContent.trim()?' ':'')+C;fc.appendChild(c)}return}
    var a=box(im);if(!a||a.querySelector(':scope>.ki-marke'))return;
    if(getComputedStyle(a).position==='static')a.style.position='relative';
    var m=document.createElement('span');m.className='ki-marke';m.textContent=T;m.title=TL;m.setAttribute('aria-label',TL);
    m.__a=a;m.__i=im;a.appendChild(m);list.push(m);put(m);
    if(window.ResizeObserver){var ro=new ResizeObserver(function(){put(m)});ro.observe(a);ro.observe(im)}
    im.addEventListener('load',function(){put(m)})}
  function all(){document.querySelectorAll('img').forEach(mark)}
  all();addEventListener('load',function(){all();list.forEach(put)});
  if(window.MutationObserver)new MutationObserver(all).observe(document.body,{childList:true,subtree:true});
})();

/* Vergleichsbalken (Design-Agent 13.11.2026): In .res[data-vs] bekommen die ersten beiden Ergebnisse je einen Balken,
   Länge im Verhältnis der beiden Zahlen. Nur wenn beide dieselbe Einheit haben; der größere Betrag ist sonnengelb.
   Rein optisch (aria-hidden), die Zahlen stehen daneben. */
(function(){
  var d=document,boxes=[].slice.call(d.querySelectorAll('.res[data-vs]'));if(!boxes.length)return;
  function parse(t){t=String(t||'').replace(/ /g,' ').trim();var m=t.match(/^[^\d-]*(-?[\d.]+(?:,\d+)?)\s*(.*)$/);if(!m)return null;
    var v=parseFloat(m[1].replace(/\./g,'').replace(',','.'));return isNaN(v)?null:{v:Math.abs(v),u:m[2].trim()}}
  boxes.forEach(function(box){
    var items=[].slice.call(box.children).filter(function(c){return c.querySelector('b')&&!c.classList.contains('hi')}).slice(0,2);
    if(items.length<2)return;
    var bars=items.map(function(it){var s=d.createElement('span');s.className='vs';s.setAttribute('aria-hidden','true');s.appendChild(d.createElement('i'));it.appendChild(s);return s});
    function upd(){var a=parse(items[0].querySelector('b').textContent),b=parse(items[1].querySelector('b').textContent);
      var ok=a&&b&&a.u===b.u&&(a.v>0||b.v>0);box.classList.toggle('vs-off',!ok);if(!ok)return;
      var mx=Math.max(a.v,b.v);[a,b].forEach(function(x,i){bars[i].firstChild.style.width=(x.v/mx*100).toFixed(1)+'%';bars[i].classList.toggle('lead',x.v===mx&&a.v!==b.v)})}
    var mo=new MutationObserver(upd);items.forEach(function(it){mo.observe(it.querySelector('b'),{childList:true,characterData:true,subtree:true})});
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();upd()}},{threshold:.3});io.observe(box)}else upd();
  });
})();

/* Abschluss-Karte (Design-Agent 13.11.2026): Kicker über den Knöpfen am Seitenende. */
(function(){[].forEach.call(document.querySelectorAll('.wrap.read>.cta'),function(c){if(c.querySelector('.cta-k'))return;var p=document.createElement('p');p.className='cta-k';p.textContent='Dein nächster Schritt';c.insertBefore(p,c.firstChild)})})();

/* Schritt-Weg (Design-Agent 18.11.2026): Schritte in ol.steps werden beim Vorbeiscrollen markiert (.on, bleibt stehen). */
(function(){
  var li=[].slice.call(document.querySelectorAll('main ol.steps>li'));if(!li.length)return;
  if(!('IntersectionObserver' in window)){li.forEach(function(x){x.classList.add('on')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -42% 0px'});
  li.forEach(function(x){io.observe(x)});
})();

/* Quellen mit Etikett (Design-Agent 18.11.2026): 'Name: Titel (Datum) <a>domain</a>' wird zu Etikett, Titel und Link. Text bleibt unverändert. */
(function(){
  var d=document;
  [].forEach.call(d.querySelectorAll('.src'),function(box){
    var lis=box.querySelectorAll('ol>li');if(!lis.length||box.classList.contains('srcx'))return;
    box.classList.add('srcx');
    [].forEach.call(lis,function(li){
      var as=li.querySelectorAll('a'),last=as[as.length-1],name='';
      var trail=last&&!(last.nextSibling&&last.nextSibling.textContent.trim());
      var ft=li.firstChild;
      if(ft&&ft.nodeType===3){var m=ft.nodeValue.match(/^\s*([^:]{2,45}):\s+/);if(m){name=m[1];ft.nodeValue=ft.nodeValue.slice(m[0].length)}}
      if(!name&&as.length===1&&trail)name=last.textContent.replace(/\s*\(PDF\)\s*$/,'');
      var t=d.createElement('span');t.className='sq-t';
      [].slice.call(li.childNodes).forEach(function(n){if(!(n===last&&trail))t.appendChild(n)});
      if(name){var c=d.createElement('span');c.className='sq-n';c.textContent=name;li.appendChild(c)}
      li.appendChild(t);
      if(last&&trail){last.classList.add('sq-a');li.appendChild(last)}
    });
    [].forEach.call(box.querySelectorAll('p'),function(p){
      var w=d.createTreeWalker(p,4),n;while((n=w.nextNode())){var m=n.nodeValue.match(/Geprüft am\s\d{1,2}\.\s?\d{1,2}\.\s?\d{4}/);
        if(m){var r=n.splitText(m.index);var rest=r.splitText(m[0].length);if(/^\.\s*$/.test(rest.nodeValue))rest.nodeValue='';var s=d.createElement('span');s.className='sq-chk';r.parentNode.replaceChild(s,r);s.appendChild(r);break}}
    });
  });
})();

/* Klicks auf Awin-Partnerlinks zählen (GoatCounter, ohne Cookies), wie bei den Amazon-Links im Seitenkopf. */
document.addEventListener('click',function(ev){var w=ev.target.closest&&ev.target.closest('a[href*="awin1.com"]');if(!w||location.hostname!=='strom-daheim.de')return;var e=encodeURIComponent,u='https://stromdaheim.goatcounter.com/count?p='+e('awin: '+w.textContent.trim().slice(0,60))+'&t='+e('Klick von '+location.pathname)+'&e=true&rnd='+Math.random().toString(36).slice(2);if(navigator.sendBeacon){try{if(navigator.sendBeacon(u))return}catch(x){}}new Image().src=u},true);

/* Spannen-Balken (Design-Agent 02.12.2026): Karten .card.opt in einem Raster mit data-bars bekommen unter der Zahl (.kw)
   einen Balken im Verhältnis zum größten Wert. Spannen wie '290–340 kWh' zeigen den sicheren Teil voll und den Rest
   schraffiert. Nur wenn alle Karten dieselbe Einheit haben; rein optisch (aria-hidden), die Zahlen stehen darüber. */
(function(){
  var d=document,gs=[].slice.call(d.querySelectorAll('[data-bars]'));if(!gs.length)return;
  function num(s){var v=parseFloat(s.replace(/\./g,'').replace(',','.'));return isNaN(v)?null:v}
  function parse(t){t=String(t||'').replace(/[  ]/g,' ').trim();
    var m=t.match(/^(?:bis|ca\.|≈)?\s*([\d.]+(?:,\d+)?)(?:\s*[–-]\s*([\d.]+(?:,\d+)?))?\s*(.+)$/);if(!m)return null;
    var a=num(m[1]),b=m[2]?num(m[2]):a;if(a==null||b==null)return null;return {lo:Math.min(a,b),hi:Math.max(a,b),u:m[3].trim()}}
  gs.forEach(function(g){
    var cs=[].slice.call(g.querySelectorAll('.card.opt')).filter(function(c){return c.querySelector('.kw')});if(cs.length<2)return;
    var vs=cs.map(function(c){return parse(c.querySelector('.kw').textContent)});
    if(vs.some(function(v){return !v||v.u!==vs[0].u}))return;
    var mx=Math.max.apply(null,vs.map(function(v){return v.hi}));if(!(mx>0))return;
    cs.forEach(function(c,i){var v=vs[i],s=d.createElement('span');s.className='rb';s.setAttribute('aria-hidden','true');
      s.innerHTML='<i class="rb-f"></i><i class="rb-r"></i>';
      s.style.setProperty('--lo',(v.lo/mx*100).toFixed(1)+'%');s.style.setProperty('--hi',(v.hi/mx*100).toFixed(1)+'%');
      var at=c.querySelector('.sub')||c.querySelector('.kw');at.parentNode.insertBefore(s,at.nextSibling)});
    g.classList.add('rb-g');
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();setTimeout(function(){g.classList.add('rb-on')},250)}},{threshold:.35});io.observe(g)}else g.classList.add('rb-on');
  });
})();

/* Kapitel im Kopf (Design-Agent 09.12.2026): Auf Ratgebern mit mindestens drei Abschnitten (section/div/article mit id und h2,
   dieselbe Regel wie 'Auf dieser Seite') zeigt die Kopfzeile beim Lesen das aktuelle Kapitel ('3/7 Titel'). Antippen öffnet die
   Kapitelliste mit Lesezeit, erledigte Kapitel haben einen Haken. Nicht auf der Startseite. Aus bei 'Bewegung reduzieren' ohne Gleiten. */
(function(){
  var d=document,C={head:'#sh',inner:'.sh-in',logo:'.sh-logo',right:'#th',bp:820,home:/^\/(index\.html)?$/},hd=d.querySelector(C.head),inn=hd&&hd.querySelector(C.inner),logo=hd&&hd.querySelector(C.logo);
  if(!hd||!inn||!logo||d.documentElement.classList.contains('emb')||C.home.test(location.pathname))return;
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches,seen={},caps=[];
  [].forEach.call(d.querySelectorAll('main [id]'),function(el){
    if(!/^(SECTION|DIV|ARTICLE)$/.test(el.tagName)||/^s\d$/.test(el.id))return;
    var h=el.querySelector('h2');if(!h||seen[h.textContent]||h.closest('[id]')!==el)return;
    var t=h.textContent.replace(/\s+/g,' ').replace(/\.$/,'').trim();if(!t)return;seen[h.textContent]=1;caps.push({el:el,t:t});
  });
  if(caps.length<3)return;
  var words=(d.querySelector('main').innerText||'').split(/\s+/).length,min=Math.max(1,Math.round(words/200));
  var b=d.createElement('button');b.type='button';b.className='kap';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','kap-pop');
  b.innerHTML='<span class="kap-n"></span><span class="kap-t"><span></span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>';
  var pop=d.createElement('div');pop.className='kap-pop';pop.id='kap-pop';pop.hidden=true;
  var list='<p class="kap-h">'+caps.length+' Kapitel · ca. '+min+'&nbsp;Min. Lesezeit</p><ol>';
  caps.forEach(function(c,i){list+='<li><a href="#'+c.el.id+'"><span class="kap-i">'+(i+1)+'</span><span>'+c.t.replace(/&/g,'&amp;').replace(/</g,'&lt;')+(c.el.querySelector('.calc')?' <em>Rechner</em>':'')+'</span></a></li>'});
  pop.innerHTML=list+'</ol>';
  inn.appendChild(b);inn.appendChild(pop);hd.classList.add('kap-ready');
  var nEl=b.querySelector('.kap-n'),tEl=b.querySelector('.kap-t span'),as=[].slice.call(pop.querySelectorAll('a')),cur=-2,tick=0;
  function place(){var mob=innerWidth<=C.bp,ir=inn.getBoundingClientRect(),lr=logo.getBoundingClientRect(),sv=logo.querySelector('svg'),
      th=inn.querySelector(C.right),tr=th?th.getBoundingClientRect():{left:ir.right-120};
    var l=(mob&&sv?sv.getBoundingClientRect().right+10:lr.right+18)-ir.left;
    var r=Math.max(8,ir.right-tr.left+6);if(!mob)r=Math.max(r,ir.width-l-460);b.style.left=l+'px';b.style.right=r+'px';
    pop.style.left=mob?'':(l+'px');pop.style.right=mob?'':'auto';pop.style.width=mob?'':'440px';hd.classList.toggle('kap-mob',mob)}
  function set(i){if(i===cur)return;var was=cur;cur=i;hd.classList.toggle('kap-on',i>=0);if(i<0){close();return}
    nEl.textContent=(i+1)+'/'+caps.length;tEl.textContent=caps[i].t;
    if(!RM&&was>=0){tEl.classList.remove('kap-in','kap-up');void tEl.offsetWidth;tEl.classList.add(i>was?'kap-in':'kap-up')}
    as.forEach(function(a,k){a.classList.toggle('done',k<i);if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
  function upd(){tick=0;var y=innerHeight*.35,i=-1;for(var k=0;k<caps.length;k++){if(caps[k].el.getBoundingClientRect().top<=y)i=k;else break}
    if(i>=0&&caps[0].el.getBoundingClientRect().top>innerHeight*.35)i=-1;set(i)}
  function open(){pop.hidden=false;b.setAttribute('aria-expanded','true');var a=pop.querySelector('[aria-current]')||as[0];a.focus({preventScroll:true});
    var r=a.getBoundingClientRect(),pr=pop.getBoundingClientRect();if(r.bottom>pr.bottom||r.top<pr.top)pop.scrollTop=a.offsetTop-pop.clientHeight/3}
  function close(f){if(pop.hidden)return;pop.hidden=true;b.setAttribute('aria-expanded','false');if(f)b.focus()}
  b.addEventListener('click',function(){pop.hidden?open():close()});
  pop.addEventListener('click',function(e){if(e.target.closest('a'))close()});
  d.addEventListener('click',function(e){if(!pop.hidden&&!e.target.closest('.kap,.kap-pop'))close()});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!pop.hidden){close(true)}
    if(!pop.hidden&&(e.key==='ArrowDown'||e.key==='ArrowUp')){var k=as.indexOf(d.activeElement);if(k<0)return;e.preventDefault();as[Math.max(0,Math.min(as.length-1,k+(e.key==='ArrowDown'?1:-1)))].focus()}});
  addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(upd)},{passive:true});
  addEventListener('resize',function(){place();upd()});
  place();upd();
})();

/* Live-Ergebnis (Design-Agent 16.12.2026): Am Handy liegt das Ergebnis eines Rechners meist unterhalb des Bildschirms. Solange man
   in .calc Werte eingibt und die Ergebnis-Karte (.res > .hi) noch darunter liegt, steht ihr Wert in einer Leiste am unteren Rand und
   ändert sich mit. Antippen springt zum Ergebnis. Nur bis 900 px Breite (darüber steht das Ergebnis daneben), nicht im Einbett-Modus. */
(function(){
  var d=document,root=d.documentElement;if(root.classList.contains('emb')||!window.MutationObserver||d.querySelector('[id$="-mini"]'))return; /* Planer mit eigener Leiste */
  var P=[].map.call(d.querySelectorAll('main .calc'),function(c){var h=c.querySelector('.res>.hi');return h&&h.querySelector('b')&&{c:c,h:h,b:h.querySelector('b'),s:h.querySelector('span')}}).filter(Boolean);
  if(!P.length)return;
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches,cur=null,tick=0,last='',bar=d.createElement('button');
  bar.type='button';bar.className='lvb';bar.innerHTML='<span class="lvb-v"></span><span class="lvb-l"></span><span class="lvb-g">Ergebnis<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></span>';
  d.body.appendChild(bar);var V=bar.children[0],L=bar.children[1];
  function txt(e){return e?e.textContent.replace(/\s+/g,' ').trim():''}
  function fill(){if(!cur)return;var v=txt(cur.b);
    if(v!==last){V.textContent=v;if(last&&!RM&&V.animate){bar.classList.remove('puls');void bar.offsetWidth;bar.classList.add('puls')}last=v}
    L.textContent=txt(cur.s);bar.classList.toggle('neg',cur.h.classList.contains('neg'));bar.classList.toggle('lang',v.length>12)}
  function upd(){tick=0;var vh=innerHeight,f=null;
    if(innerWidth<=900)for(var i=0;i<P.length;i++){var p=P[i],h=p.h.getBoundingClientRect();
      if(!h.height||!txt(p.b)||/^[–-]$/.test(txt(p.b)))continue;
      if(p.c.getBoundingClientRect().top<vh*.55&&h.top>vh-70){f=p;break}}
    if(f&&f!==cur){cur=f;last='';fill()}else if(f)fill();
    bar.classList.toggle('on',!!f);root.classList.toggle('lvb-on',!!f)}
  function ask(){if(!tick)tick=requestAnimationFrame(upd)}
  bar.addEventListener('click',function(){if(!cur)return;var o=cur.c.querySelector('.out')||cur.h;
    if(d.activeElement&&d.activeElement.blur)d.activeElement.blur();
    var t=cur.h.getBoundingClientRect().bottom-innerHeight+90,a=o.getBoundingClientRect().top-80;
    scrollBy({top:Math.max(a,Math.min(t,cur.h.getBoundingClientRect().top-80)),behavior:RM?'auto':'smooth'});
    cur.h.tabIndex=-1;cur.h.focus({preventScroll:true})});
  var mo=new MutationObserver(ask);P.forEach(function(p){mo.observe(p.h.parentNode,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['class','hidden']})});
  /* Bildschirmtastatur: Leiste bleibt darüber sichtbar */
  var vv=window.visualViewport;function kb(){var k=Math.max(0,innerHeight-vv.height-vv.offsetTop);bar.style.setProperty('--kb',(vv.scale>1.05||k<80?0:k)+'px')}
  if(vv){vv.addEventListener('resize',kb);vv.addEventListener('scroll',kb)}
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);upd();
})();

/* Schutzbereiche-Schema (Design-Agent 23.12.2026): figure[data-zonen] hebt einen Bereich hervor, wenn man seinen Knopf, den Bereich
   in der Zeichnung oder die passende Karte (.card.opt[data-z] im selben Abschnitt) antippt; nochmal antippen hebt es auf.
   Beim ersten Erscheinen bauen sich die Bereiche nacheinander auf (nicht bei 'Bewegung reduzieren'). */
(function(){
  document.querySelectorAll('figure[data-zonen]').forEach(function(f){
    var sec=f.closest('section')||document,B=f.querySelectorAll('.zon-k button'),C=sec.querySelectorAll('.card.opt[data-z]'),Z=f.querySelectorAll('.z'),cur='';
    function set(z){cur=(z===cur)?'':z;f.classList.toggle('sel',!!cur);
      Z.forEach(function(g){g.classList.toggle('on',g.getAttribute('data-z')===cur)});
      B.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-z')===cur))});
      C.forEach(function(c){c.classList.toggle('zon-on',c.getAttribute('data-z')===cur)})}
    B.forEach(function(b){b.addEventListener('click',function(){set(b.getAttribute('data-z'))})});
    Z.forEach(function(g){g.style.cursor='pointer';g.addEventListener('click',function(){set(g.getAttribute('data-z'))})});
    C.forEach(function(c){c.addEventListener('click',function(e){if(e.target.closest('a'))return;set(c.getAttribute('data-z'))})});
    if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var r=f.getBoundingClientRect();if(r.top<innerHeight)return;
    f.classList.add('auf');var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();requestAnimationFrame(function(){f.classList.add('los')});
      setTimeout(function(){f.classList.remove('auf','los')},1600)}},{threshold:.35});io.observe(f)})
})();

/* Tabellen-Karten überall (Design-Agent 30.12.2026): Jede Tabelle .tbl mit <thead>, die noch nicht von Hand als .cards gebaut ist,
   wird am Handy (bis 700 px) zur Karten-Liste: erste Spalte = Titel, weitere Spalten mit Etikett aus der Spaltenüberschrift (data-l).
   Vorher liefen 3- und 4-spaltige Tabellen auf 24 Seiten rechts aus dem Bild und mussten seitlich gewischt werden. Am Rechner bleibt die Tabelle. */
(function(){
  var d=document,T=[].slice.call(d.querySelectorAll('.tbl:not(.cards)')).filter(function(t){return t.querySelector('thead th')&&t.querySelector('tbody tr')});
  if(!T.length)return;
  T.forEach(function(t){var hs=[].map.call(t.querySelectorAll('thead th'),function(h){return h.textContent.replace(/\s+/g,' ').trim()});
    t.querySelectorAll('tbody tr').forEach(function(r){[].forEach.call(r.children,function(c,i){if(i>0&&hs[i]&&!c.hasAttribute('data-l'))c.setAttribute('data-l',hs[i])})});
    t.classList.add('tc-auto')});
  var mq=matchMedia('(max-width:700px)');
  function set(){T.forEach(function(t){t.classList.toggle('cards',mq.matches)})}
  set();if(mq.addEventListener)mq.addEventListener('change',set);else if(mq.addListener)mq.addListener(set);
})();
