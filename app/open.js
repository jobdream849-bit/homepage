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
    var L = [], t = '홈 화면에 추가하기', d = '「' + NAME + '」은 휴대폰 홈 화면에 추가해서 써요.', go = '', p = '이미 추가했으면 이 창을 닫고, 홈 화면의 「' + NAME + '」 그림을 눌러 열어 주세요.';
    if (added) { t = '홈 화면에 추가했어요'; d = '이 창을 닫고, 홈 화면의 「' + NAME + '」 그림을 눌러 열어 주세요.'; p = ''; }
    else if (inapp) {
      t = '먼저 인터넷 앱으로 열어 주세요'; d = '여기서는 홈 화면에 추가할 수 없어요.';
      go = kakao ? '인터넷 앱으로 열기' : '';
      L = kakao ? ['아래 「인터넷 앱으로 열기」를 눌러요.', '새로 열린 화면에서 안내대로 추가해요.'] : ['화면의 메뉴 버튼을 눌러요.', '「다른 브라우저로 열기」를 눌러요.', '새로 열린 화면에서 안내대로 추가해요.'];
    } else if (ios) L = ['공유 버튼 ' + share + ' 을 눌러요. 화면 아래나 위에 있어요.', '아래로 내려서 「홈 화면에 추가」를 눌러요.', '오른쪽 위 「추가」를 눌러요.'];
    else if (ask) { go = '홈 화면에 추가'; L = ['아래 「홈 화면에 추가」를 눌러요.', '물어보는 창에서 「설치」를 눌러요.']; }
    else if (samsung) L = ['화면 아래의 메뉴 버튼(줄 세 개)을 눌러요.', '「현재 페이지 추가」를 눌러요.', '「홈 화면」을 누르고 「추가」를 눌러요.'];
    else L = ['화면 오른쪽 위의 메뉴 버튼(점 세 개)을 눌러요.', '「홈 화면에 추가」를 눌러요.', '「설치」를 눌러요. 「바로가기 만들기」는 누르지 않아요.'];
    $('gateT').textContent = t; $('gateD').textContent = d; $('gateP').textContent = p;
    $('gateL').innerHTML = L.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    $('gateGo').textContent = go;
    show('gateGo', !!go); show('gateL', !!L.length); show('gateP', !!p); show('gateS', !added);
  }

  $('barX').onclick = function () { put(SHUT, String(Date.now() + 365 * 864e5)); show('bar', false); };
  $('gateOnce').onclick = function () { once = true; open(); };
  $('gateGo').onclick = function () {
    if (kakao) { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.origin + location.pathname + '#' + KEY + '=' + now); return; }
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
