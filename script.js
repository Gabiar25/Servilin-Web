/* ════════════════════════════════════════════════
   SERVILIN LTDA — JavaScript
   ════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── Año dinámico en el footer ── */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Popup flotante de certificados (solo en index.html) ── */
  const popup    = document.getElementById('certPopup');
  const backdrop = document.getElementById('certBackdrop');

  if (popup) {
    const popupImg   = document.getElementById('certPopupImg');
    const popupLabel = document.getElementById('certPopupLabel');
    const popupDesc  = document.getElementById('certPopupDesc');
    const popupClose = document.getElementById('certPopupClose');

    const isMobileView = () => window.innerWidth < 768;

    const lockScroll   = () => {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    };
    const unlockScroll = () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };

    const showBackdrop = () => {
      if (backdrop) backdrop.classList.add('active');
    };

    const hideBackdrop = () => {
      if (backdrop) backdrop.classList.remove('active');
      unlockScroll();
    };

    const closePopup = () => {
      popup.classList.add('closing');
      hideBackdrop();
      popup.addEventListener('animationend', () => {
        popup.classList.remove('active', 'closing');
      }, { once: true });
    };

    document.querySelectorAll('.hero-cert-card').forEach(card => {
      card.addEventListener('click', () => {
        const openCard = () => {
          popupImg.src           = card.querySelector('img').src;
          popupImg.alt           = card.querySelector('span').textContent;
          popupLabel.textContent = card.querySelector('span').textContent;
          popupDesc.textContent  = card.dataset.desc || '';
          popup.classList.remove('closing');
          popup.classList.add('active');
          showBackdrop();
        };

        if (popup.classList.contains('active')) {
          popup.classList.add('closing');
          popup.addEventListener('animationend', () => {
            popup.classList.remove('active', 'closing');
            openCard();
          }, { once: true });
        } else {
          openCard();
        }
      });
    });

    popupClose.addEventListener('click', closePopup);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closePopup(); });
    if (backdrop) backdrop.addEventListener('click', closePopup);
  }

  /* ── Navbar al hacer scroll + barra de progreso + botón "arriba" ── */
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');
  const progress = document.getElementById('scroll-progress');

  const onScroll = () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 60);
    backToTop.classList.toggle('visible', y > 500);

    const docH = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (docH > 0 ? y / docH : 0) + ')';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ── Menú hamburguesa (drawer lateral) ── */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileClose = document.getElementById('mobileClose');
  const mobileBackdrop = document.getElementById('mobileBackdrop');

  const toggleMenu = (force) => {
    const open = force ?? !mobileMenu.classList.contains('open');
    mobileMenu.classList.toggle('open', open);
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    mobileBackdrop.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  hamburger.addEventListener('click', () => toggleMenu());
  if (mobileClose) mobileClose.addEventListener('click', () => toggleMenu(false));
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', () => toggleMenu(false));
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* ── Scroll reveal (IntersectionObserver) ── */
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


  /* ── Resaltado del enlace activo en la navegación ── */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-links > li > a');
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.getAttribute('id');
        navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => navObserver.observe(s));

  /* ── Color fijo en links del dropdown ── */
  document.querySelectorAll('.nav-dropdown li a').forEach(a => {
    a.setAttribute('style', 'color: #1e3460 !important');
  });

  /* ══════════════ VALIDACIÓN DE FORMULARIOS ══════════════ */
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRe = /^[+\d][\d\s()-]{6,}$/;

  const setError = (field, msg) => {
    const group = field.closest('.form-group') || field.closest('.checkbox-group')?.parentElement;
    if (field.type === 'checkbox') {
      const small = document.querySelector(`.error-msg[data-for="${field.id}"]`);
      if (small) small.textContent = msg;
      return;
    }
    if (group) {
      group.classList.toggle('invalid', !!msg);
      const small = group.querySelector('.error-msg');
      if (small) small.textContent = msg;
    }
  };

  const validateField = (field) => {
    const val = field.value.trim();

    if (field.type === 'checkbox') {
      if (field.required && !field.checked) { setError(field, 'Debe aceptar para continuar.'); return false; }
      setError(field, ''); return true;
    }
    if (field.required && !val) { setError(field, 'Este campo es obligatorio.'); return false; }
    if (field.type === 'email' && val && !emailRe.test(val)) { setError(field, 'Ingrese un correo válido.'); return false; }
    if (field.type === 'tel' && val && !phoneRe.test(val)) { setError(field, 'Ingrese un teléfono válido.'); return false; }

    setError(field, '');
    return true;
  };

  const validateForm = (form) => {
    let ok = true;
    form.querySelectorAll('input, select, textarea').forEach(field => {
      if (!validateField(field)) ok = false;
    });
    return ok;
  };

  // Validación en vivo al salir de un campo
  document.querySelectorAll('.quote-form, .cv-form, .pqrs-form').forEach(form => {
    form.querySelectorAll('input, select, textarea').forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        const group = field.closest('.form-group');
        if (group && group.classList.contains('invalid')) validateField(field);
      });
    });
  });

  const handleSubmit = (form, feedbackEl, successMsg) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      feedbackEl.textContent = '';
      feedbackEl.className = 'form-feedback';

      if (!validateForm(form)) {
        feedbackEl.textContent = 'Por favor corrija los campos marcados.';
        feedbackEl.classList.add('error');
        return;
      }

      const btn = form.querySelector('.form-submit');
      const original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = 'Enviando…';

      try {
        const res  = await fetch('php/send_mail.php', { method: 'POST', body: new FormData(form) });
        const data = await res.json();

        if (data.ok) {
          feedbackEl.textContent = successMsg;
          feedbackEl.classList.add('success');
          form.reset();

          const drop = form.querySelector('.file-drop');
          if (drop) {
            drop.classList.remove('has-file');
            const nameEl = drop.querySelector('#fileName');
            if (nameEl) nameEl.textContent = 'Arrastre su archivo o haga clic para seleccionar';
          }
        } else {
          feedbackEl.textContent = 'No se pudo enviar el mensaje. Intente de nuevo o contáctenos por WhatsApp.';
          feedbackEl.classList.add('error');
        }
      } catch {
        feedbackEl.textContent = 'Error de conexión. Verifique su internet e intente de nuevo.';
        feedbackEl.classList.add('error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = original;
        setTimeout(() => { feedbackEl.textContent = ''; feedbackEl.className = 'form-feedback'; }, 6000);
      }
    });
  };

  const quoteForm = document.getElementById('quoteForm');
  const cvForm = document.getElementById('cvForm');
  if (quoteForm) handleSubmit(quoteForm, document.getElementById('quoteFeedback'),
    '✓ ¡Solicitud enviada! Le contactaremos pronto con su cotización.');
  if (cvForm) handleSubmit(cvForm, document.getElementById('cvFeedback'),
    '✓ ¡Hoja de vida recibida! Gracias por su interés en SERVILIN.');

  const pqrsForm = document.getElementById('pqrsForm');
  if (pqrsForm) {
    const MAX_PQRS = 500 * 1024;
    pqrsForm.querySelectorAll('.pqrs-file').forEach(input => {
      input.addEventListener('change', () => {
        const file = input.files[0];
        if (file && file.size > MAX_PQRS) {
          setError(input, 'El archivo supera los 500 KB permitidos.');
          input.value = '';
        } else {
          setError(input, '');
        }
      });
    });
    handleSubmit(pqrsForm, document.getElementById('pqrsFeedback'),
      '✓ ¡PQRS radicada! Le responderemos dentro de 15 días hábiles.');
  }

  /* ══════════════ CARGA DE ARCHIVO (Hoja de vida) ══════════════ */
  const fileDrop = document.getElementById('fileDrop');
  const fileInput = document.getElementById('cv-archivo');
  const fileNameEl = document.getElementById('fileName');
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB

  if (fileDrop && fileInput) {
    const showFile = (file) => {
      if (!file) return;
      if (file.size > MAX_SIZE) {
        setError(fileInput, 'El archivo supera los 5MB.');
        fileInput.value = '';
        fileDrop.classList.remove('has-file');
        fileNameEl.textContent = 'Arrastre su archivo o haga clic para seleccionar';
        return;
      }
      setError(fileInput, '');
      fileDrop.classList.add('has-file');
      fileNameEl.textContent = file.name;
    };

    fileInput.addEventListener('change', () => showFile(fileInput.files[0]));

    ['dragenter', 'dragover'].forEach(ev =>
      fileDrop.addEventListener(ev, (e) => { e.preventDefault(); fileDrop.classList.add('dragover'); }));
    ['dragleave', 'drop'].forEach(ev =>
      fileDrop.addEventListener(ev, (e) => { e.preventDefault(); fileDrop.classList.remove('dragover'); }));
    fileDrop.addEventListener('drop', (e) => {
      const file = e.dataTransfer.files[0];
      if (file) { fileInput.files = e.dataTransfer.files; showFile(file); }
    });
  }

  /* ── 3D Tilt en tarjetas de servicios (solo desktop) ── */
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.svc-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 989) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;   // 0 → 1 (izq → der)
        const y = (e.clientY - rect.top)  / rect.height;  // 0 → 1 (arriba → abajo)
        // Mismos rangos que el original UIverse: ±20° X, ±10° Y
        const rotX =  (0.5 - y) * 40;
        const rotY =  (x - 0.5) * 20;
        card.classList.add('svc-tilting');
        card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.classList.remove('svc-tilting');
        card.style.transform = '';
      });
    });
  }

  /* ── Carrusel de Servicios (móvil) ── */
  const svcTrack = document.querySelector('.svc-track');
  if (svcTrack) {
    const cards = [...svcTrack.querySelectorAll('.svc-card')];
    const dots  = [...document.querySelectorAll('.svc-dot')];
    let current = 0;
    let autoTimer = null;

    const goTo = (index) => {
      const n = cards.length;
      current = ((index % n) + n) % n;
      const prev = ((current - 1) + n) % n;
      const next = (current + 1) % n;

      cards.forEach((card, i) => {
        card.classList.remove('svc-active', 'svc-prev', 'svc-next');
        if (i === current) card.classList.add('svc-active');
        else if (i === prev) card.classList.add('svc-prev');
        else if (i === next) card.classList.add('svc-next');
      });

      dots.forEach((dot, i) => dot.classList.toggle('svc-dot-active', i === current));
    };

    const startAuto = () => {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => goTo(current + 1), 3500);
    };

    goTo(0);
    startAuto();

    // Clic en puntos
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { goTo(i); startAuto(); });
    });

    // Clic en card lateral → avanzar
    svcTrack.addEventListener('click', (e) => {
      const card = e.target.closest('.svc-card');
      if (!card) return;
      const n = cards.length;
      const idx = cards.indexOf(card);
      if (idx === ((current - 1 + n) % n)) { goTo(current - 1); startAuto(); }
      else if (idx === (current + 1) % n)  { goTo(current + 1); startAuto(); }
    });

    // Swipe táctil
    let touchX = 0;
    svcTrack.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    svcTrack.addEventListener('touchend', (e) => {
      const diff = touchX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) { goTo(diff > 0 ? current + 1 : current - 1); startAuto(); }
    }, { passive: true });

    // Pausa al hacer hover (útil en desktop para revisar)
    svcTrack.addEventListener('mouseenter', () => clearInterval(autoTimer));
    svcTrack.addEventListener('mouseleave', startAuto);
  }

  /* ── Dropdown "Nosotros" en escritorio ── */
  document.querySelectorAll('.has-dropdown').forEach(item => {
    const trigger = item.querySelector('.nav-dropdown-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.has-dropdown.open').forEach(d => {
        d.classList.remove('open');
        const t = d.querySelector('.nav-dropdown-trigger');
        if (t) t.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
  document.addEventListener('click', () => {
    document.querySelectorAll('.has-dropdown.open').forEach(d => {
      d.classList.remove('open');
      const t = d.querySelector('.nav-dropdown-trigger');
      if (t) t.setAttribute('aria-expanded', 'false');
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.has-dropdown.open').forEach(d => {
        d.classList.remove('open');
        const t = d.querySelector('.nav-dropdown-trigger');
        if (t) { t.setAttribute('aria-expanded', 'false'); t.focus(); }
      });
    }
  });

  /* ── Acordeón "Nosotros" en menú móvil ── */
  document.querySelectorAll('.mob-group-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.mob-group');
      const isOpen = group.classList.contains('open');
      group.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  /* ── Deck de Valores (mazo de cartas) ── */
  const valGrid = document.querySelector('.valores-grid');
  if (valGrid) {
    const valCards = [...valGrid.querySelectorAll('.valor-card')];
    const valNumEl  = document.getElementById('valNum');
    const valFill   = document.querySelector('.val-progress-fill');
    const n = valCards.length;
    let valCurrent = 0;
    let valAnimating = false;
    let valTimer = null;

    const updateProgress = () => {
      if (valNumEl) valNumEl.textContent = valCurrent + 1;
      if (valFill)  valFill.style.transform = 'scaleX(' + ((valCurrent + 1) / n) + ')';
    };

    /* Asigna posiciones top / mid / bot sin animar lanzamiento */
    const setStack = () => {
      valCards.forEach(c => c.classList.remove('val-top', 'val-mid', 'val-bot', 'val-throw'));
      valCards[valCurrent].classList.add('val-top');
      valCards[(valCurrent + 1) % n].classList.add('val-mid');
      valCards[(valCurrent + 2) % n].classList.add('val-bot');
      updateProgress();
    };

    /* Lanza la carta actual hacia arriba-derecha y avanza */
    const throwNext = () => {
      if (valAnimating) return;
      valAnimating = true;
      setTimeout(() => { valAnimating = false; }, 450);

      const throwIdx = valCurrent;
      valCurrent = (valCurrent + 1) % n;

      // Carta lanzada
      valCards[throwIdx].classList.remove('val-top');
      valCards[throwIdx].classList.add('val-throw');

      // Reasigna el resto (sin tocar val-throw del lanzado)
      valCards.forEach((c, i) => {
        if (i !== throwIdx) c.classList.remove('val-top', 'val-mid', 'val-bot', 'val-throw');
      });
      valCards[valCurrent].classList.add('val-top');
      valCards[(valCurrent + 1) % n].classList.add('val-mid');
      valCards[(valCurrent + 2) % n].classList.add('val-bot');
      updateProgress();
    };

    /* Retrocede sin animación de lanzamiento */
    const stepPrev = () => {
      if (valAnimating) return;
      valCurrent = (valCurrent - 1 + n) % n;
      setStack();
    };

    const startAuto = () => {
      clearInterval(valTimer);
      valTimer = setInterval(throwNext, 3500);
    };

    // Inicializar mazo
    setStack();
    startAuto();

    // Botones
    const prevBtn = document.getElementById('valPrev');
    const nextBtn = document.getElementById('valNext');
    if (nextBtn) nextBtn.addEventListener('click', () => { throwNext(); startAuto(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { stepPrev(); startAuto(); });

    // Clic en la carta activa para avanzar
    valGrid.addEventListener('click', e => {
      if (e.target.closest('.valor-card')?.classList.contains('val-top')) {
        throwNext(); startAuto();
      }
    });

    // Swipe horizontal (móvil)
    let valTx = 0;
    valGrid.addEventListener('touchstart', e => { valTx = e.touches[0].clientX; }, { passive: true });
    valGrid.addEventListener('touchend', e => {
      const d = valTx - e.changedTouches[0].clientX;
      if (Math.abs(d) > 40) { d > 0 ? throwNext() : stepPrev(); startAuto(); }
    }, { passive: true });
  }

  /* ── Pausa del carrusel de aliados ── */
  const aliadosPause = document.getElementById('aliadosPause');
  const aliadosTrack = document.querySelector('.aliados-track');
  if (aliadosPause && aliadosTrack) {
    aliadosPause.addEventListener('click', function () {
      const paused = this.getAttribute('aria-pressed') === 'true';
      this.setAttribute('aria-pressed', String(!paused));
      aliadosTrack.style.animationPlayState = paused ? 'running' : 'paused';
      this.querySelector('i').className = paused ? 'fas fa-pause' : 'fas fa-play';
    });
  }

});

/* ════ Chatbot Widget ════ */
(function () {
  var WA = 'https://wa.me/573204933252?text=Hola!%20Estoy%20interesado%20en%20conocer%20m%C3%A1s%20de%20los%20servicios%20que%20ofrecen.';

  var flow = {
    start: {
      text: '¡Hola! 👋 Soy el asistente virtual de <strong>SERVILIN LTDA</strong>.<br>¿En qué te puedo ayudar hoy?',
      opts: [
        { label: '🛡️ ¿Qué servicios ofrecen?', next: 'servicios' },
        { label: '📍 ¿Dónde operan?', next: 'cobertura' },
        { label: '💰 Solicitar cotización', next: 'cotizacion' },
        { label: '💬 Contactar por WhatsApp', next: 'wa_confirm' }
      ]
    },
    servicios: {
      text: 'Contamos con soluciones integrales de seguridad privada:<br><br>👮 <strong>Vigilancia Fija</strong> — Guardas certificados en puestos fijos<br>🚗 <strong>Vigilancia Móvil</strong> — Rondas de supervisión programadas<br>📹 <strong>CCTV 24/7</strong> — Videovigilancia con monitoreo remoto<br>🛡️ <strong>Escolta</strong> — Protección de personas y mercancías<br>🔒 <strong>Seguridad Electrónica</strong> — Control de acceso y alarmas<br><br>Todos nuestros guardas son certificados por la Superintendencia de Vigilancia.',
      opts: [
        { label: '💰 Quiero cotizar', next: 'cotizacion' },
        { label: '📍 ¿Dónde operan?', next: 'cobertura' },
        { label: '💬 Hablar con un asesor', next: 'wa_confirm' },
        { label: '↩️ Menú principal', next: 'start' }
      ]
    },
    cobertura: {
      text: 'Tenemos presencia activa en todo Colombia con sede principal en:<br><br>📍 <strong>Bogotá D.C.</strong> — Cra 70A # 74A-03<br>📞 (601) 251 2701<br><br>Atendemos los sectores <strong>Residencial, Comercial, Industrial, Financiero, Salud, Educativo</strong> y <strong>Construcción</strong>.<br><br>¿Te gustaría que un asesor te contacte?',
      opts: [
        { label: '💰 Solicitar cotización', next: 'cotizacion' },
        { label: '💬 Contactar por WhatsApp', next: 'wa_confirm' },
        { label: '↩️ Menú principal', next: 'start' }
      ]
    },
    cotizacion: {
      text: '¡Excelente elección! 📋 Te preparamos una propuesta personalizada <strong>sin costo alguno</strong>.<br><br>Puedes completar el formulario en la página o hablar directamente con un asesor por WhatsApp. ¿Qué prefieres?',
      opts: [
        { label: '📋 Ir al formulario', next: 'ir_form' },
        { label: '💬 WhatsApp con asesor', next: 'wa_confirm' },
        { label: '↩️ Menú principal', next: 'start' }
      ]
    },
    ir_form: {
      text: 'Te llevo directamente al formulario de cotización. ⏰ Nuestro equipo te responde en <strong>menos de 24 horas hábiles</strong>.',
      action: 'scroll_form',
      opts: [
        { label: '💬 Prefiero WhatsApp', next: 'wa_confirm' },
        { label: '↩️ Menú principal', next: 'start' }
      ]
    },
    wa_confirm: {
      text: '¡Perfecto! Un asesor de <strong>SERVILIN LTDA</strong> te atenderá de inmediato. 📲<br><br>¿Abro la conversación de WhatsApp ahora?',
      opts: [
        { label: '✅ Sí, abrir WhatsApp', next: 'ir_wa' },
        { label: '↩️ Volver al menú', next: 'start' }
      ]
    },
    ir_wa: {
      text: '¡Listo! Abriendo WhatsApp... 🚀<br>Un asesor te atenderá muy pronto.',
      action: 'open_wa',
      opts: [
        { label: '↩️ Menú principal', next: 'start' }
      ]
    }
  };

  var widget   = document.getElementById('cbWidget');
  if (!widget) return;
  var trigger  = document.getElementById('cbTrigger');
  var closeBtn = document.getElementById('cbClose');
  var msgArea  = document.getElementById('cbMessages');
  var chipArea = document.getElementById('cbChips');
  var tooltip  = document.getElementById('cbTooltip');
  var started  = false;
  var isOpen   = false;

  setTimeout(function () {
    if (!isOpen) {
      tooltip.classList.add('show');
      setTimeout(function () { tooltip.classList.remove('show'); }, 5000);
    }
  }, 3000);

  setTimeout(function () {
    if (!isOpen) { trigger.classList.add('cb-pulse-off'); }
  }, 60000);

  function open() {
    isOpen = true;
    widget.classList.add('open');
    tooltip.classList.remove('show');
    if (!started) { started = true; typing(function () { botMsg(flow.start.text, function () { chips(flow.start.opts); }); }); }
  }
  function close() {
    isOpen = false;
    widget.classList.remove('open');
  }

  trigger.addEventListener('click', function () { isOpen ? close() : open(); });
  closeBtn.addEventListener('click', close);

  function botMsg(html, cb) {
    var d = document.createElement('div');
    d.className = 'cb-msg bot';
    d.innerHTML = '<div class="cb-mavatar"><img src="assets/imagenesprincipal/logo-color.png" alt=""></div><div class="cb-bubble">' + html + '</div>';
    msgArea.appendChild(d);
    msgArea.scrollTop = msgArea.scrollHeight;
    if (cb) setTimeout(cb, 80);
  }

  function userMsg(text) {
    var d = document.createElement('div');
    d.className = 'cb-msg user';
    d.innerHTML = '<div class="cb-bubble">' + text + '</div>';
    msgArea.appendChild(d);
    msgArea.scrollTop = msgArea.scrollHeight;
  }

  function typing(cb) {
    var t = document.createElement('div');
    t.className = 'cb-msg bot cb-typing';
    t.innerHTML = '<div class="cb-mavatar"><img src="assets/imagenesprincipal/logo-color.png" alt=""></div><div class="cb-bubble"><span class="cb-dot"></span><span class="cb-dot"></span><span class="cb-dot"></span></div>';
    msgArea.appendChild(t);
    msgArea.scrollTop = msgArea.scrollHeight;
    setTimeout(function () {
      if (t.parentNode) msgArea.removeChild(t);
      if (cb) cb();
    }, 950);
  }

  function chips(opts) {
    chipArea.innerHTML = '';
    opts.forEach(function (opt) {
      var b = document.createElement('button');
      b.className = 'cb-chip';
      b.textContent = opt.label;
      b.addEventListener('click', function () { pick(opt); });
      chipArea.appendChild(b);
    });
  }

  function pick(opt) {
    userMsg(opt.label);
    chipArea.innerHTML = '';
    var next = flow[opt.next];
    if (!next) return;
    if (next.action === 'open_wa') {
      window.open(WA, '_blank');
    }
    typing(function () {
      botMsg(next.text, function () {
        if (next.action === 'scroll_form') {
          setTimeout(function () {
            var el = document.getElementById('cotizacion');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
            close();
          }, 500);
        }
        chips(next.opts);
      });
    });
  }
})();


/* ════ comites.html ════ */
    /* ════════════════════════════════════════════════════
       Comités — Visores de libro digital (×3)
       Carga diferida: cada libro se inicializa cuando
       su sección entra en el viewport (IntersectionObserver).
       Técnica idéntica a EcoServ: StPageFlip + PDF.js.
    ════════════════════════════════════════════════════ */
    (function () {
      return; // visor manejado por el script inline en comites.html
      var WORKER_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

      var bookDefs = [
        {
          prefix: 'conv',
          path: 'assets/Comite/Comite%20de%20convivencia%20laboral%20SERVILIN.pdf'
        },
        {
          prefix: 'cop',
          path: 'assets/Comite/Copasst%20SERVILIN.pdf'
        },
        {
          prefix: 'brig',
          path: 'assets/Comite/Brigada%20de%20emergencia%20SERVILIN.pdf'
        }
      ];

      var initialized = {};

      async function initBook(def) {
        var p = def.prefix;

        var loaderEl = document.getElementById(p + '-loader');
        var stageEl = document.getElementById(p + '-stage');
        var scaleEl = document.getElementById(p + '-scale');
        var bookEl = document.getElementById(p + '-book');
        var controlsEl = document.getElementById(p + '-controls');
        var progressEl = document.getElementById(p + '-progress');
        var fillEl = document.getElementById(p + '-fill');
        var infoEl = document.getElementById(p + '-info');

        if (!window.pdfjsLib || !window.St || !window.St.PageFlip) {
          if (loaderEl) loaderEl.innerHTML =
            '<div class="book-error"><i class="fas fa-exclamation-triangle"></i>' +
            '<p>No se pudo cargar el visor. Intente recargar la página.</p></div>';
          return;
        }

        var pdfjsLib = window.pdfjsLib;
        pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER_SRC;

        try {
          var pdf = await pdfjsLib.getDocument({
            url: def.path,
            disableRange: true,
            disableStream: true,
          }).promise;
          var numPages = pdf.numPages;

          var vw = window.innerWidth;
          var isMobile = vw < 768;
          var dpr = Math.min(window.devicePixelRatio || 1, 3);

          var PAGE_BASE, bookTotalBase, cssScale, maxDisplay, QUALITY;

          if (isMobile) {
            maxDisplay = Math.max(vw - 16, 260);
            PAGE_BASE = Math.round(maxDisplay * dpr);
            bookTotalBase = PAGE_BASE;
            cssScale = 1 / dpr;
            QUALITY = 1.5;
          } else {
            PAGE_BASE = 700;
            maxDisplay = Math.min(vw * 0.94, 1280);
            bookTotalBase = PAGE_BASE * 2;
            cssScale = Math.min(maxDisplay / bookTotalBase, 1.0);
            QUALITY = 2.0;
          }

          var firstPage = await pdf.getPage(1);
          var origVp = firstPage.getViewport({ scale: 1 });
          var logScale = PAGE_BASE / origVp.width;
          var pageHeight = Math.round(origVp.height * logScale);
          var renderScale = logScale * QUALITY;

          var images = [];
          for (var i = 1; i <= numPages; i++) {
            var page = await pdf.getPage(i);
            var viewport = page.getViewport({ scale: renderScale });

            var canvas = document.createElement('canvas');
            canvas.width = Math.round(viewport.width);
            canvas.height = Math.round(viewport.height);
            var ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvasContext: ctx, viewport: viewport }).promise;
            images.push(canvas.toDataURL('image/jpeg', 0.96));

            if (progressEl) progressEl.textContent =
              'Cargando página ' + i + ' de ' + numPages + '...';
            if (fillEl) fillEl.style.transform =
              'scaleX(' + (i / numPages) + ')';
          }

          if (!isMobile && images.length % 2 !== 0) {
            var bc = document.createElement('canvas');
            bc.width = Math.round(PAGE_BASE * QUALITY);
            bc.height = Math.round(pageHeight * QUALITY);
            var bCtx = bc.getContext('2d');
            bCtx.fillStyle = '#f7f7f5';
            bCtx.fillRect(0, 0, bc.width, bc.height);
            images.push(bc.toDataURL('image/jpeg', 0.90));
          }

          var displayW = Math.round(bookTotalBase * cssScale);
          var displayH = Math.round(pageHeight * cssScale);

          if (scaleEl) {
            scaleEl.style.width = bookTotalBase + 'px';
            scaleEl.style.transform = 'scale(' + cssScale.toFixed(5) + ')';
            scaleEl.style.transformOrigin = 'top center';
          }
          stageEl.style.width = displayW + 'px';
          stageEl.style.height = displayH + 'px';
          stageEl.style.overflow = 'hidden';

          loaderEl.style.display = 'none';
          stageEl.style.display = 'flex';
          controlsEl.style.display = 'flex';
          controlsEl.style.width = displayW + 'px';

          var pageFlip = new St.PageFlip(bookEl, {
            width: PAGE_BASE,
            height: pageHeight,
            showCover: false,
            usePortrait: isMobile,
            startPage: 0,
            drawShadow: true,
            flippingTime: 700,
            useMouseEvents: true,
            mobileScrollSupport: false,
            autoSize: false,
          });

          pageFlip.loadFromImages(images);

          function updateInfo() {
            var idx = pageFlip.getCurrentPageIndex();
            if (infoEl) infoEl.textContent = 'Pág. ' + (idx + 1) + ' / ' + numPages;
          }
          pageFlip.on('flip', updateInfo);
          pageFlip.on('changeState', updateInfo);
          updateInfo();

          var prevBtn = document.getElementById(p + '-prev');
          var nextBtn = document.getElementById(p + '-next');
          if (prevBtn) prevBtn.addEventListener('click', function () { pageFlip.flipPrev(); });
          if (nextBtn) nextBtn.addEventListener('click', function () { pageFlip.flipNext(); });

        } catch (err) {
          console.warn('Comités book viewer (' + p + '):', err);
          if (loaderEl) loaderEl.innerHTML =
            '<div class="book-error">' +
            '<i class="fas fa-book"></i>' +
            '<p>El documento estará disponible pronto.<br>' +
            'Por ahora puede descargarlo con el botón de abajo.</p>' +
            '</div>';
        }
      }

      /* Carga diferida: inicializar cada libro cuando entra al viewport */
      function setupLazy() {
        if (typeof IntersectionObserver === 'undefined') {
          bookDefs.forEach(initBook);
          return;
        }

        var obs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var prefix = entry.target.dataset.bookPrefix;
            if (!prefix || initialized[prefix]) return;
            initialized[prefix] = true;
            obs.unobserve(entry.target);
            var def = bookDefs.find(function (b) { return b.prefix === prefix; });
            if (def) initBook(def);
          });
        }, { threshold: 0.05, rootMargin: '300px 0px' });

        bookDefs.forEach(function (def) {
          var el = document.getElementById(def.prefix + '-loader');
          if (el) {
            el.dataset.bookPrefix = def.prefix;
            obs.observe(el);
          }
        });
      }

      /* Recargar al cruzar el breakpoint móvil/PC */
      var _initBP = window.innerWidth < 768 ? 'm' : 'd';
      window.addEventListener('resize', function () {
        var bp = window.innerWidth < 768 ? 'm' : 'd';
        if (bp !== _initBP) { _initBP = bp; location.reload(); }
      });

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupLazy);
      } else {
        setupLazy();
      }
    })();

