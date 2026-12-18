// Copyright 2026 Tucano contributors.
//
// Tucano invite links: <page>#/<room id or alias>?via=<server>&name=<name>
// Everything is read from the part after "#", which browsers never send to any
// server, and written into the page as plain text (textContent), never as HTML.
// Links only ever point at tucano://, GitHub releases or matrix.to.

(function () {
  'use strict';

  // Never inside someone else's page (clickjacking)
  if (window.top !== window.self) {
    document.body.textContent = '';
    return;
  }

  var pt = /^pt\b/i.test(navigator.language || '');
  var T = pt
    ? {
        invited: 'Você foi convidado para',
        note: 'O nome vem do link. O Tucano mostra o nome verdadeiro antes de você entrar.',
        open: 'Abrir no Tucano',
        openHint: 'Abre o Tucano direto no convite. Lá você entra ou pede para entrar.',
        openHintLinux: 'No Linux, abra o Tucano e cole este endereço em "Join with Address": ',
        noApp: 'Não tem o Tucano?',
        windows: 'Baixar para Windows',
        linux: 'Baixar para Linux',
        afterInstall: 'Depois de instalar e entrar na sua conta, volte aqui e clique em "Abrir no Tucano".',
        other: 'Usar outro app Matrix',
        broken: 'Este link de convite está incompleto ou inválido. Peça um novo para quem te convidou.',
        footer: 'Tucano é um app de chat com chamadas e compartilhamento de tela, feito sobre o Matrix.',
        title: 'Convite do Tucano',
      }
    : {
        invited: "You're invited to",
        note: 'The name comes from the link. Tucano shows the real name before you join.',
        open: 'Open in Tucano',
        openHint: 'Opens Tucano at the invite. Join or ask to join from there.',
        openHintLinux: 'On Linux, open Tucano and paste this address in "Join with Address": ',
        noApp: "Don't have Tucano?",
        windows: 'Download for Windows',
        linux: 'Download for Linux',
        afterInstall: 'After installing and signing in, come back here and click "Open in Tucano".',
        other: 'Use another Matrix app',
        broken: 'This invite link is incomplete or invalid. Ask whoever invited you for a new one.',
        footer: 'Tucano is a chat app with calls and screen sharing, built on Matrix.',
        title: 'Tucano invite',
      };

  var $ = function (id) {
    return document.getElementById(id);
  };
  var setText = function (id, text) {
    $(id).textContent = text;
  };

  var ROOM = /^[!#][^\s/?#]{1,254}$/;
  var SERVER_NAME = /^[A-Za-z0-9.-]+(:\d{1,5})?$/;

  function parse() {
    var hash = window.location.hash.replace(/^#\/?/, '');
    if (!hash) return null;
    var q = hash.indexOf('?');
    var rawTarget = q === -1 ? hash : hash.slice(0, q);
    var target;
    try {
      target = decodeURIComponent(rawTarget);
    } catch (e) {
      return null;
    }
    if (!ROOM.test(target)) return null;
    var params = new URLSearchParams(q === -1 ? '' : hash.slice(q + 1));
    var via = params
      .getAll('via')
      .filter(function (s) {
        return SERVER_NAME.test(s);
      })
      .slice(0, 5);
    var name = (params.get('name') || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 100);
    return { target: target, via: via, name: name };
  }

  function viaQuery(via) {
    return via.length
      ? '?' +
          via
            .map(function (s) {
              return 'via=' + encodeURIComponent(s);
            })
            .join('&')
      : '';
  }

  // A pasted link that only differs after '#' doesn't reload the page by itself
  window.addEventListener('hashchange', function () {
    window.location.reload();
  });

  document.title = T.title;
  document.documentElement.lang = pt ? 'pt-BR' : 'en';
  setText('footer', T.footer);

  var invite = parse();
  if (!invite) {
    $('eyebrow').hidden = true;
    setText('broken', T.broken);
    $('broken').hidden = false;
    return;
  }

  setText('eyebrow', T.invited);
  setText('name', invite.name || invite.target);
  setText('address', invite.target);
  if (invite.name) setText('note', T.note);

  var ua = navigator.userAgent || '';
  var isWindows = /Windows/i.test(ua);
  var isLinux = /Linux/i.test(ua) && !/Android/i.test(ua);

  var open = $('open');
  open.textContent = T.open;
  open.href = 'tucano://join/' + encodeURIComponent(invite.target) + viaQuery(invite.via);
  setText('open-hint', isLinux ? T.openHintLinux + invite.target : T.openHint);

  setText('no-app', T.noApp);
  setText('download-windows', T.windows);
  setText('download-linux', T.linux);
  if (isWindows) $('download-windows').classList.add('recommended');
  if (isLinux) $('download-linux').classList.add('recommended');
  setText('after-install', T.afterInstall);

  var other = $('other-app');
  other.textContent = T.other;
  other.href = 'https://matrix.to/#/' + encodeURIComponent(invite.target) + viaQuery(invite.via);

  $('actions').hidden = false;
})();
