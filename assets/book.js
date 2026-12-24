/* 見開き表示（広い画面だけ）。中身を2段組で横に流し、2ページずつめくる。
   view: 見える枠 / pages: 中身。狭い画面では何もせず、ふつうの縦1列のまま。
   見開き1枚に収まらない長いページは、めくらずに縦1列のスクロールにする（body.long）。
   pages の中に a[rel=prev] / a[rel=next] があれば、端まで来たときにそこへ進む。 */
function makeBook(view, pages, extra) {
  var wide = window.matchMedia('screen and (min-width:900px) and (min-height:560px)');
  var body = document.body, GAP = 56, cur = 0, total = 1, toEnd = false, anchor = null, queued = false;
  var bar = document.createElement('div');
  bar.className = 'book-bar';
  bar.innerHTML = '<div class="book-extra"></div><button type="button" class="book-prev">← 前へ</button><span class="book-no" role="status"></span><button type="button" class="book-next">次へ →</button>';
  body.appendChild(bar);
  if (extra) bar.firstChild.appendChild(extra);
  var prevB = bar.querySelector('.book-prev'), nextB = bar.querySelector('.book-next'), no = bar.querySelector('.book-no');
  function on() { return body.classList.contains('book'); }
  function long() { return body.classList.contains('long'); }
  function step() { return pages.clientWidth + GAP; }
  function link(rel) { return pages.querySelector('a[rel=' + rel + ']'); }
  function spreadOf(el) {
    var r = el.getClientRects()[0];
    return r ? Math.floor((r.left - pages.getBoundingClientRect().left + 4) / step()) : -1;
  }
  function paint() {
    pages.style.transform = on() && !long() ? 'translateX(' + -cur * step() + 'px)' : '';
    no.textContent = long() ? '↓ スクロール' : '見開き ' + (cur + 1) + ' / ' + total;
    prevB.disabled = cur === 0 && !link('prev');
    var last = cur >= total - 1 && link('next');
    nextB.textContent = last && last.dataset.label || '次へ →';
    nextB.disabled = cur >= total - 1 && !link('next');
  }
  function go(i) {
    cur = Math.max(0, Math.min(i, total - 1));
    // 画面の大きさが変わったときに戻る目印
    anchor = null;
    for (var a = pages.querySelectorAll('h2,h3,p,li,tr,.parts'), k = 0; k < a.length; k++) if (spreadOf(a[k]) >= cur) { anchor = a[k]; break; }
    paint();
  }
  function measure() { if (long()) { total = 1; cur = 0; } else if (on()) total = Math.max(1, Math.ceil((pages.scrollWidth + GAP - 8) / step())); }
  // 残りが少しだけ次の見開きにはみ出すときは、行間と余白（次に文字の大きさ）を少し詰めて、見開きを1つ減らす。
  // 詰めても減らないときは、元のゆったりした組み方に戻す
  function columns() { return Math.round((pages.scrollWidth + GAP) / ((pages.clientWidth + GAP) / 2)); }
  // ページの下端で文字が切れていないか
  function cut() {
    var end = pages.getBoundingClientRect().bottom + 3;
    return Array.prototype.some.call(pages.querySelectorAll('p,li,td,summary'), function (e) {
      if (e.checkVisibility && !e.checkVisibility()) return false; // 閉じた答えの中
      return Array.prototype.some.call(e.getClientRects(), function (r) { return r.bottom > end; });
    });
  }
  function fit() {
    var was = long(), top = view.scrollTop;
    squeeze();
    if (on() && !view.classList.contains('fit1') && columns() > 2) body.classList.add('long');
    if (was && long()) view.scrollTop = top;
  }
  function squeeze() {
    view.classList.remove('fit1', 'fit2');
    body.classList.remove('long');
    if (!on()) return;
    var c = columns();
    if (c < 3) return;
    var want = Math.ceil(c / 2) - 1;
    if (want > 1) return; // 長いページは詰めずにスクロールにする
    for (var k = 1; k <= 2; k++) {
      view.classList.add('fit' + k);
      if (Math.ceil(columns() / 2) <= want && !cut()) return;
    }
    view.classList.remove('fit1', 'fit2');
  }
  function update() { queued = false; if (!on()) return; measure(); go(cur); }
  function later() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  function turn(d) {
    if (!on()) return;
    measure();
    if (cur + d >= 0 && cur + d < total) return go(cur + d);
    var a = link(d < 0 ? 'prev' : 'next');
    if (a) { toEnd = d < 0; a.click(); }
  }
  function show(el) {
    if (!on()) return;
    if (long()) return el.scrollIntoView({ block: 'nearest' });
    measure();
    var i = spreadOf(el);
    if (i >= 0) go(i);
  }
  function resize() {
    var keep = anchor;
    body.classList.toggle('book', wide.matches);
    fit();
    if (!on()) return paint();
    measure();
    if (keep && keep.isConnected && spreadOf(keep) >= 0) go(spreadOf(keep)); else go(cur);
  }
  prevB.onclick = function () { turn(-1); };
  nextB.onclick = function () { turn(1); };
  new MutationObserver(function (list) {
    if (!on()) return;
    if (list.some(function (m) { return m.type === 'childList' && m.target === pages; })) {
      fit(); view.scrollTop = 0; measure(); go(toEnd ? total - 1 : 0); toEnd = false;
    } else if (list.some(function (m) { return m.attributeName === 'open'; })) {
      // 答えを開いて収まらなくなったら、詰めるかスクロールにして、開いたところを見せる
      var opened = list.filter(function (m) { return m.attributeName === 'open' && m.target.open; })[0];
      fit(); update();
      if (opened) show(opened.target);
    } else later();
  }).observe(pages, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden', 'class'] });
  new MutationObserver(function () { fit(); later(); }).observe(body, { attributes: true, attributeFilter: ['data-mode', 'data-hide-done'] });
  new ResizeObserver(resize).observe(view);
  document.addEventListener('book-refit', function () { fit(); later(); });
  wide.addEventListener('change', resize);
  window.addEventListener('beforeprint', function () { body.classList.remove('book'); paint(); });
  window.addEventListener('afterprint', resize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(); later(); });
  pages.addEventListener('focusin', function (e) { if (e.target !== pages) show(e.target); });
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || body.classList.contains('search-open')) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
    var d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (d && on() && !(long() && /^Page/.test(e.key))) { e.preventDefault(); turn(d); }
  });
  // ホイール・トラックパッド：ひと続きの操作で1回だけめくる
  var quiet = 0, busy = false;
  view.addEventListener('wheel', function (e) {
    if (!on() || long() || e.ctrlKey) return;
    var side = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    for (var n = e.target; side && n && n !== pages; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflowX !== 'visible') return;
    e.preventDefault();
    clearTimeout(quiet); quiet = setTimeout(function () { busy = false; }, 160);
    var v = side ? e.deltaX : e.deltaY;
    if (!busy && Math.abs(v) > 3) { busy = true; turn(v > 0 ? 1 : -1); }
  }, { passive: false });
  var sx = 0, sy = 0;
  view.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  view.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) turn(dx < 0 ? 1 : -1);
  }, { passive: true });
  resize();
  return { show: show, go: go, on: on };
}