/* ════ ecoserv.html ════ */
    (function () {
      function initEcoDeck() {
        if (window.innerWidth >= 768) return; // PC: el grid se queda igual

        var grid = document.getElementById('ecoPillsGrid');
        var numEl = document.getElementById('ecoNum');
        var fillEl = document.getElementById('ecoProgressFill');
        if (!grid) return;

        var cards = Array.from(grid.querySelectorAll('.eco-pill-card'));
        var n = cards.length;
        var current = 0;
        var animating = false;
        var timer = null;

        function updateProgress() {
          if (numEl) numEl.textContent = current + 1;
          if (fillEl) fillEl.style.transform = 'scaleX(' + ((current + 1) / n) + ')';
        }

        function setStack() {
          cards.forEach(function (c) {
            c.classList.remove('val-top', 'val-mid', 'val-bot', 'val-throw');
          });
          cards[current].classList.add('val-top');
          cards[(current + 1) % n].classList.add('val-mid');
          cards[(current + 2) % n].classList.add('val-bot');
          updateProgress();
        }

        function throwNext() {
          if (animating) return;
          animating = true;
          setTimeout(function () { animating = false; }, 450);

          var throwIdx = current;
          current = (current + 1) % n;

          cards[throwIdx].classList.remove('val-top');
          cards[throwIdx].classList.add('val-throw');

          cards.forEach(function (c, i) {
            if (i !== throwIdx) c.classList.remove('val-top', 'val-mid', 'val-bot', 'val-throw');
          });
          cards[current].classList.add('val-top');
          cards[(current + 1) % n].classList.add('val-mid');
          cards[(current + 2) % n].classList.add('val-bot');
          updateProgress();
        }

        function startAuto() {
          clearInterval(timer);
          timer = setInterval(throwNext, 3500);
        }

        setStack();
        startAuto();

        /* Tap en la carta activa para avanzar */
        grid.addEventListener('click', function (e) {
          var card = e.target.closest('.eco-pill-card');
          if (card && card.classList.contains('val-top')) {
            throwNext(); startAuto();
          }
        });

        /* Swipe horizontal */
        var tx = 0;
        grid.addEventListener('touchstart', function (e) {
          tx = e.touches[0].clientX;
        }, { passive: true });
        grid.addEventListener('touchend', function (e) {
          if (Math.abs(tx - e.changedTouches[0].clientX) > 40) {
            throwNext(); startAuto();
          }
        }, { passive: true });
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initEcoDeck);
      } else {
        initEcoDeck();
      }
    })();

