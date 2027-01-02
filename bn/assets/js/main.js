document.addEventListener('DOMContentLoaded', () => {
    
    // --- Phase 1: Interactive Foundation ---
    
    const ProgressManager = {
        totalSteps: 28, // 8 Parenting + 10 Salat + 10 Siyam
        
        init() {
            if (!localStorage.getItem('user_progress')) {
                localStorage.setItem('user_progress', JSON.stringify({
                    completed: [],
                    milestones: []
                }));
            }
            this.renderMilestoneRing();
            this.trackCompletion();
            this.checkAndAwardInitial();
        },

        save(id) {
            let progress = JSON.parse(localStorage.getItem('user_progress'));
            if (!progress.completed.includes(id)) {
                progress.completed.push(id);
                localStorage.setItem('user_progress', JSON.stringify(progress));
                this.renderMilestoneRing();
                this.checkMilestones(progress);
                this.showCompletionToast(id);
            }
        },

        renderMilestoneRing() {
            const sidebar = document.querySelector('.sidebar');
            if (!sidebar) return;

            let progress = JSON.parse(localStorage.getItem('user_progress')) || { completed: [], milestones: [] };
            const completed = Array.isArray(progress.completed) ? progress.completed : [];
            const knownStep = /^(?:parenting-(?:0[1-8])|salat-(?:0[1-9]|10)|siyam-(?:0[1-9]|10))$/;
            const uniqueSteps = new Set(
                completed
                    .map((id) => String(id).replace(/-quiz$/, ''))
                    .filter((id) => knownStep.test(id))
            );
            const percent = Math.min(100, Math.max(0, Math.round((uniqueSteps.size / this.totalSteps) * 100)));
            
            let ringContainer = document.querySelector('.milestone-container');
            if (!ringContainer) {
                ringContainer = document.createElement('div');
                ringContainer.className = 'milestone-container';
                sidebar.prepend(ringContainer);
            }

            const radius = 36;
            const circumference = 2 * Math.PI * radius;
            const offset = circumference - (percent / 100) * circumference;

            ringContainer.innerHTML = `
                <div class="progress-ring-wrapper">
                    <svg class="progress-ring" width="80" height="80">
                        <circle class="progress-ring__background" stroke-width="4" fill="transparent" r="${radius}" cx="40" cy="40"/>
                        <circle class="progress-ring__circle" stroke-width="4" stroke-dasharray="${circumference} ${circumference}" style="stroke-dashoffset: ${offset}" fill="transparent" r="${radius}" cx="40" cy="40"/>
                    </svg>
                    <div class="progress-text">${percent}%</div>
                </div>
                <div class="milestone-label">নূর মাইলস্টোন</div>
            `;
        },

        trackCompletion() {
            // Auto-track based on URL
            const path = window.location.pathname;
            let id = "";
            if (path.includes('chapter-')) id = "parenting-" + path.split('chapter-')[1].split('.html')[0];
            if (path.includes('module-')) {
                const modType = path.includes('salat') ? 'salat' : 'siyam';
                id = modType + "-" + path.split('module-')[1].split('.html')[0];
            }

            if (id) {
                // If user scrolls to bottom, mark as complete
                const observer = new IntersectionObserver((entries) => {
                    if (entries[0].isIntersecting) {
                        this.save(id);
                        observer.disconnect();
                    }
                }, { threshold: 0.5 });

                const footer = document.querySelector('.nav-footer');
                if (footer) observer.observe(footer);
            }
        },

        checkMilestones(progress) {
            const milestones = [
                { id: 'sidq', name: 'সত্যবাদী (Sidq)', condition: () => progress.completed.includes('parenting-01') },
                { id: 'salat-guard', name: 'সালাতের অভিভাবক', condition: () => progress.completed.includes('salat-04') },
                { id: 'crescent', name: 'ক্রিসেন্ট ক্লাইম্বার', condition: () => progress.completed.includes('siyam-02') }
            ];

            milestones.forEach(m => {
                if (m.condition() && !progress.milestones.includes(m.id)) {
                    progress.milestones.push(m.id);
                    localStorage.setItem('user_progress', JSON.stringify(progress));
                    this.showMilestoneBadge(m.name);
                }
            });
        },

        showMilestoneBadge(name) {
            const badge = document.createElement('div');
            badge.className = 'update-toast'; // Reusing style for now
            badge.style.background = 'var(--accent-gold)';
            badge.innerHTML = `<span>🏅 মাইলস্টোন অর্জিত: <strong>${name}</strong></span>`;
            document.body.appendChild(badge);
            setTimeout(() => badge.remove(), 5000);
            
            if (window.navigator.vibrate && !prefersReducedMotion()) window.navigator.vibrate([100, 50, 100]);
        },

        showCompletionToast(id) {
            console.log("Completed:", id);
            if (window.navigator.vibrate && !prefersReducedMotion()) window.navigator.vibrate(50);
        },

        checkAndAwardInitial() {
            // Check milestones on page load
            const progress = JSON.parse(localStorage.getItem('user_progress'));
            this.checkMilestones(progress);
        }
    };

    const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SwipeNavigator = {
        startX: 0,
        endX: 0,
        
        init() {
            document.addEventListener('touchstart', (e) => this.startX = e.touches[0].clientX);
            document.addEventListener('touchend', (e) => {
                this.endX = e.changedTouches[0].clientX;
                this.handleSwipe();
            });
        },

        handleSwipe() {
            const diff = this.startX - this.endX;
            const threshold = 100;
            const footer = document.querySelector('.nav-footer');
            if (!footer) return;

            const nextBtn = footer.querySelector('a:last-child');
            const prevBtn = footer.querySelector('a:first-child');

            if (diff > threshold && nextBtn && nextBtn.innerText.includes('→')) {
                // Swipe Left -> Next
                nextBtn.click();
            } else if (diff < -threshold && prevBtn && prevBtn.innerText.includes('←')) {
                // Swipe Right -> Prev
                prevBtn.click();
            }
        }
    };

    ProgressManager.init();
    SwipeNavigator.init();

    // --- Phase 2: Engagement ---

    const SanctuaryMode = {
        init() {
            const toggle = document.createElement('button');
            toggle.className = 'sanctuary-toggle';
            toggle.innerHTML = '✨ সানকচুয়ারি মোড';
            toggle.title = 'গভীর পাঠের জন্য ইন্টারফেস লুকান';
            toggle.setAttribute('aria-pressed', 'false');
            document.body.appendChild(toggle);

            if (localStorage.getItem('sanctuary_mode') === 'active') {
                this.enable();
            }

            toggle.addEventListener('click', () => {
                if (document.body.classList.contains('sanctuary-mode')) {
                    this.disable();
                } else {
                    this.enable();
                }
            });
        },

        enable() {
            document.body.classList.add('sanctuary-mode');
            localStorage.setItem('sanctuary_mode', 'active');
            const toggle = document.querySelector('.sanctuary-toggle');
            if (toggle) {
                toggle.innerHTML = '👁️ ইন্টারফেস দেখান';
                toggle.setAttribute('aria-pressed', 'true');
            }
            if (window.navigator.vibrate && !prefersReducedMotion()) window.navigator.vibrate(10);
        },

        disable() {
            document.body.classList.remove('sanctuary-mode');
            localStorage.setItem('sanctuary_mode', 'inactive');
            const toggle = document.querySelector('.sanctuary-toggle');
            if (toggle) {
                toggle.innerHTML = '✨ সানকচুয়ারি মোড';
                toggle.setAttribute('aria-pressed', 'false');
            }
        }
    };

    const QuizEngine = {
        data: {
            'parenting-01': {
                question: 'আপনার সন্তান একটি কাঁচের গ্লাস ভেঙে ফেলেছে এবং ভয় পেয়ে বলছে সে এটা করেনি। একজন "রাখাল" বা অভিভাবক হিসেবে আপনার প্রথম পদক্ষেপ কী হওয়া উচিত?',
                options: [
                    { text: 'তাকে ধমক দেওয়া যাতে সে আর মিথ্যা না বলে।', correct: false, feedback: 'ভয় মিথ্যার জন্ম দেয়। ধমক দিলে সে ভবিষ্যতে আরও বড় মিথ্যা বলবে।' },
                    { text: 'শান্তভাবে বলা: "আমি জানি তুমি ভয় পাচ্ছ, কিন্তু আমি গ্লাসের চেয়ে তোমার সত্যবাদিতাকে বেশি ভালোবাসি।"', correct: true, feedback: 'চমৎকার! সত্যবাদিতাকে নিরাপদ করা হলো সিদক বা সত্যের দুর্গ গড়ার প্রথম ধাপ।' },
                    { text: 'তাকে বলা যে মিথ্যা বললে আল্লাহ তাকে শাস্তি দেবেন।', correct: false, feedback: 'ভয় দেখিয়ে নয়, আল্লাহর প্রতি ভালোবাসার টানে তাকে সত্য বলতে উৎসাহিত করুন।' }
                ]
            }
        },

        init() {
            const path = window.location.pathname;
            let id = "";
            if (path.includes('chapter-')) id = "parenting-" + path.split('chapter-')[1].split('.html')[0];
            
            if (this.data[id]) {
                this.render(id);
            }
        },

        render(id) {
            const quiz = this.data[id];
            const footer = document.querySelector('.nav-footer');
            if (!footer) return;

            const container = document.createElement('div');
            container.className = 'quiz-container';
            container.id = 'reflective-quiz';
            
            container.innerHTML = `
                <div class="quiz-header">
                    <span>🤔 প্রতিফলিত চেকপয়েন্ট</span>
                </div>
                <div class="quiz-question">${quiz.question}</div>
                <div class="quiz-options">
                    ${quiz.options.map((opt, index) => `
                        <button class="quiz-option" data-index="${index}">${opt.text}</button>
                    `).join('')}
                </div>
                <div class="quiz-feedback" id="quiz-feedback"></div>
            `;

            footer.parentNode.insertBefore(container, footer);

            container.querySelectorAll('.quiz-option').forEach(btn => {
                btn.addEventListener('click', (e) => this.handleAnswer(e, id));
            });
        },

        handleAnswer(e, id) {
            const index = e.target.dataset.index;
            const option = this.data[id].options[index];
            const feedbackEl = document.getElementById('quiz-feedback');
            
            // Clear previous states
            document.querySelectorAll('.quiz-option').forEach(b => {
                b.classList.remove('correct', 'incorrect');
                b.disabled = true;
            });

            if (option.correct) {
                e.target.classList.add('correct');
                feedbackEl.style.display = 'block';
                feedbackEl.style.borderLeftColor = 'var(--accent-green)';
                feedbackEl.innerHTML = `<strong>চমৎকার!</strong><br>${option.feedback}`;
                if (window.navigator.vibrate && !prefersReducedMotion()) window.navigator.vibrate([50, 30, 50]);
                
                // Mark chapter as fully "interactively" complete
                ProgressManager.save(id + '-quiz');
            } else {
                e.target.classList.add('incorrect');
                feedbackEl.style.display = 'block';
                feedbackEl.style.borderLeftColor = '#e57373';
                feedbackEl.innerHTML = `<strong>আবার ভাবুন...</strong><br>${option.feedback}<br><br><button onclick="location.reload()" style="background:none; border:none; color:var(--accent-gold); cursor:pointer; font-weight:700; text-decoration:underline;">আবার চেষ্টা করুন</button>`;
                if (window.navigator.vibrate && !prefersReducedMotion()) window.navigator.vibrate(200);
            }
        }
    };

    SanctuaryMode.init();
    QuizEngine.init();

    // --- Phase 3: The Barakah Loop ---

    const localDateKey = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const HabitTracker = {
        init() {
            const sidebar = document.querySelector('.sidebar');
            if (!sidebar) return;

            let habits = JSON.parse(localStorage.getItem('habit_streaks')) || {};

            const container = document.createElement('div');
            container.className = 'habit-tracker-container';
            container.innerHTML = `
                <div class="habit-header">
                    <h3>বারাকাহ ট্র্যাকার</h3>
                    <span id="streak-count">🔥 ${this.getStreak(habits)}</span>
                </div>
                <div class="habit-grid" id="habit-grid"></div>
            `;
            sidebar.appendChild(container);

            this.renderGrid(habits);
        },

        renderGrid(habits) {
            const grid = document.getElementById('habit-grid');
            const today = new Date();
            
            for (let i = 6; i >= 0; i--) {
                const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i, 12);
                const dateStr = localDateKey(date);
                const isToday = i === 0;
                
                const dayEl = document.createElement(isToday ? 'button' : 'div');
                dayEl.className = `habit-day ${habits[dateStr] ? 'active' : ''} ${isToday ? 'today' : ''}`;
                dayEl.innerHTML = date.getDate();
                dayEl.title = dateStr;
                
                if (isToday) {
                    dayEl.type = 'button';
                    dayEl.setAttribute('aria-pressed', habits[dateStr] ? 'true' : 'false');
                    dayEl.setAttribute('aria-label', `আজ ${dateStr}, অভ্যাস ${habits[dateStr] ? 'সম্পন্ন' : 'অসম্পন্ন'}`);
                    dayEl.addEventListener('click', () => this.toggleToday(dateStr));
                }
                grid.appendChild(dayEl);
            }
        },

        toggleToday(dateStr) {
            let habits = JSON.parse(localStorage.getItem('habit_streaks')) || {};
            habits[dateStr] = !habits[dateStr];
            localStorage.setItem('habit_streaks', JSON.stringify(habits));
            
            // Refresh UI
            document.getElementById('habit-grid').innerHTML = '';
            this.renderGrid(habits);
            const todayCell = document.querySelector('.habit-day.today');
            if (todayCell) todayCell.focus({ preventScroll: true });
            document.getElementById('streak-count').innerHTML = `🔥 ${this.getStreak(habits)}`;
            
            if (habits[dateStr]) {
                ParticleEffect.burst(window.innerWidth / 2, window.innerHeight / 2);
                if (window.navigator.vibrate && !prefersReducedMotion()) window.navigator.vibrate([50, 30, 50]);
            }
        },

        getStreak(habits) {
            let streak = 0;
            let date = new Date();
            while (true) {
                const dateStr = localDateKey(date);
                if (habits[dateStr]) {
                    streak++;
                    date.setDate(date.getDate() - 1);
                } else {
                    break;
                }
            }
            return streak;
        }
    };

    const ParticleEffect = {
        burst(x, y) {
            if (prefersReducedMotion()) return;
            for (let i = 0; i < 20; i++) {
                const p = document.createElement('div');
                p.className = 'particle';
                const size = Math.random() * 8 + 4;
                p.style.width = size + 'px';
                p.style.height = size + 'px';
                p.style.left = x + 'px';
                p.style.top = y + 'px';
                
                const tx = (Math.random() - 0.5) * 200;
                const ty = (Math.random() - 0.5) * 200;
                p.style.setProperty('--x', tx + 'px');
                p.style.setProperty('--y', ty + 'px');
                
                p.style.animation = `particle-fade ${Math.random() * 1 + 0.5}s forwards`;
                document.body.appendChild(p);
                setTimeout(() => p.remove(), 1500);
            }
        }
    };

    HabitTracker.init();

    // Overriding ProgressManager.showMilestoneBadge to include particles
    const oldShowBadge = ProgressManager.showMilestoneBadge;
    ProgressManager.showMilestoneBadge = function(name) {
        oldShowBadge.call(this, name);
        ParticleEffect.burst(window.innerWidth / 2, window.innerHeight / 2);
    };

    // --- End Phase 3 ---

    // 0. Save Language Preference
    localStorage.setItem('preferredLanguage', 'bn');
    localStorage.setItem('preferredLang', 'bn'); // legacy key

    // 1. Reading Progress Bar & Back to Top
    const backToTopBtn = document.createElement('button');
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.innerHTML = '↑';
    backToTopBtn.title = 'উপরে যান';
    backToTopBtn.setAttribute('aria-label', 'উপরে যান');
    document.body.appendChild(backToTopBtn);

    window.onscroll = function() { 
        updateProgressBar();
        toggleBackToTop();
    };

    function updateProgressBar() {
        var bar = document.getElementById("progress-bar");
        if (!bar) return;
        var winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        var height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        var scrolled = height > 0 ? (winScroll / height) * 100 : 0;
        bar.style.width = scrolled + "%";
    }

    function toggleBackToTop() {
        if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
            backToTopBtn.style.display = "block";
        } else {
            backToTopBtn.style.display = "none";
        }
    }

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion() ? 'auto' : 'smooth'
        });
    });

    // 2. Dark Mode Toggle
    const themeBtn = document.getElementById('theme-btn');
    const currentTheme = localStorage.getItem('theme');

    // 2.5 Hamburger Menu Toggle (content pages with a sidebar only)
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
        const sidebarId = sidebar.id || 'primary-sidebar';
        if (!sidebar.id) sidebar.id = sidebarId;

        const hamburger = document.createElement('button');
        hamburger.type = 'button';
        hamburger.className = 'hamburger';
        hamburger.innerHTML = '<span>☰</span>'; // Simple hamburger icon
        hamburger.setAttribute('aria-label', 'মেনু খুলুন/বন্ধ করুন');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-controls', sidebarId);
        document.body.appendChild(hamburger);

        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        document.body.appendChild(overlay);

        const setMenuOpen = (open) => {
            sidebar.classList.toggle('active', open);
            overlay.classList.toggle('active', open);
            hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
        };

        hamburger.addEventListener('click', () => {
            setMenuOpen(!sidebar.classList.contains('active'));
        });

        overlay.addEventListener('click', () => setMenuOpen(false));

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && sidebar.classList.contains('active')) {
                setMenuOpen(false);
                hamburger.focus();
            }
        });
    }

    // 2.6 Active Link ARIA + skip link/main id
    const activeLink = document.querySelector('.sidebar-nav a.active');
    if (activeLink) {
        activeLink.setAttribute('aria-current', 'page');
    }
    const main = document.querySelector('main.main-content') || document.querySelector('.hub-container');
    if (main && !main.id) main.id = 'main-content';
    if (main && !document.querySelector('.skip-link')) {
        const skip = document.createElement('a');
        skip.className = 'skip-link';
        skip.href = '#main-content';
        skip.textContent = document.documentElement.lang === 'bn' ? 'মূল কনটেন্টে যান' : 'Skip to content';
        document.body.insertBefore(skip, document.body.firstChild);
    }

    if (currentTheme === 'dark') {
        enableDarkMode();
    }

    themeBtn.addEventListener('click', () => {
        let theme = localStorage.getItem('theme');
        if (theme !== 'dark') {
            enableDarkMode();
        } else {
            disableDarkMode();
        }
    });

    function enableDarkMode() {
        document.body.classList.add('dark-mode');
        localStorage.setItem('theme', 'dark');
    }

    function disableDarkMode() {
        document.body.classList.remove('dark-mode');
        localStorage.setItem('theme', 'light');
    }

    // 3. Reading bookmark: resume only when returning to this page via
    // Back/Forward or reload, and only if the saved spot is not near the end
    // (a finished chapter should reopen at the top, not the bottom).
    window.addEventListener('beforeunload', () => {
        localStorage.setItem('scrollPos_' + window.location.pathname, window.scrollY);
    });

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // we restore (or reset) ourselves below
    window.addEventListener('pageshow', () => {
        const navEntry = performance.getEntriesByType('navigation')[0];
        const navType = navEntry ? navEntry.type : 'navigate';
        if (navType !== 'reload' && navType !== 'back_forward') return;
        const savedPos = parseInt(localStorage.getItem('scrollPos_' + window.location.pathname) || '', 10);
        if (!savedPos || savedPos <= 0) return;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (maxScroll > 0 && savedPos >= maxScroll * 0.85) { window.scrollTo({ top: 0, behavior: 'instant' }); return; } // finished reading: start at top
        window.scrollTo({ top: savedPos, behavior: 'instant' });
    });

    // 4. PWA Service Worker Registration & Installation
    let deferredPrompt;
    const installBtn = document.getElementById('install-pwa');

    window.addEventListener('beforeinstallprompt', (e) => {
        // Prevent Chrome 67 and earlier from automatically showing the prompt
        e.preventDefault();
        // Stash the event so it can be triggered later.
        deferredPrompt = e;
        // Update UI to notify the user they can add to home screen
        if (installBtn) {
            installBtn.style.display = 'inline-flex';
        }
    });

    if (installBtn) {
        installBtn.addEventListener('click', (e) => {
            // hide our user interface that shows our A2HS button
            installBtn.style.display = 'none';
            // Show the prompt
            if (deferredPrompt) {
                deferredPrompt.prompt();
                // Wait for the user to respond to the prompt
                deferredPrompt.userChoice.then((choiceResult) => {
                    if (choiceResult.outcome === 'accepted') {
                        console.log('User accepted the A2HS prompt');
                    } else {
                        console.log('User dismissed the A2HS prompt');
                    }
                    deferredPrompt = null;
                });
            }
        });
    }

    // Hide install button if app is already installed
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
        if (installBtn) installBtn.style.display = 'none';
    }

    if ('serviceWorker' in navigator) {
        let pendingUpdateVersion = null;
        let latestVersionPath = null;
        let refreshing = false;
        const hadController = Boolean(navigator.serviceWorker.controller);

        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (refreshing) return;
            if (!hadController) return; // first install/claim: no reload needed
            refreshing = true;
            const applyUpdate = (version) => {
                if (version) localStorage.setItem('app_version', version);
                window.location.reload();
            };
            if (pendingUpdateVersion) {
                applyUpdate(pendingUpdateVersion);
                return;
            }
            if (latestVersionPath) {
                fetch(`${latestVersionPath}?v=${Date.now()}`, { cache: 'no-store' })
                    .then(response => response.json())
                    .then(data => applyUpdate(data.version))
                    .catch(() => applyUpdate(null));
            } else {
                applyUpdate(null);
            }
        });

        window.addEventListener('load', () => {
            // Correct path resolution for sw.js and version.json
            const depth = window.location.pathname.split('/').filter(p => p).length;
            let prefix = './';
            if (window.location.pathname.includes('/en/') || window.location.pathname.includes('/bn/')) {
                // If we are inside en/ or bn/
                const parts = window.location.pathname.split('/');
                const langIndex = parts.findIndex(p => p === 'en' || p === 'bn');
                const stepsBack = parts.length - langIndex - 1;
                prefix = '../'.repeat(stepsBack);
            }

            const swPath = prefix + 'sw.js';
            const versionPath = prefix + 'version.json';
            latestVersionPath = versionPath;

            navigator.serviceWorker.register(swPath)
                .then(reg => {
                    console.log('SW Registered');

                    // Check for updates on load
                    checkForUpdates(reg, versionPath);

                    // Check for updates every 1 hour
                    setInterval(() => {
                        reg.update();
                        checkForUpdates(reg, versionPath);
                    }, 3600000);

                    // Check for updates when coming back online
                    window.addEventListener('online', () => {
                        console.log('ইন্টারনেট সংযোগ ফিরে এসেছে। আপডেট চেক করা হচ্ছে...');
                        reg.update();
                        checkForUpdates(reg, versionPath);
                    });

                    reg.addEventListener('updatefound', () => {
                        const newWorker = reg.installing;
                        if (!newWorker) return;
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                showUpdateNotification(reg, versionPath);
                            }
                        });
                    });

                    // An already-waiting worker may exist from a previous visit.
                    if (reg.waiting && navigator.serviceWorker.controller) {
                        checkForUpdates(reg, versionPath);
                    }
                })
                .catch(err => console.log('SW Fail', err));
        });

        async function fetchLatestVersion(versionPath) {
            const response = await fetch(`${versionPath}?v=${new Date().getTime()}`, { cache: 'no-store' });
            if (!response.ok) throw new Error(`version.json HTTP ${response.status}`);
            return response.json();
        }

        async function checkForUpdates(reg, versionPath) {
            try {
                const remoteVersion = await fetchLatestVersion(versionPath);
                const localVersion = localStorage.getItem('app_version');

                if (localVersion && remoteVersion.version !== localVersion) {
                    console.log('New version detected:', remoteVersion.version);
                    pendingUpdateVersion = remoteVersion.version;
                    await reg.update().catch((err) => console.warn('SW update failed', err && err.message));
                    if (reg.waiting && navigator.serviceWorker.controller) {
                        showUpdateNotification(reg, versionPath);
                    } else if (!reg.installing && !reg.waiting) {
                        // The active worker already matches the deployed app after a
                        // previous update; advance the stored version.
                        localStorage.setItem('app_version', remoteVersion.version);
                        pendingUpdateVersion = null;
                    }
                }

                // Store current version if not set (first install)
                if (!localVersion) {
                    localStorage.setItem('app_version', remoteVersion.version);
                }
            } catch (err) {
                console.warn('Version check failed', err);
            }
        }

        function showUpdateNotification(reg, versionPath) {
            if (document.querySelector('.update-toast')) return;
            const toast = document.createElement('div');
            toast.className = 'update-toast';
            toast.setAttribute('role', 'region');
            toast.setAttribute('aria-label', 'Update available');
            const msg = 'নতুন ভার্সন পাওয়া গেছে!';
            const btnTxt = 'রিফ্রেশ করুন';

            toast.innerHTML = `
                <span>${msg}</span>
                <button id="update-btn">${btnTxt}</button>
            `;
            document.body.appendChild(toast);

            document.getElementById('update-btn').addEventListener('click', async (event) => {
                const btn = event.currentTarget;
                btn.disabled = true;
                try {
                    const data = await fetchLatestVersion(versionPath);
                    if (data.version) pendingUpdateVersion = data.version;
                } catch (err) {
                    console.warn('Could not refresh version before update', err);
                }
                const registration = await navigator.serviceWorker.getRegistration();
                const waiting = (registration && registration.waiting) || reg.waiting;
                if (waiting) {
                    waiting.postMessage('skipWaiting');
                } else {
                    btn.disabled = false;
                }
            });
        }
    }

    // --- Mobile bottom navigation (thumb reach; shown on small screens via CSS) ---
    (function addMobileBottomNav() {
        const parts = window.location.pathname.split('/').filter(Boolean);
        const langIdx = parts.findIndex(p => p === 'en' || p === 'bn');
        if (langIdx < 0) return;
        const lang = parts[langIdx];
        const up = '../'.repeat(parts.length - langIdx - 1);
        const base = up + lang + '/';
        const here = parts[langIdx + 1] || '';
        const icon = (inner) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
        const defs = [
            ['', 'হাব', icon('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>')],
            ['parenting', 'প্যারেন্টিং', icon('<path d="M12 21v-8"/><path d="M12 13c0-4-3-6-7-6 0 4 3 6 7 6z"/><path d="M12 11c0-3 2.5-5.5 6-5.5 0 3.5-2.5 5.5-6 5.5z"/>')],
            ['salat', 'সালাত', icon('<path d="M3 21h18"/><path d="M5 21v-7l7-5 7 5v7"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/><path d="M12 3v3"/><path d="M10.5 4.5h3"/>')],
            ['siyam', 'সিয়াম', icon('<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/>')],
            ['duas', 'দোয়া', icon('<path d="M12 20.5S4 15.5 2.8 11C2 7.8 4.2 4.5 7.4 4.5c1.9 0 3.4 1 4.6 2.7 1.2-1.7 2.7-2.7 4.6-2.7 3.2 0 5.4 3.3 4.6 6.5C20 15.5 12 20.5 12 20.5z"/>')],
        ];
        const nav = document.createElement('nav');
        nav.className = 'mobile-bottom-nav';
        nav.setAttribute('aria-label', 'প্রধান বিভাগসমূহ');
        nav.innerHTML = defs.map(([dir, label, svg]) => {
            const href = dir ? base + dir + '/index.html' : base + 'index.html';
            const cls = (dir === here || (!dir && (!here || here === 'index.html'))) ? ' class="active"' : '';
            return `<a href="${href}"${cls}>${svg}<span>${label}</span></a>`;
        }).join('');
        document.body.appendChild(nav);
    })();

    // --- Gentle reveal on scroll (progressive: content visible without JS) ---
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const revealEls = document.querySelectorAll('.phrase-card, .module-card, .wisdom-box, .diagram-steps li');
        revealEls.forEach(el => el.classList.add('reveal'));
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
        }, { threshold: 0.08 });
        revealEls.forEach(el => io.observe(el));
    }

    // --- Copy/Share buttons on dua cards (phrase-card) for easy sharing ---
    (function addCardShare() {
        const BN = document.documentElement.lang === 'bn';
        let cardIdx = 0;
        document.querySelectorAll('.phrase-card').forEach(card => {
            if (card.querySelector('.card-actions')) return;
            const plain = [...card.querySelectorAll('p')].map(p => p.textContent.trim()).filter(Boolean).join('\n');
            if (!plain) return;
            cardIdx += 1;
            const ctx = plain.split('\n')[0].slice(0, 50);
            const row = document.createElement('div');
            row.className = 'card-actions';
            const copyBtn = document.createElement('button');
            copyBtn.type = 'button';
            copyBtn.id = 'card-copy-' + cardIdx;
            copyBtn.className = 'quran-btn secondary card-action-btn';
            copyBtn.textContent = BN ? 'কপি করুন' : 'Copy';
            copyBtn.setAttribute('aria-label', (BN ? 'কপি করুন: ' : 'Copy: ') + ctx);
            const shareBtn = document.createElement('button');
            shareBtn.type = 'button';
            shareBtn.id = 'card-share-' + cardIdx;
            shareBtn.className = 'quran-btn secondary card-action-btn';
            shareBtn.textContent = BN ? 'শেয়ার করুন' : 'Share';
            shareBtn.setAttribute('aria-label', (BN ? 'শেয়ার করুন: ' : 'Share: ') + ctx);
            async function doCopy() {
                try {
                    await navigator.clipboard.writeText(plain);
                } catch (e) {
                    const ta = document.createElement('textarea');
                    ta.value = plain;
                    document.body.appendChild(ta);
                    ta.select();
                    try { document.execCommand('copy'); } catch (err) { /* ignore */ }
                    ta.remove();
                }
                const old = copyBtn.textContent;
                copyBtn.textContent = BN ? 'কপি হয়েছে ✓' : 'Copied ✓';
                setTimeout(() => { copyBtn.textContent = old; }, 1800);
            }
            copyBtn.addEventListener('click', doCopy);
            shareBtn.addEventListener('click', async () => {
                if (navigator.share) {
                    try { await navigator.share({ title: document.title, text: plain }); return; } catch (e) { /* fall through to copy */ }
                }
                doCopy();
            });
            row.appendChild(copyBtn);
            row.appendChild(shareBtn);
            card.appendChild(row);
        });
    })();
});

