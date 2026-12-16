(()=>{
 const audio=document.querySelector('#site-audio'),button=document.querySelector('#music-toggle');if(!audio||!button)return;
 const player=button.closest('.site-music'),state=document.querySelector('#music-state'),slider=document.querySelector('#music-volume'),status=document.querySelector('#music-status'),key='aslan-sahingoz-music';
 const en=()=>document.documentElement.lang==='en';let intent=false,position=0,lastSave=0;
 try{const saved=JSON.parse(sessionStorage.getItem(key)||'null');if(saved){intent=saved.enabled===true;position=Number.isFinite(saved.position)&&saved.position>=0?saved.position:0;if(Number.isFinite(saved.volume))slider.value=String(Math.min(100,Math.max(0,saved.volume)))}}catch{}
 audio.volume=Number(slider.value)/100;
 function save(){try{sessionStorage.setItem(key,JSON.stringify({enabled:intent,position:audio.readyState>0?audio.currentTime:position,volume:Number(slider.value)}))}catch{}}
 function render(){const playing=!audio.paused;player.classList.toggle('is-playing',playing);button.setAttribute('aria-pressed',String(playing));button.setAttribute('aria-label',en()?(playing?'Pause Mozart music':'Play Mozart music'):(playing?'Mozart müziğini duraklat':'Mozart müziğini başlat'));state.textContent=en()?(playing?'Playing':position>0?'Resume':'Play music'):(playing?'Çalıyor':position>0?'Devam et':'Müziği aç')}
 async function play(explicit){button.disabled=true;status.textContent='';try{await audio.play();intent=true;save()}catch(error){if(explicit)status.textContent=en()?'Music could not be started. Please try again.':'Müzik başlatılamadı. Lütfen tekrar deneyin.'}finally{button.disabled=false;render()}}
 audio.addEventListener('loadedmetadata',()=>{if(position>0&&Number.isFinite(audio.duration))audio.currentTime=position%audio.duration});
 audio.addEventListener('play',render);audio.addEventListener('pause',()=>{position=audio.currentTime;render()});
 audio.addEventListener('error',()=>{status.textContent=en()?'Music is currently unavailable.':'Müzik şu anda yüklenemiyor.';button.disabled=false;render()});
 audio.addEventListener('timeupdate',()=>{position=audio.currentTime;if(Date.now()-lastSave>5000){lastSave=Date.now();save()}});
 button.addEventListener('click',()=>{if(audio.paused){intent=true;play(true)}else{intent=false;audio.pause();save()}});
 slider.addEventListener('input',()=>{audio.volume=Number(slider.value)/100;save()});
 window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});document.addEventListener('law:languagechange',render);
 render();if(intent)play(false);
})();
