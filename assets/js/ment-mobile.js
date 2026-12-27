/* MENT CREATIVA — Navegación móvil (header fijo + menú hamburguesa accesible) */
(function () {
  'use strict';

  var LANG_LABELS = {
    es: { open: 'Abrir menú', close: 'Cerrar menú', call: 'Llamar', contact: 'Contacto', nav: 'Menú principal' },
    ca: { open: 'Obrir menú', close: 'Tancar menú', call: 'Trucar', contact: 'Contacte', nav: 'Menú principal' },
    en: { open: 'Open menu', close: 'Close menu', call: 'Call', contact: 'Contact', nav: 'Main menu' },
    fr: { open: 'Ouvrir le menu', close: 'Fermer le menu', call: 'Appeler', contact: 'Contact', nav: 'Menu principal' }
  };

  function getLang() {
    var htmlLang = (document.documentElement.lang || '').toLowerCase().slice(0, 2);
    if (LANG_LABELS[htmlLang]) return htmlLang;
    var m = location.pathname.match(/\/(es|ca|en|fr)\//i);
    return m ? m[1].toLowerCase() : 'es';
  }

  function buildMobileNav() {
    if (document.getElementById('ment-mobile-bar')) return;

    var lang = getLang();
    var t = LANG_LABELS[lang];
    var base = '/' + lang + '/';

    // Leer enlaces reales del menú Wix de la página actual
    var items = [];
    var menuLinks = document.querySelectorAll('#comp-lilkc39yitemsContainer a, #comp-lilkc39y a');
    var seen = {};
    menuLinks.forEach(function (a) {
      var href = a.getAttribute('href');
      var label = (a.textContent || '').replace(/\s+/g, ' ').trim();
      if (!href || !label || seen[label + '|' + href]) return;
      seen[label + '|' + href] = true;
      items.push({ href: href, label: label });
    });

    // Respaldo por si algún template no tiene los mismos IDs
    if (!items.length) {
      items = [
        { href: base + 'index.html', label: lang === 'en' ? 'HOME' : lang === 'fr' ? 'ACCUEIL' : lang === 'ca' ? 'INICI' : 'INICIO' },
        { href: base + 'hola.html', label: 'HOLA' },
        { href: base + 'staff.html', label: 'STAFF' },
        { href: base + 'servicios.html', label: lang === 'en' ? 'SERVICES' : lang === 'fr' ? 'SERVICES' : lang === 'ca' ? 'SERVEIS' : 'SERVICIOS' },
        { href: base + 'wines.html', label: 'WINES' },
        { href: base + 'realidad-aumentada.html', label: 'AR' },
        { href: base + 'impresion-3d.html', label: 'PRINT 3D' },
        { href: base + 'portfolio.html', label: 'PORTFOLIO' },
        { href: base + 'index.html#contacto', label: t.contact.toUpperCase() }
      ];
    }

    // Crear barra superior fija
    var bar = document.createElement('div');
    bar.id = 'ment-mobile-bar';
    bar.innerHTML =
      '<a id="ment-mobile-brand" href="' + base + 'index.html">MENT <span>CREATIVA</span></a>' +
      '<button id="ment-mobile-toggle" type="button" aria-label="' + t.open + '" aria-expanded="false" aria-controls="ment-mobile-drawer">' +
      '<span class="ment-burger-line"></span>' +
      '<span class="ment-burger-line"></span>' +
      '<span class="ment-burger-line"></span>' +
      '</button>';

    // Fondo oscuro tras el menú abierto
    var backdrop = document.createElement('div');
    backdrop.id = 'ment-mobile-backdrop';

    // Panel desplegable
    var drawer = document.createElement('div');
    drawer.id = 'ment-mobile-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', t.nav);

    // Selector de idioma con banderas
    var file = location.pathname.split('/').pop() || 'index.html';
    var langsHtml = [
      { code: 'es', label: 'ES', flag: '/assets/flags/ESP.png' },
      { code: 'ca', label: 'CA', flag: '/assets/flags/CAT.png' },
      { code: 'en', label: 'EN', flag: '/assets/flags/USA.png' },
      { code: 'fr', label: 'FR', flag: '/assets/flags/FRA.png' }
    ].map(function (l) {
      var cur = l.code === lang ? ' aria-current="true"' : '';
      return '<a href="/' + l.code + '/' + file + location.hash + '"' + cur + '>' +
        '<img src="' + l.flag + '" alt="" width="20" height="20">' + l.label + '</a>';
    }).join('');

    // Enlaces del menú
    var currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var navHtml = items.map(function (it) {
      var hrefLow = it.href.toLowerCase();
      var isActive = hrefLow.indexOf('#') === -1 && hrefLow.endsWith('/' + currentFile);
      if (hrefLow === currentFile || (currentFile === '' && hrefLow.endsWith('index.html'))) isActive = true;
      return '<a href="' + it.href + '"' + (isActive ? ' class="is-active" aria-current="page"' : '') + '>' +
        '<span>' + it.label + '</span><span aria-hidden="true">&#8250;</span></a>';
    }).join('');

    drawer.innerHTML =
      '<div id="ment-mobile-langs">' + langsHtml + '</div>' +
      '<nav id="ment-mobile-nav" aria-label="' + t.nav + '">' + navHtml + '</nav>' +
      '<div id="ment-mobile-drawer-actions">' +
        '<a href="tel:+34640543626">' + t.call + '</a>' +
        '<a class="ment-m-outline" href="' + base + 'index.html#contacto">' + t.contact + '</a>' +
      '</div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);
    document.body.appendChild(bar);

    var toggle = document.getElementById('ment-mobile-toggle');

    function setOpen(open) {
      drawer.classList.toggle('open', open);
      backdrop.classList.toggle('open', open);
      document.body.classList.toggle('ment-nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? t.close : t.open);
    }

    toggle.addEventListener('click', function () {
      setOpen(!drawer.classList.contains('open'));
    });
    backdrop.addEventListener('click', function () {
      setOpen(false);
    });
    drawer.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if (a) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('open')) setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 760 && drawer.classList.contains('open')) setOpen(false);
    });
  }

  // Asegurar que #ment-scale-force no vuelva a aplicar zoom en móvil
  function clearWixZoomOnMobile() {
    if (window.innerWidth > 760) return;
    var mp = document.getElementById('masterPage');
    if (mp) {
      mp.style.zoom = '';
      mp.style.width = '';
      mp.style.transform = '';
      mp.style.transformOrigin = '';
      if (mp.parentElement) {
        mp.parentElement.style.height = '';
        mp.parentElement.style.minHeight = '';
        mp.parentElement.style.maxHeight = '';
        mp.parentElement.style.overflow = '';
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      clearWixZoomOnMobile();
      buildMobileNav();
    });
  } else {
    clearWixZoomOnMobile();
    buildMobileNav();
  }
  window.addEventListener('load', clearWixZoomOnMobile);
  window.addEventListener('resize', clearWixZoomOnMobile);

  // Envío real del formulario de contacto mediante FormSubmit (escritorio y móvil)
  function initContactForms() {
    var forms = document.querySelectorAll('form#comp-k9nwgn63, form#comp-k9o7hrsr');
    if (!forms.length) return;
    var lang = getLang();
    var msg = {
      es: { sending: 'Enviando...', ok: '¡Gracias! Tu mensaje se ha enviado correctamente.', err: 'No se pudo enviar. Escríbenos a joancarlesdisseny@hotmail.com.' },
      ca: { sending: 'Enviant...', ok: 'Gràcies! El teu missatge s’ha enviat correctament.', err: 'No s’ha pogut enviar. Escriu-nos a joancarlesdisseny@hotmail.com.' },
      en: { sending: 'Sending...', ok: 'Thank you! Your message has been sent.', err: 'Could not send. Email us at joancarlesdisseny@hotmail.com.' },
      fr: { sending: 'Envoi...', ok: 'Merci ! Votre message a bien été envoyé.', err: 'Échec de l’envoi. Écrivez-nous à joancarlesdisseny@hotmail.com.' }
    }[lang];

    forms.forEach(function (form) {
      if (form.dataset.mentBound) return;
      form.dataset.mentBound = '1';
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = form.querySelector('button[type="submit"], button[data-testid="buttonElement"], button');
        var note = form.querySelector('.ment-form-status');
        if (!note) {
          note = document.createElement('p');
          note.className = 'ment-form-status';
          note.setAttribute('role', 'status');
          note.style.cssText = 'margin:10px 0 0;padding:10px 12px;border-radius:6px;font:600 14px/1.4 Arial,Helvetica,sans-serif;text-align:center;';
          form.appendChild(note);
        }
        if (btn) btn.disabled = true;
        note.style.background = 'rgba(236,151,18,0.18)';
        note.style.color = '#fff';
        note.textContent = msg.sending;

        var data = new FormData(form);
        fetch('https://formsubmit.co/ajax/joancarlesdisseny@hotmail.com', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data
        })
          .then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j && j.success !== 'false', j: j }; }); })
          .then(function (res) {
            if (res.ok) {
              document.body.classList.add('ment-form-sent');
              note.style.background = 'rgba(0,122,104,0.9)';
              note.style.color = '#fff';
              note.textContent = msg.ok;
              form.reset();
            } else {
              throw new Error('send_failed');
            }
          })
          .catch(function () {
            note.style.background = 'rgba(180,35,24,0.9)';
            note.style.color = '#fff';
            note.textContent = msg.err;
          })
          .finally(function () {
            if (btn) btn.disabled = false;
          });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContactForms);
  } else {
    initContactForms();
  }
})();