/* ════ ecoserv.html ════ */
    /* ════════════════════════════════════════════════════
       EcoServ — Visor de libro digital
       Técnica: StPageFlip a tamaño grande + CSS scale →
       el navegador hace el downscale con suavizado HQ.
       Requiere: assets/ecoserv/libro.pdf
    ════════════════════════════════════════════════════ */
    (function () {
      return; // visor manejado por el script inline en ecoserv.html
      async function initBookViewer() {
        var bookLoader = document.getElementById('book-loader');
        var bookStage = document.getElementById('book-stage');
        var bookScaler = document.getElementById('book-scale-wrapper');
        var bookControls = document.getElementById('book-controls');
        var bookEl = document.getElementById('book');
        var progressEl = document.getElementById('book-progress');
        var loaderFill = document.getElementById('book-loader-fill');
        var pageInfoEl = document.getElementById('book-page-info');

        /* Verificar que las librerías se cargaron */
        if (!window.pdfjsLib || !window.St || !window.St.PageFlip) {
          if (bookLoader) bookLoader.innerHTML =
            '<div class="book-error"><i class="fas fa-exclamation-triangle"></i>' +
            '<p>No se pudo cargar el visor. Intente recargar la página.</p></div>';
          return;
        }

        var pdfjsLib = window.pdfjsLib;
        pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

        try {
          var pdf = await pdfjsLib.getDocument('assets/ecoserv/libro.pdf').promise;
          var numPages = pdf.numPages;

          var vw = window.innerWidth;
          var isMobile = vw < 768;
          var dpr = Math.min(window.devicePixelRatio || 1, 3);

          var PAGE_BASE, bookTotalBase, cssScale, maxDisplay, QUALITY;

          if (isMobile) {
            /* Móvil: canvas al tamaño físico real (CSS px × DPR).
               cssScale = 1/dpr lo reduce al tamaño lógico → sin pixelado
               independientemente de si la pantalla es 1x, 2x o 3x. */
            maxDisplay = Math.max(vw - 16, 260);
            PAGE_BASE = Math.round(maxDisplay * dpr);
            bookTotalBase = PAGE_BASE;           // 1 página (usePortrait)
            cssScale = 1 / dpr;
            QUALITY = 1.5;                // ligero oversample sobre DPR
          } else {
            /* PC: páginas grandes + CSS scale para calidad en 2-page spread */
            PAGE_BASE = 700;
            maxDisplay = Math.min(vw * 0.94, 1280);
            bookTotalBase = PAGE_BASE * 2;
            cssScale = Math.min(maxDisplay / bookTotalBase, 1.0);
            QUALITY = 2.0;
          }

          /* Dimensiones lógicas de cada página */
          var firstPage = await pdf.getPage(1);
          var origVp = firstPage.getViewport({ scale: 1 });
          var logScale = PAGE_BASE / origVp.width;
          var pageHeight = Math.round(origVp.height * logScale);
          var renderScale = logScale * QUALITY;

          /* Renderizar todas las páginas a imágenes de alta resolución */
          var images = [];
          for (var i = 1; i <= numPages; i++) {
            var page = await pdf.getPage(i);
            var viewport = page.getViewport({ scale: renderScale });

            var canvas = document.createElement('canvas');
            canvas.width = Math.round(viewport.width);
            canvas.height = Math.round(viewport.height);
            var ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            await page.render({ canvasContext: ctx, viewport: viewport }).promise;
            images.push(canvas.toDataURL('image/jpeg', 0.96));

            if (progressEl) progressEl.textContent =
              'Cargando página ' + i + ' de ' + numPages + '...';
            if (loaderFill) loaderFill.style.transform =
              'scaleX(' + (i / numPages) + ')';
          }

          /* Página en blanco solo en PC (spread 2 páginas) con número impar */
          if (!isMobile && images.length % 2 !== 0) {
            var bc = document.createElement('canvas');
            bc.width = Math.round(PAGE_BASE * QUALITY);
            bc.height = Math.round(pageHeight * QUALITY);
            var bCtx = bc.getContext('2d');
            bCtx.fillStyle = '#f7f7f5';
            bCtx.fillRect(0, 0, bc.width, bc.height);
            images.push(bc.toDataURL('image/jpeg', 0.90));
          }

          /* Aplicar CSS scale: wrapper grande → se muestra pequeño y nítido */
          var displayW = Math.round(bookTotalBase * cssScale);
          var displayH = Math.round(pageHeight * cssScale);
          if (bookScaler) {
            bookScaler.style.width = bookTotalBase + 'px';
            bookScaler.style.transform = 'scale(' + cssScale.toFixed(5) + ')';
            bookScaler.style.transformOrigin = 'top center';
          }
          bookStage.style.width = displayW + 'px';
          bookStage.style.height = displayH + 'px';
          bookStage.style.overflow = 'hidden';

          /* Mostrar libro, ocultar loader */
          bookLoader.style.display = 'none';
          bookStage.style.display = 'flex';
          bookControls.style.display = 'flex';
          bookControls.style.width = displayW + 'px';

          /* Inicializar StPageFlip */
          var pageFlip = new St.PageFlip(bookEl, {
            width: PAGE_BASE,
            height: pageHeight,
            showCover: false,
            usePortrait: isMobile,
            startPage: 0,
            drawShadow: true,
            flippingTime: 700,
            useMouseEvents: true,
            mobileScrollSupport: false,
            autoSize: false,
          });

          pageFlip.loadFromImages(images);

          /* Actualizar indicador de página */
          function updateInfo() {
            var idx = pageFlip.getCurrentPageIndex();
            if (pageInfoEl)
              pageInfoEl.textContent = 'Pág. ' + (idx + 1) + ' / ' + numPages;
          }
          pageFlip.on('flip', updateInfo);
          pageFlip.on('changeState', updateInfo);
          updateInfo();

          /* Botones de navegación */
          var prevBtn = document.getElementById('book-prev');
          var nextBtn = document.getElementById('book-next');
          if (prevBtn) prevBtn.addEventListener('click', function () { pageFlip.flipPrev(); });
          if (nextBtn) nextBtn.addEventListener('click', function () { pageFlip.flipNext(); });

        } catch (err) {
          console.warn('EcoServ book viewer:', err);
          if (bookLoader) bookLoader.innerHTML =
            '<div class="book-error">' +
            '<i class="fas fa-leaf"></i>' +
            '<p>El libro digital estará disponible pronto.<br>' +
            'Por ahora puede descargarlo con el botón de abajo.</p>' +
            '</div>';
        }
      }

      /* Recargar al cruzar el breakpoint móvil/PC (p.ej. DevTools o rotación) */
      var _initBP = window.innerWidth < 768 ? 'm' : 'd';
      window.addEventListener('resize', function () {
        var bp = window.innerWidth < 768 ? 'm' : 'd';
        if (bp !== _initBP) { _initBP = bp; location.reload(); }
      });

      /* Ejecutar cuando el DOM esté listo */
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initBookViewer);
      } else {
        initBookViewer();
      }
    })();

