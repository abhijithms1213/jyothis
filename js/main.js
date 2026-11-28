(() => {
    const header = document.querySelector('.site-header');
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('nav');

    // ---- Header: border/shadow once scrolled ----
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // ---- Mobile menu ----
    const setMenu = (open) => {
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

    document.addEventListener('click', (e) => {
        if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
    });

    // ---- Gentle reveal on scroll ----
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        revealEls.forEach((el, i) => {
            if (el.classList.contains('card')) el.style.setProperty('--d', (i % 2) * 0.08 + 's');
        });
        const io = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
                if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach((el) => io.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('in'));
    }

    // ---- Footer year ----
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    // ---- Login (demo only: runs in the browser, not real security) ----
    const USER = 'admin';
    const PASS = '1234';
    const KEY = 'jss_logged_in';

    const loginBtn = document.getElementById('loginBtn');
    const dialog = document.getElementById('loginDialog');
    const form = document.getElementById('loginForm');
    const closeBtn = document.getElementById('loginClose');
    const errorEl = document.getElementById('loginError');
    const profile = document.getElementById('profile');
    const authLinks = document.querySelectorAll('.auth-only');
    const loginLabel = loginBtn.querySelector('span');

    const getAuth = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };
    const setAuth = (v) => { try { v ? sessionStorage.setItem(KEY, '1') : sessionStorage.removeItem(KEY); } catch { } };

    let qrDone = false;
    const buildQR = () => {
        if (qrDone || typeof QRCode === 'undefined') return;
        const el = document.getElementById('qrcode');
        // Set data-url on #qrcode to point at your live site; defaults to this page.
        const url = el.dataset.url || window.location.href.split('#')[0];
        new QRCode(el, { text: url, width: 150, height: 150, colorDark: '#17212b', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
        qrDone = true;
    };

    const render = (loggedIn) => {
        profile.hidden = !loggedIn;
        authLinks.forEach((a) => { a.hidden = !loggedIn; });
        loginLabel.textContent = loggedIn ? 'Logout' : 'Login';
        if (loggedIn) buildQR();
    };

    render(getAuth());

    loginBtn.addEventListener('click', () => {
        if (getAuth()) {
            setAuth(false);
            render(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            form.reset();
            errorEl.textContent = '';
            dialog.showModal();
            document.getElementById('username').focus();
        }
    });

    closeBtn.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); }); // click on backdrop

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const u = form.username.value.trim();
        const p = form.password.value;
        if (u === USER && p === PASS) {
            setAuth(true);
            dialog.close();
            render(true);
            setMenu(false);
            requestAnimationFrame(() => profile.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        } else {
            errorEl.textContent = 'Wrong username or password. Try again.';
            errorEl.classList.remove('shake');
            void errorEl.offsetWidth;
            errorEl.classList.add('shake');
        }
    });
})();