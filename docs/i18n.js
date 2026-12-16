(()=>{
 const dictionary=window.LAW_TRANSLATIONS||{},root=document.documentElement,key='aslan-sahingoz-language';
 const originals=new WeakMap(),attributeSources=new WeakMap();let language='tr';try{language=localStorage.getItem(key)==='en'?'en':'tr'}catch{}
 const picker=document.querySelector('#language-toggle'),options=document.querySelector('#language-options');
 let observer;
 function translateText(node){const raw=originals.has(node)?originals.get(node):node.nodeValue;if(!raw.trim())return;originals.set(node,raw);const source=raw.trim();const translated=language==='en'?(dictionary[source]||source):source;const next=raw.replace(source,translated);if(node.nodeValue!==next)node.nodeValue=next}
 function render(){
  if(observer)observer.disconnect();
  root.lang=language;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
  while((node=walker.nextNode())){if(node.parentElement&&!node.parentElement.closest('script,style,[data-no-i18n]'))translateText(node)}
  document.querySelectorAll('[aria-label],[title],[alt],[placeholder]').forEach(element=>{if(element.id==='theme-toggle'||element.closest('[data-no-i18n]'))return;let saved=attributeSources.get(element);if(!saved){saved={};for(const name of ['aria-label','title','alt','placeholder'])if(element.hasAttribute(name))saved[name]=element.getAttribute(name);attributeSources.set(element,saved)}for(const [name,value]of Object.entries(saved)){const next=language==='en'?(dictionary[value]||value):value;if(element.getAttribute(name)!==next)element.setAttribute(name,next)}});
  const meta=document.querySelector('meta[name="description"]');if(meta){let saved=attributeSources.get(meta);if(!saved){saved={content:meta.content};attributeSources.set(meta,saved)}meta.content=language==='en'?(dictionary[saved.content]||saved.content):saved.content}
  if(observer)observer.observe(document.body,{childList:true,subtree:true,characterData:true});
 }
 function closePicker(restoreFocus=false){const wasOpen=!options.hidden;options.hidden=true;picker.setAttribute('aria-expanded','false');if(restoreFocus&&wasOpen)picker.focus()}
 function updateControls(){document.querySelector('#language-current').textContent=language.toUpperCase();const label=language==='en'?'Choose language':'Dil seçimi';picker.setAttribute('aria-label',label);picker.title=label;options.setAttribute('aria-label',label);options.querySelectorAll('[data-language]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.language===language)))}
 function choose(next,persist=false){language=next==='en'?'en':'tr';render();updateControls();closePicker();document.dispatchEvent(new CustomEvent('law:languagechange'));if(persist)try{localStorage.setItem(key,language)}catch{}}
 observer=new MutationObserver(()=>render());
 picker.addEventListener('click',()=>{const opening=options.hidden;options.hidden=!opening;picker.setAttribute('aria-expanded',String(opening))});
 options.querySelectorAll('[data-language]').forEach(button=>button.addEventListener('click',()=>{choose(button.dataset.language,true);picker.focus()}));
 document.addEventListener('click',event=>{if(!event.target.closest('.language-switch'))closePicker()});
 document.addEventListener('keydown',event=>{if(event.key==='Escape')closePicker(true)});
 window.addEventListener('storage',event=>{if(event.key===key)choose(event.newValue)});
 choose(language);
})();
