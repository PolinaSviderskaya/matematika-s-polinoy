// Mobile navigation and gentle reveal animations
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
  }));
}

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(item => observer.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

// Slight decorative movement on desktop only; disabled for reduced-motion users.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
  document.querySelectorAll('.card-tilt').forEach(card => {
    card.addEventListener('pointermove', event => {
      const r = card.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width - 0.5;
      const y = (event.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${x * 3}deg) rotateX(${-y * 3}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => card.style.removeProperty('transform'));
  });
}


// Accessible manual slider for student and parent reviews.
const reviewsSlider = document.querySelector('[data-reviews-slider]');
if (reviewsSlider) {
  const slides = [...reviewsSlider.querySelectorAll('[data-review-slide]')];
  const dots = [...reviewsSlider.querySelectorAll('[data-review-dot]')];
  const currentLabel = reviewsSlider.querySelector('[data-review-current]');
  let activeReview = 0;

  const showReview = (nextIndex) => {
    activeReview = (nextIndex + slides.length) % slides.length;
    slides.forEach((slide, index) => {
      const active = index === activeReview;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach((dot, index) => {
      const active = index === activeReview;
      dot.classList.toggle('is-active', active);
      if (active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (currentLabel) currentLabel.textContent = String(activeReview + 1).padStart(2, '0');
  };

  reviewsSlider.querySelector('[data-review-prev]')?.addEventListener('click', () => showReview(activeReview - 1));
  reviewsSlider.querySelector('[data-review-next]')?.addEventListener('click', () => showReview(activeReview + 1));
  dots.forEach((dot, index) => dot.addEventListener('click', () => showReview(index)));
}
