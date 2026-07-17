document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Scroll progress: fills the rail / mobile bar ---------- */
  const railFill = document.getElementById('railFill');
  const mbarFill = document.getElementById('mbarFill');

  function updateProgress(){
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    if (railFill) railFill.style.strokeDashoffset = String(100 - pct);
    if (mbarFill) mbarFill.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- Section reveal + active nav / rail node ---------- */
  const sections = document.querySelectorAll('.section');
  const railNodes = document.querySelectorAll('.rail__node');
  const topnavLinks = document.querySelectorAll('.topnav a');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    });
  }, { threshold: 0.12 });
  sections.forEach(sec => revealObserver.observe(sec));

  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        railNodes.forEach(n => n.classList.toggle('is-active', n.dataset.target === id));
        topnavLinks.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + id));
      }
    });
  }, { threshold: 0.5, rootMargin: '-40% 0px -40% 0px' });
  sections.forEach(sec => activeObserver.observe(sec));

  /* ---------- Rail node click-to-scroll ---------- */
  railNodes.forEach(node => {
    node.addEventListener('click', () => {
      const target = document.getElementById(node.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const duration = 1200;
      const start = performance.now();
      function step(now){
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target).toLocaleString('en-US');
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => countObserver.observe(el));

  /* ---------- Business model tabs ---------- */
  const tabBtns = document.querySelectorAll('.tabs__btn');
  const tabPanels = document.querySelectorAll('.tabs__panel');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
      tabPanels.forEach(p => p.classList.toggle('is-active', p.dataset.panel === target));
    });
  });

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.getElementById('menuBtn');
  const topnav = document.getElementById('topnav');
  if (menuBtn && topnav) {
    menuBtn.addEventListener('click', () => {
      const open = topnav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    topnav.querySelectorAll('[data-close]').forEach(link => {
      link.addEventListener('click', () => {
        topnav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- History timeline (accordion) ---------- */
  document.querySelectorAll('.timeline__head').forEach(head => {
    head.addEventListener('click', () => {
      const item = head.closest('.timeline__item');
      const isOpen = item.classList.toggle('is-open');
      head.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });

  /* ---------- Growth chart: animate bars in, click for caption ---------- */
  const chartBars = document.querySelectorAll('.chart__bar');
  const chartCaption = document.getElementById('chartCaption');
  const maxVal = Math.max(...Array.from(chartBars).map(b => parseFloat(b.dataset.value)));

  const chartObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      chartBars.forEach(bar => {
        const val = parseFloat(bar.dataset.value);
        const pct = (val / maxVal) * 100;
        requestAnimationFrame(() => { bar.style.setProperty('--h', pct + '%'); });
        const valEl = bar.querySelector('.chart__val');
        if (valEl) valEl.textContent = '€' + val.toLocaleString('en-US') + 'B';
      });
      chartObserver.disconnect();
    });
  }, { threshold: 0.3 });
  const chartEl = document.getElementById('growthChart');
  if (chartEl) chartObserver.observe(chartEl);

  chartBars.forEach(bar => {
    bar.addEventListener('click', () => {
      chartBars.forEach(b => b.classList.remove('is-active'));
      bar.classList.add('is-active');
      const yr = bar.dataset.year;
      const val = bar.dataset.value;
      if (chartCaption) {
        chartCaption.textContent = `FY${yr}: €${Number(val).toLocaleString('en-US')} billion processed — sourced from Adyen's own annual reports and shareholder letters.`;
      }
    });
  });

  /* ---------- Client segment filter ---------- */
  const chips = document.querySelectorAll('.clientfilter .chip');
  const clients = document.querySelectorAll('.clientfilter .client');
  const clientEmpty = document.getElementById('clientEmpty');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.toggle('is-active', c === chip));
      const segment = chip.dataset.segment;
      let visibleCount = 0;
      clients.forEach(client => {
        const show = segment === 'all' || client.dataset.segment === segment;
        client.classList.toggle('is-hidden', !show);
        if (show) visibleCount++;
      });
      if (clientEmpty) clientEmpty.hidden = visibleCount !== 0;
    });
  });

  /* ---------- Glossary popovers ---------- */
  const glossary = {
    acquirer: "The bank that holds a merchant's account and submits its card transactions to card networks for authorization and settlement. Adyen is unusual in being its own acquirer rather than routing through a third-party bank.",
    gateway: "The software layer that securely captures and encrypts payment details at checkout, then passes them into the processing chain.",
    interchange: "A fee, usually a small percentage of the transaction, paid to the shopper's card-issuing bank on every card payment. The acquirer collects it from the merchant and passes it upstream.",
    scheme: "A smaller fee paid to the card network itself (Visa, Mastercard, etc.) for using their rails, on top of the interchange fee.",
    fullstack: "A payments company that owns the gateway, the risk engine, and the acquiring license itself — instead of stitching together separate vendors for each layer.",
    takerate: "The percentage of processed volume a payments company keeps as its own net revenue, after passing through interchange and scheme fees to banks and card networks.",
    ebitda: "Earnings before interest, tax, depreciation and amortization, shown as a percentage of net revenue — a common profitability yardstick for capital-intensive tech and payments businesses."
  };

  const gpop = document.getElementById('gpop');
  const gpopText = document.getElementById('gpopText');
  const gpopClose = document.getElementById('gpopClose');

  function showGpop(anchorEl, term) {
    if (!gpop || !gpopText) return;
    gpopText.textContent = glossary[term] || 'Definition not available.';
    gpop.hidden = false;
    const rect = anchorEl.getBoundingClientRect();
    const top = window.scrollY + rect.bottom + 8;
    let left = window.scrollX + rect.left;
    const maxLeft = window.scrollX + document.documentElement.clientWidth - 300;
    if (left > maxLeft) left = Math.max(12, maxLeft);
    gpop.style.top = top + 'px';
    gpop.style.left = left + 'px';
  }
  function hideGpop(){ if (gpop) gpop.hidden = true; }

  document.querySelectorAll('.gterm').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const term = btn.dataset.term;
      if (gpop && !gpop.hidden && gpop.dataset.openFor === term) { hideGpop(); return; }
      showGpop(btn, term);
      if (gpop) gpop.dataset.openFor = term;
    });
  });
  if (gpopClose) gpopClose.addEventListener('click', hideGpop);
  document.addEventListener('click', (e) => {
    if (gpop && !gpop.hidden && !gpop.contains(e.target)) hideGpop();
  });
  window.addEventListener('scroll', hideGpop, { passive: true });

  /* ---------- Quiz ---------- */
  const quizQuestions = document.querySelectorAll('.quiz__q');
  const scoreVal = document.getElementById('scoreVal');
  const quizReset = document.getElementById('quizReset');
  let score = 0;

  function wireQuizQuestion(q) {
    const opts = q.querySelectorAll('.quiz__opt');
    const feedback = q.querySelector('.quiz__feedback');
    opts.forEach(opt => {
      opt.addEventListener('click', () => {
        if (q.dataset.answered === 'true') return;
        q.dataset.answered = 'true';
        const correct = opt.hasAttribute('data-correct');
        opts.forEach(o => {
          o.disabled = true;
          if (o.hasAttribute('data-correct')) o.classList.add('is-correct');
        });
        if (!correct) opt.classList.add('is-wrong');
        if (feedback) feedback.textContent = correct ? 'Correct.' : 'Not quite — the right answer is highlighted above.';
        if (correct) {
          score++;
          if (scoreVal) scoreVal.textContent = String(score);
        }
      });
    });
  }
  quizQuestions.forEach(wireQuizQuestion);

  if (quizReset) {
    quizReset.addEventListener('click', () => {
      score = 0;
      if (scoreVal) scoreVal.textContent = '0';
      quizQuestions.forEach(q => {
        q.dataset.answered = 'false';
        q.querySelectorAll('.quiz__opt').forEach(o => {
          o.disabled = false;
          o.classList.remove('is-correct', 'is-wrong');
        });
        const feedback = q.querySelector('.quiz__feedback');
        if (feedback) feedback.textContent = '';
      });
    });
  }

});