/* 画面の表示を切り替えるボタン。設定はページを移っても続く。同じボタンを何か所に置いてもよい */
function viewToggle(cls, whenOn, whenOff) {
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'view-btn'; b.dataset.view = cls;
  function paint() {
    var on = document.body.classList.contains(cls);
    document.querySelectorAll('[data-view=' + cls + ']').forEach(function (x) { x.textContent = on ? whenOn : whenOff; });
  }
  if (!viewToggle[cls]) {
    viewToggle[cls] = true;
    try { if (localStorage.getItem(cls)) document.body.classList.add(cls); } catch (e) {}
  }
  b.addEventListener('click', function () {
    var on = document.body.classList.toggle(cls);
    document.querySelectorAll('.ja.seen').forEach(function (x) { x.classList.remove('seen'); });
    try { if (on) localStorage.setItem(cls, '1'); else localStorage.removeItem(cls); } catch (e) {}
    paint();
    document.dispatchEvent(new Event('book-refit'));
  });
  b.textContent = document.body.classList.contains(cls) ? whenOn : whenOff;
  return b;
}
function jaButton() { return viewToggle('hide-ja', '訳を出す', '訳を隠す'); }
function posButton() { return viewToggle('hide-pos', '品詞を出す', '品詞を消す'); }
function markButton() { return viewToggle('hide-marks', '記号を付ける', '記号を消す'); }
// 隠した訳は、押したものだけ見える
document.addEventListener('click', function (e) {
  var ja = document.body.classList.contains('hide-ja') && e.target.closest && e.target.closest('.ja');
  if (ja) ja.classList.toggle('seen');
});

/* 英文に記号を付ける：節 < >、句・副詞 ( )、動詞は波線。
   spec は空白を除いた英文に < > [ ] { } を入れたもの（assets/marks.js）。元の <mark> などはそのまま残す */
function markSentence(el, spec) {
  if (!spec) return;
  var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], i = 0, verb = false;
  while (walker.nextNode()) nodes.push(walker.currentNode);
  if (nodes.map(function (n) { return n.data; }).join('').replace(/[\s／]/g, '') !== spec.replace(/[<>\[\]{}]/g, '')) return;
  nodes.forEach(function (node, k) {
    var out = document.createDocumentFragment(), run = '';
    function flush() {
      if (!run) return;
      if (verb) { var u = document.createElement('u'); u.className = 'mk-v'; u.textContent = run; out.appendChild(u); }
      else out.appendChild(document.createTextNode(run));
      run = '';
    }
    function symbols(closing) {
      for (; i < spec.length && (closing ? '>]}' : '<>[]{}').indexOf(spec[i]) >= 0; i++) {
        var c = spec[i];
        flush();
        if (c === '{' || c === '}') { verb = c === '{'; continue; }
        var s = document.createElement('i');
        s.className = 'mk ' + (c === '<' || c === '>' ? 'mk-c' : 'mk-p');
        s.textContent = c === '[' ? '(' : c === ']' ? ')' : c;
        out.appendChild(s);
      }
    }
    for (var j = 0; j < node.data.length; j++) {
      var ch = node.data[j];
      if (/[\s／]/.test(ch)) { run += ch; continue; }
      symbols(false);
      run += ch; i++;
      symbols(true);
    }
    flush();
    node.parentNode.replaceChild(out, node);
  });
}
function markAll(root, id) {
  var list = window.MARKS && MARKS[id];
  if (list) root.querySelectorAll('.en').forEach(function (el, j) { markSentence(el, list[j]); });
}
