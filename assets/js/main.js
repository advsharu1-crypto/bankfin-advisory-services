/* Bankfin Advisory — shared site script (all pages).
   Every feature checks that its elements exist, so no page throws errors. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var WA_NUMBER='919047434134';

/* ---------- WhatsApp helpers ---------- */
function waUrl(msg){return 'https://wa.me/'+WA_NUMBER+'?text='+encodeURIComponent(msg)}
function openWhatsApp(msg){
  var url=waUrl(msg);
  var w=window.open(url,'_blank');
  if(w){try{w.opener=null}catch(e){}}else{window.location.href=url}
  return url;
}
function fieldLabel(form,el){
  if(el.dataset.label)return el.dataset.label;
  var l=el.id?form.querySelector('label[for="'+el.id+'"]'):null;
  var t=l?l.textContent:(el.name||'Detail');
  t=t.replace(/\(optional\)/i,'').replace(/\*/g,'').trim();
  return t.charAt(0).toUpperCase()+t.slice(1).toLowerCase();
}
function buildMessage(title,form){
  var lines=['Hello Bankfin Advisory,',title,''];
  $$('input,select,textarea',form).forEach(function(el){
    if(!el.name||el.type==='checkbox'||el.type==='submit'||el.type==='hidden'||el.type==='file')return;
    var v=String(el.value||'').trim();
    if(v)lines.push(fieldLabel(form,el)+': '+v);
  });
  var page=document.title.split('|')[0].trim();
  lines.push('Page: '+page);
  lines.push('','I understand this is an enquiry only. Eligibility, approval, interest rate and final terms are decided by the lender.');
  return lines.join('\n');
}
function checkPhone(form){
  var phone=form.querySelector('input[type="tel"]');
  if(!phone)return true;
  var v=phone.value.replace(/\D/g,'').replace(/^91(?=\d{10}$)/,'');
  if(!/^[6-9]\d{9}$/.test(v)){
    phone.setCustomValidity('Enter a valid 10-digit Indian mobile number.');
    phone.reportValidity();
    phone.addEventListener('input',function(){phone.setCustomValidity('')},{once:true});
    return false;
  }
  phone.value=v;return true;
}

/* ---------- Year ---------- */
$$('[data-year]').forEach(function(el){el.textContent=new Date().getFullYear()});

/* ---------- Header menu ---------- */
var menuBtn=$('#menuToggle'),nav=$('#navlinks');
if(menuBtn&&nav){
  menuBtn.addEventListener('click',function(){
    var open=nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded',String(open));
    menuBtn.textContent=open?'×':'☰';
  });
  $$('a',nav).forEach(function(a){a.addEventListener('click',function(){
    nav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');menuBtn.textContent='☰';
  })});
}
var navWrap=$('.nav-wrap');
function onScroll(){
  if(navWrap)navWrap.classList.toggle('scrolled',window.scrollY>12);
  var bar=$('#progressTrack');
  if(bar){var max=document.documentElement.scrollHeight-window.innerHeight;bar.style.width=(max>0?(window.scrollY/max)*100:0)+'%'}
}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();

/* ---------- Mobile drawer (Loans / More) ---------- */
var drawer=$('#loanMenuBackdrop');
function openDrawer(mode){
  if(!drawer)return;
  drawer.classList.toggle('loans-only',mode==='loans');
  drawer.classList.add('open');
  document.body.classList.add('menu-open');
  var more=$('#openLoanMenu'),loans=$('#openLoansNav');
  if(more)more.setAttribute('aria-expanded',String(mode!=='loans'));
  if(loans)loans.setAttribute('aria-expanded',String(mode==='loans'));
  var links=$('#loanMenuLinks'),tog=$('#toggleLoanLinks');
  if(links)links.style.display=mode==='loans'?'grid':'none';
  if(tog){tog.textContent=mode==='loans'?'−':'+';tog.setAttribute('aria-expanded',String(mode==='loans'))}
  var close=$('#closeLoanMenu');if(close)setTimeout(function(){close.focus()},50);
}
function closeDrawer(){
  if(!drawer)return;
  drawer.classList.remove('open','loans-only');
  document.body.classList.remove('menu-open');
  ['#openLoanMenu','#openLoansNav'].forEach(function(s){var b=$(s);if(b)b.setAttribute('aria-expanded','false')});
}
if(drawer){
  var om=$('#openLoanMenu');if(om)om.addEventListener('click',function(){openDrawer('more')});
  var ol=$('#openLoansNav');if(ol)ol.addEventListener('click',function(){openDrawer('loans')});
  var cl=$('#closeLoanMenu');if(cl)cl.addEventListener('click',closeDrawer);
  drawer.addEventListener('click',function(e){if(e.target===drawer)closeDrawer()});
  var tg=$('#toggleLoanLinks');
  if(tg)tg.addEventListener('click',function(){
    var links=$('#loanMenuLinks');if(!links)return;
    var open=links.style.display!=='none';
    links.style.display=open?'none':'grid';tg.textContent=open?'+':'−';tg.setAttribute('aria-expanded',String(!open));
  });
  $$('a',drawer).forEach(function(a){a.addEventListener('click',closeDrawer)});
}

