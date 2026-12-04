/* ==========================================================================
   AVERON GREEN POWER LLP — Core Interactions, Animations & Calculators
   Pure Vanilla JS (ES6+)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initScrollUI();
  initMobileDrawer();
  initScrollReveal();
  initCounters();
  initHeroTelemetry();
  initRoiCalculator();
  initTabs();
  initAccordions();
  initAmcToggle();
  initContactForm();
});

/* 1. Sticky Header Elevation, Scroll Progress Bar & Back-to-Top */
function initScrollUI() {
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.scroll-progress');
  const backToTop = document.querySelector('.fab--top');

  const onScroll = () => {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && maxScroll > 0) {
      progress.style.width = `${Math.min(100, (scrollY / maxScroll) * 100)}%`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 18);
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 420);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* 2. Mobile Navigation Drawer */
function initMobileDrawer() {
  const openBtn = document.querySelector('.menu-toggle');
  const drawer = document.querySelector('.mobile-drawer');
  if (!openBtn || !drawer) return;

  const closeBtn = drawer.querySelector('.mobile-drawer__close');
  const backdrop = drawer.querySelector('.mobile-drawer__backdrop');

  const toggle = (state) => {
    drawer.classList.toggle('open', state);
    document.body.style.overflow = state ? 'hidden' : '';
    openBtn.setAttribute('aria-expanded', String(state));
  };

  openBtn.addEventListener('click', () => toggle(true));
  if (closeBtn) closeBtn.addEventListener('click', () => toggle(false));
  if (backdrop) backdrop.addEventListener('click', () => toggle(false));
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => toggle(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) toggle(false);
  });
}

/* 3. Scroll Reveal Observer */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-delay');
          if (delay) entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/* 4. Animated Stat Counters */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const decimals = (el.getAttribute('data-decimals') || '0') * 1;
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = (target * eased).toFixed(decimals);
      el.innerHTML = `${prefix}${val}<span>${suffix}</span>`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((c) => observer.observe(c));
}

/* 5. Live Subtle Hero Telemetry Pulse */
function initHeroTelemetry() {
  const genEl = document.getElementById('hero-gen-kw');
  const prEl = document.getElementById('hero-pr-val');
  const bars = document.querySelectorAll('.telemetry-bar');
  if (!genEl || !prEl) return;

  const baseHeights = [24, 38, 55, 72, 86, 94, 98, 92, 80, 64, 44, 28];
  bars.forEach((b, i) => {
    b.style.height = `${baseHeights[i % baseHeights.length]}%`;
  });

  setInterval(() => {
    const kw = (1842 + (Math.random() * 28 - 14)).toFixed(1);
    const pr = (84.6 + (Math.random() * 0.6 - 0.3)).toFixed(1);
    genEl.textContent = `${kw} kW`;
    prEl.textContent = `${pr}%`;
    bars.forEach((b, i) => {
      const jitter = Math.round(Math.random() * 10 - 5);
      const h = Math.max(18, Math.min(100, baseHeights[i % baseHeights.length] + jitter));
      b.style.height = `${h}%`;
    });
  }, 2600);
}

/* 6. Interactive Solar Performance & ROI Calculator (Home Page) */
function initRoiCalculator() {
  const capInput = document.getElementById('calc-capacity');
  const prInput = document.getElementById('calc-pr');
  const tariffInput = document.getElementById('calc-tariff');
  if (!capInput || !prInput || !tariffInput) return;

  const capOut = document.getElementById('out-capacity');
  const prOut = document.getElementById('out-pr');
  const tariffOut = document.getElementById('out-tariff');
  const boostMwh = document.getElementById('res-mwh');
  const revenueEl = document.getElementById('res-revenue');
  const co2El = document.getElementById('res-co2');
  const targetPrEl = document.getElementById('res-target-pr');
  const typePills = document.querySelectorAll('.calc-pill');

  let plantFactor = 1.0; // 1.0 = Rooftop C&I, 1.08 = Ground-Mount Utility

  const recalc = () => {
    const capKw = parseFloat(capInput.value);
    const currentPr = parseFloat(prInput.value);
    const tariff = parseFloat(tariffInput.value);

    capOut.textContent = capKw >= 1000 ? `${(capKw / 1000).toFixed(1)} MW` : `${capKw} kW`;
    prOut.textContent = `${currentPr}%`;
    tariffOut.textContent = `₹${tariff.toFixed(1)} / kWh`;

    // Target PR with Averon AI + Preventive O&M (capped at 86%)
    const targetPr = Math.min(86, Math.max(currentPr + 4.5, 83.5));
    const prGainRatio = (targetPr - currentPr) / currentPr;

    // Avg specific yield in India ~ 1,480 kWh/kWp/yr scaled by plant type
    const baselineAnnualKwh = capKw * 1480 * plantFactor * (currentPr / 78);
    const extraKwh = Math.round(baselineAnnualKwh * prGainRatio);
    const extraMwh = (extraKwh / 1000).toFixed(1);
    const extraInrLakhs = ((extraKwh * tariff) / 100000).toFixed(2);
    const co2Tons = ((extraKwh * 0.82) / 1000).toFixed(1);

    if (targetPrEl) targetPrEl.textContent = `${targetPr.toFixed(1)}% (+${(targetPr - currentPr).toFixed(1)}%)`;
    if (boostMwh) boostMwh.textContent = `+${extraMwh} MWh / yr`;
    if (revenueEl) revenueEl.textContent = `₹${extraInrLakhs} Lakhs / yr`;
    if (co2El) co2El.textContent = `${co2Tons} Tonnes CO₂`;
  };

  [capInput, prInput, tariffInput].forEach((inp) => inp.addEventListener('input', recalc));
  typePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      typePills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      plantFactor = parseFloat(pill.dataset.factor || '1.0');
      recalc();
    });
  });

  recalc();
}

