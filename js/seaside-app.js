/* ==================================================
 * Seaside Hotel - Search Bar, Offers & Demo Auth
 * Note: Account signup/login is a client-side DEMO using
 * localStorage so it works on both PHP and static hosting
 * (e.g., GitHub Pages). Replace with a backend API for production.
 * ================================================== */
(function () {
    'use strict';

    var STORAGE_USERS_KEY = 'seaside_demo_users_v1';
    var STORAGE_SESSION_KEY = 'seaside_demo_session_v1';
    var STORAGE_BOOKINGS_KEY = 'seaside_demo_bookings_v1';

    var ROOM_CATALOG = {
        'Standard Room': {
            rate: 2900,
            guests: 2,
            category: 'room',
            size: '30 ft',
            bed: 'Queen Bed',
            view: 'Garden & Courtyard',
            amenities: 'Free Wi-Fi, Smart TV, Coffee Maker, Work Desk',
            img: 'images/room/1.jpg',
            altImg: 'images/room/1-alt.jpg',
            price: '₹2,900 / night',
            meta: '2 Guests · 30 ft'
        },
        'Deluxe Room': {
            rate: 3900,
            guests: 2,
            category: 'room',
            size: '35 ft',
            bed: 'King Bed',
            view: 'Private Balcony',
            amenities: 'Free Wi-Fi, Complimentary Breakfast, Rain Shower, Balcony',
            img: 'images/room/2.jpg',
            altImg: 'images/room/2-alt.jpg',
            price: '₹3,900 / night',
            meta: '2 Guests · 35 ft'
        },
        'Premier Room': {
            rate: 4900,
            guests: 2,
            category: 'room',
            size: '40 ft',
            bed: 'King Bed',
            view: 'Ocean / City Skyline',
            amenities: 'Free Wi-Fi, Breakfast Included, Lounge Access, 24/7 Concierge',
            img: 'images/room/3.jpg',
            altImg: 'images/room/3-alt.jpg',
            price: '₹4,900 / night',
            meta: '2 Guests · 40 ft'
        },
        'Family Suite': {
            rate: 5900,
            guests: 4,
            category: 'suite',
            size: '60 ft',
            bed: '2 Queen Beds',
            view: 'Poolside View',
            amenities: 'Free Wi-Fi, Breakfast for 4, Living Lounge, Kitchenette',
            img: 'images/room/4.jpg',
            altImg: 'images/room/4-alt.jpg',
            price: '₹5,900 / night',
            meta: '4 Guests · 60 ft'
        },
        'Luxury Suite': {
            rate: 7900,
            guests: 4,
            category: 'suite',
            size: '70 ft',
            bed: 'King + Sofa Bed',
            view: 'Panoramic Coastal View',
            amenities: 'Free Wi-Fi, Airport Pickup, Soaking Tub, Private Bar',
            img: 'images/room/5.jpg',
            altImg: 'images/room/5-alt.jpg',
            price: '₹7,900 / night',
            meta: '4 Guests · 70 ft'
        },
        'President Suite': {
            rate: 9900,
            guests: 4,
            category: 'suite',
            size: '90 ft',
            bed: 'Master King Suite',
            view: '360° Sea & Sunset Terrace',
            amenities: 'Free Wi-Fi, Private Terrace, Chauffeur Transfer, Dining Credit',
            img: 'images/room/6.jpg',
            altImg: 'images/room/6-alt.jpg',
            price: '₹9,900 / night',
            meta: '4 Guests · 90 ft'
        },
        'Presidential Suite': {
            rate: 9900,
            guests: 4,
            category: 'suite',
            size: '90 ft',
            bed: 'Master King Suite',
            view: '360° Sea & Sunset Terrace',
            amenities: 'Free Wi-Fi, Private Terrace, Chauffeur Transfer, Dining Credit',
            img: 'images/room/6.jpg',
            altImg: 'images/room/6-alt.jpg',
            price: '₹9,900 / night',
            meta: '4 Guests · 90 ft'
        }
    };

    var PROMO_CODES = {
        WELCOME15: { label: 'New User Welcome Deal — 15% OFF your first stay!', discount: 15 },
        EARLY25: { label: 'Early Bird Offer — 25% OFF advance bookings!', discount: 25 },
        WEEKEND20: { label: 'Weekend Escape — 20% OFF Fri–Sun stays!', discount: 20 },
        FLASH40: { label: 'Limited Flash Deal — 40% OFF Deluxe & Suites!', discount: 40 },
        SHABU2FOR1: { label: 'Pay 1 Get 2 Dining Package applied to your booking!', discount: 10 },
        GRILLNIGHT: { label: 'Shabu & Grill complimentary dinner package noted!', discount: 10 }
    };

    /* ---------------- Toast Helper ---------------- */
    function showToast(message) {
        var toast = document.getElementById('ss-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'ss-toast';
            toast.className = 'ss-toast';
            toast.setAttribute('role', 'status');
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(function () {
            toast.classList.remove('show');
        }, 3200);
    }

    /* ---------------- Demo Auth Helpers ---------------- */
    function readUsers() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_USERS_KEY) || '[]');
        } catch (e) {
            return [];
        }
    }

    function writeUsers(users) {
        localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
    }

    function getSession() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_SESSION_KEY) || 'null');
        } catch (e) {
            return null;
        }
    }

    function setSession(user) {
        if (user) {
            localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify({
                name: user.name,
                email: user.email,
                phone: user.phone || ''
            }));
        } else {
            localStorage.removeItem(STORAGE_SESSION_KEY);
        }
        renderAuthUI();
    }

    function hashPassword(password, salt) {
        var input = salt + ':' + password;
        if (window.crypto && window.crypto.subtle && window.TextEncoder) {
            return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input)).then(function (buf) {
                return Array.prototype.map.call(new Uint8Array(buf), function (b) {
                    return ('00' + b.toString(16)).slice(-2);
                }).join('');
            });
        }
        // Simple non-cryptographic fallback strictly for local demo environments without WebCrypto
        var hash = 0;
        for (var i = 0; i < input.length; i++) {
            hash = ((hash << 5) - hash) + input.charCodeAt(i);
            hash |= 0;
        }
        return Promise.resolve('demo-' + Math.abs(hash).toString(16));
    }

    function makeSalt() {
        return Math.random().toString(36).slice(2) + Date.now().toString(36);
    }

    function firstName(fullName) {
        return (fullName || 'Guest').trim().split(/\s+/)[0];
    }

    function renderAuthUI() {
        var session = getSession();
        var actionContainers = document.querySelectorAll('[data-ss-auth-slot]');

        actionContainers.forEach(function (container) {
            if (session) {
                var initial = firstName(session.name).charAt(0).toUpperCase();
                container.innerHTML = '';

                var wrap = document.createElement('div');
                wrap.className = 'ss-user-menu';

                var chip = document.createElement('span');
                chip.className = 'ss-user-chip';

                var av = document.createElement('span');
                av.className = 'ss-user-avatar';
                av.textContent = initial;

                var label = document.createElement('span');
                label.textContent = 'Hi, ' + firstName(session.name);

                chip.appendChild(av);
                chip.appendChild(label);

                var tripsLink = document.createElement('a');
                tripsLink.href = 'bookings.html';
                tripsLink.className = 'ss-btn-outline';
                tripsLink.textContent = 'My Bookings';

                var logoutBtn = document.createElement('button');
                logoutBtn.type = 'button';
                logoutBtn.className = 'ss-btn-outline';
                logoutBtn.textContent = 'Sign out';
                logoutBtn.addEventListener('click', function () {
                    setSession(null);
                    showToast('Signed out successfully.');
                });

                wrap.appendChild(chip);
                wrap.appendChild(tripsLink);
                wrap.appendChild(logoutBtn);
                container.appendChild(wrap);
            } else {
                container.innerHTML =
                    '<a href="register.html" class="ss-btn-outline" data-ss-open-auth="register">Register</a>' +
                    '<a href="login.html" class="ss-btn-gold" data-ss-open-auth="login">Sign in</a>';
            }
        });

        // Update mobile drawer auth slots
        document.querySelectorAll('[data-ss-mobile-auth]').forEach(function (box) {
            if (session) {
                box.innerHTML = '';
                var info = document.createElement('span');
                info.className = 'ss-user-chip';
                info.textContent = 'Signed in as ' + session.name;
                var trips = document.createElement('a');
                trips.href = 'bookings.html';
                trips.className = 'ss-btn-gold';
                trips.textContent = 'My Bookings';
                var out = document.createElement('button');
                out.type = 'button';
                out.className = 'ss-btn-outline';
                out.textContent = 'Sign out';
                out.addEventListener('click', function () {
                    setSession(null);
                    showToast('Signed out successfully.');
                });
                box.appendChild(info);
                box.appendChild(trips);
                box.appendChild(out);
            } else {
                box.innerHTML =
                    '<a href="register.html" class="ss-btn-outline">Register (Free)</a>' +
                    '<a href="login.html" class="ss-btn-gold">Sign in</a>';
            }
        });

        // Update member CTA headline if present
        var memberBanner = document.getElementById('ss-member-banner-text');
        if (memberBanner) {
            if (session) {
                memberBanner.innerHTML = '<h3>Welcome back, ' + escapeHtml(firstName(session.name)) + '!</h3>' +
                    '<p>Your member welcome code <code>WELCOME15</code> is unlocked — enjoy 15% off your next Seaside stay.</p>';
            } else {
                memberBanner.innerHTML = '<h3>New here? Sign up &amp; save 15%</h3>' +
                    '<p>Create a free Seaside account to unlock member rates, faster booking, and promo code <code>WELCOME15</code> on your first stay.</p>';
            }
        }
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function registerUser(name, email, phone, password, confirmPassword, msgEl, onSuccess) {
        email = (email || '').trim().toLowerCase();
        name = (name || '').trim();
        phone = (phone || '').trim();

        function fail(text) {
            if (msgEl) {
                msgEl.className = 'ss-form-msg error';
                msgEl.textContent = text;
            }
        }

        if (name.length < 2) return fail('Please enter your full name.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Please enter a valid email address.');
        if (!password || password.length < 6) return fail('Password must be at least 6 characters.');
        if (password !== confirmPassword) return fail('Passwords do not match.');

        var users = readUsers();
        if (users.some(function (u) { return u.email === email; })) {
            return fail('An account with this email already exists. Please sign in instead.');
        }

        var salt = makeSalt();
        hashPassword(password, salt).then(function (hash) {
            var newUser = { name: name, email: email, phone: phone, salt: salt, hash: hash, createdAt: new Date().toISOString() };
            users.push(newUser);
            writeUsers(users);
            setSession(newUser);
            if (msgEl) {
                msgEl.className = 'ss-form-msg success';
                msgEl.textContent = 'Account created! Your new-user code WELCOME15 is ready to use.';
            }
            showToast('Welcome, ' + firstName(name) + '! Use code WELCOME15 for 15% off.');
            if (onSuccess) onSuccess(newUser);
        });
    }

    function loginUser(email, password, msgEl, onSuccess) {
        email = (email || '').trim().toLowerCase();

        function fail(text) {
            if (msgEl) {
                msgEl.className = 'ss-form-msg error';
                msgEl.textContent = text;
            }
        }

        if (!email || !password) return fail('Please enter both your email and password.');

        var users = readUsers();
        var user = users.find(function (u) { return u.email === email; });
        if (!user) return fail('No demo account found for that email. Register first to create one.');

        hashPassword(password, user.salt).then(function (hash) {
            if (hash !== user.hash) return fail('Incorrect password. Please try again.');
            setSession(user);
            if (msgEl) {
                msgEl.className = 'ss-form-msg success';
                msgEl.textContent = 'Signed in successfully! Redirecting...';
            }
            showToast('Welcome back, ' + firstName(user.name) + '!');
            if (onSuccess) onSuccess(user);
        });
    }

    /* ---------------- Password Toggle ---------------- */
    function wirePasswordToggles() {
        document.querySelectorAll('.ss-pw-toggle').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var target = document.getElementById(btn.getAttribute('data-target'));
                if (!target) return;
                var icon = btn.querySelector('i');
                if (target.type === 'password') {
                    target.type = 'text';
                    if (icon) icon.className = 'fa fa-eye-slash';
                } else {
                    target.type = 'password';
                    if (icon) icon.className = 'fa fa-eye';
                }
            });
        });
    }

    /* ---------------- Standalone Auth Pages ---------------- */
    function initStandaloneAuthForms() {
        var loginForm = document.getElementById('ss-login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', function (e) {
                e.preventDefault();
                var msgEl = document.getElementById('ss-login-msg');
                loginUser(
                    loginForm.email.value,
                    loginForm.password.value,
                    msgEl,
                    function () {
                        setTimeout(function () { window.location.href = 'index.html'; }, 700);
                    }
                );
            });
        }

        var registerForm = document.getElementById('ss-register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', function (e) {
                e.preventDefault();
                var msgEl = document.getElementById('ss-register-msg');
                registerUser(
                    registerForm.fullName.value,
                    registerForm.email.value,
                    registerForm.phone ? registerForm.phone.value : '',
                    registerForm.password.value,
                    registerForm.confirmPassword.value,
                    msgEl,
                    function () {
                        setTimeout(function () { window.location.href = 'booking.html?offer=WELCOME15'; }, 1000);
                    }
                );
            });
        }
    }

    /* ---------------- Sticky Header, Sliding Pill & Page Transitions ---------------- */
    function initHeader() {
        var header = document.querySelector('.ss-header');
        if (!header) return;

        function onScroll() {
            if (window.scrollY > 40) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        var toggle = document.getElementById('ss-mobile-toggle');
        var drawer = document.getElementById('ss-mobile-drawer');
        if (toggle && drawer) {
            toggle.addEventListener('click', function () {
                var isOpen = drawer.classList.toggle('open');
                toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            });
            drawer.querySelectorAll('a').forEach(function (a) {
                a.addEventListener('click', function () {
                    drawer.classList.remove('open');
                });
            });
        }

        initSlidingNavPill();
        initMenuSlideTransitions();
        initScrollReveal();
    }

    function initSlidingNavPill() {
        var nav = document.querySelector('.ss-nav-links');
        if (!nav) return;

        var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
        if (!links.length) return;

        var slider = nav.querySelector('.ss-nav-slider');
        if (!slider) {
            slider = document.createElement('span');
            slider.className = 'ss-nav-slider';
            slider.setAttribute('aria-hidden', 'true');
            nav.insertBefore(slider, nav.firstChild);
        }

        function moveSlider(target) {
            if (!target || !target.offsetWidth) return;
            nav.classList.add('has-slider');
            slider.style.width = target.offsetWidth + 'px';
            slider.style.transform = 'translate3d(' + target.parentElement.offsetLeft + 'px, 0, 0)';
        }

        function getActiveLink() {
            return nav.querySelector('a.active') || links[0];
        }

        links.forEach(function (link) {
            link.addEventListener('mouseenter', function () {
                moveSlider(link);
            });
            link.addEventListener('focus', function () {
                moveSlider(link);
            });
            link.addEventListener('click', function () {
                if (link.getAttribute('href') && link.getAttribute('href').charAt(0) === '#') {
                    links.forEach(function (l) { l.classList.remove('active'); });
                    link.classList.add('active');
                    moveSlider(link);
                }
            });
        });

        nav.addEventListener('mouseleave', function () {
            moveSlider(getActiveLink());
        });

        window.addEventListener('resize', function () {
            moveSlider(getActiveLink());
        });

        // Initial position + after web fonts settle
        moveSlider(getActiveLink());
        setTimeout(function () { moveSlider(getActiveLink()); }, 250);

        // Scroll-spy on index.html so the menu pill slides smoothly across sections
        var destSection = document.getElementById('section-destinations');
        var offersSection = document.getElementById('section-offers');
        var roomsSection = document.getElementById('section-rooms');
        if (destSection || offersSection || roomsSection) {
            var staysLink = nav.querySelector('a[href="index.html"]');
            var offersLink = nav.querySelector('a[href="offer.html"]');
            var destLink = nav.querySelector('a[href="#section-destinations"]');
            var roomsLink = nav.querySelector('a[href="room.html"]');

            window.addEventListener('scroll', function () {
                var y = window.scrollY + 180;
                var current = staysLink;
                if (roomsSection && y >= roomsSection.offsetTop) {
                    current = roomsLink || current;
                } else if (destSection && y >= destSection.offsetTop) {
                    current = destLink || current;
                } else if (offersSection && y >= offersSection.offsetTop) {
                    current = offersLink || current;
                }
                if (current && !current.classList.contains('active')) {
                    links.forEach(function (l) { l.classList.remove('active'); });
                    current.classList.add('active');
                    moveSlider(current);
                }
            }, { passive: true });
        }
    }

    function initMenuSlideTransitions() {
        var navOrder = [
            'index.html', 'index-slider-2.html', 'index-slider-3.html',
            'index-room-slider-1.html', 'index-snowy.html', 'index-video-background.html',
            'room.html', 'room-2-cols.html', 'room-single.html',
            'offer.html', 'booking.html', 'gallery.html',
            'blog.html', 'blog-single.html', 'about.html', 'contact.html',
            'register.html', 'login.html'
        ];

        function pageIndex(href) {
            var clean = (href || '').split('?')[0].split('#')[0].split('/').pop() || 'index.html';
            var idx = navOrder.indexOf(clean);
            return idx === -1 ? 99 : idx;
        }

        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reduced) {
            try {
                var dir = sessionStorage.getItem('ss_slide_dir');
                if (dir === 'next' || dir === 'prev') {
                    document.documentElement.classList.add('ss-slide-enter-' + dir);
                    sessionStorage.removeItem('ss_slide_dir');
                    setTimeout(function () {
                        document.documentElement.classList.remove('ss-slide-enter-next', 'ss-slide-enter-prev');
                    }, 500);
                }
            } catch (e) {}
        }

        window.addEventListener('pageshow', function () {
            document.documentElement.classList.remove('ss-slide-leave-next', 'ss-slide-leave-prev');
        });

        var currentIdx = pageIndex(window.location.pathname);

        document.querySelectorAll('.ss-header a[href], .ss-mobile-drawer a[href]').forEach(function (link) {
            link.addEventListener('click', function (e) {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank') return;
                var href = link.getAttribute('href');
                if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) return;
                if (href.indexOf('http://') === 0 || href.indexOf('https://') === 0) return;
                if (reduced) return;

                var targetIdx = pageIndex(href);
                var slideDir = targetIdx >= currentIdx ? 'next' : 'prev';

                // Slide menu indicator immediately before page slide
                var nav = document.querySelector('.ss-nav-links');
                var slider = nav && nav.querySelector('.ss-nav-slider');
                if (nav && slider && link.closest('.ss-nav-links')) {
                    nav.classList.add('has-slider');
                    slider.style.width = link.offsetWidth + 'px';
                    slider.style.transform = 'translate3d(' + link.parentElement.offsetLeft + 'px, 0, 0)';
                }

                e.preventDefault();
                try { sessionStorage.setItem('ss_slide_dir', slideDir); } catch (err) {}
                document.documentElement.classList.add('ss-slide-leave-' + slideDir);
                setTimeout(function () {
                    window.location.href = href;
                }, 220);
            });
        });
    }

    /* ---------------- Liquid Glass Ambient Blobs ---------------- */
    function initLiquidBlobs() {
        if (document.querySelector('.ss-liquid-blobs')) return;
        var wrap = document.createElement('div');
        wrap.className = 'ss-liquid-blobs';
        wrap.setAttribute('aria-hidden', 'true');
        wrap.innerHTML = '<span></span><span></span><span></span>';
        document.body.insertBefore(wrap, document.body.firstChild);
    }

    function initScrollReveal() {
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var sections = document.querySelectorAll(
            '#section-offers, .ss-section-alt, #section-destinations, #section-rooms, #section-intro, section.jarallax, #section-main, footer.ss-footer, footer.no-top'
        );
        var cards = document.querySelectorAll(
            '#section-offers .ss-offer-card, #section-destinations .ss-dest-card, #section-rooms .de-room, .ss-member-banner, #section-main .de-room, #section-main .card-image-1'
        );

        var targets = [];
        sections.forEach(function (el) {
            if (!el.classList.contains('ss-hero') && el.id !== 'subheader') {
                el.classList.add('ss-section-reveal');
                targets.push(el);
            }
        });
        cards.forEach(function (el) {
            el.classList.add('ss-reveal');
            targets.push(el);
        });

        if (!targets.length) return;

        if (reduced || !('IntersectionObserver' in window)) {
            targets.forEach(function (el) { el.classList.add('is-visible'); });
            return;
        }

        // Immediately reveal items already inside the initial viewport
        var vh = window.innerHeight || document.documentElement.clientHeight;
        targets.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.top < vh * 0.92) {
                el.classList.add('is-visible');
            }
        });

        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

        targets.forEach(function (el) {
            if (!el.classList.contains('is-visible')) {
                observer.observe(el);
            }
        });
    }

    /* ---------------- Hero Search Bar ---------------- */
    function initHeroSearch() {
        var form = document.getElementById('ss-hero-search-form');
        if (!form) return;

        var dateInput = document.getElementById('ss-hero-dates');
        if (dateInput && window.jQuery && window.jQuery.fn.daterangepicker && window.moment) {
            var start = window.moment().startOf('day');
            var end = window.moment().startOf('day').add(1, 'days');
            window.jQuery(dateInput).daterangepicker({
                autoUpdateInput: true,
                linkedCalendars: true,
                showCustomRangeLabel: false,
                startDate: start,
                endDate: end,
                minDate: start,
                opens: 'center',
                locale: {
                    format: 'MMM DD, YYYY',
                    separator: ' — ',
                    applyLabel: 'Apply dates',
                    cancelLabel: 'Reset'
                }
            });
        }

        // Occupancy popover
        var state = { adults: 2, children: 0, rooms: 1, flex: 'Exact dates' };
        var trigger = document.getElementById('ss-guests-trigger');
        var popover = document.getElementById('ss-guests-popover');
        var summary = document.getElementById('ss-guests-summary');
        var doneBtn = document.getElementById('ss-guests-done');

        function updateSummary() {
            if (!summary) return;
            summary.textContent =
                state.adults + (state.adults === 1 ? ' adult' : ' adults') + ' · ' +
                state.children + (state.children === 1 ? ' child' : ' children') + ' · ' +
                state.rooms + (state.rooms === 1 ? ' room' : ' rooms');
            document.getElementById('ss-val-adults').textContent = state.adults;
            document.getElementById('ss-val-children').textContent = state.children;
            document.getElementById('ss-val-rooms').textContent = state.rooms;
        }

        if (trigger && popover) {
            trigger.addEventListener('click', function (e) {
                if (e.target.closest('.ss-guests-popover')) return;
                popover.classList.toggle('open');
            });

            popover.querySelectorAll('[data-guest-op]').forEach(function (btn) {
                btn.addEventListener('click', function (e) {
                    e.stopPropagation();
                    var field = btn.getAttribute('data-field');
                    var delta = parseInt(btn.getAttribute('data-guest-op'), 10);
                    var min = field === 'children' ? 0 : 1;
                    var max = 10;
                    state[field] = Math.min(max, Math.max(min, state[field] + delta));
                    updateSummary();
                });
            });

            if (doneBtn) {
                doneBtn.addEventListener('click', function (e) {
                    e.stopPropagation();
                    popover.classList.remove('open');
                });
            }

            document.addEventListener('click', function (e) {
                if (!trigger.contains(e.target)) {
                    popover.classList.remove('open');
                }
            });
            updateSummary();
        }

        // Flexible date pills
        document.querySelectorAll('.ss-flex-pill').forEach(function (pill) {
            pill.addEventListener('click', function () {
                document.querySelectorAll('.ss-flex-pill').forEach(function (p) { p.classList.remove('active'); });
                pill.classList.add('active');
                state.flex = pill.getAttribute('data-flex') || 'Exact dates';
            });
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var dest = document.getElementById('ss-hero-destination').value || 'Mumbai, India';
            var dates = dateInput ? dateInput.value : '';
            var params = new URLSearchParams({
                destination: dest,
                dates: dates,
                adults: String(state.adults),
                children: String(state.children),
                rooms: String(state.rooms),
                flex: state.flex
            });
            window.location.href = 'booking.html?' + params.toString();
        });
    }

    /* ---------------- Offer Copy & Category Filter ---------------- */
    function initOffers() {
        document.querySelectorAll('[data-copy-code]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var code = btn.getAttribute('data-copy-code');
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(code).then(function () {
                        showToast('Promo code ' + code + ' copied!');
                    }).catch(function () {
                        showToast('Promo code: ' + code);
                    });
                } else {
                    var tmp = document.createElement('input');
                    tmp.value = code;
                    document.body.appendChild(tmp);
                    tmp.select();
                    try { document.execCommand('copy'); } catch (e) {}
                    document.body.removeChild(tmp);
                    showToast('Promo code ' + code + ' copied!');
                }
            });
        });

        var filterBtns = document.querySelectorAll('.ss-filter-btn[data-offer-filter]');
        if (filterBtns.length) {
            filterBtns.forEach(function (btn) {
                btn.addEventListener('click', function () {
                    var cat = btn.getAttribute('data-offer-filter');
                    filterBtns.forEach(function (b) { b.classList.remove('active'); });
                    btn.classList.add('active');
                    document.querySelectorAll('[data-offer-category]').forEach(function (card) {
                        if (cat === 'all' || card.getAttribute('data-offer-category') === cat) {
                            card.style.display = '';
                        } else {
                            card.style.display = 'none';
                        }
                    });
                });
            });
        }
    }

    /* ---------------- Booking Page Pre-fill & Promo Validation ---------------- */
    function initBookingPrefill() {
        var promoInput = document.getElementById('promo-code');
        var promoFeedback = document.getElementById('ss-promo-feedback');
        var destSelect = document.getElementById('destination');
        var dateInput = document.getElementById('date-picker');
        var roomSelect = document.getElementById('room-type');

        if (!promoInput && !destSelect) return;

        var params = new URLSearchParams(window.location.search);

        if (destSelect && params.get('destination')) {
            var targetDest = params.get('destination');
            for (var i = 0; i < destSelect.options.length; i++) {
                if (destSelect.options[i].value.toLowerCase() === targetDest.toLowerCase()) {
                    destSelect.selectedIndex = i;
                    break;
                }
            }
        }

        if (roomSelect && params.get('room')) {
            var targetRoom = params.get('room');
            for (var r = 0; r < roomSelect.options.length; r++) {
                if (roomSelect.options[r].value.toLowerCase() === targetRoom.toLowerCase()) {
                    roomSelect.selectedIndex = r;
                    break;
                }
            }
        }

        var adultsInput = document.querySelector('input[name="Adults"]');
        var childrenInput = document.querySelector('input[name="Children"]');
        var roomsInput = document.querySelector('input[name="Rooms"]');
        if (adultsInput && params.get('adults')) adultsInput.value = params.get('adults');
        if (childrenInput && params.get('children')) childrenInput.value = params.get('children');
        if (roomsInput && params.get('rooms')) roomsInput.value = params.get('rooms');

        if (dateInput && params.get('dates')) {
            setTimeout(function () {
                dateInput.value = params.get('dates').replace(' — ', ' - ');
            }, 150);
        }

        // Pre-fill signed-in member details
        var session = getSession();
        if (session) {
            var nameEl = document.getElementById('name');
            var emailEl = document.getElementById('email');
            var phoneEl = document.getElementById('phone');
            if (nameEl && !nameEl.value) nameEl.value = session.name;
            if (emailEl && !emailEl.value) emailEl.value = session.email;
            if (phoneEl && !phoneEl.value && session.phone) phoneEl.value = session.phone;
        }

        function checkPromo() {
            if (!promoInput || !promoFeedback) return;
            var code = promoInput.value.trim().toUpperCase();
            if (!code) {
                promoFeedback.className = 'ss-promo-feedback';
                promoFeedback.textContent = '';
                return;
            }
            if (PROMO_CODES[code]) {
                promoFeedback.className = 'ss-promo-feedback valid';
                promoFeedback.textContent = '✓ ' + PROMO_CODES[code].label;
            } else {
                promoFeedback.className = 'ss-promo-feedback invalid';
                promoFeedback.textContent = 'Code not recognized. Try WELCOME15, WEEKEND20, EARLY25, or FLASH40.';
            }
        }

        if (promoInput) {
            if (params.get('offer')) {
                promoInput.value = params.get('offer').toUpperCase();
            }
            promoInput.addEventListener('input', checkPromo);
            checkPromo();
        }
    }

    /* ---------------- Dynamic Room Background on Booking ---------------- */
    function initRoomBackgroundSwitcher() {
        var bg = document.getElementById('background');
        var roomSelect = document.getElementById('room-type');
        if (!bg || !roomSelect) return;

        // Preload room images for instant zero-flicker switching
        Object.keys(ROOM_CATALOG).forEach(function (key) {
            var r = ROOM_CATALOG[key];
            var i1 = new Image();
            i1.src = r.img;
            var i2 = new Image();
            i2.src = r.altImg;
        });

        // Two crossfading layers inside #background + readability vignette
        var layerA = document.createElement('div');
        layerA.className = 'ss-bg-layer';
        var layerB = document.createElement('div');
        layerB.className = 'ss-bg-layer';
        var vignette = document.createElement('div');
        vignette.className = 'ss-bg-vignette';
        bg.appendChild(layerA);
        bg.appendChild(layerB);
        bg.appendChild(vignette);

        var activeLayer = 0;
        var useAltAngle = false;
        var currentRoomName = roomSelect.value || 'Standard Room';

        // Ensure preview strip sits outside .select-room so designesia.js room cloning never duplicates it
        var previewBox = document.getElementById('ss-room-preview');
        if (!previewBox) {
            var step2 = document.getElementById('step-2');
            if (step2 && step2.parentNode) {
                previewBox = document.createElement('div');
                previewBox.id = 'ss-room-preview';
                previewBox.className = 'ss-room-preview';
                step2.parentNode.insertBefore(previewBox, step2);
            }
        }

        function updateBackground(roomName, toggleAngle) {
            var key = ROOM_CATALOG[roomName] ? roomName : 'Standard Room';
            var info = ROOM_CATALOG[key];
            if (toggleAngle) {
                useAltAngle = !useAltAngle;
            } else if (roomName !== currentRoomName) {
                useAltAngle = false;
            }
            currentRoomName = key;
            var imgPath = useAltAngle ? info.altImg : info.img;

            var incoming = activeLayer === 0 ? layerB : layerA;
            var outgoing = activeLayer === 0 ? layerA : layerB;
            incoming.style.backgroundImage = 'url("' + imgPath + '")';
            incoming.style.zIndex = '1';
            outgoing.style.zIndex = '0';

            // Force reflow so transition runs reliably across Safari & Chrome
            void incoming.offsetWidth;
            incoming.classList.add('is-active');
            outgoing.classList.remove('is-active');
            activeLayer = activeLayer === 0 ? 1 : 0;

            if (previewBox) {
                previewBox.innerHTML = '';

                var left = document.createElement('div');
                left.className = 'ss-room-preview-left';

                var thumb = document.createElement('img');
                thumb.className = 'ss-room-preview-thumb';
                thumb.src = imgPath;
                thumb.alt = key;

                var meta = document.createElement('div');
                meta.className = 'ss-room-preview-meta';
                var title = document.createElement('strong');
                title.textContent = key + (useAltAngle ? ' (Interior View)' : '');
                var sub = document.createElement('span');
                sub.textContent = info.price + ' · ' + info.meta;
                meta.appendChild(title);
                meta.appendChild(sub);

                left.appendChild(thumb);
                left.appendChild(meta);

                var angleBtn = document.createElement('button');
                angleBtn.type = 'button';
                angleBtn.className = 'ss-room-angle-btn';
                angleBtn.innerHTML = '<i class="fa fa-picture-o"></i> ' + (useAltAngle ? 'Main View' : 'Interior View');
                angleBtn.addEventListener('click', function () {
                    updateBackground(currentRoomName, true);
                });

                previewBox.appendChild(left);
                previewBox.appendChild(angleBtn);
            }
        }

        // Listen on primary & any cloned extra room dropdowns
        document.addEventListener('change', function (e) {
            if (e.target && e.target.id && e.target.id.indexOf('room-type') === 0) {
                updateBackground(e.target.value, false);
            }
        });

        // Initial room background (after query pre-fill)
        updateBackground(roomSelect.value, false);
    }

    /* ---------------- Saved Demo Bookings Helpers ---------------- */
    function readBookings() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_BOOKINGS_KEY) || '[]');
        } catch (e) {
            return [];
        }
    }

    function writeBookings(list) {
        localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(list));
    }

    function formatINR(num) {
        return '₹' + Math.round(num).toLocaleString('en-IN');
    }

    function parseNights(dateStr) {
        if (!dateStr) return 1;
        var parts = dateStr.split(/\s*(?:—|-)\s*/);
        if (parts.length < 2) return 1;
        var d1 = window.moment ? window.moment(parts[0], ['MMMM DD, YYYY', 'MMM DD, YYYY'], true) : null;
        var d2 = window.moment ? window.moment(parts[1], ['MMMM DD, YYYY', 'MMM DD, YYYY'], true) : null;
        if (d1 && d2 && d1.isValid() && d2.isValid()) {
            var diff = d2.diff(d1, 'days');
            return diff > 0 ? diff : 1;
        }
        var t1 = Date.parse(parts[0]);
        var t2 = Date.parse(parts[1]);
        if (!isNaN(t1) && !isNaN(t2) && t2 > t1) {
            return Math.max(1, Math.round((t2 - t1) / 86400000));
        }
        return 1;
    }

    function calculateStayBreakdown(roomName, dateStr, roomCount, promoCode) {
        var info = ROOM_CATALOG[roomName] || ROOM_CATALOG['Standard Room'];
        var nights = parseNights(dateStr);
        var rooms = Math.max(1, parseInt(roomCount, 10) || 1);
        var base = info.rate * nights * rooms;
        var code = (promoCode || '').trim().toUpperCase();
        var promo = PROMO_CODES[code] || null;
        var discountPct = promo ? promo.discount : 0;
        var discountAmt = Math.round(base * (discountPct / 100));
        var subtotal = Math.max(0, base - discountAmt);
        var tax = Math.round(subtotal * 0.12);
        var total = subtotal + tax;
        return {
            roomName: roomName,
            info: info,
            nights: nights,
            rooms: rooms,
            base: base,
            code: promo ? code : '',
            discountPct: discountPct,
            discountAmt: discountAmt,
            tax: tax,
            total: total
        };
    }

    function buildQrGrid(seed) {
        var qr = document.createElement('div');
        qr.className = 'ss-pass-qr';
        qr.setAttribute('aria-hidden', 'true');
        var hash = 7;
        for (var c = 0; c < seed.length; c++) {
            hash = (hash * 31 + seed.charCodeAt(c)) % 999983;
        }
        for (var i = 0; i < 25; i++) {
            var cell = document.createElement('i');
            var corner = (i === 0 || i === 4 || i === 20 || i === 24 || i === 12);
            var bit = ((hash >> (i % 16)) & 1) === 1;
            if (corner || bit) cell.className = 'on';
            qr.appendChild(cell);
        }
        return qr;
    }

    function openBookingPassModal(booking, emailNotice) {
        var modal = document.getElementById('ss-booking-pass-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'ss-booking-pass-modal';
            modal.className = 'ss-modal-backdrop';
            modal.innerHTML = '<div class="ss-modal-card ss-pass-card" role="dialog" aria-modal="true" aria-labelledby="ss-pass-title"></div>';
            document.body.appendChild(modal);
            modal.addEventListener('click', function (e) {
                if (e.target === modal) modal.classList.remove('open');
            });
        }

        var card = modal.querySelector('.ss-modal-card');
        card.innerHTML = '';

        var closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'ss-modal-close ss-no-print';
        closeBtn.setAttribute('aria-label', 'Close');
        closeBtn.innerHTML = '&times;';
        closeBtn.addEventListener('click', function () {
            modal.classList.remove('open');
        });

        var header = document.createElement('div');
        header.className = 'ss-pass-header';
        var leftH = document.createElement('div');
        var title = document.createElement('h3');
        title.id = 'ss-pass-title';
        title.className = 'mb-1';
        title.textContent = 'Seaside Digital Booking Pass';
        var ref = document.createElement('small');
        ref.style.color = '#f6d5a8';
        ref.textContent = 'Reference: ' + booking.id;
        leftH.appendChild(title);
        leftH.appendChild(ref);

        var pill = document.createElement('span');
        pill.className = 'ss-pass-badge';
        pill.innerHTML = '<i class="fa fa-check-circle"></i> ' + escapeHtml(booking.status);

        header.appendChild(leftH);
        header.appendChild(pill);

        var grid = document.createElement('div');
        grid.className = 'ss-pass-grid';
        var items = [
            ['Guest', booking.guestName],
            ['Destination', booking.destination],
            ['Room Type', booking.roomType + ' × ' + booking.rooms],
            ['Stay Dates', booking.dates + ' (' + booking.nights + (booking.nights === 1 ? ' night)' : ' nights)')],
            ['Occupancy', booking.adults + ' Adults, ' + booking.children + ' Children'],
            ['Total (incl. 12% Tax)', formatINR(booking.total) + (booking.promoCode ? ' (' + booking.promoCode + ' applied)' : '')]
        ];
        items.forEach(function (pair) {
            var box = document.createElement('div');
            box.className = 'ss-pass-item';
            var sm = document.createElement('small');
            sm.textContent = pair[0];
            var st = document.createElement('strong');
            st.textContent = pair[1];
            box.appendChild(sm);
            box.appendChild(st);
            grid.appendChild(box);
        });

        var qrRow = document.createElement('div');
        qrRow.className = 'ss-pass-qr-row';
        var qrText = document.createElement('div');
        var qrTitle = document.createElement('strong');
        qrTitle.style.display = 'block';
        qrTitle.textContent = 'Express Check-in Pass';
        var qrNote = document.createElement('small');
        qrNote.style.color = 'rgba(255,255,255,0.75)';
        qrNote.textContent = emailNotice || 'Show this pass at the front desk. Saved in your My Bookings history.';
        qrText.appendChild(qrTitle);
        qrText.appendChild(qrNote);
        qrRow.appendChild(qrText);
        qrRow.appendChild(buildQrGrid(booking.id));

        var actions = document.createElement('div');
        actions.className = 'd-flex flex-wrap gap-2 ss-no-print';

        var printBtn = document.createElement('button');
        printBtn.type = 'button';
        printBtn.className = 'ss-btn-gold flex-grow-1';
        printBtn.innerHTML = '<i class="fa fa-print"></i> Print / Save PDF';
        printBtn.addEventListener('click', function () {
            window.print();
        });

        var tripsBtn = document.createElement('a');
        tripsBtn.href = 'bookings.html';
        tripsBtn.className = 'ss-btn-outline flex-grow-1';
        tripsBtn.innerHTML = '<i class="fa fa-suitcase"></i> View My Bookings';

        actions.appendChild(printBtn);
        actions.appendChild(tripsBtn);

        card.appendChild(closeBtn);
        card.appendChild(header);
        card.appendChild(grid);
        card.appendChild(qrRow);
        card.appendChild(actions);
        modal.classList.add('open');
    }

    function initBookingPriceAndSubmit() {
        var form = document.getElementById('contact_form');
        var roomSelect = document.getElementById('room-type');
        var summaryBox = document.getElementById('ss-price-summary');
        if (!form || !roomSelect || !summaryBox) return;

        var dateInput = document.getElementById('date-picker');
        var promoInput = document.getElementById('promo-code');
        var roomCountInput = document.getElementById('room-count');
        var destSelect = document.getElementById('destination');

        function renderSummary() {
            var roomName = roomSelect.value || 'Standard Room';
            var dateStr = dateInput ? dateInput.value : '';
            var rCount = roomCountInput ? roomCountInput.value : 1;
            var promoVal = promoInput ? promoInput.value : '';
            var calc = calculateStayBreakdown(roomName, dateStr, rCount, promoVal);
            var dest = destSelect ? destSelect.value : 'Mumbai, India';

            summaryBox.innerHTML = '';

            var img = document.createElement('img');
            img.className = 'ss-price-thumb';
            img.src = calc.info.img;
            img.alt = roomName;

            var h4 = document.createElement('h4');
            h4.className = 'mb-1';
            h4.textContent = roomName;

            var sub = document.createElement('p');
            sub.style.cssText = 'font-size:12.5px;color:#f6d5a8;margin-bottom:12px;';
            sub.textContent = dest + ' · ' + calc.info.meta;

            summaryBox.appendChild(img);
            summaryBox.appendChild(h4);
            summaryBox.appendChild(sub);

            var rows = [
                [formatINR(calc.info.rate) + ' × ' + calc.nights + (calc.nights === 1 ? ' night' : ' nights') + ' × ' + calc.rooms + (calc.rooms === 1 ? ' room' : ' rooms'), formatINR(calc.base), false]
            ];
            if (calc.discountAmt > 0) {
                rows.push(['Promo (' + calc.code + ' · -' + calc.discountPct + '%)', '−' + formatINR(calc.discountAmt), true]);
            }
            rows.push(['Estimated Taxes (12% GST)', formatINR(calc.tax), false]);

            rows.forEach(function (r) {
                var rowEl = document.createElement('div');
                rowEl.className = 'ss-price-row' + (r[2] ? ' discount' : '');
                var s1 = document.createElement('span');
                s1.textContent = r[0];
                var s2 = document.createElement('span');
                s2.textContent = r[1];
                rowEl.appendChild(s1);
                rowEl.appendChild(s2);
                summaryBox.appendChild(rowEl);
            });

            var totalEl = document.createElement('div');
            totalEl.className = 'ss-price-total';
            var t1 = document.createElement('span');
            t1.textContent = 'Total Payable';
            var t2 = document.createElement('span');
            t2.textContent = formatINR(calc.total);
            totalEl.appendChild(t1);
            totalEl.appendChild(t2);
            summaryBox.appendChild(totalEl);
        }

        ['change', 'input'].forEach(function (evt) {
            roomSelect.addEventListener(evt, renderSummary);
            if (dateInput) dateInput.addEventListener(evt, renderSummary);
            if (promoInput) promoInput.addEventListener(evt, renderSummary);
            if (roomCountInput) roomCountInput.addEventListener(evt, renderSummary);
            if (destSelect) destSelect.addEventListener(evt, renderSummary);
        });

        document.querySelectorAll('.d-minus, .d-plus').forEach(function (btn) {
            btn.addEventListener('click', function () {
                setTimeout(renderSummary, 20);
            });
        });

        if (window.jQuery && dateInput) {
            window.jQuery(dateInput).on('apply.daterangepicker', renderSummary);
        }

        setTimeout(renderSummary, 180);

        if (form.getAttribute('data-ss-booking-form') === 'true') {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                var nameEl = document.getElementById('name');
                var emailEl = document.getElementById('email');
                var phoneEl = document.getElementById('phone');
                var adultsEl = form.querySelector('input[name="Adults"]');
                var childrenEl = form.querySelector('input[name="Children"]');

                var guestName = nameEl ? nameEl.value.trim() : '';
                var guestEmail = emailEl ? emailEl.value.trim() : '';
                var guestPhone = phoneEl ? phoneEl.value.trim() : '';

                if (guestName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail) || !guestPhone) {
                    showToast('Please enter a valid Name, Email, and Phone number.');
                    return;
                }

                var dateStr = dateInput ? dateInput.value : '';
                var calc = calculateStayBreakdown(roomSelect.value, dateStr, roomCountInput ? roomCountInput.value : 1, promoInput ? promoInput.value : '');
                var refId = 'SS-2026-' + Math.floor(1000 + Math.random() * 9000);

                var booking = {
                    id: refId,
                    status: 'Confirmed',
                    createdAt: new Date().toISOString(),
                    guestName: guestName,
                    guestEmail: guestEmail,
                    guestPhone: guestPhone,
                    destination: destSelect ? destSelect.value : 'Mumbai, India',
                    dates: dateStr || 'Upcoming Stay',
                    nights: calc.nights,
                    rooms: calc.rooms,
                    adults: adultsEl ? (parseInt(adultsEl.value, 10) || 1) : 2,
                    children: childrenEl ? (parseInt(childrenEl.value, 10) || 0) : 0,
                    roomType: calc.roomName,
                    promoCode: calc.code,
                    discountAmt: calc.discountAmt,
                    tax: calc.tax,
                    total: calc.total,
                    img: calc.info.img
                };

                var allBookings = readBookings();
                allBookings.unshift(booking);
                writeBookings(allBookings);
                showToast('Reservation ' + refId + ' confirmed!');

                // Best-effort sync to handler.php when PHP mail is configured; gracefully falls back on static hosting.
                var fd = new FormData(form);
                fetch('handler.php', { method: 'POST', body: fd })
                    .then(function (resp) { return resp.json().catch(function () { return null; }); })
                    .then(function (data) {
                        var notice = (data && data.result === 'success')
                            ? 'Confirmation email dispatched & saved to My Bookings.'
                            : 'Saved locally in My Bookings (demo mode — configure CONTACT_EMAIL on PHP server for live email).';
                        openBookingPassModal(booking, notice);
                    })
                    .catch(function () {
                        openBookingPassModal(booking, 'Saved locally in My Bookings (static preview mode).');
                    });
            });
        }
    }

    /* ---------------- Interactive Room Filter & Compare (room.html) ---------------- */
    function initRoomExplorer() {
        var grid = document.getElementById('ss-rooms-grid');
        var toolbar = document.getElementById('ss-room-toolbar');
        if (!grid || !toolbar) return;

        var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-room-name]'));
        cards.forEach(function (card, idx) { card.setAttribute('data-orig-order', String(idx)); });

        var catBtns = toolbar.querySelectorAll('[data-room-cat]');
        var guestSelect = document.getElementById('ss-filter-guests');
        var budgetSelect = document.getElementById('ss-filter-budget');
        var sortSelect = document.getElementById('ss-sort-rooms');
        var countLabel = document.getElementById('ss-rooms-count');
        var activeCat = 'all';

        function applyFilters() {
            var minGuests = guestSelect ? parseInt(guestSelect.value, 10) : 0;
            var maxBudget = budgetSelect ? parseInt(budgetSelect.value, 10) : 0;
            var sortBy = sortSelect ? sortSelect.value : 'featured';

            var sorted = cards.slice().sort(function (a, b) {
                var pa = parseInt(a.getAttribute('data-price'), 10);
                var pb = parseInt(b.getAttribute('data-price'), 10);
                if (sortBy === 'price-asc') return pa - pb;
                if (sortBy === 'price-desc') return pb - pa;
                return parseInt(a.getAttribute('data-orig-order'), 10) - parseInt(b.getAttribute('data-orig-order'), 10);
            });

            var visibleCount = 0;
            sorted.forEach(function (card) {
                grid.appendChild(card);
                var cat = card.getAttribute('data-category');
                var price = parseInt(card.getAttribute('data-price'), 10);
                var guests = parseInt(card.getAttribute('data-guests'), 10);
                var match = (activeCat === 'all' || cat === activeCat) &&
                    (!minGuests || guests >= minGuests) &&
                    (!maxBudget || price <= maxBudget);
                card.style.display = match ? '' : 'none';
                if (match) visibleCount++;
            });

            if (countLabel) {
                countLabel.textContent = 'Showing ' + visibleCount + ' of ' + cards.length + ' rooms';
            }
        }

        catBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                catBtns.forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
                activeCat = btn.getAttribute('data-room-cat') || 'all';
                applyFilters();
            });
        });

        [guestSelect, budgetSelect, sortSelect].forEach(function (el) {
            if (el) el.addEventListener('change', applyFilters);
        });

        // Side-by-side compare
        var selectedCompare = [];
        var dock = document.getElementById('ss-compare-dock');
        var dockCount = document.getElementById('ss-compare-count');
        var compareOpenBtn = document.getElementById('ss-compare-open');
        var compareClearBtn = document.getElementById('ss-compare-clear');

        function syncCompareDock() {
            if (!dock) return;
            if (dockCount) dockCount.textContent = selectedCompare.length + ' selected';
            if (selectedCompare.length >= 2) {
                dock.classList.add('visible');
            } else {
                dock.classList.remove('visible');
            }
        }

        grid.querySelectorAll('input[data-compare-room]').forEach(function (cb) {
            cb.addEventListener('change', function () {
                var name = cb.getAttribute('data-compare-room');
                if (cb.checked) {
                    if (selectedCompare.length >= 3) {
                        cb.checked = false;
                        showToast('You can compare up to 3 rooms at once.');
                        return;
                    }
                    if (selectedCompare.indexOf(name) === -1) selectedCompare.push(name);
                } else {
                    selectedCompare = selectedCompare.filter(function (n) { return n !== name; });
                }
                syncCompareDock();
            });
        });

        if (compareClearBtn) {
            compareClearBtn.addEventListener('click', function () {
                selectedCompare = [];
                grid.querySelectorAll('input[data-compare-room]').forEach(function (cb) { cb.checked = false; });
                syncCompareDock();
            });
        }

        if (compareOpenBtn) {
            compareOpenBtn.addEventListener('click', function () {
                if (selectedCompare.length < 2) {
                    showToast('Select at least 2 rooms to compare.');
                    return;
                }
                var modal = document.getElementById('ss-compare-modal');
                if (!modal) {
                    modal = document.createElement('div');
                    modal.id = 'ss-compare-modal';
                    modal.className = 'ss-modal-backdrop';
                    modal.innerHTML = '<div class="ss-modal-card" style="max-width:780px;" role="dialog" aria-modal="true"></div>';
                    document.body.appendChild(modal);
                    modal.addEventListener('click', function (e) {
                        if (e.target === modal) modal.classList.remove('open');
                    });
                }

                var card = modal.querySelector('.ss-modal-card');
                card.innerHTML = '';

                var closeBtn = document.createElement('button');
                closeBtn.type = 'button';
                closeBtn.className = 'ss-modal-close';
                closeBtn.innerHTML = '&times;';
                closeBtn.addEventListener('click', function () { modal.classList.remove('open'); });

                var heading = document.createElement('h3');
                heading.className = 'mb-3';
                heading.textContent = 'Compare Selected Rooms';

                var wrap = document.createElement('div');
                wrap.style.overflowX = 'auto';

                var table = document.createElement('table');
                table.className = 'ss-compare-table';

                var thead = document.createElement('thead');
                var headRow = document.createElement('tr');
                headRow.appendChild(document.createElement('th')).textContent = 'Feature';
                selectedCompare.forEach(function (name) {
                    var th = document.createElement('th');
                    th.style.color = '#f6d5a8';
                    th.textContent = name;
                    headRow.appendChild(th);
                });
                thead.appendChild(headRow);
                table.appendChild(thead);

                var tbody = document.createElement('tbody');
                var specs = [
                    ['Nightly Tariff', function (r) { return r.price; }],
                    ['Max Guests', function (r) { return r.guests + ' Guests'; }],
                    ['Room Size', function (r) { return r.size; }],
                    ['Bed Type', function (r) { return r.bed; }],
                    ['View', function (r) { return r.view; }],
                    ['Highlights', function (r) { return r.amenities; }]
                ];
                specs.forEach(function (spec) {
                    var tr = document.createElement('tr');
                    var th = document.createElement('th');
                    th.textContent = spec[0];
                    tr.appendChild(th);
                    selectedCompare.forEach(function (name) {
                        var td = document.createElement('td');
                        td.textContent = spec[1](ROOM_CATALOG[name]);
                        tr.appendChild(td);
                    });
                    tbody.appendChild(tr);
                });

                var ctaRow = document.createElement('tr');
                ctaRow.appendChild(document.createElement('th')).textContent = 'Action';
                selectedCompare.forEach(function (name) {
                    var td = document.createElement('td');
                    var a = document.createElement('a');
                    a.href = 'booking.html?room=' + encodeURIComponent(name);
                    a.className = 'ss-btn-gold';
                    a.textContent = 'Book Now';
                    td.appendChild(a);
                    ctaRow.appendChild(td);
                });
                tbody.appendChild(ctaRow);

                table.appendChild(tbody);
                wrap.appendChild(table);
                card.appendChild(closeBtn);
                card.appendChild(heading);
                card.appendChild(wrap);
                modal.classList.add('open');
            });
        }

        applyFilters();
    }

    /* ---------------- My Bookings Page (bookings.html) ---------------- */
    function initMyBookingsPage() {
        var listEl = document.getElementById('ss-bookings-list');
        if (!listEl) return;

        var session = getSession();
        var headingEl = document.getElementById('ss-bookings-heading');
        if (headingEl && session) {
            headingEl.textContent = firstName(session.name) + "'s Reservations";
        }

        function renderList() {
            var bookings = readBookings();
            listEl.innerHTML = '';

            if (!bookings.length) {
                var emptyCol = document.createElement('div');
                emptyCol.className = 'col-12';
                emptyCol.innerHTML =
                    '<div class="de-content-overlay text-center py-5">' +
                    '<h4>No reservations saved yet</h4>' +
                    '<p style="color:rgba(255,255,255,0.75);max-width:480px;margin:0 auto 20px;">Book any room from the Booking page or load a sample reservation to preview your Digital Pass and trip controls.</p>' +
                    '<a href="booking.html" class="ss-btn-gold">Reserve a Stay</a>' +
                    '</div>';
                listEl.appendChild(emptyCol);
                return;
            }

            bookings.forEach(function (b) {
                var col = document.createElement('div');
                col.className = 'col-lg-4 col-md-6';

                var card = document.createElement('article');
                card.className = 'ss-booking-card';

                var img = document.createElement('img');
                img.className = 'ss-booking-card-img';
                img.src = b.img || 'images/room/2.jpg';
                img.alt = b.roomType;

                var body = document.createElement('div');
                body.className = 'ss-booking-card-body';

                var topRow = document.createElement('div');
                topRow.className = 'd-flex align-items-center justify-content-between mb-2';
                var ref = document.createElement('small');
                ref.style.color = '#f6d5a8';
                ref.style.fontWeight = '700';
                ref.textContent = b.id;

                var pill = document.createElement('span');
                pill.className = 'ss-status-pill ' + (b.status === 'Cancelled' ? 'cancelled' : 'confirmed');
                pill.textContent = b.status;
                topRow.appendChild(ref);
                topRow.appendChild(pill);

                var h4 = document.createElement('h4');
                h4.className = 'mb-1';
                h4.textContent = b.roomType;

                var dest = document.createElement('p');
                dest.style.cssText = 'font-size:13px;color:rgba(255,255,255,0.8);margin-bottom:8px;';
                dest.textContent = b.destination + ' · ' + b.dates;

                var meta = document.createElement('p');
                meta.style.cssText = 'font-size:12.5px;color:rgba(255,255,255,0.7);margin-bottom:14px;flex:1;';
                meta.textContent = b.guestName + ' · ' + b.rooms + (b.rooms === 1 ? ' room' : ' rooms') + ' · Total ' + formatINR(b.total);

                var btnRow = document.createElement('div');
                btnRow.className = 'd-flex flex-wrap gap-2';

                var passBtn = document.createElement('button');
                passBtn.type = 'button';
                passBtn.className = 'ss-btn-gold flex-grow-1';
                passBtn.textContent = 'View Pass';
                passBtn.addEventListener('click', function () {
                    openBookingPassModal(b, 'Saved in My Bookings.');
                });

                var rebookLink = document.createElement('a');
                rebookLink.href = 'booking.html?room=' + encodeURIComponent(b.roomType) + '&destination=' + encodeURIComponent(b.destination);
                rebookLink.className = 'ss-btn-outline';
                rebookLink.textContent = 'Rebook';

                btnRow.appendChild(passBtn);
                btnRow.appendChild(rebookLink);

                if (b.status !== 'Cancelled') {
                    var cancelBtn = document.createElement('button');
                    cancelBtn.type = 'button';
                    cancelBtn.className = 'ss-btn-outline';
                    cancelBtn.textContent = 'Cancel';
                    cancelBtn.addEventListener('click', function () {
                        var list = readBookings().map(function (item) {
                            if (item.id === b.id) item.status = 'Cancelled';
                            return item;
                        });
                        writeBookings(list);
                        showToast('Booking ' + b.id + ' cancelled.');
                        renderList();
                    });
                    btnRow.appendChild(cancelBtn);
                }

                body.appendChild(topRow);
                body.appendChild(h4);
                body.appendChild(dest);
                body.appendChild(meta);
                body.appendChild(btnRow);

                card.appendChild(img);
                card.appendChild(body);
                col.appendChild(card);
                listEl.appendChild(col);
            });
        }

        var sampleBtn = document.getElementById('ss-load-sample-booking');
        if (sampleBtn) {
            sampleBtn.addEventListener('click', function () {
                var list = readBookings();
                var sample = {
                    id: 'SS-2026-' + Math.floor(1000 + Math.random() * 9000),
                    status: 'Confirmed',
                    createdAt: new Date().toISOString(),
                    guestName: session ? session.name : 'Aarav Sharma',
                    guestEmail: session ? session.email : 'guest@example.com',
                    guestPhone: '+91 98765 43210',
                    destination: 'Goa, India',
                    dates: 'December 24, 2026 - December 27, 2026',
                    nights: 3,
                    rooms: 1,
                    adults: 2,
                    children: 0,
                    roomType: 'Deluxe Room',
                    promoCode: 'WELCOME15',
                    discountAmt: 1755,
                    tax: 1193,
                    total: 11138,
                    img: 'images/room/2.jpg'
                };
                list.unshift(sample);
                writeBookings(list);
                showToast('Sample reservation added!');
                renderList();
            });
        }

        renderList();
    }

    /* ---------------- Liquid Glass AI Hotel Concierge Widget ---------------- */
    function initConciergeWidget() {
        if (document.getElementById('ss-concierge-fab')) return;

        var fab = document.createElement('button');
        fab.id = 'ss-concierge-fab';
        fab.type = 'button';
        fab.className = 'ss-concierge-fab';
        fab.setAttribute('aria-label', 'Open Seaside AI Concierge');
        fab.innerHTML = '<i class="fa fa-comments-o"></i><span>Concierge</span>';

        var panel = document.createElement('div');
        panel.id = 'ss-concierge-panel';
        panel.className = 'ss-concierge-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', 'Seaside AI Concierge');

        panel.innerHTML =
            '<div class="ss-concierge-head">' +
                '<div><strong>Seaside AI Concierge</strong><small>Instant Room, Offer &amp; Stay Help</small></div>' +
                '<button type="button" class="ss-modal-close" style="position:static;" aria-label="Close chat">&times;</button>' +
            '</div>' +
            '<div class="ss-concierge-messages" id="ss-concierge-messages"></div>' +
            '<div class="ss-concierge-chips">' +
                '<button type="button" class="ss-concierge-chip" data-q="Best discount code?">Best discount?</button>' +
                '<button type="button" class="ss-concierge-chip" data-q="Suite for 4 guests">4 guests suite</button>' +
                '<button type="button" class="ss-concierge-chip" data-q="Cheapest room rate">Room prices</button>' +
                '<button type="button" class="ss-concierge-chip" data-q="My bookings">My bookings</button>' +
            '</div>' +
            '<form class="ss-concierge-form" id="ss-concierge-form">' +
                '<input type="text" id="ss-concierge-input" placeholder="Ask about rooms, offers, cities..." autocomplete="off">' +
                '<button type="submit" class="ss-btn-gold" style="padding:7px 14px;">Send</button>' +
            '</form>';

        document.body.appendChild(fab);
        document.body.appendChild(panel);

        var msgBox = document.getElementById('ss-concierge-messages');
        var closeBtn = panel.querySelector('.ss-modal-close');
        var chatForm = document.getElementById('ss-concierge-form');
        var chatInput = document.getElementById('ss-concierge-input');

        function addBubble(sender, text, links) {
            var b = document.createElement('div');
            b.className = 'ss-chat-bubble ' + sender;
            var p = document.createElement('div');
            p.textContent = text;
            b.appendChild(p);
            if (links && links.length) {
                var act = document.createElement('div');
                act.className = 'ss-chat-actions';
                links.forEach(function (lk) {
                    var a = document.createElement('a');
                    a.className = 'ss-chat-link';
                    a.href = lk.href;
                    a.textContent = lk.label;
                    act.appendChild(a);
                });
                b.appendChild(act);
            }
            msgBox.appendChild(b);
            msgBox.scrollTop = msgBox.scrollHeight;
        }

        function answerQuery(q) {
            var s = (q || '').toLowerCase();
            if (/offer|promo|code|discount|deal|coupon|welcome/.test(s)) {
                return {
                    text: 'Active promo codes: WELCOME15 (15% off new users), WEEKEND20 (20% off Fri–Sun), EARLY25 (25% off 14+ days ahead), and FLASH40 (40% off Suites & Deluxe)!',
                    links: [
                        { label: 'View All Offers', href: 'offer.html' },
                        { label: 'Apply WELCOME15', href: 'booking.html?offer=WELCOME15' }
                    ]
                };
            }
            if (/4 guest|family|suite|kids|luxury|president/.test(s)) {
                return {
                    text: 'For 4 guests we recommend Family Suite (₹5,900/night, 60 ft), Luxury Suite (₹7,900/night, 70 ft), or President Suite (₹9,900/night, 90 ft).',
                    links: [
                        { label: 'Compare Rooms', href: 'room.html' },
                        { label: 'Book Family Suite', href: 'booking.html?room=Family+Suite&adults=4' }
                    ]
                };
            }
            if (/cheap|price|rate|cost|standard|deluxe|premier|room/.test(s)) {
                return {
                    text: 'Rates start at ₹2,900/night (Standard), ₹3,900 (Deluxe with breakfast), and ₹4,900 (Premier). All stays include free Wi-Fi and 24/7 concierge.',
                    links: [
                        { label: 'Browse All Rooms', href: 'room.html' },
                        { label: 'Book Standard', href: 'booking.html?room=Standard+Room' }
                    ]
                };
            }
            if (/mumbai|goa|delhi|jaipur|udaipur|haryana|city|location|where/.test(s)) {
                return {
                    text: 'Seaside Hotel welcomes guests across Mumbai, Goa, New Delhi, Jaipur, Udaipur, and Haryana with instant booking and flexible dates.',
                    links: [
                        { label: 'Book Mumbai', href: 'booking.html?destination=Mumbai,+India' },
                        { label: 'Book Goa', href: 'booking.html?destination=Goa,+India' }
                    ]
                };
            }
            if (/my booking|cancel|pass|trip|manage|receipt/.test(s)) {
                return {
                    text: 'You can view reservations, print your Digital Booking Pass, rebook, or cancel anytime on the My Bookings page.',
                    links: [{ label: 'Open My Bookings', href: 'bookings.html' }]
                };
            }
            if (/register|sign up|signup|login|account|member/.test(s)) {
                return {
                    text: 'Create a free demo account on Register to unlock promo code WELCOME15 (15% off) and pre-fill your booking form.',
                    links: [
                        { label: 'Register Free', href: 'register.html' },
                        { label: 'Sign in', href: 'login.html' }
                    ]
                };
            }
            if (/check-in|check in|cancel|policy|time|contact|phone|support/.test(s)) {
                return {
                    text: '24/7 front desk support with flexible cancellation on eligible bookings. Call +91-12345 67890 or message us via Contact.',
                    links: [{ label: 'Contact Us', href: 'contact.html' }]
                };
            }
            return {
                text: 'I can help with room tariffs (₹2,900–₹9,900), promo codes (WELCOME15 / FLASH40), Mumbai/Goa stays, or your Digital Booking Pass.',
                links: [
                    { label: 'Explore Rooms', href: 'room.html' },
                    { label: 'See Offers', href: 'offer.html' },
                    { label: 'Book Stay', href: 'booking.html' }
                ]
            };
        }

        addBubble('bot', 'Namaste! Welcome to Seaside Hotel. Ask me about rooms, discount codes, destinations, or your bookings.', [
            { label: 'Explore Rooms', href: 'room.html' },
            { label: 'Offers', href: 'offer.html' }
        ]);

        fab.addEventListener('click', function () {
            panel.classList.toggle('open');
            if (panel.classList.contains('open') && chatInput) chatInput.focus();
        });
        closeBtn.addEventListener('click', function () {
            panel.classList.remove('open');
        });

        panel.querySelectorAll('[data-q]').forEach(function (chip) {
            chip.addEventListener('click', function () {
                var q = chip.getAttribute('data-q');
                addBubble('user', q);
                var ans = answerQuery(q);
                setTimeout(function () { addBubble('bot', ans.text, ans.links); }, 180);
            });
        });

        chatForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var q = chatInput.value.trim();
            if (!q) return;
            chatInput.value = '';
            addBubble('user', q);
            var ans = answerQuery(q);
            setTimeout(function () { addBubble('bot', ans.text, ans.links); }, 180);
        });
    }

    /* ---------------- PWA Service Worker ---------------- */
    function initPWA() {
        if ('serviceWorker' in navigator && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
            navigator.serviceWorker.register('./sw.js').catch(function () {});
        }
    }

    /* ---------------- Hero Background Video ---------------- */
    function initHeroVideo() {
        var video = document.getElementById('ss-hero-video');
        if (!video) return;

        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        var playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function () {});
        }

        var switchBtns = document.querySelectorAll('[data-video-switch]');
        switchBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var src = btn.getAttribute('data-video-switch');
                if (!src) return;
                switchBtns.forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
                video.classList.add('is-switching');
                setTimeout(function () {
                    video.src = src;
                    video.loop = true;
                    video.load();
                    video.play().catch(function () {});
                    video.classList.remove('is-switching');
                }, 180);
            });
        });
    }

    /* ---------------- Initialize on DOM Ready ---------------- */
    document.addEventListener('DOMContentLoaded', function () {
        initLiquidBlobs();
        initHeader();
        initHeroVideo();
        renderAuthUI();
        wirePasswordToggles();
        initStandaloneAuthForms();
        initHeroSearch();
        initOffers();
        initBookingPrefill();
        initRoomBackgroundSwitcher();
        initBookingPriceAndSubmit();
        initRoomExplorer();
        initMyBookingsPage();
        initConciergeWidget();
        initPWA();
    });
})();
