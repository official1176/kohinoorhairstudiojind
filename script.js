(() => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  const backToTop = document.querySelector('.back-to-top');
  const bookingForm = document.querySelector('#booking-form');
  const formNote = document.querySelector('#form-note');
  const dateInput = bookingForm?.elements.namedItem('date');

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
  if (dateInput) dateInput.min = localToday;
  document.querySelector('#year').textContent = new Date().getFullYear();

  const updateScrollState = () => {
    const scrolled = window.scrollY > 32;
    header?.classList.toggle('is-scrolled', scrolled);
    backToTop?.classList.toggle('is-visible', window.scrollY > 560);
  };
  updateScrollState();
  window.addEventListener('scroll', updateScrollState, { passive: true });

  const closeMenu = () => {
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
    nav?.classList.remove('is-open');
    document.body.classList.remove('menu-open');
  };
  menuToggle?.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav?.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  });
  nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  const revealTargets = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealTargets.forEach((target) => observer.observe(target));
  } else {
    revealTargets.forEach((target) => target.classList.add('is-visible'));
  }

  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      const service = bookingForm?.elements.namedItem('service');
      if (!service) return;
      const value = link.getAttribute('data-service');
      if ([...service.options].some((option) => option.value === value || option.textContent === value)) {
        service.value = value;
      }
    });
  });

  bookingForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    formNote.classList.remove('is-error', 'is-success');

    const phone = bookingForm.elements.namedItem('phone');
    const normalizedPhone = phone.value.replace(/\D/g, '');
    const validIndianNumber = /^(?:91)?[6-9]\d{9}$/.test(normalizedPhone);
    phone.setCustomValidity(validIndianNumber ? '' : 'Enter a valid 10-digit Indian mobile number.');

    if (!bookingForm.reportValidity()) {
      formNote.textContent = 'Please check the highlighted details and try again.';
      formNote.classList.add('is-error');
      return;
    }

    const data = new FormData(bookingForm);
    const date = new Date(`${data.get('date')}T00:00:00`);
    const dateLabel = date.toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric'
    });
    const time = new Date(`1970-01-01T${data.get('time')}`).toLocaleTimeString('en-IN', {
      hour: 'numeric', minute: '2-digit'
    });
    const message = [
      'Hello Kohinoor Hair Studio! I would like to request an appointment.',
      `Name: ${data.get('name')}`,
      `Phone: ${data.get('phone')}`,
      `Service: ${data.get('service')}`,
      `Preferred date: ${dateLabel}`,
      `Preferred time: ${time}`,
      data.get('notes') ? `Note: ${data.get('notes')}` : ''
    ].filter(Boolean).join('\n');

    formNote.textContent = 'Your message is ready. WhatsApp will open so you can send your request.';
    formNote.classList.add('is-success');
    window.open(`https://wa.me/917015997510?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  });
})();
