/* APC Deleanu 3 — the home page: building drawing, assembly notice, monthly dues, Viber, works.
   Loaded after site.js (window.APC). */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var t = APC.t, fmt = APC.fmt;

  // --- facade: 6 entrances, 9 floors; the reader's entrance is tinted
  var facadeSc = 0;
  function drawFacade() {
    if (!$('facade')) return;
    var W = 880, top = 10, floors = 9, fh = 24, secW = W / 6, s = '';
    s += '<rect class="wall" x="0" y="' + top + '" width="' + W + '" height="' + (floors * fh + 12) + '"/>';
    if (facadeSc) s += '<rect class="mine" x="' + ((facadeSc - 1) * secW) + '" y="' + top + '" width="' + secW + '" height="' + (floors * fh + 12) + '"/>';
    for (var sc = 0; sc < 6; sc++) {
      var x0 = sc * secW;
      for (var f = 0; f < floors; f++) {
        var y = top + 6 + f * fh;
        for (var w = 0; w < 4; w++) {
          if (f === floors - 1 && (w === 1 || w === 2)) continue;
          var wx = x0 + 12 + w * ((secW - 24) / 4) + 4;
          s += '<rect class="win" x="' + wx.toFixed(1) + '" y="' + (y + 4) + '" width="' + ((secW - 24) / 4 - 8).toFixed(1) + '" height="12" rx="1"/>';
        }
      }
      s += '<rect class="door" x="' + (x0 + secW / 2 - 18) + '" y="' + (top + floors * fh - 20) + '" width="36" height="32" rx="2"/>';
    }
    s += '<line class="ground" x1="0" y1="' + (top + floors * fh + 12) + '" x2="' + W + '" y2="' + (top + floors * fh + 12) + '"/>';
    $('facade').innerHTML = s;
    each(document.querySelectorAll('.scari li'), function (li, i) { li.className = (i + 1 === facadeSc) ? 'mine' : ''; });
  }
  function facadeLabel() {
    var svg = document.querySelector('.facade');
    if (!svg) return;
    var base = t('Fațada blocului cu cele 6 scări', 'Фасад дома с 6 подъездами');
    if (facadeSc) base += t('; scara dvs. este ' + facadeSc, '; ваш подъезд — ' + facadeSc);
    svg.setAttribute('aria-label', base);
  }
  drawFacade(); facadeLabel();

  // --- general assembly notice: countdown, auto-switch when the assembly starts, calendar
  // (the home page built from _data/adunari.json has no countdown box: these do nothing then)
  var notice = $('vot'), deadline = notice ? new Date(notice.getAttribute('data-deadline')) : null;
  function dayKey(d) {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Chisinau', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
    catch (e) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  }
  function ruDays(n) { var a = n % 10, b = n % 100; return (a === 1 && b !== 11) ? 'день' : (a >= 2 && a <= 4 && (b < 12 || b > 14)) ? 'дня' : 'дней'; }
  function roDays(n) { return n === 1 ? 'o zi' : n + ((n % 100 >= 20 || n % 100 === 0) ? ' de zile' : ' zile'); }
  function countdown() {
    if (!notice) return;
    var now = new Date(), chip = $('countdown'), label = chip.querySelector('span');
    if (now >= deadline) {
      notice.classList.add('is-over'); chip.hidden = true; notice.setAttribute('aria-labelledby', 'vot-h2');
      return;
    }
    var days = Math.round((Date.parse(dayKey(deadline)) - Date.parse(dayKey(now))) / 86400000);
    var txt;
    if (days <= 0) txt = t('Astăzi, la ora 18:00', 'Сегодня в 18:00');
    else if (days === 1) txt = t('Mâine, la ora 18:00', 'Завтра в 18:00');
    else txt = t('Mai sunt ' + roDays(days), 'Осталось ' + days + ' ' + ruDays(days));
    label.textContent = txt; chip.hidden = false;
  }
  countdown(); setInterval(countdown, 60000);

  // calendar: iPhones and computers open the .ics file (assets/ag-2026-10-29-ro.ics / -ru.ics);
  // Android phones go straight to Google Calendar, which cannot import .ics files by itself
  var DOC_URL = 'https://apc-deleanu3.github.io/#vot';
  var android = /Android/i.test(navigator.userAgent || '');
  function gcalUrl() {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(t('Adunarea Generală a proprietarilor (APC Deleanu 3)', 'Общее собрание собственников (APC Deleanu 3)')) +
      '&dates=20261029T160000Z/20261029T180000Z&location=' + encodeURIComponent(t('În fața scării 5, str. Liviu Deleanu 3, Chișinău', 'Перед подъездом 5, ул. Ливиу Деляну 3, Кишинёв')) +
      '&details=' + encodeURIComponent(t('Ordinea de zi: ', 'Повестка дня: ') + DOC_URL);
  }
  function calendar() {
    var ics = 'assets/ag-2026-10-29-' + APC.lang() + '.ics', cal = $('cal'), alt = $('cal-alt');
    if (!cal || !alt) return;
    if (android) {
      cal.href = gcalUrl(); cal.target = '_blank'; cal.rel = 'noopener';
      alt.href = ics; alt.removeAttribute('target');
      alt.querySelector('[lang="ro"]').textContent = 'sau descărcați fișierul .ics';
      alt.querySelector('[lang="ru"]').textContent = 'или скачать файл .ics';
    } else { cal.href = ics; alt.href = gcalUrl(); }
  }
  calendar();


  // --- my apartment: exact monthly dues + where the money goes
  // rates come from data/bani.json (one source: _data/bani.json); these are only the fallback while it loads
  var APTS = {}, RATE = 2.70, IMGFL = 1.00;
  // per person, from the IMGFL invoice of August 2026 (HG nr. 281/2024 pct. 87, 94); radio is per unit and optional
  var LIFT = 24.15, DESEURI = 17.50, RADIO = 8.46;
  // fondul de reparație, curățenie și întreținere, contabilitate, fondul de rezervă, neprevăzute
  var PARTS = [1.35, 0.96, 0.24, 0.10, 0.05], PER100 = [50, 35, 9, 4, 2];
  function rates(b) {
    if (!b || !b.tarif_asociatie) return;
    RATE = b.tarif_asociatie; IMGFL = b.tarif_imgfl; RADIO = b.radio;
    (b.pe_persoana || []).forEach(function (p) { if (p.id === 'lift') LIFT = p.lei; if (p.id === 'deseuri') DESEURI = p.lei; });
    PARTS = b.componente.map(function (c) { return c.lei_m2; });
    PER100 = b.componente.map(function (c) { return c.din_100; });
  }
  var apIn = $('ap'), m2In = $('m2'), persIn = $('pers'), out = $('dues-out'), norm = APC.apKey, pick = function () {};
  function line(cls, text) { var p = document.createElement('p'); p.className = cls; p.textContent = text; return p; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function count(el) { var n = parseInt(el.value, 10); return n >= 0 && n <= 30 ? n : null; }
  function bill(rows) {
    var ul = document.createElement('ul'); ul.className = 'bill';
    rows.forEach(function (r) {
      var li = document.createElement('li'), l = document.createElement('span'), v = document.createElement('span');
      l.textContent = r[0];
      if (r[1]) { var g = document.createElement('span'); g.className = 'grp'; g.textContent = r[1]; l.appendChild(g); }
      v.className = 'val'; v.textContent = fmt(r[2]) + t(' lei', ' лей');
      li.appendChild(l); li.appendChild(v); ul.appendChild(li);
    });
    return ul;
  }
  // split an amount into the budget parts, in whole bani, so the parts always add up to the amount
  function bani(total) {
    var c = Math.round(total * 100), raw = PARTS.map(function (p) { return c * p / RATE; });
    var fl = raw.map(Math.floor), left = c - fl.reduce(function (s, x) { return s + x; }, 0);
    raw.map(function (x, i) { return [x - fl[i], i]; }).sort(function (a, b) { return b[0] - a[0]; })
      .slice(0, left).forEach(function (x) { fl[x[1]]++; });
    return fl.map(function (x) { return x / 100; });
  }
  // on a wide screen the breakdown starts open; on a phone it is one tap away
  if ($('money') && window.matchMedia && matchMedia('(min-width: 701px)').matches) $('money').open = true;
  function money(total) {
    var sub = $('money-sub'), items = document.querySelectorAll('#money-list .val');
    if (total) {
      sub.textContent = t('Din cei ' + fmt(total) + ' lei pe lună plătiți asociației:', 'Из ' + fmt(total) + ' лей в месяц, уплачиваемых ассоциации:');
      var parts = bani(total);
      each(items, function (el, i) { el.textContent = fmt(parts[i]) + t(' lei', ' лей'); });
    } else {
      sub.textContent = t('Din fiecare 100 lei plătiți asociației:', 'Из каждых 100 лей, уплаченных ассоциации:');
      each(items, function (el, i) { el.textContent = PER100[i] + t(' lei', ' лей'); });
    }
  }
  function render() {
    var raw = apIn.value.trim(), key = norm(raw), a = APTS[key], m2 = parseFloat(String(m2In.value).replace(',', '.'));
    out.innerHTML = ''; pick();
    var area = null, who = null;
    if (raw) {
      if (!a) {
        if (!Object.keys(APTS).length) return;
        out.appendChild(line('err', t('Nu am găsit apartamentul „' + raw + '”. Verificați numărul: de la 1 la 216; unele au literă, de exemplu 24a.', 'Квартира «' + raw + '» не найдена. Проверьте номер: от 1 до 216; у некоторых есть буква, например 24a.')));
        facadeSc = 0; drawFacade(); facadeLabel(); money(0); return;
      }
      area = a.m2; facadeSc = a.sc;
      who = t('Apartamentul ' + a.ap + ' · scara ' + a.sc + ' · ' + fmt(a.m2) + ' m²', 'Квартира ' + a.ap + ' · подъезд ' + a.sc + ' · ' + fmt(a.m2) + ' м²');
      APC.store.set('apc-ap', a.ap);
    } else if (m2 > 0) {
      area = m2; facadeSc = 0;
      who = t('Pentru ' + fmt(m2) + ' m²', 'Для ' + fmt(m2) + ' м²');
    } else {
      facadeSc = 0;
    }
    drawFacade(); facadeLabel();
    if (area === null) {
      out.appendChild(line('', t('Cotizația din bugetul aprobat pentru 2026 și 2027 este de 3,70 lei pe m² pe lună: 2,70 lei asociației și 1,00 lei către IMGFL. La ea se adaugă ascensorul și deșeurile, care se plătesc pe persoană. Introduceți numărul apartamentului ca să vedeți suma exactă.', 'Взнос по бюджету, утверждённому на 2026 и 2027 годы, — 3,70 лей за м² в месяц: 2,70 лей ассоциации и 1,00 лей IMGFL. К нему добавляются лифт и вывоз отходов, которые оплачиваются за каждого человека. Введите номер квартиры, чтобы увидеть точную сумму.')));
      money(0); return;
    }
    var apc = r2(area * RATE), im = r2(area * IMGFL), byArea = r2(apc + im);
    var n = count(persIn);
    out.appendChild(line('who', who));
    var big = line('big', '');
    var small = document.createElement('small');
    if (n === null) {
      big.textContent = fmt(byArea) + t(' lei ', ' лей ');
      small.textContent = t('pe lună, după suprafață', 'в месяц, по площади');
      big.appendChild(small); out.appendChild(big);
      out.appendChild(line('split', t(fmt(apc) + ' lei asociației + ' + fmt(im) + ' lei IMGFL', fmt(apc) + ' лей ассоциации + ' + fmt(im) + ' лей IMGFL')));
      out.appendChild(line('plus', t('+ ' + fmt(LIFT + DESEURI) + ' lei pentru fiecare persoană (ascensor ' + fmt(LIFT) + ' + deșeuri ' + fmt(DESEURI) + ')',
        '+ ' + fmt(LIFT + DESEURI) + ' лей за каждого человека (лифт ' + fmt(LIFT) + ' + отходы ' + fmt(DESEURI) + ')')));
      out.appendChild(line('hint', t('Introduceți numărul de persoane ca să vedeți totalul.', 'Введите число жильцов, чтобы увидеть итог.')));
    } else {
      var lift = r2(n * LIFT), des = r2(n * DESEURI);
      big.textContent = fmt(r2(byArea + lift + des)) + t(' lei ', ' лей ');
      small.textContent = t('pe lună', 'в месяц');
      big.appendChild(small); out.appendChild(big);
      out.appendChild(bill([
        [t('Asociația', 'Ассоциация'), t('după suprafață, ' + fmt(RATE) + ' lei/m²', 'по площади, ' + fmt(RATE) + ' лей/м²'), apc],
        ['IMGFL', t('după suprafață, ' + fmt(IMGFL) + ' lei/m²', 'по площади, ' + fmt(IMGFL) + ' лей/м²'), im],
        [t('Ascensor', 'Лифт'), t('după persoane, ' + n + ' × ' + fmt(LIFT) + ' lei', 'по числу жильцов, ' + n + ' × ' + fmt(LIFT) + ' лей'), lift],
        [t('Deșeuri', 'Отходы'), t('după persoane, ' + n + ' × ' + fmt(DESEURI) + ' lei', 'по числу жильцов, ' + n + ' × ' + fmt(DESEURI) + ' лей'), des]
      ]));
      out.appendChild(line('hint', t('Radio: + ' + fmt(RADIO) + ' lei, dacă aveți punct de radio.', 'Радио: + ' + fmt(RADIO) + ' лей, если у вас есть радиоточка.')));
      out.appendChild(line('hint', t('Ascensorul, deșeurile și cei ' + fmt(IMGFL) + ' lei/m² IMGFL sunt pe factura IMGFL și acum; nou este partea asociației.',
        'Лифт, отходы и ' + fmt(IMGFL) + ' лей/м² IMGFL есть в счёте IMGFL и сейчас; новое — только часть ассоциации.')));
    }
    money(apc);
  }
  apIn.addEventListener('input', function () { if (apIn.value) m2In.value = ''; render(); });
  m2In.addEventListener('input', function () { if (m2In.value) apIn.value = ''; render(); });
  persIn.addEventListener('input', render);
  fetch('data/bani.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (b) { rates(b); render(); }).catch(function () {});
  fetch('data/apartamente.csv', { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (txt) {
    var rows = txt.trim().split(/\r?\n/), head = rows.shift().split(',');
    rows.forEach(function (l) {
      var c = l.split(','), o = {};
      head.forEach(function (h, i) { o[h.trim()] = (c[i] || '').trim(); });
      if (o.apartament) APTS[norm(o.apartament)] = { ap: o.apartament, sc: parseInt(o.scara, 10), m2: parseFloat(o.suprafata_m2) };
    });
    pick = APC.apPicker(apIn, $('ap-pick'), function (k) { return !!APTS[k]; });
    var saved = APC.store.get('apc-ap');
    if (saved && !apIn.value) apIn.value = saved;
    render();
  }).catch(function () {});

  // --- Viber: QR codes are images (assets/qr-*.svg), always shown on computers and on demand on phones
  function qrLabels() {
    each(document.querySelectorAll('.qr-toggle'), function (b) {
      var open = $(b.getAttribute('data-card')).classList.contains('show-qr');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.querySelector('[lang="ro"]').textContent = open ? 'Ascundeți codul QR' : 'Arătați codul QR';
      b.querySelector('[lang="ru"]').textContent = open ? 'Скрыть QR-код' : 'Показать QR-код';
    });
  }
  each(document.querySelectorAll('.qr-toggle'), function (b) {
    b.addEventListener('click', function () { $(b.getAttribute('data-card')).classList.toggle('show-qr'); qrLabels(); });
  });
  var SHARE_URL = 'https://apc-deleanu3.github.io/#viber';   // + ?lang=ru when the page is in Russian (APC.shareUrl)
  $('share').addEventListener('click', function () {
    var status = $('share-status'), text = t('Canalele Viber oficiale ale blocului de pe str. Liviu Deleanu 3:', 'Официальные каналы Viber дома по ул. Ливиу Деляну 3:');
    if (navigator.share) { navigator.share({ title: 'APC Deleanu 3', text: text, url: APC.shareUrl(SHARE_URL) }).catch(function () {}); return; }
    var done = function () { status.textContent = t('Linkul a fost copiat. Lipiți-l într-un mesaj către vecin.', 'Ссылка скопирована. Вставьте её в сообщение соседу.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text + ' ' + APC.shareUrl(SHARE_URL)).then(done, function () { status.textContent = APC.shareUrl(SHARE_URL); }); }
    else { status.textContent = APC.shareUrl(SHARE_URL); }
  });

  // --- approved works come from data/reparatii.json
  var STAGE = { aprobata: ['aprobată', 'утверждена'], executie: ['în execuție', 'выполняется'], finalizata: ['finalizată', 'завершена'] };
  var works = [];
  function drawWorks() {
    var ul = $('rep-list'); ul.innerHTML = '';
    works.forEach(function (w) {
      var li = document.createElement('li'), left = document.createElement('span'), info = document.createElement('span'), sum = document.createElement('span');
      left.textContent = t(w.denumire, w.denumire_ru || w.denumire);
      var bits = [], st = STAGE[w.stare];
      if (st) bits.push(t(st[0], st[1]));
      bits.push(w.scara ? t('scara ' + w.scara, 'подъезд ' + w.scara) : t('tot blocul', 'весь дом'));
      if (w.sursa) bits.push(t(w.sursa, w.sursa_ru || w.sursa));
      if (w.hotarare) bits.push(t(w.hotarare, w.hotarare_ru || w.hotarare));
      info.className = 'scope'; info.textContent = bits.join(' · '); left.appendChild(info);
      sum.className = 'sum'; sum.textContent = w.cost_lei ? fmt(w.cost_lei) + t(' lei', ' лей') : '';
      li.appendChild(left); li.appendChild(sum); ul.appendChild(li);
    });
  }
  fetch('data/reparatii.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
    works = d.lucrari || []; if (!works.length) return;
    each(document.querySelectorAll('.rep-n'), function (el) { el.textContent = works.length; });
    drawWorks(); APC.onLang(drawWorks);
    $('rep-none').hidden = true; $('rep-some').hidden = false;
  }).catch(function () {});

  // texts built in JS follow the language switch
  APC.onLang(function () { countdown(); calendar(); render(); qrLabels(); $('share-status').textContent = ''; apIn.placeholder = t('ex. 45', 'напр. 45'); persIn.placeholder = t('ex. 2', 'напр. 2'); });
  apIn.placeholder = t('ex. 45', 'напр. 45'); persIn.placeholder = t('ex. 2', 'напр. 2');
})();
