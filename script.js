(() => {
    const STORAGE_KEY = 'theme';
    const root = document.documentElement;
    const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    function getSavedTheme() {
        try {
            return localStorage.getItem(STORAGE_KEY);
        } catch {
            return null;
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            // Ignore storage restrictions (e.g. private mode)
        }
    }

    function applyTheme(theme, toggleBtn) {
        const isDark = theme === 'dark';
        if (isDark) {
            root.setAttribute('data-theme', 'dark');
        } else {
            root.removeAttribute('data-theme');
        }

        if (toggleBtn) {
            toggleBtn.setAttribute('aria-pressed', String(isDark));
            toggleBtn.setAttribute(
                'aria-label',
                isDark ? 'Switch to light mode' : 'Switch to dark mode'
            );
        }
    }

    function initThemeToggle() {
        const toggleBtn = document.getElementById('theme-toggle');
        const savedTheme = getSavedTheme();
        const initialTheme = savedTheme || (mediaQuery && mediaQuery.matches ? 'dark' : 'light');

        applyTheme(initialTheme, toggleBtn);

        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                const isDark = root.getAttribute('data-theme') === 'dark';
                const nextTheme = isDark ? 'light' : 'dark';
                applyTheme(nextTheme, toggleBtn);
                saveTheme(nextTheme);
            });
        }

        if (mediaQuery && typeof mediaQuery.addEventListener === 'function') {
            mediaQuery.addEventListener('change', (event) => {
                if (!getSavedTheme()) {
                    applyTheme(event.matches ? 'dark' : 'light', toggleBtn);
                }
            });
        }
    }

    function initReadingProgress() {
        const bar = document.getElementById('reading-progress-bar');
        if (!bar) {
            return;
        }

        let ticking = false;

        function updateProgress() {
            const scrollTop = window.scrollY || root.scrollTop;
            const docHeight = root.scrollHeight - window.innerHeight;
            const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
            bar.style.transform = `scaleX(${ratio})`;
            ticking = false;
        }

        function onScroll() {
            if (!ticking) {
                window.requestAnimationFrame(updateProgress);
                ticking = true;
            }
        }

        updateProgress();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
    }

    function initProjectFilters() {
        const list = document.getElementById('project-showcase-list');
        if (!list) {
            return;
        }
        const buttons = document.querySelectorAll('.project-filters .filter-btn');
        const cards = list.querySelectorAll('.project-showcase-card');

        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                const filter = button.getAttribute('data-filter') || 'all';

                buttons.forEach((btn) => {
                    const active = btn === button;
                    btn.classList.toggle('is-active', active);
                    btn.setAttribute('aria-pressed', String(active));
                });

                cards.forEach((card) => {
                    const category = card.getAttribute('data-category');
                    card.hidden = filter !== 'all' && category !== filter;
                });
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initThemeToggle();
        initReadingProgress();
        initProjectFilters();
    });
})();