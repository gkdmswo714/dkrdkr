/* ------------------------------------------------------------
 * 커스텀 커서: 파란 ✕ (28px)
 * pointer: fine 기기(마우스)에서만 켜짐. 터치 기기는 기본 동작.
 * 흰 테두리 + 파란 ✕ 라서 흰 배경, 파란 배경 어디서든 보임.
 * ---------------------------------------------------------- */
(function () {
  'use strict';
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const HOVER_SEL = 'a, button, input, label, [role="slider"], [data-hover], .row, .frow';

  document.documentElement.classList.add('has-cursor');

  const el = document.createElement('div');
  el.id = 'cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<svg viewBox="0 0 28 28" width="28" height="28">' +
      '<path d="M6 6 L22 22 M22 6 L6 22" stroke="#ffffff" stroke-width="5" stroke-linecap="square" fill="none"/>' +
      '<path d="M6 6 L22 22 M22 6 L6 22" stroke="#000000" stroke-width="2.4" stroke-linecap="square" fill="none"/>' +
    '</svg>';

  function mount() { document.body.appendChild(el); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  let x = -100, y = -100, queued = false;
  function paint() {
    queued = false;
    el.style.transform = `translate3d(${x - 14}px, ${y - 14}px, 0)`;
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    el.classList.add('is-visible');
    if (!queued) { queued = true; requestAnimationFrame(paint); }
  }, { passive: true });

  document.addEventListener('mouseover', (e) => {
    el.classList.toggle('is-hover', !!e.target.closest?.(HOVER_SEL));
  });
  document.addEventListener('mouseleave', () => el.classList.remove('is-visible'));
  window.addEventListener('mousedown', () => el.classList.add('is-down'));
  window.addEventListener('mouseup', () => el.classList.remove('is-down'));
})();
