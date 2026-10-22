const loader = document.querySelector('.site-loader');
if (loader) {
  const loaderMark = loader.querySelector('.loader-mark');
  const headerMark = document.querySelector('.topbar .brand-mark');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fadeAway = () => {
    loader.classList.add('is-hidden');
    window.setTimeout(() => {
      document.body.classList.remove('is-loading');
      loader.remove();
    }, 500);
  };

  window.setTimeout(() => {
    if (reduceMotion || !loaderMark || !headerMark) {
      fadeAway();
      return;
    }

    const from = loaderMark.getBoundingClientRect();
    const to = headerMark.getBoundingClientRect();
    const moveX = to.left + to.width / 2 - (from.left + from.width / 2);
    const moveY = to.top + to.height / 2 - (from.top + from.height / 2);
    const scale = Math.min(to.width / from.width, to.height / from.height);

    loader.classList.add('is-morphing');
    window.requestAnimationFrame(() => {
      loaderMark.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) scale(${scale})`;
    });
    window.setTimeout(fadeAway, 660);
  }, reduceMotion ? 100 : 900);
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.nav a')];
if ('IntersectionObserver' in window && sections.length && navLinks.length) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      navLinks.forEach((link) => {
        const active = link.hash === `#${entry.target.id}`;
        link.toggleAttribute('aria-current', active);
      });
    }
  }, { rootMargin: '-30% 0px -60% 0px' });
  sections.forEach((section) => observer.observe(section));
}

// Tuned, interruptible anchor scrolling with an eased finish.
let smoothScrollFrame = 0;
let previousScrollBehavior = null;
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const lowPowerDevice = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory && navigator.deviceMemory <= 4);

function stopAnchorScroll() {
  if (!smoothScrollFrame) return;
  window.cancelAnimationFrame(smoothScrollFrame);
  smoothScrollFrame = 0;
  if (previousScrollBehavior !== null) {
    document.documentElement.style.scrollBehavior = previousScrollBehavior;
    previousScrollBehavior = null;
  }
}

function easeInOutCubic(progress) {
  return progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2;
}

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href^="#"]');
  if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

  let targetId;
  try {
    targetId = decodeURIComponent(link.hash.slice(1));
  } catch {
    return;
  }
  const target = targetId ? document.getElementById(targetId) : null;
  if (!target) return;

  event.preventDefault();
  stopAnchorScroll();
  history.pushState(null, '', link.hash);

  const startY = window.scrollY;
  const maxY = document.documentElement.scrollHeight - window.innerHeight;
  const targetY = Math.max(0, Math.min(maxY, target.getBoundingClientRect().top + startY - 18));
  const distance = targetY - startY;
  if (motionPreference.matches || Math.abs(distance) < 3) {
    window.scrollTo(0, targetY);
    return;
  }

  if (lowPowerDevice) {
    window.scrollTo({ top: targetY, behavior: 'smooth' });
    return;
  }

  const startTime = performance.now();
  const duration = Math.min(980, Math.max(460, Math.abs(distance) * 0.42));
  previousScrollBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = 'auto';

  const step = (now) => {
    const progress = Math.min(1, (now - startTime) / duration);
    window.scrollTo(0, startY + distance * easeInOutCubic(progress));
    if (progress < 1) {
      smoothScrollFrame = window.requestAnimationFrame(step);
    } else {
      smoothScrollFrame = 0;
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
      previousScrollBehavior = null;
    }
  };
  smoothScrollFrame = window.requestAnimationFrame(step);
});

window.addEventListener('wheel', stopAnchorScroll, { passive: true });
window.addEventListener('touchstart', stopAnchorScroll, { passive: true });
window.addEventListener('pointerdown', stopAnchorScroll, { passive: true });


// EmailJS contact form configuration. The public key is intended for browser-side use.
const EMAILJS_CONFIG = {
  publicKey: '-28fnbYc-y4pUroTG',
  serviceId: 'service_chptt2o',
  templateId: 'template_8dpcn8a',
};
const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  const contactStatus = document.querySelector('#contact-form-status');
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const submitLabel = contactForm.querySelector('.send-label');
  const honeypot = contactForm.querySelector('[name="website"]');
  const phoneInput = contactForm.querySelector('[name="phone"]');
  phoneInput.addEventListener('input', () => {
    const digitCount = phoneInput.value.replace(/\D/g, '').length;
    phoneInput.setCustomValidity(phoneInput.value && digitCount !== 10 ? 'Enter a valid 10-digit phone number.' : '');
  });
  const emailJsReady = Boolean(
    window.emailjs &&
    EMAILJS_CONFIG.publicKey &&
    EMAILJS_CONFIG.serviceId &&
    EMAILJS_CONFIG.templateId
  );

  if (emailJsReady) {
    window.emailjs.init({
      publicKey: EMAILJS_CONFIG.publicKey,
      blockHeadless: true,
      limitRate: { id: 'vivek-portfolio-contact', throttle: 10000 },
    });
  }

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    contactStatus.classList.remove('is-error');

    if (honeypot.value) {
      contactForm.reset();
      contactStatus.textContent = 'Thanks, your message is ready.';
      return;
    }

    if (!emailJsReady) {
      contactStatus.classList.add('is-error');
      contactStatus.textContent = 'The form is not connected yet. Please email vivekdubey5960@gmail.com for now.';
      return;
    }

    submitButton.disabled = true;
    submitLabel.textContent = 'Sending…';
    contactStatus.textContent = 'Sending your message…';

    try {
      await window.emailjs.sendForm(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, contactForm);
      contactForm.reset();
      contactStatus.textContent = 'Thanks! Your message has been sent.';
    } catch {
      contactStatus.classList.add('is-error');
      contactStatus.textContent = 'The message could not be sent. Please try again or email me directly.';
    } finally {
      submitButton.disabled = false;
      submitLabel.textContent = 'Send message';
    }
  });
}
