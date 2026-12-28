(function(){
  // 30초 간편 견적: 확정 요금표(평당 12,000원 · 12평 이하 150,000원 정액)만 사용
  var form=document.getElementById('qForm');
  if(!form)return;
  var PHONE='010-8209-6615',RATE=12000,FLAT=150000,FLAT_MAX=12;
  var $=function(id){return document.getElementById(id)};
  var amt=$('qAmt'),calc=$('qCalc'),sum=$('qSum'),warn=$('qWarn'),sms=$('qSms'),copyBtn=$('qCopy'),
      etc=$('qEtc'),pyIn=$('qPyInput'),dateIn=$('qDate'),tbd=$('qTbd'),note=$('qNote');
  var DAY=['일','월','화','수','목','금','토'];
  var won=function(n){return '₩'+n.toLocaleString('ko-KR')};
  var val=function(name){var c=form.querySelector('input[name="'+name+'"]:checked');return c?c.value:''};

  // 지난 날짜 선택 방지
  var t=new Date();
  dateIn.min=t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2);

  function state(){
    var svc=val('svc'),py=val('py'),pyeong=0;
    if(py==='etc'){pyeong=parseInt(pyIn.value,10)||0}
    else if(py){pyeong=parseInt(py,10)}
    var dateTxt='';
    if(tbd.checked){dateTxt='미정'}
    else if(dateIn.value){
      var p=dateIn.value.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);
      dateTxt=(+p[1])+'월 '+(+p[2])+'일('+DAY[d.getDay()]+')';
    }
    var s={note:(note.value||'').replace(/\s+$/,'').slice(0,300),svc:svc,pyeong:pyeong,py:py,area:val('area'),date:dateTxt,amount:null,mode:'empty',calc:''};
    if(svc==='사무실·상가'){s.mode='visit'}
    else if(svc&&pyeong>0){
      s.mode='price';
      if(pyeong<=FLAT_MAX){s.amount=FLAT;s.calc=(py==='12'?'원룸':pyeong+'평')+' · 12평 이하 정액'}
      else{s.amount=pyeong*RATE;s.calc=pyeong+'평 × '+won(RATE)}
    }
    return s;
  }
  function pyLabel(s){
    if(!s.pyeong)return '';
    return s.py==='12'?'원룸(12평 이하)':s.pyeong+'평';
  }
  function message(s){
    var amtLine='';
    if(s.mode==='price')amtLine=won(s.amount)+' ('+s.calc+', 기본 금액 · 상담 후 확정)';
    else if(s.mode==='visit')amtLine='방문 견적';
    return ['[정도클린 예약문의]',
      amtLine?'※ 홈페이지 간편 견적: '+amtLine:'',
      '1. 지역: '+(s.area||''),
      '2. 평수: '+pyLabel(s),
      '3. 청소 형태: '+(s.svc||'(입주/이사/사이/가정/사무실·상가)'),
      '4. 희망 날짜: '+(s.date||'(여러 날짜 가능)'),
      '5. 희망 시간: (오전/오후/이사 시간 등)',
      s.note?'6. 특이사항·요청사항: '+s.note:'6. 추가 요청: (외부 유리창·심한 곰팡이·스티커·실리콘 제거·새집증후군 시공)',
      '7. 문의사항: '].filter(function(x){return x!==''}).join('\n');
  }
  var ua=navigator.userAgent||'';
  var isIOS=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);

  function render(){
    etc.hidden=val('py')!=='etc';
    var s=state();
    amt.classList.toggle('is-empty',s.mode==='empty');
    if(s.mode==='price'){amt.textContent=won(s.amount);calc.textContent=s.calc}
    else if(s.mode==='visit'){amt.textContent='방문 견적';calc.textContent='평수 · 방문 주기에 따라 안내드립니다'}
    else{amt.textContent='종류와 평수를 선택해 주세요';calc.textContent='평당 '+won(RATE)+' · 원룸(12평 이하) '+won(FLAT)+' 정액'}
    sum.innerHTML='';
    [s.svc,pyLabel(s),s.area,s.date&&'희망일 '+s.date,s.note&&'요청사항 입력'].forEach(function(x){
      if(!x)return;var li=document.createElement('li');li.textContent=x;sum.appendChild(li);
    });
    warn.hidden=s.area!=='그 외 지역';
    sms.setAttribute('href','sms:'+PHONE+(isIOS?'&':'?')+'body='+encodeURIComponent(message(s)));
  }
  function track(name,s){
    if(typeof window.gtag!=='function')return;
    window.gtag('event',name,{service:s.svc||'none',area:s.area||'none',has_amount:s.mode==='price'?'y':'n'});
  }
  form.addEventListener('change',function(e){
    if(e.target===tbd&&tbd.checked)dateIn.value='';
    if(e.target===dateIn&&dateIn.value)tbd.checked=false;
    render();
  });
  pyIn.addEventListener('input',render);
  note.addEventListener('input',render);
  sms.addEventListener('click',function(){track('quote_send',state())});
  copyBtn.addEventListener('click',function(){
    var s=state(),txt=message(s);
    var done=function(ok){
      var toast=document.getElementById('toast');
      if(toast){toast.textContent=ok?'견적 내용이 복사되었습니다 · 톡톡이나 문자에 붙여 넣어 주세요':'복사하지 못했습니다 · 전화 '+PHONE+' (07:00~23:00)';
        toast.classList.add('show');setTimeout(function(){toast.classList.remove('show')},3200)}
      if(ok)track('quote_copy',s);
    };
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){done(true)},function(){done(false)})}
    else{var x=document.createElement('textarea');x.value=txt;document.body.appendChild(x);x.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}document.body.removeChild(x);done(ok)}
  });
  document.querySelectorAll('a[href="#quote"]').forEach(function(a){a.addEventListener('click',function(){if(typeof window.gtag==='function')window.gtag('event','click_quote_jump',{link_position:a.closest('.hero')?'hero':'page'})})});
  render();
})();
