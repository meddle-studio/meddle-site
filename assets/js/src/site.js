// Mobile nav toggle
document.addEventListener('DOMContentLoaded', function() {
    var toggleBtn = document.querySelector("#toggle-mobile-nav");
    if (toggleBtn) {
        toggleBtn.addEventListener("click", function () {
            document.querySelector("#mobile-nav").classList.toggle("hidden");
        });
    }
});

$(document).ready(function() {
    const $navbar = $('#primary-navigation-home');
    const $navWrapper = $('section.svh-100');

    if (!$navbar.length || !$navWrapper.length) return;

    const navbarHeight = $navbar.outerHeight();

    // The scroll position where the TOP of the absolutely-positioned navbar
    // aligns with the TOP of the viewport.
    const stickyThreshold = $navWrapper.offset().top + $navWrapper.outerHeight() - navbarHeight;

    let initialScrollPassed = false;
    let lastScrollTop = 0;

    const $links = $('#primary-navigation-home a');
    const $sections = $('section[id]');

    // ADJUSTED: Set the Home active threshold to a small, fixed pixel value (e.g., 200px)
    // The link will be active until the user scrolls past this point.
    const homeThreshold = 200;
    const offsetThreshold = 50;
    const $window = $(window);

    document.documentElement.style.setProperty('--navbar-height', `${navbarHeight}px`);

    $(window).scroll(function() {
        const currentScrollPos = $(this).scrollTop();

        // --- STICKY/HIDE LOGIC (Unchanged) ---
        if (!initialScrollPassed) {
            if (currentScrollPos >= stickyThreshold) {
                $navbar.css('position', 'fixed');
                $navbar.css('top', (0 - navbarHeight) + 'px');
                $navbar.addClass('navbar-sticky-top');
                $navbar.css('top', '');
                initialScrollPassed = true;
            }
        }

        else if (initialScrollPassed && currentScrollPos < stickyThreshold) {
            $navbar.removeClass('navbar-sticky-top');
            $navbar.removeClass('navbar-hidden');
            $navbar.css('position', 'absolute');
            $navbar.css('top', 'auto');
            $navbar.css('bottom', '0');
            initialScrollPassed = false;
        }

        if (initialScrollPassed && currentScrollPos > ($navWrapper.outerHeight() + 50)) {
            if (lastScrollTop > currentScrollPos) {
                $navbar.removeClass('navbar-hidden');
            }
            else {
                $navbar.addClass('navbar-hidden');
            }
        }

        lastScrollTop = currentScrollPos;

        // --- ACTIVE LINK LOGIC ---

        // Check 1: If scrollPos is less than the new, small homeThreshold (e.g., 200px),
        // keep the Home link active. This replaces the check for the entire section height.
        if (currentScrollPos < homeThreshold) {
            $links.removeClass('active');
            $links.first().addClass('active');
            history.replaceState(null, null, $links.first().attr('href'));
            return;
        }

        // Check 2: Track all subsequent sections
        $sections.each(function() {
            const $currentSection = $(this);

            const sectionTop = $currentSection.offset().top - offsetThreshold;
            const sectionBottom = sectionTop + $currentSection.outerHeight();
            const sectionId = '#' + $currentSection.attr('id');

            if (currentScrollPos >= sectionTop && currentScrollPos < sectionBottom) {
                $links.removeClass('active');
                $links.filter(`[href="${sectionId}"]`).addClass('active');
                history.replaceState(null, null, sectionId);
            }
        });
    });

    $window.trigger('scroll');

    const tooltip = document.getElementById('customTooltip');

    if (tooltip) {
        const tooltipElements = document.querySelectorAll('[data-tooltip]');
        let isActive = false;

        function showTooltip(e) {
            const text = e.currentTarget.dataset.tooltip;
            if (!text) return;

            tooltip.textContent = text;
            tooltip.classList.add('visible');
            updateTooltipPosition(e);
        }

        function updateTooltipPosition(e) {
            tooltip.style.left = (e.clientX + 12) + 'px';
            tooltip.style.top = (e.clientY + 12) + 'px';
        }

        function hideTooltip() {
            tooltip.classList.remove('visible');
        }

        function attachListeners() {
            tooltipElements.forEach(el => {
                el.addEventListener('mouseenter', showTooltip);
                el.addEventListener('mousemove', updateTooltipPosition);
                el.addEventListener('mouseleave', hideTooltip);
            });
            isActive = true;
        }

        function removeListeners() {
            tooltipElements.forEach(el => {
                el.removeEventListener('mouseenter', showTooltip);
                el.removeEventListener('mousemove', updateTooltipPosition);
                el.removeEventListener('mouseleave', hideTooltip);
            });
            hideTooltip();
            isActive = false;
        }

        function checkBreakpoint() {
            const shouldBeActive = window.innerWidth >= 992;

            if (shouldBeActive && !isActive) {
                attachListeners();
            } else if (!shouldBeActive && isActive) {
                removeListeners();
            }
        }

        // Initialize on load
        checkBreakpoint();

        // Debounced resize handler (limits to ~10 checks per second max)
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(checkBreakpoint, 100);
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {
  const backBtn = document.getElementById('backBtn');

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      window.history.back();
    });
  }
});

