/* Wayreel theme: light/dark, remembered, follows the system until you choose. Created by Rakhesh Karnati. */
(function () {
  var r = document.documentElement, K = 'wayreel.theme', saved = null;
  try { saved = localStorage.getItem(K); } catch (e) { }
  function sys() { return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
  function apply(t) { r.setAttribute('data-theme', t); var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t === 'dark' ? '#07090D' : '#F7F9FC'); document.dispatchEvent(new CustomEvent('wr-theme', { detail: t })); }
  apply(saved || sys());
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-theme-toggle]'); if (!b) return;
    var t = r.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(K, t); } catch (x) { } apply(t);
  });
})();
