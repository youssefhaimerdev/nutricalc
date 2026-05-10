/* water.js — Daily Water Intake Calculator */
(function () {
  'use strict';

  function calculate() {
    var unit      = window.getUnit();
    var rawWeight = parseFloat(document.getElementById('water-weight').value) || 0;
    var activity  = document.querySelector('input[name="water-activity"]:checked');
    activity = activity ? activity.value : 'moderate';
    var climate   = document.querySelector('input[name="water-climate"]:checked');
    climate  = climate  ? climate.value  : 'temperate';

    if (!rawWeight) return;

    var weightKg = window.toKg(rawWeight, unit);

    // Base: 35ml per kg body weight
    var baseLiters = (weightKg * 35) / 1000;

    // Activity multiplier
    var actMul = { sedentary: 1.0, light: 1.12, moderate: 1.25, active: 1.40, very: 1.55 };
    var climMul = { cold: 0.9, temperate: 1.0, hot: 1.2, very_hot: 1.35 };

    var totalLiters = baseLiters * (actMul[activity] || 1.25) * (climMul[climate] || 1.0);
    var totalOz     = totalLiters * 33.814;
    var glasses8oz  = Math.ceil(totalOz / 8);
    var glasses250  = Math.ceil(totalLiters * 4); // 250ml glasses

    // Display
    var litersEl  = document.getElementById('res-liters');
    var ozEl      = document.getElementById('res-oz');
    var glassesEl = document.getElementById('res-glasses');
    var mlEl      = document.getElementById('res-ml');

    if (litersEl)  litersEl.textContent  = totalLiters.toFixed(1) + ' L';
    if (ozEl)      ozEl.textContent      = Math.round(totalOz) + ' fl oz';
    if (glassesEl) glassesEl.textContent = glasses250 + ' glasses';
    if (mlEl)      mlEl.textContent      = Math.round(totalLiters * 1000) + ' ml';

    // Water visual (glasses)
    var visual = document.getElementById('water-visual');
    if (visual) {
      var count = Math.min(glasses250, 16);
      visual.innerHTML = '';
      for (var i = 0; i < count; i++) {
        var g = document.createElement('div');
        g.className = 'glass filled';
        g.title     = '250ml glass';
        visual.appendChild(g);
      }
      if (glasses250 > 16) {
        var more = document.createElement('span');
        more.style.cssText = 'font-size:13px;color:rgba(255,255,255,.6);align-self:center;';
        more.textContent   = '+' + (glasses250 - 16) + ' more';
        visual.appendChild(more);
      }
    }

    // Tips
    var tipsEl = document.getElementById('water-tips');
    if (tipsEl) {
      var tips = [
        '💧 Drink a glass of water first thing in the morning.',
        '🥗 About 20% of daily water intake comes from food.',
        '⏰ Set reminders every 2 hours to drink a glass.',
        '🏃 Add an extra 500ml for every 30 minutes of exercise.',
        '☀️ Increase intake by ~500ml on very hot days.',
      ];
      tipsEl.innerHTML = tips.map(function (t) {
        return '<li style="font-size:13px;color:rgba(255,255,255,.7);margin-bottom:6px;">' + t + '</li>';
      }).join('');
    }

    window.gaEvent('calculator_used', { calculator_type: 'water_intake' });
    window.gaEvent('result_displayed', { liters: totalLiters.toFixed(1) });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('water-weight')) return;

    document.getElementById('water-weight').addEventListener('input', calculate);
    document.querySelectorAll('input[name="water-activity"], input[name="water-climate"]').forEach(function (el) {
      el.addEventListener('change', calculate);
    });

    window.onUnitChange = function (unit) {
      var wLabel = document.getElementById('lbl-water-weight');
      if (wLabel) wLabel.textContent = unit === 'metric' ? 'kg' : 'lbs';
      calculate();
    };

    var u = window.getUnit();
    var wl = document.getElementById('lbl-water-weight');
    if (wl) wl.textContent = u === 'metric' ? 'kg' : 'lbs';

    calculate();
  });
})();
