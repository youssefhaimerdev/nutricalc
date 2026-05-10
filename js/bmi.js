/* bmi.js — BMI Calculator */
(function () {
  'use strict';

  var CATS = [
    { max: 18.4, label: 'Underweight', cls: 'badge--blue',  color: '#3B82F6', pct:  8 },
    { max: 24.9, label: 'Normal',      cls: 'badge--green', color: '#22C55E', pct: 30 },
    { max: 29.9, label: 'Overweight',  cls: 'badge--amber', color: '#F59E0B', pct: 58 },
    { max: 34.9, label: 'Obese I',     cls: 'badge--red',   color: '#EF4444', pct: 75 },
    { max: 999,  label: 'Obese II+',   cls: 'badge--red',   color: '#991B1B', pct: 92 },
  ];

  function getCategory(bmi) {
    for (var i = 0; i < CATS.length; i++) { if (bmi <= CATS[i].max) return CATS[i]; }
    return CATS[CATS.length - 1];
  }

  function calculate() {
    var unit = window.getUnit();
    var rawW = parseFloat(document.getElementById('bmi-weight').value) || 0;
    var rawH = parseFloat(document.getElementById('bmi-height').value) || 0;
    if (!rawW || !rawH) return;

    var weightKg = window.toKg(rawW, unit);
    var heightM  = window.toCm(rawH, unit) / 100;
    var bmi      = weightKg / (heightM * heightM);
    var cat      = getCategory(bmi);

    var resEl  = document.getElementById('res-bmi');
    var catEl  = document.getElementById('res-bmi-cat');
    var needle = document.getElementById('bmi-needle');
    var msgEl  = document.getElementById('bmi-msg');

    if (resEl)  resEl.textContent  = bmi.toFixed(1);
    if (catEl)  { catEl.textContent = cat.label; catEl.className = 'badge ' + cat.cls; }
    if (needle) needle.style.left  = cat.pct + '%';

    // Healthy weight range
    var minW = 18.5 * heightM * heightM;
    var maxW = 24.9 * heightM * heightM;
    var minDisplay = unit === 'imperial' ? (minW / 0.453592).toFixed(1) + ' lbs' : minW.toFixed(1) + ' kg';
    var maxDisplay = unit === 'imperial' ? (maxW / 0.453592).toFixed(1) + ' lbs' : maxW.toFixed(1) + ' kg';

    var rangeEl = document.getElementById('res-healthy-range');
    if (rangeEl) rangeEl.textContent = minDisplay + ' – ' + maxDisplay;

    if (msgEl) {
      var msgs = {
        Underweight: 'Your BMI suggests you may be underweight. Consider speaking with a healthcare provider about healthy weight gain.',
        Normal:      'Great! Your BMI is within the healthy range. Maintain your current lifestyle with balanced nutrition and regular activity.',
        Overweight:  'Your BMI is in the overweight range. Small changes to diet and activity levels can make a significant difference.',
        'Obese I':   'Your BMI indicates obesity. Consult a healthcare professional for a personalised plan.',
        'Obese II+': 'Your BMI indicates severe obesity. Please speak with a healthcare professional as soon as possible.',
      };
      msgEl.textContent = msgs[cat.label] || '';
    }

    window.gaEvent('calculator_used', { calculator_type: 'bmi' });
    window.gaEvent('result_displayed', { bmi: bmi.toFixed(1), category: cat.label });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('bmi-weight')) return;
    document.querySelectorAll('#bmi-weight,#bmi-height').forEach(function (el) { el.addEventListener('input', calculate); });
    window.onUnitChange = function (unit) {
      var wLabel = document.getElementById('lbl-bmi-weight');
      var hLabel = document.getElementById('lbl-bmi-height');
      if (wLabel) wLabel.textContent = unit === 'metric' ? 'kg' : 'lbs';
      if (hLabel) hLabel.textContent = unit === 'metric' ? 'cm' : 'in';
      calculate();
    };
    var u = window.getUnit();
    var wl = document.getElementById('lbl-bmi-weight');
    var hl = document.getElementById('lbl-bmi-height');
    if (wl) wl.textContent = u === 'metric' ? 'kg' : 'lbs';
    if (hl) hl.textContent = u === 'metric' ? 'cm' : 'in';
    calculate();
  });
})();
