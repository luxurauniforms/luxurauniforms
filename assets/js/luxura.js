(function () {
  var lang = document.body.getAttribute('data-lang') || 'ar';
  var isStaticHost = /(?:^|\.)luxurauniform\.com$/i.test(window.location.hostname) || /\.github\.io$/i.test(window.location.hostname) || window.location.protocol === 'file:';

  // Remove any legacy public Admin links; private owner console runs locally at /lux-owner-portal/
  var admLinks = document.querySelectorAll('.lux-admin-link, a[href="/admin/"]');
  for (var al = 0; al < admLinks.length; al++) {
    if (admLinks[al].parentNode) admLinks[al].parentNode.removeChild(admLinks[al]);
  }

  // Ensure phone numbers always render left-to-right on Arabic RTL pages
  if (lang === 'ar') {
    var telLinks = document.querySelectorAll('a[href^="tel:"]');
    for (var tl = 0; tl < telLinks.length; tl++) {
      var aEl = telLinks[tl];
      var txtVal = aEl.textContent || '';
      if (/\+\d/.test(txtVal) && !aEl.querySelector('[dir="ltr"]')) {
        if (/^\s*\+[\d\s()-]+\s*$/.test(txtVal)) {
          aEl.setAttribute('dir', 'ltr');
        } else {
          aEl.innerHTML = aEl.innerHTML.replace(/(\+\d[\d\s()-]{6,}\d)/g, '<bdi dir="ltr">$1</bdi>');
        }
      }
    }
    var proseNodes = document.querySelectorAll('.lux-faq-item p, .lux-section p');
    for (var pn = 0; pn < proseNodes.length; pn++) {
      var pEl = proseNodes[pn];
      if (pEl.innerHTML.indexOf('+966') >= 0 && !pEl.querySelector('[dir="ltr"]')) {
        pEl.innerHTML = pEl.innerHTML.replace(/(\+\d[\d\s()-]{6,}\d)/g, '<bdi dir="ltr">$1</bdi>');
      }
    }
    var telInputs = document.querySelectorAll('input[type="tel"]');
    for (var ti = 0; ti < telInputs.length; ti++) {
      telInputs[ti].setAttribute('dir', 'ltr');
    }
  }

  // Mega-menu keyboard & click toggle
  var megaItem = document.querySelector('.lux-mega-item');
  var megaBtn = document.querySelector('.lux-mega-trigger');
  if (megaItem && megaBtn) {
    megaBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      megaItem.classList.remove('force-close');
      var open = megaItem.classList.toggle('open');
      megaBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    megaItem.addEventListener('mouseleave', function () {
      megaItem.classList.remove('force-close');
    });
    document.addEventListener('click', function (e) {
      if (!megaItem.contains(e.target)) {
        megaItem.classList.remove('open');
        megaBtn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        megaItem.classList.remove('open');
        megaItem.classList.add('force-close');
        megaBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Mobile drawer
  var burger = document.getElementById('luxBurger');
  var drawer = document.getElementById('luxMobileDrawer');
  if (burger && drawer) {
    burger.addEventListener('click', function () {
      var hidden = drawer.hasAttribute('hidden');
      if (hidden) drawer.removeAttribute('hidden');
      else drawer.setAttribute('hidden', '');
      burger.setAttribute('aria-expanded', hidden ? 'true' : 'false');
      document.body.classList.toggle('lux-menu-open', hidden);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1160 && !drawer.hasAttribute('hidden')) {
        drawer.setAttribute('hidden', '');
        burger.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('lux-menu-open');
      }
    });
  }

  // Product gallery thumbnails
  var mainImg = document.getElementById('luxMainProdImg');
  var thumbs = document.querySelectorAll('.lux-thumb-btn');
  for (var i = 0; i < thumbs.length; i++) {
    thumbs[i].addEventListener('click', function () {
      if (mainImg) mainImg.src = this.getAttribute('data-src');
    });
  }

  // Catalog filter bar
  var filterBar = document.getElementById('luxCatalogFilters');
  if (filterBar) {
    var btns = filterBar.querySelectorAll('button');
    var items = document.querySelectorAll('.lux-filter-item');
    for (var b = 0; b < btns.length; b++) {
      btns[b].addEventListener('click', function () {
        for (var k = 0; k < btns.length; k++) btns[k].classList.remove('active');
        this.classList.add('active');
        var f = this.getAttribute('data-filter');
        for (var m = 0; m < items.length; m++) {
          items[m].style.display = (f === 'all' || items[m].getAttribute('data-category') === f) ? '' : 'none';
        }
      });
    }
  }

  function triggerContactConversion() {
    if (typeof window.gtag_report_conversion === 'function') {
      try { window.gtag_report_conversion(); } catch (ex) {}
    }
  }

  // Interactive Tailoring & Color Studio
  var studioApp = document.getElementById('luxStudioApp');
  if (studioApp) {
    var czBody = document.getElementById('luxCzBody');
    var czCrest = document.getElementById('luxCzCrest');
    var czBadge = document.getElementById('luxCzBadge');
    var czSpec = document.getElementById('luxCzSpec');
    var czWa = document.getElementById('luxCzWaBtn');
    var st = {
      cat: 'medical-uniforms',
      catName: lang === 'ar' ? 'الزي الطبي والسكراب' : 'Medical Scrubs & Coats',
      colorName: lang === 'ar' ? 'كحلي ليلي' : 'Midnight Navy',
      embName: lang === 'ar' ? 'تطريز الشعار والاسم' : 'Logo + Bilingual Names',
      specText: lang === 'ar' ? 'بولي-قطن طبي مهوّى يتحمل الغسيل المتكرر بمقاسات XS–4XL وتطريز إلكتروني.' : 'Breathable medical poly-cotton twill, XS–4XL & custom sizing, multi-head embroidery.'
    };
    function renderStudioState() {
      if (czBadge) czBadge.textContent = st.catName + ' • ' + st.colorName + ' • ' + st.embName;
      if (czSpec) {
        var sp = czSpec.querySelector('span');
        if (sp) sp.textContent = st.specText;
      }
      var specNote = st.catName + ' (' + st.colorName + ' - ' + st.embName + ')';
      if (czWa) {
        var waBase = document.body.getAttribute('data-wa') || 'https://wa.me/966543848133';
        var msg = lang === 'ar'
          ? ('السلام عليكم لوكسورا، أرغب بالاستفسار عن تفصيل: ' + specNote)
          : ('Hello LUXURA, I would like to enquire about custom tailoring for: ' + specNote);
        czWa.setAttribute('href', waBase + '?text=' + encodeURIComponent(msg));
      }
    }
    var catBtns = studioApp.querySelectorAll('#luxCzCats .lux-cz-pill');
    for (var ci = 0; ci < catBtns.length; ci++) {
      catBtns[ci].addEventListener('click', function () {
        for (var k = 0; k < catBtns.length; k++) catBtns[k].classList.remove('active');
        this.classList.add('active');
        st.cat = this.getAttribute('data-cat') || 'medical-uniforms';
        st.catName = this.textContent.trim();
        st.specText = this.getAttribute(lang === 'ar' ? 'data-spec-ar' : 'data-spec-en') || st.specText;
        renderStudioState();
      });
    }
    var swBtns = studioApp.querySelectorAll('#luxCzColors .lux-cz-swatch');
    for (var si = 0; si < swBtns.length; si++) {
      swBtns[si].addEventListener('click', function () {
        for (var k = 0; k < swBtns.length; k++) swBtns[k].classList.remove('active');
        this.classList.add('active');
        var hex = this.getAttribute('data-hex') || '#13294B';
        var crestHex = this.getAttribute('data-crest') || '#C69A3D';
        if (czBody) czBody.setAttribute('fill', hex);
        if (czCrest) czCrest.setAttribute('fill', crestHex);
        st.colorName = this.getAttribute(lang === 'ar' ? 'data-name-ar' : 'data-name-en') || '';
        renderStudioState();
      });
    }
    var embBtns = studioApp.querySelectorAll('#luxCzEmb .lux-cz-pill');
    for (var ei = 0; ei < embBtns.length; ei++) {
      embBtns[ei].addEventListener('click', function () {
        for (var k = 0; k < embBtns.length; k++) embBtns[k].classList.remove('active');
        this.classList.add('active');
        st.embName = this.getAttribute(lang === 'ar' ? 'data-emb-ar' : 'data-emb-en') || this.textContent.trim();
        renderStudioState();
      });
    }
    renderStudioState();
  }

  // Subtle GPU-light scroll reveals (respecting prefers-reduced-motion)
  var rvNodes = document.querySelectorAll('.lux-rv');
  if (rvNodes.length) {
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || typeof window.IntersectionObserver !== 'function') {
      for (var ri = 0; ri < rvNodes.length; ri++) rvNodes[ri].classList.add('lux-in');
    } else {
      var io = new IntersectionObserver(function (entries) {
        for (var j = 0; j < entries.length; j++) {
          if (entries[j].isIntersecting) {
            entries[j].target.classList.add('lux-in');
            io.unobserve(entries[j].target);
          }
        }
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
      for (var ri = 0; ri < rvNodes.length; ri++) io.observe(rvNodes[ri]);
    }
  }

  // Bilingual AI Assistant Drawer
  var aiToggle = document.getElementById('luxAiToggle');
  var aiClose = document.getElementById('luxAiClose');
  var aiDrawer = document.getElementById('luxAiDrawer');
  var aiForm = document.getElementById('luxAiForm');
  var aiInput = document.getElementById('luxAiInput');
  var aiMsgs = document.getElementById('luxAiMessages');

  if (aiToggle && aiDrawer) {
    aiToggle.addEventListener('click', function () {
      if (aiDrawer.hasAttribute('hidden')) aiDrawer.removeAttribute('hidden');
      else aiDrawer.setAttribute('hidden', '');
    });
    if (aiClose) aiClose.addEventListener('click', function () { aiDrawer.setAttribute('hidden', ''); });
  }

  if (aiForm && aiInput && aiMsgs) {
    aiForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = aiInput.value.trim();
      if (!text) return;
      var uDiv = document.createElement('div');
      uDiv.className = 'lux-ai-msg user';
      uDiv.textContent = text;
      aiMsgs.appendChild(uDiv);
      aiInput.value = '';
      aiMsgs.scrollTop = aiMsgs.scrollHeight;

      function appendAiReply(d) {
        var bDiv = document.createElement('div');
        bDiv.className = 'lux-ai-msg bot';
        bDiv.textContent = d.reply || '';
        if (d.whatsappUrl) {
          var br = document.createElement('div');
          br.style.marginTop = '.45rem';
          var a = document.createElement('a');
          a.href = d.whatsappUrl;
          a.target = '_blank';
          a.rel = 'noopener';
          a.className = 'lux-btn lux-btn-gold lux-btn-sm';
          a.textContent = d.lang === 'ar' ? 'واتساب مباشر' : 'WhatsApp Handoff';
          br.appendChild(a);
          bDiv.appendChild(br);
        }
        aiMsgs.appendChild(bDiv);
        aiMsgs.scrollTop = aiMsgs.scrollHeight;
      }

      function offlineGroundedReply(q) {
        var isArMsg = /[\u0600-\u06FF]/.test(q) || (!/[a-zA-Z]/.test(q) && lang === 'ar');
        var waBase = document.body.getAttribute('data-wa') || 'https://wa.me/966543848133';
        var mobile = document.body.getAttribute('data-mobile') || '+966 54 3848 133';
        var asksPrice = /price|cost|how much|discount|سعر|كم|تكلفة|خصم/i.test(q);
        var replyText;
        var ltrMobile = '\u2066' + mobile + '\u2069';
        if (asksPrice) {
          replyText = isArMsg
            ? 'تحدد الأسعار ومدة التنفيذ في لوكسورا بناءً على نوع الزي، القماش، الكمية، وتفاصيل التطريز. تواصل معنا عبر الواتساب (' + ltrMobile + ') أو الاتصال المباشر للحصول على تسعيرة رسمية.'
            : 'LUXURA pricing depends on garment model, fabric, quantity, and embroidery details. Message us on WhatsApp (' + mobile + ') or call us for an official quotation.';
        } else {
          replyText = isArMsg
            ? 'أهلاً بك في لوكسورا للزي الموحد والتطريز (تبوك، السعودية). نوفر أزياء الشركات والثوب السعودي المؤسسي، المطاعم والكافيهات، الشيف، الفنادق، الزي الطبي، المدارس والجامعات، الملابس الصناعية والأمنية، التطريز الإلكتروني، ومنتجات التخرج. تواصل مباشرة عبر الواتساب: ' + ltrMobile
            : 'Welcome to LUXURA UNIFORMS AND EMBROIDERY (Tabuk, Saudi Arabia). We manufacture corporate wear & Saudi thobes, restaurant/cafe uniforms, chef wear, hotel attire, medical scrubs, school/university uniforms, industrial workwear, computerized embroidery, and graduation stoles/caps. Chat on WhatsApp: ' + mobile;
        }
        return {
          reply: replyText,
          lang: isArMsg ? 'ar' : 'en',
          whatsappUrl: waBase + '?text=' + encodeURIComponent((isArMsg ? 'استفسار لوكسورا: ' : 'LUXURA Enquiry: ') + q)
        };
      }

      if (isStaticHost) {
        appendAiReply(offlineGroundedReply(text));
        return;
      }

      fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, lang: lang })
      })
        .then(function (r) {
          if (!r.ok) return offlineGroundedReply(text);
          return r.json();
        })
        .then(appendAiReply)
        .catch(function () {
          appendAiReply(offlineGroundedReply(text));
        });
    });
  }

  // Pending social media buttons (ready to connect official IDs later)
  var pendingSocials = document.querySelectorAll('[data-social-pending]');
  for (var ps = 0; ps < pendingSocials.length; ps++) {
    pendingSocials[ps].addEventListener('click', function () {
      var name = this.getAttribute('data-social-pending') || '';
      var wrap = this.closest('.lux-social-wrap');
      var note = wrap ? wrap.querySelector('.lux-social-note') : null;
      if (!note) return;
      var mob = document.body.getAttribute('data-mobile') || '+966 54 3848 133';
      note.innerHTML = lang === 'ar'
        ? ('سيتم ربط الحساب الرسمي لـ ' + name + ' قريباً — للتواصل الفوري: واتساب أو الاتصال <bdi dir="ltr">' + mob + '</bdi>.')
        : ('Official ' + name + ' profile link will be connected soon — contact us directly on WhatsApp or call ' + mob + '.');
      note.removeAttribute('hidden');
    });
  }

  // Click tracking (WhatsApp, Call, Email) + Google Ads Contact Conversion
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('a[href*="wa.me/"], a[href^="tel:"], a[href^="mailto:"], [data-track="whatsapp"], [data-track="call"]') : null;
    if (!el) return;
    triggerContactConversion();
    if (isStaticHost) return;
    var kind = el.getAttribute('data-track') || (el.href && el.href.indexOf('wa.me') >= 0 ? 'whatsapp' : (el.href && el.href.indexOf('tel:') === 0 ? 'call' : ''));
    if (!kind) return;
    var ev = kind === 'whatsapp' ? 'whatsapp_click' : 'call_click';
    var payload = JSON.stringify({ event: ev });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/analytics/track', new Blob([payload], { type: 'application/json' }));
    } else {
      fetch('/api/analytics/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(function () {});
    }
  });

  // Consent-gated Marketing & Analytics Tags (GA4 / GTM / Google Ads / Meta Pixel)
  function updateGoogleConsent(state) {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: state,
        ad_user_data: state,
        ad_personalization: state,
        analytics_storage: state
      });
    }
  }

  function initMarketingTags() {
    if (localStorage.getItem('lux_pdpl_consent') !== 'accepted') return;
    var ga4 = document.body.getAttribute('data-ga4') || '';
    var gtm = document.body.getAttribute('data-gtm') || '';
    var gads = document.body.getAttribute('data-gads') || '';
    var pixel = document.body.getAttribute('data-pixel') || '';

    updateGoogleConsent('granted');

    if (gtm && /^GTM-[A-Z0-9]+$/i.test(gtm)) {
      window.dataLayer = window.dataLayer || [];
      var hasGtmScript = !!document.querySelector('script[src*="googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtm) + '"]');
      if (!hasGtmScript) {
        window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
        var gs = document.createElement('script');
        gs.async = true;
        gs.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(gtm);
        document.head.appendChild(gs);
      }
    }
    var gtagId = (ga4 && /^G-[A-Z0-9]+$/i.test(ga4)) ? ga4 : ((gads && /^AW-[0-9]+$/i.test(gads)) ? gads : '');
    if (gtagId) {
      window.dataLayer = window.dataLayer || [];
      if (typeof window.gtag !== 'function') {
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
      }
      var hasGtagScript = !!document.querySelector('script[src*="googletagmanager.com/gtag/js?id="]');
      if (!hasGtagScript) {
        if (ga4) window.gtag('config', ga4);
        if (gads) window.gtag('config', gads);
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gtagId);
        document.head.appendChild(s);
      } else if (ga4 && ga4 !== gads) {
        window.gtag('config', ga4);
      }
    }
    if (pixel && /^[0-9]{6,20}$/.test(pixel)) {
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', pixel);
      window.fbq('track', 'PageView');
    }
  }

  // Interactive 5x5 All-Uniform Roles Explorer (5+ Styles x 5+ Colors across every sector)
  var rolesGrid = document.getElementById('luxAllRolesGrid');
  if (rolesGrid) {
    function syncRoleCard(card) {
      var roleName = card.getAttribute(lang === 'ar' ? 'data-role-ar' : 'data-role-en') || '';
      var activeStyle = card.querySelector('.lux-style-pill.active');
      var activeColor = card.querySelector('.lux-role-swatch.active');
      var styleTxt = activeStyle ? activeStyle.textContent.trim() : '';
      var colorTxt = activeColor ? (activeColor.getAttribute(lang === 'ar' ? 'data-color-ar' : 'data-color-en') || '') : '';
      var picked = card.querySelector('.lux-role-picked');
      if (picked) {
        picked.textContent = styleTxt + (colorTxt ? (' • ' + colorTxt) : '');
      }
      var waBtn = card.querySelector('.lux-role-wa');
      if (waBtn) {
        var waBase = document.body.getAttribute('data-wa') || 'https://wa.me/966543848133';
        var brief = lang === 'ar'
          ? ('السلام عليكم لوكسورا، أرغب بطلب/تفصيل زي (' + roleName + ') — الموديل: ' + styleTxt + (colorTxt ? (' — اللون: ' + colorTxt) : '') + ' (جاهز أو تفصيل حسب الطلب).')
          : ('Hello LUXURA, I would like Ready-Made or Custom uniforms for [' + roleName + '] — Style: ' + styleTxt + (colorTxt ? (' — Color: ' + colorTxt) : '') + '.');
        waBtn.setAttribute('href', waBase + '?text=' + encodeURIComponent(brief));
      }
    }
    var stylePills = rolesGrid.querySelectorAll('.lux-style-pill');
    for (var sp = 0; sp < stylePills.length; sp++) {
      stylePills[sp].addEventListener('click', function () {
        var card = this.closest('.lux-role-card');
        if (!card) return;
        var siblings = card.querySelectorAll('.lux-style-pill');
        for (var k = 0; k < siblings.length; k++) siblings[k].classList.remove('active');
        this.classList.add('active');
        syncRoleCard(card);
      });
    }
    var roleSwatches = rolesGrid.querySelectorAll('.lux-role-swatch');
    for (var rs = 0; rs < roleSwatches.length; rs++) {
      roleSwatches[rs].addEventListener('click', function () {
        var card = this.closest('.lux-role-card');
        if (!card) return;
        var siblings = card.querySelectorAll('.lux-role-swatch');
        for (var k = 0; k < siblings.length; k++) siblings[k].classList.remove('active');
        this.classList.add('active');
        syncRoleCard(card);
      });
    }
    var allRoleCards = rolesGrid.querySelectorAll('.lux-role-card');
    for (var rc = 0; rc < allRoleCards.length; rc++) {
      syncRoleCard(allRoleCards[rc]);
    }
  }

  // Interactive 3D Bespoke Showcase Stage + Pointer Depth Tilt
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var showcase3d = document.getElementById('lux3dShowcase');
  if (showcase3d) {
    var img3d = document.getElementById('lux3dImg');
    var title3d = document.getElementById('lux3dTitle');
    var desc3d = document.getElementById('lux3dDesc');
    var card3d = document.getElementById('lux3dCard');
    var btns3d = showcase3d.querySelectorAll('.lux-3d-btn');
    for (var d3 = 0; d3 < btns3d.length; d3++) {
      btns3d[d3].addEventListener('click', function () {
        for (var k = 0; k < btns3d.length; k++) btns3d[k].classList.remove('active');
        this.classList.add('active');
        var im = this.getAttribute('data-img');
        var ttl = this.getAttribute(lang === 'ar' ? 'data-title-ar' : 'data-title-en') || '';
        var dsc = this.getAttribute(lang === 'ar' ? 'data-desc-ar' : 'data-desc-en') || '';
        if (img3d && im) {
          img3d.src = im;
          img3d.alt = ttl;
        }
        if (title3d) title3d.textContent = ttl;
        if (desc3d) desc3d.textContent = dsc;
      });
    }
    if (card3d && !prefersReduced) {
      card3d.addEventListener('mousemove', function (ev) {
        var r = card3d.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5;
        var y = (ev.clientY - r.top) / r.height - 0.5;
        card3d.style.transform = 'perspective(1100px) rotateX(' + (-y * 10).toFixed(2) + 'deg) rotateY(' + (x * 12).toFixed(2) + 'deg) translateZ(8px)';
      });
      card3d.addEventListener('mouseleave', function () {
        card3d.style.transform = '';
      });
    }
  }

  // 30-Image Continuous Moving 3D Slideshow + Play/Pause & Lightbox
  var mqTrack = document.getElementById('luxMarqueeTrack');
  var mqToggle = document.getElementById('luxMarqueeToggle');
  if (mqTrack && mqToggle) {
    mqToggle.addEventListener('click', function () {
      var paused = mqTrack.classList.toggle('is-paused');
      this.setAttribute('aria-pressed', paused ? 'true' : 'false');
      this.textContent = paused
        ? (lang === 'ar' ? '▶ تشغيل العرض المستمر' : '▶ Resume Continuous Slideshow')
        : (lang === 'ar' ? '⏸ إيقاف مؤقت' : '⏸ Pause Slideshow');
    });
  }

  var lightbox = document.getElementById('luxLightbox');
  var lbImg = document.getElementById('luxLbImg');
  var lbCap = document.getElementById('luxLbCap');
  var lbClose = document.getElementById('luxLbClose');
  if (lightbox && lbImg) {
    var slideCards = document.querySelectorAll('.lux-marquee-card');
    for (var sc = 0; sc < slideCards.length; sc++) {
      slideCards[sc].addEventListener('click', function () {
        var im = this.querySelector('img');
        var capEl = this.querySelector('figcaption span');
        if (!im) return;
        lbImg.src = im.src;
        lbImg.alt = im.alt || '';
        if (lbCap) lbCap.textContent = capEl ? capEl.textContent : (im.alt || '');
        lightbox.removeAttribute('hidden');
      });
    }
    if (lbClose) lbClose.addEventListener('click', function () { lightbox.setAttribute('hidden', ''); });
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) lightbox.setAttribute('hidden', ''); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lightbox.hasAttribute('hidden')) lightbox.setAttribute('hidden', ''); });
  }

  // PDPL Privacy Consent Banner
  var consentBar = document.getElementById('luxConsentBar');
  if (consentBar && !localStorage.getItem('lux_pdpl_consent')) {
    consentBar.removeAttribute('hidden');
    var acceptBtn = document.getElementById('luxConsentAccept');
    var declineBtn = document.getElementById('luxConsentDecline');
    if (acceptBtn) {
      acceptBtn.addEventListener('click', function () {
        localStorage.setItem('lux_pdpl_consent', 'accepted');
        consentBar.setAttribute('hidden', '');
        initMarketingTags();
        if (window.dataLayer) window.dataLayer.push({ event: 'lux_consent_accepted' });
      });
    }
    if (declineBtn) {
      declineBtn.addEventListener('click', function () {
        localStorage.setItem('lux_pdpl_consent', 'essential');
        consentBar.setAttribute('hidden', '');
        updateGoogleConsent('denied');
      });
    }
  } else {
    initMarketingTags();
  }
})();