/* ════ publicaciones.html ════ */
    (function () {
      // ── Formulario de examen compartido (inducción / reinducción) ──
      const FORM_INDUCCION = "https://docs.google.com/forms/d/e/1FAIpQLSe0duUT0hYTDG_27tNm9moAnKKV8cxZ_pBRE6Un72E9UOnq6Q/viewform?usp=sf_link";

      // ── Datos de cada publicación ──
      const PUBS = {
        "codigo-etica": {
          cat: "Buen gobierno",
          title: "Código de ética – Conducta y buen gobierno",
          date: "10 de julio de 2025",
          image: "assets/publicaciones/codigo-etica.jpg",
          desc: "Compartimos nuestro Código de Ética, Conducta y Buen Gobierno: el conjunto de principios y valores que orientan el actuar de cada colaborador, proveedor y contratista de SERVILIN LTDA. Este documento reafirma nuestro compromiso con la transparencia, la integridad y el buen gobierno corporativo en todas nuestras operaciones.",
          // TODO: cuando tengas el PDF, deja el archivo en assets/publicaciones/
          // y reemplaza el valor por su ruta, p. ej. "assets/publicaciones/codigo-de-etica.pdf"
          pdf: "",
          pdfPending: true,
          form: FORM_INDUCCION
        },
        "certificacion-iso": {
          cat: "Certificación",
          title: "SERVILIN LTDA — Certificación ISO",
          date: "5 de diciembre de 2022",
          youtube: "C_TZABg15Sw",
          desc: "Nos enorgullece respaldar nuestros servicios con la Certificación ISO, un reconocimiento a nuestro compromiso con la calidad, la mejora continua y la satisfacción de nuestros clientes. Vea el video institucional sobre este logro."
        },
        "induccion-servilin": {
          cat: "SG-SST",
          title: "Inducción de Seguridad y Salud en el Trabajo — Servilin",
          date: "12 de diciembre de 2022",
          image: "assets/publicaciones/induccion-sst.png",
          desc: "Programa de inducción y reinducción del Sistema de Gestión de Seguridad y Salud en el Trabajo (SG-SST) dirigido a todo el personal de SERVILIN LTDA. Refuerza la cultura del autocuidado, la identificación de peligros y el cumplimiento de las normas de seguridad para prevenir accidentes y enfermedades laborales.",
          pdf: "assets/publicaciones/Induccion-y-reinduccion-servilin-Ltda-22.pdf",
          form: FORM_INDUCCION
        },
        "induccion-proveedores": {
          cat: "SG-SST",
          title: "Inducción de Seguridad y Salud en el Trabajo — Proveedores",
          date: "12 de diciembre de 2022",
          image: "assets/publicaciones/induccion-sst.png",
          desc: "Sensibilizamos a nuestros proveedores y contratistas sobre los componentes del Sistema de Gestión de Seguridad y Salud en el Trabajo (SG-SST), con el objetivo de promover la prevención de accidentes y enfermedades laborales en el desarrollo de sus actividades con SERVILIN LTDA.",
          pdf: "assets/publicaciones/Induccion-y-reinduccion-servilin-Ltda-22.pdf",
          form: FORM_INDUCCION
        },
        "uso-tapabocas": {
          cat: "Bioseguridad",
          title: "Uso obligatorio del tapabocas",
          date: "29 de noviembre de 2022",
          image: "assets/publicaciones/uso-tapabocas.jpg",
          desc: "Recordamos a todo nuestro personal y visitantes la importancia del uso obligatorio del tapabocas como medida de bioseguridad para proteger la salud de todos en nuestras instalaciones y puestos de trabajo."
        },
        "simulacro": {
          cat: "Emergencias",
          title: "Porque en Servilin nos preparamos para atender las emergencias",
          date: "7 de octubre de 2022",
          image: "assets/publicaciones/simulacro.png",
          desc: "Participamos en el Simulacro Distrital de Autoprotección, fortaleciendo nuestros protocolos de respuesta y la capacidad de reacción de nuestro equipo ante cualquier eventualidad. Porque en SERVILIN nos preparamos para atender las emergencias."
        },
        "pausas-activas": {
          cat: "Bienestar",
          title: "Pausas Activas, Seguridad y Salud en el Trabajo",
          date: "23 de septiembre de 2022",
          image: "assets/publicaciones/pausas-activas.png",
          desc: "Las Pausas Activas son una práctica fundamental dentro de nuestro Sistema de Gestión de Seguridad y Salud en el Trabajo. Promovemos espacios de movimiento y descanso que mejoran el bienestar, previenen lesiones osteomusculares y aumentan la productividad de nuestros colaboradores.",
          pdf: "assets/publicaciones/PAUSAS-ACTIVAS-1.pdf",
          form: FORM_INDUCCION
        }
      };

      const modal = document.getElementById("pubModal");
      if (!modal) return;
      const elMedia = document.getElementById("pubModalMedia");
      const elCat = document.getElementById("pubModalCat");
      const elTitle = document.getElementById("pubModalTitle");
      const elMeta = document.getElementById("pubModalMeta");
      const elDesc = document.getElementById("pubModalDesc");
      const elActions = document.getElementById("pubModalActions");
      const btnClose = document.getElementById("pubModalClose");
      let lastFocused = null;

      const LOGO = '<span class="pub-source-logo"><img src="assets/imagenesprincipal/logo-color.png" alt="SERVILIN" /></span>';

      function escapeAttr(s) { return String(s).replace(/"/g, "&quot;"); }

      function buildMedia(p) {
        if (p.youtube) {
          return '<div class="pub-modal-video"><iframe src="https://www.youtube.com/embed/' + p.youtube +
            '" title="' + escapeAttr(p.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>';
        }
        return '<img src="' + p.image + '" alt="' + escapeAttr(p.title) + '" />';
      }

      function buildActions(p) {
        let html = "";
        if (p.pdf) {
          html += '<a class="pub-modal-btn pub-modal-btn-pdf" href="' + p.pdf + '" target="_blank" rel="noopener"><i class="fas fa-eye"></i> Ver PDF</a>';
        } else if (p.pdfPending) {
          html += '<span class="pub-modal-btn is-disabled" title="PDF disponible próximamente"><i class="fas fa-eye"></i> Ver PDF (próximamente)</span>';
        }
        if (p.form) {
          html += '<a class="pub-modal-btn pub-modal-btn-exam" href="' + p.form + '" target="_blank" rel="noopener"><i class="fas fa-clipboard-check"></i> Hacer examen</a>';
        }
        return html;
      }

      function openModal(id) {
        const p = PUBS[id];
        if (!p) return;
        elMedia.innerHTML = buildMedia(p);
        elCat.textContent = p.cat || "";
        elCat.style.display = p.cat ? "" : "none";
        elTitle.textContent = p.title;
        elMeta.innerHTML = LOGO + " SERVILIN LTDA <span class=\"pub-dot\">·</span> " + p.date;
        elDesc.textContent = p.desc || "";
        elActions.innerHTML = buildActions(p);
        elActions.style.display = elActions.innerHTML ? "" : "none";

        lastFocused = document.activeElement;
        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("pub-modal-lock");
        btnClose.focus();
      }

      function closeModal() {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("pub-modal-lock");
        // Detener el video al cerrar
        elMedia.innerHTML = "";
        if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
      }

      // Abrir al hacer clic en cualquier elemento con data-pub
      document.querySelectorAll("[data-pub]").forEach(function (el) {
        el.addEventListener("click", function () { openModal(el.getAttribute("data-pub")); });
        // Soporte de teclado para las cards (role="button")
        if (el.getAttribute("role") === "button") {
          el.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openModal(el.getAttribute("data-pub"));
            }
          });
        }
      });

      btnClose.addEventListener("click", closeModal);
      modal.addEventListener("click", function (e) {
        if (e.target && e.target.getAttribute("data-close") === "true") closeModal();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
      });
    })();

