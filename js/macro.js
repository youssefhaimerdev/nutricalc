/* macro.js — Macro Calculator */
(function () {
  'use strict';

  var GOALS = {
    cut:      { protein: 0.40, carbs: 0.35, fat: 0.25, label: 'Fat Loss',    deficit: -500 },
    maintain: { protein: 0.30, carbs: 0.45, fat: 0.25, label: 'Maintenance', deficit:    0 },
    lean:     { protein: 0.35, carbs: 0.40, fat: 0.25, label: 'Lean Bulk',   deficit:  250 },
    bulk:     { protein: 0.30, carbs: 0.45, fat: 0.25, label: 'Muscle Gain', deficit:  500 },
  };

  var chart = null;

  function getCalories() {
    var unit      = window.getUnit();
    var rawWeight = parseFloat(document.getElementById('macro-weight').value) || 0;
    var rawHeight = parseFloat(document.getElementById('macro-height').value) || 0;
    var age       = parseFloat(document.getElementById('macro-age').value)    || 30;
    var gender    = document.querySelector('input[name="macro-gender"]:checked');
    gender = gender ? gender.value : 'male';
    var activity  = parseFloat(document.getElementById('macro-activity')?.value) || 1.55;

    var weightKg = window.toKg(rawWeight, unit);
    var heightCm = window.toCm(rawHeight, unit);

    // Mifflin-St Jeor BMR
    var bmr = gender === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

    return bmr * activity;
  }

  function calculate() {
    var tdee   = getCalories();
    if (!tdee || tdee < 100) return;

    var goalEl = document.querySelector('input[name="macro-goal"]:checked');
    var goal   = goalEl ? goalEl.value : 'maintain';
    var split  = GOALS[goal];

    var targetCals = tdee + split.deficit;
    var proteinCals = targetCals * split.protein;
    var carbsCals   = targetCals * split.carbs;
    var fatCals     = targetCals * split.fat;

    var proteinG = proteinCals / 4;
    var carbsG   = carbsCals   / 4;
    var fatG     = fatCals     / 9;

    // Display
    setVal('res-calories',  Math.round(targetCals) + ' kcal');
    setVal('res-protein-g', Math.round(proteinG)   + 'g');
    setVal('res-carbs-g',   Math.round(carbsG)     + 'g');
    setVal('res-fat-g',     Math.round(fatG)        + 'g');
    setVal('res-protein-c', Math.round(proteinCals) + ' kcal (' + Math.round(split.protein * 100) + '%)');
    setVal('res-carbs-c',   Math.round(carbsCals)   + ' kcal (' + Math.round(split.carbs   * 100) + '%)');
    setVal('res-fat-c',     Math.round(fatCals)     + ' kcal (' + Math.round(split.fat     * 100) + '%)');

    // Bars
    setBar('bar-protein', split.protein * 100, '#10B981');
    setBar('bar-carbs',   split.carbs   * 100, '#F59E0B');
    setBar('bar-fat',     split.fat     * 100, '#EF4444');

    drawChart(proteinG, carbsG, fatG);

    window.gaEvent('calculator_used', { calculator_type: 'macro' });
    window.gaEvent('result_displayed', { goal: goal, calories: Math.round(targetCals) });
    window.gaEvent('goal_selected', { goal: goal });
  }

  function setVal(id, val) { var el = document.getElementById(id); if (el) el.textContent = val; }

  function setBar(id, pct, color) {
    var el = document.getElementById(id);
    if (el) { el.style.width = pct + '%'; el.style.background = color; }
  }

  function drawChart(p, c, f) {
    var canvas = document.getElementById('macro-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    if (chart) chart.destroy();
    chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Protein', 'Carbs', 'Fat'],
        datasets: [{ data: [Math.round(p), Math.round(c), Math.round(f)], backgroundColor: ['#10B981','#F59E0B','#EF4444'], borderWidth: 0, hoverOffset: 8 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '65%',
        plugins: {
          legend: { position: 'bottom', labels: { color: '#9A9A88', font: { family: 'DM Sans', size: 12 }, padding: 16 } },
          tooltip: { callbacks: { label: function (c) { return c.label + ': ' + c.raw + 'g'; } } },
        },
      },
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('macro-weight')) return;
    document.querySelectorAll('#macro-weight,#macro-height,#macro-age').forEach(function (el) { el.addEventListener('input', calculate); });
    document.querySelectorAll('input[name="macro-gender"],input[name="macro-goal"]').forEach(function (el) { el.addEventListener('change', calculate); });
    var act = document.getElementById('macro-activity');
    if (act) act.addEventListener('change', calculate);
    window.onUnitChange = function () { calculate(); };
    calculate();
  });
})();
