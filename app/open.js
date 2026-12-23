/* 잡드림 「앱 여는 화면」
   - 직원용(staff)은 휴대폰 앱처럼 홈 화면에 추가해서 써요. 휴대폰의 인터넷 창이나 카카오톡에서 열면 추가 안내만 보여 주고, 홈 화면의 그림으로 열어야 출퇴근 화면이 나와요.
   - 고객사용(client)은 브라우저에서 웹으로 바로 봐요.
   - 개인 링크의 값은 이 파일에 없어요. 주소의 # 뒤에서 읽어요. # 뒤의 값은 깃허브 서버로 가지 않아요.
   - 직원용만 이 휴대폰에 값을 저장해요. 고객사용은 여러 사람이 쓰는 PC일 수 있어서 저장하지 않아요.
   - 값을 보내는 곳은 아래 APP 한 곳뿐이에요. */
(function () {
  'use strict';
  var APP = 'https://script.google.com/macros/s/AKfycbzLznCPo6si7pi8mpVodviPcAUBpLpqorUnt9SLtoC2gd7XSkSPnR3J572It5dp-DaY/exec';
  var D = document, W = window, $ = function (i) { return D.getElementById(i); };
  var kind = D.documentElement.getAttribute('data-app'), KEY = kind === 'client' ? 'co' : 'k', NAME = D.title;
  var STAFF = kind === 'staff', LAST = 'jd-open-staff', HOME = 'jd-home-staff', SHUT = 'jd-bar-' + kind;
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua), phone = ios || android, kakao = /KAKAOTALK/i.test(ua);
  var inapp = kakao || /NAVER\(|Instagram|FBAN|FBAV|Line\//.test(ua), samsung = /SamsungBrowser/.test(ua);
  var naver = /NAVER\(/.test(ua);
  var ask = null, now = '', timer = 0, once = false, added = false;

  /* 홈 화면의 그림으로 열었는지 (주소창이 없는지) */
  function home() { return navigator.standalone === true || W.matchMedia('(display-mode: standalone)').matches || W.matchMedia('(display-mode: fullscreen)').matches; }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function pick(s) { var m = new RegExp('[?#&]' + KEY + '=([0-9A-Za-z]{4,64})(?![0-9A-Za-z])').exec(String(s || '')); return m ? m[1] : ''; }
  function show(id, on) { $(id).hidden = !on; }

  /* 다른 사이트가 이 화면을 몰래 끼워 넣으면 앱을 열지 않아요 */
  if (W.top !== W.self) { show('wait', false); show('framed', true); return; }

  function code() {
    var c = pick(location.hash), h = home();
    if (!c && (c = pick(location.search))) history.replaceState(null, '', location.pathname + '#' + KEY + '=' + c);
    if (!STAFF) return c;
    if (c) { put(LAST, c); if (h) put(HOME, c); return c; }
    c = h ? get(HOME) || get(LAST) : get(LAST);
    if (h && c) put(HOME, c);
    return /^[0-9A-Za-z]{4,64}$/.test(c) ? c : '';
  }
  function open() {
    var old = D.querySelector('#box iframe'), gate;
    if (old) old.remove();
    clearTimeout(timer); now = code(); gate = STAFF && phone && !home() && !once;
    show('slow', false); show('need', !now); show('gate', !!now && gate); show('wait', !!now && !gate); bar();
    if (!now) return;
    if (gate) { guide(); return; }
    var f = D.createElement('iframe');
    f.title = NAME + ' 화면';
    f.setAttribute('allow', 'geolocation *; clipboard-write *');
    f.referrerPolicy = 'no-referrer';
    f.onload = function () { clearTimeout(timer); show('wait', false); show('slow', false); };
    f.src = APP + '?' + KEY + '=' + encodeURIComponent(now);
    $('box').appendChild(f);
    timer = setTimeout(function () { show('wait', false); show('slow', true); }, 25000);
  }

  /* 고객사용은 PC에서 즐겨찾기 안내 한 줄만 */
  function bar() {
    $('barP').textContent = (/Mac/.test(ua) ? 'command와' : 'Ctrl과') + ' D를 함께 누르면 즐겨찾기에 넣을 수 있어요.';
    show('bar', !STAFF && !phone && !!now && !(+get(SHUT) > Date.now()));
  }

  /* 직원용: 홈 화면에 추가하기 안내 */
  function guide() {
    var share = '<svg viewBox="0 0 24 24" fill="none" stroke="#0b3d91" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
    /* 메뉴 버튼이 화면의 어디에 있는지 작은 휴대폰 그림으로 보여 줘요. (x, y)가 그 자리예요 */
    function spot(x, y, icon) {
      return '<svg class="spot" viewBox="0 0 150 96" role="img" aria-label="메뉴 버튼의 자리를 보여 주는 그림"><rect x="3" y="3" width="54" height="90" rx="9" fill="#fff" stroke="#55637a" stroke-width="3"/><path d="M12 28h36M12 40h36M12 52h24" stroke="#d5deeb" stroke-width="5" stroke-linecap="round"/><circle cx="' + x + '" cy="' + y + '" r="8" fill="#0b3d91"/><path d="M' + (x + 11) + ' ' + y + 'L88 48" stroke="#0b3d91" stroke-width="2.5" stroke-dasharray="4 4"/><rect x="88" y="21" width="54" height="54" rx="12" fill="#e6eeff" stroke="#0b3d91" stroke-width="2.5"/>' + icon + '</svg>';
    }
    var dots = '<g fill="#0b3d91"><circle cx="115" cy="35" r="4"/><circle cx="115" cy="48" r="4"/><circle cx="115" cy="61" r="4"/></g>';
    var rows = '<path d="M102 37h26M102 48h26M102 59h26" stroke="#0b3d91" stroke-width="4" stroke-linecap="round"/>';
    /* 삼성 휴대폰 등은 새로 설치한 앱의 그림을 앱 목록에만 넣기도 해요 */
    var find = ['홈 화면의 빈 곳을 손가락으로 <b>아래에서 위로</b> 쓸어 올려요. 앱이 모두 나와요.<svg class="spot" viewBox="0 0 150 96" role="img" aria-label="휴대폰 화면을 아래에서 위로 쓸어 올리는 그림"><rect x="3" y="3" width="54" height="90" rx="9" fill="#fff" stroke="#55637a" stroke-width="3"/><path d="M30 78V26M18 39l12-13 12 13" fill="none" stroke="#0b3d91" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>', '「' + NAME + '」 그림을 찾아 <b>길게</b> 눌러요.', '「홈 화면에 추가」를 눌러요.'];
    var L = [], t = '홈 화면에 추가하기', d = '「' + NAME + '」은 휴대폰 홈 화면에 추가해서 써요.', go = '', p = '이미 추가했으면 이 창을 닫고, 홈 화면의 「' + NAME + '」 그림을 눌러 열어 주세요.';
    if (added) { t = '홈 화면에 추가했어요'; d = '이 창을 닫고, 홈 화면의 「' + NAME + '」 그림을 눌러 열어 주세요.' + (android ? ' 그림이 없으면 아래 순서로 찾아요.' : ''); p = ''; if (android) L = find; }
    else if (inapp) {
      /* 네이버 앱과 카카오톡 안에서는 앱처럼 설치할 수 없어요. 여기서 만든 바로가기는 다시 그 앱 안에서 열려요 */
      t = '먼저 인터넷 앱으로 열어 주세요'; d = '여기서는 홈 화면에 추가할 수 없어요.';
      if (kakao) { go = '인터넷 앱으로 열기'; L = ['아래 「인터넷 앱으로 열기」를 눌러요.', '새로 열린 화면에서 안내대로 추가해요.']; }
      else if (android) { t = '먼저 크롬으로 열어 주세요'; go = '크롬으로 열기'; L = ['아래 파란 「크롬으로 열기」를 눌러요.', '새로 열린 크롬 화면에서 안내대로 추가해요.']; }
      else { t = '먼저 사파리로 열어 주세요'; go = '링크 복사하기'; L = ['아래 파란 「링크 복사하기」를 눌러요.', '홈 화면에서 나침반 그림의 「Safari」(사파리)를 열어요.', '주소를 쓰는 칸을 길게 눌러 「붙여넣기」를 눌러요.', '열린 화면에서 안내대로 추가해요.']; }
      if (naver) p = '네이버 앱에서 추가한 「' + NAME + '」 그림은 지워 주세요. 그 그림을 누르면 이 화면이 다시 나와요.';
    } else if (ios) L = ['공유 버튼 ' + share + ' 을 눌러요. 화면 아래나 위에 있어요. 안 보이면 점 세 개(···)를 먼저 눌러요.', '아래로 내려서 「홈 화면에 추가」를 눌러요.', '오른쪽 위 「추가」를 눌러요.'];
    else if (ask) { go = '홈 화면에 추가'; L = ['아래 「홈 화면에 추가」를 눌러요.', '물어보는 창에서 「설치」를 눌러요.']; }
    else if (samsung) L = ['화면 <b>오른쪽 아래</b> 끝에 있는 <b>줄 세 개</b> 버튼을 눌러요.' + spot(48, 84, rows), '「현재 페이지 추가」를 눌러요.', '「홈 화면」을 누르고 「추가」를 눌러요.'];
    else L = ['화면 <b>오른쪽 위</b> 끝에 있는 <b>점 세 개</b> 버튼을 눌러요.' + spot(48, 13, dots), '「홈 화면에 추가」를 눌러요.', '「설치」를 눌러요. 「바로가기 만들기」는 누르지 않아요.'];
    if (android && !inapp && !added) p += ' 그림이 없으면 홈 화면을 아래에서 위로 쓸어 올려 앱 목록에서 찾아 주세요.';
    $('gateT').textContent = t; $('gateD').textContent = d; $('gateP').textContent = p;
    $('gateL').innerHTML = L.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    $('gateGo').textContent = go;
    show('gateGo', !!go); show('gateL', !!L.length); show('gateP', !!p); show('gateS', !added); show('gateCopy', inapp && android);
  }

  $('barX').onclick = function () { put(SHUT, String(Date.now() + 365 * 864e5)); show('bar', false); };
  $('gateOnce').onclick = function () { once = true; open(); };
  function link() { return location.origin + location.pathname + '#' + KEY + '=' + now; }
  function copy(b) {
    function say(ok) { b.textContent = ok ? (android ? '복사했어요. 크롬의 주소 칸에 붙여 넣어 주세요' : '복사했어요') : '복사하지 못했어요. 전화해 주세요'; }
    function old() { var i = D.createElement('textarea'), ok = false; i.value = link(); i.readOnly = true; D.body.appendChild(i); i.select(); i.setSelectionRange(0, 999); try { ok = D.execCommand('copy'); } catch (e) {} i.remove(); say(ok); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link()).then(function () { say(true); }, old); else old();
  }
  $('gateCopy').onclick = function () { copy(this); };
  $('gateGo').onclick = function () {
    if (kakao) { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(link()); return; }
    /* 크롬 앱을 바로 열어요. 개인 값은 이 휴대폰의 크롬에만 전해지고 인터넷으로 나가지 않아요 */
    if (inapp && android) { location.href = 'intent://' + link().replace(/^https:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end'; return; }
    if (inapp) { copy(this); return; }
    if (ask) { var a = ask; ask = null; a.prompt(); guide(); }
  };
  $('re').onclick = open;
  $('needF').onsubmit = function (e) {
    e.preventDefault();
    var c = pick($('link').value.trim());
    show('linkE', !c);
    if (!c) { $('link').focus(); return; }
    $('link').value = ''; history.replaceState(null, '', location.pathname + '#' + KEY + '=' + c); open();
  };
  W.addEventListener('hashchange', open);

  if (STAFF) {
    W.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ask = e; added = false; guide(); });
    W.addEventListener('appinstalled', function () { ask = null; added = true; if (now) put(HOME, now); guide(); });
    /* 아이폰은 설치 파일(manifest)을 읽으면 # 뒤의 값 없이 저장할 수 있어서, 아이폰에는 넣지 않아요 */
    if (!ios) { var l = D.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.json'; D.head.appendChild(l); }
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  /* 안쪽 앱과 주고받기 (웹앱 채팅이 드림, 앱 판 2026-12-23b부터 꼭 필요해요. 없으면 앱이 화면을 가려요)
     - 번호와 글자 크기, 고객사가 체크한 「30일 동안 기억」만 이 기기에 저장해요. 성명과 기록은 오지 않아요.
     - 우리가 연 앱에서 온 글만 받아요. 정한 이름이 아니면 저장하지 않아요. */
  var MINE = kind === 'client' ? ['jdc-keep-'] : ['jd-pin-', 'jd-fs-'];
  function inner(w) { var f = D.querySelector('#box iframe'); for (var i = 0; f && w && i < 5; i++) { if (w === f.contentWindow) return true; if (w === w.parent) return false; w = w.parent; } return false; }
  function okKey(k) { return !!now && MINE.some(function (p) { return k === p + now; }); }
  W.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || !d.jd || !/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin) || !inner(e.source)) return;
    try {
      if (d.jd === 'hello') {
        var mem = {};
        MINE.forEach(function (p) { try { var v = localStorage.getItem(p + now); if (v !== null) mem[p + now] = v; } catch (x) {} });
        e.source.postMessage({ jd: 'ok', mem: mem }, e.origin);
      } else if (d.jd === 'set' && okKey(d.k) && String(d.v).length < 200) localStorage.setItem(d.k, String(d.v));
      else if (d.jd === 'del' && okKey(d.k)) localStorage.removeItem(d.k);
      else if (d.jd === 'reload') open();
      else if (d.jd === 'tel' && /^[0-9+]{5,15}$/.test(d.to)) location.href = 'tel:' + d.to;
    } catch (x) {}
  });

  open();
})();