/* ════ capacitacion-operativo.html ════ */
    (function () {
      const input = document.getElementById('lesson-search');
      if (!input) return;
      const noResults = document.getElementById('op-no-results');
      const noQuery = document.getElementById('no-results-query');
      const cards = document.querySelectorAll('.op-card');

      function normalize(str) {
        return str.toLowerCase()
          .replace(/[áàäâ]/g, 'a')
          .replace(/[éèëê]/g, 'e')
          .replace(/[íìïî]/g, 'i')
          .replace(/[óòöô]/g, 'o')
          .replace(/[úùüû]/g, 'u')
          .replace(/[ñ]/g, 'n');
      }

      input.addEventListener('input', function () {
        const q = normalize(this.value.trim());
        let visible = 0;

        cards.forEach(function (card) {
          const num = normalize(card.querySelector('.op-card-num').textContent);
          const title = normalize(card.querySelector('.op-card-title').textContent);
          const match = !q || num.includes(q) || title.includes(q);
          card.style.display = match ? '' : 'none';
          if (match) visible++;
        });

        noQuery.textContent = this.value.trim();
        noResults.style.display = (q && visible === 0) ? 'block' : 'none';
      });
    })();

/* ════ capacitacion-supervisores.html ════ */
    /* Carrusel — auto-avance + navegación manual en móvil (≤ 600px) */
    (function () {
      var sliderDefs = [
        { sliderId: 'slider-poligono', dotsId: 'dots-poligono' },
        { sliderId: 'slider-vial',     dotsId: 'dots-vial'     },
        { sliderId: 'slider-brigada',  dotsId: 'dots-brigada'  },
      ];

      function initCarousels() {
        if (window.innerWidth > 600) return;

        sliderDefs.forEach(function (def) {
          var slider = document.getElementById(def.sliderId);
          var dotsEl = document.getElementById(def.dotsId);
          if (!slider) return;

          var photos = Array.from(slider.querySelectorAll('.capdet-photo'));
          var n = photos.length;
          if (n < 2) return;

          /* Puntos indicadores */
          var dots = [];
          if (dotsEl) {
            photos.forEach(function (_, i) {
              var d = document.createElement('span');
              d.className = 'capdet-dot' + (i === 0 ? ' active' : '');
              dotsEl.appendChild(d);
              dots.push(d);
            });
          }

          var current = 0;
          var autoTimer = null;
          var resumeTimer = null;

          function updateDots() {
            dots.forEach(function (d, i) {
              d.classList.toggle('active', i === current);
            });
          }

          function goTo(idx) {
            current = (idx + n) % n;
            slider.scrollTo({ left: photos[current].offsetLeft, behavior: 'smooth' });
            updateDots();
          }

          function startAuto() {
            clearInterval(autoTimer);
            autoTimer = setInterval(function () { goTo(current + 1); }, 2800);
          }

          function pauseAndResume() {
            clearInterval(autoTimer);
            clearTimeout(resumeTimer);
            resumeTimer = setTimeout(startAuto, 3500);
          }

          startAuto();

          /* ── Swipe táctil: pausa y reanuda ── */
          slider.addEventListener('touchstart', function () {
            clearInterval(autoTimer);
            clearTimeout(resumeTimer);
          }, { passive: true });

          slider.addEventListener('touchend', function () {
            resumeTimer = setTimeout(startAuto, 3500);
          }, { passive: true });

          /* ── Actualizar dot al hacer scroll manual ── */
          slider.addEventListener('scroll', function () {
            var center = slider.scrollLeft + slider.offsetWidth / 2;
            var closest = 0;
            var minDist = Infinity;
            photos.forEach(function (p, i) {
              var dist = Math.abs(p.offsetLeft + p.offsetWidth / 2 - center);
              if (dist < minDist) { minDist = dist; closest = i; }
            });
            if (closest !== current) {
              current = closest;
              updateDots();
            }
          }, { passive: true });
        });
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCarousels);
      } else {
        initCarousels();
      }
    })();

/* ════ Hero counters (index.html) ════ */
(function () {
  var counters = document.querySelectorAll('.hero-counter');
  if (!counters.length) return;

  var done = false;

  function fmt(n, dot) {
    if (dot && n >= 1000) return Math.floor(n / 1000) + '.' + String(n % 1000).padStart(3, '0');
    return String(n);
  }

  function run() {
    if (done) return;
    done = true;
    counters.forEach(function (el) {
      var target = parseInt(el.dataset.target, 10);
      var from   = parseInt(el.dataset.from  || '0', 10);
      var dot    = !!el.dataset.dot;
      var dur    = 1600;
      var t0     = performance.now();
      (function tick(now) {
        var p = Math.min((now - t0) / dur, 1);
        var ease = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(from + ease * (target - from)), dot);
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = fmt(target, dot);
      })(t0);
    });
  }

  var trigger = document.querySelector('.hero-creds');
  if (!trigger) return;

  var obs = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) { run(); obs.disconnect(); }
  }, { threshold: 0.4 });
  obs.observe(trigger);
})();