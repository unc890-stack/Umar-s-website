// Feedback and testimonials form (home page and contact page).
// Posts to the same Google Apps Script as the contact form, with formType=feedback.
(function(){
  var FORM_URL = 'https://script.google.com/macros/s/AKfycbw-PVpz0GLhorVW-KhZTSnuXW1tdqxD2KueTH9L-Sqv8Ls-4l3I0-smTMKRF70ZnzyiGw/exec';
  var form = document.getElementById('fbform');
  if (!form) return;
  var sent = document.getElementById('fb-sent'), btn = document.getElementById('fb-btn');
  var MSG_OK = 'Thank you for your feedback. It means a lot.';
  var MSG_FAIL = 'Sorry, your message could not be sent just now. Please email me at <a href="mailto:unc890@gmail.com">unc890@gmail.com</a> or send a WhatsApp to <a href="https://wa.me/923000400494?text=Hi%20Dr.%20Umar%2C%20I%20found%20you%20through%20drumarnawaz.com%20about%3A%20" target="_blank" rel="noopener">0300 0400494</a>.';
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function kind(){ return form.querySelector('input[name="fbKind"]:checked').value; }
  function val(id){ var el = document.getElementById(id); return el ? el.value.trim() : ''; }
  function show(html){ sent.innerHTML = html; sent.classList.add('show'); }
  function mark(id, ok){
    var el = document.getElementById(id);
    el.closest('.field').classList.toggle('bad', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    return ok;
  }
  function setKind(){
    var worked = kind() === 'worked';
    form.querySelectorAll('.fb-g').forEach(function(el){ el.hidden = worked; });
    form.querySelectorAll('.fb-w').forEach(function(el){ el.hidden = !worked; });
  }
  form.addEventListener('change', function(e){ if (e.target.name === 'fbKind') { setKind(); sent.classList.remove('show'); } });
  form.addEventListener('reset', function(){ setTimeout(setKind, 0); });
  window.addEventListener('pageshow', setKind);
  setKind();

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var worked = kind() === 'worked', emailId = worked ? 'fb-wemail' : 'fb-email';
    // General feedback: only the comment is needed. Worked with: full name, role and organisation too.
    var checks = worked ? [['fb-fullname', 2], ['fb-role', 2], ['fb-org', 2]] : [];
    checks.push(['fb-comment', 3]);
    var first = null;
    checks.forEach(function(c){ if (!mark(c[0], val(c[0]).length >= c[1]) && !first) first = c[0]; });
    if (!mark(emailId, !val(emailId) || EMAIL.test(val(emailId))) && !first) first = emailId;
    if (first) { document.getElementById(first).focus(); return; }
    sent.classList.remove('show');
    var data = new URLSearchParams({
      formType: 'feedback',
      kind: worked ? 'I have worked with Dr. Umar' : 'General feedback',
      name: worked ? val('fb-fullname') : val('fb-name'),
      email: val(emailId),
      role: worked ? val('fb-role') : '',
      org: worked ? val('fb-org') : '',
      relationship: worked ? val('fb-how') : '',
      comment: val('fb-comment'),
      consent: worked && document.getElementById('fb-consent').checked ? 'yes' : 'no',
      page: location.href,
      website: val('fb-website')
    });
    btn.disabled = true; btn.textContent = 'Sending...';
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 20000);
    fetch(FORM_URL, { method: 'POST', body: data, signal: ctrl ? ctrl.signal : undefined })
      .then(function(r){ return r.json(); })
      .then(function(res){
        if (res && res.ok) { form.reset(); show(MSG_OK); }
        else { show(MSG_FAIL); }
      })
      .catch(function(){ show(MSG_FAIL); })
      .then(function(){ clearTimeout(timer); btn.disabled = false; btn.textContent = 'Send feedback'; });
  });
  ['fb-fullname', 'fb-role', 'fb-org', 'fb-comment', 'fb-email', 'fb-wemail'].forEach(function(id){
    document.getElementById(id).addEventListener('input', function(){
      if (!this.closest('.field').classList.contains('bad')) return;
      var x = this.value.trim();
      mark(id, /email/.test(id) ? (!x || EMAIL.test(x)) : x.length >= (id === 'fb-comment' ? 3 : 2));
    });
  });
})();
