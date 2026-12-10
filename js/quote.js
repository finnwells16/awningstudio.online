// Quote survey. Prices live in QUOTE below: edit them there.
// Estimate = base price + the price of every answer, rounded to the nearest $25,
// kept between MIN and MAX. The final price is confirmed with the customer on a call.
var QUOTE={base:100,min:100,max:2500,questions:[{"key": "pages", "title": "How many pages do you need?", "many": false, "options": [{"label": "1 page", "price": 0}, {"label": "2–4 pages", "price": 200}, {"label": "5–8 pages", "price": 500}, {"label": "9 or more", "price": 900}]}, {"key": "design", "title": "How custom should the design be?", "many": false, "options": [{"label": "One of your styles, as is", "price": 0}, {"label": "A style, customized to my brand", "price": 150}, {"label": "Fully custom design", "price": 400}]}, {"key": "traffic", "title": "How many visitors do you expect each month?", "many": false, "options": [{"label": "Under 500", "price": 0}, {"label": "500–2,000", "price": 50}, {"label": "2,000–10,000", "price": 150}, {"label": "10,000 or more", "price": 300}]}, {"key": "booking", "title": "How do customers book or order?", "many": false, "options": [{"label": "They call or walk in", "price": 0}, {"label": "I use Booksy, Toast, Square or similar", "price": 0}, {"label": "I need a booking request form", "price": 150}]}, {"key": "menu", "title": "Do you need a menu, price list or services list?", "many": false, "options": [{"label": "No", "price": 0}, {"label": "A short list", "price": 50}, {"label": "A full menu or price list", "price": 100}, {"label": "Yes, and I change it often", "price": 150}]}, {"key": "gallery", "title": "Do you want a photo gallery?", "many": false, "options": [{"label": "No gallery", "price": 0}, {"label": "Small, up to 12 photos", "price": 50}, {"label": "Large gallery", "price": 150}]}, {"key": "writing", "title": "Who writes the words on the site?", "many": false, "options": [{"label": "I'll send my own text", "price": 0}, {"label": "You write it from my info and reviews", "price": 100}]}, {"key": "logo", "title": "Do you have a logo?", "many": false, "options": [{"label": "Yes", "price": 0}, {"label": "No, a simple name-style logo is fine", "price": 0}, {"label": "I'd like you to design one", "price": 150}]}, {"key": "extras", "title": "Which extras would you like?", "many": true, "options": [{"label": "Contact form", "price": 50}, {"label": "Google reviews section", "price": 50}, {"label": "Blog or news", "price": 150}, {"label": "A second language", "price": 200}, {"label": "Online store", "price": 400}]}, {"key": "timeline", "title": "When do you need it?", "many": false, "options": [{"label": "I'm flexible, 2–3 weeks is fine", "price": 0}, {"label": "Within about a week", "price": 150}, {"label": "Rush, in 2–3 days", "price": 300}]}]};
(function(){
  var f=document.getElementById('quiz'),qs=QUOTE.questions;
  var $=function(id){return document.getElementById(id)};
  var money=function(n){return '$'+n.toLocaleString('en-US')};
  function picked(q){
    return [].slice.call(f.querySelectorAll('input[name="'+q.key+'"]:checked')).map(function(i){return q.options[+i.value]});
  }
  function answered(q){
    return picked(q).length>0||(q.many&&f.querySelector('input[name="'+q.key+'-none"]:checked'));
  }
  function count(){return qs.filter(answered).length}
  function calc(){
    var total=QUOTE.base,lines=[{label:'Website setup and launch',price:QUOTE.base}];
    qs.forEach(function(q){picked(q).forEach(function(o){total+=o.price;if(o.price)lines.push({label:o.label,price:o.price})})});
    var est=Math.min(QUOTE.max,Math.max(QUOTE.min,Math.round(total/25)*25));
    return {est:est,raw:total,lines:lines};
  }
  function progress(){
    var n=count();$('qcount').textContent=n;$('qfill').style.width=(n*10)+'%';
    if(!$('qresult').hidden&&n<qs.length){$('qresult').hidden=true;$('qpending').hidden=false;$('qk').textContent='Your quote'}
    else if(!$('qresult').hidden)show();
  }
  function show(){
    var r=calc();
    $('qprice').innerHTML='<sup>$</sup>'+r.est.toLocaleString('en-US');
    var ul=$('qlines');ul.innerHTML='';
    r.lines.forEach(function(l){var li=document.createElement('li');li.innerHTML='<span></span><b></b>';li.firstChild.textContent=l.label;li.lastChild.textContent=money(l.price);ul.appendChild(li)});
    if(r.raw>QUOTE.max){var li=document.createElement('li');li.className='cap';li.innerHTML='<span>Capped at our top price</span><b>'+money(QUOTE.max)+'</b>';ul.appendChild(li)}
    var answers=qs.map(function(q){var p=picked(q);return q.title+' '+(p.length?p.map(function(o){return o.label}).join(', '):'None')});
    try{sessionStorage.setItem('awningQuote',JSON.stringify({estimate:r.est,answers:answers}))}catch(e){}
    $('qk').textContent='Your estimated quote';$('qpending').hidden=true;$('qresult').hidden=false;
  }
  f.addEventListener('change',function(e){
    var t=e.target;
    if(t.name==='extras-none'&&t.checked)f.querySelectorAll('input[name="extras"]').forEach(function(i){i.checked=false});
    if(t.name==='extras'&&t.checked)f.querySelector('input[name="extras-none"]').checked=false;
    t.closest('.qq').classList.remove('miss');
    progress();
  });
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var miss=qs.filter(function(q){return !answered(q)});
    f.querySelectorAll('.qq').forEach(function(el){el.classList.toggle('miss',miss.some(function(q){return q.key===el.dataset.q}))});
    if(miss.length){$('qerr').textContent=miss.length===1?'One question still needs an answer.':miss.length+' questions still need an answer.';f.querySelector('.qq.miss').scrollIntoView({behavior:'smooth',block:'center'});return}
    $('qerr').textContent='';show();
    if(window.innerWidth<=1060)document.querySelector('.qcard').scrollIntoView({behavior:'smooth',block:'start'});
  });
})();
