(function(){
function $$(s){return [].slice.call(document.querySelectorAll(s))}
function mk(tag,txt,st){var e=document.createElement(tag);e.textContent=txt||'';if(st)e.style.display=st;return e}
function mins(t){var m=/^(\d{1,2})[:.](\d{2})/.exec((t||'').trim());return m?(+m[1])*60+(+m[2]):null}
function tick(){var lis=$$('.sched li');if(!lis.length)return;var d=new Date(),m=d.getHours()*60+d.getMinutes(),idx=-1,best=-1,mx=-1,mi=-1;
 lis.forEach(function(li,i){var x=mins(li.querySelector('time').textContent);if(x==null)return;if(x<=m&&x>=best){best=x;idx=i}if(x>mx){mx=x;mi=i}});
 if(idx<0)idx=mi;lis.forEach(function(li,i){li.classList.toggle('now',i===idx)});
 var n=document.getElementById('nowTitle');if(n&&idx>=0)n.textContent=lis[idx].querySelector('strong').textContent}
function texts(C){if(!C.texts)return;$$('[data-k]').forEach(function(e){var v=C.texts[e.dataset.k];if(v==null)return;e.textContent=v;if(e.tagName==='A'&&/@/.test(v))e.href='mailto:'+v})}
function lists(C){
 var n=document.querySelector('.news');if(n&&C.news){n.textContent='';C.news.forEach(function(x){var a=document.createElement('article');a.append(mk('time',x.t),mk('h3',x.h),mk('p',x.p));n.append(a)})}
 var s=document.getElementById('sched');if(s&&C.sched){s.textContent='';C.sched.forEach(function(x){var li=document.createElement('li'),d=document.createElement('div');d.append(mk('strong',x.h,'block'),mk('small',x.p));li.append(mk('time',x.t),d);s.append(li)})}
 var h=document.querySelector('.shows');if(h&&C.shows){h.textContent='';C.shows.forEach(function(x){var c=document.createElement('div'),t=document.createElement('div');c.className='show';t.className='th';t.append(mk('span',x.h));c.append(t,mk('p',x.p));h.append(c)})}}
function imgs(C){if(!C.imgv)return;$$('img[src^="/assets/"]').forEach(function(i){i.src=i.getAttribute('src').split('?')[0]+'?v='+C.imgv})}
function init(){tick();setInterval(tick,30000);
 var p=document.getElementById('play');if(p)p.onclick=function(){document.getElementById('nowSmall').textContent='Tu podepnij prawdziwy odtwarzacz (np. HLS lub YouTube)'};
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  $$('.sec h2,.strip h2,.sched,.news article,.show,.contact div,footer .cols>div').forEach(function(e){e.style.setProperty('--d',Math.min([].indexOf.call(e.parentNode.children,e),6)*80+'ms');e.classList.add('rv');io.observe(e)})}}
fetch('/content.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null}).then(function(C){if(C){try{texts(C);lists(C);imgs(C)}catch(e){}}init()});
})();