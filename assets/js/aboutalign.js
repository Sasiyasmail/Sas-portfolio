(function(){function fit(){var it=document.querySelector('.about__intro'),fa=document.querySelector('.about__facts');if(!it||!fa)return;var dts=fa.querySelectorAll('dt');var hi=it.querySelector('.about__hi'),tg=it.querySelector('.about__tags');
if(innerWidth<1100){it.style.paddingTop=it.style.paddingBottom='';return}
var R=fa.getBoundingClientRect(),c0=dts[0].getBoundingClientRect(),c2=dts[dts.length-1].getBoundingClientRect();
var top=(c0.top+c0.height/2)-R.top-hi.offsetHeight/2,bot=R.bottom-(c2.top+c2.height/2)-tg.offsetHeight/2;
it.style.paddingTop=Math.max(16,top)+'px';it.style.paddingBottom=Math.max(16,bot)+'px'}
function run(){for(var i=0;i<4;i++)fit()}addEventListener("resize",run);addEventListener("load",run);if(document.fonts)document.fonts.ready.then(run);run();setTimeout(run,300)})();
