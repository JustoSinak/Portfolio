/* ==========================================================
   Portfolio · Tcheumani Sinak Justo
   ========================================================== */
(function () {
    'use strict';

    const doc = document.documentElement;
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

    // Safe localStorage wrapper (can throw in private mode / file://)
    const store = {
        get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
    };

    /* ---------------------------------------------------------
       Translations
       --------------------------------------------------------- */
    const roles = {
        en: ['Full-Stack Developer', 'Laravel Specialist', 'Mobile Developer', 'Healthcare Software Builder', 'Blockchain Enthusiast'],
        fr: ['Développeur Full-Stack', 'Spécialiste Laravel', 'Développeur Mobile', 'Concepteur de logiciels de santé', 'Passionné de Blockchain']
    };
    const toastText = {
        en: { missing: 'Please fill in the required fields.', badEmail: 'Please enter a valid email address.', opening: 'Opening your email app…' },
        fr: { missing: 'Veuillez remplir les champs obligatoires.', badEmail: 'Veuillez saisir une adresse e-mail valide.', opening: 'Ouverture de votre application de messagerie…' }
    };
    let currentLang = 'en';

    function setLanguage(lang) {
        currentLang = lang === 'fr' ? 'fr' : 'en';
        doc.setAttribute('lang', currentLang);

        $$('[data-en][data-fr]').forEach(el => {
            const value = el.getAttribute('data-' + currentLang);
            if (value !== null) el.innerHTML = value;
        });
        $$('[data-en-ph][data-fr-ph]').forEach(el => {
            el.placeholder = el.getAttribute('data-' + currentLang + '-ph');
        });
        $$('.lang-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === currentLang);
        });

        document.title = currentLang === 'fr'
            ? 'Tcheumani Sinak Justo | Développeur Full-Stack'
            : 'Tcheumani Sinak Justo | Full-Stack Developer';

        store.set('preferredLanguage', currentLang);
        restartTyped();
    }

    function initLanguage() {
        $$('.lang-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.dataset.lang !== currentLang) setLanguage(btn.dataset.lang);
            });
        });
        const saved = store.get('preferredLanguage');
        const browser = (navigator.language || 'en').toLowerCase().startsWith('fr') ? 'fr' : 'en';
        setLanguage(saved || browser);
    }

    /* ---------------------------------------------------------
       Theme (light / dark)
       --------------------------------------------------------- */
    function applyTheme(theme) {
        doc.setAttribute('data-theme', theme);
        const icon = $('#themeToggle i');
        if (icon) icon.className = theme === 'dark' ? 'bx bx-sun' : 'bx bx-moon';
        const meta = $('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', theme === 'dark' ? '#07142e' : '#0a2a66');
    }

    function initTheme() {
        const saved = store.get('theme');
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        applyTheme(saved || (prefersDark ? 'dark' : 'light'));
        $('#themeToggle').addEventListener('click', () => {
            const next = doc.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            store.set('theme', next);
        });
    }

    /* ---------------------------------------------------------
       Typed role effect
       --------------------------------------------------------- */
    const typedEl = $('#typed');
    let typedTimer = null;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function restartTyped() {
        if (!typedEl) return;
        clearTimeout(typedTimer);
        const list = roles[currentLang];
        if (reduceMotion) { typedEl.textContent = list[0]; return; }

        let roleIndex = 0, charIndex = 0, deleting = false;
        typedEl.textContent = '';

        (function tick() {
            const word = list[roleIndex];
            charIndex += deleting ? -1 : 1;
            typedEl.textContent = word.slice(0, charIndex);

            let delay = deleting ? 35 : 70;
            if (!deleting && charIndex === word.length) { deleting = true; delay = 1600; }
            else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % list.length; delay = 350; }
            typedTimer = setTimeout(tick, delay);
        })();
    }

    /* ---------------------------------------------------------
       Header: sticky, scroll progress, active link, mobile menu
       --------------------------------------------------------- */
    function initHeader() {
        const header = $('#header');
        const progress = $('#scrollProgress');
        const navbar = $('#navbar');
        const menuBtn = $('#menuBtn');

        function onScroll() {
            const y = window.scrollY;
            header.classList.toggle('sticky', y > 60 || navbar.classList.contains('open'));
            const max = doc.scrollHeight - window.innerHeight;
            progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        function closeMenu() {
            navbar.classList.remove('open');
            menuBtn.setAttribute('aria-expanded', 'false');
            $('i', menuBtn).className = 'bx bx-menu';
            onScroll();
        }
        menuBtn.addEventListener('click', () => {
            const open = navbar.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', String(open));
            $('i', menuBtn).className = open ? 'bx bx-x' : 'bx bx-menu';
            if (open) header.classList.add('sticky'); else onScroll();
        });
        $$('a', navbar).forEach(a => a.addEventListener('click', closeMenu));
        document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

        // Scroll-spy
        const links = $$('a', navbar);
        const sections = $$('main section[id]');
        const spy = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const id = entry.target.id;
                links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(s => spy.observe(s));
    }

    /* ---------------------------------------------------------
       Reveal on scroll + animated counters
       --------------------------------------------------------- */
    function animateCounter(el) {
        const target = parseInt(el.dataset.target, 10) || 0;
        const suffix = el.dataset.suffix || '';
        if (reduceMotion) { el.textContent = target.toLocaleString('fr-FR') + suffix; return; }
        const duration = 1600;
        const start = performance.now();
        (function frame(now) {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased).toLocaleString('fr-FR') + (p === 1 ? suffix : '');
            if (p < 1) requestAnimationFrame(frame);
        })(start);
    }

    function initReveal() {
        const io = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                el.classList.add('visible');
                if (el.classList.contains('stat')) animateCounter($('.counter', el));
                obs.unobserve(el);
            });
        }, { threshold: 0.12 });

        $$('.reveal').forEach((el, i) => {
            // light stagger for siblings inside grids
            const siblings = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
            const idx = siblings.indexOf(el);
            if (idx > 0 && siblings.length > 2) el.style.transitionDelay = Math.min(idx * 80, 400) + 'ms';
            io.observe(el);
        });
    }

    /* ---------------------------------------------------------
       Project filters
       --------------------------------------------------------- */
    function initFilters() {
        const buttons = $$('.filter-btn');
        const cards = $$('#projectGrid .project-card');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                buttons.forEach(b => b.classList.toggle('active', b === btn));
                const filter = btn.dataset.filter;
                cards.forEach(card => {
                    const cats = (card.dataset.cat || '').split(' ');
                    const show = filter === 'all' || cats.includes(filter);
                    card.classList.toggle('hide', !show);
                    if (show) card.classList.add('visible');
                });
            });
        });
    }

    /* ---------------------------------------------------------
       Contact form (opens the visitor's email app)
       --------------------------------------------------------- */
    function initForm() {
        const form = $('#contactForm');
        const status = $('#formStatus');
        if (!form) return;

        form.addEventListener('submit', e => {
            e.preventDefault();
            const t = toastText[currentLang];
            const data = new FormData(form);
            const name = (data.get('name') || '').trim();
            const email = (data.get('email') || '').trim();
            const phone = (data.get('phone') || '').trim();
            const subject = (data.get('subject') || '').trim();
            const message = (data.get('message') || '').trim();

            $$('input, textarea', form).forEach(f => f.classList.remove('invalid'));
            let ok = true;
            ['name', 'email', 'subject', 'message'].forEach(n => {
                if (!(data.get(n) || '').trim()) { form.elements[n].classList.add('invalid'); ok = false; }
            });
            if (!ok) { status.textContent = t.missing; return; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                form.elements.email.classList.add('invalid');
                status.textContent = t.badEmail;
                return;
            }

            const body = message + '\n\n--\n' + name + '\n' + email + (phone ? '\n' + phone : '');
            const href = 'mailto:tcheumanisinakjusto@gmail.com'
                + '?subject=' + encodeURIComponent(subject)
                + '&body=' + encodeURIComponent(body);
            status.textContent = t.opening;
            window.location.href = href;
        });
    }

    /* ---------------------------------------------------------
       PDF export (native browser print dialog)
       --------------------------------------------------------- */
    window.downloadPortfolioAsPDF = function () {
        $$('.reveal').forEach(el => el.classList.add('visible'));
        $$('.counter').forEach(c => { c.textContent = (parseInt(c.dataset.target, 10) || 0).toLocaleString('fr-FR') + (c.dataset.suffix || ''); });
        window.print();
    };

    /* ---------------------------------------------------------
       Init
       --------------------------------------------------------- */
    document.addEventListener('DOMContentLoaded', () => {
        const year = $('#year');
        if (year) year.textContent = new Date().getFullYear();

        initTheme();
        initLanguage();
        initHeader();
        initReveal();
        initFilters();
        initForm();
    });
})();
