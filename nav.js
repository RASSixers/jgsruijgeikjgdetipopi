// Navbar Injection Script

// Google Analytics 4 (site-wide — covers every page that loads nav.js)
(function () {
    try {
        var GA_ID = 'G-T1V9Q0MNEM';
        if (window.__shGaLoaded) return;
        window.__shGaLoaded = true;
        // Avoid double-loading if a page already inlined the same tag
        if (document.querySelector('script[src*="googletagmanager.com/gtag/js?id=' + GA_ID + '"]')) {
            window.dataLayer = window.dataLayer || [];
            if (typeof window.gtag !== 'function') {
                window.gtag = function () { window.dataLayer.push(arguments); };
            }
            return;
        }
        window.dataLayer = window.dataLayer || [];
        function gtag(){ window.dataLayer.push(arguments); }
        window.gtag = gtag;
        gtag('js', new Date());
        gtag('config', GA_ID, { send_page_view: true });
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
        (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
})();

// Google AdSense (backup for SPA routes like /article/slug)
(function () {
    try {
        if (document.querySelector('script[src*="adsbygoogle.js"]')) return;
        if (document.getElementById('sixers-adsbygoogle')) return;
        var s = document.createElement('script');
        s.id = 'sixers-adsbygoogle';
        s.async = true;
        s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8046070602394287';
        s.crossOrigin = 'anonymous';
        (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
})();



// === THEME INIT (anti-flash) ===
// Runs immediately so the theme applies before first paint.
// Saved choice wins; otherwise follow the system preference. Nothing is
// written to localStorage until the user actually toggles.
(function() {
    var theme = 'light';
    try {
        var saved = localStorage.getItem('theme');
        if (saved === 'navy' || saved === 'blue' || saved === 'blue-mode') saved = 'dark';
        if (saved === 'dark' || saved === 'light') {
            theme = saved;
        }
    } catch (e) {}
    try {
        var root = document.documentElement;
        root.classList.toggle('dark-mode', theme === 'dark');
        root.classList.remove('navy-mode');
        root.setAttribute('data-theme', theme);
        root.style.colorScheme = theme;
        // Critical background so there's no white/black flash before CSS loads.
        root.style.background = theme === 'dark' ? '#101214' : '#ffffff';
    } catch (e) {}
    // Load theme + navbar styles now, not on DOMContentLoaded, so they are
    // in place before the page paints.
    try {
        var head = document.head || document.documentElement;
        if (!document.getElementById('site-theme-css')) {
            var tlink = document.createElement('link');
            tlink.id = 'site-theme-css';
            tlink.rel = 'stylesheet';
            tlink.href = '/theme.css';
            head.appendChild(tlink);
        }
        if (!document.getElementById('navbar-styles')) {
            var nlink = document.createElement('link');
            nlink.id = 'navbar-styles';
            nlink.rel = 'stylesheet';
            nlink.href = '/navbar-styles.css';
            head.appendChild(nlink);
        }
        if (!document.getElementById('nav-anti-flash-style')) {
            var s = document.createElement('style');
            s.id = 'nav-anti-flash-style';
            s.textContent = 'body{padding-top:64px!important;}@media(max-width:480px){body{padding-top:60px!important;}}.navbar{min-height:64px;}';
            head.appendChild(s);
        }
    } catch (e) {}
})();

// Early stub so the Google button never silently does nothing
window.__sixersGoogleSignIn = function () {
    alert('Sign-in is still loading. Please wait a second and try again.');
    return false;
};


document.addEventListener('DOMContentLoaded', function() {
    // Early sign-in opener (works as soon as modal HTML is in the page)
    window.openAuthModal = function openAuthModal() {
        try {
            var m = document.getElementById('authModalOverlay');
            if (!m) {
                console.error('[SixersAuth] auth modal missing');
                return;
            }
            m.classList.add('active');
            document.body.style.overflow = 'hidden';
            document.querySelectorAll('.auth-modal-tab').forEach(function (t) {
                var isLogin = t.getAttribute('data-tab') === 'login';
                t.classList.toggle('active', isLogin);
                t.style.display = 'block';
            });
            var lf = document.getElementById('navLoginForm');
            var rf = document.getElementById('navRegisterForm');
            var ff = document.getElementById('navForgotForm');
            var pf = document.getElementById('navProfileForm');
            if (lf) lf.style.display = 'block';
            if (rf) rf.style.display = 'none';
            if (ff) ff.style.display = 'none';
            if (pf) pf.style.display = 'none';
            var title = document.querySelector('.auth-modal-title');
            if (title) title.textContent = 'Sixers Hoops';
            var am = document.getElementById('navAuthMessage');
            if (am) { am.className = 'auth-message'; am.textContent = ''; }
        } catch (err) {
            console.error('[SixersAuth] openAuthModal', err);
        }
    };
    window.closeAuthModal = function closeAuthModal() {
        try {
            var m = document.getElementById('authModalOverlay');
            if (m) m.classList.remove('active');
            document.body.style.overflow = '';
            var am = document.getElementById('navAuthMessage');
            if (am) { am.className = 'auth-message'; am.textContent = ''; }
            document.querySelectorAll('.auth-modal-tab').forEach(function (t) { t.style.display = 'block'; });
            ['navLoginForm','navRegisterForm','navForgotForm','navProfileForm'].forEach(function (id) {
                var el = document.getElementById(id);
                if (el && el.reset) el.reset();
            });
            var title = document.querySelector('.auth-modal-title');
            if (title) title.textContent = 'Sixers Hoops';
        } catch (err) { console.warn('closeAuthModal', err); }
    };

    // Add Navbar Styles if not present
    if (!document.getElementById('navbar-styles')) {
        const link = document.createElement('link');
        link.id = 'navbar-styles';
        link.rel = 'stylesheet';
        link.href = '/navbar-styles.css';
        document.head.appendChild(link);
    }
    if (!document.getElementById('site-theme-css')) {
        const tlink = document.createElement('link');
        tlink.id = 'site-theme-css';
        tlink.rel = 'stylesheet';
        tlink.href = '/theme.css';
        document.head.appendChild(tlink);
    }

    // Add Google Fonts if not present (Lexend matches homepage)
    if (!document.getElementById('nav-google-fonts')) {
        const preconnect1 = document.createElement('link');
        preconnect1.rel = 'preconnect';
        preconnect1.href = 'https://fonts.googleapis.com';
        document.head.appendChild(preconnect1);

        const preconnect2 = document.createElement('link');
        preconnect2.rel = 'preconnect';
        preconnect2.href = 'https://fonts.gstatic.com';
        preconnect2.crossOrigin = '';
        document.head.appendChild(preconnect2);

        const link = document.createElement('link');
        link.id = 'nav-google-fonts';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700;800;900&display=swap';
        document.head.appendChild(link);
    }

    // Add Tailwind CSS if not present
    if (typeof tailwind === 'undefined' && !document.getElementById('nav-tailwind-cdn')) {
        const script = document.createElement('script');
        script.id = 'nav-tailwind-cdn';
        script.src = 'https://cdn.tailwindcss.com';
        script.onload = () => {
            if (window.tailwind) {
                tailwind.config = {
                    theme: {
                        extend: {
                            colors: {
                                border: "hsl(214.3 31.8% 91.4%)",
                                input: "hsl(214.3 31.8% 91.4%)",
                                ring: "hsl(222.2 84% 4.9%)",
                                background: "hsl(0 0% 100%)",
                                foreground: "hsl(222.2 84% 4.9%)",
                                primary: {
                                    DEFAULT: "hsl(222.2 47.4% 11.2%)",
                                    foreground: "hsl(210 40% 98%)",
                                },
                                secondary: {
                                    DEFAULT: "hsl(210 40% 96.1%)",
                                    foreground: "hsl(222.2 47.4% 11.2%)",
                                },
                                muted: {
                                    DEFAULT: "hsl(210 40% 96.1%)",
                                    foreground: "hsl(215.4 16.3% 46.9%)",
                                },
                                accent: {
                                    DEFAULT: "hsl(210 40% 96.1%)",
                                    foreground: "hsl(222.2 47.4% 11.2%)",
                                },
                                card: {
                                    DEFAULT: "hsl(0 0% 100%)",
                                    foreground: "hsl(222.2 84% 4.9%)",
                                },
                            }
                        }
                    }
                };
            }
        };
        document.head.appendChild(script);
    } else if (window.tailwind && !tailwind.config?.theme?.extend?.colors?.primary) {
        const existingConfig = tailwind.config || {};
        tailwind.config = {
            ...existingConfig,
            theme: {
                ...(existingConfig.theme || {}),
                extend: {
                    ...(existingConfig.theme?.extend || {}),
                    colors: {
                        ...(existingConfig.theme?.extend?.colors || {}),
                        border: "hsl(214.3 31.8% 91.4%)",
                        primary: {
                            DEFAULT: "hsl(222.2 47.4% 11.2%)",
                            foreground: "hsl(210 40% 98%)",
                        },
                    }
                }
            }
        };
    }

    // Add Firebase SDKs if not present
    if (!document.getElementById('sixers-engagement-js')) {
        const eng = document.createElement('script');
        eng.id = 'sixers-engagement-js';
        eng.src = '/js/engagement.js';
        document.head.appendChild(eng);
    }
    if (!document.getElementById('firebase-app-sdk')) {
        const scripts = [
            { id: 'firebase-app-sdk', src: 'https://www.gstatic.com/firebasejs/9.6.1/firebase-app-compat.js' },
            { id: 'firebase-auth-sdk', src: 'https://www.gstatic.com/firebasejs/9.6.1/firebase-auth-compat.js' },
            { id: 'firebase-firestore-sdk', src: 'https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore-compat.js' },
            { id: 'firebase-storage-sdk', src: 'https://www.gstatic.com/firebasejs/9.6.1/firebase-storage-compat.js' }
        ];
        
        scripts.forEach(s => {
            const script = document.createElement('script');
            script.id = s.id;
            script.src = s.src;
            script.async = false;
            document.head.appendChild(script);
        });
    }

    const navbarHTML = `
    <nav class="navbar">
        <div class="nav-left">
            <button class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Open menu">
                <span></span>
                <span></span>
                <span></span>
            </button>
            <a href="/" class="nav-brand">
                <img src="/favicon.ico" alt="SixersHoops" class="nav-logo">
                <span class="brand-name">Sixers<span class="brand-hoops">Hoops</span></span>
            </a>
        </div>

        <ul class="nav-menu">
            <li class="nav-item"><a href="/" class="nav-link">Home</a></li>
            <li class="nav-item"><a href="/community" class="nav-link">Community</a></li>
            <li class="nav-item"><a href="/nba-trade-machine" class="nav-link">Trade Machine</a></li>
            <li class="nav-item"><a href="/pickem" class="nav-link">Pick'em</a></li>
            <li class="nav-item dropdown">
                <button class="dropdown-toggle">Team Hub</button>
                <div class="dropdown-menu">
                    <a href="https://sixershoops.com/roster" class="dropdown-item">Roster</a>
                    <a href="https://sixershoops.com/sixers-depth-chart" class="dropdown-item">Depth Chart</a>
                    <a href="https://sixershoops.com/standings" class="dropdown-item">NBA Standings</a>
                    <a href="https://sixershoops.com/salary" class="dropdown-item">Salary Breakdown</a>
                    <a href="https://sixershoops.com/future-draft-picks" class="dropdown-item">Draft Picks</a>
                </div>
            </li>
            <li class="nav-item"><a href="https://sixershoops.com/schedule" class="nav-link">Schedule</a></li>
        </ul>

        <div class="nav-icons">
            <div id="authNavContainer">
                <button type="button" class="auth-nav-btn" id="navSignInBtn" onclick="window.openAuthModal && window.openAuthModal(); return false;">Sign In</button>
            </div>
            <button class="icon-btn theme-toggle" id="themeToggle" aria-label="Toggle light and dark mode" title="Theme">
                <svg class="sun-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="5"></circle>
                    <line x1="12" y1="1" x2="12" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="23"></line>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                    <line x1="1" y1="12" x2="3" y2="12"></line>
                    <line x1="21" y1="12" x2="23" y2="12"></line>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                </svg>
                <svg class="moon-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: none;">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>
            </button>
        </div>
        <style>
            .notification-item {
                padding: 12px 16px;
                border-bottom: 1px solid #f1f5f9;
                transition: background 0.2s;
                cursor: pointer;
            }
            .notification-item:hover {
                background: #f8fafc;
            }
            .notification-item.unread {
                background: #eff6ff;
            }
            .notification-item.unread:hover {
                background: #e0f2fe;
            }
            #nav-notif-badge {
                z-index: 50;
                box-shadow: 0 0 0 2px #fff;
                display: flex;
                align-items: center;
                justify-content: center;
                line-height: 1;
            }

            .auth-divider {
                display: flex;
                align-items: center;
                margin: 1.1rem 0;
                color: #94a3b8;
                font-size: 0.75rem;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.08em;
            }
            .auth-divider::before,
            .auth-divider::after {
                content: '';
                flex: 1;
                height: 1px;
                background: #e2e8f0;
            }
            .auth-divider span { padding: 0 0.75rem; }
            .auth-google-btn {
                width: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 0.6rem;
                padding: 0.7rem 1rem;
                background: #fff;
                border: 2px solid #94a3b8;
                border-radius: 8px;
                outline: 2px solid transparent;
                outline-offset: 0;
                font-family: inherit;
                font-size: 0.88rem;
                font-weight: 600;
                color: #1e293b;
                cursor: pointer;
                transition: background 0.15s, border-color 0.15s, box-shadow 0.15s, outline-color 0.15s;
                position: relative;
                z-index: 2;
                pointer-events: auto;
            }
            .auth-google-btn svg { pointer-events: none; flex-shrink: 0; }
            .auth-google-btn:hover {
                background: #f8fafc;
                border-color: #006BB6;
                outline-color: rgba(0,107,182,0.25);
                box-shadow: 0 1px 4px rgba(0,107,182,0.12);
            }
            .auth-google-btn:focus-visible {
                outline: 2px solid #006BB6;
                outline-offset: 2px;
                border-color: #006BB6;
            }
            :root.dark-mode .auth-google-btn {
                background: #1e293b;
                border-color: #64748b;
                color: #e2e8f0;
            }
            :root.dark-mode .auth-google-btn:hover {
                background: #334155;
                border-color: #4da8ff;
                outline-color: rgba(77,168,255,0.3);
            }
            :root.dark-mode .auth-google-btn:focus-visible {
                outline-color: #4da8ff;
                border-color: #4da8ff;
            }
            .auth-agree-row {
                display: flex;
                align-items: flex-start;
                gap: 0.55rem;
                margin: 0.85rem 0 1rem;
                font-size: 0.78rem;
                line-height: 1.45;
                color: #64748b;
            }
            .auth-agree-row input[type="checkbox"] {
                margin-top: 0.15rem;
                flex-shrink: 0;
                width: 15px;
                height: 15px;
                accent-color: #006BB6;
                cursor: pointer;
            }
            .auth-agree-row label { cursor: pointer; }
            .auth-agree-row a {
                color: #006BB6;
                font-weight: 600;
                text-decoration: underline;
                text-underline-offset: 2px;
            }
            .auth-agree-row a:hover { color: #004a8f; }
            :root.dark-mode .auth-agree-row { color: #94a3b8; }
            :root.dark-mode .auth-agree-row a { color: #4da8ff; }
            :root.dark-mode .auth-agree-row a:hover { color: #7cc4ff; }
            .policy-popup-overlay {
                position: fixed;
                inset: 0;
                background: rgba(15,23,42,0.55);
                z-index: 10060;
                display: none;
                align-items: center;
                justify-content: center;
                padding: 1rem;
            }
            .policy-popup-overlay.open { display: flex; }
            .policy-popup {
                background: #fff;
                border-radius: 14px;
                width: min(640px, 100%);
                max-height: min(80vh, 720px);
                overflow: hidden;
                display: flex;
                flex-direction: column;
                box-shadow: 0 25px 60px rgba(0,0,0,0.28);
                font-family: Lexend, system-ui, sans-serif;
            }
            :root.dark-mode .policy-popup { background: #12141c; color: #e8eaf0; }
            .policy-popup-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 0.9rem 1.1rem;
                border-bottom: 1px solid #e2e8f0;
                font-weight: 800;
                font-size: 1rem;
            }
            :root.dark-mode .policy-popup-head { border-bottom-color: #2a2f3a; }
            .policy-popup-close {
                border: none;
                background: transparent;
                font-size: 1.4rem;
                cursor: pointer;
                color: #64748b;
                line-height: 1;
            }
            .policy-popup-body {
                overflow: auto;
                padding: 1rem 1.15rem 1.25rem;
                font-size: 0.88rem;
                line-height: 1.6;
                color: #334155;
            }
            :root.dark-mode .policy-popup-body { color: #cbd5e1; }
            .policy-popup-body iframe {
                width: 100%;
                height: min(60vh, 520px);
                border: 0;
                border-radius: 8px;
                background: #f8fafc;
            }
            :root.dark-mode .auth-divider::before,
            :root.dark-mode .auth-divider::after { background: #334155; }
        </style>
    </nav>

    <div class="mobile-menu" id="mobileMenu">
        <div class="mobile-menu-panel">
            <p class="mobile-menu-label">Navigate</p>
            <a href="/" class="mobile-nav-link">Home</a>
            <a href="/community" class="mobile-nav-link">Community</a>
            <a href="/pickem" class="mobile-nav-link">Pick'em</a>
            <a href="https://sixershoops.com/schedule" class="mobile-nav-link">Schedule</a>

            <p class="mobile-menu-label">Team Hub</p>
            <a href="https://sixershoops.com/roster" class="mobile-nav-link">Roster</a>
            <a href="https://sixershoops.com/sixers-depth-chart" class="mobile-nav-link">Depth Chart</a>
            <a href="https://sixershoops.com/standings" class="mobile-nav-link">NBA Standings</a>
            <a href="https://sixershoops.com/salary" class="mobile-nav-link">Salary Breakdown</a>
            <a href="https://sixershoops.com/future-draft-picks" class="mobile-nav-link">Draft Picks</a>

            <p class="mobile-menu-label">Site</p>
            <a href="/nba-trade-machine" class="mobile-nav-link">Trade Machine</a>
        </div>
    </div>

    <!-- Auth Modal -->
    <div class="auth-modal-overlay" id="authModalOverlay">
        <div class="auth-modal">
            <button class="auth-modal-close" id="authModalClose" aria-label="Close">×</button>
            <div class="auth-modal-header">
                <h2 class="auth-modal-title">Sixers Hoops</h2>
            </div>
            <div class="auth-modal-tabs">
                <button class="auth-modal-tab active" data-tab="login">Login</button>
                <button class="auth-modal-tab" data-tab="register">Sign Up</button>
            </div>
            <div class="auth-modal-content">
                <div id="navAuthMessage" class="auth-message"></div>

                <!-- Login Form -->
                <form id="navLoginForm" novalidate>
                    <div class="auth-form-group">
                        <label class="auth-label" for="navLoginEmail">Email</label>
                        <div class="auth-input-wrap">
                            <input type="email" class="auth-input" id="navLoginEmail" required autocomplete="email" placeholder="name@example.com">
                        </div>
                    </div>
                    <div class="auth-form-group">
                        <label class="auth-label" for="navLoginPassword">Password</label>
                        <div class="auth-input-wrap">
                            <input type="password" class="auth-input" id="navLoginPassword" required autocomplete="current-password" placeholder="••••••••">
                            <button type="button" class="auth-pw-toggle" data-target="navLoginPassword" aria-label="Show password">Show</button>
                        </div>
                    </div>
                    <div class="auth-row-between">
                        <label class="auth-remember">
                            <input type="checkbox" id="navRememberMe">
                            <span>Remember me</span>
                        </label>
                        <a href="#" id="forgotPasswordLink" class="auth-helper-link">Forgot password?</a>
                    </div>
                    <button type="submit" class="auth-submit-btn">Sign In</button>
                    <div class="auth-divider"><span>or</span></div>
                    <button type="button" class="auth-google-btn" id="navGoogleSignInBtn" onclick="window.__sixersGoogleSignIn && window.__sixersGoogleSignIn(false); return false;">
                        <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/><path fill="none" d="M0 0h48v48H0z"/></svg>
                        Continue with Google
                    </button>
                    <div class="auth-switch">Don't have an account? <a href="#" data-tab-switch="register">Create one</a></div>
                </form>

                <!-- Forgot Password Form -->
                <form id="navForgotForm" style="display: none;" novalidate>
                    <p class="auth-helper-text">Enter your email and we'll send you a link to reset your password.</p>
                    <div class="auth-form-group">
                        <label class="auth-label" for="navForgotEmail">Email address</label>
                        <div class="auth-input-wrap">
                            <input type="email" class="auth-input" id="navForgotEmail" required placeholder="name@example.com">
                        </div>
                    </div>
                    <button type="submit" class="auth-submit-btn">Send reset link</button>
                    <div class="auth-switch"><a href="#" id="backToLoginLink" class="auth-back-link">&larr; Back to login</a></div>
                </form>

                <!-- Profile Form -->
                <form id="navProfileForm" style="display: none;">
                    <div id="navProfilePreview" style="display:flex;align-items:center;gap:1rem;background:#f6f8fb;border:1px solid rgba(13,15,26,0.08);border-radius:10px;padding:1rem 1.25rem;margin-bottom:1.5rem;">
                        <div style="position:relative;flex-shrink:0;">
                            <div id="navProfileAvatarPreview" style="width:56px;height:56px;border-radius:50%;background:#001a57;display:flex;align-items:center;justify-content:center;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:1.4rem;color:white;overflow:hidden;border:3px solid rgba(0,107,182,0.3);">
                                <span id="navProfileInitialPreview">?</span>
                            </div>
                        </div>
                        <div style="flex:1;min-width:0;">
                            <div id="navProfileNamePreview" style="font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:1.1rem;color:#001a57;letter-spacing:0.03em;">—</div>
                            <div id="navProfileEmailPreview" style="font-size:0.78rem;color:#64748b;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></div>
                            <div style="display:flex;align-items:center;gap:4px;margin-top:4px;">
                                <div style="width:6px;height:6px;border-radius:50%;background:#22c55e;"></div>
                                <span style="font-size:0.7rem;color:#64748b;font-weight:600;">Sixers Hoops Member</span>
                            </div>
                        </div>
                    </div>

                    <div class="auth-form-group">
                        <label class="auth-label">Display Name (Max 12 chars)</label>
                        <input type="text" class="auth-input" id="navProfileName" required maxlength="12">
                    </div>

                    <div class="auth-form-group">
                        <div style="display:flex;align-items:center;gap:0.5rem;padding:0.5rem 0;">
                            <div class="nav-avatar-opt" data-color="#001a57" data-label="Navy" style="width:34px;height:34px;border-radius:50%;background:#001a57;cursor:pointer;border:2px solid transparent;display:flex;align-items:center;justify-content:center;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:0.85rem;color:white;flex-shrink:0;transition:border-color 0.15s,transform 0.15s;" title="Navy">S</div>
                            <div class="nav-avatar-opt" data-color="#006BB6" data-label="Blue" style="width:34px;height:34px;border-radius:50%;background:#006BB6;cursor:pointer;border:2px solid transparent;display:flex;align-items:center;justify-content:center;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:0.85rem;color:white;flex-shrink:0;transition:border-color 0.15s,transform 0.15s;" title="Blue">S</div>
                            <div class="nav-avatar-opt" data-color="#ED174C" data-label="Red" style="width:34px;height:34px;border-radius:50%;background:#ED174C;cursor:pointer;border:2px solid transparent;display:flex;align-items:center;justify-content:center;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:0.85rem;color:white;flex-shrink:0;transition:border-color 0.15s,transform 0.15s;" title="Red">S</div>
                            <div class="nav-avatar-opt" data-color="#475569" data-label="Slate" style="width:34px;height:34px;border-radius:50%;background:#475569;cursor:pointer;border:2px solid transparent;display:flex;align-items:center;justify-content:center;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:0.85rem;color:white;flex-shrink:0;transition:border-color 0.15s,transform 0.15s;" title="Slate">S</div>
                            <div class="nav-avatar-opt" data-color="#1e293b" data-label="Dark" style="width:34px;height:34px;border-radius:50%;background:#1e293b;cursor:pointer;border:2px solid transparent;display:flex;align-items:center;justify-content:center;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:0.85rem;color:white;flex-shrink:0;transition:border-color 0.15s,transform 0.15s;" title="Dark">S</div>
                        </div>
                        <input type="hidden" id="navAvatarColor" value="">
                    </div>

                    <div class="auth-form-group">
                        <label class="auth-label">Profile Picture</label>
                        <div class="pic-upload-row">
                            <div class="pic-upload-preview" id="navPicPreview"></div>
                            <div class="pic-upload-controls">
                                <label for="navProfilePicInput" class="pic-upload-btn">Upload Photo</label>
                                <input type="file" id="navProfilePicInput" accept="image/*" style="display:none;">
                                <button type="button" class="pic-upload-clear" id="navProfilePicClear">Remove</button>
                                <p class="pic-upload-hint">JPG or PNG, up to 2 MB.</p>
                            </div>
                        </div>
                        <input type="hidden" id="navProfilePicUrl" value="">
                    </div>

                    <button type="submit" class="auth-submit-btn">Save Changes</button>

                    <div class="user-dropdown-divider" style="margin: 2rem 0 1rem;"></div>

                    <div class="danger-zone">
                        <h4 style="color: #ef4444; font-size: 0.85rem; margin-bottom: 0.5rem;">Danger Zone</h4>
                        <button type="button" class="delete-account-btn" id="deleteAccountBtn">Delete My Account</button>
                    </div>
                </form>

                <!-- Register Form -->
                <form id="navRegisterForm" style="display: none;" novalidate>
                    <div class="auth-form-group">
                        <label class="auth-label" for="navRegisterUsername">Username (max 12 chars)</label>
                        <div class="auth-input-wrap">
                            <input type="text" class="auth-input" id="navRegisterUsername" required maxlength="12" placeholder="yourhandle">
                        </div>
                    </div>
                    <div class="auth-form-group">
                        <label class="auth-label" for="navRegisterEmail">Email</label>
                        <div class="auth-input-wrap">
                            <input type="email" class="auth-input" id="navRegisterEmail" required autocomplete="email" placeholder="name@example.com">
                        </div>
                    </div>
                    <div class="auth-form-group">
                        <label class="auth-label" for="navRegisterPassword">Password</label>
                        <div class="auth-input-wrap">
                            <input type="password" class="auth-input" id="navRegisterPassword" required autocomplete="new-password" placeholder="At least 8 characters">
                            <button type="button" class="auth-pw-toggle" data-target="navRegisterPassword" aria-label="Show password">Show</button>
                        </div>
                    </div>
                    <div class="auth-form-group">
                        <label class="auth-label" for="navRegisterConfirm">Confirm password</label>
                        <div class="auth-input-wrap">
                            <input type="password" class="auth-input" id="navRegisterConfirm" required autocomplete="new-password" placeholder="Repeat password">
                        </div>
                    </div>
                    <div class="auth-agree-row">
                        <input type="checkbox" id="navAgreeTerms" required>
                        <label for="navAgreeTerms">I agree to the <a href="/terms-of-service" data-policy="terms" class="policy-link">Terms of Service</a>, <a href="/privacy-policy" data-policy="privacy" class="policy-link">Privacy Policy</a>, and <a href="/cookie-policy" data-policy="cookie" class="policy-link">Cookie Policy</a>.</label>
                    </div>
                    <button type="submit" class="auth-submit-btn">Create Account</button>
                    <div class="auth-divider"><span>or</span></div>
                    <button type="button" class="auth-google-btn" id="navGoogleSignUpBtn" onclick="window.__sixersGoogleSignIn && window.__sixersGoogleSignIn(true); return false;">
                        <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/><path fill="none" d="M0 0h48v48H0z"/></svg>
                        Continue with Google
                    </button>
                    <div class="auth-switch">Already have an account? <a href="#" data-tab-switch="login">Sign in</a></div>
                </form>
            </div>
        </div>
    </div>

    <div class="policy-popup-overlay" id="policyPopupOverlay" aria-hidden="true">
        <div class="policy-popup" role="dialog" aria-modal="true" aria-labelledby="policyPopupTitle">
            <div class="policy-popup-head">
                <span id="policyPopupTitle">Policy</span>
                <button type="button" class="policy-popup-close" id="policyPopupClose" aria-label="Close">×</button>
            </div>
            <div class="policy-popup-body" id="policyPopupBody"></div>
        </div>
    </div>
    `;

    const footerHTML = `
    <footer class="footer" id="site-footer">
        <div class="footer-inner">
            <div class="footer-top">
                <div class="footer-brand-block">
                    <a href="/" class="footer-brand">
                        <img src="/favicon.ico" alt="" class="footer-logo" width="28" height="28">
                        <span class="footer-brand-name">SixersHoops</span>
                    </a>
                    <p class="footer-tagline">Independent Philadelphia 76ers coverage, tools, and community for fans who want the full picture.</p>
                </div>
                <div class="footer-cols">
                    <div class="footer-col">
                        <h3 class="footer-title">Explore</h3>
                        <ul class="footer-links">
                            <li><a href="/">Home</a></li>
                            <li><a href="/community">Community</a></li>
                            <li><a href="/pickem">Pick'em</a></li>
                            <li><a href="/nba-trade-machine">Trade Machine</a></li>
                            <li><a href="/schedule">Schedule</a></li>
                            <li><a href="/roster">Roster</a></li>
                        </ul>
                    </div>
                    <div class="footer-col">
                        <h3 class="footer-title">Support</h3>
                        <ul class="footer-links">
                            <li><a href="/about">About</a></li>
                            <li><a href="/contact">Contact</a></li>
                            <li><a href="mailto:info@sixershoops.com">info@sixershoops.com</a></li>
                        </ul>
                    </div>
                    <div class="footer-col">
                        <h3 class="footer-title">Legal</h3>
                        <ul class="footer-links">
                            <li><a href="/terms-of-service">Terms of Service</a></li>
                            <li><a href="/privacy-policy">Privacy Policy</a></li>
                            <li><a href="/cookie-policy">Cookie Policy</a></li>
                        </ul>
                    </div>
                </div>
            </div>
            <div class="footer-disclaimer">
                <p>SixersHoops is an independent fan site and is not affiliated with, endorsed by, or sponsored by the National Basketball Association (NBA), the Philadelphia 76ers, or any related entity. All trademarks and team names belong to their respective owners.</p>
                <p>User-generated content (including chat, comments, trades, picks, and posts) is provided by users. SixersHoops does not control, verify, or guarantee that content and is not responsible for it. Use of this site is at your own risk.</p>
            </div>
            <div class="footer-bottom">
                <span>&copy; <span id="footer-year"></span> SixersHoops. All rights reserved.</span>
                <span class="footer-bottom-meta">For entertainment and informational purposes only</span>
            </div>
        </div>
    </footer>
    `;

    document.body.insertAdjacentHTML('afterbegin', navbarHTML);

    // One footer only. Homepage ships a static footer for crawlers/AdSense checkers
    // (no JS). Other pages get the shared footer from nav.js.
    (function ensureSingleFooter() {
        try {
            var path = (location.pathname || '/').replace(/\/+$/, '') || '/';
            var isHome = (path === '/' || path === '/index.html');
            var footers = Array.prototype.slice.call(document.querySelectorAll('footer.footer, #site-footer'));
            if (isHome) {
                // Keep the first static footer; drop any extras
                footers.forEach(function (el, i) {
                    if (i > 0) el.parentNode && el.parentNode.removeChild(el);
                });
            } else {
                footers.forEach(function (el) {
                    el.parentNode && el.parentNode.removeChild(el);
                });
                document.body.insertAdjacentHTML('beforeend', footerHTML);
            }
            var fy = document.getElementById('footer-year');
            if (fy) fy.textContent = String(new Date().getFullYear());
        } catch (err) {}
    })();

 const firebaseConfig = {
    apiKey: "AIzaSyBzMlBV5gbZZlg_eTwNWrRDrhx-_ATIPS0",
    authDomain: "auth.sixershoops.com",
    projectId: "pickem-1e12b",
    storageBucket: "pickem-1e12b.appspot.com",
    messagingSenderId: "715626120695",
    appId: "1:715626120695:web:4942646cf3d6ca7e181af2",
    measurementId: "G-B22K71F01E"
};

    window.auth = null;
    window.db = null;
    window.storage = null;

    // Visit streak (once per calendar day)
    async function trackVisitStreak(user) {
        try {
            if (!user || !window.db) return;
            // wait briefly for engagement.js
            let tries = 0;
            while (!window.SixersEngagement && tries < 20) {
                await new Promise(r => setTimeout(r, 100));
                tries++;
            }
            if (!window.SixersEngagement) return;
            const st = await SixersEngagement.updateVisitStreak(window.db, user.uid);
            if (st && st.visitStreak) {
                window.__visitStreak = st.visitStreak;
                const el = document.getElementById('navVisitStreak');
                if (el) {
                    el.style.display = 'inline-flex';
                    el.textContent = '📅 ' + st.visitStreak + 'd on-site';
                }
            }
        } catch (e) { console.warn('visit streak', e); }
    }

    
    function initFirebase() {
        if (typeof firebase === 'undefined' || !firebase.auth || !firebase.firestore || !firebase.storage) {
            setTimeout(initFirebase, 200);
            return;
        }
        try {
            window.firebase = firebase;
            if (!firebase.apps.length) {
                firebase.initializeApp(firebaseConfig);
            }
            window.auth = firebase.auth();
            window.db = firebase.firestore();
            window.storage = firebase.storage();
            try {
                window.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
            } catch (pe) { console.warn('persistence', pe); }
            setupAuthListeners();
        } catch (err) {
            console.error('Firebase init error:', err);
            setTimeout(initFirebase, 400);
        }
    }

    let _notifUnsub = null;
    window.updateNotifBadge = function updateNotifBadge(count) {
        const n = Math.max(0, Number(count) || 0);
        document.querySelectorAll('#navNotifBadgeTop, #nav-notif-badge, .nav-notif-badge, #dropdown-notif-count, #dropdown-inbox-count').forEach(function(el) {
            if (el.id === 'navNotifBadgeTop') return;
            el.style.display = 'none';
            el.classList.add('hidden');
            el.textContent = '';
            try { if (el.id !== 'navNotifBadgeTop') el.remove(); } catch(_) {}
        });

        const btn = document.getElementById('userProfileBtn');
        if (!btn) return;
        btn.style.position = 'relative';

        let anchor = btn.querySelector('.user-avatar-img, .user-avatar, .relative') || btn;
        if (anchor && anchor.classList && anchor.classList.contains('relative')) {
            // ok
        } else if (btn.querySelector('.relative')) {
            anchor = btn.querySelector('.relative');
        } else {
            anchor = btn;
        }
        if (anchor !== btn) anchor.style.position = 'relative';

        let badge = document.getElementById('navNotifBadgeTop');
        if (!badge) {
            badge = document.createElement('span');
            badge.id = 'navNotifBadgeTop';
            anchor.appendChild(badge);
        } else if (badge.parentElement !== anchor) {
            anchor.appendChild(badge);
        }
        badge.style.cssText = 'position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ef4444;color:#fff;font-size:10px;font-weight:800;line-height:18px;text-align:center;z-index:6;box-shadow:0 0 0 2px #fff;pointer-events:none;';
        if (n > 0) {
            badge.style.display = 'block';
            badge.textContent = n > 99 ? '99+' : String(n);
        } else {
            badge.style.display = 'none';
            badge.textContent = '';
        }
    }
    var _notifPollTimer = null;
    function listenNotifications(user) {
        if (_notifUnsub) { try { _notifUnsub(); } catch (e) {} _notifUnsub = null; }
        if (_notifPollTimer) { try { clearInterval(_notifPollTimer); } catch (e) {} _notifPollTimer = null; }
        if (!user || !window.db) { updateNotifBadge(0); return; }
        // Free-tier: capped one-shot get + poll every 3 min (no permanent onSnapshot)
        function refreshNotifBadge() {
            if (!user || !window.db) return;
            if (typeof document !== 'undefined' && document.hidden) return;
            window.db.collection('notifications')
                .where('recipientId', '==', user.uid)
                .limit(25)
                .get()
                .then(function (snap) {
                    var unread = 0;
                    snap.forEach(function (doc) {
                        var d = doc.data() || {};
                        if (d.read === false || d.read === undefined) unread++;
                    });
                    updateNotifBadge(unread);
                })
                .catch(function (err) { console.warn('notifications poll', err); });
        }
        refreshNotifBadge();
        _notifPollTimer = setInterval(refreshNotifBadge, 3 * 60 * 1000);
        try {
            document.addEventListener('visibilitychange', function () {
                if (!document.hidden) refreshNotifBadge();
            });
        } catch (e) {}
    }

    async function syncUsernameSlug(user) {
        if (!user || !window.db) return;
        try {
            // Skip network if we already have a cached slug for this uid (24h)
            var cacheKey = 'usernameLowerUid:' + user.uid;
            var cachedAt = 0;
            try { cachedAt = parseInt(localStorage.getItem(cacheKey + ':t') || '0', 10); } catch (e) {}
            if (cachedAt && (Date.now() - cachedAt) < 24 * 60 * 60 * 1000 && localStorage.getItem('usernameLower')) {
                return;
            }
            const doc = await window.db.collection('users').doc(user.uid).get();
            if (doc.exists) {
                const d = doc.data() || {};
                const lower = (d.usernameLower || d.username || '').toString().toLowerCase().trim();
                if (lower) {
                    localStorage.setItem('usernameLower', lower.replace(/[^a-z0-9_-]+/g, '-'));
                    try {
                        localStorage.setItem(cacheKey + ':t', String(Date.now()));
                    } catch (e) {}
                }
            }
        } catch (e) {}
    }

    
    
    function showAccountBlocked(status, reason) {
        if (document.getElementById('sh-account-block')) return;
        var title = status === 'banned' ? 'Account banned' : 'Account suspended';
        var msg = status === 'banned'
            ? 'Your account has been banned from posting and limited site features.'
            : 'Your account has been temporarily suspended from posting and limited site features.';
        if (reason) msg += ' Reason: ' + reason;
        msg += ' To appeal, email info@sixershoops.com.';
        var el = document.createElement('div');
        el.id = 'sh-account-block';
        el.setAttribute('role', 'alert');
        el.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;padding:1.25rem;';
        el.innerHTML = '<div style="max-width:420px;width:100%;background:#fff;border-radius:16px;padding:1.5rem 1.35rem;font-family:Lexend,system-ui,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,0.25);">' +
            '<h2 style="margin:0 0 0.5rem;font-size:1.2rem;font-weight:800;color:#0f172a;">' + title + '</h2>' +
            '<p style="margin:0 0 1.15rem;font-size:0.9rem;line-height:1.55;color:#475569;">' + msg.replace(/</g,'&lt;') + '</p>' +
            '<a href="mailto:info@sixershoops.com" style="display:inline-flex;font-weight:700;font-size:0.88rem;color:#006BB6;text-decoration:none;">Email info@sixershoops.com</a>' +
            '<button type="button" id="sh-block-close" style="display:block;width:100%;margin-top:1rem;padding:0.65rem;border:none;border-radius:10px;background:#0f172a;color:#fff;font-family:inherit;font-weight:700;cursor:pointer;">Dismiss</button>' +
            '</div>';
        document.body.appendChild(el);
        document.getElementById('sh-block-close').onclick = function () { el.remove(); };
    }
    function checkAccountStatus(user) {
        if (!user || !window.db) return Promise.resolve(null);
        return window.db.collection('users').doc(user.uid).get().then(function (doc) {
            if (!doc.exists) return null;
            var d = doc.data() || {};
            var st = (d.accountStatus || 'active').toLowerCase();
            if (st === 'suspended' && d.suspendedUntil) {
                var until = d.suspendedUntil.toDate ? d.suspendedUntil.toDate() : new Date(d.suspendedUntil);
                if (until && until.getTime() < Date.now()) st = 'active';
            }
            try {
                localStorage.setItem('accountStatus', st);
                localStorage.setItem('accountBanReason', d.banReason || d.adminNote || '');
            } catch (e) {}
            if (st === 'banned' || st === 'suspended') {
                showAccountBlocked(st, d.banReason || d.adminNote || '');
            }
            return st;
        }).catch(function () { return null; });
    }

    function syncStaffFlags(user) {
        if (!user || !window.db) return Promise.resolve();
        checkAccountStatus(user);
        return window.db.collection('users').doc(user.uid).get().then(function(doc) {
            var d = doc.exists ? (doc.data() || {}) : {};
            var can = !!(d.canWriteArticles || d.isAdmin || d.role === 'writer' || d.role === 'admin');
            if (user.email && user.email.toLowerCase() === 'rhatus13@gmail.com') can = true;
            try { localStorage.setItem('canWriteArticles', can ? '1' : '0'); } catch (e) {}
            return can;
        }).catch(function() { return false; });
    }

    function renderUserNav(user) {
        const authNav = document.getElementById('authNavContainer');
        const mobileAuth = document.getElementById('mobileAuthContainer');
        
        if (user) {
            const displayName = user.displayName || (user.email ? user.email.split('@')[0] : 'User');
            const initial = displayName.charAt(0).toUpperCase();
            
            const photoURL = localStorage.getItem('photoURL') || user.photoURL || '';
            const avatarColor = localStorage.getItem('avatarColor') || '#001a57';
            let usernameSlug = (localStorage.getItem('usernameLower') || '').trim().toLowerCase();
            if (!usernameSlug) {
                usernameSlug = (displayName || 'user').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'user';
            }
            const profileUrl = '/user/' + encodeURIComponent(usernameSlug);

            const avatarInner = photoURL
                ? `<img src="${photoURL}" alt="${displayName}" class="user-avatar-img">`
                : `<div class="user-avatar" style="background:${avatarColor}">${initial}</div>`;

            const avatarHTML = `<div class="relative" style="position:relative;display:inline-block;">${avatarInner}</div>`;

            const userHTML = `
                <div class="user-profile-wrapper">
                    <div class="user-profile-btn" id="userProfileBtn">
                        ${avatarHTML}
                        <span class="user-name">${displayName}</span>
                    </div>
                    <div class="user-dropdown" id="userDropdown">
                        <div class="user-dropdown-header">
                            <strong>${displayName}</strong>
                            <span>${user.email || ''}</span>
                        </div>
                        <div class="user-dropdown-divider"></div>
                        <button class="user-dropdown-item" id="navMyProfileLink">Profile</button>
                        <button class="user-dropdown-item" id="navDraftsLink">
                            <span>View Drafts</span>
                        </button>
                        <button class="user-dropdown-item" id="navInboxLink">
                            <span>Inbox</span>
                        </button>
                        <button class="user-dropdown-item" id="navNotifsLink">
                            <span>Notifications</span>
                        </button>
                        <button class="user-dropdown-item" id="navSettingsBtn">Account Settings</button>
                        ${(function(){
                          var isOwner = user.email && user.email.toLowerCase() === 'rhatus13@gmail.com';
                          var canWrite = isOwner || localStorage.getItem('canWriteArticles') === '1';
                          if (!isOwner && !canWrite) return '';
                          var html = '<div class="user-dropdown-divider"></div>';
                          if (canWrite) html += '<button class="user-dropdown-item" id="navArticlesAdminLink">Articles Admin</button>';
                          if (isOwner) {
                            html += '<button class="user-dropdown-item" id="navModerationLink">Moderation</button>';
                            html += '<button class="user-dropdown-item" id="navStaffLink">Manage Users</button>';
                          }
                          return html;
                        })()}
                        <div class="user-dropdown-divider"></div>
                        <button class="user-dropdown-item logout-action" id="navDropdownLogout">Sign Out</button>
                    </div>
                </div>
            `;

            if (authNav) authNav.innerHTML = userHTML;
            if (mobileAuth) mobileAuth.innerHTML = '';

            const profileBtn = document.getElementById('userProfileBtn');
            const userDropdown = document.getElementById('userDropdown');
            const smallLogoutBtn = document.getElementById('navSmallLogout');
            const dropdownLogoutBtn = document.getElementById('navDropdownLogout');
            const editProfileBtn = document.getElementById('navSettingsBtn');
            const mobileEditBtn = document.getElementById('mobileProfileBtn');
            const mobileLogout = document.getElementById('navLogoutBtn');
            const myProfileLink = document.getElementById('navMyProfileLink');
            const inboxLink = document.getElementById('navInboxLink');
            
            const draftsLink = document.getElementById('navDraftsLink');
            if (draftsLink) {
                draftsLink.onclick = function(e) {
                    if (e) { e.preventDefault(); e.stopPropagation(); }
                    try {
                        var dd = document.getElementById('userDropdown');
                        if (dd) dd.classList.remove('active');
                    } catch (_) {}
                    if (typeof window.openTradeDrafts === 'function') {
                        window.openTradeDrafts();
                    } else if (typeof window.openGlobalDraftsPanel === 'function') {
                        window.openGlobalDraftsPanel();
                    }
                };
            }
            const notifsLink = document.getElementById('navNotifsLink');

            if (profileBtn && userDropdown) {
                profileBtn.onclick = (e) => {
                    e.stopPropagation();
                    userDropdown.classList.toggle('active');
                };
            }
            if (myProfileLink) myProfileLink.onclick = function(e) {
                e.preventDefault();
                window.location.href = profileUrl;
            };
            if (inboxLink) inboxLink.onclick = function(e) {
                e.preventDefault();
                window.location.href = profileUrl + '/inbox';
            };
            if (notifsLink) notifsLink.onclick = function(e) {
                e.preventDefault();
                window.location.href = profileUrl + '/notifications';
            };
            const modLink = document.getElementById('navModerationLink');
            if (modLink) modLink.onclick = function(e) {
                e.preventDefault();
                window.location.href = '/moderation.html';
            };
            const articlesAdminLink = document.getElementById('navArticlesAdminLink');
            if (articlesAdminLink) articlesAdminLink.onclick = function(e) {
                e.preventDefault();
                window.location.href = '/articles-admin.html';
            };
            const staffLink = document.getElementById('navStaffLink');
            if (staffLink) staffLink.onclick = function(e) {
                e.preventDefault();
                window.location.href = '/staff-admin.html';
            };
            if (smallLogoutBtn) smallLogoutBtn.onclick = function(e) { e.stopPropagation(); window.auth.signOut(); };
            if (dropdownLogoutBtn) dropdownLogoutBtn.onclick = function(e) { e.stopPropagation(); window.auth.signOut(); };
            if (editProfileBtn) editProfileBtn.onclick = function(e) {
                e.preventDefault();
                window.location.href = profileUrl + '/settings';
            };
            if (mobileEditBtn) mobileEditBtn.onclick = function(e) {
                e.preventDefault();
                window.location.href = profileUrl + '/settings';
            };
            if (mobileLogout) mobileLogout.onclick = () => window.auth.signOut();
            listenNotifications(user);
            syncUsernameSlug(user).then(function(){
                const newSlug = (localStorage.getItem('usernameLower') || '').trim();
                if (newSlug) {
                    const expected = '/user/' + encodeURIComponent(newSlug);
                    const mp = document.getElementById('navMyProfileLink');
                    const ib = document.getElementById('navInboxLink');
                    const nt = document.getElementById('navNotifsLink');
                    const st = document.getElementById('navSettingsBtn');
                    if (mp) mp.onclick = function(e){ e.preventDefault(); window.location.href = expected; };
                    if (ib) ib.onclick = function(e){ e.preventDefault(); window.location.href = expected + '/inbox'; };
                    if (nt) nt.onclick = function(e){ e.preventDefault(); window.location.href = expected + '/notifications'; };
                    if (st) st.onclick = function(e){ e.preventDefault(); window.location.href = expected + '/settings'; };
                    const mst = document.getElementById('mobileProfileBtn');
                    if (mst) { mst.setAttribute('href', expected + '/settings'); mst.onclick = function(e){ e.preventDefault(); window.location.href = expected + '/settings'; }; }
                }
            });

        } else {
            if (authNav) authNav.innerHTML = '<button type="button" class="auth-nav-btn" id="navSignInBtn" onclick="window.openAuthModal && window.openAuthModal(); return false;">Sign In</button>';
            if (mobileAuth) mobileAuth.innerHTML = '';
            
            const signInBtn = document.getElementById('navSignInBtn');
            const mobileSignInBtn = document.getElementById('mobileSignInBtn');
            // Click handled by document delegation on #navSignInBtn / #mobileSignInBtn
            listenNotifications(null);
            updateNotifBadge(0);
        }
    }

    let notificationUnsubscribe = null;
    var _setupNotifPollTimer = null;

    function setupNotificationListener(user) {
        if (notificationUnsubscribe) { try { notificationUnsubscribe(); } catch(_) {} notificationUnsubscribe = null; }
        if (_setupNotifPollTimer) { try { clearInterval(_setupNotifPollTimer); } catch(_) {} _setupNotifPollTimer = null; }
        if (!user || !window.db) { updateNotifBadge(0); return; }
        // Same free-tier strategy as listenNotifications (capped get + slow poll)
        function refresh() {
            if (!user || !window.db || (typeof document !== 'undefined' && document.hidden)) return;
            window.db.collection('notifications')
                .where('recipientId', '==', user.uid)
                .limit(25)
                .get()
                .then(function (snapshot) {
                    let count = 0;
                    snapshot.forEach(function (doc) {
                        const d = doc.data() || {};
                        if (d.read === false || d.read === undefined) count++;
                    });
                    updateNotifBadge(count);
                })
                .catch(function (err) { console.warn('Notification poll error:', err); });
        }
        refresh();
        _setupNotifPollTimer = setInterval(refresh, 3 * 60 * 1000);
    }

    function setupAuthListeners() {
        // Keep session across refreshes (do not use SESSION or NONE)
        try {
            if (window.auth && window.firebase && firebase.auth && firebase.auth.Auth) {
                window.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function (e) {
                    console.warn('setPersistence', e);
                });
            }
        } catch (e) { console.warn('setPersistence', e); }

        window.auth.onAuthStateChanged(function (user) {
            // Drop cached profile data from a previous account so a stale
            // photo never shows for the wrong user.
            try {
                var cachedUid = localStorage.getItem('shUid');
                if (!user || (cachedUid && cachedUid !== user.uid)) {
                    localStorage.removeItem('photoURL');
                    localStorage.removeItem('avatarColor');
                    localStorage.removeItem('usernameLower');
                }
                if (user) localStorage.setItem('shUid', user.uid);
                else localStorage.removeItem('shUid');
            } catch (e) {}
            // Update nav immediately — do not wait on Firestore
            try {
                renderUserNav(user || null);
            } catch (e) { console.warn('renderUserNav', e); }
            try {
                setupNotificationListener(user || null);
            } catch (e) {}

            if (!user) {
                try { localStorage.removeItem('usernameLower'); } catch (e) {}
                return;
            }

            // Background work only (must not delay "logged in" UI)
            if (user) {
                try { trackVisitStreak(user); } catch (e) {}
                try { syncStaffFlags(user); } catch (e) {}
            }

            if (!window.db) return;
            var ref = window.db.collection('users').doc(user.uid);
            ref.get().then(function (doc) {
                var display = user.displayName || (user.email ? user.email.split('@')[0] : 'fan');
                var usernameLower = (display || 'fan').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'fan';
                if (!doc.exists) {
                    return ref.set({
                        username: display,
                        usernameLower: usernameLower,
                        email: user.email || '',
                        followerCount: 0,
                        followingCount: 0,
                        createdAt: new Date().toISOString()
                    }, { merge: true }).then(function () {
                        try { localStorage.setItem('usernameLower', usernameLower); } catch (e) {}
                    });
                }
                var d = doc.data() || {};
                // The user doc is the source of truth for the profile pic.
                // The first nav render may have used a missing/stale cached
                // photo, so sync it now and re-render without a refresh.
                try {
                    var prevPhoto = localStorage.getItem('photoURL') || '';
                    var prevColor = localStorage.getItem('avatarColor') || '';
                    if (d.photoURL) localStorage.setItem('photoURL', d.photoURL);
                    else if (!user.photoURL) localStorage.removeItem('photoURL');
                    if (d.avatarColor) localStorage.setItem('avatarColor', d.avatarColor);
                    if ((d.photoURL || '') !== prevPhoto || (d.avatarColor || '') !== prevColor) {
                        renderUserNav(user);
                    }
                    document.dispatchEvent(new CustomEvent('sh:profile-updated', { detail: { photoURL: d.photoURL || user.photoURL || '', avatarColor: d.avatarColor || '' } }));
                } catch (e) {}
                var lower = (d.usernameLower || '').toString().trim();
                if (!lower) {
                    lower = (d.username || display).toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || usernameLower;
                    return ref.set({ username: d.username || display, usernameLower: lower }, { merge: true }).then(function () {
                        try { localStorage.setItem('usernameLower', lower); } catch (e) {}
                    });
                }
                try {
                    localStorage.setItem('usernameLower', lower);
                    if (d.photoURL) localStorage.setItem('photoURL', d.photoURL);
                    if (d.avatarColor) localStorage.setItem('avatarColor', d.avatarColor);
                } catch (e) {}
            }).catch(function (err) {
                console.warn('ensure user profile', err);
            });
        });
    }

    document.addEventListener('click', (e) => {
        const dropdown = document.getElementById('userDropdown');
        const profileBtn = document.getElementById('userProfileBtn');
        if (!dropdown) return;
        if (!dropdown.contains(e.target) && (!profileBtn || !profileBtn.contains(e.target))) {
            dropdown.classList.remove('active');
        }
    });

    const modal = document.getElementById('authModalOverlay');
    const closeBtn = document.getElementById('authModalClose');
    const tabs = document.querySelectorAll('.auth-modal-tab');
    const loginForm = document.getElementById('navLoginForm');
    const registerForm = document.getElementById('navRegisterForm');
    const forgotForm = document.getElementById('navForgotForm');
    const profileForm = document.getElementById('navProfileForm');
    const authMessage = document.getElementById('navAuthMessage');
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    const backToLoginLink = document.getElementById('backToLoginLink');

    // Sign-in wired above via window.openAuthModal (defined at start of DOMContentLoaded)

    (function wireSignInNow() {
        function bind(btn) {
            if (!btn) return;
            btn.onclick = function (e) {
                if (e) { e.preventDefault(); e.stopPropagation(); }
                if (typeof window.openAuthModal === 'function') window.openAuthModal();
            };
        }
        bind(document.getElementById('navSignInBtn'));
        bind(document.getElementById('mobileSignInBtn'));
        if (!window.__shSignInClickBound) {
            window.__shSignInClickBound = true;
            document.addEventListener('click', function (e) {
                var t = e.target && e.target.closest && e.target.closest('#navSignInBtn, #mobileSignInBtn');
                if (!t) return;
                e.preventDefault();
                if (typeof window.openAuthModal === 'function') window.openAuthModal();
            });
        }
    })();

    initFirebase();

    function openProfileModal() {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        loginForm.style.display = 'none';
        registerForm.style.display = 'none';
        forgotForm.style.display = 'none';
        profileForm.style.display = 'block';
        
        tabs.forEach(t => {
            t.style.display = 'none';
            t.classList.remove('active');
        });

        document.querySelector('.auth-modal-title').textContent = 'Account Settings';

        const user = window.auth && window.auth.currentUser;
        if (user) {
            const displayName = user.displayName || (user.email ? user.email.split('@')[0] : 'User');
            const initial = displayName.charAt(0).toUpperCase();
            const savedColor = localStorage.getItem('avatarColor') || '#001a57';

            document.getElementById('navProfileName').value = displayName;
            document.getElementById('navAvatarColor').value = savedColor;

            const namePreview = document.getElementById('navProfileNamePreview');
            const emailPreview = document.getElementById('navProfileEmailPreview');
            const initialPreview = document.getElementById('navProfileInitialPreview');
            const avatarPreview = document.getElementById('navProfileAvatarPreview');

            if (namePreview) namePreview.textContent = displayName;
            if (emailPreview) emailPreview.textContent = user.email || '';
            if (avatarPreview) avatarPreview.style.background = savedColor;
            if (initialPreview) initialPreview.textContent = initial;

            const nameInput = document.getElementById('navProfileName');
            if (nameInput && namePreview && initialPreview) {
                nameInput.oninput = () => {
                    const val = nameInput.value || displayName;
                    namePreview.textContent = val;
                    initialPreview.textContent = val.charAt(0).toUpperCase() || initial;
                };
            }

            const avatarOpts = document.querySelectorAll('.nav-avatar-opt');
            avatarOpts.forEach(opt => {
                const isSelected = opt.dataset.color === savedColor;
                opt.style.borderColor = isSelected ? '#006BB6' : 'transparent';
                opt.style.boxShadow = isSelected ? '0 0 0 2px rgba(0,107,182,0.3)' : 'none';
                opt.style.transform = isSelected ? 'scale(1.1)' : 'scale(1)';
                opt.onclick = () => {
                    avatarOpts.forEach(o => {
                        o.style.borderColor = 'transparent';
                        o.style.boxShadow = 'none';
                        o.style.transform = 'scale(1)';
                    });
                    opt.style.borderColor = '#006BB6';
                    opt.style.boxShadow = '0 0 0 2px rgba(0,107,182,0.3)';
                    opt.style.transform = 'scale(1.1)';
                    document.getElementById('navAvatarColor').value = opt.dataset.color;
                    if (avatarPreview) avatarPreview.style.background = opt.dataset.color;
                };
            });

            const picInput   = document.getElementById('navProfilePicInput');
            const picPreview = document.getElementById('navPicPreview');
            const picClear   = document.getElementById('navProfilePicClear');
            const picUrlHidden = document.getElementById('navProfilePicUrl');
            const currentPhoto = user.photoURL || localStorage.getItem('photoURL') || '';
            if (picPreview) {
                picPreview.innerHTML = currentPhoto
                    ? `<img src="${currentPhoto}" alt="">`
                    : `<span class="pic-upload-placeholder">${initial}</span>`;
                picPreview.style.background = currentPhoto ? '#0b0f1a' : savedColor;
            }
            if (picUrlHidden) picUrlHidden.value = currentPhoto;
            if (picInput) {
                const compressPic = (file, maxSide, quality) => new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onerror = reject;
                    reader.onload = () => {
                        const img = new Image();
                        img.onerror = reject;
                        img.onload = () => {
                            let w = img.width, h = img.height;
                            const scale = Math.min(1, maxSide / Math.max(w, h));
                            w = Math.round(w * scale); h = Math.round(h * scale);
                            const canvas = document.createElement('canvas');
                            canvas.width = w; canvas.height = h;
                            canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                            resolve(canvas.toDataURL('image/jpeg', quality));
                        };
                        img.src = reader.result;
                    };
                    reader.readAsDataURL(file);
                });

                picInput.onchange = async (ev) => {
                    const file = ev.target.files && ev.target.files[0];
                    if (!file) return;
                    if (!file.type || !file.type.startsWith('image/')) {
                        showNavMessage('Please choose an image file.', 'error');
                        return;
                    }
                    if (file.size > 8 * 1024 * 1024) {
                        showNavMessage('Image must be under 8 MB.', 'error');
                        return;
                    }
                    try {
                        showNavMessage('Processing photo…', 'success');
                        let url = await compressPic(file, 400, 0.7);
                        if (url.length > 700000) url = await compressPic(file, 280, 0.55);
                        if (url.length > 900000) {
                            showNavMessage('Image still too large after compression. Try a smaller photo.', 'error');
                            return;
                        }
                        if (picUrlHidden) picUrlHidden.value = url;
                        if (picPreview) {
                            picPreview.innerHTML = `<img src="${url}" alt="">`;
                            picPreview.style.background = '#0b0f1a';
                        }
                        if (avatarPreview) {
                            avatarPreview.innerHTML = `<img src="${url}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
                        }
                        showNavMessage('Photo ready. Hit Save Changes to keep it.', 'success');
                    } catch (err) {
                        console.error(err);
                        showNavMessage('Could not process photo: ' + (err.message || err), 'error');
                    }
                };
            }
            if (picClear) {
                picClear.onclick = () => {
                    if (picUrlHidden) picUrlHidden.value = '';
                    if (picPreview) {
                        picPreview.innerHTML = `<span class="pic-upload-placeholder">${initial}</span>`;
                        picPreview.style.background = savedColor;
                    }
                    if (avatarPreview) {
                        avatarPreview.innerHTML = `<span id="navProfileInitialPreview">${initial}</span>`;
                        avatarPreview.style.background = savedColor;
                    }
                };
            }
        }
    }

    function formatTimeAgo(timestamp) {
        if (!timestamp) return 'Just now';
        try {
            const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
            if (isNaN(date.getTime())) return 'Just now';
            const seconds = Math.floor((new Date() - date) / 1000);
            
            if (seconds < 60) return "just now";
            let interval = seconds / 31536000;
            if (interval > 1) return Math.floor(interval) + "y";
            interval = seconds / 2592000;
            if (interval > 1) return Math.floor(interval) + "mo";
            interval = seconds / 86400;
            if (interval > 1) return Math.floor(interval) + "d";
            interval = seconds / 3600;
            if (interval > 1) return Math.floor(interval) + "h";
            interval = seconds / 60;
            if (interval > 1) return Math.floor(interval) + "m";
            return Math.floor(seconds) + "s";
        } catch (e) {
            return 'Just now';
        }
    }

    async function loadNotifications() {
        const list = document.getElementById('dropdown-notifications-list');
        const user = (window.auth && window.auth.currentUser) ? window.auth.currentUser : null;
        if (!list || !user) return;

        if (!window.db) {
            console.warn("Firestore not initialized yet");
            setTimeout(loadNotifications, 500);
            return;
        }

        try {
            let snapshot;
            try {
                snapshot = await window.db.collection('notifications')
                    .where('recipientId', '==', user.uid)
                    .orderBy('createdAt', 'desc')
                    .limit(20)
                    .get();
            } catch (qErr) {
                console.warn("Ordered notifications query failed, trying simple query", qErr);
                snapshot = await window.db.collection('notifications')
                    .where('recipientId', '==', user.uid)
                    .limit(20)
                    .get();
            }

            if (!snapshot) throw new Error("Failed to retrieve snapshot");

            const markAllBtn = document.getElementById('markAllReadBtn');
            if (markAllBtn) {
                markAllBtn.onclick = async (e) => {
                    e.stopPropagation();
                    const unreadDocs = snapshot.docs.filter(doc => !doc.data().read);
                    if (unreadDocs.length === 0) return;
                    
                    try {
                        const batch = window.db.batch();
                        unreadDocs.forEach(doc => {
                            batch.update(doc.ref, { read: true });
                        });
                        await batch.commit();
                        loadNotifications();
                    } catch (batchErr) {
                        console.error("Error marking all as read:", batchErr);
                    }
                };
            }

            if (snapshot.empty) {
                list.innerHTML = `
                    <div class="text-center py-10 text-slate-400">
                        <p class="text-[11px]">Your inbox is empty</p>
                    </div>
                `;
                return;
            }

            const docs = [...snapshot.docs];
            docs.sort((a, b) => {
                const getVal = (doc) => {
                    const d = doc.data().createdAt;
                    if (!d) return 0;
                    if (d.toDate) return d.toDate().getTime();
                    if (d.seconds) return d.seconds * 1000;
                    try {
                        const parsed = new Date(d).getTime();
                        return isNaN(parsed) ? 0 : parsed;
                    } catch(e) { return 0; }
                };
                return getVal(b) - getVal(a);
            });

            list.innerHTML = docs.map(doc => {
                const data = doc.data();
                const timeStr = formatTimeAgo(data.createdAt);
                
                return `
                    <div class="notification-item ${!data.read ? 'unread' : ''}" onclick="handleNotificationClick('${data.postId}', '${doc.id}', event)">
                        <div class="flex gap-3">
                            <div class="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 flex-shrink-0">${(data.senderName || 'S').charAt(0).toUpperCase()}</div>
                            <div class="flex-1 min-w-0">
                                <p class="text-[11px] text-slate-900 leading-tight">
                                    <span class="font-bold">${data.senderName || 'Someone'}</span> 
                                    ${data.type === 'reply' ? 'replied to your comment' : 'commented on your post'}
                                </p>
                                <p class="text-[11px] text-slate-500 italic mt-0.5 line-clamp-2">"${data.text || ''}"</p>
                                <p class="text-[9px] text-slate-400 mt-1">${timeStr}</p>
                            </div>
                            ${!data.read ? '<div class="h-1.5 w-1.5 bg-blue-600 rounded-full mt-1 flex-shrink-0"></div>' : ''}
                        </div>
                    </div>
                `;
            }).join('');
            
        } catch (err) {
            console.error("Detailed error loading notifications:", err);
            list.innerHTML = `
                <div class="p-6 text-center text-[10px] text-slate-400">
                    <p>Unable to load notifications.</p>
                    <p class="mt-1 opacity-50">${err.code || 'Check connection or permissions'}</p>
                </div>
            `;
        }
    }

    window.handleNotificationClick = async (postId, notificationId, event) => {
        if (event) event.stopPropagation();
        try {
            await window.db.collection('notifications').doc(notificationId).update({ read: true });
            
            const dropdown = document.getElementById('userDropdown');
            if (dropdown) dropdown.classList.remove('active');

            if (window.location.pathname.includes('community') || document.getElementById('community-feed-section')) {
                if (window.CommunityFeed && typeof window.CommunityFeed.openDetailedView === 'function') {
                    window.CommunityFeed.openDetailedView(postId);
                } else {
                    window.location.href = `/?post=${postId}`;
                }
            } else {
                window.location.href = `/?post=${postId}`;
            }
        } catch (err) {
            console.error("Error handling notification click:", err);
            window.location.href = `/?post=${postId}`;
        }
    };

    function closeAuthModal() {
        try {
            var m = document.getElementById('authModalOverlay') || modal;
            if (m) m.classList.remove('active');
            document.body.style.overflow = '';
            var am = document.getElementById('navAuthMessage') || authMessage;
            if (am) { am.className = 'auth-message'; am.textContent = ''; }
            var title = document.querySelector('.auth-modal-title');
            if (title) title.textContent = 'Sixers Hoops';
            document.querySelectorAll('.auth-modal-tab').forEach(function (t) { t.style.display = 'block'; });
            var lf = document.getElementById('navLoginForm');
            var rf = document.getElementById('navRegisterForm');
            var ff = document.getElementById('navForgotForm');
            var pf = document.getElementById('navProfileForm');
            if (lf) lf.reset();
            if (rf) rf.reset();
            if (ff) ff.reset();
            if (pf) pf.reset();
        } catch (err) { console.warn('closeAuthModal', err); }
    }
    window.closeAuthModal = closeAuthModal;

    if(closeBtn) closeBtn.addEventListener('click', closeAuthModal);
    if(modal) modal.addEventListener('click', (e) => {
        if (e.target === modal) closeAuthModal();
    });

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const tabName = tab.dataset.tab;
            if (tabName === 'login') {
                loginForm.style.display = 'block';
                registerForm.style.display = 'none';
                forgotForm.style.display = 'none';
                profileForm.style.display = 'none';
            } else if (tabName === 'register') {
                loginForm.style.display = 'none';
                registerForm.style.display = 'block';
                forgotForm.style.display = 'none';
                profileForm.style.display = 'none';
            } else if (tabName === 'profile') {
                loginForm.style.display = 'none';
                registerForm.style.display = 'none';
                forgotForm.style.display = 'none';
                profileForm.style.display = 'block';
            }
        });
    });

    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            loginForm.style.display = 'none';
            registerForm.style.display = 'none';
            forgotForm.style.display = 'block';
            profileForm.style.display = 'none';
            tabs.forEach(t => t.classList.remove('active'));
        });
    }

    if (backToLoginLink) {
        backToLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            if (tabs[0]) tabs[0].click();
        });
    }

    function showNavMessage(msg, type) {
        if (!authMessage) return;
        authMessage.textContent = msg;
        authMessage.className = `auth-message show ${type || 'error'}`;
    }

    async function friendlyAuthError(err, email) {
        const code = (err && err.code) || '';
        const raw = (err && err.message) || '';

        // Detect Google-only (or other provider) accounts when password sign-in fails
        if (email && (code === 'auth/wrong-password' || code === 'auth/invalid-credential' ||
            code === 'auth/invalid-login-credentials' || code === 'auth/user-not-found')) {
            try {
                const a = window.auth || (window.firebase && firebase.auth());
                if (a && a.fetchSignInMethodsForEmail) {
                    const methods = await a.fetchSignInMethodsForEmail(email);
                    if (methods && methods.length) {
                        if (methods.indexOf('password') === -1 && methods.indexOf('google.com') !== -1) {
                            return 'This email is registered with Google. Please use Continue with Google to sign in.';
                        }
                        if (methods.indexOf('password') === -1) {
                            return 'This account uses a different sign-in method. Try Continue with Google.';
                        }
                    }
                }
            } catch (_) { /* ignore lookup failures */ }
        }

        switch (code) {
            case 'auth/wrong-password':
            case 'auth/invalid-credential':
            case 'auth/invalid-login-credentials':
                return 'Incorrect email or password. Please try again.';
            case 'auth/user-not-found':
                return 'No account found with that email. Check the address or create an account.';
            case 'auth/invalid-email':
                return 'Please enter a valid email address.';
            case 'auth/too-many-requests':
                return 'Too many attempts. Please wait a few minutes and try again.';
            case 'auth/user-disabled':
                return 'This account has been disabled. Contact support if you need help.';
            case 'auth/network-request-failed':
                return 'Network error. Check your connection and try again.';
            case 'auth/email-already-in-use':
                return 'An account with this email already exists. Try signing in instead.';
            case 'auth/weak-password':
                return 'Password is too weak. Use at least 6 characters.';
            case 'auth/popup-closed-by-user':
                return '';
            case 'auth/popup-blocked':
                return 'Pop-up was blocked. Allow pop-ups for this site and try again.';
            case 'auth/cancelled-popup-request':
                return '';
            case 'auth/account-exists-with-different-credential':
                return 'An account already exists with this email using a different sign-in method. Try Continue with Google or your email password.';
            case 'auth/operation-not-allowed':
                return 'This sign-in method is not enabled. Please try another option.';
            case 'auth/requires-recent-login':
                return 'For security, please sign out and sign back in, then try again.';
            case 'auth/unauthorized-domain':
                return 'This site is not authorized for sign-in yet. Please contact the site owner.';
            case 'auth/auth-domain-config-required':
                return 'Sign-in is misconfigured. Please try again later.';
            case 'auth/internal-error':
                return 'Google sign-in failed. Please allow pop-ups for this site and try again.';
            case 'auth/web-storage-unsupported':
                return 'Your browser is blocking sign-in storage. Try another browser or allow site data.';
            default:
                if (/firebase/i.test(raw) || /auth\//i.test(raw)) {
                    return 'Something went wrong. Please try again.';
                }
                return raw || 'Something went wrong. Please try again.';
        }
    }

    if (loginForm) loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = (document.getElementById('navLoginEmail') || {}).value || '';
        const password = (document.getElementById('navLoginPassword') || {}).value || '';
        if (!email || !password) {
            showNavMessage('Please enter your email and password.', 'error');
            return;
        }
        const a = window.auth || (typeof firebase !== 'undefined' && firebase.auth && firebase.auth());
        if (!a) {
            showNavMessage('Sign-in is still loading. Please wait a moment and try again.', 'error');
            return;
        }
        try {
            await a.signInWithEmailAndPassword(email.trim(), password);
            closeAuthModal();
        } catch (err) {
            const msg = await friendlyAuthError(err, email.trim());
            if (msg) showNavMessage(msg, 'error');
        }
    });

    // Google Sign-In — must call signInWithPopup synchronously from the click
    // (any long await before popup causes the browser to block it)
    async function ensureGoogleUserDoc(user) {
        try {
            const userDb = window.db;
            if (!userDb || !user) return;
            const userRef = userDb.collection('users').doc(user.uid);
            const snap = await userRef.get();
            if (snap.exists) return;
            const displayName = (user.displayName || (user.email ? user.email.split('@')[0] : 'User')).substring(0, 12);
            const usernameLower = displayName.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
            await userRef.set({
                username: displayName,
                usernameLower: usernameLower,
                email: user.email || '',
                photoURL: user.photoURL || null,
                createdAt: new Date().toISOString()
            }, { merge: true });
            localStorage.setItem('usernameLower', usernameLower);
        } catch (e) {
            console.warn('ensureGoogleUserDoc', e);
        }
    }

    function getAuthNow() {
        try {
            if (window.auth) return window.auth;
            if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) {
                window.auth = firebase.auth();
                return window.auth;
            }
            if (typeof firebase !== 'undefined' && firebase.auth && typeof firebaseConfig !== 'undefined') {
                if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
                window.auth = firebase.auth();
                if (!window.db && firebase.firestore) {
                    try { window.db = firebase.firestore(); } catch (_) {}
                }
                return window.auth;
            }
        } catch (e) {
            console.warn('getAuthNow', e);
        }
        return null;
    }

    // Real Google handler (replaces early stub)
    window.__sixersGoogleSignIn = function (fromRegister) {
        console.log('[SixersAuth] Google button clicked', { fromRegister: !!fromRegister, hasFirebase: typeof firebase !== 'undefined', hasAuth: !!(window.auth) });

        try {
            if (fromRegister) {
                var agreed = document.getElementById('navAgreeTerms');
                if (agreed && !agreed.checked) {
                    showNavMessage('Please agree to the Terms of Service, Privacy Policy, and Cookie Policy to continue.', 'error');
                    return false;
                }
            }

            var a = getAuthNow();
            if (!a) {
                showNavMessage('Sign-in is still loading. Wait 2 seconds, then try again.', 'error');
                console.warn('[SixersAuth] auth not ready');
                return false;
            }

            if (typeof firebase === 'undefined' || !firebase.auth || !firebase.auth.GoogleAuthProvider) {
                showNavMessage('Google sign-in is unavailable. Please refresh the page.', 'error');
                return false;
            }

            var provider = new firebase.auth.GoogleAuthProvider();
            provider.setCustomParameters({ prompt: 'select_account' });

            showNavMessage('Opening Google…', 'success');

            a.signInWithPopup(provider)
                .then(function (result) {
                    console.log('[SixersAuth] popup success', result && result.user && result.user.email);
                    if (!result || !result.user) return;
                    return ensureGoogleUserDoc(result.user).then(function () {
                        closeAuthModal();
                    });
                })
                .catch(function (err) {
                    console.error('[SixersAuth] popup error', err && err.code, err);
                    var code = (err && err.code) || '';
                    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
                        showNavMessage('', 'success');
                        return;
                    }
                    if (code === 'auth/popup-blocked') {
                        showNavMessage('Your browser blocked the Google pop-up. Allow pop-ups for sixershoops.com and try again.', 'error');
                        return;
                    }
                    if (code === 'auth/unauthorized-domain') {
                        showNavMessage('This domain is not authorized for Google sign-in. Add sixershoops.com in Firebase Authorized domains.', 'error');
                        return;
                    }
                    if (code === 'auth/internal-error' || code === 'auth/network-request-failed') {
                        showNavMessage('Google sign-in failed to open. Try disabling ad blockers, or use another browser.', 'error');
                        return;
                    }
                    return friendlyAuthError(err).then(function (msg) {
                        if (msg) showNavMessage(msg, 'error');
                        else showNavMessage('Google sign-in failed. Please try again.', 'error');
                    });
                });

            return false;
        } catch (err) {
            console.error('[SixersAuth] setup error', err);
            showNavMessage('Could not start Google sign-in: ' + (err && err.message ? err.message : 'unknown error'), 'error');
            return false;
        }
    };

    // Policy links open in popup
    const policyTitles = {
        terms: 'Terms of Service',
        privacy: 'Privacy Policy',
        cookie: 'Cookie Policy'
    };
    const policyUrls = {
        terms: '/terms-of-service',
        privacy: '/privacy-policy',
        cookie: '/cookie-policy'
    };
    function openPolicyPopup(key) {
        const overlay = document.getElementById('policyPopupOverlay');
        const title = document.getElementById('policyPopupTitle');
        const body = document.getElementById('policyPopupBody');
        if (!overlay || !title || !body) return;
        title.textContent = policyTitles[key] || 'Policy';
        body.innerHTML = '<iframe src="' + (policyUrls[key] || '/') + '" title="' + (policyTitles[key] || 'Policy') + '" loading="lazy"></iframe>';
        overlay.classList.add('open');
        overlay.setAttribute('aria-hidden', 'false');
    }
    function closePolicyPopup() {
        const overlay = document.getElementById('policyPopupOverlay');
        const body = document.getElementById('policyPopupBody');
        if (overlay) {
            overlay.classList.remove('open');
            overlay.setAttribute('aria-hidden', 'true');
        }
        if (body) body.innerHTML = '';
    }
    document.addEventListener('click', function(e) {
        const link = e.target.closest('a.policy-link');
        if (link) {
            e.preventDefault();
            openPolicyPopup(link.getAttribute('data-policy'));
            return;
        }
        if (e.target.id === 'policyPopupClose' || e.target.id === 'policyPopupOverlay') {
            closePolicyPopup();
        }
    });

    if(forgotForm) forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('navForgotEmail').value;
        
        try {
            await auth.sendPasswordResetEmail(email);
            showNavMessage('Password reset email sent! Check your inbox.', 'success');
            setTimeout(() => {
                if (tabs[0]) tabs[0].click();
            }, 3000);
        } catch (err) {
            const msg = await friendlyAuthError(err, email);
            if (msg) showNavMessage(msg, 'error');
        }
    });

    if(profileForm) profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('navProfileName').value;
        const avatarColor = document.getElementById('navAvatarColor').value;

        if (name.length > 12) {
            showNavMessage('Username must be 12 characters or less', 'error');
            return;
        }

        const submitBtn = profileForm.querySelector('.auth-submit-btn');
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Saving…'; }

        try {
            const user = window.auth && window.auth.currentUser;
            if (!user) throw new Error('Please sign in again.');
            const photoURL = (document.getElementById('navProfilePicUrl') || {}).value || '';
            try { await user.updateProfile({ displayName: name }); } catch (ae) { console.warn(ae); }
            if (avatarColor) localStorage.setItem('avatarColor', avatarColor);
            if (photoURL) localStorage.setItem('photoURL', photoURL);
            else localStorage.removeItem('photoURL');

            const usernameLower = (name || '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
            localStorage.setItem('usernameLower', usernameLower);
            if (!window.db) throw new Error('Database not ready. Refresh the page and try again.');
            await window.db.collection('users').doc(user.uid).set({
                username: name,
                usernameLower: usernameLower,
                avatarColor: avatarColor || '#001a57',
                photoURL: photoURL || null,
                updatedAt: new Date().toISOString()
            }, { merge: true });

            try { await user.reload(); } catch (_) {}
            syncStaffFlags(window.auth.currentUser).then(function(){ renderUserNav(window.auth.currentUser); });
            showNavMessage('Settings saved successfully!', 'success');
            setTimeout(closeAuthModal, 1800);
        } catch (err) {
            showNavMessage(err.message || String(err), 'error');
        } finally {
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Save Changes'; }
        }
    });

    const deleteAccountBtn = document.getElementById('deleteAccountBtn');
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', async () => {
            const user = window.auth.currentUser;
            if (!user) return;

            const confirmDelete = confirm('Are you absolutely sure you want to delete your account? This action cannot be undone and you will lose all your Pick\'em progress.');
            
            if (confirmDelete) {
                try {
                    await window.db.collection('users').doc(user.uid).delete().catch(() => {});
                    await user.delete();
                    showNavMessage('Account deleted successfully.', 'success');
                    setTimeout(closeAuthModal, 2000);
                } catch (err) {
                    if (err.code === 'auth/requires-recent-login') {
                        showNavMessage('For security, please sign out and sign back in before deleting your account.', 'error');
                    } else {
                        showNavMessage(err.message, 'error');
                    }
                }
            }
        });
    }

    if(registerForm) registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('navRegisterUsername').value;
        const email = document.getElementById('navRegisterEmail').value;
        const password = document.getElementById('navRegisterPassword').value;
        const confirm = document.getElementById('navRegisterConfirm').value;
        const agreed = document.getElementById('navAgreeTerms');
        
        if (agreed && !agreed.checked) {
            showNavMessage('Please agree to the Terms of Service, Privacy Policy, and Cookie Policy to continue.', 'error');
            return;
        }
        
        if (password !== confirm) {
            showNavMessage('Passwords do not match', 'error');
            return;
        }
        
        try {
            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;
            await user.updateProfile({ displayName: username });
            
            const userDb = window.db || db;
            if (!userDb) throw new Error('Database not ready. Try again.');
            const usernameLower = (username || '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
            localStorage.setItem('usernameLower', usernameLower);
            await userDb.collection('users').doc(user.uid).set({
                username: username,
                usernameLower: usernameLower,
                email: email,
                followerCount: 0,
                followingCount: 0,
                createdAt: new Date().toISOString()
            }, { merge: true });

            await user.reload();
            syncStaffFlags(window.auth.currentUser).then(function(){ renderUserNav(window.auth.currentUser); });

            showNavMessage('Account created! Settings updated.', 'success');
            setTimeout(closeAuthModal, 1500);
        } catch (err) {
            const msg = await friendlyAuthError(err, email);
            if (msg) showNavMessage(msg, 'error');
        }
    });

    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            const open = mobileMenu.classList.toggle('active');
            mobileMenuBtn.classList.toggle('active', open);
            document.body.style.overflow = open ? 'hidden' : '';
        });

        document.addEventListener('click', function(e) {
            if (!mobileMenu.classList.contains('active')) return;
            if (mobileMenu.contains(e.target) || mobileMenuBtn.contains(e.target)) return;
            mobileMenu.classList.remove('active');
            mobileMenuBtn.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    const mobileLinks = document.querySelectorAll('.mobile-nav-link');
    mobileLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (mobileMenuBtn && mobileMenu) {
                mobileMenuBtn.classList.remove('active');
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    });

    const currentLocation = location.pathname;
    const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
    
    navLinks.forEach(link => {
        const href = link.getAttribute('href') || '';
        if (href === currentLocation || 
            (currentLocation === '/' && href === '/')) {
            link.classList.add('active');
        }
        if (link.getAttribute('data-nav') === 'community') {
            if (currentLocation.indexOf('/trade') === 0 ||
                currentLocation.indexOf('/trades') === 0 ||
                currentLocation.indexOf('trade.html') >= 0 ||
                currentLocation.indexOf('trades.html') >= 0 ||
                currentLocation.indexOf('user-profile') >= 0 ||
                currentLocation.indexOf('moderation') >= 0) {
                link.classList.add('active');
            }
        }
    });

    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', function() {
            let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            if (scrollTop > 20) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    const themeToggle = document.getElementById('themeToggle');
    const htmlElement = document.documentElement;
    const systemDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    function savedTheme() {
        try {
            var saved = localStorage.getItem('theme');
            if (saved === 'navy' || saved === 'blue' || saved === 'blue-mode') return 'dark';
            if (saved === 'dark' || saved === 'light') return saved;
        } catch (e) {}
        return null;
    }
    function getTheme() {
        return htmlElement.classList.contains('dark-mode') ? 'dark' : 'light';
    }
    // persist=true only when the user toggles; page load must not save a
    // choice the user never made, or system-preference following breaks.
    function applyTheme(theme, persist) {
        if (theme === 'navy' || theme === 'blue' || theme === 'blue-mode') theme = 'dark';
        if (theme !== 'dark') theme = 'light';
        htmlElement.classList.toggle('dark-mode', theme === 'dark');
        htmlElement.classList.remove('navy-mode');
        htmlElement.setAttribute('data-theme', theme);
        htmlElement.style.colorScheme = theme;
        htmlElement.style.background = theme === 'dark' ? '#101214' : '#ffffff';
        if (persist) {
            try { localStorage.setItem('theme', theme); } catch (e) {}
        }
        var sunIcon = document.querySelector('.sun-icon');
        var moonIcon = document.querySelector('.moon-icon');
        if (sunIcon) sunIcon.style.display = theme === 'dark' ? 'none' : 'block';
        if (moonIcon) moonIcon.style.display = theme === 'dark' ? 'block' : 'none';
        if (themeToggle) {
            themeToggle.setAttribute('title', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
            themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
            themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        }
        // Notify pages that may re-paint charts/canvases
        try { window.dispatchEvent(new CustomEvent('sh-theme-change', { detail: { theme: theme } })); } catch (e) {}
    }

    // Sync icons with whatever the early init already applied; do not persist.
    applyTheme(savedTheme() || 'light', false);

    // Follow live system changes until the user makes their own choice.

    if (themeToggle) themeToggle.addEventListener('click', function() {
        applyTheme(getTheme() === 'light' ? 'dark' : 'light', true);
    });
});


document.addEventListener('click', function(e) {
    const tgt = e.target.closest('.auth-pw-toggle');
    if (tgt) {
        const id = tgt.getAttribute('data-target');
        const input = document.getElementById(id);
        if (input) {
            const showing = input.type === 'text';
            input.type = showing ? 'password' : 'text';
            tgt.classList.toggle('is-on', !showing);
        }
        return;
    }
    const sw = e.target.closest('[data-tab-switch]');
    if (sw) {
        e.preventDefault();
        const which = sw.getAttribute('data-tab-switch');
        const tabBtn = document.querySelector('.auth-modal-tab[data-tab="' + which + '"]');
        if (tabBtn) tabBtn.click();
    }
});


(function () {
  var TM_DRAFTS_KEY = 'sixershoops_trade_drafts_v1';
  var TM_DRAFT_KEY = 'sixershoops_trade_post_draft_v1';

  function getDrafts() {
    try {
      var list = JSON.parse(localStorage.getItem(TM_DRAFTS_KEY) || '[]');
      if (!Array.isArray(list)) list = [];
      try {
        var legacy = localStorage.getItem(TM_DRAFT_KEY);
        if (legacy) {
          var one = JSON.parse(legacy);
          if (one && (one.machineHash || one.title)) {
            list.unshift({
              id: 'd' + Date.now().toString(36),
              title: one.title || 'Untitled draft',
              notes: one.notes || '',
              machineHash: one.machineHash || '',
              teamAbbrs: one.teamAbbrs || [],
              updatedAt: one.updatedAt || Date.now()
            });
            localStorage.setItem(TM_DRAFTS_KEY, JSON.stringify(list));
            localStorage.removeItem(TM_DRAFT_KEY);
          }
        }
      } catch (_) {}
      return list;
    } catch (e) { return []; }
  }
  function setDrafts(list) {
    try { localStorage.setItem(TM_DRAFTS_KEY, JSON.stringify((list || []).slice(0, 25))); } catch (_) {}
  }
  function timeLabel(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    var sec = Math.floor((Date.now() - d.getTime()) / 1000);
    if (sec < 60) return 'just now';
    if (sec < 3600) return Math.floor(sec / 60) + 'm ago';
    if (sec < 86400) return Math.floor(sec / 3600) + 'h ago';
    if (sec < 604800) return Math.floor(sec / 86400) + 'd ago';
    return d.toLocaleDateString();
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function closeGlobalDraftsPanel() {
    var ov = document.getElementById('globalDraftsOverlay');
    if (ov) ov.style.display = 'none';
    try { document.body.style.overflow = ''; } catch (_) {}
  }

  function renderGlobalDraftsList() {
    var body = document.getElementById('globalDraftsBody');
    if (!body) return;
    var list = getDrafts();
    if (!list.length) {
      body.innerHTML = '<div style="padding:2rem 1.25rem;text-align:center;color:#64748b;font-size:.9rem;font-weight:500;">No saved drafts yet. Build a trade and hit Save Draft.</div>';
      return;
    }
    body.innerHTML = list.map(function (d) {
      var teams = (d.teamAbbrs || []).join(' · ');
      return '<div style="display:flex;gap:.75rem;align-items:flex-start;padding:.9rem 1.15rem;border-bottom:1px solid #f1f5f9;">' +
        '<div style="flex:1;min-width:0;">' +
        '<div style="font-weight:800;font-size:.95rem;color:#0f172a;margin-bottom:.2rem;">' + esc(d.title || 'Untitled draft') + '</div>' +
        '<div style="font-size:.75rem;color:#64748b;font-weight:500;">' + esc(teams || 'No teams') +
        (d.updatedAt ? ' · ' + esc(timeLabel(d.updatedAt)) : '') + '</div>' +
        '</div>' +
        '<div style="display:flex;gap:.4rem;flex-shrink:0;">' +
        '<button type="button" class="g-draft-open" data-id="' + esc(d.id) + '" style="border:none;background:#006BB6;color:#fff;font-weight:700;font-size:.75rem;padding:.4rem .75rem;border-radius:8px;cursor:pointer;font-family:inherit;">Open</button>' +
        '<button type="button" class="g-draft-del" data-id="' + esc(d.id) + '" style="border:1px solid #fecaca;background:#fff;color:#dc2626;font-weight:700;font-size:.75rem;padding:.4rem .65rem;border-radius:8px;cursor:pointer;font-family:inherit;">Delete</button>' +
        '</div></div>';
    }).join('');

    body.querySelectorAll('.g-draft-open').forEach(function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        var id = btn.getAttribute('data-id');
        location.href = '/nba-trade-machine.html#draft=' + encodeURIComponent(id);
      };
    });
    body.querySelectorAll('.g-draft-del').forEach(function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        var id = btn.getAttribute('data-id');
        var list = getDrafts();
        var d = list.find(function (x) { return x.id === id; });
        var title = d ? (d.title || 'this draft') : 'this draft';
        if (!confirm('Delete "' + title + '"? This cannot be undone.')) return;
        setDrafts(list.filter(function (x) { return x.id !== id; }));
        renderGlobalDraftsList();
      };
    });
  }

  window.openGlobalDraftsPanel = function () {
    if (typeof window.__tmOpenTradeDrafts === 'function' && /nba-trade-machine\.html/i.test(location.pathname || '')) {
      window.__tmOpenTradeDrafts();
      return;
    }
    if (/nba-trade-machine\.html/i.test(location.pathname || '') && window.__onTradeMachineDrafts) {
      window.__onTradeMachineDrafts();
      return;
    }
    var ov = document.getElementById('globalDraftsOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'globalDraftsOverlay';
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10050;display:none;align-items:center;justify-content:center;padding:1rem;';
      ov.innerHTML =
        '<div style="background:#fff;border-radius:16px;max-width:520px;width:100%;max-height:min(80vh,640px);overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.25);display:flex;flex-direction:column;font-family:Lexend,system-ui,sans-serif;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:1rem 1.15rem;border-bottom:1px solid #e2e8f0;">' +
        '<div style="font-weight:800;font-size:1.05rem;color:#0f172a;">View Drafts</div>' +
        '<button type="button" id="globalDraftsClose" style="border:none;background:transparent;font-size:1.35rem;cursor:pointer;color:#64748b;line-height:1;">×</button>' +
        '</div>' +
        '<div id="globalDraftsBody" style="overflow:auto;flex:1;"></div>' +
        '</div>';
      document.body.appendChild(ov);
      ov.addEventListener('click', function (e) { if (e.target === ov) closeGlobalDraftsPanel(); });
      document.getElementById('globalDraftsClose').onclick = closeGlobalDraftsPanel;
    }
    ov.style.display = 'flex';
    try { document.body.style.overflow = 'hidden'; } catch (_) {}
    renderGlobalDraftsList();
  };

  if (typeof window.openTradeDrafts !== 'function') {
    window.openTradeDrafts = window.openGlobalDraftsPanel;
  } else {
    var _existing = window.openTradeDrafts;
    window.openTradeDrafts = function () {
      if (/nba-trade-machine\.html/i.test(location.pathname || '')) return _existing();
      return window.openGlobalDraftsPanel();
    };
  }
})();
