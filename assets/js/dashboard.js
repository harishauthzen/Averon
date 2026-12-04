/* ==========================================================================
   AVERON GREEN POWER LLP — Live Solar Monitoring & AI Fault Simulator
   Powers the interactive command center on technology.html
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('solar-live-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const siteSelect = document.getElementById('dash-site-select');
  const simFaultBtn = document.getElementById('btn-sim-fault');
  const resolveBtn = document.getElementById('btn-resolve-fault');
  const exportBtn = document.getElementById('btn-export-report');

  const sites = {
    gujarat: {
      name: 'Ahmedabad Industrial Park — 2.4 MWp Rooftop',
      power: 1948,
      pr: 85.2,
      irradiance: 892,
      yieldToday: 11.42,
      strings: [
        { id: 'INV-01 / S1', eff: '98.4%', state: 'ok' },
        { id: 'INV-01 / S2', eff: '97.9%', state: 'ok' },
        { id: 'INV-02 / S1', eff: '98.1%', state: 'ok' },
        { id: 'INV-02 / S2', eff: '92.3%', state: 'warn' },
        { id: 'INV-03 / S1', eff: '98.6%', state: 'ok' },
        { id: 'INV-03 / S2', eff: '97.7%', state: 'ok' },
        { id: 'INV-04 / S1', eff: '98.0%', state: 'ok' },
        { id: 'INV-04 / S2', eff: '97.5%', state: 'ok' }
      ],
      curve: [0, 120, 480, 960, 1490, 1840, 1980, 1948, 1790, 1410, 880, 310, 40],
      expected: [0, 130, 510, 1000, 1550, 1900, 2040, 2010, 1840, 1460, 920, 340, 50],
      events: [
        { type: 'warn', title: 'Mild Soiling Detected — INV-02 / S2', time: '12 mins ago', desc: 'AI model predicts 5.1% yield drift over 72 hrs. Auto-scheduled robotic dry cleaning for 06:00 AM.' },
        { type: 'ok', title: 'Automated Daily PR Digest Sent', time: '07:00 AM', desc: 'PDF performance summary delivered to plant manager & Averon NOC.' },
        { type: 'ok', title: 'Inverter Firmware & Grid Sync Healthy', time: '06:30 AM', desc: 'All 4 central inverters synchronized with zero reactive power deviation.' }
      ]
    },
    rajasthan: {
      name: 'Jodhpur Utility Ground Mount — 12.0 MWp',
      power: 9840,
      pr: 86.1,
      irradiance: 965,
      yieldToday: 62.8,
      strings: [
        { id: 'BLK-A / S1', eff: '99.1%', state: 'ok' },
        { id: 'BLK-A / S2', eff: '98.7%', state: 'ok' },
        { id: 'BLK-B / S1', eff: '98.4%', state: 'ok' },
        { id: 'BLK-B / S2', eff: '98.9%', state: 'ok' },
        { id: 'BLK-C / S1', eff: '94.0%', state: 'warn' },
        { id: 'BLK-C / S2', eff: '98.2%', state: 'ok' },
        { id: 'BLK-D / S1', eff: '98.8%', state: 'ok' },
        { id: 'BLK-D / S2', eff: '98.5%', state: 'ok' }
      ],
      curve: [0, 740, 2850, 5600, 8120, 9450, 9980, 9840, 9020, 7250, 4600, 1620, 180],
      expected: [0, 780, 2950, 5800, 8350, 9680, 10200, 10050, 9220, 7450, 4800, 1720, 210],
      events: [
        { type: 'warn', title: 'Tracker Tilt Drift — Block C Row 14', time: '18 mins ago', desc: 'Single-axis tracker lagging 3.2° behind sun vector. Remote recalibration queued.' },
        { type: 'ok', title: 'Thermography Drone Audit Completed', time: 'Yesterday', desc: '0 critical hotspots across 24,500 bifacial modules verified via IR imagery.' },
        { type: 'ok', title: 'Zero Unscheduled Downtime (90 Days)', time: 'Active Streak', desc: 'Plant availability tracking at 99.94% against 99.5% AMC SLA.' }
      ]
    },
    maharashtra: {
      name: 'Pune Automotive Plant — 1.5 MWp C&I',
      power: 1215,
      pr: 84.4,
      irradiance: 840,
      yieldToday: 7.35,
      strings: [
        { id: 'SHED-1 / S1', eff: '97.8%', state: 'ok' },
        { id: 'SHED-1 / S2', eff: '98.2%', state: 'ok' },
        { id: 'SHED-2 / S1', eff: '97.5%', state: 'ok' },
        { id: 'SHED-2 / S2', eff: '98.1%', state: 'ok' },
        { id: 'SHED-3 / S1', eff: '97.6%', state: 'ok' },
        { id: 'SHED-3 / S2', eff: '91.8%', state: 'warn' },
        { id: 'CARPORT / S1', eff: '98.3%', state: 'ok' },
        { id: 'CARPORT / S2', eff: '97.9%', state: 'ok' }
      ],
      curve: [0, 85, 310, 620, 940, 1140, 1245, 1215, 1090, 860, 540, 195, 25],
      expected: [0, 92, 330, 650, 980, 1190, 1295, 1265, 1135, 900, 570, 210, 30],
      events: [
        { type: 'warn', title: 'Partial Shading Signature — Shed 3', time: '25 mins ago', desc: 'AI pattern matched HVAC duct shadow between 14:15–15:10. Bypass diode health nominal.' },
        { type: 'ok', title: 'Net-Metering Export Synced', time: '1 hr ago', desc: '412 kWh surplus cleanly exported to MSEDCL grid with 0.99 power factor.' },
        { type: 'ok', title: 'Preventive ACDB Tightening Logged', time: '3 days ago', desc: 'Torque-checked busbars & SPD cartridges signed off by field engineer.' }
      ]
    }
  };

  let currentKey = 'gujarat';
  let faultActive = false;

  function renderDashboard() {
    const site = sites[currentKey];
    const power = faultActive ? Math.round(site.power * 0.87) : site.power;
    const pr = faultActive ? (site.pr - 6.8).toFixed(1) : site.pr.toFixed(1);

    document.getElementById('dash-power').textContent = `${power.toLocaleString()} kW`;
    document.getElementById('dash-pr').textContent = `${pr}%`;
    document.getElementById('dash-irr').textContent = `${site.irradiance} W/m²`;
    document.getElementById('dash-yield').textContent = `${site.yieldToday} MWh`;
    document.getElementById('dash-pr-meta').textContent = faultActive
      ? '⚠ AI Fault Active — Dispatch Triggered'
      : '▲ +5.4% above baseline SLA';

    // Render Strings
    const grid = document.getElementById('dash-strings');
    grid.innerHTML = '';
    site.strings.forEach((s, idx) => {
      const isFaultCell = faultActive && idx === 3;
      const cell = document.createElement('div');
      cell.className = `string-cell ${isFaultCell ? 'fault' : s.state === 'warn' ? 'warn' : ''}`;
      cell.innerHTML = `<span>${s.id}</span><strong>${isFaultCell ? '61.2%' : s.eff}</strong>`;
      grid.appendChild(cell);
    });

    // Render AI Events
    const feed = document.getElementById('dash-ai-feed');
    const evs = [...site.events];
    if (faultActive) {
      evs.unshift({
        type: 'crit',
        title: `CRITICAL AI ALERT — DC String Isolation Drop`,
        time: 'Just now',
        desc: '38% current drop isolated to String #4 (suspected MC4 connector hotspot). Field technician auto-dispatched with <4 hr SLA.'
      });
    }
    feed.innerHTML = evs
      .map(
        (ev) => `
      <div class="ai-event ${ev.type === 'crit' ? 'crit' : ev.type === 'warn' ? 'warn' : ''}">
        <div class="ai-event__top">
          <span>${ev.title}</span>
          <span class="mono" style="font-size:0.72rem;opacity:0.7;">${ev.time}</span>
        </div>
        <p>${ev.desc}</p>
      </div>`
      )
      .join('');

    drawChart(site);
  }

  function drawChart(site) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(220, rect.width);
    const isNarrow = w < 380;
    const h = isNarrow ? 190 : 230;
    canvas.style.height = `${h}px`;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, w, h);

    const pad = { top: 18, right: isNarrow ? 10 : 16, bottom: 26, left: isNarrow ? 36 : 46 };
    const cw = w - pad.left - pad.right;
    const ch = h - pad.top - pad.bottom;

    const maxVal = Math.max(...site.expected) * 1.12;
    const labels = ['06h', '07h', '08h', '09h', '10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h', '18h'];

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.font = `${isNarrow ? 9.5 : 11}px JetBrains Mono, monospace`;
    ctx.fillStyle = 'rgba(214,232,255,0.55)';
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (ch / 4) * i;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      const val = Math.round(maxVal * (1 - i / 4));
      ctx.fillText(`${val}`, 4, y + 4);
    }

    // X-axis labels (adapt density on narrow 320px screens)
    const labelStep = isNarrow ? 3 : 2;
    labels.forEach((lbl, i) => {
      if (i % labelStep !== 0) return;
      const x = pad.left + (cw / (labels.length - 1)) * i;
      ctx.fillText(lbl, x - 10, h - 8);
    });

    const mapPoint = (val, idx) => ({
      x: pad.left + (cw / (site.curve.length - 1)) * idx,
      y: pad.top + ch - (val / maxVal) * ch
    });

    // Expected Dashed Curve
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(66, 165, 245, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    site.expected.forEach((v, i) => {
      const p = mapPoint(v, i);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.restore();

    // Actual Curve (with optional fault dip)
    const actualData = site.curve.map((v, i) => (faultActive && i >= 6 && i <= 8 ? v * 0.84 : v));
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + ch);
    grad.addColorStop(0, faultActive ? 'rgba(245, 158, 11, 0.35)' : 'rgba(126, 211, 33, 0.38)');
    grad.addColorStop(1, 'rgba(30, 136, 229, 0.02)');

    ctx.beginPath();
    actualData.forEach((v, i) => {
      const p = mapPoint(v, i);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.lineTo(pad.left + cw, pad.top + ch);
    ctx.lineTo(pad.left, pad.top + ch);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    actualData.forEach((v, i) => {
      const p = mapPoint(v, i);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = faultActive ? '#F59E0B' : '#7ED321';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Highlight current peak point
    const activePt = mapPoint(actualData[7], 7);
    ctx.beginPath();
    ctx.arc(activePt.x, activePt.y, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = faultActive ? '#EF4444' : '#7ED321';
    ctx.stroke();
  }

  siteSelect.addEventListener('change', (e) => {
    currentKey = e.target.value;
    faultActive = false;
    renderDashboard();
  });

  if (simFaultBtn) {
    simFaultBtn.addEventListener('click', () => {
      faultActive = true;
      renderDashboard();
      if (window.showAveronToast) {
        window.showAveronToast('AI Fault Simulation active: String #4 anomaly isolated & SLA ticket triggered.');
      }
    });
  }

  if (resolveBtn) {
    resolveBtn.addEventListener('click', () => {
      faultActive = false;
      renderDashboard();
      if (window.showAveronToast) {
        window.showAveronToast('Fault resolved! Plant performance restored to 85%+ PR.');
      }
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      if (window.showAveronToast) {
        window.showAveronToast(`Automated Performance Report generated for ${sites[currentKey].name}`);
      }
    });
  }

  window.addEventListener('resize', () => drawChart(sites[currentKey]));
  renderDashboard();
});
