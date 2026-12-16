(()=>{
 const form=document.querySelector('#appointment-form');if(!form)return;
 const date=form.elements.date,name=form.elements.name,status=document.querySelector('#appointment-status'),button=form.querySelector('[type=submit]');
 const en=()=>document.documentElement.lang==='en';
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 date.min=today();let busy=false;
 const deployment=window.LAW_DEPLOYMENT;
 if(deployment&&!deployment.appointmentEndpoint){const showUnavailable=()=>{status.textContent=en()?'Please contact the office directly to request an appointment.':'Randevu talepleri için lütfen büroyla doğrudan iletişime geçin.'};button.disabled=true;showUnavailable();document.addEventListener('law:languagechange',showUnavailable);form.addEventListener('submit',event=>event.preventDefault());return}
 form.addEventListener('input',()=>{date.setCustomValidity('');name.setCustomValidity('');if(!busy)status.textContent=''});
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy)return;date.min=today();
  date.setCustomValidity(date.value<date.min?(en()?'Choose today or a later date.':'Bugünü veya ileri bir tarihi seçin.'):'');
  name.setCustomValidity(name.value.trim().length<2?(en()?'Please enter your name.':'Adınızı ve soyadınızı girin.'):'');
  if(!form.reportValidity())return;
  busy=true;button.disabled=true;status.textContent=en()?'Sending your request…':'Talebiniz gönderiliyor…';
  try{
   const response=await fetch(deployment?.appointmentEndpoint||'/api/appointments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form))),signal:AbortSignal.timeout(25000)});
   const result=await response.json();
   if(!response.ok||!result.ok){const code=result.code;status.textContent=code==='MAIL_NOT_CONFIGURED'?(en()?'Email delivery is not active yet. Your request has not been sent.':'E-posta gönderimi henüz etkin değil. Talebiniz gönderilmedi.'):code==='RATE_LIMIT'?(en()?'Please wait before trying again.':'Tekrar denemeden önce lütfen bir süre bekleyin.'):(en()?'Your request could not be sent. Please check your details and try again.':'Talebiniz gönderilemedi. Bilgilerinizi kontrol edip tekrar deneyin.');return}
   form.reset();status.textContent=en()?'Your request has been sent to the office by email. We will contact you to confirm availability.':'Talebiniz büroya e-posta ile iletildi. Uygunluğu netleştirmek için sizinle iletişime geçilecektir.';
  }catch{status.textContent=en()?'Delivery could not be confirmed. Please contact the office before submitting again.':'Gönderim doğrulanamadı. Yeniden göndermeden önce lütfen büroyla iletişime geçin.'}
  finally{busy=false;button.disabled=false}
 });
})();
