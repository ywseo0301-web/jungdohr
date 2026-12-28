(function(){
  var PHONE='010-8209-6615';
  // 문의 버튼 클릭 기록(GA4): 전화·문자·톡톡, 위치별 구분
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||typeof window.gtag!=='function')return;
    var h=a.getAttribute('href')||'',name=null;
    if(h.indexOf('tel:')===0)name='click_call';
    else if(h.indexOf('sms:')===0)name='click_sms';
    else if(h.indexOf('talk.naver.com')>-1)name='click_talk';
    else if(h.indexOf('call.html')>-1)name='click_call_page';
    if(!name)return;
    var pos=a.closest('.lb-act')?'case_zoom':a.closest('.quote')?'quote':a.closest('.mbar')?'bottom_bar':a.closest('.hd')?'header':a.closest('.hero')?'hero':a.closest('.cta')?'bottom_cta':a.closest('.ct-call')?'contact_card':a.closest('footer')?'footer':'page';
    window.gtag('event',name,{link_position:pos});
  },true);
  // before-after slider (main page)
  var r=document.getElementById('baRange');
  if(r){
    var a=document.getElementById('baAfter'),b=document.getElementById('baBar'),k=document.getElementById('baKnob');
    var set=function(v){a.style.clipPath='inset(0 0 0 '+v+'%)';b.style.left=v+'%';k.style.left=v+'%';};
    r.addEventListener('input',function(){set(r.value)});set(r.value);
  }
  // mobile menu
  var btn=document.getElementById('menuBtn'),m=document.getElementById('mnav');
  if(btn&&m){btn.addEventListener('click',function(){var o=m.classList.toggle('open');btn.setAttribute('aria-expanded',o)});}
  // header border on scroll
  var hd=document.getElementById('hd');
  if(hd){window.addEventListener('scroll',function(){hd.classList.toggle('scrolled',window.scrollY>8)},{passive:true});}
  // sms: prefill inquiry form (iOS uses '&', others use '?')
  var SMS_BODY=['[정도클린 예약문의]','1. 지역: ','2. 평수: ','3. 청소 형태: (입주/이사/사이/가정/사무실·상가)','4. 희망 날짜: (여러 날짜 가능)','5. 희망 시간: (오전/오후/이사 시간 등)','6. 추가 요청: (외부 유리창·심한 곰팡이·스티커·실리콘 제거·새집증후군 시공)','7. 문의사항: '].join('\n');
  var ua=navigator.userAgent||'';
  var isIOS=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var smsHref='sms:'+PHONE+(isIOS?'&':'?')+'body='+encodeURIComponent(SMS_BODY);
  document.querySelectorAll('a.sms').forEach(function(el){el.setAttribute('href',smsHref);});
  // PC: phone/sms links copy the number
  var toast=document.getElementById('toast'),tm;
  function show(msg){if(!toast)return;toast.textContent=msg;toast.classList.add('show');clearTimeout(tm);tm=setTimeout(function(){toast.classList.remove('show')},2600);}
  function copy(t){
    if(navigator.clipboard&&navigator.clipboard.writeText){return navigator.clipboard.writeText(t);}
    return new Promise(function(res,rej){var x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');res();}catch(e){rej(e);}document.body.removeChild(x);});
  }
  var desktop=window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if(desktop){
    document.querySelectorAll('a.tel,a.sms').forEach(function(el){
      el.addEventListener('click',function(e){
        e.preventDefault();
        copy(PHONE).then(function(){show('전화번호 '+PHONE+' 가 복사되었습니다 · 상담 07:00~23:00');})
          .catch(function(){show('정도클린 상담 전화 '+PHONE+' (07:00~23:00)');});
      });
    });
  }
  // portfolio filter
  var tabs=document.querySelectorAll('.f-tab');
  if(tabs.length){
    var cards=document.querySelectorAll('[data-cat]');
    // 탭 건수는 카드 수로 자동 계산(HTML의 정적 숫자는 JS가 꺼졌을 때용)
    tabs.forEach(function(t){
      var f=t.getAttribute('data-filter');
      var n=f==='all'?cards.length:document.querySelectorAll('[data-cat="'+f+'"]').length;
      t.textContent=t.textContent.replace(/\s*\d+\s*$/,'')+' '+n;
    });
    tabs.forEach(function(t){t.addEventListener('click',function(){
      tabs.forEach(function(x){x.setAttribute('aria-pressed',x===t?'true':'false')});
      var f=t.getAttribute('data-filter');
      cards.forEach(function(c){c.hidden=!(f==='all'||c.getAttribute('data-cat')===f);});
    });});
  }
  // 맨 위로 버튼
  var tt=document.getElementById('toTop');
  if(tt){var tf=function(){tt.classList.toggle('show',window.scrollY>700)};window.addEventListener('scroll',tf,{passive:true});tt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});tf();}
  // lightbox
  var lb=document.getElementById('lightbox');
  if(lb){
    var li=document.getElementById('lbImg'),lc=document.getElementById('lbCap');
    var lm=document.getElementById('lbMain'),lcp=document.getElementById('lbCopy'),cur='';
    var isDesk=window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    lb.classList.toggle('desk',isDesk);
    lm.textContent=isDesk?'이 청소 문의 문구 복사':'이 청소 문자로 문의하기';
    var caseMsg=function(name){return ['[정도클린 예약문의]','문의 사례: '+name,'1. 지역: ','2. 평수: ','3. 희망 날짜: ','4. 추가 요청: '].join('\n');};
    var caseCopy=function(){var t=caseMsg(cur);var ok=function(m){var to=document.getElementById('toast');if(to){to.textContent=m;to.classList.add('show');setTimeout(function(){to.classList.remove('show')},3000)}};
      var done=function(){ok('문의 문구가 복사되었습니다 · 문자나 톡톡에 붙여 넣어 주세요');if(typeof window.gtag==='function')window.gtag('event','case_copy',{link_position:'case_zoom'})};
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){ok('복사하지 못했습니다 · 전화 '+PHONE)})}
      else{var x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');done()}catch(e){ok('복사하지 못했습니다 · 전화 '+PHONE)}document.body.removeChild(x)}};
    lcp.addEventListener('click',caseCopy);
    lm.addEventListener('click',function(e){if(isDesk){e.preventDefault();caseCopy()}});
    document.querySelectorAll('[data-zoom]').forEach(function(z){
      z.addEventListener('click',function(){var im=z.querySelector('img');var h=z.closest('.pf').querySelector('h3'),tg=z.closest('.pf').querySelector('.tagpill');cur=h.textContent+(tg?' ('+tg.textContent+')':'');lm.setAttribute('href',isDesk?'#':'sms:'+PHONE+(isIOS?'&':'?')+'body='+encodeURIComponent(caseMsg(cur)));li.src=im.src;li.alt=im.alt;lc.textContent=z.getAttribute('data-zoom');lb.classList.add('open');document.body.style.overflow='hidden';});
    });
    var close=function(){lb.classList.remove('open');li.removeAttribute('src');document.body.style.overflow='';};
    document.getElementById('lbClose').addEventListener('click',close);
    lb.addEventListener('click',function(e){if(e.target===lb)close();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&lb.classList.contains('open'))close();});
  }
})();
