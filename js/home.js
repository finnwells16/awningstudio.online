// Scale the sample-design mockups to fit their frames.
(function(){
  var fit=function(s){s.style.setProperty('--k',s.clientWidth/+s.dataset.w)};
  var screens=document.querySelectorAll('.screen[data-w]');
  if('ResizeObserver' in window){
    var ro=new ResizeObserver(function(es){es.forEach(function(e){fit(e.target)})});
    screens.forEach(function(s){fit(s);ro.observe(s)});
  }else{screens.forEach(fit);window.addEventListener('resize',function(){screens.forEach(fit)})}
})();