/* ---------- Callback modal ---------- */
var backdrop=$('#modalBackdrop'),modalForm=$('#modalForm'),success=$('#successState'),modalTitle=$('#modalTitle');
var lastFocus=null;
function openModal(type,loan){
  if(!backdrop)return;
  closeDrawer();
  lastFocus=document.activeElement;
  backdrop.classList.add('show');document.body.style.overflow='hidden';
  if(modalForm)modalForm.style.display='grid';
  if(success)success.style.display='none';
  if(modalTitle)modalTitle.textContent=type==='booking'?'Book a consultation':'Request a callback';
  var sel=$('#modalLoan');
  if(sel&&loan){$$('option',sel).forEach(function(o){if(o.value===loan||o.textContent===loan)sel.value=o.value})}
  setTimeout(function(){var f=$('#fullName');if(f)f.focus()},80);
}
function closeModal(){
  if(!backdrop||!backdrop.classList.contains('show'))return;
  backdrop.classList.remove('show');document.body.style.overflow='';
  if(lastFocus&&lastFocus.focus)lastFocus.focus();
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-open-modal]');if(!b)return;e.preventDefault();openModal(b.dataset.openModal,b.dataset.loan)});
if(backdrop){
  var cm=$('#closeModal');if(cm)cm.addEventListener('click',closeModal);
  var db=$('#doneBtn');if(db)db.addEventListener('click',closeModal);
  backdrop.addEventListener('click',function(e){if(e.target===backdrop)closeModal()});
}
if(modalForm){
  modalForm.addEventListener('submit',function(e){
    e.preventDefault();
    if(!modalForm.reportValidity()||!checkPhone(modalForm))return;
    openWhatsApp(buildMessage((modalTitle?modalTitle.textContent:'Callback request')+' — loan enquiry',modalForm));
    modalForm.style.display='none';
    if(success){success.style.display='block'}
  });
}

/* ---------- Quick enquiry popup (once per session, after 30s and some scrolling) ---------- */
var qe=$('#quickEnquiryBackdrop');
function closeQE(){if(qe){qe.hidden=true;document.body.style.overflow=''}}
if(qe){
  var qc=$('#closeQuickEnquiry');if(qc)qc.addEventListener('click',closeQE);
  qe.addEventListener('click',function(e){if(e.target===qe)closeQE()});
  var shown=false;try{shown=!!sessionStorage.getItem('bankfinQuickEnquiryShown')}catch(err){}
  if(!shown){setTimeout(function(){
    if(document.hidden||(backdrop&&backdrop.classList.contains('show'))||window.scrollY<250)return;
    qe.hidden=false;document.body.style.overflow='hidden';
    try{sessionStorage.setItem('bankfinQuickEnquiryShown','1')}catch(err){}
    var n=$('#qeName');if(n)setTimeout(function(){n.focus()},100);
  },30000)}
  var qf=$('#quickEnquiryForm');
  if(qf)qf.addEventListener('submit',function(e){
    e.preventDefault();
    if(!qf.reportValidity()||!checkPhone(qf))return;
    openWhatsApp(buildMessage('Quick loan enquiry',qf));
    var s=$('#quickEnquirySuccess');if(s)s.hidden=false;
    var b=qf.querySelector('button[type="submit"]');if(b)b.textContent='Open WhatsApp again ↗';
  });
}


