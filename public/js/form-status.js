// Shows the contact form's error message after a failed submit (?error=...).
(function () {
  var code = new URLSearchParams(location.search).get('error');
  if (!code) return;
  var el = document.querySelector('[data-form-error="' + code.replace(/[^a-z]/g, '') + '"]');
  if (el) el.hidden = false;
})();
