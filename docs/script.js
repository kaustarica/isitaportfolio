(() => {
  window.portfolioAbort?.abort();
  const controller = new AbortController();
  window.portfolioAbort = controller;
  const { signal } = controller;
  const root = document.querySelector('#portfolio');
  if (!root) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = root.querySelector('.header');
  const nav = header.querySelector('nav');
  const menu = root.querySelector('.menu-toggle');
  menu.addEventListener('click', () => {
    const opened = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(opened));
    menu.setAttribute('aria-label', opened ? 'Close navigation' : 'Open navigation');
  }, { signal });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
  }, { signal }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-label', 'Open navigation'); menu.focus();
    }
  }, { signal });
  const progress = root.querySelector('.scroll-progress');
  const updateScroll = () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${total > 0 ? window.scrollY / total * 100 : 0}%`;
    header.classList.toggle('scrolled', window.scrollY > 25);
    let active = '';
    root.querySelectorAll('main section[id]').forEach(section => {
      if (section.getBoundingClientRect().top <= 180) active = section.id;
    });
    nav.querySelectorAll('a').forEach(link => {
      const selected = link.getAttribute('href') === `#${active}`;
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', updateScroll, { passive:true, signal });
  updateScroll();
  if (!reduced && 'IntersectionObserver' in window) {
    root.classList.add('motion-ready');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold:.07 });
    root.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    signal.addEventListener('abort', () => observer.disconnect());
  }
  root.querySelector('.copy-email').addEventListener('click', async event => {
    const button = event.currentTarget;
    const email = 'kaustavdas0208@gmail.com';
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(email);
      else {
        const input = document.createElement('textarea');input.value = email;
        input.style.position = 'fixed';input.style.opacity = '0';document.body.append(input);input.select();
        const copied = document.execCommand('copy'); input.remove();
        if (!copied) throw new Error('Copy unavailable');
      }
      button.textContent = 'COPIED ✓';
    } catch {
      button.textContent = 'SELECT EMAIL';
      const range = document.createRange();range.selectNodeContents(root.querySelector('.contact-email>a'));
      const selection = window.getSelection();selection.removeAllRanges();selection.addRange(range);
      root.querySelector('.form-status').textContent = 'Email selected. Copy it using your device’s copy command.';
    }
  }, { signal });
  const form = root.querySelector('.contact-form');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const subject = String(data.get('subject') || '').trim();
    const message = String(data.get('message') || '').trim();
    const status = root.querySelector('.form-status');
    if (!name || !email || !subject || !message) { status.textContent = 'Please complete all fields with your details.';return; }
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    const url = `mailto:kaustavdas0208@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = 'Your email app should open with your message ready. Please press Send there. If nothing opens, email kaustavdas0208@gmail.com directly.';
    const handoff = new CustomEvent('portfolio:email-ready', { detail: { url }, cancelable:true });
    if (form.dispatchEvent(handoff)) window.location.href = url;
  }, { signal });
  if (window.matchMedia('(pointer:fine)').matches && !reduced) {
    const cursor = root.querySelector('.cursor');
    document.addEventListener('pointermove', event => {
      cursor.style.opacity = '1';cursor.style.transform = `translate(${event.clientX - cursor.offsetWidth / 2}px,${event.clientY - cursor.offsetHeight / 2}px)`;
      cursor.classList.toggle('interactive', !!event.target.closest('a,button,summary,input,textarea'));
    }, { passive:true, signal });
    document.addEventListener('pointerleave', () => { cursor.style.opacity = '0'; }, { signal });
  }
  root.querySelector('.motion-toggle')?.remove();
  const pause = document.createElement('button'); pause.className = 'motion-toggle';
  pause.textContent = reduced ? 'MOTION OFF' : 'PAUSE MOTION'; pause.setAttribute('aria-pressed', String(reduced));
  pause.addEventListener('click', () => {
    const paused = root.classList.toggle('motion-paused');
    pause.textContent = paused ? 'RESUME MOTION' : 'PAUSE MOTION';pause.setAttribute('aria-pressed', String(paused));
  }, { signal });
  if (!reduced) root.append(pause);
  root.setAttribute('data-ready', 'true');
})();