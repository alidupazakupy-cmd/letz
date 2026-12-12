(function(){
function $$(s){return [].slice.call(document.querySelectorAll(s))}
function mins(t){var m=/^(\d{1,2})[:.](\d{2})/.exec((t||'').trim());return m?(+m[1])*60+(+m[2]):null}
function tick(){var lis=$$('.sched li');if(!lis.length)return;var d=new Date(),m=d.getHours()*60+d.getMinutes(),idx=-1,best=-1,mx=-1,mi=-1;
 lis.forEach(function(li,i){var x=mins(li.querySelector('time').textContent);if(x==null)return;if(x<=m&&x>=best){best=x;idx=i}if(x>mx){mx=x;mi=i}});
 if(idx<0)idx=mi;lis.forEach(function(li,i){li.classList.toggle('now',i===idx)});
 var n=document.getElementById('nowTitle');if(n&&idx>=0)n.textContent=lis[idx].querySelector('strong').textContent}
tick();setInterval(tick,30000);
var p=document.getElementById('play');if(p)p.onclick=function(){document.getElementById('nowSmall').textContent='Tu podepnij prawdziwy odtwarzacz (np. HLS lub YouTube)'};
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
 $$('.sec h2,.strip h2,.sched,.news article,.show,.contact div,footer .cols>div').forEach(function(e){e.style.setProperty('--d',Math.min([].indexOf.call(e.parentNode.children,e),6)*80+'ms');e.classList.add('rv');io.observe(e)})}
})();