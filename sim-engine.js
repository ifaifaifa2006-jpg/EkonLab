/* EkonLab — Engine UI Simulasi Fenomena (Quiz Prediksi → Lab Mikro → Eskalasi Makro Kota & Negara) */
(function(){
  const V = () => window.EKON_VISUALS;
  const P = () => window.EKON_PHENOMENA;
  const escHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

  function getProgress(db, phenId) {
    if (!db.phenProgress) db.phenProgress = {};
    if (!db.phenProgress[phenId]) {
      db.phenProgress[phenId] = {
        microPredictions: {},
        microPredicted: false,
        microSimulated: false,
        microMasteryAns: {},
        microMasteryChecked: false,
        microSolved: false,
        macroPredictions: {},
        macroPredicted: false,
        macroSimulated: false,
        macroMasteryAns: {},
        macroMasteryChecked: false,
        macroSolved: false
      };
    }
    return db.phenProgress[phenId];
  }

  function shiftPillInfo(val, isDemand) {
    if (val === 0) return { cls: '', text: 'Tetap (0)' };
    if (val < 0) return { cls: 'neg', text: `← Geser Kiri (${val})` };
    return { cls: 'pos', text: `→ Geser Kanan (+${val})` };
  }

  function journeyBar(db, state, phenId) {
    const prog = getProgress(db, phenId);
    const unlocked = !!prog.microSolved;
    const p = state.page;
    const m1 = p === 'phenomenon', m2 = p === 'phenomenon-try', m3 = p === 'phenomenon-result';
    const k1 = p === 'macro-predict', k2 = p === 'macro-sim', k3 = p === 'macro-result';
    return `<div class="sim-journey" aria-label="Tahapan Simulasi Mikro ke Makro">
      <div class="journey-tier">
        <div class="journey-tier-head">
          <span>TAHAP 1 · SKALA MIKRO (PASAR)</span>
          <span>${prog.microSolved ? '✓ Terpecahkan' : 'Sedang dipelajari'}</span>
        </div>
        <div class="journey-pills">
          <button class="jpill ${m1 ? 'active' : prog.microPredicted ? 'done' : ''}" data-action="sim-step:phenomenon">1. Prediksi</button>
          <button class="jpill ${m2 ? 'active' : prog.microSimulated ? 'done' : ''}" data-action="sim-step:phenomenon-try" ${prog.microPredicted ? '' : 'disabled'}>2. Lab Pasar</button>
          <button class="jpill ${m3 ? 'active' : prog.microSolved ? 'done' : ''}" data-action="sim-step:phenomenon-result" ${prog.microPredicted ? '' : 'disabled'}>3. Pemahaman</button>
        </div>
      </div>
      <div class="journey-arrow ${unlocked ? 'unlocked' : ''}" aria-hidden="true">${unlocked ? '→' : '🔒'}</div>
      <div class="journey-tier is-macro ${unlocked ? '' : 'is-locked'}">
        <div class="journey-tier-head">
          <span>TAHAP 2 · SKALA MAKRO (KOTA &amp; NEGARA)</span>
          <span>${prog.macroSolved ? '✓ Terpecahkan' : unlocked ? 'Terbuka!' : 'Selesaikan Mikro dulu'}</span>
        </div>
        <div class="journey-pills">
          <button class="jpill ${k1 ? 'active' : prog.macroPredicted ? 'done' : ''}" data-action="sim-step:macro-predict" ${unlocked ? '' : 'disabled'}>${unlocked ? '4. Prediksi Makro' : '🔒 4. Prediksi'}</button>
          <button class="jpill ${k2 ? 'active' : prog.macroSimulated ? 'done' : ''}" data-action="sim-step:macro-sim" ${unlocked && prog.macroPredicted ? '' : 'disabled'}>${unlocked ? '5. Lab Kota & Negara' : '🔒 5. Lab Makro'}</button>
          <button class="jpill ${k3 ? 'active' : prog.macroSolved ? 'done' : ''}" data-action="sim-step:macro-result" ${unlocked && prog.macroPredicted ? '' : 'disabled'}>${unlocked ? '6. Analisis Makro' : '🔒 6. Analisis'}</button>
        </div>
      </div>
    </div>`;
  }

  /* Phenomenon Hub Cards (used on Dashboard and Simulations page) */
  function renderPhenomenonHub(db, showHeading = false) {
    const list = Object.values(P());
    return `${showHeading ? '' : ''}<div class="phen-hub-grid">${list.map(f => {
      const prog = getProgress(db, f.id);
      const microLabel = prog.microSolved ? '✓ Terpecahkan' : prog.microPredicted ? 'Sedang simulasi' : 'Belum diprediksi';
      const macroLabel = prog.macroSolved ? '✓ Terpecahkan' : prog.microSolved ? 'Terbuka · Siap' : '🔒 Terkunci (Selesaikan Mikro)';
      return `<article class="phen-card accent-${f.accent}">
        <div class="phen-card-top">
          <span class="phen-num">${f.num}</span>
          <span class="badge">${escHtml(f.shortTitle.toUpperCase())}</span>
        </div>
        <h3>${escHtml(f.title)}</h3>
        <p>${escHtml(f.summary)}</p>
        <div class="phen-tracks">
          <div class="track-row ${prog.microSolved ? 'done' : ''}">
            <span>1. Mikro (Pasar)</span>
            <span>${microLabel}</span>
          </div>
          <div class="track-row ${prog.macroSolved ? 'done' : prog.microSolved ? 'unlocked' : 'locked'}">
            <span>2. Makro (Kota &amp; Negara)</span>
            <span>${macroLabel}</span>
          </div>
        </div>
        <div class="phen-actions">
          <button class="btn" data-action="phenomenon:${f.id}">${prog.microSolved ? 'Ulangi Lab Mikro' : 'Prediksi &amp; Simulasi →'}</button>
          ${prog.microSolved ? `<button class="btn secondary" data-action="open-macro:${f.id}">Dampak Makro →</button>` : ''}
        </div>
      </article>`;
    }).join('')}</div>`;
  }

  /* Macro Course View derived directly from Micro Phenomena */
  function renderMacroCourseView(db) {
    const list = Object.values(P());
    const unlockedCount = list.filter(f => getProgress(db, f.id).microSolved).length;
    return `<div class="wide">
      <span class="eyebrow">ESKALASI EKONOMI MAKRO · DARI FENOMENA MIKRO</span>
      <h1 style="margin:12px 0 8px">Dampak Makro: Kota hingga Negara</h1>
      <p class="sub">Di EkonLab, materi Makro tidak berdiri sendiri. Setiap dampak makro diturunkan langsung dari fenomena mikro pasar yang sudah kamu pecahkan prediksi dan materinya.</p>
      <div class="demo-note section"><strong>Status Eskalasi:</strong> ${unlockedCount} dari ${list.length} fenomena telah terbuka ke tingkat Makro. Selesaikan tahap Mikro suatu fenomena untuk melihat bagaimana dampaknya merambat ke tingkat kota dan negara.</div>
      <div class="stack section">
        ${list.map(f => {
          const prog = getProgress(db, f.id);
          const unlocked = !!prog.microSolved;
          return `<article class="macro-link-card ${unlocked ? '' : 'locked'}">
            <div class="macro-link-meta">
              <span class="origin-pill ${unlocked ? '' : 'locked'}">${unlocked ? '✓ TERBUKA' : '🔒 TERKUNCI'} · DARI FENOMENA MIKRO: ${escHtml(f.title.toUpperCase())}</span>
              <h3>${escHtml(f.macro.title)}</h3>
              <p>${escHtml(f.macro.subtitle)}</p>
              <p class="small" style="margin-top:8px"><strong>Cakupan Makro:</strong> ${escHtml(f.macroBadge)} ${prog.macroSolved ? ' · <strong>✓ Analisis Makro Selesai</strong>' : ''}</p>
            </div>
            <div>
              ${unlocked
                ? `<button class="btn" data-action="open-macro:${f.id}">${prog.macroSolved ? 'Buka Ulang Lab Makro →' : 'Mulai Prediksi &amp; Lab Makro →'}</button>`
                : `<button class="btn secondary" data-action="phenomenon:${f.id}">Pecahkan Mikro ${escHtml(f.shortTitle)} Dulu →</button>`
              }
            </div>
          </article>`;
        }).join('')}
      </div>
    </div>`;
  }

  /* STAGE 1: Micro Prediction Quiz (before entering live simulator) */
  function renderMicroPredict(db, state) {
    const phen = P()[state.phenomenon];
    const prog = getProgress(db, phen.id);
    const qs = phen.predictions;
    const idx = Math.max(0, Math.min(qs.length - 1, state.predIdx || 0));
    const cur = qs[idx];
    const picked = prog.microPredictions[cur.id] || '';
    const allAnswered = qs.every(q => !!prog.microPredictions[q.id]);

    return `<div class="sim-shell">
      ${journeyBar(db, state, phen.id)}
      <div class="predict-layout">
        <section class="scene-preview-card">
          <div class="sim-panel-head">
            <div>
              <span class="eyebrow">${escHtml(phen.microBadge)}</span>
              <h1 style="margin:8px 0 0;font-size:26px">${escHtml(phen.title)}</h1>
            </div>
          </div>
          <div class="trigger-banner">⚡ ${escHtml(phen.story.triggerBadge)}</div>
          ${V().renderMicroScene(phen.id, 0, 0, true)}
          <div class="story-box">
            <h2>${escHtml(phen.story.headline)}</h2>
            <p>${escHtml(phen.story.body)}</p>
            <div class="story-fixed">📌 ${escHtml(phen.story.fixedNote)}</div>
          </div>
        </section>

        <section class="quiz-card">
          <div class="quiz-head">
            <span class="badge">QUIZ PREDIKSI ${idx + 1} DARI ${qs.length}</span>
            <div class="quiz-dots" aria-label="Progres pertanyaan prediksi">
              ${qs.map((q, i) => `<button type="button" class="quiz-dot ${i === idx ? 'active' : prog.microPredictions[q.id] ? 'done' : ''}" data-action="pred-jump:${i}" aria-label="Prediksi ${i + 1}" style="border:0;padding:0;cursor:pointer"></button>`).join('')}
            </div>
          </div>
          <div>
            <span class="data-tag">${escHtml(cur.dataTag)}</span>
          </div>
          <h2 class="quiz-question">${escHtml(cur.question)}</h2>
          <p class="small" style="margin:0">Tebak dulu kemungkinan perubahannya berdasarkan 1 data ini sebelum melihat simulasi kurva &amp; ilustrasi bergerak.</p>

          <div class="quiz-choices">
            ${cur.options.map(opt => `
              <button class="quiz-choice ${picked === opt ? 'selected' : ''}" data-action="pick-micro-pred:${cur.id}:${escHtml(opt)}">
                <span>${escHtml(opt)}</span>
                <span class="check-dot">${picked === opt ? '✓' : ''}</span>
              </button>
            `).join('')}
          </div>

          <div class="buttons" style="margin-top:8px;justify-content:space-between">
            ${idx > 0 ? `<button class="btn secondary" data-action="pred-prev">← Sebelumnya</button>` : `<span></span>`}
            ${idx < qs.length - 1
              ? `<button class="btn" data-action="pred-next" ${picked ? '' : 'disabled'}>Prediksi Berikutnya →</button>`
              : `<button class="btn" data-action="micro-start-sim" ${allAnswered ? '' : 'disabled'}>Kunci Prediksi &amp; Buka Simulasi →</button>`
            }
          </div>

          ${Object.keys(prog.microPredictions).length ? `
            <div style="border-top:1px solid #e4eeea;padding-top:12px">
              <span class="tiny-label">HIPOTESIS TERKUNCI (${Object.keys(prog.microPredictions).length}/${qs.length})</span>
              <div class="quiz-summary-list" style="margin-top:8px">
                ${qs.map((q, i) => prog.microPredictions[q.id] ? `
                  <div class="quiz-summary-item">
                    <span>#${i + 1} · ${escHtml(q.dataTag.split('·')[1] || q.dataTag)}</span>
                    <strong>${escHtml(prog.microPredictions[q.id])}</strong>
                  </div>
                ` : '').join('')}
              </div>
            </div>
          ` : ''}
        </section>
      </div>
    </div>`;
  }

  /* Informative Curve + Telemetry + Mechanism + Prediction Tracker fragment (re-rendered live on slider move) */
  function renderMicroRightContent(db, state) {
    const phen = P()[state.phenomenon];
    const prog = getProgress(db, phen.id);
    const eq = V().calcMicro(phen, state.supplyShock, state.demandShock);
    const priceDiff = eq.p - phen.baseP;
    const qtyDiff = eq.q - phen.baseQ;

    let statusTitle = 'Pasar Seimbang (E₀)';
    let statusDesc = 'Stok tersedia sesuai dengan minat beli pada harga awal.';
    let statusCls = '';
    if (Math.abs(eq.gapAtP0) >= 2) {
      if (eq.gapAtP0 > 0) {
        statusTitle = `Tekanan Kelangkaan (+${V().fmtNum(eq.gapAtP0)} ${phen.unitName})`;
        statusDesc = `Di harga awal ${V().fmtRp(eq.baseRp)}, pembeli berebut stok yang kurang → harga naik.`;
        statusCls = 'up';
      } else {
        statusTitle = `Kelebihan Stok (${V().fmtNum(Math.abs(eq.gapAtP0))} ${phen.unitName})`;
        statusDesc = `Di harga awal ${V().fmtRp(eq.baseRp)}, barang menumpuk tak terserap → harga turun.`;
        statusCls = 'down';
      }
    } else if (state.supplyShock > 0 && state.demandShock > 0) {
      statusTitle = 'Ekspansi Pasar Seimbang';
      statusDesc = 'Stok dan minat beli sama-sama tumbuh, volume transaksi melejit!';
      statusCls = 'good';
    }

    // Dynamic 3-step mechanism chain
    const triggerText = state.supplyShock === 0 && state.demandShock === 0
      ? 'Kondisi awal (baseline): belum ada perubahan pada stok maupun minat beli.'
      : [
          state.supplyShock !== 0 ? `${phen.supplyTerm.shortEveryday} ${state.supplyShock < 0 ? 'turun' : 'naik'} (${V().signedNum(state.supplyShock)})` : '',
          state.demandShock !== 0 ? `${phen.demandTerm.shortEveryday} ${state.demandShock > 0 ? 'naik' : 'turun'} (${V().signedNum(state.demandShock)})` : ''
        ].filter(Boolean).join(' & ') + '.';

    const shiftText = state.supplyShock === 0 && state.demandShock === 0
      ? 'Kurva Penawaran (S) dan Permintaan (D) berpotongan tepat di titik awal E₀.'
      : [
          state.supplyShock !== 0 ? `Kurva Penawaran (Stok) bergeser ke ${state.supplyShock < 0 ? 'kiri' : 'kanan'}` : '',
          state.demandShock !== 0 ? `Kurva Permintaan (Minat Beli) bergeser ke ${state.demandShock > 0 ? 'kanan' : 'kiri'}` : ''
        ].filter(Boolean).join(', dan ') + '.';

    const outcomeText = priceDiff === 0 && qtyDiff === 0
      ? `Harga stabil di ${V().fmtRp(eq.baseRp)} dan volume tetap ${phen.baseQ} ${phen.unitName}.`
      : `Keseimbangan baru E₁: harga ${priceDiff > 0 ? 'naik' : priceDiff < 0 ? 'turun' : 'tetap'} ke ${V().fmtRp(eq.priceRp)} (${V().pctStr(eq.p, phen.baseP)}), transaksi ${qtyDiff > 0 ? 'naik' : qtyDiff < 0 ? 'turun' : 'tetap'} ke ${V().fmtNum(eq.q)} ${phen.unitName}.`;

    const trackerHtml = phen.predictions.map((q, i) => {
      const userAns = prog.microPredictions[q.id] || '—';
      const liveObserved = q.check(eq, state);
      let badgeCls = 'wait', badgeText = 'Uji di slider';
      if (liveObserved) {
        if (userAns === q.answer) { badgeCls = 'match'; badgeText = '✓ Sesuai Kurva'; }
        else { badgeCls = 'diff'; badgeText = `Kurva: ${q.answer}`; }
      }
      return `<div class="pred-chip">
        <div class="pc-q">Prediksi #${i + 1}: ${escHtml(q.dataTag.split('·')[1] || q.dataTag)}</div>
        <div class="pc-row">
          <span>Dugaanmu: ${escHtml(userAns)}</span>
          <span class="pc-badge ${badgeCls}">${escHtml(badgeText)}</span>
        </div>
      </div>`;
    }).join('');

    return `
      ${V().renderMicroCurve(phen.id, state.supplyShock, state.demandShock, {
        showBase: state.curveBase !== false,
        showSurplus: !!state.curveSurplus,
        showPressure: state.curvePressure !== false
      })}

      <div class="kpi-grid">
        <div class="kpi-card">
          <span>HARGA KESEIMBANGAN (P*)</span>
          <strong>${V().fmtRp(eq.priceRp)} <span class="kpi-delta ${priceDiff > 0.1 ? 'up' : priceDiff < -0.1 ? 'down' : ''}">${V().pctStr(eq.p, phen.baseP)}</span></strong>
          <small>Awal: ${V().fmtRp(eq.baseRp)}${phen.priceUnit} (Indeks P = ${V().fmtNum(eq.p)})</small>
        </div>
        <div class="kpi-card">
          <span>VOLUME TRANSAKSI (Q*)</span>
          <strong>${V().fmtNum(eq.q)} ${phen.unitName} <span class="kpi-delta ${qtyDiff < -0.1 ? 'up' : qtyDiff > 0.1 ? 'good' : ''}">${V().pctStr(eq.q, phen.baseQ)}</span></strong>
          <small>Awal: ${phen.baseQ} ${phen.unitName}/hari</small>
        </div>
        <div class="kpi-card">
          <span>NILAI TRANSAKSI PASAR (P × Q)</span>
          <strong>${V().fmtRp(eq.revRp)}</strong>
          <small>Awal: ${V().fmtRp(eq.baseRevRp)} (${V().pctStr(eq.revRp, eq.baseRevRp)})</small>
        </div>
        <div class="kpi-card">
          <span>STATUS MEKANISME PASAR</span>
          <strong style="font-size:14.5px">${escHtml(statusTitle)}</strong>
          <small>${escHtml(statusDesc)}</small>
        </div>
      </div>

      <div class="mech-chain">
        <div class="mech-title">ALUR MEKANISME FENOMENA (SEBAB → KURVA → KESEIMBANGAN)</div>
        <div class="mech-steps">
          <div class="mech-step"><b>1. PEMICU DATA</b>${escHtml(triggerText)}</div>
          <div class="mech-step"><b>2. PERGESERAN KURVA</b>${escHtml(shiftText)}</div>
          <div class="mech-step"><b>3. HASIL PASAR (E₁)</b>${escHtml(outcomeText)}</div>
        </div>
      </div>

      ${prog.microPredicted ? `
        <div class="pred-tracker">
          <div class="pred-tracker-head">
            <span>VALIDASI PREDIKSIMU SECARA LANGSUNG</span>
            <span>Bandingkan dugaan awal vs simulasi</span>
          </div>
          <div class="pred-grid">${trackerHtml}</div>
        </div>
      ` : ''}

      <details class="model-detail" style="margin-top:0">
        <summary>Inspektor Model Matematis &amp; Surplus Pasar</summary>
        <p style="margin:8px 0 4px"><strong>Permintaan (Minat Beli):</strong> Qd = ${V().fmtNum(eq.a)} − 2P &nbsp;|&nbsp; <strong>Penawaran (Stok/Suplai):</strong> Qs = ${V().fmtNum(eq.c)} + 2P</p>
        <p style="margin:4px 0"><strong>Titik Keseimbangan (Qd = Qs):</strong> P* = (${V().fmtNum(eq.a)} − ${V().fmtNum(eq.c)}) ÷ 4 = <strong>${V().fmtNum(eq.p)}</strong> (${V().fmtRp(eq.priceRp)}), Q* = <strong>${V().fmtNum(eq.q)} ${phen.unitName}</strong></p>
        <p style="margin:4px 0" class="small">Indeks Surplus Konsumen ≈ ${Math.round(eq.cs)} · Surplus Produsen ≈ ${Math.round(eq.ps)} · Nilai Rupiah diskalakan untuk ilustrasi simulasi fenomena.</p>
      </details>
    `;
  }

  /* STAGE 2: Live Micro Simulator Workspace */
  function renderMicroSim(db, state) {
    const phen = P()[state.phenomenon];
    const supInfo = shiftPillInfo(state.supplyShock, false);
    const demInfo = shiftPillInfo(state.demandShock, true);
    const pendingSc = state.pendingScenario ? phen.scenarios.find(s => s.id === state.pendingScenario) : null;

    return `<div class="sim-shell">
      ${journeyBar(db, state, phen.id)}
      <div class="sim-workspace">
        <!-- LEFT: Reactive Market Scene + 2 Sliders Directly Below -->
        <section class="sim-panel">
          <div class="sim-panel-head">
            <div>
              <span class="eyebrow">SIMULASI INTERAKTIF · ${escHtml(phen.shortTitle.toUpperCase())}</span>
              <h2 style="margin-top:6px">${escHtml(phen.title)}</h2>
            </div>
            <button class="sc-reset" data-action="micro-reset">↺ Reset ke Awal (E₀)</button>
          </div>

          <div id="micro-scene-slot">
            ${V().renderMicroScene(phen.id, state.supplyShock, state.demandShock, false)}
          </div>

          <!-- 2 SLIDERS DIRECTLY BELOW ILLUSTRATION WITH EVERYDAY + ACADEMIC LABELS -->
          <div class="slider-dock">
            <div class="slider-card">
              <div class="slider-top">
                <div class="slider-titles">
                  <span class="slider-everyday">${escHtml(phen.supplyTerm.everyday)}</span>
                  <span class="slider-academic"><span class="acad-pill">${escHtml(phen.supplyTerm.academic)}</span> Mengubah jumlah barang tersedia di ilustrasi</span>
                </div>
                <span id="supply-shift-badge" class="shift-pill ${supInfo.cls}">${supInfo.text}</span>
              </div>
              <div class="slider-control">
                <button class="step-btn" data-action="supply-minus" aria-label="Kurangi stok dan penawaran">−</button>
                <input id="supply-shock" type="range" min="-20" max="20" step="1" value="${state.supplyShock}" aria-label="${escHtml(phen.supplyTerm.everyday)} (${escHtml(phen.supplyTerm.academic)})">
                <button class="step-btn" data-action="supply-plus" aria-label="Tambah stok dan penawaran">+</button>
              </div>
              <div class="slider-scale">
                <span>← ${escHtml(phen.supplyTerm.lowHint)}</span>
                <span>Normal</span>
                <span>${escHtml(phen.supplyTerm.highHint)} →</span>
              </div>
            </div>

            <div class="slider-card is-demand">
              <div class="slider-top">
                <div class="slider-titles">
                  <span class="slider-everyday">${escHtml(phen.demandTerm.everyday)}</span>
                  <span class="slider-academic"><span class="acad-pill">${escHtml(phen.demandTerm.academic)}</span> Mengubah antrean pembeli di ilustrasi</span>
                </div>
                <span id="demand-shift-badge" class="shift-pill ${demInfo.cls}">${demInfo.text}</span>
              </div>
              <div class="slider-control">
                <button class="step-btn" data-action="demand-minus" aria-label="Kurangi minat beli dan permintaan">−</button>
                <input id="demand-shock" type="range" min="-20" max="20" step="1" value="${state.demandShock}" aria-label="${escHtml(phen.demandTerm.everyday)} (${escHtml(phen.demandTerm.academic)})">
                <button class="step-btn" data-action="demand-plus" aria-label="Tambah minat beli dan permintaan">+</button>
              </div>
              <div class="slider-scale">
                <span>← ${escHtml(phen.demandTerm.lowHint)}</span>
                <span>Normal</span>
                <span>${escHtml(phen.demandTerm.highHint)} →</span>
              </div>
            </div>
          </div>

          <!-- Scenario Quick-Tests with 1-Data Prediction Quiz -->
          <div class="scenario-section">
            <div class="scenario-label">
              <span>UJI SKENARIO PERUBAHAN 1 DATA (TEBAK DULU → LIHAT KURVA)</span>
            </div>
            <div class="scenario-chips">
              ${phen.scenarios.map(sc => {
                const isActive = state.supplyShock === sc.supply && state.demandShock === sc.demand;
                return `<button class="sc-chip ${isActive ? 'active' : ''}" data-action="ask-scenario:${sc.id}">${escHtml(sc.label)}</button>`;
              }).join('')}
            </div>

            ${pendingSc ? `
              <div class="scenario-quiz-box">
                <div class="row">
                  <h4>🎯 Quiz Prediksi Skenario: ${escHtml(pendingSc.label)}</h4>
                  <button class="sc-reset" data-action="close-scenario-quiz">Tutup</button>
                </div>
                <p style="margin:0;font-size:13.5px;color:#3b2f12">${escHtml(pendingSc.quizPrompt)}</p>
                <div class="scenario-quiz-opts">
                  ${pendingSc.quizOptions.map(opt => {
                    const answered = !!state.scenarioQuizAnswer;
                    let cls = '';
                    if (answered && opt === pendingSc.quizAnswer) cls = 'correct';
                    else if (answered && opt === state.scenarioQuizAnswer && opt !== pendingSc.quizAnswer) cls = 'wrong';
                    return `<button class="sq-opt ${cls}" data-action="answer-scenario:${pendingSc.id}:${escHtml(opt)}" ${answered ? 'disabled' : ''}>${escHtml(opt)}</button>`;
                  }).join('')}
                </div>
                ${state.scenarioQuizAnswer ? `
                  <div class="sq-feedback">
                    <strong>${state.scenarioQuizAnswer === pendingSc.quizAnswer ? '✓ Tepat!' : '↺ Berbeda dari dugaanmu — perhatikan kurvanya!'}</strong>
                    ${escHtml(pendingSc.quizExplain)}
                  </div>
                ` : ''}
              </div>
            ` : ''}
          </div>
        </section>

        <!-- RIGHT: Informative Curve Lab & Live Telemetry -->
        <section class="sim-panel">
          <div class="sim-panel-head">
            <div>
              <span class="badge">PANEL KURVA SIMULASI</span>
              <h2 style="margin-top:6px">Keseimbangan &amp; Mekanisme Pasar</h2>
            </div>
            <div class="curve-toolbar">
              <button class="tool-toggle ${state.curveBase !== false ? 'on' : ''}" data-action="toggle-curve:base">Kurva Awal (E₀)</button>
              <button class="tool-toggle ${state.curvePressure !== false ? 'on' : ''}" data-action="toggle-curve:pressure">Tekanan di P₀</button>
              <button class="tool-toggle ${state.curveSurplus ? 'on' : ''}" data-action="toggle-curve:surplus">Area Surplus</button>
            </div>
          </div>

          <div id="micro-curve-slot">
            ${renderMicroRightContent(db, state)}
          </div>

          <div class="buttons" style="margin-top:4px;justify-content:space-between">
            <button class="btn secondary" data-action="sim-step:phenomenon">← Ubah Prediksi</button>
            <button class="btn" data-action="phenomenon-finish">Uji Pemahaman &amp; Buka Skala Makro →</button>
          </div>
        </section>
      </div>
    </div>`;
  }

  /* STAGE 3: Micro Validation, Concept Mastery, and Macro Unlock */
  function renderMicroResult(db, state) {
    const phen = P()[state.phenomenon];
    const prog = getProgress(db, phen.id);
    const correctPreds = phen.predictions.filter(q => prog.microPredictions[q.id] === q.answer).length;
    const allMasteryPicked = phen.microMastery.every((_, i) => prog.microMasteryAns[i] !== undefined);
    const allMasteryCorrect = phen.microMastery.every((m, i) => prog.microMasteryAns[i] === m.answer);

    return `<div class="sim-shell">
      ${journeyBar(db, state, phen.id)}
      <section class="card panel">
        <span class="eyebrow">EVALUASI SKALA MIKRO · ${escHtml(phen.shortTitle.toUpperCase())}</span>
        <h1 style="margin:10px 0 6px">Hasil Prediksi &amp; Pemahaman Pasar</h1>
        <p class="sub">Cocokkan seluruh prediksimu dengan hasil simulasi kurva, lalu selesaikan 2 uji pemahaman singkat untuk membuka <strong>Dampak Makro (Skala Kota &amp; Negara)</strong>.</p>

        <div class="feedback ${correctPreds >= 3 ? '' : 'diff'}" style="margin-top:16px">
          ${window.mascot ? window.mascot(correctPreds >= 3 ? 'cheer' : 'think', 'feedback-mascot') : ''}
          <strong>${correctPreds} dari ${phen.predictions.length} prediksimu tepat sesuai simulasi kurva!</strong>
          <p style="margin:6px 0 0">Setiap perubahan 1 data di pasar (stok/suplai atau minat beli) menggeser kurva secara sistematis dan menciptakan titik keseimbangan baru E₁.</p>
        </div>

        <div class="pred-grid" style="margin-top:16px">
          ${phen.predictions.map((q, i) => {
            const ans = prog.microPredictions[q.id] || '—';
            const ok = ans === q.answer;
            return `<div class="pred-chip" style="padding:14px">
              <div class="pc-q"><strong>#${i + 1}</strong> · ${escHtml(q.dataTag)}</div>
              <div class="pc-row" style="margin:6px 0">
                <span>Prediksimu: ${escHtml(ans)}</span>
                <span class="pc-badge ${ok ? 'match' : 'diff'}">${ok ? '✓ Tepat' : `Seharusnya: ${q.answer}`}</span>
              </div>
              <p class="small" style="margin:4px 0 0">${escHtml(q.explain)}</p>
            </div>`;
          }).join('')}
        </div>

        <div style="margin-top:24px">
          <span class="badge">UJI PEMAHAMAN MIKRO (SYARAT MEMBUKA TINGKAT MAKRO)</span>
          ${phen.microMastery.map((m, i) => {
            const chosen = prog.microMasteryAns[i];
            const checked = prog.microMasteryChecked;
            return `<div class="mastery-card">
              <span class="tiny-label">PERTANYAAN KONSEP ${i + 1} DARI ${phen.microMastery.length}</span>
              <h3>${escHtml(m.q)}</h3>
              ${m.choices.map((c, ci) => {
                let cls = chosen === ci ? 'selected' : '';
                if (checked) {
                  if (ci === m.answer) cls = 'correct';
                  else if (chosen === ci && ci !== m.answer) cls = 'wrong';
                }
                return `<button class="mastery-opt ${cls}" data-action="micro-mastery-pick:${i}:${ci}" ${prog.microSolved ? 'disabled' : ''}>${escHtml(c)}</button>`;
              }).join('')}
              ${checked ? `<p class="small" style="margin:10px 0 0;color:${chosen === m.answer ? '#166534' : '#9a3412'}"><strong>${chosen === m.answer ? '✓ Benar!' : '↺ Belum tepat:'}</strong> ${escHtml(m.why)}</p>` : ''}
            </div>`;
          }).join('')}

          ${!prog.microSolved ? `
            <div class="buttons">
              <button class="btn" data-action="check-micro-mastery" ${allMasteryPicked ? '' : 'disabled'}>Periksa &amp; Pecahkan Tahap Mikro</button>
              <button class="btn secondary" data-action="sim-step:phenomenon-try">← Kembali ke Lab Simulasi</button>
            </div>
            ${prog.microMasteryChecked && !allMasteryCorrect ? `<p class="small" style="color:#9a3412;margin-top:8px">Pilih ulang jawaban yang tepat berdasarkan penjelasan di atas, lalu tekan periksa lagi untuk membuka tingkat Makro!</p>` : ''}
          ` : ''}
        </div>

        ${prog.microSolved ? `
          <div class="macro-unlock-banner">
            <div>
              <span class="badge" style="background:#2373f4;color:#fff">🔓 TINGKAT MAKRO TERBUKA!</span>
              <h3>Siap melihat dampak besar ke tingkat Kota &amp; Negara?</h3>
              <p>Semua prediksi &amp; materi Mikro <strong>${escHtml(phen.title)}</strong> sudah terpecahkan! Sekarang naikkan skalanya: lihat bagaimana kejadian di pasar lokal ini merambat ke perekonomian kota dan negara.</p>
            </div>
            <button class="btn" style="background:#2373f4" data-action="open-macro:${phen.id}">Masuk ke Dampak Makro →</button>
          </div>
          <div class="cascade-grid">
            ${phen.macro.bridgePoints.map(bp => `<div class="cascade-card"><span class="cascade-tag">${escHtml(bp.level)}</span><p>${escHtml(bp.text)}</p></div>`).join('')}
          </div>
        ` : ''}
      </section>
    </div>`;
  }

  /* STAGE 4: Macro Escalation Bridge & Macro Prediction Quiz */
  function renderMacroPredict(db, state) {
    const phen = P()[state.phenomenon];
    const m = phen.macro;
    const prog = getProgress(db, phen.id);
    const qs = m.predictions;
    const idx = Math.max(0, Math.min(qs.length - 1, state.macroPredIdx || 0));
    const cur = qs[idx];
    const picked = prog.macroPredictions[cur.id] || '';
    const allAnswered = qs.every(q => !!prog.macroPredictions[q.id]);

    return `<div class="sim-shell">
      ${journeyBar(db, state, phen.id)}
      <div class="cascade-grid" style="margin-top:0;margin-bottom:18px">
        ${m.bridgePoints.map(bp => `<div class="cascade-card"><span class="cascade-tag">${escHtml(bp.level)}</span><p>${escHtml(bp.text)}</p></div>`).join('')}
      </div>

      <div class="predict-layout">
        <section class="scene-preview-card">
          <div class="sim-panel-head">
            <div>
              <span class="eyebrow" style="background:#e5efff;color:#1d4ed8">${escHtml(phen.macroBadge)}</span>
              <h1 style="margin:8px 0 0;font-size:24px">${escHtml(m.title)}</h1>
            </div>
          </div>
          <div class="trigger-banner macro-banner">🌐 ${escHtml(m.triggerBadge)}</div>
          ${V().renderMacroScene(phen.id, 0, 0, true)}
          <div class="story-box">
            <p>${escHtml(m.subtitle)}</p>
          </div>
        </section>

        <section class="quiz-card">
          <div class="quiz-head">
            <span class="badge" style="background:#e5efff;color:#1d4ed8">QUIZ PREDIKSI MAKRO ${idx + 1} DARI ${qs.length}</span>
            <div class="quiz-dots">
              ${qs.map((q, i) => `<button type="button" class="quiz-dot ${i === idx ? 'active' : prog.macroPredictions[q.id] ? 'done' : ''}" data-action="macro-pred-jump:${i}" aria-label="Prediksi Makro ${i + 1}" style="border:0;padding:0;cursor:pointer"></button>`).join('')}
            </div>
          </div>
          <div><span class="data-tag macro">${escHtml(cur.dataTag)}</span></div>
          <h2 class="quiz-question">${escHtml(cur.question)}</h2>
          <p class="small" style="margin:0">Prediksi dulu dampak besarnya di tingkat kota dan negara sebelum menjalankan simulator kurva makro AD–AS.</p>

          <div class="quiz-choices">
            ${cur.options.map(opt => `
              <button class="quiz-choice ${picked === opt ? 'selected' : ''}" data-action="pick-macro-pred:${cur.id}:${escHtml(opt)}">
                <span>${escHtml(opt)}</span>
                <span class="check-dot">${picked === opt ? '✓' : ''}</span>
              </button>
            `).join('')}
          </div>

          <div class="buttons" style="margin-top:8px;justify-content:space-between">
            ${idx > 0 ? `<button class="btn secondary" data-action="macro-pred-prev">← Sebelumnya</button>` : `<span></span>`}
            ${idx < qs.length - 1
              ? `<button class="btn" data-action="macro-pred-next" ${picked ? '' : 'disabled'}>Prediksi Berikutnya →</button>`
              : `<button class="btn" style="background:#2373f4" data-action="macro-start-sim" ${allAnswered ? '' : 'disabled'}>Kunci Prediksi &amp; Buka Lab Makro →</button>`
            }
          </div>
        </section>
      </div>
    </div>`;
  }

  /* Live Right Panel for Macro Simulator (re-rendered on slider drag) */
  function renderMacroRightContent(db, state) {
    const phen = P()[state.phenomenon];
    const m = phen.macro;
    const prog = getProgress(db, phen.id);
    const mc = V().calcMacro(phen, state.macroShock, state.macroPolicy);
    const infDelta = mc.inflation - m.baseInflation;
    const gdpDelta = mc.gdp - m.baseGDP;

    const cityEffect = mc.inflation >= 4.5
      ? `Biaya hidup & belanja warga kota naik (IHK ${V().fmtNum(mc.cpi)}); daya beli tersisa ${Math.round(mc.purchasingPower)}%.`
      : mc.outputGapPct >= 1.2
      ? `Aktivitas UMKM dan perdagangan kota ramai; lapangan kerja meluas (pengangguran turun ke ${V().fmtNum(mc.unemployment)}%).`
      : `Harga kebutuhan pokok di kota relatif terkendali (IHK ${V().fmtNum(mc.cpi)}).`;

    const natEffect = `Inflasi nasional berada di ${V().fmtNum(mc.inflation)}% dengan PDB Riil Rp ${Math.round(mc.gdp).toLocaleString('id-ID')} T (celah output ${V().signedNum(mc.outputGapPct)}%) — status: ${mc.status}.`;

    const policyEffect = state.macroPolicy === 0
      ? 'Belum ada intervensi kebijakan aktif; perekonomian menanggung penuh dampak guncangan fenomena.'
      : `Intervensi kebijakan (+${state.macroPolicy}) menggeser sisi pasokan/kapasitas nasional sehingga meredam gejolak harga dan menjaga output riil.`;

    return `
      ${V().renderMacroCurve(phen.id, state.macroShock, state.macroPolicy, { showBase: state.curveBase !== false })}

      <div class="kpi-grid">
        <div class="kpi-card">
          <span>INDEKS HARGA (IHK) &amp; INFLASI</span>
          <strong>${V().fmtNum(mc.inflation)}% <span class="kpi-delta ${infDelta > 0.6 ? 'up' : infDelta < -0.3 ? 'down' : ''}">${infDelta >= 0 ? '+' : ''}${V().fmtNum(infDelta)} pp</span></strong>
          <small>IHK: ${V().fmtNum(m.baseCPI)} → <strong>${V().fmtNum(mc.cpi)}</strong></small>
        </div>
        <div class="kpi-card">
          <span>PDB RIIL NASIONAL (Y)</span>
          <strong>Rp ${Math.round(mc.gdp).toLocaleString('id-ID')} T <span class="kpi-delta ${gdpDelta < -40 ? 'up' : gdpDelta > 40 ? 'good' : ''}">${V().pctStr(mc.gdp, m.baseGDP)}</span></strong>
          <small>Celah Output vs LRAS: <strong>${V().signedNum(mc.outputGapPct)}%</strong></small>
        </div>
        <div class="kpi-card">
          <span>DAYA BELI WARGA KOTA</span>
          <strong>${Math.round(mc.purchasingPower)}%</strong>
          <small>Estimasi Pengangguran: <strong>${V().fmtNum(mc.unemployment)}%</strong></small>
        </div>
        <div class="kpi-card">
          <span>DIAGNOSIS MAKRO NEGARA</span>
          <strong style="font-size:15px">${escHtml(mc.status)}</strong>
          <small>${state.macroPolicy > 0 ? `Intervensi kebijakan aktif (+${state.macroPolicy})` : 'Tanpa intervensi kebijakan'}</small>
        </div>
      </div>

      <div class="mech-chain">
        <div class="mech-title">TRANSMISI DAMPAK REAL-TIME: KOTA → NEGARA → KEBIJAKAN</div>
        <div class="mech-steps">
          <div class="mech-step"><b>DAMPAK TINGKAT KOTA</b>${escHtml(cityEffect)}</div>
          <div class="mech-step"><b>DAMPAK TINGKAT NEGARA</b>${escHtml(natEffect)}</div>
          <div class="mech-step"><b>PERAN KEBIJAKAN</b>${escHtml(policyEffect)}</div>
        </div>
      </div>

      <div class="pred-tracker">
        <div class="pred-tracker-head">
          <span>RINGKASAN PREDIKSI MAKROMU</span>
          <span>Model AD–AS &amp; LRAS</span>
        </div>
        <div class="pred-grid">
          ${m.predictions.map((q, i) => {
            const ans = prog.macroPredictions[q.id] || '—';
            const ok = ans === q.answer;
            return `<div class="pred-chip">
              <div class="pc-q">Prediksi Makro #${i + 1}</div>
              <div class="pc-row">
                <span>${escHtml(ans)}</span>
                <span class="pc-badge ${ok ? 'match' : 'diff'}">${ok ? '✓ Sesuai Teori' : `Model: ${q.answer}`}</span>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <details class="model-detail" style="margin-top:0">
        <summary>Inspektor Model Makro AD–AS &amp; Persamaan PDB</summary>
        <p style="margin:8px 0 4px"><strong>Identitas PDB Pengeluaran:</strong> Y = C + I + G + (X − M) &nbsp;|&nbsp; <strong>Pergeseran AD:</strong> ${V().signedNum(mc.adShift)} · <strong>SRAS:</strong> ${V().signedNum(mc.srasShift)} · <strong>LRAS:</strong> ${V().signedNum(mc.lrasShift)}</p>
        <p class="small" style="margin:4px 0">Model makro agregat menyimulasikan transmisi guncangan komoditas pasar terhadap IHK, inflasi tahunan, celah output (output gap), dan efek stabilisasi kebijakan fiskal/moneter/pasokan.</p>
      </details>
    `;
  }

  /* STAGE 5: Live Macro Simulator Workspace (City & Country Illustration + AD-AS Curve) */
  function renderMacroSim(db, state) {
    const phen = P()[state.phenomenon];
    const m = phen.macro;
    const shockPill = shiftPillInfo(state.macroShock, m.modelType === 'ad_shock');
    const polPill = state.macroPolicy === 0 ? { cls: '', text: 'Belum Aktif (0)' } : { cls: 'pos', text: `Aktif (+${state.macroPolicy})` };

    return `<div class="sim-shell">
      ${journeyBar(db, state, phen.id)}
      <div class="sim-workspace">
        <section class="sim-panel">
          <div class="sim-panel-head">
            <div>
              <span class="eyebrow" style="background:#e5efff;color:#1d4ed8">SIMULATOR MAKRO · KOTA &amp; NEGARA</span>
              <h2 style="margin-top:6px">${escHtml(m.title)}</h2>
            </div>
            <button class="sc-reset" data-action="macro-reset">↺ Reset ke Normal</button>
          </div>

          <div id="macro-scene-slot">
            ${V().renderMacroScene(phen.id, state.macroShock, state.macroPolicy, false)}
          </div>

          <!-- 2 Dual-Term Macro Sliders Directly Below City & Country Illustration -->
          <div class="slider-dock">
            <div class="slider-card ${m.modelType === 'ad_shock' ? 'is-demand' : ''}">
              <div class="slider-top">
                <div class="slider-titles">
                  <span class="slider-everyday">${escHtml(m.shockTerm.everyday)}</span>
                  <span class="slider-academic"><span class="acad-pill">${escHtml(m.shockTerm.academic)}</span> Skala dampak lintas kota &amp; nasional</span>
                </div>
                <span id="macro-shock-badge" class="shift-pill ${shockPill.cls}">${shockPill.text}</span>
              </div>
              <div class="slider-control">
                <button class="step-btn" data-action="macro-shock-minus" aria-label="Kurangi guncangan makro">−</button>
                <input id="macro-shock" type="range" min="${m.shockTerm.min}" max="${m.shockTerm.max}" step="1" value="${state.macroShock}" aria-label="${escHtml(m.shockTerm.everyday)}">
                <button class="step-btn" data-action="macro-shock-plus" aria-label="Tambah guncangan makro">+</button>
              </div>
              <div class="slider-scale">
                <span>Tekanan Berat (${m.shockTerm.min})</span>
                <span>Normal (0)</span>
                <span>Ekspansi (+${m.shockTerm.max})</span>
              </div>
            </div>

            <div class="slider-card is-policy">
              <div class="slider-top">
                <div class="slider-titles">
                  <span class="slider-everyday">${escHtml(m.policyTerm.everyday)}</span>
                  <span class="slider-academic"><span class="acad-pill">${escHtml(m.policyTerm.academic)}</span> Respons Pemerintah / Bank Sentral</span>
                </div>
                <span id="macro-policy-badge" class="shift-pill ${polPill.cls}">${polPill.text}</span>
              </div>
              <div class="slider-control">
                <button class="step-btn" data-action="macro-policy-minus" aria-label="Kurangi kebijakan">−</button>
                <input id="macro-policy" type="range" min="${m.policyTerm.min}" max="${m.policyTerm.max}" step="1" value="${state.macroPolicy}" aria-label="${escHtml(m.policyTerm.everyday)}">
                <button class="step-btn" data-action="macro-policy-plus" aria-label="Tambah kebijakan">+</button>
              </div>
              <div class="slider-scale">
                <span>Tanpa Intervensi (0)</span>
                <span>Moderat</span>
                <span>Stabilisasi Penuh (+${m.policyTerm.max})</span>
              </div>
            </div>
          </div>

          <div class="scenario-section">
            <div class="scenario-label"><span>SKENARIO KEBIJAKAN &amp; GUNCANGAN NASIONAL</span></div>
            <div class="scenario-chips">
              ${m.scenarios.map(sc => {
                const isAct = state.macroShock === sc.shock && state.macroPolicy === sc.policy;
                return `<button class="sc-chip ${isAct ? 'active' : ''}" data-action="macro-scenario:${sc.id}">${escHtml(sc.label)}</button>`;
              }).join('')}
            </div>
          </div>
        </section>

        <section class="sim-panel">
          <div class="sim-panel-head">
            <div>
              <span class="badge" style="background:#e5efff;color:#1d4ed8">KURVA MAKRO KOMPLEKS · AD–AS &amp; LRAS</span>
              <h2 style="margin-top:6px">Keseimbangan Harga Umum &amp; PDB Riil</h2>
            </div>
            <div class="curve-toolbar">
              <button class="tool-toggle ${state.curveBase !== false ? 'on' : ''}" data-action="toggle-curve:base">Kurva Awal (E₀)</button>
            </div>
          </div>

          <div id="macro-curve-slot">
            ${renderMacroRightContent(db, state)}
          </div>

          <div class="buttons" style="margin-top:4px;justify-content:space-between">
            <button class="btn secondary" data-action="sim-step:macro-predict">← Prediksi Makro</button>
            <button class="btn" style="background:#2373f4" data-action="macro-finish">Lanjut ke Analisis Kebijakan Makro →</button>
          </div>
        </section>
      </div>
    </div>`;
  }

  /* STAGE 6: Macro Analysis & Mastery Completion */
  function renderMacroResult(db, state) {
    const phen = P()[state.phenomenon];
    const m = phen.macro;
    const prog = getProgress(db, phen.id);
    const correctPreds = m.predictions.filter(q => prog.macroPredictions[q.id] === q.answer).length;
    const allPicked = m.mastery.every((_, i) => prog.macroMasteryAns[i] !== undefined);
    const allCorrect = m.mastery.every((q, i) => prog.macroMasteryAns[i] === q.answer);
    const otherPhens = Object.values(P()).filter(x => x.id !== phen.id);

    return `<div class="sim-shell">
      ${journeyBar(db, state, phen.id)}
      <section class="card panel">
        <span class="eyebrow" style="background:#e5efff;color:#1d4ed8">ANALISIS MAKRO · SKALA KOTA &amp; NEGARA</span>
        <h1 style="margin:10px 0 6px">${escHtml(m.title)}</h1>
        <p class="sub">Tinjau kembali prediksimu di tingkat makro dan selesaikan 2 soal analisis kebijakan ekonomi kompleks.</p>

        <div class="feedback ${correctPreds >= 2 ? '' : 'diff'}" style="margin-top:16px">
          ${window.mascot ? window.mascot(correctPreds >= 2 ? 'cheer' : 'think', 'feedback-mascot') : ''}
          <strong>${correctPreds} dari ${m.predictions.length} prediksi makromu tepat!</strong>
          <p style="margin:6px 0 0">Kamu telah menelusuri rambatan fenomena <strong>${escHtml(phen.title)}</strong> secara utuh: dari transaksi di satu kios/kedai pasar hingga kebijakan stabilisasi ekonomi negara.</p>
        </div>

        <div class="pred-grid" style="margin-top:16px">
          ${m.predictions.map((q, i) => {
            const ans = prog.macroPredictions[q.id] || '—';
            const ok = ans === q.answer;
            return `<div class="pred-chip" style="padding:14px">
              <div class="pc-q"><strong>Makro #${i + 1}</strong> · ${escHtml(q.dataTag)}</div>
              <div class="pc-row" style="margin:6px 0">
                <span>Prediksimu: ${escHtml(ans)}</span>
                <span class="pc-badge ${ok ? 'match' : 'diff'}">${ok ? '✓ Tepat' : `Seharusnya: ${q.answer}`}</span>
              </div>
              <p class="small" style="margin:4px 0 0">${escHtml(q.explain)}</p>
            </div>`;
          }).join('')}
        </div>

        <div style="margin-top:24px">
          <span class="badge" style="background:#e5efff;color:#1d4ed8">ANALISIS KEBIJAKAN MAKRO</span>
          ${m.mastery.map((q, i) => {
            const chosen = prog.macroMasteryAns[i];
            const checked = prog.macroMasteryChecked;
            return `<div class="mastery-card">
              <span class="tiny-label">ANALISIS ${i + 1} DARI ${m.mastery.length}</span>
              <h3>${escHtml(q.q)}</h3>
              ${q.choices.map((c, ci) => {
                let cls = chosen === ci ? 'selected' : '';
                if (checked) {
                  if (ci === q.answer) cls = 'correct';
                  else if (chosen === ci && ci !== q.answer) cls = 'wrong';
                }
                return `<button class="mastery-opt ${cls}" data-action="macro-mastery-pick:${i}:${ci}" ${prog.macroSolved ? 'disabled' : ''}>${escHtml(c)}</button>`;
              }).join('')}
              ${checked ? `<p class="small" style="margin:10px 0 0;color:${chosen === q.answer ? '#166534' : '#9a3412'}"><strong>${chosen === q.answer ? '✓ Analisis Tepat!' : '↺ Periksa kembali:'}</strong> ${escHtml(q.why)}</p>` : ''}
            </div>`;
          }).join('')}

          ${!prog.macroSolved ? `
            <div class="buttons">
              <button class="btn" style="background:#2373f4" data-action="check-macro-mastery" ${allPicked ? '' : 'disabled'}>Selesaikan Analisis Makro</button>
              <button class="btn secondary" data-action="sim-step:macro-sim">← Kembali ke Lab Makro</button>
            </div>
            ${prog.macroMasteryChecked && !allCorrect ? `<p class="small" style="color:#9a3412;margin-top:8px">Perbaiki jawaban berdasarkan penjelasan agar analisis makromu tuntas.</p>` : ''}
          ` : `
            <div class="macro-unlock-banner" style="border-color:#16a34a">
              <div>
                <span class="badge" style="background:#16a34a;color:#fff">✓ FENOMENA TUNTAS: MIKRO → MAKRO</span>
                <h3>Luar biasa! Kamu memecahkan seluruh rantai fenomena ${escHtml(phen.title)}.</h3>
                <p>Ringkasan hasil simulasi Mikro dan Makro telah tersimpan otomatis di Catatan perangkat ini. Lanjutkan ke fenomena ekonomi lainnya!</p>
              </div>
              <div class="buttons" style="margin:0">
                ${otherPhens[0] ? `<button class="btn" data-action="phenomenon:${otherPhens[0].id}">Coba Fenomena: ${escHtml(otherPhens[0].shortTitle)} →</button>` : ''}
                <button class="btn secondary" data-action="goto:path">Kembali ke Dashboard</button>
              </div>
            </div>
          `}
        </div>
      </section>
    </div>`;
  }

  /* Free Exploration Mode upgraded with Phenomenon Switcher + Live Scene + 2 Dual-Term Sliders */
  function renderFreeSim(db, state) {
    const phen = P()[state.phenomenon] || P().beras;
    const supInfo = shiftPillInfo(state.supplyShock, false);
    const demInfo = shiftPillInfo(state.demandShock, true);

    return `<div class="sim-shell">
      <div class="row" style="margin-bottom:16px;flex-wrap:wrap">
        <div>
          <span class="eyebrow">SANDBOX EKSPLORASI BEBAS</span>
          <h1 style="margin:8px 0 4px;font-size:28px">Simulasi Kurva Bebas Berbasis Fenomena</h1>
          <p class="sub" style="margin:0">Pilih fenomena apa saja, geser 2 variabel di bawah ilustrasi, dan amati perubahan ilustrasi serta kurva secara langsung.</p>
        </div>
        <div class="tabs">
          ${Object.values(P()).map(f => `<button class="${f.id === phen.id ? 'active' : ''}" data-action="free-phen:${f.id}">${f.num} · ${escHtml(f.shortTitle)}</button>`).join('')}
        </div>
      </div>

      <div class="sim-workspace">
        <section class="sim-panel">
          <div class="sim-panel-head">
            <h2>${escHtml(phen.title)}</h2>
            <button class="sc-reset" data-action="micro-reset">↺ Reset ke Awal</button>
          </div>
          <div id="micro-scene-slot">
            ${V().renderMicroScene(phen.id, state.supplyShock, state.demandShock, false)}
          </div>
          <div class="slider-dock">
            <div class="slider-card">
              <div class="slider-top">
                <div class="slider-titles">
                  <span class="slider-everyday">${escHtml(phen.supplyTerm.everyday)}</span>
                  <span class="slider-academic"><span class="acad-pill">${escHtml(phen.supplyTerm.academic)}</span></span>
                </div>
                <span id="supply-shift-badge" class="shift-pill ${supInfo.cls}">${supInfo.text}</span>
              </div>
              <div class="slider-control">
                <button class="step-btn" data-action="supply-minus">−</button>
                <input id="supply-shock" type="range" min="-20" max="20" step="1" value="${state.supplyShock}">
                <button class="step-btn" data-action="supply-plus">+</button>
              </div>
            </div>
            <div class="slider-card is-demand">
              <div class="slider-top">
                <div class="slider-titles">
                  <span class="slider-everyday">${escHtml(phen.demandTerm.everyday)}</span>
                  <span class="slider-academic"><span class="acad-pill">${escHtml(phen.demandTerm.academic)}</span></span>
                </div>
                <span id="demand-shift-badge" class="shift-pill ${demInfo.cls}">${demInfo.text}</span>
              </div>
              <div class="slider-control">
                <button class="step-btn" data-action="demand-minus">−</button>
                <input id="demand-shock" type="range" min="-20" max="20" step="1" value="${state.demandShock}">
                <button class="step-btn" data-action="demand-plus">+</button>
              </div>
            </div>
          </div>
        </section>

        <section class="sim-panel">
          <div class="sim-panel-head">
            <h2>Kurva Keseimbangan Interaktif</h2>
            <div class="curve-toolbar">
              <button class="tool-toggle ${state.curveBase !== false ? 'on' : ''}" data-action="toggle-curve:base">Kurva Awal (E₀)</button>
              <button class="tool-toggle ${state.curvePressure !== false ? 'on' : ''}" data-action="toggle-curve:pressure">Tekanan di P₀</button>
              <button class="tool-toggle ${state.curveSurplus ? 'on' : ''}" data-action="toggle-curve:surplus">Area Surplus</button>
            </div>
          </div>
          <div id="micro-curve-slot">
            ${renderMicroRightContent(db, state)}
          </div>
        </section>
      </div>
    </div>`;
  }

  /* Smooth in-place DOM updates when sliders move (preserves range focus & 60fps!) */
  function syncMicroLive(db, state) {
    const phen = P()[state.phenomenon];
    const supInfo = shiftPillInfo(state.supplyShock, false);
    const demInfo = shiftPillInfo(state.demandShock, true);

    const supInput = document.getElementById('supply-shock');
    const demInput = document.getElementById('demand-shock');
    if (supInput) supInput.value = state.supplyShock;
    if (demInput) demInput.value = state.demandShock;

    const sb = document.getElementById('supply-shift-badge');
    if (sb) { sb.className = 'shift-pill ' + supInfo.cls; sb.textContent = supInfo.text; }
    const dbEl = document.getElementById('demand-shift-badge');
    if (dbEl) { dbEl.className = 'shift-pill ' + demInfo.cls; dbEl.textContent = demInfo.text; }

    const sceneSlot = document.getElementById('micro-scene-slot');
    if (sceneSlot) sceneSlot.innerHTML = V().renderMicroScene(phen.id, state.supplyShock, state.demandShock, false);

    const curveSlot = document.getElementById('micro-curve-slot');
    if (curveSlot) curveSlot.innerHTML = renderMicroRightContent(db, state);
  }

  function syncMacroLive(db, state) {
    const phen = P()[state.phenomenon];
    const m = phen.macro;
    const shockPill = shiftPillInfo(state.macroShock, m.modelType === 'ad_shock');
    const polPill = state.macroPolicy === 0 ? { cls: '', text: 'Belum Aktif (0)' } : { cls: 'pos', text: `Aktif (+${state.macroPolicy})` };

    const shInput = document.getElementById('macro-shock');
    const poInput = document.getElementById('macro-policy');
    if (shInput) shInput.value = state.macroShock;
    if (poInput) poInput.value = state.macroPolicy;

    const sb = document.getElementById('macro-shock-badge');
    if (sb) { sb.className = 'shift-pill ' + shockPill.cls; sb.textContent = shockPill.text; }
    const pb = document.getElementById('macro-policy-badge');
    if (pb) { pb.className = 'shift-pill ' + polPill.cls; pb.textContent = polPill.text; }

    const sceneSlot = document.getElementById('macro-scene-slot');
    if (sceneSlot) sceneSlot.innerHTML = V().renderMacroScene(phen.id, state.macroShock, state.macroPolicy, false);

    const curveSlot = document.getElementById('macro-curve-slot');
    if (curveSlot) curveSlot.innerHTML = renderMacroRightContent(db, state);
  }

  window.EKON_SIM = {
    getProgress,
    renderPhenomenonHub,
    renderMacroCourseView,
    renderMicroPredict,
    renderMicroSim,
    renderMicroResult,
    renderMacroPredict,
    renderMacroSim,
    renderMacroResult,
    renderFreeSim,
    syncMicroLive,
    syncMacroLive
  };
})();
