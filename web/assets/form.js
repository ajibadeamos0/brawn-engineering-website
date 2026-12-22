// Enquiry forms → /api/enquiry
// Sends JSON to the serverless function; the function emails the enquiry and
// notifies WhatsApp. No personal data is stored in the browser.
(function () {
  'use strict';

  var forms = document.querySelectorAll('[data-enquiry-form]');

  function showNote(form, message, isError) {
    var note = form.querySelector('[data-form-note]');
    if (!note) return;
    note.textContent = message;
    note.hidden = false;
    note.style.color = isError ? '#FCD85C' : '';
  }

  forms.forEach(function (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      var button = form.querySelector('button[type="submit"]');
      var originalLabel = button ? button.textContent : '';
      if (button) { button.disabled = true; button.textContent = 'Sending…'; }

      var data = Object.fromEntries(new FormData(form).entries());
      // The attachment field is recorded by name only; files are not uploaded in v1.
      if (data.attachment) {
        data.attachmentName = data.attachment.name || '';
        delete data.attachment;
      }

      try {
        var res = await fetch('/api/enquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        var result = await res.json().catch(function () { return {}; });
        if (!res.ok) throw new Error(result.error || 'Something went wrong.');

        var msg = 'Thank you — your enquiry has been received. Our team will contact you shortly.';
        if (result.whatsapp === 'pending') {
          msg += ' You can also reach us instantly on WhatsApp.';
        }
        showNote(form, msg, false);
        form.reset();
      } catch (err) {
        showNote(form, err.message || 'Unable to send your enquiry. Please call or WhatsApp us.', true);
      } finally {
        if (button) { button.disabled = false; button.textContent = originalLabel; }
      }
    });
  });
})();