/* ---------- ORIGINAL loan application screen (Apply Now) — restored from the source site ---------- */
var applyPage=$('#applyPage');
function closeApply(){if(!applyPage)return;applyPage.classList.remove('active');document.body.classList.remove('route-open')}
if(applyPage){
  var appForm=$('#loanApplicationForm'),appThanks=$('#applicationThankYou'),appShell=$('#applicationFormShell'),appSelect=$('#applyLoanSelect');
  var aRange=$('#applicantAmountRange'),aOut=$('#applicantAmountOutput'),tRange=$('#applicantTenureRange'),tOut=$('#applicantTenureOutput'),cRange=$('#applicantCibilRange'),cOut=$('#applicantCibilOutput');
  var paintApply=function(input){var min=+input.min,max=+input.max,v=+input.value,pct=((v-min)/(max-min))*100;input.style.setProperty('background','linear-gradient(90deg,#E9103B 0%,#E9103B '+pct+'%,#e8e9eb '+pct+'%,#e8e9eb 100%)','important')};
  var refreshApply=function(){aOut.textContent='₹'+Math.round(+aRange.value).toLocaleString('en-IN');tOut.textContent=tRange.value+' Months';cOut.textContent=cRange.value;[aRange,tRange,cRange].forEach(paintApply)};
  [aRange,tRange,cRange].forEach(function(el){el.addEventListener('input',refreshApply)});refreshApply();
  var checkUploads=function(input){if(!input||!input.files||!input.files.length)return true;var files=Array.prototype.slice.call(input.files),allowed=/\.(pdf|jpe?g|png)$/i;var bad=files.find(function(f){return !allowed.test(f.name)||f.size>10*1024*1024});if(files.length>5){alert('Please upload no more than 5 files.');input.value='';return false}if(bad){alert('Please upload PDF, JPG or PNG files only, maximum 10 MB per file.');input.value='';return false}return true};
  var docsIn=$('#applicantDocs');if(docsIn)docsIn.addEventListener('change',function(){checkUploads(docsIn)});
  var formDataMessage=function(title,form,extra){var fd=new FormData(form);var lines=['Hello Bankfin Advisory,',title,''];fd.forEach(function(value,key){if(value instanceof File||key.toLowerCase().indexOf('document')>-1)return;var clean=String(value||'').trim();if(clean)lines.push(key.replace(/([A-Z])/g,' $1').replace(/[_-]/g,' ').replace(/^./,function(c){return c.toUpperCase()})+': '+clean)});lines.push.apply(lines,extra||[]);lines.push('','I understand that this is an enquiry only and that loan approval and final terms depend on the lender.');return lines.join('\n')};
  var openApply=function(loan){
    closeDrawer();closeModal();
    if(loan&&appSelect){Array.prototype.forEach.call(appSelect.options,function(o){if(o.value===loan||o.textContent===loan)appSelect.value=o.value})}
    var h=$('#applyHeading');if(h)h.textContent="Let's get started";
    appForm.hidden=false;appThanks.hidden=true;
    applyPage.classList.add('active');document.body.classList.add('route-open');applyPage.scrollTop=0;
    var back=applyPage.querySelector('.route-back');if(back)setTimeout(function(){back.focus({preventScroll:true})},60);
  };
  window.BankfinOpenApply=openApply;
  /* Share bar: copy the canonical page link and report the real result */
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-copy-url]');if(!b)return;
    var url=b.getAttribute('data-copy-url');var st=b.parentNode.querySelector('.share-status');
    var say=function(t){if(st)st.textContent=t};
    var fallback=function(){
      var ta=document.createElement('textarea');ta.value=url;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
      var ok=false;try{ok=document.execCommand('copy')}catch(err){}
      document.body.removeChild(ta);
      say(ok?'Link copied: '+url:'Could not copy automatically. The link is: '+url);
    };
    if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(url).then(function(){say('Link copied: '+url)},fallback)}else{fallback()}
  });
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-apply-loan]');if(!b)return;e.preventDefault();openApply(b.dataset.applyLoan)});
  $$('[data-route-back]',applyPage).forEach(function(b){b.addEventListener('click',closeApply)});
  window.addEventListener('hashchange',closeApply);
  appForm.addEventListener('submit',function(e){
    e.preventDefault();
    if(!appForm.reportValidity())return;
    var phone=$('#applicantPhone');
    if(!/^[6-9]\d{9}$/.test(phone.value.trim())){phone.setCustomValidity('Enter a valid 10-digit Indian mobile number.');phone.reportValidity();phone.addEventListener('input',function(){phone.setCustomValidity('')},{once:true});return}
    var docs=$('#applicantDocs');if(docs&&docs.files.length>5){docs.setCustomValidity('Choose no more than 5 files.');docs.reportValidity();docs.addEventListener('change',function(){docs.setCustomValidity('')},{once:true});return}
    if(!checkUploads(docs))return;
    openWhatsApp(formDataMessage('Loan application / eligibility enquiry',appForm,['Supporting documents are not attached to this WhatsApp message. Please advise a secure submission method.']));
    appForm.hidden=true;appThanks.hidden=false;
    appThanks.querySelector('p').textContent='WhatsApp has been opened with your enquiry details. Please review the message and tap Send in WhatsApp to submit it. Files are not sent; ask the team for a secure document-sharing method.';
    appShell.scrollIntoView({behavior:'smooth',block:'start'});
  });
  var doneBtn=$('#applicationDoneBtn');
  if(doneBtn)doneBtn.addEventListener('click',function(){closeApply();appForm.reset();appForm.hidden=false;appThanks.hidden=true;refreshApply();appSelect.value='Personal Loan'});
}
/* ---------- Escape key ---------- */
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeApply();closeModal();closeDrawer();closeQE();var p=$('#aiChatPanel');if(p)p.hidden=true}});

