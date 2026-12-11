(function () {
  var objects = Array.prototype.slice.call(document.querySelectorAll('.object'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('.section'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var countEl = document.getElementById('count');
  var resetEl = document.getElementById('reset');
  var emptyEl = document.getElementById('empty');
  var total = objects.length;

  var state = { type: 'all', price: 'all', rooms: 'all' };

  function inBand(el, band) {
    if (band === 'all') return true;
    var deal = el.getAttribute('data-deal');
    if (band === 'rent') return deal === 'rent';
    if (deal !== 'sale') return false;
    var price = parseInt(el.getAttribute('data-price'), 10) || 0;
    if (band === 'to1') return price <= 1000000;
    if (band === '1to2') return price > 1000000 && price <= 2000000;
    if (band === '2to5') return price > 2000000 && price <= 5000000;
    return true;
  }

  function matches(el) {
    if (state.type !== 'all' && el.getAttribute('data-section') !== state.type) return false;
    if (!inBand(el, state.price)) return false;
    if (state.rooms !== 'all') {
      var rooms = parseInt(el.getAttribute('data-rooms'), 10);
      if (!rooms) return false;
      if (state.rooms === '3') return rooms >= 3;
      return String(rooms) === state.rooms;
    }
    return true;
  }

  function plural(n) {
    var tail = n % 100;
    if (tail >= 11 && tail <= 14) return 'объектов';
    var last = n % 10;
    if (last === 1) return 'объект';
    if (last >= 2 && last <= 4) return 'объекта';
    return 'объектов';
  }

  function render() {
    var shown = 0;
    objects.forEach(function (el) {
      var ok = matches(el);
      el.hidden = !ok;
      if (ok) shown++;
    });
    sections.forEach(function (sec) {
      var visible = sec.querySelectorAll('.object:not([hidden])').length;
      sec.hidden = visible === 0;
    });
    var filtered = state.type !== 'all' || state.price !== 'all' || state.rooms !== 'all';
    if (filtered) {
      countEl.textContent = 'Подходит объектов: ' + shown + ' из ' + total;
    } else {
      countEl.textContent = 'В каталоге ' + total + ' ' + plural(total);
    }
    resetEl.hidden = !filtered;
    emptyEl.hidden = shown !== 0;
    chips.forEach(function (c) {
      var on = state[c.getAttribute('data-group')] === c.getAttribute('data-value');
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      state[chip.getAttribute('data-group')] = chip.getAttribute('data-value');
      render();
    });
  });

  resetEl.addEventListener('click', function () {
    state = { type: 'all', price: 'all', rooms: 'all' };
    render();
  });

  render();

  // Просмотр фотографий
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCount = document.getElementById('lb-count');
  var gallery = [];
  var index = 0;

  function openLb(list, i) {
    gallery = list;
    index = i;
    paint();
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function paint() {
    var item = gallery[index];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCount.textContent = (index + 1) + ' из ' + gallery.length;
  }

  function closeLb() {
    lb.hidden = true;
    document.body.style.overflow = '';
  }

  function step(delta) {
    if (!gallery.length) return;
    index = (index + delta + gallery.length) % gallery.length;
    paint();
  }

  document.querySelectorAll('.strip').forEach(function (strip) {
    var imgs = Array.prototype.slice.call(strip.querySelectorAll('img'));
    imgs.forEach(function (img, i) {
      img.addEventListener('click', function () {
        openLb(imgs.map(function (x) { return { src: x.src, alt: x.alt }; }), i);
      });
    });
  });

  document.getElementById('lb-close').addEventListener('click', closeLb);
  document.getElementById('lb-prev').addEventListener('click', function () { step(-1); });
  document.getElementById('lb-next').addEventListener('click', function () { step(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
})();
