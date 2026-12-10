// Turn the form into a pre-filled email to the studio. Nothing is sent or booked automatically.
(function(){
  var f=document.getElementById('book'),err=document.getElementById('ferr');
  var quote=null;try{quote=JSON.parse(sessionStorage.getItem('awningQuote'))}catch(e){}
  if(quote&&quote.estimate){var qn=document.getElementById('qnote');qn.hidden=false;qn.querySelector('b').textContent='$'+quote.estimate.toLocaleString('en-US')}
  var today=new Date();today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
  f.querySelectorAll('input[type=date]').forEach(function(d){d.min=today.toISOString().slice(0,10)});
  var nice=function(v){if(!v)return'';var p=v.split('-');return new Date(+p[0],p[1]-1,+p[2]).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})};
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var v=function(n){return (f.elements[n].value||'').trim()};
    var miss=[];
    if(!v('name'))miss.push('your name');if(!v('business'))miss.push('business name');
    if(!v('phone'))miss.push('phone');if(!v('d1'))miss.push('at least one date');
    if(miss.length){err.textContent='Please add '+miss.join(', ')+'.';return}
    err.textContent='';
    var times=[1,2,3].filter(function(i){return v('d'+i)}).map(function(i){return '  '+i+'. '+nice(v('d'+i))+', '+v('t'+i)});
    var lines=['Hi Awning Studio,','',"I'm interested in a website and would like to meet to go over a quote and payment options.",'',
      'Name: '+v('name'),'Business: '+v('business'),'Phone: '+v('phone')];
    if(v('email'))lines.push('Email: '+v('email'));
    if(v('where'))lines.push('Where to find us: '+v('where'));
    lines.push('Meeting: '+f.elements.meet.value,'Best way to confirm: '+f.elements.confirm.value,'','Times that work:');
    lines=lines.concat(times);
    if(quote){lines.push('','Estimated quote from the survey: $'+quote.estimate.toLocaleString('en-US'),'My answers:');quote.answers.forEach(function(x){lines.push('  - '+x)})}
    if(v('notes'))lines.push('','Notes: '+v('notes'));
    lines.push('','Thanks!');
    location.href='mailto:hello@awningstudio.online?subject='+encodeURIComponent("I'm interested: "+v('business'))+'&body='+encodeURIComponent(lines.join('\n'));
  });
})();
