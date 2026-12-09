// LotMind site: menu on phones, the chat bubble, and the Plans page package switch.
(function () {
  var BOOK = 'mailto:jeff@lotmind.ai?subject=Book%20a%20LotMind%20call';

  // Phone menu
  var header = document.querySelector('.site-header');
  var menuBtn = document.querySelector('.menu-toggle');
  if (header && menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = header.classList.toggle('menu-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Chat bubble. Until Lotti's LotMind agent is live, messages open an email to book a call.
  var root = document.querySelector('.chat-root');
  if (root) {
    var panel = root.querySelector('[data-chat-panel]');
    var bubble = root.querySelector('button[aria-expanded]');
    var isOpen = function () { return !panel.hidden && getComputedStyle(panel).display !== 'none'; };
    root.querySelectorAll('[data-chat-toggle]').forEach(function (b) {
      b.addEventListener('click', function () {
        var open = !isOpen();
        root.classList.remove('chat-start-open');
        panel.hidden = !open;
        if (bubble) bubble.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) { var input = root.querySelector('input'); if (input) input.focus(); }
      });
    });
    var send = function (text) {
      var body = text ? '&body=' + encodeURIComponent(text) : '';
      window.location.href = BOOK + body;
    };
    root.querySelectorAll('[data-chat-chip]').forEach(function (b) {
      b.addEventListener('click', function () { send('I resell: ' + b.textContent.trim()); });
    });
    var form = root.querySelector('[data-chat-form]');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      send(form.querySelector('input').value.trim());
    });
  }

  // Sign in: the button opens the three choices (LotMind OS, LotMind Live, the demo). Without script it goes to /signin/.
  var signBtn = document.querySelector('.signin-toggle');
  var signList = document.getElementById('signin-list');
  if (signBtn && signList) {
    var setSign = function (open) { signList.hidden = !open; signBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    signBtn.addEventListener('click', function (e) { e.preventDefault(); setSign(signList.hidden); });
    document.addEventListener('click', function (e) { if (!signList.hidden && !e.target.closest('.signin-menu')) setSign(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !signList.hidden) { setSign(false); signBtn.focus(); } });
  }

  // Lotti pops up a few seconds in (Nov 30, Jeff: "can lottis face pop up on the website too?"): once per visit, never
  // while the chat is open, and closed for the rest of the visit once closed or answered.
  var pop = document.querySelector('[data-lotti-pop]');
  if (pop) {
    var seen = function () { try { return sessionStorage.getItem('lottiPop') === '1'; } catch (e) { return false; } };
    var done = function () { pop.hidden = true; try { sessionStorage.setItem('lottiPop', '1'); } catch (e) {} };
    var closeBtn = pop.querySelector('[data-lotti-pop-close]');
    if (closeBtn) closeBtn.addEventListener('click', done);
    document.querySelectorAll('[data-chat-toggle]').forEach(function (b) { b.addEventListener('click', done); });
    pop.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', done); });
    if (!seen()) setTimeout(function () {
      var pnl = root && root.querySelector('[data-chat-panel]'); var chatOpen = !!pnl && !pnl.hidden && getComputedStyle(pnl).display !== 'none';
      if (!seen() && !chatOpen) pop.hidden = false;
    }, 4000);
  }

  // Plans page: Wholesale / Retail switch
  document.querySelectorAll('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      var pick = b.getAttribute('data-pick');
      document.querySelectorAll('[data-pkg]').forEach(function (el) {
        el.hidden = el.getAttribute('data-pkg') !== pick;
      });
      var same = document.querySelector('[data-pkg="' + pick + '"] [data-pick="' + pick + '"]');
      if (same) same.focus();
    });
  });

  // LotMind apps (Dec 7 2026, Jeff: "the store should just be a tab on the site", with Buy now on the sections). Each
  // [data-app] reads its price from LotMind's app store; an app on sale shows its price and its Buy now, the rest keep
  // "Ask Lotti about it". The Apps tab says thank you, or why a Buy now didn't go through, from the address.
  var APP_STORE = 'https://app.lotmind.ai/shop/apps';
  var buys = document.querySelectorAll('[data-app]');
  var usd = function (c) { return '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 }); };
  if (buys.length && window.fetch) {
    fetch(APP_STORE + '/prices.json', { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.apps) return;
      var by = {};
      d.apps.forEach(function (a) { by[a.key] = a; });
      Array.prototype.forEach.call(buys, function (el) {
        var a = by[el.getAttribute('data-app')];
        if (!a || !(a.month_cents > 0)) return;
        var p = el.querySelector('[data-price]');
        var f = el.querySelector('[data-buy]');
        if (p) {
          p.textContent = '';
          var b = document.createElement('b');
          b.textContent = usd(a.month_cents);
          p.appendChild(b);
          p.appendChild(document.createTextNode(' a month' + (a.setup_cents > 0 ? ' + ' + usd(a.setup_cents) + ' setup' : '')));
        }
        if (f) f.hidden = false;
      });
    }).catch(function () {});
  }
  var note = document.querySelector('[data-apps-note]');
  if (note && window.URLSearchParams) {
    var q = new URLSearchParams(location.search);
    var NAMES = {};
    Array.prototype.forEach.call(buys, function (el) { var n = el.querySelector('.lm-buy-name'); if (n) NAMES[el.getAttribute('data-app')] = n.textContent; });
    var ASK = {
      not_for_sale: "That app isn't on sale yet. Ask Lotti and we'll set it up with you.",
      too_many: 'Too many tries from here just now. Please try again in an hour.',
      already_have: 'That email already has this app. Sign in to your LotMind OS to use it.',
      requested: "Thanks. We have your order and will email you a secure pay link shortly.",
      bad_email: 'Please check the email and try again.'
    };
    var bought = q.get('bought'), ask = q.get('ask');
    if (bought && NAMES[bought]) {
      note.textContent = 'Thank you. ' + NAMES[bought] + ' turns on in the LotMind account with the email you gave Stripe. No account yet? ';
      var link = document.createElement('a');
      link.href = 'https://app.lotmind.ai/start';
      link.textContent = 'Sign up with the same email';
      note.appendChild(link);
      note.appendChild(document.createTextNode(' and it turns on by itself.'));
      note.hidden = false;
    } else if (ask && ASK[ask]) {
      note.textContent = ASK[ask];
      note.hidden = false;
    }
    // Stripe sends the buyer back to the app's own section: say it there too.
    var at = location.hash.slice(1), box = at && document.querySelector('#' + at.replace(/[^a-z0-9-]/g, '') + ' .lm-buy');
    if (box && !note.hidden) { var m = document.createElement('p'); m.className = 'lm-buy-msg'; m.setAttribute('role', 'status'); m.textContent = note.textContent; box.appendChild(m); }
  }
  // Google Analytics (Dec 9 2026): count the actions that matter, so reports show which pages and sources bring
  // leads and sales. generate_lead = a Book a call link or a chat message; begin_checkout = a Buy now;
  // purchase = back on the Apps tab from Stripe with ?bought=. Does nothing if the Google tag didn't load.
  var track = function (name, params) { try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {} };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('Book%20a%20LotMind%20call') !== -1) track('generate_lead', { method: 'book_a_call', page: location.pathname });
    else if (href.indexOf('app.lotmind.ai/start') !== -1) track('sign_up', { method: 'start', page: location.pathname });
  });
  document.querySelectorAll('[data-chat-form], [data-chat-chip]').forEach(function (el) {
    el.addEventListener(el.tagName === 'FORM' ? 'submit' : 'click', function () { track('generate_lead', { method: 'chat', page: location.pathname }); });
  });
  document.querySelectorAll('[data-app] [data-buy]').forEach(function (el) {
    var box = el.closest('[data-app]'), key = box.getAttribute('data-app'), n = box.querySelector('.lm-buy-name');
    var go = function () { track('begin_checkout', { items: [{ item_id: key, item_name: n ? n.textContent : key }] }); };
    if (el.tagName === 'FORM') el.addEventListener('submit', go); else el.addEventListener('click', go);
  });
  if (window.URLSearchParams) {
    var bq = new URLSearchParams(location.search).get('bought');
    if (bq && /^[a-z0-9-]+$/.test(bq)) {
      var once = 'lmBought:' + bq, had = false;
      try { had = sessionStorage.getItem(once) === '1'; sessionStorage.setItem(once, '1'); } catch (e) {}
      if (!had) track('purchase', { items: [{ item_id: bq }] });
    }
  }
})();