/* ---------- FAQ accordions ---------- */
document.addEventListener('click',function(e){
  var btn=e.target.closest&&e.target.closest('.faq > button');if(!btn)return;
  var item=btn.parentElement,open=item.classList.toggle('open');
  btn.setAttribute('aria-expanded',String(open));
});

/* ---------- Guided FAQ assistant (automated, not live AI) ---------- */
var aiPanel=$('#aiChatPanel'),aiBody=$('#aiChatBody');
if(aiPanel&&aiBody){
  var openAI=$('#openAIChat');if(openAI)openAI.addEventListener('click',function(){aiPanel.hidden=!aiPanel.hidden;if(!aiPanel.hidden){var i=$('#aiChatInput');if(i)i.focus()}});
  var closeAI=$('#closeAIChat');if(closeAI)closeAI.addEventListener('click',function(){aiPanel.hidden=true});
  var hand=$('#aiWhatsAppHandoff');if(hand)hand.addEventListener('click',function(){openWhatsApp('Hello Bankfin Advisory, I have a loan enquiry. Please assist me.')});
  var add=function(text,who){var el=document.createElement('div');el.className='ai-message '+(who||'bot');el.textContent=text;aiBody.appendChild(el);aiBody.scrollTop=aiBody.scrollHeight};
  var answer=function(raw){
    var q=raw.toLowerCase();
    if(q.indexOf('document')>-1)return 'Common documents include PAN, Aadhaar or other ID/address proof, recent bank statements and income proof. Business and property loans need more. See the Loan Documents Guide page for full checklists. The lender confirms the final list.';
    if(q.indexOf('emi')>-1||q.indexOf('calculat')>-1)return 'EMI depends on loan amount, interest rate and tenure. Use the EMI Calculator page for an estimate. Actual EMI is set by the lender.';
    if(q.indexOf('eligib')>-1)return 'Lenders usually look at income, existing EMIs, credit history, age, job or business stability and (for secured loans) the property. The Loan Eligibility Guide has a simple estimator.';
    if(q.indexOf('fee')>-1||q.indexOf('charge')>-1||q.indexOf('0%')>-1)return 'Bankfin Advisory charges a 0% document assistance fee. Lender, statutory, legal, valuation or other third-party charges may still apply. Always confirm charges in writing with the lender.';
    if(q.indexOf('callback')>-1||q.indexOf('contact')>-1||q.indexOf('apply')>-1){openModal('enquiry');return 'I have opened the callback form. Fill it in and it will open WhatsApp with your details.'}
    if(q.indexOf('personal')>-1)return 'Personal loans are usually unsecured and based on income and credit profile. See the Personal Loan page for eligibility and documents.';
    if(q.indexOf('business')>-1)return 'Business loans may support working capital, stock or equipment. Lenders typically ask for business proof, bank statements, GST and ITR records. See the Business Loan page.';
    if(q.indexOf('home')>-1||q.indexOf('house')>-1)return 'Home loans involve income and credit checks plus legal and technical checks on the property. See the Home Loan page for details.';
    if(q.indexOf('property')>-1||q.indexOf('lap')>-1)return 'A loan against property is secured on a residential or commercial property you own. Title documents and valuation matter. See the Loan Against Property page.';
    if(q.indexOf('card')>-1)return 'Credit card approval, limit and fees are decided by the card issuer. See the Credit Card Assistance page.';
    if(q.indexOf('loan')>-1||q.indexOf('type')>-1)return 'You can enquire about Personal Loans, Business Loans, Home Loans, Loan Against Property and Credit Cards. Which one would you like to know about?';
    return 'I can share general guidance on loan types, documents, EMI and eligibility. For your specific situation, request a callback or message the team on WhatsApp. Approval and terms are always decided by the lender.';
  };
  $$('[data-ai-reply]').forEach(function(b){b.addEventListener('click',function(){add(b.textContent,'user');add(answer(b.dataset.aiReply))})});
  var af=$('#aiChatForm');
  if(af)af.addEventListener('submit',function(e){e.preventDefault();var i=$('#aiChatInput'),q=i.value.trim();if(!q)return;add(q,'user');i.value='';add(answer(q))});
}


