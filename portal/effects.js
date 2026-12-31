(function () {
  var font = document.createElement('link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@600;700&display=swap';
  document.head.appendChild(font);

  var style = document.createElement('style');
  style.textContent = `
body, button, input, select, textarea, table { font-family: Manrope, system-ui, sans-serif !important; }
h1, h2, h3 { font-family: Sora, system-ui, sans-serif !important; letter-spacing: -0.02em; }
h2 { font-variant-numeric: tabular-nums; }

button, select, input, textarea { transition: transform .18s, box-shadow .18s, border-color .18s; }
button:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(37,70,200,.25); }
button:active { transform: scale(.97); }
button:focus-visible, input:focus, select:focus, textarea:focus {
  outline: 2px solid #4f6bff; outline-offset: 2px;
}

.fx-card { transition: transform .2s, box-shadow .2s; }
.fx-card:hover { transform: translateY(-4px); box-shadow: 0 14px 30px rgba(20,30,90,.16); }
.fx-intro .fx-card { animation: fx-in .5s ease both; animation-delay: calc(var(--fx-i) * 90ms); }

tbody tr { transition: background-color .15s; }
tbody tr:hover { background-color: rgba(79,107,255,.09); }
.fx-intro tbody tr { animation: fx-in .4s ease both; }

.fx-pop { animation: fx-pop .45s ease; }

@keyframes fx-in { from { opacity: 0; transform: translateY(12px); } }
@keyframes fx-pop { 40% { transform: scale(1.14); } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}`;
  document.head.appendChild(style);

  // Entrance animation sirf page khulte waqt, har auto-refresh par nahi
  var root = document.documentElement;
  root.classList.add('fx-intro');
  setTimeout(function () { root.classList.remove('fx-intro'); }, 2500);

  function setup() {
    var labels = ['Total Enquiries', "Today's Enquiries", 'Total Services', 'Latest Enquiry'];
    var all = Array.from(document.body.querySelectorAll('*'));

    labels.forEach(function (text, i) {
      var el = all.find(function (e) {
        return !e.children.length && e.textContent.trim().indexOf(text) === 0;
      });
      if (!el) return;
      // upar chadhte jao jab tak agla parent doosre card ko bhi na pakad le
      var card = el;
      while (card.parentElement && card.parentElement !== document.body &&
             labels.filter(function (l) { return card.parentElement.textContent.indexOf(l) > -1; }).length === 1) {
        card = card.parentElement;
      }
      card.classList.add('fx-card');
      card.style.setProperty('--fx-i', i);

      // number badalne par chhota pop
      var num = card.querySelector('h2');
      if (!num) return;
      var last = num.textContent;
      new MutationObserver(function () {
        if (num.textContent === last) return;
        last = num.textContent;
        num.classList.remove('fx-pop');
        void num.offsetWidth;
        num.classList.add('fx-pop');
      }).observe(num, { childList: true, characterData: true, subtree: true });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
  else setup();
})();
