(()=>{
 const key='aslan-sahingoz-theme',root=document.documentElement;
 let saved;try{saved=localStorage.getItem(key)}catch{}
 const initial=saved==='light'?'light':'dark';
 function apply(theme,persist=false){
  root.dataset.theme=theme;root.style.colorScheme=theme;
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',theme==='light'?'#f7f7f2':'#171b1c');
  const button=document.querySelector('#theme-toggle');if(button){const label=root.lang==='en'?(theme==='light'?'Switch to dark mode':'Switch to light mode'):(theme==='light'?'Koyu moda geç':'Açık moda geç');button.setAttribute('aria-label',label);button.setAttribute('title',label);button.setAttribute('aria-pressed',String(theme==='light'))}
  if(persist)try{localStorage.setItem(key,theme)}catch{}
 }
 apply(initial);
 document.addEventListener('law:languagechange',()=>apply(root.dataset.theme));
 function setup(){apply(root.dataset.theme);const button=document.querySelector('#theme-toggle');if(button)button.addEventListener('click',()=>apply(root.dataset.theme==='light'?'dark':'light',true))}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
 window.addEventListener('storage',event=>{if(event.key===key)apply(event.newValue==='light'?'light':'dark')});
})();
