/* deficit.js — Calorie Deficit & Weight Loss Projection Calculator */
(function () {
  'use strict';

  var chart = null;

  function calculate() {
    var unit       = window.getUnit();
    var rawCurrent = parseFloat(document.getElementById('def-current').value)  || 0;
    var rawGoal    = parseFloat(document.getElementById('def-goal').value)      || 0;
    var rawHeight  = parseFloat(document.getElementById('def-height').value)   || 0;
    var age        = parseFloat(document.getElementById('def-age').value)       || 30;
    var deficit    = parseFloat(document.getElementById('def-deficit').value)   || 500;
    var defDisplay = document.getElementById('def-deficit-display');
    if (defDisplay) defDisplay.textContent = deficit + ' kcal/day';

    var gender = document.querySelector('input[name="def-gender"]:checked');
    gender = gender ? gender.value : 'female';

    if (!rawCurrent || !rawGoal || !rawHeight) return;

    var currentKg = window.toKg(rawCurrent, unit);
    var goalKg    = window.toKg(rawGoal,    unit);
    var heightCm  = window.toCm(rawHeight,  unit);

    if (currentKg <= goalKg) {
      ['res-weeks','res-months','res-daily-cals','res-weekly-loss'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.textContent = '—';
      });
      return;
    }

    // TDEE via Mifflin-St Jeor
    var bmr = gender === 'male'
      ? 10 * currentKg + 6.25 * heightCm - 5 * age + 5
      : 10 * currentKg + 6.25 * heightCm - 5 * age - 161;
    var tdee = bmr * 1.375; // light activity assumption

    var dailyCals   = tdee - deficit;
    var totalKgLoss = currentKg - goalKg;
    var weeklyLoss  = (deficit * 7) / 7700; // ~7700 kcal per kg fat
    var weeks       = totalKgLoss / weeklyLoss;
    var months      = weeks / 4.33;

    var weeklyDisplay = unit === 'imperial'
      ? (weeklyLoss / 0.453592).toFixed(2) + ' lbs/week'
      : weeklyLoss.toFixed(2) + ' kg/week';

    setText('res-weeks',       Math.ceil(weeks) + ' weeks');
    setText('res-months',      months.toFixed(1) + ' months');
    setText('res-daily-cals',  Math.round(dailyCals) + ' kcal/day');
    setText('res-weekly-loss', weeklyDisplay);

    drawChart(currentKg, goalKg, weeklyLoss, weeks, unit);

    window.gaEvent('calculator_used', { calculator_type: 'calorie_deficit' });
    window.gaEvent('result_displayed', { weeks: Math.ceil(weeks), deficit: deficit });
  }

  function drawChart(currentKg, goalKg, weeklyLoss, weeks, unit) {
    var canvas = document.getElementById('deficit-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    if (chart) chart.destroy();

    var labels = ['Now'];
    var data   = [unit === 'imperial' ? +(currentKg / 0.453592).toFixed(1) : +currentKg.toFixed(1)];
    var step   = Math.max(1, Math.floor(weeks / 12));

    for (var w = step; w <= Math.ceil(weeks); w += step) {
      var wKg = Math.max(goalKg, currentKg - weeklyLoss * w);
      var wDisplay = unit === 'imperial' ? +(wKg / 0.453592).toFixed(1) : +wKg.toFixed(1);
      labels.push('Wk ' + w);
      data.push(wDisplay);
    }

    var goalDisplay = unit === 'imperial' ? +(goalKg / 0.453592).toFixed(1) : +goalKg.toFixed(1);
    var yUnit = unit === 'imperial' ? 'lbs' : 'kg';

    chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Weight (' + yUnit + ')',
          data: data,
          borderColor: '#6BAA7B',
          backgroundColor: 'rgba(107,170,123,.1)',
          fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: '#6BAA7B',
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#9A9A88', font: { family: 'DM Sans', size: 12 } } },
          tooltip: { callbacks: { label: function (c) { return c.raw + ' ' + yUnit; } } },
          annotation: {
            annotations: {
              goalLine: { type: 'line', yMin: goalDisplay, yMax: goalDisplay, borderColor: 'rgba(196,98,45,.5)', borderWidth: 1.5, borderDash: [5,4] },
            },
          },
        },
        scales: {
          x: { ticks: { color: '#9A9A88', font: { size: 11 } }, grid: { color: 'rgba(0,0,0,.04)' } },
          y: { ticks: { color: '#9A9A88', font: { size: 11 } }, grid: { color: 'rgba(0,0,0,.04)' } },
        },
      },
    });
  }

  function setText(id, val) { var el = document.getElementById(id); if (el) el.textContent = val; }

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('def-current')) return;
    document.querySelectorAll('#def-current,#def-goal,#def-height,#def-age').forEach(function (el) { el.addEventListener('input', calculate); });
    document.querySelectorAll('input[name="def-gender"]').forEach(function (el) { el.addEventListener('change', calculate); });
    var defSlider = document.getElementById('def-deficit');
    if (defSlider) defSlider.addEventListener('input', calculate);
    window.onUnitChange = function (unit) {
      ['lbl-def-current','lbl-def-goal'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.textContent = unit === 'metric' ? 'kg' : 'lbs';
      });
      var hEl = document.getElementById('lbl-def-height');
      if (hEl) hEl.textContent = unit === 'metric' ? 'cm' : 'in';
      calculate();
    };
    var u = window.getUnit();
    ['lbl-def-current','lbl-def-goal'].forEach(function (id) { var el = document.getElementById(id); if (el) el.textContent = u === 'metric' ? 'kg' : 'lbs'; });
    var hEl = document.getElementById('lbl-def-height'); if (hEl) hEl.textContent = u === 'metric' ? 'cm' : 'in';
    calculate();
  });
})();