// Case study nav: hide on scroll-down, show on scroll-up
document.addEventListener('DOMContentLoaded', () => {
    const csNav = document.getElementById('cs-nav');
    const csLogo = document.getElementById('cs-logo');
    if (!csNav && !csLogo) return;

    const els = [csNav, csLogo].filter(Boolean);
    const hero = document.querySelector('header.cs-hero');
    let lastScrollTop = window.scrollY || document.documentElement.scrollTop;

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const heroHeight = hero ? hero.offsetHeight : 0;

        if (scrollTop >= heroHeight) {
            els.forEach(el => el.classList.add('cs-nav-sticky'));
            if (scrollTop > lastScrollTop) {
                els.forEach(el => el.classList.add('cs-nav-hidden'));
            } else {
                els.forEach(el => el.classList.remove('cs-nav-hidden'));
            }
        } else {
            els.forEach(el => el.classList.remove('cs-nav-sticky', 'cs-nav-hidden'));
        }

        lastScrollTop = scrollTop;
    }, { passive: true });
});

// Scroll-driven theme transitions
// Add data-scroll-theme="light" or data-scroll-theme="dark" to any element
// to trigger a .layout theme switch when it enters the middle of the viewport.
document.addEventListener('DOMContentLoaded', () => {
    const layout = document.querySelector('.layout');
    if (!layout) return;

    // Keep browser UI (Safari toolbar/side rail, overscroll) in sync with the layout background.
    // Newer Safari samples the body background rather than theme-color, so set both.
    // Reads --theme-primary rather than background-color so we get the final colour, not a mid-transition one.
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    const syncThemeColor = () => {
        const color = getComputedStyle(layout).getPropertyValue('--theme-primary').trim();
        if (!color) return;
        if (themeColorMeta) themeColorMeta.setAttribute('content', color);
        document.documentElement.style.backgroundColor = color;
        document.body.style.backgroundColor = color;
    };
    const setTheme = (theme) => {
        layout.classList.remove('theme-dark', 'theme-light');
        layout.classList.add(theme);
        syncThemeColor();
    };

    syncThemeColor();

    const triggers = document.querySelectorAll('[data-scroll-theme]');
    if (!triggers.length) return;

    const initialTheme = [...layout.classList].find(c => c.startsWith('theme-')) || 'theme-dark';

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const targetTheme = 'theme-' + entry.target.dataset.scrollTheme;
            if (entry.isIntersecting) {
                setTheme(targetTheme);
            } else if (entry.boundingClientRect.top > window.innerHeight * 0.5) {
                // Trigger is still below the viewport midpoint — restore initial theme
                setTheme(initialTheme);
            }
            // Trigger has scrolled past above — keep current theme
        });
    }, { rootMargin: '0px 0px -50% 0px', threshold: 0 });

    triggers.forEach(el => observer.observe(el));

    // Sync on load: find the last trigger already above the midpoint and apply its theme
    let activeTheme = initialTheme;
    triggers.forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.5) {
            activeTheme = 'theme-' + el.dataset.scrollTheme;
        }
    });
    setTheme(activeTheme);
});

// ─── Autoplay videos: respect reduced motion, pause when off screen ───
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const isOnScreen = (el) => {
    const r = (el.closest('.cs-hero-media') || el).getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
};

document.addEventListener('DOMContentLoaded', () => {
    const videos = [...document.querySelectorAll('video[autoplay]')];
    if (!videos.length) return;

    const tryPlay = (video) => {
        if (reduceMotion.matches) return;
        const p = video.play();
        if (p) p.catch(() => {});
    };

    // Reduced motion on load: cancel autoplay and reset to the poster (or first frame)
    if (reduceMotion.matches) {
        videos.forEach(video => {
            video.pause();
            video.removeAttribute('autoplay');
            video.preload = video.poster ? 'none' : 'metadata';
            video.load();
        });
    }

    // Setting changed while the page is open: pause or resume what's on screen
    reduceMotion.addEventListener('change', () => {
        videos.forEach(video => {
            if (reduceMotion.matches) video.pause();
            else if (isOnScreen(video)) tryPlay(video);
        });
    });

    // Only play videos while they're in the viewport
    // A fixed-position video (e.g. case study hero) is always "in" the viewport,
    // so observe its clipping wrapper instead.
    const observeTarget = (video) => video.closest('.cs-hero-media') || video;
    const videoFor = new Map(videos.map(video => [observeTarget(video), video]));
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => {
            const video = videoFor.get(target);
            if (isIntersecting) tryPlay(video);
            else video.pause();
        });
    });
    videoFor.forEach((_, target) => observer.observe(target));
});

document.addEventListener('DOMContentLoaded', () => {
    const heroVideo = document.querySelector('header video.object-fit-cover');

    if (heroVideo) {
        const startVideo = () => {
            if (reduceMotion.matches || !isOnScreen(heroVideo)) return;
            heroVideo.muted = true;
            heroVideo.play().then(() => {
                heroVideo.style.opacity = '1';
            }).catch(() => {
                console.warn("Hero video blocked. Waiting for scroll/touch.");
            });
        };

        setTimeout(startVideo, 500);

        const playOnGesture = () => {
            startVideo();
            document.removeEventListener('touchstart', playOnGesture);
            document.removeEventListener('wheel', playOnGesture);
        };

        document.addEventListener('touchstart', playOnGesture);
        document.addEventListener('wheel', playOnGesture);
    }
});
