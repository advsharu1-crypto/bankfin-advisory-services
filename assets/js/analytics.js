/* Bankfin Advisory — optional Google Analytics 4 integration point.
   INERT BY DEFAULT: while GA4_ID is empty this file does nothing (no requests, no cookies, no globals).
   To enable: paste the real Measurement ID (format G-XXXXXXXXXX) below, update the Privacy Policy to describe analytics cookies, redeploy.
   Events sent (names are GA4 custom events): phone_click, whatsapp_click, email_click, cta_click, enquiry_submit.
   enquiry_submit fires when a site form actually opens the WhatsApp hand-off (not on failed validation). */
(function () {
  'use strict';
  var GA4_ID = '';                                   // <-- ADD THE REAL GA4 MEASUREMENT ID HERE
  if (!/^G-[A-Z0-9]{6,14}$/.test(GA4_ID)) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('js', new Date());
  gtag('config', GA4_ID);
  var s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_ID);
  document.head.appendChild(s);

  function page() { return location.pathname + location.hash; }
  function send(name, params) { try { params = params || {}; params.page_path = page(); gtag('event', name, params); } catch (e) { /* never break the site */ } }
  function label(el) { return String(el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60); }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('a[href],button') : null;
    if (!el) return;
    var href = el.getAttribute('href') || '';
    if (/^tel:/i.test(href)) return send('phone_click', { link_text: label(el) });
    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) return send('whatsapp_click', { link_text: label(el) });
    if (/^mailto:/i.test(href)) return send('email_click', { link_text: label(el) });
    if (el.classList.contains('btn')) send('cta_click', { cta_text: label(el), link_url: href.slice(0, 100) });
  }, true);

  // Form submissions open WhatsApp via window.open(); count only real hand-offs.
  var nativeOpen = window.open;
  window.open = function (url) {
    try { if (typeof url === 'string' && /^https:\/\/wa\.me\//.test(url)) send('enquiry_submit', { method: 'whatsapp' }); } catch (e) { /* ignore */ }
    return nativeOpen.apply(this, arguments);
  };
})();
