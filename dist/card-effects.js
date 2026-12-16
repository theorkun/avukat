(()=>{
 const cards=document.querySelectorAll('.home-area-card,.area-directory-card');
 if(!cards.length||!window.matchMedia('(hover: none), (pointer: coarse)').matches||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(!('IntersectionObserver' in window))return;
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;entry.target.classList.add('card-in-view');observer.unobserve(entry.target)}},{threshold:.2});
 cards.forEach(card=>observer.observe(card));
})();
