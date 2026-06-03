/* ==========================================================================
   Blogr Navigation Menu Interactions (Aria-compliant & Mobile Responsive)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const mobileToggle = document.getElementById('nav-mobile-toggle');
  const navMenu = document.getElementById('nav-menu');
  const dropdownButtons = document.querySelectorAll('.nav-link-btn');
  const dropdownMenus = document.querySelectorAll('.dropdown-menu');

  // 1. Mobile Hamburger Menu Toggle
  mobileToggle.addEventListener('click', () => {
    const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
    
    // Toggle state
    mobileToggle.setAttribute('aria-expanded', !isExpanded);
    navMenu.classList.toggle('is-open');

    // Close all submenus when closing the mobile menu
    if (isExpanded) {
      closeAllDropdowns();
    }
  });

  // 2. Dropdown Menus (Product, Company, Connect)
  dropdownButtons.forEach(button => {
    button.addEventListener('click', (event) => {
      event.stopPropagation(); // Prevents click-outside from immediately closing this
      
      const controlledId = button.getAttribute('aria-controls');
      const targetMenu = document.getElementById(controlledId);
      const isCurrentlyExpanded = button.getAttribute('aria-expanded') === 'true';

      // Close all dropdowns first
      closeAllDropdowns(button);

      // Toggle this dropdown
      button.setAttribute('aria-expanded', !isCurrentlyExpanded);
      if (targetMenu) {
        targetMenu.classList.toggle('is-active', !isCurrentlyExpanded);
      }
    });
  });

  // Helper: Close all open dropdown menus, optionally excluding the current button
  function closeAllDropdowns(exceptButton = null) {
    dropdownButtons.forEach(button => {
      if (button !== exceptButton) {
        button.setAttribute('aria-expanded', 'false');
      }
    });

    dropdownMenus.forEach(menu => {
      const parentButton = document.querySelector(`[aria-controls="${menu.id}"]`);
      if (parentButton !== exceptButton) {
        menu.classList.remove('is-active');
      }
    });
  }

  // 3. Desktop Hover Dropdowns
  // Only active on desktop (≥ 1024 px). Mobile uses click-toggle above.
  const navItems = document.querySelectorAll('.nav-item');

  navItems.forEach(item => {
    const button = item.querySelector('.nav-link-btn');
    const menuId = button ? button.getAttribute('aria-controls') : null;
    const menu = menuId ? document.getElementById(menuId) : null;

    if (!button || !menu) return;

    const openHover = () => {
      if (window.innerWidth < 1024) return; // desktop only
      closeAllDropdowns(button);
      button.setAttribute('aria-expanded', 'true');
      menu.classList.add('is-active');
    };

    const closeHover = () => {
      if (window.innerWidth < 1024) return;
      button.setAttribute('aria-expanded', 'false');
      menu.classList.remove('is-active');
    };

    item.addEventListener('mouseenter', openHover);
    item.addEventListener('mouseleave', closeHover);
  });

  // 4. Click Outside to Close Dropdowns
  document.addEventListener('click', (event) => {
    const isClickInsideNav = navMenu.contains(event.target) || mobileToggle.contains(event.target);
    
    if (!isClickInsideNav) {
      closeAllDropdowns();
      // On mobile, click outside doesn't close the main menu itself to prevent accidental dismissal,
      // but close it if clicking clearly outside the header area
      if (mobileToggle.getAttribute('aria-expanded') === 'true' && !event.target.closest('.header-hero')) {
        mobileToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
      }
    }
  });

  // 5. Keyboard Navigation: Escape Key closes all open menus and focuses the toggle
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const activeElement = document.activeElement;
      
      // If we are inside a dropdown, close dropdowns and focus the button that opened it
      let focusReturned = false;
      dropdownMenus.forEach(menu => {
        if (menu.classList.contains('is-active') && menu.contains(activeElement)) {
          const parentButton = document.querySelector(`[aria-controls="${menu.id}"]`);
          closeAllDropdowns();
          if (parentButton) {
            parentButton.focus();
            focusReturned = true;
          }
        }
      });

      // If focus hasn't been returned to a dropdown button but dropdowns are open, close them
      if (!focusReturned) {
        closeAllDropdowns();
      }

      // If mobile menu is open, close it
      if (mobileToggle.getAttribute('aria-expanded') === 'true') {
        mobileToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('is-open');
        mobileToggle.focus();
      }
    }
  });
});