/* ---------- Page-level features (re-run when the single-file version switches pages) ---------- */
/* ---------- Money formatting ---------- */
function inr(n){return '₹'+Math.round(Number(n)||0).toLocaleString('en-IN')}
function emiCalc(p,annual,n){var r=annual/1200;return r===0?p/n:p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1)}

function initPage(root){
/* ---------- Home: collapsible location groups (each group independent; lists start collapsed) ---------- */
$$('.area-toggle[aria-controls]',root).forEach(function(btn){
  if(btn.__bfBound)return;btn.__bfBound=true;
  var panel=document.getElementById(btn.getAttribute('aria-controls'));if(!panel)return;
  var action=btn.querySelector('.ag-action');
  function label(open){btn.setAttribute('aria-expanded',open?'true':'false');if(action)action.textContent=open?action.dataset.open:action.dataset.closed}
  function animated(){return parseFloat(getComputedStyle(panel).transitionDuration)>0&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
  function finish(open){panel.style.height='';if(!open)panel.setAttribute('hidden','until-found')}
  panel.addEventListener('transitionend',function(e){if(e.target===panel&&e.propertyName==='height')finish(btn.getAttribute('aria-expanded')==='true')});
  // browser find-in-page can reveal a collapsed list (hidden="until-found"); keep the button in sync
  panel.addEventListener('beforematch',function(){label(true)});
  btn.addEventListener('click',function(){
    var open=btn.getAttribute('aria-expanded')!=='true';
    label(open);
    if(!animated()){if(open)panel.removeAttribute('hidden');finish(open);return}
    if(open){
      panel.removeAttribute('hidden');panel.style.height='0px';
      void panel.offsetHeight;panel.style.height=panel.scrollHeight+'px';
    }else{
      panel.style.height=panel.scrollHeight+'px';void panel.offsetHeight;panel.style.height='0px';
    }
  });
});

/* ---------- Blog article: sidebar enquiry form (WhatsApp; article URL + details in the message) ---------- */
$$('form[data-blog-form]',root).forEach(function(form){
  if(form.__bfBound)return;form.__bfBound=true;
  var status=form.querySelector('.af-status');
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){document.body.classList.toggle('bf-form-in-view',en[0].isIntersecting)},{threshold:0}).observe(form.closest('.blog-form-card')||form);
  }
  function setErr(el,msg){var err=document.getElementById(el.id+'-err');
    if(msg){el.setAttribute('aria-invalid','true');if(err){err.textContent=msg;err.hidden=false}}else{el.removeAttribute('aria-invalid');if(err){err.textContent='';err.hidden=true}}return !msg}
  function check(el){var v=String(el.value||'').trim();
    if(el.type==='checkbox')return setErr(el,el.checked?'':'Please tick this box to continue.');
    if(el.name==='name')return setErr(el,v.length<2?'Please enter your full name.':'');
    if(el.name==='mobile'){var d=v.replace(/\D/g,'').replace(/^91(?=\d{10}$)/,'');return setErr(el,/^[6-9]\d{9}$/.test(d)?'':'Enter a valid 10-digit Indian mobile number.')}
    if(el.name==='city')return setErr(el,v.length<2?'Please enter your city or location.':'');
    return setErr(el,v?'':'Please choose an option.')}
  $$('[required]',form).forEach(function(el){el.addEventListener(el.tagName==='SELECT'||el.type==='checkbox'?'change':'input',function(){if(el.getAttribute('aria-invalid'))check(el)})});
  form.addEventListener('submit',function(e){
    e.preventDefault();if(status)status.textContent='';
    var bad=null;$$('[required]',form).forEach(function(el){if(!check(el)&&!bad)bad=el});
    if(bad){bad.focus();return}
    var url=/^https?:/.test(location.protocol)?location.href.split('#')[0]:(form.dataset.pageUrl||'');
    var lines=['Hello Bankfin Advisory,',(form.dataset.topic||'Loan')+' enquiry from your article',''];
    $$('input[data-label],select[data-label],textarea[data-label]',form).forEach(function(el){
      var v=String(el.value||'').trim();if(el.name==='mobile')v=v.replace(/\D/g,'').replace(/^91(?=\d{10}$)/,'');
      if(v)lines.push(el.dataset.label+': '+v)});
    if(url)lines.push('Article: '+url);
    lines.push('','I understand this is an enquiry only. Eligibility, approval, interest rate and disbursal are decided by the lender.');
    var link=waUrl(lines.join('\n'));var w=window.open(link,'_blank');if(w){try{w.opener=null}catch(err){}}
    if(status){status.innerHTML='';
      status.appendChild(document.createTextNode(w?'WhatsApp has opened with your enquiry. Review it and press Send in WhatsApp — your enquiry reaches us only after you send it. ':'Your browser blocked the new window. '));
      var a=document.createElement('a');a.href=link;a.target='_blank';a.rel='noopener';a.textContent=w?'Open WhatsApp again':'Open WhatsApp with your enquiry';status.appendChild(a)}
    if(!w)return;var btn=form.querySelector('button[type="submit"]');if(btn)btn.textContent='Open WhatsApp again ↗';
  });
});

