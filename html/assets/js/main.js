// Vanilla replacement for the jQuery / Elementor / OceanWP scripts of the original site.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Scroll to top
  const toTop = $('#scroll-top');
  if (toTop) {
    const update = () => toTop.classList.toggle('is-visible', window.scrollY > 100);
    window.addEventListener('scroll', update, { passive: true });
    toTop.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    update();
  }

  // Image carousel (one slide per view, autoplay, arrows)
  $$('.elementor-widget-image-carousel').forEach((widget) => {
    const track = $('.swiper-wrapper', widget);
    const slides = track ? [...track.children] : [];
    if (slides.length < 2) return;

    const settings = JSON.parse(widget.dataset.settings || '{}');
    const delay = Number(settings.autoplay_speed) || 5000;
    track.style.transition = `transform ${Number(settings.speed) || 500}ms ease`;

    let index = 0;
    let timer;
    const show = (next) => {
      index = (next + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
    };
    const play = () => {
      clearInterval(timer);
      if (settings.autoplay === 'yes') timer = setInterval(() => show(index + 1), delay);
    };
    const bind = (selector, step) => {
      $(selector, widget)?.addEventListener('click', () => {
        show(index + step);
        play();
      });
    };
    bind('.elementor-swiper-button-prev', -1);
    bind('.elementor-swiper-button-next', 1);
    play();
  });

  // Forms have no backend in this static copy: validate, then hand the message
  // to the visitor's email app. Replace the hand-off when a backend exists.
  const MAIL_TO = 'datviet.hcm@datviet.vn';
  const problem = (field) => {
    const value = field.value.trim();
    const required = field.required || field.getAttribute('aria-required') === 'true';
    if (!value) return required ? 'Vui lòng điền mục này.' : '';
    if (field.type === 'email' && field.validity.typeMismatch) return 'Email chưa đúng, ví dụ: ten@congty.vn';
    if (field.type === 'tel' && !/^\+?\d{8,15}$/.test(value.replace(/[\s.()-]/g, ''))) return 'Số điện thoại cần có từ 8 đến 15 chữ số.';
    return '';
  };
  const labelOf = (field) => {
    const label = field.closest('label');
    const text = label ? label.firstChild.textContent : field.placeholder || field.getAttribute('aria-label') || field.name;
    return text.replace(/[*:]/g, '').trim();
  };

  $$('form.wpcf7-form').forEach((form, formIndex) => {
    form.noValidate = true;
    const fields = $$('input, select, textarea', form).filter(
      (f) => !['submit', 'hidden'].includes(f.type) && !f.name.startsWith('_')
    );
    const output = $('.wpcf7-response-output', form);

    const check = (field, index) => {
      const message = problem(field);
      const id = `dv-error-${formIndex}-${index}`;
      let error = document.getElementById(id);
      if (message && !error) {
        error = document.createElement('span');
        error.id = id;
        error.className = 'dv-field-error';
        field.parentElement.append(error);
      }
      if (error) error.textContent = message;
      if (error && !message) error.remove();
      field.setAttribute('aria-invalid', String(Boolean(message)));
      if (message) field.setAttribute('aria-describedby', id);
      else field.removeAttribute('aria-describedby');
      return !message;
    };

    fields.forEach((field, index) => {
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') check(field, index);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const invalid = fields.filter((field, index) => !check(field, index));
      if (output) {
        output.removeAttribute('aria-hidden');
        output.setAttribute('role', 'status');
        output.classList.add('is-visible');
      }
      if (invalid.length) {
        if (output) output.textContent = 'Vui lòng kiểm tra lại các mục được đánh dấu.';
        invalid[0].focus();
        return;
      }
      const body = fields
        .filter((f) => f.value.trim())
        .map((f) => `${labelOf(f)}: ${f.value.trim()}`)
        .join('\n');
      if (output) {
        output.textContent = `Yêu cầu chưa được gửi: hãy bấm Gửi trong ứng dụng email vừa mở. Nếu không thấy ứng dụng nào mở, vui lòng gọi 090 88 99 278 hoặc viết tới ${MAIL_TO}.`;
      }
      window.location.href = `mailto:${MAIL_TO}?subject=${encodeURIComponent('Yêu cầu tư vấn dịch vụ bảo vệ')}&body=${encodeURIComponent(body)}`;
    });
  });
})();
