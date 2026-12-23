/* 잡드림 지원하기를 여는 화면. 구글 안내 띠가 보이지 않게 지원하기 웹앱을 이 화면 안에 넣어요.
   주소의 j(공고ID)와 s(올린 곳)만 웹앱에 넘겨요. 지원자가 적은 글과 파일은 이 화면을 거치지 않고 웹앱이 바로 받아요. */
(function () {
  'use strict';
  var APP = 'https://script.google.com/macros/s/AKfycbyU3W_nE-zcDhiqZy5yRYhM-79_-_MiRWF3JaDe5J6EdRq-3B4i8CzZvHQPKOLs2_gl/exec';
  var $ = function (i) { return document.getElementById(i); }, timer = 0;
  if (window.top !== window.self) { $('wait').hidden = true; $('framed').hidden = false; return; }
  var q = new URLSearchParams(location.search), j = q.get('j') || '', s = q.get('s') || '', a = [];
  if (/^[\w-]{1,24}$/.test(j)) a.push('j=' + j);
  if (/^[\w-]{1,20}$/.test(s)) a.push('s=' + s);
  var url = APP + (a.length ? '?' + a.join('&') : '');
  $('direct').href = url;
  function open() {
    var old = document.querySelector('#box iframe'); if (old) old.remove();
    clearTimeout(timer); $('slow').hidden = true; $('wait').hidden = false;
    var f = document.createElement('iframe');
    f.title = '잡드림 지원하기';
    f.referrerPolicy = 'no-referrer';
    f.onload = function () { clearTimeout(timer); $('wait').hidden = true; $('slow').hidden = true; };
    f.src = url;
    $('box').appendChild(f);
    timer = setTimeout(function () { $('wait').hidden = true; $('slow').hidden = false; }, 25000);
  }
  $('re').onclick = open;
  open();
})();