/* ---------- Blog listing: filter by category / tag (works with #tag=emi and with the single-file #/blogs/tag=emi) ---------- */
$$('.post-grid',root).forEach(function(grid){
  if(grid.__bfBound)return;grid.__bfBound=true;
  var scope=grid.closest('section')||root,buttons=$$('.blog-filter',scope),empty=scope.querySelector('.blog-empty'),st=scope.querySelector('.blog-filter-status');
  function apply(f){
    var m=/^(tag|category)=([a-z0-9-]+)$/.exec(f||'');var shown=0;
    $$('.post-card',grid).forEach(function(c){var ok=!m||(m[1]==='tag'?(' '+c.dataset.tags+' ').indexOf(' '+m[2]+' ')>-1:c.dataset.category===m[2]);c.hidden=!ok;if(ok)shown++});
    buttons.forEach(function(b){var on=b.dataset.filter===(m?f:'all');b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',on?'true':'false')});
    if(empty)empty.hidden=shown>0;
    if(st){var lab=m?buttons.filter(function(b){return b.dataset.filter===f})[0]:null;st.textContent=m?('Showing '+shown+' article'+(shown===1?'':'s')+' for “'+(lab?lab.textContent:m[2])+'”.'):''}
  }
  function fromHash(){var h=decodeURIComponent(location.hash||'');var m=/(tag|category)=([a-z0-9-]+)/.exec(h);return m?m[0]:''}
  $$('[data-filter]',scope).forEach(function(b){b.addEventListener('click',function(){apply(b.dataset.filter==='all'?'':b.dataset.filter)})});
  apply(fromHash());
  if(!window.__bfBlogHash){window.__bfBlogHash=true;window.addEventListener('hashchange',function(){var g=document.querySelector('.post-grid');if(g&&g.__bfApply)g.__bfApply(fromHash())})}
  grid.__bfApply=apply;
});

/* ---------- Location-page sidebar enquiry form (area name + page URL go into the WhatsApp message) ---------- */
$$('form[data-area-form]',root).forEach(function(form){
  if(form.__bfBound)return;form.__bfBound=true;
  var status=form.querySelector('.af-status');
  if('IntersectionObserver' in window){
    var card=form.closest('.area-form-card')||form;
    new IntersectionObserver(function(en){document.body.classList.toggle('bf-form-in-view',en[0].isIntersecting)},{threshold:0}).observe(card);
  }
  function setErr(el,msg){
    var err=document.getElementById(el.id+'-err');
    if(msg){el.setAttribute('aria-invalid','true');if(err){err.textContent=msg;err.hidden=false}}
    else{el.removeAttribute('aria-invalid');if(err){err.textContent='';err.hidden=true}}
    return !msg;
  }
  function check(el){
    var v=String(el.value||'').trim();
    if(el.type==='checkbox')return setErr(el,el.checked?'':'Please tick this box to continue.');
    if(el.name==='name')return setErr(el,v.length<2?'Please enter your name.':'');
    if(el.name==='mobile'){var d=v.replace(/\D/g,'').replace(/^91(?=\d{10}$)/,'');return setErr(el,/^[6-9]\d{9}$/.test(d)?'':'Enter a valid 10-digit Indian mobile number.')}
    if(el.required)return setErr(el,v?'':'Please choose an option.');
    return true;
  }
  $$('[required]',form).forEach(function(el){
    el.addEventListener(el.tagName==='SELECT'||el.type==='checkbox'?'change':'input',function(){if(el.getAttribute('aria-invalid'))check(el)});
  });
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(status)status.textContent='';
    var bad=null;
    $$('[required]',form).forEach(function(el){if(!check(el)&&!bad)bad=el});
    if(bad){bad.focus();return}
    var val=function(n){var el=form.elements[n];return el?String(el.value||'').trim():''};
    var mobile=val('mobile').replace(/\D/g,'').replace(/^91(?=\d{10}$)/,'');
    var area=form.dataset.area||'';
    var url=/^https?:/.test(location.protocol)?location.href.split('#')[0]:(form.dataset.pageUrl||'');
    var lines=['Hello Bankfin Advisory,','Loan enquiry from the '+area+' page',''];
    lines.push('Name: '+val('name'));
    lines.push('Mobile: '+mobile);
    lines.push('Loan type: '+val('loan'));
    if(val('amount'))lines.push('Approx. amount: '+val('amount'));
    lines.push('Employment / business type: '+val('employment'));
    if(val('requirement'))lines.push('Requirement: '+val('requirement'));
    lines.push('Area: '+area);
    if(url)lines.push('Page: '+url);
    lines.push('','I understand this is an enquiry only. Eligibility, approval, interest rate and final terms are decided by the lender.');
    var msg=lines.join('\n');
    var link=waUrl(msg);
    var w=window.open(link,'_blank');
    if(w){try{w.opener=null}catch(err){}}
    if(status){
      status.innerHTML='';
      status.appendChild(document.createTextNode(w?'WhatsApp has opened with your message. Review it and press Send in WhatsApp — your enquiry reaches us only after you send it. ':'Your browser blocked the new window. '));
      var a=document.createElement('a');a.href=link;a.target='_blank';a.rel='noopener';a.textContent=w?'Open WhatsApp again':'Open WhatsApp with your message';
      status.appendChild(a);
    }
    if(!w)return;
    var btn=form.querySelector('button[type="submit"]');if(btn)btn.textContent='Open WhatsApp again ↗';
  });
});

