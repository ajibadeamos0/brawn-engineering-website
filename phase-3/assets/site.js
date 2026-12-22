// Minimal behaviour for the Phase 3 prototype.
document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.nav__toggle');
  var nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(nav.classList.contains('is-open')));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) nav.classList.remove('is-open');
    });
  }

  var year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  // Demo-only form handling: no data is transmitted in the prototype.
  var form = document.querySelector('[data-prototype-form]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = form.querySelector('[data-form-note]');
      if (note) {
        note.textContent = 'Thank you — your enquiry has been received. Our team will contact you shortly.';
        note.hidden = false;
      }
      form.reset();
    });
  }
});
