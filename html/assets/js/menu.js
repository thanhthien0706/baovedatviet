// Site menu: dropdowns, search panel, mobile drawer and sticky header.
(() => {
  const header = document.querySelector('.dv-header');
  if (!header) return;
  const drawer = document.querySelector('.dv-drawer');
  const nav = header.querySelector('.dv-nav');

  const setOpen = (item, open) => {
    item.classList.toggle('is-open', open);
    item.querySelector('.dv-toggle').setAttribute('aria-expanded', String(open));
  };
  const closeDropdowns = (except) => {
    nav.querySelectorAll('.has-sub.is-open').forEach((item) => {
      if (item !== except) setOpen(item, false);
    });
  };

  document.querySelectorAll('.dv-toggle').forEach((button) => {
    button.addEventListener('click', () => {
      const item = button.parentElement;
      const open = !item.classList.contains('is-open');
      if (nav.contains(item)) closeDropdowns(item);
      item.classList.remove('is-dismissed');
      setOpen(item, open);
    });
  });

  nav.querySelectorAll('.has-sub').forEach((item) => {
    item.addEventListener('mouseleave', () => {
      item.classList.remove('is-dismissed');
      setOpen(item, false);
    });
    item.addEventListener('focusout', (e) => {
      if (!item.contains(e.relatedTarget)) setOpen(item, false);
    });
  });

  // Search panel
  const searchButton = header.querySelector('.dv-search-toggle');
  const panel = header.querySelector('.dv-search-panel');
  const showSearch = (open) => {
    panel.hidden = !open;
    searchButton.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector('input').focus();
  };
  searchButton.addEventListener('click', () => showSearch(panel.hidden));

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    // Also dismisses a dropdown that is only open because of hover.
    const active = nav.querySelector('.has-sub.is-open, .has-sub:hover');
    if (active) {
      if (active.contains(document.activeElement)) active.querySelector('.dv-toggle').focus();
      active.classList.add('is-dismissed');
      setOpen(active, false);
    }
    if (!panel.hidden) {
      showSearch(false);
      searchButton.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (header.contains(e.target)) return;
    closeDropdowns();
    showSearch(false);
  });

  // Drawer: the native dialog provides the focus trap and Escape handling.
  header.querySelector('.dv-burger').addEventListener('click', () => drawer.showModal());
  drawer.querySelector('.dv-close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', (e) => {
    // A click on the backdrop targets the dialog itself.
    if (e.target === drawer) drawer.close();
  });
  matchMedia('(min-width: 1200px)').addEventListener('change', (e) => {
    if (e.matches) drawer.close();
  });

  const stick = () => header.classList.toggle('is-stuck', window.scrollY > 160);
  window.addEventListener('scroll', stick, { passive: true });
  stick();
})();
