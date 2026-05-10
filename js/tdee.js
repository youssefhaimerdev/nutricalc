/* tdee.js — TDEE Calculator (Harris-Benedict & Mifflin-St Jeor) */
(function () {
  'use strict';

  var ACTIVITY = {
    sedentary:  { label: 'Sedentary',     mul: 1.2   },
    light:      { label: 'Light',          mul: 1.375 },
    moderate:   { label: 'Moderate',       mul: 1.55  },
    active:     { label: 'Active',         mul: 1.725 },
    very_active:{ label: 'Very Active',    mul: 1.9   },
  };

  function getInputs() {
    var unit   = window.getUnit();
    var age    = parseFloat(document.getElementById('tdee-age').value)    || 0;
    var rawW   = parseFloat(document.getElementById('tdee-weight').value) || 0;
    var rawH   = parseFloat(document.getElementById('tdee-height').value) || 0;
    var gender = document.querySelector('input[name="tdee-gender"]:checked');
    gender = gender ? gender.value : 'male';
    var formula  = document.querySelector('input[name="tdee-formula"]:checked');
    formula = formula ? formula.value : 'mifflin';
    var activity = document.querySelector('input[name="tdee-activity"]:checked');
    activity = activity ? activity.value : 'moderate';

    var weightKg = window.toKg(rawW, unit);
    var heightCm = window.toCm(rawH, unit);

    return { age, gender, weightKg, heightCm, formula, activity };
  }

  function calcBMR(inp) {
    var { age, gender, weightKg, heightCm, formula } = inp;
    if (formula === 'mifflin') {
      if (gender === 'male')
        return 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
      else
        return 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
    } else {
      // Harris-Benedict
      if (gender === 'male')
        return 88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * age;
      else
        return 447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.330 * age;
    }
  }

  function calculate() {
    var inp = getInputs();
    if (!inp.age || !inp.weightKg || !inp.heightCm) return;

    var bmr  = calcBMR(inp);
    var mul  = ACTIVITY[inp.activity]?.mul || 1.55;
    var tdee = bmr * mul;

    // Set results
    setText('res-bmr',   fmt0(bmr)  + ' kcal');
    setText('res-tdee',  fmt0(tdee) + ' kcal');
    setText('res-cut',   fmt0(tdee - 500) + ' kcal');
    setText('res-bulk',  fmt0(tdee + 300) + ' kcal');

    // Activity breakdown
    var breakdown = document.getElementById('tdee-breakdown');
    if (breakdown) {
      var rows = Object.entries(ACTIVITY).map(function ([key, val]) {
        var kcal = bmr * val.mul;
        var isActive = key === inp.activity;
        return '<tr style="' + (isActive ? 'background:rgba(107,170,123,.15)' : '') + '">' +
          '<td style="padding:8px 12px;font-size:13px;color:rgba(255,255,255,' + (isActive ? '.9' : '.6') + ');">' +
          val.label + (isActive ? ' ✓' : '') + '</td>' +
          '<td style="padding:8px 12px;font-family:var(--font-mono);font-size:13px;color:rgba(255,255,255,' + (isActive ? '1' : '.65') + ');text-align:right;">' +
          fmt0(kcal) + ' kcal</td></tr>';
      }).join('');
      breakdown.innerHTML = rows;
    }

    window.gaEvent('calculator_used', { calculator_type: 'tdee', formula: inp.formula });
    window.gaEvent('result_displayed', { bmr: Math.round(bmr), tdee: Math.round(tdee) });
  }

  function setText(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function fmt0(n) { return Math.round(n).toLocaleString(); }

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('tdee-age')) return;

    // Apply saved unit to labels
    var unit = window.getUnit();
    updateLabels(unit);

    // Wire all inputs
    document.querySelectorAll('#tdee-age,#tdee-weight,#tdee-height').forEach(function (el) {
      el.addEventListener('input', calculate);
    });
    document.querySelectorAll('input[name="tdee-gender"],input[name="tdee-formula"],input[name="tdee-activity"]').forEach(function (el) {
      el.addEventListener('change', function () {
        if (el.name === 'tdee-formula') window.gaEvent('goal_selected', { formula: el.value });
        calculate();
      });
    });

    window.onUnitChange = function (unit) { updateLabels(unit); calculate(); };

    calculate();
  });

  function updateLabels(unit) {
    var wLabel = document.getElementById('lbl-weight');
    var hLabel = document.getElementById('lbl-height');
    if (wLabel) wLabel.textContent = unit === 'metric' ? 'kg' : 'lbs';
    if (hLabel) hLabel.textContent = unit === 'metric' ? 'cm' : 'in';
  }
})();
