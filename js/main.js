/* main.js — NutriCalc shared utilities */
(function () {
  'use strict';

  const UNIT_KEY = 'nc-unit';

  /* ── GA4 helper ─────────────────────────────────────────── */
  window.gaEvent = function (name, params) {
    if (typeof gtag === 'function') gtag('event', name, params || {});
  };

  /* ── Unit preference ─────────────────────────────────────── */
  window.getUnit = function () { return localStorage.getItem(UNIT_KEY) || 'metric'; };
  window.setUnit = function (u) { localStorage.setItem(UNIT_KEY, u); };

  /* ── kg ↔ lbs helpers ────────────────────────────────────── */
  window.toKg  = function (val, unit) { return unit === 'imperial' ? val * 0.453592 : val; };
  window.toCm  = function (val, unit) { return unit === 'imperial' ? val * 2.54 : val; };
  window.fromKg = function (val, unit) { return unit === 'imperial' ? val / 0.453592 : val; };
  window.fromCm = function (val, unit) { return unit === 'imperial' ? val / 2.54 : val; };

  /* ── Format helpers ──────────────────────────────────────── */
  window.fmt0 = function (n) { return isNaN(n) ? '0' : Math.round(n).toLocaleString(); };
  window.fmt1 = function (n) { return isNaN(n) ? '0' : n.toFixed(1); };

  /* ── Smooth counter ──────────────────────────────────────── */
  window.animCount = function (el, target, suffix) {
    if (!el) return;
    suffix = suffix || '';
    var start = 0, dur = 600, startTime = null;
    function step(ts) {
      if (!startTime) startTime = ts;
      var prog = Math.min((ts - startTime) / dur, 1);
      var ease = 1 - Math.pow(1 - prog, 3);
      el.textContent = Math.round(start + (target - start) * ease) + suffix;
      if (prog < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  };

  document.addEventListener('DOMContentLoaded', function () {

    /* ── Mobile nav ───────────────────────────────────────── */
    var burger = document.getElementById('nav-burger');
    var mobile = document.getElementById('nav-mobile');
    if (burger && mobile) {
      burger.addEventListener('click', function () {
        var open = mobile.classList.toggle('open');
        burger.setAttribute('aria-expanded', open);
      });
      document.addEventListener('click', function (e) {
        if (burger && mobile && !burger.contains(e.target) && !mobile.contains(e.target)) {
          mobile.classList.remove('open');
          burger.setAttribute('aria-expanded', 'false');
        }
      });
    }

    /* ── Active link ──────────────────────────────────────── */
    var path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav__links a, .nav__mobile a').forEach(function (a) {
      if (a.getAttribute('href') === path) a.classList.add('active');
    });

    /* ── Unit toggle wiring ───────────────────────────────── */
    document.querySelectorAll('.unit-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var unit = btn.dataset.unit;
        document.querySelectorAll('.unit-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        window.setUnit(unit);
        document.querySelectorAll('[data-unit-label-metric]').forEach(function (el) {
          el.textContent = unit === 'metric' ? el.dataset.unitLabelMetric : el.dataset.unitLabelImperial;
        });
        if (typeof window.onUnitChange === 'function') window.onUnitChange(unit);
        window.gaEvent('unit_switched', { unit: unit });
      });
    });

    /* ── Restore saved unit ───────────────────────────────── */
    var savedUnit = window.getUnit();
    document.querySelectorAll('.unit-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.unit === savedUnit);
    });
    document.querySelectorAll('[data-unit-label-metric]').forEach(function (el) {
      el.textContent = savedUnit === 'metric' ? el.dataset.unitLabelMetric : el.dataset.unitLabelImperial;
    });

    /* ── FAQ accordion ────────────────────────────────────── */
    document.querySelectorAll('.faq-question').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.faq-item');
        var isOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach(function (i) { i.classList.remove('open'); });
        if (!isOpen) item.classList.add('open');
      });
    });

    /* ── Page engaged ─────────────────────────────────────── */
    setTimeout(function () { window.gaEvent('page_engaged', { page: location.pathname }); }, 30000);
  });

  /* ── Service worker ──────────────────────────────────────── */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
})();
