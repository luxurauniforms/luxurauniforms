(function () {
  var state = { user: null, csrf: '', tab: 'overview', adminLang: 'en' };

  var TAB_LABELS = {
    overview: ['Executive Overview', 'الملخص التنفيذي'],
    enquiries: ['Customer Enquiries', 'طلبات واستفسارات العملاء'],
    products: ['Products Catalog', 'كتالوج المنتجات'],
    categories: ['Categories & Subcategories', 'الأقسام والتخصصات'],
    homepage: ['Homepage & Content', 'إدارة الرئيسية والمحتوى'],
    portfolio: ['Images, Logo & Portfolio', 'الشعار والصور ومعرض الأعمال'],
    testimonials: ['Testimonials & Reviews', 'آراء وتقييمات العملاء'],
    blog: ['Blog & Approval Queue', 'المدونة وقائمة الموافقة'],
    social: ['Social Media Management', 'إدارة التواصل الاجتماعي'],
    quotes: ['Daily Quote Generator', 'مولد الاقتباسات اليومية'],
    seo: ['SEO, GEO, AEO & GBP', 'تحسين البحث وخرائط جوجل'],
    locations: ['Saudi City Coverage', 'تغطية مدن المملكة'],
    research: ['Tabuk & Competitor Intel', 'أبحاث سوق تبوك والمنافسين'],
    agents: ['AI Agents & Virtual Team', 'وكلاء الذكاء الاصطناعي والفريق'],
    analytics: ['Analytics & Marketing Tags', 'التحليلات وأكواد التتبع'],
    settings: ['Company & Contact Settings', 'إعدادات الشركة والتواصل'],
    security: ['Security, Users & Backups', 'الأمان والمستخدمون والنسخ الاحتياطي']
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function toast(msg, warn) {
    var b = document.getElementById('admBanner');
    b.className = warn ? 'adm-banner warn' : 'adm-banner';
    b.textContent = msg;
    b.removeAttribute('hidden');
    setTimeout(function () { b.setAttribute('hidden', ''); }, 5500);
  }

  function showTabError(v, err) {
    v.innerHTML = '<div class="adm-card"><p class="adm-err">' + esc(err && err.message ? err.message : 'Request failed.') + '</p></div>';
  }

  function api(url, method, body) {
    var opts = { method: method || 'GET', headers: {} };
    if (state.csrf) opts.headers['X-CSRF-Token'] = state.csrf;
    if (body !== undefined) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    return fetch(url, opts).then(function (r) {
      return r.text().then(function (txt) {
        var j = null;
        try { j = txt ? JSON.parse(txt) : {}; } catch (e) { j = null; }
        if (!j && (r.status === 404 || r.status === 405)) {
          throw new Error('Static host detected (no backend API here). Run C:\\web\\Launch-Luxura-Website.bat and open http://localhost:8080/admin/ (or host on Windows Server VPS).');
        }
        if (!r.ok) throw new Error((j && j.error) ? j.error : ('HTTP ' + r.status));
        return j || {};
      });
    });
  }

  var isStaticHost = /(?:^|\.)luxurauniform\.com$/i.test(window.location.hostname) || /\.github\.io$/i.test(window.location.hostname);

  function checkSession() {
    if (isStaticHost) {
      var errEl = document.getElementById('loginErr');
      errEl.textContent = 'Notice: You are viewing /admin/ on static GitHub Pages. To log in and edit products/database, run C:\\web\\Launch-Luxura-Website.bat and open http://localhost:8080/admin/ on your PC (or deploy to a Windows VPS).';
      errEl.removeAttribute('hidden');
      return;
    }
    fetch('/api/auth/me').then(function (r) {
      if (r.status === 404 || r.status === 405) {
        var errEl = document.getElementById('loginErr');
        errEl.textContent = 'Notice: You are viewing /admin/ on static GitHub Pages. To log in and edit products/database, open C:\\web\\Launch-Luxura-Website.bat -> http://localhost:8080/admin/ on your PC (or deploy to a Windows VPS).';
        errEl.removeAttribute('hidden');
        return null;
      }
      return r.ok ? r.json() : null;
    }).then(function (d) {
      if (d && d.authenticated) {
        state.user = d;
        state.csrf = d.csrfToken;
        enterDashboard();
      }
    }).catch(function () {});
  }

  document.getElementById('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var errEl = document.getElementById('loginErr');
    errEl.setAttribute('hidden', '');
    api('/api/auth/login', 'POST', {
      username: document.getElementById('loginUser').value.trim(),
      password: document.getElementById('loginPass').value
    }).then(function (d) {
      state.user = d;
      state.csrf = d.csrfToken;
      enterDashboard();
      if (d.mustChangePassword) toast('Security reminder: Please change the default password in Security, Users & Backups.', true);
    }).catch(function (err) {
      errEl.textContent = err.message;
      errEl.removeAttribute('hidden');
    });
  });

  document.getElementById('admLogout').addEventListener('click', function () {
    api('/api/auth/logout', 'POST', {}).finally(function () {
      location.reload();
    });
  });

  function applyAdminLangLabels() {
    var idx = state.adminLang === 'ar' ? 1 : 0;
    document.documentElement.dir = state.adminLang === 'ar' ? 'rtl' : 'ltr';
    var btns = document.querySelectorAll('#admNav button');
    for (var i = 0; i < btns.length; i++) {
      var k = btns[i].getAttribute('data-tab');
      if (TAB_LABELS[k]) btns[i].textContent = TAB_LABELS[k][idx];
    }
    if (TAB_LABELS[state.tab]) document.getElementById('admTitle').textContent = TAB_LABELS[state.tab][idx];
  }

  document.getElementById('admLangToggle').addEventListener('click', function () {
    state.adminLang = state.adminLang === 'en' ? 'ar' : 'en';
    applyAdminLangLabels();
    renderTab(state.tab);
  });

  function enterDashboard() {
    var gate = document.getElementById('authGate');
    var shell = document.getElementById('adminShell');
    gate.setAttribute('hidden', '');
    gate.style.display = 'none';
    shell.removeAttribute('hidden');
    shell.style.display = 'grid';
    document.getElementById('admUserBadge').textContent = state.user.username + ' (' + state.user.role + ')';
    applyAdminLangLabels();
    renderTab('overview');
  }

  var navBtns = document.querySelectorAll('#admNav button');
  for (var i = 0; i < navBtns.length; i++) {
    navBtns[i].addEventListener('click', function () {
      for (var j = 0; j < navBtns.length; j++) navBtns[j].classList.remove('active');
      this.classList.add('active');
      state.tab = this.getAttribute('data-tab');
      applyAdminLangLabels();
      renderTab(state.tab);
    });
  }

  function renderTab(tab) {
    var v = document.getElementById('admView');
    v.innerHTML = '<div class="adm-card">Loading...</div>';
    if (tab === 'overview') return renderOverview(v);
    if (tab === 'enquiries') return renderEnquiries(v);
    if (tab === 'products') return renderProducts(v);
    if (tab === 'categories') return renderCategories(v);
    if (tab === 'homepage') return renderHomepage(v);
    if (tab === 'portfolio') return renderPortfolio(v);
    if (tab === 'testimonials') return renderTestimonials(v);
    if (tab === 'blog') return renderBlog(v);
    if (tab === 'social') return renderSocial(v);
    if (tab === 'quotes') return renderDailyQuotes(v);
    if (tab === 'seo') return renderSeo(v);
    if (tab === 'locations') return renderLocations(v);
    if (tab === 'research') return renderResearch(v);
    if (tab === 'agents') return renderAgents(v);
    if (tab === 'analytics') return renderAnalytics(v);
    if (tab === 'settings') return renderSettings(v);
    if (tab === 'security') return renderSecurity(v);
  }

  function renderOverview(v) {
    api('/api/admin/overview').then(function (d) {
      var tot = (d.analytics && d.analytics.totals) ? d.analytics.totals : {};
      var auditRows = (d.recentAudit || []).slice(0, 8).map(function (a) {
        return '<tr><td>' + esc(a.timestampUtc) + '</td><td>' + esc(a.actor) + '</td><td>' + esc(a.action) + '</td><td>' + esc(a.target) + '</td></tr>';
      }).join('');
      v.innerHTML =
        '<div class="adm-kpis">' +
          '<div class="adm-kpi"><span>Total Enquiries</span><strong>' + d.enquiriesCount + '</strong></div>' +
          '<div class="adm-kpi"><span>New Open Leads</span><strong>' + d.newEnquiriesCount + '</strong></div>' +
          '<div class="adm-kpi"><span>Products</span><strong>' + d.productsCount + '</strong></div>' +
          '<div class="adm-kpi"><span>Categories</span><strong>' + d.categoriesCount + '</strong></div>' +
          '<div class="adm-kpi"><span>Published / Pending Blogs</span><strong>' + d.publishedBlogsCount + ' / ' + d.pendingBlogsCount + '</strong></div>' +
          '<div class="adm-kpi"><span>AI Proposals Pending</span><strong>' + d.pendingAiProposals + '</strong></div>' +
          '<div class="adm-kpi"><span>Recorded AR / EN Views</span><strong>' + (tot.arViews || 0) + ' / ' + (tot.enViews || 0) + '</strong></div>' +
          '<div class="adm-kpi"><span>Backups Stored</span><strong>' + d.backupsCount + '</strong></div>' +
        '</div>' +
        '<div class="adm-grid-2">' +
          '<div class="adm-card"><h3>Website Health & Alerts</h3>' +
            '<p>Genuine Business Logo: <span class="adm-tag ' + (d.isGenuineLogoUploaded ? 'ok' : 'pending') + '">' + (d.isGenuineLogoUploaded ? 'Uploaded' : 'Temporary Editable Vector Active') + '</span></p>' +
            '<p>Pending Blog Approval Queue: <strong>' + d.pendingBlogsCount + '</strong> articles waiting for owner approval.</p>' +
            '<p>Pending AI Agent Proposals: <strong>' + d.pendingAiProposals + '</strong> recommendations waiting for review.</p>' +
            '<p class="adm-muted">All metrics reflect real recorded server events only—no simulated statistics.</p>' +
          '</div>' +
          '<div class="adm-card"><h3>Recent Management Activity</h3><div class="adm-table-wrap"><table><thead><tr><th>Time UTC</th><th>Actor</th><th>Action</th><th>Target</th></tr></thead><tbody>' + (auditRows || '<tr><td colspan="4">No logs yet.</td></tr>') + '</tbody></table></div></div>' +
        '</div>';
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderEnquiries(v) {
    Promise.all([api('/api/admin/enquiries'), api('/api/admin/settings')]).then(function (res) {
      var list = res[0], settings = res[1];
      var waNum = settings.whatsappNumber || '966535377030';
      var rows = list.map(function (e, idx) {
        var msg = (e.lang === 'ar' ? 'السلام عليكم ' : 'Hello ') + e.customerName + (e.lang === 'ar' ? '، بخصوص طلب عرض السعر رقم ' : ', regarding quote ') + e.id;
        return '<tr><td><strong>' + esc(e.id) + '</strong><br><small>' + esc(e.createdUtc) + '</small></td>' +
          '<td>' + esc(e.customerName) + '<br><small>' + esc(e.companyName) + '</small></td>' +
          '<td>' + esc(e.mobile) + '<br><small>' + esc(e.email) + '</small></td>' +
          '<td>' + esc(e.city) + ' / ' + esc(e.category) + '<br><small>Qty: ' + esc(e.quantity) + ' | ' + esc(e.embroideryRequirements) + '</small>' +
          (e.fabricPreference ? '<br><small>Fabric: ' + esc(e.fabricPreference) + '</small>' : '') +
          (e.notes ? '<br><small>Notes: ' + esc(e.notes) + '</small>' : '') +
          (e.logoUrl ? '<br><a href="' + esc(e.logoUrl) + '" target="_blank">View Logo File</a>' : '') + '</td>' +
          '<td><select data-idx="' + idx + '" class="enq-status">' +
            ['New', 'In Review', 'Quoted', 'Follow-up', 'Won', 'Closed'].map(function (st) {
              return '<option ' + (e.status === st ? 'selected' : '') + '>' + st + '</option>';
            }).join('') + '</select></td>' +
          '<td class="adm-actions"><a class="adm-btn adm-btn-gold adm-btn-sm" target="_blank" href="https://wa.me/' + esc(waNum) + '?text=' + encodeURIComponent(msg) + '">WhatsApp</a></td></tr>';
      }).join('');
      v.innerHTML = '<div class="adm-card"><div class="adm-actions" style="justify-content:space-between;margin-bottom:1rem;"><h3>Customer Quotations & Enquiries (' + list.length + ')</h3><a class="adm-btn adm-btn-navy adm-btn-sm" href="/api/admin/enquiries/export">Export CSV (Excel Arabic Ready)</a></div>' +
        '<div class="adm-table-wrap"><table><thead><tr><th>Ref</th><th>Customer</th><th>Contact</th><th>Requirements</th><th>Status</th><th>Follow-Up</th></tr></thead><tbody>' +
        (rows || '<tr><td colspan="6">No customer enquiries submitted yet.</td></tr>') + '</tbody></table></div></div>';

      var sels = v.querySelectorAll('.enq-status');
      for (var i = 0; i < sels.length; i++) {
        sels[i].addEventListener('change', function () {
          var idx = parseInt(this.getAttribute('data-idx'), 10);
          list[idx].status = this.value;
          api('/api/admin/enquiries', 'PUT', list).then(function () { toast('Enquiry status updated.'); }).catch(function (err) { toast(err.message, true); });
        });
      }
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderProducts(v) {
    Promise.all([api('/api/admin/products'), api('/api/admin/categories')]).then(function (res) {
      var list = res[0], cats = res[1], editIdx = -1;
      var catOpts = cats.map(function (c) { return '<option value="' + esc(c.slug) + '">' + esc(c.nameEn) + ' / ' + esc(c.nameAr) + '</option>'; }).join('');
      var rows = list.map(function (p, idx) {
        return '<tr><td><img src="' + esc(p.image) + '" width="56" height="42" style="object-fit:cover;border-radius:6px;"></td>' +
          '<td><strong>' + esc(p.nameEn) + '</strong><br><small>' + esc(p.nameAr) + '</small></td>' +
          '<td>' + esc(p.category) + '</td>' +
          '<td>' + (p.visible ? '<span class="adm-tag ok">Published</span>' : '<span class="adm-tag">Hidden</span>') + '</td>' +
          '<td class="adm-actions">' +
            '<button class="adm-btn adm-btn-navy adm-btn-sm prod-edit" data-idx="' + idx + '">Edit</button>' +
            '<button class="adm-btn adm-btn-outline adm-btn-sm prod-toggle" data-idx="' + idx + '">' + (p.visible ? 'Hide' : 'Publish') + '</button>' +
            '<button class="adm-btn adm-btn-danger adm-btn-sm prod-del" data-id="' + esc(p.id) + '">Delete</button>' +
          '</td></tr>';
      }).join('');
      v.innerHTML =
        '<div class="adm-card"><h3 id="prodFormHeading">Add / Edit Product (No Code Required)</h3><form id="addProdForm" class="adm-form adm-grid-2">' +
          '<label><span>English Name *</span><input name="nameEn" required></label>' +
          '<label><span>Arabic Name *</span><input name="nameAr" required dir="rtl"></label>' +
          '<label><span>Category *</span><select name="category">' + catOpts + '</select></label>' +
          '<label><span>Optional Price (leave empty to show Quote Only)</span><input name="price" placeholder="Optional"></label>' +
          '<label><span>English Description</span><textarea name="descEn" rows="2"></textarea></label>' +
          '<label><span>Arabic Description</span><textarea name="descAr" rows="2" dir="rtl"></textarea></label>' +
          '<label><span>Fabric Info (EN)</span><input name="fabricEn"></label>' +
          '<label><span>Fabric Info (AR)</span><input name="fabricAr" dir="rtl"></label>' +
          '<label><span>Embroidery Options (EN)</span><input name="embroideryEn"></label>' +
          '<label><span>Image Path (or upload in Images tab)</span><input name="image" value="/assets/images/cat-company.jpg"></label>' +
          '<div class="adm-actions" style="grid-column:1/-1;"><button type="submit" id="prodSubmitBtn" class="adm-btn adm-btn-gold">Create & Publish Product</button><button type="button" id="prodCancelEdit" class="adm-btn adm-btn-outline" hidden>Cancel Edit</button></div>' +
        '</form></div>' +
        '<div class="adm-card"><h3>Catalog Products (' + list.length + ')</h3><div class="adm-table-wrap"><table><thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';

      var form = document.getElementById('addProdForm');
      var cancelBtn = document.getElementById('prodCancelEdit');
      cancelBtn.addEventListener('click', function () {
        editIdx = -1; form.reset();
        document.getElementById('prodFormHeading').textContent = 'Add / Edit Product (No Code Required)';
        document.getElementById('prodSubmitBtn').textContent = 'Create & Publish Product';
        cancelBtn.setAttribute('hidden', '');
      });

      var edits = v.querySelectorAll('.prod-edit');
      for (var k = 0; k < edits.length; k++) {
        edits[k].addEventListener('click', function () {
          editIdx = parseInt(this.getAttribute('data-idx'), 10);
          var p = list[editIdx];
          form.nameEn.value = p.nameEn || ''; form.nameAr.value = p.nameAr || '';
          form.category.value = p.category || ''; form.price.value = p.price || '';
          form.descEn.value = p.descEn || ''; form.descAr.value = p.descAr || '';
          form.fabricEn.value = p.fabricEn || ''; form.fabricAr.value = p.fabricAr || '';
          form.embroideryEn.value = p.embroideryEn || ''; form.image.value = p.image || '';
          document.getElementById('prodFormHeading').textContent = 'Editing: ' + (p.nameEn || '');
          document.getElementById('prodSubmitBtn').textContent = 'Save Product Changes';
          cancelBtn.removeAttribute('hidden');
          form.scrollIntoView({ behavior: 'smooth' });
        });
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        if (editIdx >= 0) {
          var ex = list[editIdx];
          ex.nameEn = fd.get('nameEn'); ex.nameAr = fd.get('nameAr');
          ex.category = fd.get('category'); ex.price = fd.get('price') || '';
          ex.descEn = fd.get('descEn'); ex.descAr = fd.get('descAr');
          ex.shortEn = fd.get('descEn'); ex.shortAr = fd.get('descAr');
          ex.fabricEn = fd.get('fabricEn'); ex.fabricAr = fd.get('fabricAr');
          ex.embroideryEn = fd.get('embroideryEn'); ex.image = fd.get('image');
          if (!Array.isArray(ex.gallery) || ex.gallery.length === 0) ex.gallery = [ex.image];
          else ex.gallery[0] = ex.image;
          api('/api/admin/products', 'PUT', list).then(function () { toast('Product updated and live!'); renderProducts(v); }).catch(function (err) { toast(err.message, true); });
          return;
        }
        var slug = String(fd.get('nameEn')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('product-' + Date.now());
        api('/api/admin/products', 'POST', {
          slug: slug, category: fd.get('category'), subcategory: '', visible: true, featured: true,
          price: fd.get('price') || '', isIllustrativeImage: true,
          nameEn: fd.get('nameEn'), nameAr: fd.get('nameAr'),
          shortEn: fd.get('descEn'), shortAr: fd.get('descAr'),
          descEn: fd.get('descEn'), descAr: fd.get('descAr'),
          fabricEn: fd.get('fabricEn'), fabricAr: fd.get('fabricAr'),
          embroideryEn: fd.get('embroideryEn'), embroideryAr: fd.get('embroideryEn'),
          customEn: 'Custom sizes & colors', customAr: 'تفصيل ومقاسات مخصصة',
          image: fd.get('image'), gallery: [fd.get('image')],
          seoTitleEn: fd.get('nameEn') + ' | LUXURA UNIFORMS', seoTitleAr: fd.get('nameAr') + ' | لوكسورا',
          seoDescEn: fd.get('descEn'), seoDescAr: fd.get('descAr'), faqs: []
        }).then(function () { toast('Product added and live on SSR website!'); renderProducts(v); }).catch(function (err) { toast(err.message, true); });
      });

      var tog = v.querySelectorAll('.prod-toggle');
      for (var i = 0; i < tog.length; i++) {
        tog[i].addEventListener('click', function () {
          var idx = parseInt(this.getAttribute('data-idx'), 10);
          list[idx].visible = !list[idx].visible;
          api('/api/admin/products', 'PUT', list).then(function () { toast('Product visibility updated.'); renderProducts(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
      var dels = v.querySelectorAll('.prod-del');
      for (var j = 0; j < dels.length; j++) {
        dels[j].addEventListener('click', function () {
          if (!confirm('Are you sure you want to delete this product?')) return;
          api('/api/admin/products?id=' + encodeURIComponent(this.getAttribute('data-id')), 'DELETE').then(function () { toast('Product deleted.'); renderProducts(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderCategories(v) {
    api('/api/admin/categories').then(function (cats) {
      var editIdx = -1;
      var rows = cats.map(function (c, idx) {
        return '<tr><td><strong>' + esc(c.nameEn) + '</strong><br><small>' + esc(c.nameAr) + '</small></td>' +
          '<td>/' + esc(c.slug) + '/</td><td>' + (c.subcategories ? c.subcategories.length : 0) + ' subcategories</td>' +
          '<td class="adm-actions"><button class="adm-btn adm-btn-navy adm-btn-sm cat-edit" data-idx="' + idx + '">Edit</button>' +
          '<button class="adm-btn adm-btn-outline adm-btn-sm cat-vis" data-idx="' + idx + '">' + (c.visible ? 'Visible' : 'Hidden') + '</button>' +
          '<button class="adm-btn adm-btn-danger adm-btn-sm cat-del" data-slug="' + esc(c.slug) + '">Delete</button></td></tr>';
      }).join('');
      v.innerHTML =
        '<div class="adm-card"><h3 id="catFormHeading">Add / Edit Uniform Category</h3><form id="addCatForm" class="adm-form adm-grid-2">' +
          '<label><span>English Category Title *</span><input name="nameEn" required></label>' +
          '<label><span>Arabic Category Title *</span><input name="nameAr" required dir="rtl"></label>' +
          '<label><span>URL Slug *</span><input name="slug" required placeholder="e.g. aviation-uniforms"></label>' +
          '<label><span>Hero Image Path</span><input name="heroImage" value="/assets/images/cat-company.jpg"></label>' +
          '<label><span>Short Intro (EN)</span><input name="shortEn" required></label>' +
          '<label><span>Short Intro (AR)</span><input name="shortAr" required dir="rtl"></label>' +
          '<div class="adm-actions" style="grid-column:1/-1;"><button class="adm-btn adm-btn-gold" id="catSubmitBtn" type="submit">Add Category</button><button class="adm-btn adm-btn-outline" id="catCancelEdit" type="button" hidden>Cancel Edit</button></div>' +
        '</form></div>' +
        '<div class="adm-card"><h3>Active Categories (' + cats.length + ')</h3><table><thead><tr><th>Title</th><th>Slug</th><th>Subcategories</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>';

      var form = document.getElementById('addCatForm');
      var cancelBtn = document.getElementById('catCancelEdit');
      cancelBtn.addEventListener('click', function () {
        editIdx = -1; form.reset(); form.slug.readOnly = false;
        document.getElementById('catFormHeading').textContent = 'Add / Edit Uniform Category';
        document.getElementById('catSubmitBtn').textContent = 'Add Category';
        cancelBtn.setAttribute('hidden', '');
      });

      var edits = v.querySelectorAll('.cat-edit');
      for (var k = 0; k < edits.length; k++) {
        edits[k].addEventListener('click', function () {
          editIdx = parseInt(this.getAttribute('data-idx'), 10);
          var c = cats[editIdx];
          form.nameEn.value = c.nameEn || ''; form.nameAr.value = c.nameAr || '';
          form.slug.value = c.slug || ''; form.slug.readOnly = true;
          form.heroImage.value = c.heroImage || '';
          form.shortEn.value = c.shortEn || ''; form.shortAr.value = c.shortAr || '';
          document.getElementById('catFormHeading').textContent = 'Editing Category: ' + (c.nameEn || '');
          document.getElementById('catSubmitBtn').textContent = 'Save Category Changes';
          cancelBtn.removeAttribute('hidden');
        });
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        if (editIdx >= 0) {
          var c = cats[editIdx];
          c.nameEn = fd.get('nameEn'); c.nameAr = fd.get('nameAr');
          c.heroImage = fd.get('heroImage');
          c.shortEn = fd.get('shortEn'); c.shortAr = fd.get('shortAr');
          c.introEn = fd.get('shortEn'); c.introAr = fd.get('shortAr');
          api('/api/admin/categories', 'PUT', cats).then(function () { toast('Category updated!'); renderCategories(v); }).catch(function (err) { toast(err.message, true); });
          return;
        }
        var cleanSlug = String(fd.get('slug')).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || ('cat-' + Date.now());
        api('/api/admin/categories', 'POST', {
          slug: cleanSlug, order: cats.length + 1, visible: true,
          nameEn: fd.get('nameEn'), nameAr: fd.get('nameAr'),
          shortEn: fd.get('shortEn'), shortAr: fd.get('shortAr'),
          introEn: fd.get('shortEn'), introAr: fd.get('shortAr'),
          heroImage: fd.get('heroImage'), subcategories: []
        }).then(function () { toast('New category added!'); renderCategories(v); }).catch(function (err) { toast(err.message, true); });
      });

      var vis = v.querySelectorAll('.cat-vis');
      for (var i = 0; i < vis.length; i++) {
        vis[i].addEventListener('click', function () {
          var idx = parseInt(this.getAttribute('data-idx'), 10);
          cats[idx].visible = !cats[idx].visible;
          api('/api/admin/categories', 'PUT', cats).then(function () { toast('Category visibility updated.'); renderCategories(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
      var dels = v.querySelectorAll('.cat-del');
      for (var j = 0; j < dels.length; j++) {
        dels[j].addEventListener('click', function () {
          if (!confirm('Delete this category?')) return;
          api('/api/admin/categories?id=' + encodeURIComponent(this.getAttribute('data-slug')), 'DELETE').then(function () { toast('Category deleted.'); renderCategories(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderHomepage(v) {
    api('/api/admin/homepage').then(function (hp) {
      v.innerHTML = '<div class="adm-card"><h3>Homepage Bilingual Content Editor</h3><form id="hpForm" class="adm-form adm-grid-2">' +
        '<label><span>Hero Badge (EN)</span><input name="heroBadgeEn" value="' + esc(hp.heroBadgeEn) + '"></label>' +
        '<label><span>Hero Badge (AR)</span><input name="heroBadgeAr" dir="rtl" value="' + esc(hp.heroBadgeAr) + '"></label>' +
        '<label><span>Hero Title (EN)</span><input name="heroTitleEn" value="' + esc(hp.heroTitleEn) + '"></label>' +
        '<label><span>Hero Title (AR)</span><input name="heroTitleAr" dir="rtl" value="' + esc(hp.heroTitleAr) + '"></label>' +
        '<label><span>Hero Subtitle (EN)</span><textarea name="heroSubtitleEn" rows="3">' + esc(hp.heroSubtitleEn) + '</textarea></label>' +
        '<label><span>Hero Subtitle (AR)</span><textarea name="heroSubtitleAr" rows="3" dir="rtl">' + esc(hp.heroSubtitleAr) + '</textarea></label>' +
        '<label style="grid-column:1/-1;"><span>Hero Image Path</span><input name="heroImage" value="' + esc(hp.heroImage) + '"></label>' +
        '<div style="grid-column:1/-1;"><button type="submit" class="adm-btn adm-btn-gold">Save & Publish Homepage</button></div>' +
      '</form></div>';
      document.getElementById('hpForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        hp.heroBadgeEn = fd.get('heroBadgeEn');
        hp.heroBadgeAr = fd.get('heroBadgeAr');
        hp.heroTitleEn = fd.get('heroTitleEn');
        hp.heroTitleAr = fd.get('heroTitleAr');
        hp.heroSubtitleEn = fd.get('heroSubtitleEn');
        hp.heroSubtitleAr = fd.get('heroSubtitleAr');
        hp.heroImage = fd.get('heroImage');
        hp.updatedUtc = new Date().toISOString();
        api('/api/admin/homepage', 'PUT', hp).then(function () { toast('Homepage published live!'); }).catch(function (err) { toast(err.message, true); });
      });
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderPortfolio(v) {
    api('/api/admin/portfolio').then(function (list) {
      var rows = list.map(function (pt) {
        return '<tr><td><img src="' + esc(pt.image) + '" width="68" height="50" style="object-fit:cover;border-radius:6px;"></td>' +
          '<td><strong>' + esc(pt.titleEn) + '</strong><br><small>' + esc(pt.titleAr) + '</small></td>' +
          '<td><span class="adm-tag ' + (pt.isGenuineProject ? 'ok' : '') + '">' + (pt.isGenuineProject ? 'Genuine Project' : 'Illustrative Showcase') + '</span></td>' +
          '<td><button class="adm-btn adm-btn-danger adm-btn-sm port-del" data-id="' + esc(pt.id) + '">Delete</button></td></tr>';
      }).join('');
      v.innerHTML =
        '<div class="adm-grid-2">' +
          '<div class="adm-card"><h3>Upload Genuine LUXURA Logo</h3><p class="adm-muted">Replaces the temporary vector brand mark across the entire Arabic & English website.</p>' +
            '<input type="file" id="logoUploadFile" accept=".png,.jpg,.jpeg,.webp,.svg"><button type="button" id="btnUploadLogo" class="adm-btn adm-btn-gold" style="margin-top:.75rem;">Upload & Activate Genuine Logo</button>' +
          '</div>' +
          '<div class="adm-card"><h3>Upload Genuine Customer Project Photo</h3>' +
            '<form id="portForm" class="adm-form"><label><span>Project Title (EN)</span><input name="titleEn" required></label><label><span>Project Title (AR)</span><input name="titleAr" dir="rtl" required></label><label><span>Photo File</span><input type="file" id="portFile" accept=".png,.jpg,.jpeg,.webp" required></label><button type="submit" class="adm-btn adm-btn-navy">Upload to Portfolio</button></form>' +
          '</div>' +
        '</div>' +
        '<div class="adm-card"><h3>Portfolio & Studio Items (' + list.length + ')</h3><table><thead><tr><th>Photo</th><th>Title</th><th>Classification</th><th>Action</th></tr></thead><tbody>' + rows + '</tbody></table></div>';

      document.getElementById('btnUploadLogo').addEventListener('click', function () {
        var f = document.getElementById('logoUploadFile').files[0];
        if (!f) return toast('Please choose a logo file first.', true);
        var r = new FileReader();
        r.onload = function () {
          api('/api/admin/upload', 'POST', { base64: r.result, fileName: f.name, purpose: 'logo' }).then(function (res) {
            toast('Genuine logo uploaded and active: ' + res.url);
          }).catch(function (err) { toast(err.message, true); });
        };
        r.readAsDataURL(f);
      });

      document.getElementById('portForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var f = document.getElementById('portFile').files[0];
        var fd = new FormData(e.target);
        var r = new FileReader();
        r.onload = function () {
          api('/api/admin/upload', 'POST', { base64: r.result, fileName: f.name, purpose: 'portfolio' }).then(function (up) {
            return api('/api/admin/portfolio', 'POST', {
              isGenuineProject: true, visible: true, titleEn: fd.get('titleEn'), titleAr: fd.get('titleAr'),
              category: 'corporate-uniforms', image: up.url, captionEn: 'Genuine approved customer project', captionAr: 'مشروع حقيقي معتمد من أعمال لوكسورا'
            });
          }).then(function () { toast('Genuine project added to Portfolio!'); renderPortfolio(v); }).catch(function (err) { toast(err.message, true); });
        };
        r.readAsDataURL(f);
      });

      var dels = v.querySelectorAll('.port-del');
      for (var i = 0; i < dels.length; i++) {
        dels[i].addEventListener('click', function () {
          if (!confirm('Remove this portfolio item?')) return;
          api('/api/admin/portfolio?id=' + encodeURIComponent(this.getAttribute('data-id')), 'DELETE').then(function () { renderPortfolio(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderTestimonials(v) {
    Promise.all([api('/api/admin/testimonials'), api('/api/admin/settings')]).then(function (res) {
      var list = res[0], settings = res[1];
      var waNum = settings.whatsappNumber || '966535377030';
      var rows = list.map(function (t, idx) {
        return '<tr><td><strong>' + esc(t.customerName) + '</strong><br><small>' + esc(t.companyName) + '</small></td>' +
          '<td>' + esc(t.quoteEn) + '<br><small dir="rtl">' + esc(t.quoteAr) + '</small></td>' +
          '<td><span class="adm-tag ' + (t.status === 'approved' ? 'ok' : 'pending') + '">' + esc(t.status) + '</span></td>' +
          '<td class="adm-actions"><button class="adm-btn adm-btn-gold adm-btn-sm tm-app" data-idx="' + idx + '">Approve</button><button class="adm-btn adm-btn-outline adm-btn-sm tm-rej" data-idx="' + idx + '">Reject</button><button class="adm-btn adm-btn-danger adm-btn-sm tm-del" data-id="' + esc(t.id) + '">Delete</button></td></tr>';
      }).join('');
      var waRev = 'https://wa.me/' + encodeURIComponent(waNum) + '?text=' + encodeURIComponent('مرحباً عميلنا العزيز، نشكركم لاختياركم لوكسورا للزي الموحد والتطريز. يسعدنا مشاركتكم تقييمكم المعتمد لجودة الزي والتطريز:');
      v.innerHTML =
        '<div class="adm-card"><h3>Add Genuine Customer-Approved Testimonial</h3><p class="adm-muted">Only add real reviews received with customer permission. Never fabricate customer names or ratings.</p>' +
          '<form id="tmForm" class="adm-form adm-grid-2"><label><span>Customer Name (with permission) *</span><input name="customerName" required></label><label><span>Company / Institution</span><input name="companyName"></label><label><span>Quote (EN)</span><textarea name="quoteEn" rows="2"></textarea></label><label><span>Quote (AR)</span><textarea name="quoteAr" rows="2" dir="rtl"></textarea></label>' +
          '<div class="adm-actions" style="grid-column:1/-1;"><button type="submit" class="adm-btn adm-btn-gold">Save Testimonial</button><a class="adm-btn adm-btn-outline" target="_blank" href="' + waRev + '">Open WhatsApp Review Request Template</a></div></form></div>' +
        '<div class="adm-card"><h3>Testimonials (' + list.length + ')</h3><table><thead><tr><th>Client</th><th>Testimonial</th><th>Status</th><th>Actions</th></tr></thead><tbody>' + (rows || '<tr><td colspan="4">No testimonials added yet.</td></tr>') + '</tbody></table></div>';

      document.getElementById('tmForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        api('/api/admin/testimonials', 'POST', {
          customerName: fd.get('customerName'), companyName: fd.get('companyName'),
          quoteEn: fd.get('quoteEn'), quoteAr: fd.get('quoteAr'), status: 'pending'
        }).then(function () { toast('Testimonial saved as pending approval.'); renderTestimonials(v); }).catch(function (err) { toast(err.message, true); });
      });
      var apps = v.querySelectorAll('.tm-app');
      for (var i = 0; i < apps.length; i++) {
        apps[i].addEventListener('click', function () {
          list[parseInt(this.getAttribute('data-idx'), 10)].status = 'approved';
          api('/api/admin/testimonials', 'PUT', list).then(function () { toast('Testimonial approved and live!'); renderTestimonials(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
      var rejs = v.querySelectorAll('.tm-rej');
      for (var r = 0; r < rejs.length; r++) {
        rejs[r].addEventListener('click', function () {
          list[parseInt(this.getAttribute('data-idx'), 10)].status = 'rejected';
          api('/api/admin/testimonials', 'PUT', list).then(function () { toast('Testimonial marked rejected.'); renderTestimonials(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
      var dels = v.querySelectorAll('.tm-del');
      for (var j = 0; j < dels.length; j++) {
        dels[j].addEventListener('click', function () {
          if (!confirm('Delete testimonial?')) return;
          api('/api/admin/testimonials?id=' + encodeURIComponent(this.getAttribute('data-id')), 'DELETE').then(function () { renderTestimonials(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderBlog(v) {
    api('/api/admin/blog').then(function (list) {
      var rows = list.map(function (b, idx) {
        return '<tr><td><strong>' + esc(b.titleEn) + '</strong><br><small>' + esc(b.titleAr) + '</small></td>' +
          '<td>' + (b.aiGenerated ? 'AI Draft' : 'Editorial') + '</td>' +
          '<td><span class="adm-tag ' + (b.status === 'published' ? 'ok' : 'pending') + '">' + esc(b.status) + '</span></td>' +
          '<td class="adm-actions"><button class="adm-btn adm-btn-gold adm-btn-sm bl-pub" data-idx="' + idx + '">' + (b.status === 'published' ? 'Unpublish' : 'Approve & Publish') + '</button>' +
          '<button class="adm-btn adm-btn-danger adm-btn-sm bl-del" data-id="' + esc(b.id) + '">Delete</button></td></tr>';
      }).join('');
      v.innerHTML =
        '<div class="adm-card"><h3>Write New Bilingual Article</h3><form id="blogForm" class="adm-form adm-grid-2">' +
          '<label><span>Title (EN) *</span><input name="titleEn" required></label><label><span>Title (AR) *</span><input name="titleAr" dir="rtl" required></label>' +
          '<label><span>Content (EN) *</span><textarea name="contentEn" rows="3" required></textarea></label><label><span>Content (AR) *</span><textarea name="contentAr" rows="3" dir="rtl" required></textarea></label>' +
          '<div style="grid-column:1/-1;"><button type="submit" class="adm-btn adm-btn-gold">Save as Draft for Approval</button></div></form></div>' +
        '<div class="adm-card"><h3>Blog & AI Content Approval Queue (' + list.length + ')</h3><table><thead><tr><th>Article</th><th>Origin</th><th>Status</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>';

      document.getElementById('blogForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var slug = String(fd.get('titleEn')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('article-' + Date.now());
        api('/api/admin/blog', 'POST', {
          slug: slug, status: 'pending_approval', aiGenerated: false, date: new Date().toISOString().slice(0, 10),
          category: 'corporate-uniforms', image: '/assets/images/generated/blog-fabric-guide.jpg',
          titleEn: fd.get('titleEn'), titleAr: fd.get('titleAr'),
          excerptEn: String(fd.get('contentEn')).slice(0, 140), excerptAr: String(fd.get('contentAr')).slice(0, 140),
          contentEn: fd.get('contentEn'), contentAr: fd.get('contentAr'),
          seoTitleEn: fd.get('titleEn') + ' | LUXURA', seoTitleAr: fd.get('titleAr') + ' | لوكسورا',
          seoDescEn: String(fd.get('contentEn')).slice(0, 150), seoDescAr: String(fd.get('contentAr')).slice(0, 150), faqs: []
        }).then(function () { toast('Saved to approval queue.'); renderBlog(v); }).catch(function (err) { toast(err.message, true); });
      });

      var pubs = v.querySelectorAll('.bl-pub');
      for (var i = 0; i < pubs.length; i++) {
        pubs[i].addEventListener('click', function () {
          var idx = parseInt(this.getAttribute('data-idx'), 10);
          list[idx].status = list[idx].status === 'published' ? 'pending_approval' : 'published';
          api('/api/admin/blog', 'PUT', list).then(function () { toast('Blog publishing status updated.'); renderBlog(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
      var dels = v.querySelectorAll('.bl-del');
      for (var j = 0; j < dels.length; j++) {
        dels[j].addEventListener('click', function () {
          if (!confirm('Delete this article?')) return;
          api('/api/admin/blog?id=' + encodeURIComponent(this.getAttribute('data-id')), 'DELETE').then(function () { renderBlog(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderSocial(v) {
    api('/api/admin/social').then(function (list) {
      var rows = list.map(function (s, idx) {
        return '<tr><td>' + esc(s.date) + '<br><span class="adm-tag">' + esc(s.platform) + '</span></td>' +
          '<td><strong>' + esc(s.theme) + '</strong><br><small>' + esc(s.captionEn) + '</small><br><small dir="rtl">' + esc(s.captionAr) + '</small><br><code>' + esc(s.hashtags) + '</code></td>' +
          '<td><span class="adm-tag ' + (s.status === 'approved' ? 'ok' : 'pending') + '">' + esc(s.status) + '</span><br><small>' + esc(s.publishNote || '') + '</small></td>' +
          '<td class="adm-actions"><button class="adm-btn adm-btn-gold adm-btn-sm soc-app" data-idx="' + idx + '">Approve</button><button class="adm-btn adm-btn-outline adm-btn-sm soc-copy" data-idx="' + idx + '">Copy Post</button><button class="adm-btn adm-btn-danger adm-btn-sm soc-del" data-id="' + esc(s.id) + '">Delete</button></td></tr>';
      }).join('');
      v.innerHTML =
        '<div class="adm-card"><h3>LUXURA SOCIAL MEDIA MANAGEMENT — Schedule New Post</h3>' +
          '<p class="adm-muted">Supports Instagram, Facebook, TikTok, Snapchat, LinkedIn, YouTube Shorts & WhatsApp Status. Direct auto-publishing is disabled unless official platform APIs are authorized; manual copy & export is always available.</p>' +
          '<form id="socForm" class="adm-form adm-grid-2">' +
            '<label><span>Platform</span><select name="platform"><option>Instagram</option><option>Facebook</option><option>TikTok</option><option>Snapchat</option><option>LinkedIn</option><option>YouTube Shorts</option><option>WhatsApp Status</option></select></label>' +
            '<label><span>Schedule Date</span><input type="date" name="date" value="2026-12-02"></label>' +
            '<label><span>Theme</span><input name="theme" value="Computerized Embroidery"></label>' +
            '<label><span>Hashtags</span><input name="hashtags" value="#LuxuraUniforms #Tabuk #SaudiUniforms #الزي_الموحد"></label>' +
            '<label><span>English Caption</span><textarea name="captionEn" rows="2" required></textarea></label>' +
            '<label><span>Arabic Caption</span><textarea name="captionAr" rows="2" dir="rtl" required></textarea></label>' +
            '<div style="grid-column:1/-1;"><button type="submit" class="adm-btn adm-btn-gold">Add to Content Calendar</button></div></form></div>' +
        '<div class="adm-card"><h3>Content Calendar (' + list.length + ')</h3><table><thead><tr><th>Date / Platform</th><th>Captions & Hashtags</th><th>Approval</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>';

      document.getElementById('socForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        api('/api/admin/social', 'POST', {
          date: fd.get('date'), platform: fd.get('platform'), theme: fd.get('theme'), status: 'draft',
          captionEn: fd.get('captionEn'), captionAr: fd.get('captionAr'), hashtags: fd.get('hashtags'),
          image: '/assets/images/generated/hero-luxura.jpg', publishNote: 'Manual export ready (requires official API token for auto-publish)'
        }).then(function () { toast('Added to social calendar.'); renderSocial(v); }).catch(function (err) { toast(err.message, true); });
      });

      var apps = v.querySelectorAll('.soc-app');
      for (var i = 0; i < apps.length; i++) {
        apps[i].addEventListener('click', function () {
          list[parseInt(this.getAttribute('data-idx'), 10)].status = 'approved';
          api('/api/admin/social', 'PUT', list).then(function () { toast('Post approved for publishing.'); renderSocial(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
      var copies = v.querySelectorAll('.soc-copy');
      for (var j = 0; j < copies.length; j++) {
        copies[j].addEventListener('click', function () {
          var item = list[parseInt(this.getAttribute('data-idx'), 10)];
          var txt = item.captionAr + '\n\n' + item.captionEn + '\n\n' + item.hashtags;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(function () { toast('Copied bilingual post + hashtags to clipboard!'); });
          } else {
            prompt('Copy post content:', txt);
          }
        });
      }
      var dels = v.querySelectorAll('.soc-del');
      for (var d = 0; d < dels.length; d++) {
        dels[d].addEventListener('click', function () {
          if (!confirm('Delete this scheduled post?')) return;
          api('/api/admin/social?id=' + encodeURIComponent(this.getAttribute('data-id')), 'DELETE').then(function () { toast('Post deleted.'); renderSocial(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderDailyQuotes(v) {
    Promise.all([api('/api/admin/quotes'), api('/api/admin/settings')]).then(function (res) {
      var list = res[0], settings = res[1], activeQuote = list[0] || { textAr: '', textEn: '' };
      var mobile = settings.mobile || '+966 53 537 7030';
      var domain = String(settings.domain || 'www.luxurauniform.com').replace(/^https?:\/\//i, '');
      var rows = list.map(function (q, idx) {
        return '<tr><td>' + esc(q.topic) + '<br><small>' + esc(q.date) + '</small><br><span class="adm-tag ' + (q.status === 'approved' ? 'ok' : 'pending') + '">' + esc(q.status || 'draft') + '</span></td>' +
          '<td dir="rtl">' + esc(q.textAr) + '<br><span dir="ltr">' + esc(q.textEn) + '</span></td>' +
          '<td class="adm-actions"><button class="adm-btn adm-btn-navy adm-btn-sm qt-render" data-idx="' + idx + '">Preview</button><button class="adm-btn adm-btn-gold adm-btn-sm qt-app" data-idx="' + idx + '">Approve</button><button class="adm-btn adm-btn-danger adm-btn-sm qt-del" data-id="' + esc(q.id) + '">Delete</button></td></tr>';
      }).join('');
      v.innerHTML =
        '<div class="adm-grid-2">' +
          '<div class="adm-card"><h3>Daily Quote Generator</h3>' +
            '<div class="adm-actions"><select id="qtTopic" style="max-width:220px;"><option>Quality</option><option>Craftsmanship</option><option>Professionalism</option><option>Customer Satisfaction</option><option>Creativity</option><option>Success</option></select>' +
            '<button type="button" id="btnGenQt" class="adm-btn adm-btn-gold">Generate Unique Quote</button></div>' +
            '<div class="adm-table-wrap" style="margin-top:1rem;"><table><thead><tr><th>Topic</th><th>Arabic & English Quote</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
          '<div class="adm-card"><h3>Branded Graphic Exporter</h3>' +
            '<div class="adm-actions" style="margin-bottom:.75rem;"><select id="qtFormat" style="max-width:240px;"><option value="1080x1080">Instagram Post (1080x1080)</option><option value="1080x1920">Story / WhatsApp Status (1080x1920)</option><option value="1200x628">LinkedIn Banner (1200x628)</option></select>' +
            '<button type="button" id="btnDlQt" class="adm-btn adm-btn-gold">Download PNG</button></div>' +
            '<canvas id="qtCanvas" width="1080" height="1080" style="width:100%;max-width:380px;border:1px solid #E0D9CC;border-radius:12px;"></canvas></div>' +
        '</div>';

      function drawCard(q) {
        activeQuote = q;
        var c = document.getElementById('qtCanvas');
        var dims = document.getElementById('qtFormat').value.split('x');
        c.width = parseInt(dims[0], 10); c.height = parseInt(dims[1], 10);
        var ctx = c.getContext('2d');
        ctx.fillStyle = '#0B192C'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.strokeStyle = '#C69A3D'; ctx.lineWidth = 8; ctx.strokeRect(36, 36, c.width - 72, c.height - 72);
        ctx.fillStyle = '#E8CE8B'; ctx.font = 'bold 38px Georgia'; ctx.textAlign = 'center';
        ctx.fillText('LUXURA UNIFORMS & EMBROIDERY', c.width / 2, 130);
        ctx.fillStyle = '#FAF8F4'; ctx.font = 'bold 46px Cairo, Arial';
        ctx.fillText(q.textAr || '', c.width / 2, c.height * 0.44, c.width - 140);
        ctx.fillStyle = '#E8CE8B'; ctx.font = '600 32px Inter, Arial';
        ctx.fillText(q.textEn || '', c.width / 2, c.height * 0.58, c.width - 140);
        ctx.fillStyle = '#B8C5D6'; ctx.font = '26px Inter, Arial';
        ctx.fillText('Tabuk, Saudi Arabia • ' + mobile + ' • ' + domain, c.width / 2, c.height - 95);
      }

      if (list.length > 0) drawCard(list[0]);
      document.getElementById('qtFormat').addEventListener('change', function () { drawCard(activeQuote); });
      document.getElementById('btnGenQt').addEventListener('click', function () {
        api('/api/admin/quotes/generate', 'POST', { topic: document.getElementById('qtTopic').value }).then(function () {
          toast('New bilingual quote generated!'); renderDailyQuotes(v);
        }).catch(function (err) { toast(err.message, true); });
      });
      var rbs = v.querySelectorAll('.qt-render');
      for (var i = 0; i < rbs.length; i++) {
        rbs[i].addEventListener('click', function () { drawCard(list[parseInt(this.getAttribute('data-idx'), 10)]); });
      }
      var apps = v.querySelectorAll('.qt-app');
      for (var a = 0; a < apps.length; a++) {
        apps[a].addEventListener('click', function () {
          list[parseInt(this.getAttribute('data-idx'), 10)].status = 'approved';
          api('/api/admin/quotes', 'PUT', list).then(function () { toast('Daily quote approved!'); renderDailyQuotes(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
      var dels = v.querySelectorAll('.qt-del');
      for (var d = 0; d < dels.length; d++) {
        dels[d].addEventListener('click', function () {
          if (!confirm('Delete this quote?')) return;
          api('/api/admin/quotes?id=' + encodeURIComponent(this.getAttribute('data-id')), 'DELETE').then(function () { toast('Quote deleted.'); renderDailyQuotes(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
      document.getElementById('btnDlQt').addEventListener('click', function () {
        var dl = document.createElement('a');
        dl.download = 'luxura-daily-quote.png';
        dl.href = document.getElementById('qtCanvas').toDataURL('image/png');
        dl.click();
      });
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderSeo(v) {
    Promise.all([api('/api/admin/seo'), api('/api/admin/settings')]).then(function (res) {
      var seo = res[0], settings = res[1], redirects = seo.redirects || [];
      var gbpRows = (settings.gbpChecklist || []).map(function (g, idx) {
        return '<label style="flex-direction:row;align-items:center;gap:.6rem;"><input type="checkbox" class="gbp-chk" data-idx="' + idx + '" ' + (g.done ? 'checked' : '') + ' style="width:auto;"><span>' + esc(g.titleEn) + ' (' + esc(g.titleAr) + ')</span></label>';
      }).join('');
      var redirRows = redirects.map(function (r, idx) {
        return '<tr><td>' + esc(r.from) + '</td><td>' + esc(r.to) + '</td><td>' + esc(r.code) + '</td><td><button class="adm-btn adm-btn-danger adm-btn-sm redir-del" data-idx="' + idx + '">Delete</button></td></tr>';
      }).join('');
      v.innerHTML =
        '<div class="adm-grid-2">' +
          '<div class="adm-card"><h3>Live SEO, GEO & Broken Link Audit</h3><p>Last Audit: ' + esc(seo.lastAuditSummary || 'Not run yet') + '</p>' +
            '<div class="adm-actions"><button type="button" id="btnRunAudit" class="adm-btn adm-btn-gold">Run Live Website & Link Audit</button><a class="adm-btn adm-btn-outline" target="_blank" href="/sitemap.xml">View sitemap.xml</a><a class="adm-btn adm-btn-outline" target="_blank" href="/llms.txt">View /llms.txt</a><a class="adm-btn adm-btn-outline" target="_blank" href="/robots.txt">View robots.txt</a></div>' +
            '<div id="auditOutput" style="margin-top:1rem;"></div></div>' +
          '<div class="adm-card"><h3>Google Business Profile Checklist (Tabuk)</h3>' + gbpRows + '</div>' +
        '</div>' +
        '<div class="adm-card"><h3>301/302 Redirect Manager (' + redirects.length + ')</h3><form id="redirForm" class="adm-actions" style="margin-bottom:1rem;"><input name="from" placeholder="/old-path.html" required style="max-width:240px;"><input name="to" placeholder="/en/new-path/" required style="max-width:240px;"><select name="code" style="max-width:100px;"><option value="301">301</option><option value="302">302</option></select><button type="submit" class="adm-btn adm-btn-navy">Add Redirect</button></form>' +
        '<table><thead><tr><th>From</th><th>To</th><th>Code</th><th>Action</th></tr></thead><tbody>' + redirRows + '</tbody></table></div>';

      document.getElementById('btnRunAudit').addEventListener('click', function () {
        api('/api/admin/seo/audit').then(function (a) {
          document.getElementById('auditOutput').innerHTML = '<p><strong>Checked:</strong> ' + a.checkedCategories + ' categories, ' + a.checkedProducts + ' products, ' + a.checkedBlogs + ' blogs. Missing images: ' + a.missingImages + '</p>' +
            (a.issues.length ? '<ul>' + a.issues.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p class="adm-tag ok">Zero technical issues found!</p>');
        }).catch(function (err) { toast(err.message, true); });
      });
      document.getElementById('redirForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        redirects.push({ from: fd.get('from'), to: fd.get('to'), code: parseInt(fd.get('code'), 10) });
        seo.redirects = redirects;
        api('/api/admin/seo', 'PUT', seo).then(function () { toast('Redirect added.'); renderSeo(v); }).catch(function (err) { toast(err.message, true); });
      });
      var rdels = v.querySelectorAll('.redir-del');
      for (var d = 0; d < rdels.length; d++) {
        rdels[d].addEventListener('click', function () {
          redirects.splice(parseInt(this.getAttribute('data-idx'), 10), 1);
          seo.redirects = redirects;
          api('/api/admin/seo', 'PUT', seo).then(function () { toast('Redirect removed.'); renderSeo(v); }).catch(function (err) { toast(err.message, true); });
        });
      }
      var chks = v.querySelectorAll('.gbp-chk');
      for (var i = 0; i < chks.length; i++) {
        chks[i].addEventListener('change', function () {
          settings.gbpChecklist[parseInt(this.getAttribute('data-idx'), 10)].done = this.checked;
          api('/api/admin/settings', 'PUT', settings).then(function () { toast('GBP checklist updated.'); }).catch(function (err) { toast(err.message, true); });
        });
      }
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderLocations(v) {
    api('/api/admin/settings').then(function (settings) {
      var cities = settings.serviceCities || [];
      var rows = cities.map(function (c, idx) {
        return '<tr><td><strong>' + esc(c.nameEn) + '</strong> / ' + esc(c.nameAr) + (c.isPrimaryBase ? ' <span class="adm-tag ok">Primary Base</span>' : '') + '</td>' +
          '<td>/en/locations/' + esc(c.slug) + '/</td>' +
          '<td><input type="checkbox" class="city-en" data-idx="' + idx + '" ' + (c.enabled ? 'checked' : '') + ' style="width:auto;"></td></tr>';
      }).join('');
      v.innerHTML = '<div class="adm-card"><h3>Saudi Arabia Service City Pages</h3><p class="adm-muted">Only enable cities where LUXURA genuinely supplies orders. Never claims physical branches outside Tabuk.</p><table><thead><tr><th>City</th><th>URL</th><th>Enabled</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      var boxes = v.querySelectorAll('.city-en');
      for (var i = 0; i < boxes.length; i++) {
        boxes[i].addEventListener('change', function () {
          cities[parseInt(this.getAttribute('data-idx'), 10)].enabled = this.checked;
          api('/api/admin/settings', 'PUT', settings).then(function () { toast('City coverage updated.'); }).catch(function (err) { toast(err.message, true); });
        });
      }
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderResearch(v) {
    api('/api/admin/market-research').then(function (mr) {
      var comps = (mr.competitors || []).map(function (c) {
        return '<tr><td><strong>' + esc(c.name) + '</strong><br><small>' + esc(c.website) + '</small><br><small>Source: ' + esc(c.source) + ' (' + esc(c.researchDate) + ')</small></td>' +
          '<td>' + esc(c.services) + '</td><td><strong>Strengths:</strong> ' + esc(c.strengths) + '<br><strong>Weaknesses:</strong> ' + esc(c.weaknesses) + '</td><td>' + esc(c.opportunity) + '</td></tr>';
      }).join('');
      v.innerHTML =
        '<div class="adm-card"><h3>Tabuk Local Market Keywords (Verified Research Date: ' + esc(mr.researchDate) + ')</h3>' +
          '<p><strong>Arabic Tabuk Keywords:</strong> ' + (mr.tabukKeywordsAr || []).map(esc).join(' • ') + '</p>' +
          '<p><strong>English Tabuk Keywords:</strong> ' + (mr.tabukKeywordsEn || []).map(esc).join(' • ') + '</p></div>' +
        '<div class="adm-card"><h3>Competitor Intelligence (Verified Sources vs AI Opportunities)</h3><div class="adm-table-wrap"><table><thead><tr><th>Competitor & Source</th><th>Services</th><th>Verified Strengths / Gaps</th><th>AI Recommendation</th></tr></thead><tbody>' + comps + '</tbody></table></div></div>';
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderAgents(v) {
    api('/api/admin/agents').then(function (data) {
      var agRows = (data.agents || []).map(function (a) {
        return '<tr><td><strong>' + esc(a.name) + '</strong><br><small>' + esc(a.dept) + '</small></td><td>' + esc(a.role) + '</td>' +
          '<td><button class="adm-btn adm-btn-navy adm-btn-sm run-ag" data-id="' + esc(a.id) + '">Run Audit</button></td></tr>';
      }).join('');
      var propRows = (data.proposals || []).map(function (p) {
        return '<tr><td><strong>' + esc(p.title) + '</strong><br><small>' + esc(p.agentName) + ' • ' + esc(p.createdUtc) + '</small><p>' + esc(p.summary) + '</p></td>' +
          '<td><span class="adm-tag ' + (p.status === 'approved' ? 'ok' : 'pending') + '">' + esc(p.status) + '</span></td>' +
          '<td class="adm-actions"><button class="adm-btn adm-btn-gold adm-btn-sm prop-act" data-id="' + esc(p.id) + '" data-st="approved">Approve</button><button class="adm-btn adm-btn-outline adm-btn-sm prop-act" data-id="' + esc(p.id) + '" data-st="rejected">Reject</button></td></tr>';
      }).join('');
      v.innerHTML =
        '<div class="adm-card"><h3>Owner Approval Queue (AI Proposals Never Auto-Publish)</h3><table><thead><tr><th>Proposal & Finding</th><th>Status</th><th>Decision</th></tr></thead><tbody>' + propRows + '</tbody></table></div>' +
        '<div class="adm-card"><h3>Virtual Website Management Team (15 Departments) & 20 Specialized AI Agents</h3>' +
          '<p class="adm-muted">Virtual management structure: ' + (data.departments || []).map(esc).join(' • ') + '</p>' +
          '<table><thead><tr><th>Agent & Department</th><th>Responsibility</th><th>Run</th></tr></thead><tbody>' + agRows + '</tbody></table></div>';

      var runs = v.querySelectorAll('.run-ag');
      for (var i = 0; i < runs.length; i++) {
        runs[i].addEventListener('click', function () {
          api('/api/admin/agents/run', 'POST', { agentId: this.getAttribute('data-id') }).then(function () {
            toast('AI Agent audit completed and added to Owner Approval Queue.'); renderAgents(v);
          }).catch(function (err) { toast(err.message, true); });
        });
      }
      var acts = v.querySelectorAll('.prop-act');
      for (var j = 0; j < acts.length; j++) {
        acts[j].addEventListener('click', function () {
          api('/api/admin/agents/proposal', 'POST', { id: this.getAttribute('data-id'), status: this.getAttribute('data-st') }).then(function () {
            toast('Proposal decision saved.'); renderAgents(v);
          }).catch(function (err) { toast(err.message, true); });
        });
      }
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderAnalytics(v) {
    Promise.all([api('/api/admin/overview'), api('/api/admin/settings')]).then(function (res) {
      var d = res[0], settings = res[1], integ = settings.integrations || {}, tot = (d.analytics && d.analytics.totals) || {};
      v.innerHTML =
        '<div class="adm-card"><h3>Genuine Recorded Metrics (No Invented Numbers)</h3>' +
          '<p>Arabic Page Views: <strong>' + (tot.arViews || 0) + '</strong> | English Page Views: <strong>' + (tot.enViews || 0) + '</strong> | WhatsApp Clicks: <strong>' + (tot.whatsappClicks || 0) + '</strong> | Call Clicks: <strong>' + (tot.callClicks || 0) + '</strong> | Quote Submissions: <strong>' + (tot.quoteSubmits || 0) + '</strong> | AI Chats: <strong>' + (tot.aiChats || 0) + '</strong></p></div>' +
        '<div class="adm-card"><h3>External Analytics, Pixels & AI Provider Credentials</h3><form id="integForm" class="adm-form adm-grid-2">' +
          '<label><span>Google Analytics 4 ID</span><input name="ga4MeasurementId" value="' + esc(integ.ga4MeasurementId) + '" placeholder="G-XXXXXXXXXX"></label>' +
          '<label><span>Google Tag Manager ID</span><input name="gtmId" value="' + esc(integ.gtmId) + '" placeholder="GTM-XXXXXXX"></label>' +
          '<label><span>Google Search Console Verification</span><input name="gscVerification" value="' + esc(integ.gscVerification) + '"></label>' +
          '<label><span>Meta Pixel ID</span><input name="metaPixelId" value="' + esc(integ.metaPixelId) + '"></label>' +
          '<label><span>AI Assistant Mode</span><select name="aiProvider"><option value="grounded_builtin" ' + (integ.aiProvider === 'grounded_builtin' ? 'selected' : '') + '>Built-In Grounded Assistant (Zero External Cost)</option><option value="openai_compatible" ' + (integ.aiProvider === 'openai_compatible' ? 'selected' : '') + '>External OpenAI-Compatible Endpoint</option></select></label>' +
          '<label><span>External AI API Endpoint (Optional)</span><input name="aiEndpoint" value="' + esc(integ.aiEndpoint) + '"></label>' +
          '<label><span>External AI Model</span><input name="aiModel" value="' + esc(integ.aiModel) + '"></label>' +
          '<label><span>External AI API Key (Stored Server-Side Only)</span><input type="password" name="aiApiKey" value="' + esc(integ.aiApiKey) + '"></label>' +
          '<div style="grid-column:1/-1;"><button type="submit" class="adm-btn adm-btn-gold">Save Integrations</button></div></form></div>';

      document.getElementById('integForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        settings.integrations = Object.assign(integ, {
          ga4MeasurementId: fd.get('ga4MeasurementId'), gtmId: fd.get('gtmId'),
          gscVerification: fd.get('gscVerification'), metaPixelId: fd.get('metaPixelId'),
          aiProvider: fd.get('aiProvider'), aiEndpoint: fd.get('aiEndpoint'),
          aiModel: fd.get('aiModel'), aiApiKey: fd.get('aiApiKey')
        });
        api('/api/admin/settings', 'PUT', settings).then(function () { toast('Integrations saved securely.'); }).catch(function (err) { toast(err.message, true); });
      });
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderSettings(v) {
    api('/api/admin/settings').then(function (s) {
      v.innerHTML = '<div class="adm-card"><h3>Central Business & Contact Configuration</h3><form id="setForm" class="adm-form adm-grid-2">' +
        '<label><span>Company Name (EN)</span><input name="companyNameEn" value="' + esc(s.companyNameEn) + '"></label>' +
        '<label><span>Company Name (AR)</span><input name="companyNameAr" dir="rtl" value="' + esc(s.companyNameAr) + '"></label>' +
        '<label><span>Official Domain</span><input name="domain" value="' + esc(s.domain) + '"></label>' +
        '<label><span>Official Email</span><input name="email" value="' + esc(s.email) + '"></label>' +
        '<label><span>Official Mobile</span><input name="mobile" value="' + esc(s.mobile) + '"></label>' +
        '<label><span>WhatsApp International Number</span><input name="whatsappNumber" value="' + esc(s.whatsappNumber) + '"></label>' +
        '<label><span>Show Product Prices?</span><select name="showPrices"><option value="false" ' + (!s.showPrices ? 'selected' : '') + '>No (Quote Only - Recommended)</option><option value="true" ' + (s.showPrices ? 'selected' : '') + '>Yes (Only if price entered)</option></select></label>' +
        '<div style="grid-column:1/-1;"><button type="submit" class="adm-btn adm-btn-gold">Save Business Settings</button></div></form></div>';
      document.getElementById('setForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        s.companyNameEn = fd.get('companyNameEn'); s.companyNameAr = fd.get('companyNameAr');
        s.domain = fd.get('domain'); s.email = fd.get('email');
        s.mobile = fd.get('mobile'); s.whatsappNumber = fd.get('whatsappNumber');
        s.whatsappUrl = 'https://wa.me/' + fd.get('whatsappNumber');
        s.callUrl = 'tel:' + String(fd.get('mobile')).replace(/\s+/g, '');
        s.showPrices = fd.get('showPrices') === 'true';
        api('/api/admin/settings', 'PUT', s).then(function () { toast('Central settings saved across entire website!'); }).catch(function (err) { toast(err.message, true); });
      });
    }).catch(function (err) { showTabError(v, err); });
  }

  function renderSecurity(v) {
    Promise.all([api('/api/admin/backups'), api('/api/admin/users').catch(function () { return null; })]).then(function (res) {
      var backups = res[0].backups || [], users = res[1];
      var isOwner = Array.isArray(users);
      var bkRows = backups.map(function (b) {
        return '<tr><td>' + esc(b.filename) + '</td><td>' + Math.round(b.sizeBytes / 1024) + ' KB</td><td>' + esc(b.createdUtc) + '</td>' +
          '<td>' + (state.user && state.user.role === 'Owner' ? '<button class="adm-btn adm-btn-outline adm-btn-sm bk-rest" data-f="' + esc(b.filename) + '">Restore</button>' : '<span class="adm-muted">Owner only</span>') + '</td></tr>';
      }).join('');
      var usrRows = isOwner ? users.map(function (u) {
        return '<tr><td>' + esc(u.username) + '</td><td>' + esc(u.displayName) + '</td><td>' + esc(u.role) + '</td></tr>';
      }).join('') : '<tr><td colspan="3">Owner access required to manage users.</td></tr>';
      v.innerHTML =
        '<div class="adm-grid-2">' +
          '<div class="adm-card"><h3>Change Your Password</h3><form id="pwForm" class="adm-form"><label><span>Current Password</span><input type="password" name="cur" required></label><label><span>New Password (min 8 chars)</span><input type="password" name="nxt" required minlength="8"></label><button type="submit" class="adm-btn adm-btn-gold">Update Password</button></form></div>' +
          '<div class="adm-card"><h3>Backups & Rollback</h3><button type="button" id="btnCreateBk" class="adm-btn adm-btn-navy">Create Full Database Backup (ZIP)</button><table style="margin-top:.8rem;"><thead><tr><th>Archive</th><th>Size</th><th>Created</th><th>Action</th></tr></thead><tbody>' + (bkRows || '<tr><td colspan="4">No backups yet.</td></tr>') + '</tbody></table></div>' +
        '</div>' +
        '<div class="adm-card"><h3>User Management (Owner Only)</h3>' +
          (isOwner ? '<form id="newUserForm" class="adm-actions" style="margin-bottom:1rem;"><input name="username" placeholder="Username" required style="max-width:160px;"><input name="displayName" placeholder="Display Name" required style="max-width:180px;"><input type="password" name="password" placeholder="Min 8 chars" required minlength="8" style="max-width:160px;"><select name="role" style="max-width:130px;"><option value="Editor">Editor</option><option value="Sales">Sales</option><option value="Owner">Owner</option></select><button type="submit" class="adm-btn adm-btn-gold">Add User</button></form>' : '') +
          '<table><thead><tr><th>Username</th><th>Display Name</th><th>Role</th></tr></thead><tbody>' + usrRows + '</tbody></table></div>';

      var nuForm = document.getElementById('newUserForm');
      if (nuForm) {
        nuForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var fd = new FormData(e.target);
          api('/api/admin/users', 'POST', { username: fd.get('username'), displayName: fd.get('displayName'), password: fd.get('password'), role: fd.get('role') }).then(function () {
            toast('New user created!'); renderSecurity(v);
          }).catch(function (err) { toast(err.message, true); });
        });
      }
      document.getElementById('pwForm').addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        api('/api/auth/change-password', 'POST', { currentPassword: fd.get('cur'), newPassword: fd.get('nxt') }).then(function () {
          toast('Password changed securely.'); e.target.reset();
        }).catch(function (err) { toast(err.message, true); });
      });
      document.getElementById('btnCreateBk').addEventListener('click', function () {
        api('/api/admin/backups/create', 'POST', {}).then(function () { toast('Backup archive created!'); renderSecurity(v); }).catch(function (err) { toast(err.message, true); });
      });
      var rbs = v.querySelectorAll('.bk-rest');
      for (var i = 0; i < rbs.length; i++) {
        rbs[i].addEventListener('click', function () {
          if (!confirm('Restore database from ' + this.getAttribute('data-f') + '? A pre-restore snapshot will be created automatically.')) return;
          api('/api/admin/backups/restore', 'POST', { filename: this.getAttribute('data-f') }).then(function () { toast('Backup restored!'); }).catch(function (err) { toast(err.message, true); });
        });
      }
    }).catch(function (err) { showTabError(v, err); });
  }

  checkSession();
})();
