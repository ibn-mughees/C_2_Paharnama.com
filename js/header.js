'use strict';

/**
 * Shared Sticky Scroll-Up Header behavior across all PaharNama pages:
 * - Follows the user when scrolling up or near the top of the page.
 * - Pushes out smoothly above the viewport when scrolling down.
 * - Provides dropdown and mobile menu fallback when Bootstrap JS is not loaded.
 */
(function () {
  function initSmartStickyHeader() {
    const header = document.getElementById('siteHeader');
    if (!header || header.dataset.stickyInit === 'true') return;
    header.dataset.stickyInit = 'true';

    let lastScrollY = Math.max(window.scrollY || window.pageYOffset || 0, 0);

    window.addEventListener(
      'scroll',
      function () {
        const currentY = Math.max(window.scrollY || window.pageYOffset || 0, 0);
        const headerHeight = header.offsetHeight;
        const mobileMenuOpen = Boolean(header.querySelector('#mainNavbar.show'));
        const dropdownOpen = Boolean(header.querySelector('.dropdown-menu.show'));

        if (currentY <= 10 || mobileMenuOpen || dropdownOpen) {
          header.classList.remove('header-hidden');
        } else if (currentY > lastScrollY && currentY > headerHeight) {
          header.classList.add('header-hidden');
        } else if (currentY < lastScrollY) {
          header.classList.remove('header-hidden');
        }

        lastScrollY = currentY;
      },
      { passive: true }
    );
  }

  function initHeaderMenusFallback() {
    if (typeof window.bootstrap !== 'undefined') return;

    const header = document.getElementById('siteHeader');
    if (!header) return;

    const toggler = header.querySelector('.navbar-toggler');
    const navbarCollapse = header.querySelector('#mainNavbar');
    const dropdownToggle = header.querySelector('#locationsDropdown');
    const dropdownMenu = dropdownToggle ? dropdownToggle.nextElementSibling : null;

    function closeDropdown() {
      if (!dropdownToggle || !dropdownMenu) return;
      dropdownMenu.classList.remove('show');
      dropdownToggle.classList.remove('show');
      dropdownToggle.setAttribute('aria-expanded', 'false');
    }

    function closeNavbar() {
      if (!toggler || !navbarCollapse) return;
      navbarCollapse.classList.remove('show');
      toggler.setAttribute('aria-expanded', 'false');
    }

    if (toggler && navbarCollapse) {
      toggler.addEventListener('click', function () {
        const isOpen = navbarCollapse.classList.toggle('show');
        toggler.setAttribute('aria-expanded', String(isOpen));
        if (!isOpen) {
          closeDropdown();
        }
      });
    }

    if (dropdownToggle && dropdownMenu) {
      dropdownToggle.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        const isOpen = dropdownMenu.classList.toggle('show');
        dropdownToggle.classList.toggle('show', isOpen);
        dropdownToggle.setAttribute('aria-expanded', String(isOpen));
      });
    }

    document.addEventListener('click', function (event) {
      if (!header.contains(event.target)) {
        closeDropdown();
        closeNavbar();
      } else if (dropdownToggle && !dropdownToggle.parentElement.contains(event.target)) {
        closeDropdown();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeDropdown();
        closeNavbar();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initSmartStickyHeader();
    initHeaderMenusFallback();
  });
})();