/* ---------- Inline WhatsApp enquiry forms (contact page, service pages) ---------- */
$$('form[data-wa-form]',root).forEach(function(form){
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(!form.reportValidity()||!checkPhone(form))return;
    openWhatsApp(buildMessage(form.dataset.waForm||'Loan enquiry',form));
    var ok=form.querySelector('.wa-success');
    if(ok){ok.classList.add('show');ok.setAttribute('tabindex','-1');ok.focus()}
    var btn=form.querySelector('button[type="submit"]');
    if(btn)btn.textContent='Open WhatsApp again ↗';
  });
});

/* ---------- EMI calculator (homepage + EMI page) ---------- */
var amtIn=$('#loanAmountInput'),amtR=$('#loanRange'),rateR=$('#rateRange'),rateIn=$('#rateValue'),tenR=$('#tenureRange'),tenIn=$('#tenureValue');
if(amtIn&&amtR&&rateR&&rateIn&&tenR&&tenIn){
  var paint=function(el){var min=+el.min||0,max=+el.max||100,v=+el.value||min,pct=((v-min)/(max-min))*100;el.style.background='linear-gradient(90deg,#E9103B 0%,#E9103B '+pct+'%,#555 '+pct+'%,#555 100%)'};
  var calc=function(){
    var p=Math.min(+amtR.max,Math.max(+amtR.min,+amtIn.value||+amtR.min));
    var a=Math.min(36,Math.max(1,+rateR.value||11.5));
    var n=Math.min(+tenR.max,Math.max(1,+tenR.value||48));
    var emi=emiCalc(p,a,n),total=emi*n,interest=total-p;
    var set=function(id,v){var el=document.getElementById(id);if(el)el.textContent=v};
    set('emiOut',inr(emi));set('principalOut',inr(p));set('interestOut',inr(interest));set('repaymentOut',inr(total));
    var pb=$('#emiPrincipalBar'),ib=$('#emiInterestBar');
    if(pb)pb.style.width=(p/total*100)+'%';if(ib)ib.style.width=(interest/total*100)+'%';
    rateIn.value=a;tenIn.value=n;amtR.value=p;[amtR,rateR,tenR].forEach(paint);
  };
  var bind=function(input,range,lo,hi){
    input.addEventListener('input',function(){var v=+input.value;if(input.value!==''&&v>=lo&&v<=hi){range.value=v;calc()}});
    input.addEventListener('change',function(){var v=Math.min(hi,Math.max(lo,+input.value||lo));input.value=v;range.value=v;calc()});
    range.addEventListener('input',function(){input.value=range.value;calc()});
  };
  bind(amtIn,amtR,+amtR.min,+amtR.max);bind(rateIn,rateR,1,36);bind(tenIn,tenR,1,+tenR.max);
  calc();
}

