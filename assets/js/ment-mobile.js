/* MENT CREATIVA — Escalado proporcional exacto de la maquetación PC en móvil + FormSubmit AJAX */
(function () {
  'use strict';

  function getLang() {
    var htmlLang = (document.documentElement.lang || '').toLowerCase().slice(0, 2);
    if (htmlLang === 'es' || htmlLang === 'ca' || htmlLang === 'en' || htmlLang === 'fr') return htmlLang;
    var m = location.pathname.match(/\/(es|ca|en|fr)\//i);
    return m ? m[1].toLowerCase() : 'es';
  }

  // Escala el lienzo exacto de 980px al ancho real del móvil sin desordenar elementos
  function fitDesktopLayout() {
    var mp = document.getElementById('masterPage');
    if (!mp) return;
    var w = window.innerWidth || document.documentElement.clientWidth || 980;
    var root = mp.parentElement;

    if (w > 760) {
      if (w >= 1024) {
        mp.style.zoom = '';
        mp.style.width = '';
        mp.style.transform = '';
        mp.style.transformOrigin = '';
        if (root) {
          root.style.height = '';
          root.style.minHeight = '';
          root.style.maxHeight = '';
          root.style.overflow = '';
        }
      }
      return;
    }

    var scale = Math.min(1, w / 980);
    mp.style.width = '980px';
    mp.style.zoom = String(scale);
    mp.style.transform = 'none';
    mp.style.transformOrigin = 'top left';

    // Ajustar el alto del contenedor para evitar hueco blanco debajo del footer
    if (root) {
      root.style.height = 'auto';
      root.style.minHeight = '0';
      root.style.maxHeight = 'none';
      root.style.overflow = 'clip';
      root.style.position = 'relative';
    }
  }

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
          .then(function (r) {
            return r.json().then(function (j) { return { ok: r.ok && j && j.success !== 'false' }; });
          })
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

  function initBackToTopAndVideo() {
    var btt = document.getElementById('mentBackToTop');
    if (btt && !btt.dataset.mentBttBound) {
      btt.dataset.mentBttBound = '1';
      btt.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    var vid = document.getElementById('comp-k9o2mu0l_video');
    if (vid) {
      vid.muted = true;
      vid.playsInline = true;
      var p = vid.play && vid.play();
      if (p && p.catch) p.catch(function () {});
    }
  }

  fitDesktopLayout();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      fitDesktopLayout();
      initContactForms();
      initBackToTopAndVideo();
    });
  } else {
    initContactForms();
    initBackToTopAndVideo();
  }
  window.addEventListener('load', fitDesktopLayout);
  window.addEventListener('resize', fitDesktopLayout);
  window.addEventListener('orientationchange', function () { setTimeout(fitDesktopLayout, 120); });
})();
