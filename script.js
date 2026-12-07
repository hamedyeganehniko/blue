(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];

  // Lucide icons are progressive enhancement; the page remains usable without the CDN.
  const renderIcons = () => { if (window.lucide) window.lucide.createIcons(); };
  window.addEventListener('load', renderIcons);

  const slider = $('#flowerSlider');
  const cards = $$('.flower-card', slider);
  const dots = $('#sliderDots');
  const prev = $('.slider-arrow.prev');
  const next = $('.slider-arrow.next');
  let active = 0;

  cards.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show flower ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dots.append(dot);
  });
  const dotButtons = $$('button', dots);

  function goTo(index) {
    active = (index + cards.length) % cards.length;
    cards[active].scrollIntoView({behavior: reducedMotion ? 'auto' : 'smooth', block:'nearest', inline:'center'});
    updateDots();
  }
  function updateDots() {
    dotButtons.forEach((dot, i) => {
      dot.classList.toggle('active', i === active);
      dot.setAttribute('aria-current', i === active ? 'true' : 'false');
    });
  }
  prev.addEventListener('click', () => goTo(active - 1));
  next.addEventListener('click', () => goTo(active + 1));
  slider.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active + 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active - 1); }
  });
  let scrollTimer;
  slider.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const center = slider.getBoundingClientRect().left + slider.clientWidth / 2;
      let nearest = 0, distance = Infinity;
      cards.forEach((card, i) => {
        const rect = card.getBoundingClientRect();
        const d = Math.abs(rect.left + rect.width / 2 - center);
        if (d < distance) { distance = d; nearest = i; }
      });
      active = nearest; updateDots();
    }, 70);
  }, {passive:true});
  updateDots();

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heart = $('#glassHeart');
  const heartReveal = $('#heartReveal');
  heart.addEventListener('click', () => {
    const lit = heart.classList.toggle('lit');
    heartReveal.classList.toggle('visible', lit);
    heartReveal.textContent = lit ? 'من همیشه قرار نیست همه‌چیز رو درست بگم؛ اما وقتی متوجه می‌شم حرفم باعث ناراحتیت شده، برام مهمه که مسئولیتش رو بپذیرم.' : '';
    heart.setAttribute('aria-pressed', String(lit));
    if (lit) {
      for (let i=0; i<8; i++) {
        const particle = document.createElement('span');
        particle.className = 'light-particle';
        const angle = Math.PI * 2 * i / 8;
        particle.style.cssText = `position:absolute;left:50%;top:50%;width:4px;height:4px;border-radius:50%;background:#fff;box-shadow:0 0 12px 4px #a8d7ff;pointer-events:none;`;
        heart.append(particle);
        if (!reducedMotion) {
          particle.animate([
            {transform:'translate(-50%,-50%) scale(.3)',opacity:1},
            {transform:`translate(calc(-50% + ${Math.cos(angle)*115}px),calc(-50% + ${Math.sin(angle)*115}px)) scale(0)`,opacity:0}
          ], {duration:850, easing:'cubic-bezier(.15,.7,.25,1)'}).onfinish = () => particle.remove();
        } else particle.remove();
      }
    }
  });

  // Soft reveal as sections enter view.
  const revealTargets = $$('.manifesto-grid, .section-heading, .glass-layout, .apology-panel, .garden-heading');
  revealTargets.forEach(el => el.classList.add('reveal'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:.12});
    revealTargets.forEach(el => observer.observe(el));
  } else revealTargets.forEach(el => el.classList.add('in-view'));

  const garden = $('#gardenArt');
  if ('IntersectionObserver' in window) {
    const gardenObserver = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        garden.classList.add('blooming');
        gardenObserver.disconnect();
      }
    }, {threshold:.25});
    gardenObserver.observe(garden);
  } else garden.classList.add('blooming');

  const progress = $('#progressBar');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? window.scrollY / max * 100 : 0}%`;
  };
  window.addEventListener('scroll', updateProgress, {passive:true});
  updateProgress();
})();