/* ---------- Eligibility estimator (eligibility guide) ---------- */
var ef=$('#eligForm');
if(ef){
  var runElig=function(){
    var inc=+$('#eIncome').value||0,emis=+$('#eEmis').value||0,foir=(+$('#eFoir').value||50)/100,
        rate=+$('#eRate').value||11,yrs=+$('#eYears').value||5,n=yrs*12;
    var room=Math.max(0,inc*foir-emis);
    var perLakh=emiCalc(100000,rate,n);
    var loan=perLakh>0?room/perLakh*100000:0;
    $('#eRoom').textContent=inr(room);
    $('#eLoan').textContent=inr(Math.floor(loan/10000)*10000);
    $('#eEmi').textContent=inr(room);
  };
  $$('input,select',ef).forEach(function(el){el.addEventListener('input',runElig)});
  ef.addEventListener('submit',function(e){e.preventDefault();runElig()});
  runElig();
}

/* ---------- Tabs (documents guide) ---------- */
$$('[data-tabs]',root).forEach(function(group){
  var tabs=$$('[role="tab"]',group);
  tabs.forEach(function(tab){
    tab.addEventListener('click',function(){
      tabs.forEach(function(t){var on=t===tab;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;var p=document.getElementById(t.getAttribute('aria-controls'));if(p)p.hidden=!on});
    });
    tab.addEventListener('keydown',function(e){
      var i=tabs.indexOf(tab);
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var j=(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[j].focus();tabs[j].click()}
    });
  });
});

/* ---------- Gentle reveal on scroll ----------
   Invariant: content at or above the visible screen is NEVER hidden.
   - Stale state from an earlier render is cleared first (safe to re-run on every page change).
   - A card is dimmed only after the browser's IntersectionObserver reports it BELOW the viewport
     (its first report is computed after layout and scrolling have settled — no position guessing).
   - A frame-throttled scroll check also reveals any dimmed card that is on screen or above it,
     so even an instant jump past content cannot leave it hidden. */
var REVEAL_SEL='.loan-card,.info-card,.service-value-card,.rate-tile,.area-card,.guide-card,.link-card,.contact-shortcut,.step,.lender-brand,.doc-group';
$$('.bf-reveal,.bf-visible',root).forEach(function(el){el.classList.remove('bf-reveal','bf-visible');el.style.transitionDelay=''});
if(window.__bfRevealObserver){window.__bfRevealObserver.disconnect();window.__bfRevealObserver=null}
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduce&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(entries){entries.forEach(function(en){
    var el=en.target;
    if(en.isIntersecting||en.boundingClientRect.top<(en.rootBounds?en.rootBounds.bottom:window.innerHeight)){
      if(el.classList.contains('bf-reveal'))el.classList.add('bf-visible');
      io.unobserve(el);                                   // on screen or above: show and stop watching
    }else if(!el.classList.contains('bf-reveal')){
      el.classList.add('bf-reveal');                      // genuinely below the viewport: dim, keep watching
    }
  })},{threshold:0});
  window.__bfRevealObserver=io;
  $$(REVEAL_SEL,document.getElementById('main')||root).forEach(function(el,i){
    if(el.closest('.route-view,.modal-backdrop,.loan-menu-backdrop'))return;
    el.style.transitionDelay=Math.min(i%6,5)*50+'ms';io.observe(el);
  });
}
}
window.BankfinInitPage=initPage;
var __bfPending=false;
function __bfRevealPass(){__bfPending=false;var vh=window.innerHeight;Array.prototype.forEach.call(document.querySelectorAll('.bf-reveal:not(.bf-visible)'),function(el){if(el.getBoundingClientRect().top<vh)el.classList.add('bf-visible')})}
function __bfSchedule(){if(!__bfPending){__bfPending=true;requestAnimationFrame(__bfRevealPass)}}
window.addEventListener('scroll',__bfSchedule,{passive:true});window.addEventListener('resize',__bfSchedule);window.addEventListener('hashchange',__bfSchedule);
window.addEventListener('pageshow',function(e){if(e.persisted)$$('.bf-reveal').forEach(function(el){el.classList.add('bf-visible')})});
initPage(document);
})();