/* 7. Reusable Tabs Component */
function initTabs() {
  document.querySelectorAll('[data-tabs]').forEach((wrapper) => {
    const buttons = wrapper.querySelectorAll('.tab-btn');
    const panels = wrapper.querySelectorAll('.tab-panel');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        panels.forEach((p) => p.classList.toggle('active', p.getAttribute('data-panel') === target));
      });
    });
  });
}

/* 8. Accessible FAQ Accordions (responsive height sync on load & resize) */
function initAccordions() {
  const syncOpenHeights = () => {
    document.querySelectorAll('.faq-item.open .faq-body').forEach((body) => {
      body.style.maxHeight = `${body.scrollHeight}px`;
    });
  };

  document.querySelectorAll('.faq-item').forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const body = item.querySelector('.faq-body');
    if (!trigger || !body) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close sibling open items
      const parent = item.parentElement;
      if (parent) {
        parent.querySelectorAll('.faq-item.open').forEach((openItem) => {
          openItem.classList.remove('open');
          const b = openItem.querySelector('.faq-body');
          if (b) b.style.maxHeight = null;
        });
      }
      if (!isOpen) {
        item.classList.add('open');
        body.style.maxHeight = `${body.scrollHeight}px`;
      }
    });
  });

  syncOpenHeights();
  window.addEventListener('resize', syncOpenHeights);
}

/* 9. AMC Segment Switcher (Services Page) */
function initAmcToggle() {
  const btns = document.querySelectorAll('[data-amc-segment]');
  if (!btns.length) return;

  const prices = {
    ci: ['Custom / kW', '₹420', '₹680'],
    utility: ['Custom / MW', '₹3.2L', '₹4.9L']
  };
  const units = {
    ci: ['per plant / year', '/ kWp / year', '/ kWp / year'],
    utility: ['per MW / year', '/ MWp / year', '/ MWp / year']
  };

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const seg = btn.getAttribute('data-amc-segment');
      btns.forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('[data-amc-price]').forEach((el, idx) => {
        el.innerHTML = `${prices[seg][idx]} <small>${units[seg][idx]}</small>`;
      });
    });
  });
}

/* 10. Contact Form Pre-Fill & Validation + Toast */
function initContactForm() {
  const form = document.getElementById('averon-contact-form');
  if (!form) return;

  // Check URL parameters (e.g., ?plan=Comprehensive%20AMC)
  const params = new URLSearchParams(window.location.search);
  const serviceParam = params.get('service') || params.get('plan');
  const serviceSelect = document.getElementById('field-service');
  if (serviceParam && serviceSelect) {
    Array.from(serviceSelect.options).forEach((opt) => {
      if (opt.value.toLowerCase().includes(serviceParam.toLowerCase())) {
        serviceSelect.value = opt.value;
      }
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#field-name')?.value.trim();
    const phone = form.querySelector('#field-phone')?.value.trim();

    if (!name || !phone) {
      showToast('Please enter your name and phone number so our O&M team can reach you.');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Submitting Request...';

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
      form.reset();
      const successBox = document.getElementById('form-success');
      if (successBox) {
        successBox.style.display = 'flex';
      }
      showToast(`Thank you, ${name}! Our Solar O&M engineer will call you within 2 business hours.`);
    }, 650);
  });
}

function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7ED321" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg><span>${message}</span>`;
  requestAnimationFrame(() => toast.classList.add('show'));
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 4800);
}
window.showAveronToast = showToast;
