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

  // Hero Quick Quote Starter
  var qCatSel = document.getElementById('luxQuickCat');
  var qQtyInp = document.getElementById('luxQuickQty');
  var qCityInp = document.getElementById('luxQuickCity');
  var qGoBtn = document.getElementById('luxQuickGo');
  var qWaBtn = document.getElementById('luxQuickWa');
  if (qCatSel && qGoBtn && qWaBtn) {
    function syncQuickQuote() {
      var cat = qCatSel.value || 'medical-uniforms';
      var catLabel = qCatSel.options[qCatSel.selectedIndex] ? qCatSel.options[qCatSel.selectedIndex].text : cat;
      var qty = (qQtyInp && qQtyInp.value.trim()) ? qQtyInp.value.trim() : '';
      var city = (qCityInp && qCityInp.value.trim()) ? qCityInp.value.trim() : (lang === 'ar' ? 'تبوك' : 'Tabuk');
      var basePath = (lang === 'ar' ? '/ar' : '/en') + '/request-quote/?category=' + encodeURIComponent(cat);
      if (qty) basePath += '&qty=' + encodeURIComponent(qty);
      if (city) basePath += '&city=' + encodeURIComponent(city);
      qGoBtn.setAttribute('href', basePath);
      var waBase = document.body.getAttribute('data-wa') || 'https://wa.me/966543848133';
      var msg = lang === 'ar'
        ? ('السلام عليكم لوكسورا، أرغب بعرض سعر لقسم: ' + catLabel + (qty ? ' | الكمية: ' + qty : '') + ' | المدينة: ' + city)
        : ('Hello LUXURA, I would like a SAR quote for: ' + catLabel + (qty ? ' | Qty: ' + qty : '') + ' | City: ' + city);
      qWaBtn.setAttribute('href', waBase + '?text=' + encodeURIComponent(msg));
    }
    qCatSel.addEventListener('change', syncQuickQuote);
    if (qQtyInp) qQtyInp.addEventListener('input', syncQuickQuote);
    if (qCityInp) qCityInp.addEventListener('input', syncQuickQuote);
    syncQuickQuote();
  }

  // Interactive Tailoring & Color Studio
  var studioApp = document.getElementById('luxStudioApp');
  if (studioApp) {
    var czBody = document.getElementById('luxCzBody');
    var czCrest = document.getElementById('luxCzCrest');
    var czBadge = document.getElementById('luxCzBadge');
    var czSpec = document.getElementById('luxCzSpec');
    var czQuote = document.getElementById('luxCzQuoteBtn');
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
      if (czQuote) {
        czQuote.setAttribute('href', (lang === 'ar' ? '/ar' : '/en') + '/request-quote/?category=' + encodeURIComponent(st.cat) + '&product=' + encodeURIComponent(specNote));
      }
      if (czWa) {
        var waBase = document.body.getAttribute('data-wa') || 'https://wa.me/966543848133';
        var msg = lang === 'ar'
          ? ('السلام عليكم لوكسورا، أرغب بتفصيل وعرض سعر لـ: ' + specNote)
          : ('Hello LUXURA, I would like a custom quote for: ' + specNote);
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

  // Prefill quote form from query params
  var quoteForm = document.getElementById('luxQuoteForm');
  if (quoteForm) {
    var params = new URLSearchParams(window.location.search);
    var qCat = params.get('category');
    var qProd = params.get('product');
    var qQty = params.get('qty');
    var qCity = params.get('city');
    if (qCat && document.getElementById('luxQuoteCat')) document.getElementById('luxQuoteCat').value = qCat;
    if (qProd && document.getElementById('luxQuoteProd')) document.getElementById('luxQuoteProd').value = qProd;
    if (qQty && quoteForm.querySelector('[name="quantity"]')) quoteForm.querySelector('[name="quantity"]').value = qQty;
    if (qCity && quoteForm.querySelector('[name="city"]')) quoteForm.querySelector('[name="city"]').value = qCity;

    quoteForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = document.getElementById('luxQuoteSubmit');
      var resBox = document.getElementById('luxQuoteResult');
      submitBtn.disabled = true;

      var fd = new FormData(quoteForm);
      var payload = {
        lang: lang,
        website_hp: fd.get('website_hp') || '',
        customerName: fd.get('customerName') || '',
        companyName: fd.get('companyName') || '',
        mobile: fd.get('mobile') || '',
        email: fd.get('email') || '',
        city: fd.get('city') || '',
        category: fd.get('category') || '',
        productType: fd.get('productType') || '',
        quantity: fd.get('quantity') || '',
        fabricPreference: fd.get('fabricPreference') || '',
        embroideryRequirements: fd.get('embroideryRequirements') || '',
        notes: fd.get('notes') || '',
        consent: !!fd.get('consent')
      };

      var fileInput = document.getElementById('luxQuoteLogo');
      var file = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;

      function buildWhatsAppFallbackUrl() {
        var waBase = document.body.getAttribute('data-wa') || 'https://wa.me/966543848133';
        var txt = lang === 'ar'
          ? ('السلام عليكم لوكسورا، طلب عرض سعر:\nالاسم: ' + payload.customerName + '\nالجهة: ' + (payload.companyName || '-') + '\nالجوال: ' + payload.mobile + '\nالمدينة: ' + payload.city + '\nالقسم: ' + payload.category + '\nالمنتج: ' + (payload.productType || '-') + '\nالكمية: ' + payload.quantity + '\nالتطريز: ' + payload.embroideryRequirements + '\nملاحظات: ' + (payload.notes || '-'))
          : ('Hello LUXURA, Quote Request:\nName: ' + payload.customerName + '\nCompany: ' + (payload.companyName || '-') + '\nMobile: ' + payload.mobile + '\nCity: ' + payload.city + '\nCategory: ' + payload.category + '\nProduct: ' + (payload.productType || '-') + '\nQuantity: ' + payload.quantity + '\nEmbroidery: ' + payload.embroideryRequirements + '\nNotes: ' + (payload.notes || '-'));
        return waBase + '?text=' + encodeURIComponent(txt);
      }

      function showStaticSuccess(hasFile) {
        submitBtn.disabled = false;
        triggerContactConversion();
        resBox.removeAttribute('hidden');
        resBox.className = 'lux-form-result';
        var waLink = buildWhatsAppFallbackUrl();
        var dispMobile = document.body.getAttribute('data-mobile') || '+966 54 3848 133';
        var msg = lang === 'ar'
          ? 'تم تجهيز طلب عرض السعر بنجاح! اضغط على الزر أدناه لإرسال التفاصيل مباشرة إلى فريق لوكسورا عبر واتساب (<bdi dir="ltr">' + dispMobile + '</bdi>):'
          : 'Your quotation details are ready! Click below to send them directly to the LUXURA team via WhatsApp (' + dispMobile + '):';
        if (hasFile) {
          msg += lang === 'ar'
            ? ' (ملاحظة: يرجى إرفاق ملف الشعار مباشرة داخل محادثة الواتساب.)'
            : ' (Note: Please attach your logo file directly inside the WhatsApp chat.)';
        }
        resBox.innerHTML = '<strong>' + msg + '</strong><br><a class="lux-btn lux-btn-navy lux-btn-sm" style="margin-top:.6rem;" target="_blank" rel="noopener" href="' + waLink + '">' +
          (lang === 'ar' ? 'إرسال الطلب عبر واتساب الآن' : 'Send Quote on WhatsApp Now') + '</a>';
      }

      function sendPayload(hasFile) {
        if (isStaticHost) { showStaticSuccess(hasFile); return; }
        fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
          .then(function (r) {
            if (r.status === 404 || r.status === 405) { showStaticSuccess(hasFile); return null; }
            return r.text().then(function (txt) {
              var j = null;
              try { j = txt ? JSON.parse(txt) : null; } catch (ex) { j = null; }
              if (!j && !r.ok) { showStaticSuccess(hasFile); return null; }
              return { ok: r.ok, data: j || {} };
            });
          })
          .then(function (resp) {
            if (!resp) return;
            submitBtn.disabled = false;
            resBox.removeAttribute('hidden');
            if (resp.ok && resp.data.ok) {
              triggerContactConversion();
              resBox.className = 'lux-form-result';
              var msg = lang === 'ar'
                ? 'تم استلام طلبك بنجاح! رقم المرجع: ' + resp.data.enquiryId + '. '
                : 'Your quotation request has been received! Reference: ' + resp.data.enquiryId + '. ';
              resBox.innerHTML = '<strong>' + msg + '</strong><br><a class="lux-btn lux-btn-navy lux-btn-sm" style="margin-top:.6rem;" target="_blank" rel="noopener" href="' + resp.data.whatsappFollowUpUrl + '">' +
                (lang === 'ar' ? 'متابعة فورية عبر واتساب' : 'Continue on WhatsApp') + '</a>';
              quoteForm.reset();
            } else {
              resBox.className = 'lux-form-result error';
              resBox.textContent = (resp.data && resp.data.error) ? resp.data.error : 'Submission failed.';
            }
          })
          .catch(function () {
            showStaticSuccess(hasFile);
          });
      }

      if (file) {
        if (file.size > 8 * 1024 * 1024) {
          submitBtn.disabled = false;
          resBox.removeAttribute('hidden');
          resBox.className = 'lux-form-result error';
          resBox.textContent = lang === 'ar' ? 'حجم ملف الشعار يتجاوز 8 ميجابايت.' : 'Logo file exceeds the 8MB limit.';
          return;
        }
        var extOk = /\.(png|jpe?g|webp|svg|pdf)$/i.test(file.name);
        if (!extOk) {
          submitBtn.disabled = false;
          resBox.removeAttribute('hidden');
          resBox.className = 'lux-form-result error';
          resBox.textContent = lang === 'ar' ? 'صيغة الملف غير مدعومة (المسموح: PNG, JPG, WEBP, SVG, PDF).' : 'Unsupported file type (allowed: PNG, JPG, WEBP, SVG, PDF).';
          return;
        }
        var reader = new FileReader();
        reader.onload = function () {
          payload.logoBase64 = reader.result;
          payload.logoFileName = file.name;
          sendPayload(true);
        };
        reader.onerror = function () {
          submitBtn.disabled = false;
          resBox.removeAttribute('hidden');
          resBox.className = 'lux-form-result error';
          resBox.textContent = lang === 'ar' ? 'تعذر قراءة ملف الشعار.' : 'Could not read logo file.';
        };
        reader.readAsDataURL(file);
      } else {
        sendPayload(false);
      }
    });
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
            ? 'تحدد الأسعار ومدة التنفيذ في لوكسورا بناءً على نوع الزي، القماش، الكمية، وتفاصيل التطريز. تواصل معنا عبر الواتساب (' + ltrMobile + ') أو نموذج عرض السعر للحصول على تسعيرة رسمية.'
            : 'LUXURA quotations depend on garment model, fabric, quantity, and embroidery details. Message us on WhatsApp (' + mobile + ') or submit the Request a Quote form for an official quotation.';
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
      fetch('/api/analytics/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true });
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

  // PDPL Privacy Consent Banner
  var consentBar = document.getElementById('luxConsentBar');
  if (consentBar && !localStorage.getItem('lux_pdpl_consent')) {
    consentBar.removeAttribute('hidden');
    document.getElementById('luxConsentAccept').addEventListener('click', function () {
      localStorage.setItem('lux_pdpl_consent', 'accepted');
      consentBar.setAttribute('hidden', '');
      initMarketingTags();
      if (window.dataLayer) window.dataLayer.push({ event: 'lux_consent_accepted' });
    });
    document.getElementById('luxConsentDecline').addEventListener('click', function () {
      localStorage.setItem('lux_pdpl_consent', 'essential');
      consentBar.setAttribute('hidden', '');
      updateGoogleConsent('denied');
    });
  } else {
    initMarketingTags();
  }
})();
