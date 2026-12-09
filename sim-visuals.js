/* EkonLab — Ilustrasi Fenomena Reaktif & Kurva Simulasi Informatif (Mikro & Makro) */
(function(){
  const fmtNum = n => String(Number(n.toFixed(1))).replace('.', ',');
  const fmtRp = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
  const signedNum = n => (n > 0 ? '+' : '') + fmtNum(n);
  const pctStr = (now, base) => {
    const pct = ((now - base) / base) * 100;
    if (Math.abs(pct) < 0.05) return '0%';
    return (pct > 0 ? '+' : '') + pct.toFixed(1).replace('.', ',') + '%';
  };

  function calcMicro(phen, supplyShock, demandShock) {
    const a = 100 + demandShock;
    const c = 20 + supplyShock;
    const p = (a - c) / 4;
    const q = a - 2 * p;
    const priceRp = p * phen.priceFactor;
    const baseRp = phen.baseP * phen.priceFactor;
    // Disequilibrium at initial price P0=20
    const qdAtP0 = a - 2 * phen.baseP;
    const qsAtP0 = c + 2 * phen.baseP;
    const gapAtP0 = qdAtP0 - qsAtP0; // >0 shortage (kelangkaan), <0 surplus (kelebihan stok)
    // Consumer & Producer surplus in model units (approximate)
    const maxP = a / 2;
    const minP = Math.max(0, -c / 2);
    const cs = 0.5 * Math.max(0, maxP - p) * q;
    const ps = 0.5 * Math.max(0, p - minP) * q;
    const revRp = priceRp * q;
    const baseRevRp = baseRp * phen.baseQ;
    return { a, c, p, q, priceRp, baseRp, qdAtP0, qsAtP0, gapAtP0, cs, ps, revRp, baseRevRp };
  }

  function calcMacro(phen, shock, policy) {
    const m = phen.macro;
    let srasShift = 0;
    let adShift = 0;
    let lrasShift = 0;

    if (m.modelType === 'sras_shock') {
      // Negative shock shifts SRAS left; policy shifts SRAS back right (85%) and mildly supports AD stability
      srasShift = shock + policy * 0.85;
      adShift = shock < 0 ? shock * 0.12 + policy * 0.15 : shock * 0.08;
      lrasShift = policy > 12 ? (policy - 12) * 0.25 : 0;
    } else {
      // ad_shock (kopi): demand expansion shifts AD right; policy strengthens productive capacity (SRAS & LRAS)
      adShift = shock;
      srasShift = policy * 0.85;
      lrasShift = policy * 0.55;
    }

    // Macro AD: Y = 100 + adShift - 1.2 * (P - 100)  => P = 100 + (100 + adShift - Y)/1.2
    // Macro SRAS: Y = 100 + srasShift + 1.2 * (P - 100) => P = 100 + (Y - 100 - srasShift)/1.2
    // Equilibrium: 100 + adShift - 1.2*(P-100) = 100 + srasShift + 1.2*(P-100)
    // => 2.4*(P-100) = adShift - srasShift
    const pIdx = 100 + (adShift - srasShift) / 2.4;
    const yIdx = 100 + (adShift + srasShift) / 2;
    const yPotIdx = 100 + lrasShift;

    const cpi = m.baseCPI * (pIdx / 100);
    const inflation = m.baseInflation + (pIdx - 100) * 0.42;
    const gdp = m.baseGDP * (yIdx / 100);
    const potGdp = m.potentialGDP * (yPotIdx / 100);
    const outputGapPct = ((yIdx - yPotIdx) / yPotIdx) * 100;
    const purchasingPower = 100 - (inflation - m.baseInflation) * 2.1 + (outputGapPct * 0.35);
    const unemployment = Math.max(2.5, Math.min(11.5, 5.2 - outputGapPct * 0.35));

    let status = 'Stabilitas Terjaga';
    let statusTone = 'ok';
    if (inflation >= 5.5 && outputGapPct <= -1.2) {
      status = 'Tekanan Stagflasi';
      statusTone = 'danger';
    } else if (inflation >= 5.2 && outputGapPct >= 1.5) {
      status = 'Overheating (Inflasi Tarikan)';
      statusTone = 'warn';
    } else if (inflation >= 4.2) {
      status = 'Waspada Inflasi';
      statusTone = 'warn';
    } else if (outputGapPct <= -2.0) {
      status = 'Perlambatan Ekonomi';
      statusTone = 'warn';
    } else if (outputGapPct >= 1.2 && inflation < 4.2) {
      status = 'Pertumbuhan Sehat';
      statusTone = 'ok';
    }

    return {
      srasShift, adShift, lrasShift,
      pIdx, yIdx, yPotIdx,
      cpi, inflation, gdp, potGdp, outputGapPct, purchasingPower, unemployment,
      status, statusTone
    };
  }

  // Helper: friendly shopper figure in SVG
  function shopperSVG(x, y, shirtColor, skinColor, bagColor, scale = 1) {
    return `<g transform="translate(${x},${y}) scale(${scale})">
      <ellipse cx="0" cy="46" rx="12" ry="4" fill="#14213d18"/>
      <line x1="-4" y1="31" x2="-6" y2="44" stroke="#283366" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="4" y1="31" x2="6" y2="44" stroke="#283366" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M-10 13 Q0 7 10 13 L12 33 L-12 33 Z" fill="${shirtColor}"/>
      <circle cx="0" cy="0" r="8.5" fill="${skinColor}"/>
      <path d="M-8.5 -1 Q-7 -10 1 -9.5 Q9 -9 8.5 -1 Q4 -5 -8.5 -1 Z" fill="#1f2a48"/>
      <rect x="9" y="21" width="9" height="10" rx="2" fill="${bagColor}" stroke="#14213d22" stroke-width="1"/>
      <path d="M11 21 Q13.5 16 16 21" fill="none" stroke="${bagColor}" stroke-width="1.6"/>
    </g>`;
  }

  // Helper: rice sack slot (filled or ghost empty)
  function riceSackSVG(x, y, filled) {
    if (!filled) {
      return `<g transform="translate(${x},${y})" opacity="0.45">
        <path d="M4 28 Q0 14 5 7 L23 7 Q28 14 24 28 Z" fill="none" stroke="#8aa39b" stroke-width="1.5" stroke-dasharray="3 3"/>
      </g>`;
    }
    return `<g transform="translate(${x},${y})">
      <path d="M3 29 Q-1 14 5 6 L23 6 Q29 14 25 29 Z" fill="#f6e2b3" stroke="#b99658" stroke-width="1.6"/>
      <path d="M6 6 L4 2 L14 4 L24 2 L22 6 Z" fill="#ebd093" stroke="#b99658" stroke-width="1.2"/>
      <line x1="6" y1="9" x2="22" y2="9" stroke="#d17b34" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="14" cy="18.5" rx="5.5" ry="4" fill="#fff9ea" opacity="0.85"/>
      <path d="M12 18.5 Q14 15.5 16 18.5" fill="none" stroke="#08756d" stroke-width="1.3"/>
    </g>`;
  }

  // Helper: coffee cup / bean bag slot
  function coffeeStockSVG(x, y, filled, isCup) {
    if (!filled) {
      return `<g transform="translate(${x},${y})" opacity="0.4">
        <rect x="4" y="6" width="18" height="22" rx="4" fill="none" stroke="#9aa7b8" stroke-width="1.5" stroke-dasharray="3 3"/>
      </g>`;
    }
    if (isCup) {
      return `<g transform="translate(${x},${y})">
        <path d="M5 9 L21 9 L19 28 L7 28 Z" fill="#ffffff" stroke="#5c3d2e" stroke-width="1.5"/>
        <rect x="3" y="6" width="20" height="3.5" rx="1.8" fill="#5c3d2e"/>
        <rect x="6" y="15" width="14" height="7" rx="1.5" fill="#d99152"/>
        <circle cx="13" cy="18.5" r="2.2" fill="#5c3d2e"/>
      </g>`;
    }
    return `<g transform="translate(${x},${y})">
      <rect x="3" y="7" width="20" height="21" rx="4" fill="#8b5a3c" stroke="#5a3622" stroke-width="1.5"/>
      <path d="M5 7 L8 3 L18 3 L21 7 Z" fill="#a8704d" stroke="#5a3622" stroke-width="1.2"/>
      <circle cx="13" cy="17.5" r="4.5" fill="#f7e3c4"/>
      <path d="M11.5 15 Q13 17.5 14.5 20" stroke="#5a3622" stroke-width="1.2" fill="none"/>
    </g>`;
  }

  // Helper: produce/staple crate slot
  function crateSVG(x, y, filled, tone) {
    if (!filled) {
      return `<g transform="translate(${x},${y})" opacity="0.4">
        <rect x="2" y="6" width="26" height="20" rx="3" fill="none" stroke="#8a9cb0" stroke-width="1.5" stroke-dasharray="3 3"/>
      </g>`;
    }
    const topFill = tone === 'green' ? '#3dbe8b' : tone === 'orange' ? '#f59e4b' : '#e05a47';
    return `<g transform="translate(${x},${y})">
      <circle cx="9" cy="8" r="4" fill="${topFill}"/>
      <circle cx="15" cy="7" r="4.5" fill="${topFill}"/>
      <circle cx="21" cy="8" r="4" fill="${topFill}"/>
      <rect x="2" y="9" width="26" height="17" rx="3" fill="#d8a25e" stroke="#8f632e" stroke-width="1.5"/>
      <line x1="2" y1="15" x2="28" y2="15" stroke="#8f632e" stroke-width="1.2"/>
      <line x1="2" y1="21" x2="28" y2="21" stroke="#8f632e" stroke-width="1.2"/>
    </g>`;
  }

  function renderMicroScene(phenId, supplyShock, demandShock, previewMode) {
    const phen = window.EKON_PHENOMENA[phenId];
    const eq = calcMicro(phen, supplyShock, demandShock);
    // Stock items: 12 slots total. Base (shock 0) = 8 filled. Range 2..12
    const stockCount = Math.max(2, Math.min(12, Math.round(8 + supplyShock * 0.28)));
    // Buyer count: 1..7. Base (shock 0) = 4.
    const buyerCount = Math.max(1, Math.min(7, Math.round(4 + demandShock * 0.16)));

    const priceDelta = eq.p - phen.baseP;
    const priceTone = priceDelta > 0.2 ? '#d9483b' : priceDelta < -0.2 ? '#0f9d58' : '#08756d';
    const priceBg = priceDelta > 0.2 ? '#fff0ee' : priceDelta < -0.2 ? '#e9fbf1' : '#e7f8f4';
    const priceArrow = priceDelta > 0.2 ? '▲' : priceDelta < -0.2 ? '▼' : '●';

    let moodText = 'Pasar Seimbang';
    let moodFill = '#d8f8ef';
    let moodStroke = '#08756d';
    if (eq.gapAtP0 > 3) {
      moodText = supplyShock < 0 && demandShock <= 0 ? 'Stok Menipis · Harga Naik!' : demandShock > 0 && supplyShock >= 0 ? 'Pembeli Membludak!' : 'Kelangkaan Ganda!';
      moodFill = '#ffe8e5';
      moodStroke = '#c93b2f';
    } else if (eq.gapAtP0 < -3) {
      moodText = supplyShock > 0 ? 'Stok Melimpah · Harga Turun' : 'Pembeli Sepi · Harga Turun';
      moodFill = '#e8f4ff';
      moodStroke = '#2373f4';
    } else if (supplyShock > 6 && demandShock > 6) {
      moodText = 'Ekspansi Pasar Seimbang';
      moodFill = '#e7faee';
      moodStroke = '#15803d';
    }

    const shirtColors = ['#2373f4', '#0ea5a4', '#f59e4b', '#6366f1', '#ec4899', '#16a34a', '#0284c7'];
    const skinColors = ['#f6c69f', '#ebb083', '#f2bd94', '#dfa378', '#f6c69f', '#e5ab7f', '#f4c19a'];
    const bagColors = ['#ffd966', '#ff9e7d', '#93c5fd', '#86efac', '#fcd34d', '#c4b5fd', '#fca5a5'];

    if (phenId === 'beras') {
      // 12 rice sack positions: 2 back shelves + 1 row resting on counter top (all 100% visible!)
      const sackPos = [
        [148, 102], [177, 102], [206, 102], [235, 102],
        [148, 134], [177, 134], [206, 134], [235, 134],
        [148, 167], [177, 167], [206, 167], [235, 167]
      ];
      const sacks = sackPos.map(([x, y], idx) => riceSackSVG(x, y, idx < stockCount)).join('');
      const buyers = Array.from({ length: buyerCount }, (_, i) => {
        const bx = 34 + i * 24;
        const by = 216 + (i % 2) * 5;
        return shopperSVG(bx, by, shirtColors[i], skinColors[i], bagColors[i], i < 3 ? 0.96 : 0.9);
      }).join('');

      return `<svg class="scene-svg" viewBox="0 0 520 300" role="img" aria-label="Ilustrasi Kios Beras Pasar Rakyat. Harga ${fmtRp(eq.priceRp)} per kg, stok tersisa ${stockCount} dari 12 karung, ${buyerCount} pembeli mengantre.">
        <defs>
          <linearGradient id="skyBeras" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e3f6ff"/><stop offset="100%" stop-color="#f7fcff"/>
          </linearGradient>
        </defs>
        <rect width="520" height="300" rx="18" fill="url(#skyBeras)"/>
        <!-- Sun & clouds -->
        <circle cx="468" cy="44" r="22" fill="#ffe580" opacity="0.85"/>
        <ellipse cx="92" cy="42" rx="34" ry="12" fill="#ffffff" opacity="0.85"/>
        <ellipse cx="114" cy="46" rx="22" ry="9" fill="#ffffff" opacity="0.85"/>
        <!-- Ground -->
        <rect x="0" y="246" width="520" height="54" fill="#e6efe9"/>
        <ellipse cx="265" cy="256" rx="205" ry="14" fill="#cfdcd5"/>

        <!-- Status pill floating top-left -->
        <g transform="translate(18,16)">
          <rect x="0" y="0" width="212" height="28" rx="14" fill="${moodFill}" stroke="${moodStroke}" stroke-width="1.4"/>
          <circle cx="15" cy="14" r="4.5" fill="${moodStroke}"/>
          <text x="27" y="18.5" font-size="11.5" font-weight="700" fill="${moodStroke}">${moodText}</text>
        </g>

        <!-- Market Stall Building -->
        <rect x="136" y="88" width="256" height="162" rx="10" fill="#fffdf7" stroke="#c8d9d2" stroke-width="3"/>
        <!-- Back shelf lines -->
        <rect x="144" y="130" width="124" height="5" rx="2" fill="#d9c097"/>
        <rect x="144" y="162" width="124" height="5" rx="2" fill="#d9c097"/>

        <!-- Merchant inside stall -->
        <g transform="translate(328, 162)">
          <circle cx="0" cy="-2" r="14" fill="#f3be91"/>
          <path d="M-14 -6 Q-11 -21 2 -20 Q15 -19 14 -6 Q5 -13 -14 -6 Z" fill="#1f2a48"/>
          <circle cx="-4.5" cy="-2" r="1.6" fill="#14213d"/><circle cx="4.5" cy="-2" r="1.6" fill="#14213d"/>
          <path d="${priceDelta > 2 ? 'M-4 5 Q0 2 4 5' : 'M-5 4 Q0 8 5 4'}" fill="none" stroke="#14213d" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M-19 14 Q0 7 19 14 L23 42 L-23 42 Z" fill="#08756d"/>
          <path d="M-9 14 L0 24 L9 14" fill="#ffffff"/>
        </g>

        <!-- Front Counter -->
        <rect x="130" y="196" width="268" height="56" rx="8" fill="#1f6f68"/>
        <rect x="140" y="204" width="248" height="11" rx="4" fill="#69baaa"/>
        <text x="264" y="236" text-anchor="middle" font-size="11.5" font-weight="800" fill="#d7f8ef" letter-spacing="1.2">KIOS BERAS MAKMUR · PASAR RAKYAT</text>

        <!-- Dynamic Rice Sacks inside stall & on counter top -->
        ${sacks}

        <!-- Striped Awning -->
        <path d="M122 92 L138 52 L390 52 L406 92 Z" fill="#08756d"/>
        <path d="M154 52 L144 92 L176 92 L182 52 Z M212 52 L208 92 L240 92 L242 52 Z M272 52 L272 92 L304 92 L302 52 Z M332 52 L338 92 L370 92 L362 52 Z" fill="#d7f8ef"/>
        <rect x="122" y="92" width="284" height="8" rx="4" fill="#065a53"/>

        <!-- LIVE PAPAN HARGA (Right Standing Board) -->
        <g transform="translate(402, 82)">
          <line x1="22" y1="90" x2="18" y2="174" stroke="#6c5234" stroke-width="5" stroke-linecap="round"/>
          <line x1="88" y1="90" x2="92" y2="174" stroke="#6c5234" stroke-width="5" stroke-linecap="round"/>
          <rect x="0" y="0" width="108" height="100" rx="11" fill="#14213d" stroke="#856540" stroke-width="3.5"/>
          <text x="54" y="20" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff0b8" letter-spacing="0.8">PAPAN HARGA</text>
          <rect x="8" y="28" width="92" height="34" rx="7" fill="${priceBg}"/>
          <text x="54" y="49" text-anchor="middle" font-size="13.5" font-weight="800" fill="${priceTone}">${fmtRp(eq.priceRp)}</text>
          <text x="54" y="75" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">per kg · ${priceArrow} ${pctStr(eq.p, phen.baseP)}</text>
          <text x="54" y="91" text-anchor="middle" font-size="9.5" fill="#9bc2b8">Awal: ${fmtRp(eq.baseRp)}</text>
        </g>

        <!-- LIVE PAPAN STOK & JUMLAH (Mounted Top-Right Inside Stall) -->
        <g transform="translate(278, 102)">
          <rect x="0" y="0" width="106" height="44" rx="8" fill="#ffffff" stroke="#b9ded4" stroke-width="1.5"/>
          <text x="8" y="15" font-size="9" font-weight="800" fill="#52647a">STOK / TERJUAL</text>
          <text x="8" y="31" font-size="13" font-weight="800" fill="#2373f4">${fmtNum(eq.q)} karung</text>
          <rect x="8" y="35" width="90" height="5" rx="2.5" fill="#e6eff5"/>
          <rect x="8" y="35" width="${Math.round((stockCount / 12) * 90)}" height="5" rx="2.5" fill="${stockCount <= 4 ? '#d9483b' : '#08756d'}"/>
        </g>

        <!-- Dynamic Shoppers Queue on Left -->
        ${buyers}
        <g transform="translate(18, 272)">
          <text x="0" y="13" font-size="11" font-weight="700" fill="#3b5163">Antrean Pembeli: ${buyerCount} orang · Stok Visual: ${stockCount}/12 karung</text>
        </g>
        ${previewMode ? `<g transform="translate(335, 266)"><rect x="0" y="0" width="170" height="22" rx="11" fill="#14213d"/><text x="85" y="14.5" text-anchor="middle" font-size="10" font-weight="700" fill="#fff0b8">Kondisi Awal Sebelum Simulasi</text></g>` : ''}
      </svg>`;
    }

    if (phenId === 'kopi') {
      const stockPos = [
        [148, 102], [174, 102], [200, 102], [226, 102],
        [148, 134], [174, 134], [200, 134], [226, 134],
        [148, 167], [174, 167], [200, 167], [226, 167]
      ];
      const items = stockPos.map(([x, y], idx) => coffeeStockSVG(x, y, idx < stockCount, idx >= 4)).join('');
      const buyers = Array.from({ length: buyerCount }, (_, i) => {
        const bx = 30 + i * 24;
        const by = 216 + (i % 2) * 5;
        return shopperSVG(bx, by, shirtColors[(i + 2) % 7], skinColors[i], bagColors[(i + 1) % 7], 0.94);
      }).join('');

      return `<svg class="scene-svg" viewBox="0 0 520 300" role="img" aria-label="Ilustrasi Kedai Kopi Nusantara. Harga ${fmtRp(eq.priceRp)} per cup, kapasitas stok ${stockCount} dari 12, ${buyerCount} pembeli mengantre.">
        <defs>
          <linearGradient id="skyKopi" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#fff5df"/><stop offset="100%" stop-color="#fffdf8"/>
          </linearGradient>
        </defs>
        <rect width="520" height="300" rx="18" fill="url(#skyKopi)"/>
        <rect x="0" y="246" width="520" height="54" fill="#ece9e1"/>
        <ellipse cx="265" cy="256" rx="205" ry="14" fill="#dad5c8"/>

        <g transform="translate(18,16)">
          <rect x="0" y="0" width="212" height="28" rx="14" fill="${moodFill}" stroke="${moodStroke}" stroke-width="1.4"/>
          <circle cx="15" cy="14" r="4.5" fill="${moodStroke}"/>
          <text x="27" y="18.5" font-size="11.5" font-weight="700" fill="${moodStroke}">${moodText}</text>
        </g>

        <!-- Cafe Building -->
        <rect x="136" y="88" width="256" height="162" rx="10" fill="#fffaf2" stroke="#dccab5" stroke-width="3"/>
        <rect x="144" y="130" width="114" height="5" rx="2" fill="#8b5a3c"/>
        <rect x="144" y="162" width="114" height="5" rx="2" fill="#8b5a3c"/>

        <!-- Espresso machine & Barista -->
        <g transform="translate(328, 162)">
          <circle cx="0" cy="-2" r="14" fill="#f3be91"/>
          <path d="M-14 -6 Q-11 -21 2 -20 Q15 -19 14 -6 Q5 -12 -14 -6 Z" fill="#2d1e17"/>
          <circle cx="-4.5" cy="-2" r="1.6" fill="#14213d"/><circle cx="4.5" cy="-2" r="1.6" fill="#14213d"/>
          <path d="M-4 4 Q0 8 4 4" fill="none" stroke="#14213d" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M-19 14 Q0 7 19 14 L23 42 L-23 42 Z" fill="#4a3022"/>
          <rect x="-10" y="18" width="20" height="22" rx="3" fill="#d99152"/>
        </g>
        <!-- Espresso machine icon -->
        <rect x="266" y="168" width="32" height="28" rx="4" fill="#3b4a5c"/>
        <rect x="272" y="175" width="20" height="8" rx="2" fill="#cbd5e1"/>

        <!-- Counter -->
        <rect x="130" y="196" width="268" height="56" rx="8" fill="#5c3d2e"/>
        <rect x="140" y="204" width="248" height="10" rx="4" fill="#d99152"/>
        <text x="264" y="236" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff1d6" letter-spacing="1.2">KEDAI KOPI NUSANTARA</text>

        ${items}

        <!-- Awning -->
        <path d="M122 92 L138 52 L390 52 L406 92 Z" fill="#5c3d2e"/>
        <path d="M154 52 L144 92 L176 92 L182 52 Z M212 52 L208 92 L240 92 L242 52 Z M272 52 L272 92 L304 92 L302 52 Z M332 52 L338 92 L370 92 L362 52 Z" fill="#ffdf9e"/>
        <rect x="122" y="92" width="284" height="8" rx="4" fill="#3e271c"/>

        <!-- LIVE PAPAN HARGA -->
        <g transform="translate(402, 82)">
          <line x1="22" y1="90" x2="18" y2="174" stroke="#5c3d2e" stroke-width="5" stroke-linecap="round"/>
          <line x1="88" y1="90" x2="92" y2="174" stroke="#5c3d2e" stroke-width="5" stroke-linecap="round"/>
          <rect x="0" y="0" width="108" height="100" rx="11" fill="#2d1e17" stroke="#d99152" stroke-width="3"/>
          <text x="54" y="20" text-anchor="middle" font-size="9.5" font-weight="800" fill="#ffe29a" letter-spacing="0.8">MENU HARGA</text>
          <rect x="8" y="28" width="92" height="34" rx="7" fill="${priceBg}"/>
          <text x="54" y="49" text-anchor="middle" font-size="13.5" font-weight="800" fill="${priceTone}">${fmtRp(eq.priceRp)}</text>
          <text x="54" y="75" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">per cup · ${priceArrow} ${pctStr(eq.p, phen.baseP)}</text>
          <text x="54" y="91" text-anchor="middle" font-size="9.5" fill="#d8b999">Awal: ${fmtRp(eq.baseRp)}</text>
        </g>

        <!-- LIVE STOK & CUP BOARD -->
        <g transform="translate(274, 102)">
          <rect x="0" y="0" width="110" height="44" rx="8" fill="#ffffff" stroke="#e4ceb6" stroke-width="1.5"/>
          <text x="8" y="15" font-size="9" font-weight="800" fill="#6b5040">TERJUAL / KAPASITAS</text>
          <text x="8" y="31" font-size="13" font-weight="800" fill="#2373f4">${fmtNum(eq.q)} cup/hari</text>
          <rect x="8" y="35" width="94" height="5" rx="2.5" fill="#efe6dc"/>
          <rect x="8" y="35" width="${Math.round((stockCount / 12) * 94)}" height="5" rx="2.5" fill="${stockCount <= 4 ? '#d9483b' : '#b4692c'}"/>
        </g>

        ${buyers}
        <g transform="translate(18, 272)">
          <text x="0" y="13" font-size="11" font-weight="700" fill="#4f3d33">Antrean Pengunjung: ${buyerCount} orang · Kapasitas Stok: ${stockCount}/12</text>
        </g>
        ${previewMode ? `<g transform="translate(335, 266)"><rect x="0" y="0" width="170" height="22" rx="11" fill="#2d1e17"/><text x="85" y="14.5" text-anchor="middle" font-size="10" font-weight="700" fill="#ffe29a">Kondisi Awal Sebelum Simulasi</text></g>` : ''}
      </svg>`;
    }

    // BBM & Distribusi Scene
    const truckCrates = [
      [34, 152], [64, 152], [94, 152],
      [34, 174], [64, 174], [94, 174]
    ];
    const shopCrates = [
      [196, 146], [226, 146], [256, 146],
      [196, 173], [226, 173], [256, 173]
    ];
    const tones = ['green', 'orange', 'red'];
    const allCrates = [...truckCrates, ...shopCrates].map(([x, y], idx) =>
      crateSVG(x, y, idx < stockCount, tones[idx % 3])
    ).join('');
    const buyers = Array.from({ length: buyerCount }, (_, i) => {
      const bx = 186 + i * 26;
      const by = 222 + (i % 2) * 4;
      return shopperSVG(bx, by, shirtColors[(i + 3) % 7], skinColors[i], bagColors[i], 0.88);
    }).join('');
    const fuelLevel = Math.max(10, Math.min(100, Math.round(50 - supplyShock * 2.2)));
    const fuelColor = fuelLevel >= 65 ? '#d9483b' : fuelLevel <= 35 ? '#16a34a' : '#e99a17';

    return `<svg class="scene-svg" viewBox="0 0 520 300" role="img" aria-label="Ilustrasi Kios Pangan dan Truk Distribusi. Harga ${fmtRp(eq.priceRp)} per paket, suplai ${stockCount} dari 12 peti.">
      <defs>
        <linearGradient id="skyBbm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e5f0ff"/><stop offset="100%" stop-color="#f7faff"/>
        </linearGradient>
      </defs>
      <rect width="520" height="300" rx="18" fill="url(#skyBbm)"/>
      <rect x="0" y="236" width="520" height="64" fill="#dde5ee"/>
      <line x1="0" y1="256" x2="520" y2="256" stroke="#ffffff" stroke-width="3" stroke-dasharray="14 12"/>

      <g transform="translate(18,16)">
        <rect x="0" y="0" width="212" height="28" rx="14" fill="${moodFill}" stroke="${moodStroke}" stroke-width="1.4"/>
        <circle cx="15" cy="14" r="4.5" fill="${moodStroke}"/>
        <text x="27" y="18.5" font-size="11.5" font-weight="700" fill="${moodStroke}">${moodText}</text>
      </g>

      <!-- Delivery Truck on Left -->
      <g>
        <rect x="24" y="142" width="104" height="68" rx="6" fill="#edf4ff" stroke="#2373f4" stroke-width="2.5"/>
        <path d="M128 164 L160 164 L170 184 L170 210 L128 210 Z" fill="#2373f4"/>
        <path d="M134 170 L156 170 L163 184 L134 184 Z" fill="#c7e4ff"/>
        <rect x="20" y="206" width="152" height="9" rx="4" fill="#1e293b"/>
        <circle cx="52" cy="220" r="13" fill="#1e293b"/><circle cx="52" cy="220" r="5" fill="#94a3b8"/>
        <circle cx="144" cy="220" r="13" fill="#1e293b"/><circle cx="144" cy="220" r="5" fill="#94a3b8"/>
        <!-- Fuel Cost Meter above truck -->
        <g transform="translate(24, 96)">
          <rect x="0" y="0" width="136" height="38" rx="8" fill="#ffffff" stroke="#cddaf0" stroke-width="1.5"/>
          <text x="9" y="15" font-size="9" font-weight="800" fill="#52647a">BIAYA BBM / ANGKUT</text>
          <rect x="9" y="22" width="84" height="8" rx="4" fill="#edf2f7"/>
          <rect x="9" y="22" width="${Math.round(fuelLevel * 0.84)}" height="8" rx="4" fill="${fuelColor}"/>
          <text x="99" y="29.5" font-size="10" font-weight="800" fill="${fuelColor}">${fuelLevel >= 65 ? 'Tinggi' : fuelLevel <= 35 ? 'Murah' : 'Normal'}</text>
        </g>
      </g>

      <!-- Grocery Kiosk on Center-Right -->
      <rect x="184" y="92" width="208" height="148" rx="10" fill="#ffffff" stroke="#c8d8f0" stroke-width="3"/>
      <path d="M174 96 L186 58 L390 58 L402 96 Z" fill="#2373f4"/>
      <path d="M204 58 L198 96 L228 96 L232 58 Z M264 58 L262 96 L292 96 L294 58 Z M326 58 L328 96 L358 96 L356 58 Z" fill="#dbeafe"/>
      <rect x="196" y="102" width="184" height="20" rx="6" fill="#1e4fa3"/>
      <text x="288" y="115.5" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff" letter-spacing="0.9">KIOS PANGAN &amp; LOGISTIK</text>
      <rect x="188" y="200" width="200" height="40" rx="6" fill="#1e4fa3"/>
      <rect x="196" y="206" width="184" height="7" rx="3" fill="#60a5fa"/>

      <!-- Stock Counter inside kiosk -->
      <g transform="translate(292, 130)">
        <rect x="0" y="0" width="92" height="44" rx="8" fill="#f5f9ff" stroke="#c8d8f0" stroke-width="1.5"/>
        <text x="8" y="16" font-size="8.5" font-weight="800" fill="#52647a">VOLUME JUAL</text>
        <text x="8" y="33" font-size="12.5" font-weight="800" fill="#2373f4">${fmtNum(eq.q)} peti</text>
      </g>

      ${allCrates}

      <!-- LIVE PAPAN HARGA -->
      <g transform="translate(402, 82)">
        <line x1="22" y1="90" x2="18" y2="168" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
        <line x1="88" y1="90" x2="92" y2="168" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
        <rect x="0" y="0" width="108" height="100" rx="11" fill="#14213d" stroke="#2373f4" stroke-width="3"/>
        <text x="54" y="20" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff0b8" letter-spacing="0.8">HARGA PAKET</text>
        <rect x="8" y="28" width="92" height="34" rx="7" fill="${priceBg}"/>
        <text x="54" y="49" text-anchor="middle" font-size="13.5" font-weight="800" fill="${priceTone}">${fmtRp(eq.priceRp)}</text>
        <text x="54" y="75" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">${priceArrow} ${pctStr(eq.p, phen.baseP)}</text>
        <text x="54" y="91" text-anchor="middle" font-size="9.5" fill="#93c5fd">Awal: ${fmtRp(eq.baseRp)}</text>
      </g>

      ${buyers}
      <g transform="translate(18, 274)">
        <text x="0" y="13" font-size="11" font-weight="700" fill="#334155">Kiriman Truk &amp; Rak: ${stockCount}/12 peti · Pembeli: ${buyerCount} warga</text>
      </g>
      ${previewMode ? `<g transform="translate(335, 268)"><rect x="0" y="0" width="170" height="22" rx="11" fill="#14213d"/><text x="85" y="14.5" text-anchor="middle" font-size="10" font-weight="700" fill="#fff0b8">Kondisi Awal Sebelum Simulasi</text></g>` : ''}
    </svg>`;
  }

  /* Informative Micro Curve SVG */
  function renderMicroCurve(phenId, supplyShock, demandShock, opts = {}) {
    const phen = window.EKON_PHENOMENA[phenId];
    const eq = calcMicro(phen, supplyShock, demandShock);
    const showBase = opts.showBase !== false;
    const showSurplus = !!opts.showSurplus;
    const showPressure = !!opts.showPressure;

    // Coordinate system: Q in [0..120], P in [0..45]
    const x = q => 74 + (q / 120) * 408;
    const y = p => 278 - (p / 45) * 236;

    // Clipped segment helper for lines inside [0..120] x [0..45]
    function demandSeg(a) {
      // Qd = a - 2P => P = (a - Q)/2
      const qStart = Math.max(0, a - 90);
      const pStart = (a - qStart) / 2;
      const qEnd = Math.min(120, a);
      const pEnd = (a - qEnd) / 2;
      return { x1: x(qStart), y1: y(pStart), x2: x(qEnd), y2: y(pEnd), qMid: (qStart + qEnd) * 0.5, pMid: (pStart + pEnd) * 0.5 };
    }
    function supplySeg(c) {
      // Qs = c + 2P => P = (Q - c)/2
      const qStart = Math.max(0, c);
      const pStart = (qStart - c) / 2;
      const qEnd = Math.min(120, c + 90);
      const pEnd = (qEnd - c) / 2;
      return { x1: x(qStart), y1: y(pStart), x2: x(qEnd), y2: y(pEnd) };
    }

    const d0 = demandSeg(100);
    const s0 = supplySeg(20);
    const d1 = demandSeg(eq.a);
    const s1 = supplySeg(eq.c);

    // Grid lines
    let grid = '';
    for (let pTick = 10; pTick <= 40; pTick += 10) {
      const py = y(pTick);
      grid += `<line x1="74" y1="${py}" x2="486" y2="${py}" stroke="#e7eef6" stroke-width="1"/>
               <text x="66" y="${py + 4}" text-anchor="end" font-size="10.5" fill="#687a90">${Math.round((pTick * phen.priceFactor) / 1000)}rb</text>`;
    }
    for (let qTick = 20; qTick <= 100; qTick += 20) {
      const qx = x(qTick);
      grid += `<line x1="${qx}" y1="42" x2="${qx}" y2="278" stroke="#e7eef6" stroke-width="1"/>
               <text x="${qx}" y="294" text-anchor="middle" font-size="10.5" fill="#687a90">${qTick}</text>`;
    }

    // Consumer & Producer Surplus shaded areas
    let surplusLayer = '';
    if (showSurplus) {
      const pTop = Math.min(45, eq.a / 2);
      const pBot = Math.max(0, -eq.c / 2);
      const qBot = Math.max(0, eq.c);
      surplusLayer = `
        <polygon points="${x(0)},${y(pTop)} ${x(eq.q)},${y(eq.p)} ${x(0)},${y(eq.p)}" fill="#0ea5a4" opacity="0.14"/>
        <polygon points="${x(0)},${y(eq.p)} ${x(eq.q)},${y(eq.p)} ${x(qBot)},${y(pBot)} ${x(0)},${y(pBot)}" fill="#2373f4" opacity="0.13"/>
        <text x="${x(eq.q * 0.28)}" y="${y((pTop + eq.p) / 2) + 4}" font-size="10" font-weight="800" fill="#08756d">Surplus Konsumen</text>
        <text x="${x(eq.q * 0.28)}" y="${y((eq.p + pBot) / 2) + 4}" font-size="10" font-weight="800" fill="#1d5bc3">Surplus Produsen</text>
      `;
    }

    // Disequilibrium pressure bracket at initial price P0 = 20
    let pressureLayer = '';
    if (showPressure && Math.abs(eq.gapAtP0) >= 2) {
      const y0 = y(phen.baseP);
      const xA = x(Math.min(eq.qdAtP0, eq.qsAtP0));
      const xB = x(Math.max(eq.qdAtP0, eq.qsAtP0));
      const isShortage = eq.gapAtP0 > 0;
      const col = isShortage ? '#d9483b' : '#2373f4';
      const label = isShortage ? `Kelangkaan ${fmtNum(Math.abs(eq.gapAtP0))} ${phen.unitName} di P₀` : `Kelebihan Stok ${fmtNum(Math.abs(eq.gapAtP0))} ${phen.unitName} di P₀`;
      pressureLayer = `
        <line x1="${xA}" y1="${y0}" x2="${xB}" y2="${y0}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${xA}" cy="${y0}" r="4" fill="${col}"/>
        <circle cx="${xB}" cy="${y0}" r="4" fill="${col}"/>
        <rect x="${(xA + xB) / 2 - 76}" y="${y0 + 8}" width="152" height="20" rx="10" fill="${col}"/>
        <text x="${(xA + xB) / 2}" y="${y0 + 21.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff">${label}</text>
      `;
    }

    // Shift arrows
    let arrows = '';
    if (Math.abs(supplyShock) >= 3) {
      const pRef = 33;
      const qOld = 20 + 2 * pRef;
      const qNew = eq.c + 2 * pRef;
      const ax1 = x(qOld), ax2 = x(qNew), ay = y(pRef);
      arrows += `
        <line x1="${ax1}" y1="${ay}" x2="${ax2}" y2="${ay}" stroke="#2373f4" stroke-width="2.5" marker-end="url(#arrowBlue)"/>
        <rect x="${(ax1 + ax2) / 2 - 42}" y="${ay - 22}" width="84" height="17" rx="8" fill="#e8f1ff" stroke="#9bc0f7"/>
        <text x="${(ax1 + ax2) / 2}" y="${ay - 10}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1d4ed8">${supplyShock < 0 ? 'Stok turun ←' : 'Stok naik →'}</text>
      `;
    }
    if (Math.abs(demandShock) >= 3) {
      const pRef = 35;
      const qOld = 100 - 2 * pRef;
      const qNew = eq.a - 2 * pRef;
      const ax1 = x(qOld), ax2 = x(qNew), ay = y(pRef);
      arrows += `
        <line x1="${ax1}" y1="${ay}" x2="${ax2}" y2="${ay}" stroke="#0891b2" stroke-width="2.5" marker-end="url(#arrowTeal)"/>
        <rect x="${(ax1 + ax2) / 2 - 46}" y="${ay - 22}" width="92" height="17" rx="8" fill="#e0f7fa" stroke="#7dd3fc"/>
        <text x="${(ax1 + ax2) / 2}" y="${ay - 10}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0e7490">${demandShock > 0 ? 'Minat naik →' : 'Minat turun ←'}</text>
      `;
    }

    const shifted = Math.abs(supplyShock) > 0 || Math.abs(demandShock) > 0;
    const eqX = x(eq.q), eqY = y(eq.p);
    const e0X = x(60), e0Y = y(20);

    return `<svg class="sim-chart-svg" viewBox="0 0 520 330" role="img" aria-label="Kurva Keseimbangan ${phen.shortTitle}. Harga keseimbangan ${fmtRp(eq.priceRp)}, jumlah ${fmtNum(eq.q)} ${phen.unitName}.">
      <defs>
        <marker id="arrowBlue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1 L10 5 L0 9 Z" fill="#2373f4"/>
        </marker>
        <marker id="arrowTeal" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1 L10 5 L0 9 Z" fill="#0891b2"/>
        </marker>
        <marker id="arrowDark" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M0 1 L10 5 L0 9 Z" fill="#14213d"/>
        </marker>
      </defs>
      <rect width="520" height="330" rx="16" fill="#fcfdff" stroke="#e2ebf5"/>
      ${grid}

      <!-- Axes -->
      <line x1="74" y1="278" x2="492" y2="278" stroke="#334155" stroke-width="2"/>
      <line x1="74" y1="278" x2="74" y2="34" stroke="#334155" stroke-width="2"/>
      <text x="14" y="25" font-size="11.5" font-weight="800" fill="#14213d">Harga (P · Rp)</text>
      <text x="488" y="316" text-anchor="end" font-size="11.5" font-weight="800" fill="#14213d">Jumlah (Q · ${phen.unitName})</text>

      ${surplusLayer}

      <!-- Baseline dashed curves -->
      ${showBase ? `
        <line x1="${d0.x1}" y1="${d0.y1}" x2="${d0.x2}" y2="${d0.y2}" stroke="#87c2cc" stroke-width="2" stroke-dasharray="6 5"/>
        <line x1="${s0.x1}" y1="${s0.y1}" x2="${s0.x2}" y2="${s0.y2}" stroke="#95a9c9" stroke-width="2" stroke-dasharray="6 5"/>
        <text x="${d0.x2 - 4}" y="${d0.y2 - 8}" text-anchor="end" font-size="10.5" font-weight="700" fill="#6b9ea8">D₀</text>
        <text x="${s0.x2 - 4}" y="${s0.y2 + 14}" text-anchor="end" font-size="10.5" font-weight="700" fill="#778ca8">S₀</text>
      ` : ''}

      <!-- Active curves -->
      <line x1="${d1.x1}" y1="${d1.y1}" x2="${d1.x2}" y2="${d1.y2}" stroke="#0891b2" stroke-width="4" stroke-linecap="round"/>
      <line x1="${s1.x1}" y1="${s1.y1}" x2="${s1.x2}" y2="${s1.y2}" stroke="#2373f4" stroke-width="4" stroke-linecap="round"/>

      <!-- Curve Direct Labels -->
      <g transform="translate(${Math.max(130, Math.min(436, d1.x2 - 22))}, ${Math.max(54, Math.min(264, d1.y2 - 16))})">
        <rect x="-48" y="-12" width="96" height="19" rx="9" fill="#0891b2"/>
        <text x="0" y="1" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">D · Minat Beli</text>
      </g>
      <g transform="translate(${Math.max(130, Math.min(436, s1.x2 - 22))}, ${Math.max(52, Math.min(240, s1.y2 + 12))})">
        <rect x="-48" y="-12" width="96" height="19" rx="9" fill="#2373f4"/>
        <text x="0" y="1" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">S · Stok/Suplai</text>
      </g>

      ${arrows}
      ${pressureLayer}

      <!-- Projection lines for active equilibrium -->
      <line x1="74" y1="${eqY}" x2="${eqX}" y2="${eqY}" stroke="#14213d" stroke-width="1.5" stroke-dasharray="4 4"/>
      <line x1="${eqX}" y1="${eqY}" x2="${eqX}" y2="278" stroke="#14213d" stroke-width="1.5" stroke-dasharray="4 4"/>

      <!-- Baseline Equilibrium E0 -->
      ${showBase ? `
        <circle cx="${e0X}" cy="${e0Y}" r="5.5" fill="#ffffff" stroke="#64748b" stroke-width="2.2"/>
        ${shifted ? `<text x="${e0X + 8}" y="${e0Y + 14}" font-size="10.5" font-weight="800" fill="#64748b">E₀</text>` : ''}
      ` : ''}

      <!-- Transition Vector E0 -> E1 -->
      ${shifted && showBase ? `<line x1="${e0X}" y1="${e0Y}" x2="${eqX}" y2="${eqY}" stroke="#14213d" stroke-width="2" marker-end="url(#arrowDark)"/>` : ''}

      <!-- Active Equilibrium Dot E1 -->
      <circle cx="${eqX}" cy="${eqY}" r="11" fill="#2373f4" opacity="0.16"/>
      <circle cx="${eqX}" cy="${eqY}" r="6.5" fill="#2373f4" stroke="#ffffff" stroke-width="2.5"/>
      <rect x="${eqX + 10}" y="${eqY - 22}" width="${shifted ? 36 : 36}" height="19" rx="9" fill="#14213d"/>
      <text x="${eqX + 28}" y="${eqY - 9.5}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff0b8">${shifted ? 'E₁' : 'E₀'}</text>

      <!-- Axis Value Pills -->
      <rect x="6" y="${eqY - 10}" width="64" height="20" rx="6" fill="#2373f4"/>
      <text x="38" y="${eqY + 3.5}" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">${fmtNum(eq.priceRp / 1000)}rb</text>

      <rect x="${eqX - 24}" y="281" width="48" height="20" rx="6" fill="#2373f4"/>
      <text x="${eqX}" y="294.5" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">${fmtNum(eq.q)}</text>
    </svg>`;
  }

  /* Reactive Macro City -> Country Panorama SVG */
  function renderMacroScene(phenId, shock, policy, previewMode) {
    const phen = window.EKON_PHENOMENA[phenId];
    const mc = calcMacro(phen, shock, policy);
    const infCol = mc.inflation >= 5.2 ? '#d9483b' : mc.inflation >= 4.0 ? '#e99a17' : '#08756d';
    const gdpCol = mc.outputGapPct <= -1.2 ? '#d9483b' : mc.outputGapPct >= 1.0 ? '#16a34a' : '#2373f4';
    const policyActive = policy >= 4;
    const infBarW = Math.max(12, Math.min(118, Math.round((mc.inflation / 9) * 118)));
    const gdpBarW = Math.max(18, Math.min(118, Math.round(((mc.gdp - 4600) / 1600) * 118)));
    const cityActivity = Math.max(2, Math.min(6, Math.round(4 + mc.outputGapPct * 0.45)));

    const cityTitle = phenId === 'beras' ? 'SKALA KOTA · PASAR & RUMAH TANGGA' : phenId === 'kopi' ? 'SKALA KOTA · UMKM & TENAGA KERJA' : 'SKALA KOTA · ANGKUTAN & HARGA TOKO';
    const natTitle = phenId === 'beras' ? 'SKALA NEGARA · PANGAN & BI' : phenId === 'kopi' ? 'SKALA NEGARA · PDB & PASOKAN' : 'SKALA NEGARA · LOGISTIK & FISKAL';

    // City buildings with lit windows based on cityActivity
    const buildings = [
      { x: 24, y: 120, w: 36, h: 100, c: '#7fa7c9' },
      { x: 64, y: 95, w: 42, h: 125, c: '#5988b8' },
      { x: 110, y: 132, w: 34, h: 88, c: '#6aa4a0' },
      { x: 148, y: 108, w: 40, h: 112, c: '#4876a8' },
      { x: 192, y: 144, w: 32, h: 76, c: '#73a3c7' }
    ].map((b, bi) => {
      const lit = bi < cityActivity;
      let wins = '';
      for (let wy = b.y + 12; wy < b.y + b.h - 14; wy += 16) {
        wins += `<rect x="${b.x + 7}" y="${wy}" width="8" height="8" rx="1.5" fill="${lit ? '#fff0a8' : '#cbd5e1'}"/>`;
        wins += `<rect x="${b.x + b.w - 15}" y="${wy}" width="8" height="8" rx="1.5" fill="${lit ? '#fff0a8' : '#cbd5e1'}"/>`;
      }
      return `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="4" fill="${b.c}"/>${wins}`;
    }).join('');

    return `<svg class="scene-svg" viewBox="0 0 520 300" role="img" aria-label="Ilustrasi Dampak Makro Skala Kota dan Negara. Inflasi ${fmtNum(mc.inflation)}%, PDB Riil ${Math.round(mc.gdp)} Triliun Rupiah.">
      <defs>
        <linearGradient id="skyMacro" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e4f2fe"/><stop offset="100%" stop-color="#f6fbfa"/>
        </linearGradient>
      </defs>
      <rect width="520" height="300" rx="18" fill="url(#skyMacro)"/>

      <!-- Left Zone: SKALA KOTA -->
      <rect x="12" y="14" width="228" height="272" rx="14" fill="#ffffff" stroke="#cde1ec" stroke-width="1.8"/>
      <rect x="20" y="22" width="212" height="24" rx="8" fill="#e6f5f2"/>
      <text x="126" y="37.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#08756d">${cityTitle}</text>

      <!-- City Skyline -->
      ${buildings}
      <rect x="20" y="218" width="212" height="8" rx="3" fill="#94a3b8"/>

      <!-- City Live Telemetry Pill -->
      <rect x="22" y="234" width="208" height="44" rx="10" fill="#f6fafc" stroke="#dbe6ef"/>
      <text x="32" y="250" font-size="9.5" font-weight="800" fill="#52647a">IHK KOTA · DAYA BELI</text>
      <text x="32" y="268" font-size="13" font-weight="800" fill="${infCol}">IHK ${fmtNum(mc.cpi)}</text>
      <text x="122" y="268" font-size="11.5" font-weight="700" fill="#14213d">Daya Beli ${Math.round(mc.purchasingPower)}%</text>

      <!-- Transmission Bridge Arrow -->
      <g transform="translate(242, 128)">
        <rect x="0" y="0" width="36" height="42" rx="10" fill="#14213d"/>
        <text x="18" y="18" text-anchor="middle" font-size="8" font-weight="800" fill="#fff0b8">EFEK</text>
        <text x="18" y="33" text-anchor="middle" font-size="14" font-weight="800" fill="#65d0f4">→</text>
      </g>

      <!-- Right Zone: SKALA NEGARA -->
      <rect x="280" y="14" width="228" height="272" rx="14" fill="#ffffff" stroke="#cbdcf2" stroke-width="1.8"/>
      <rect x="288" y="22" width="212" height="24" rx="8" fill="#e7f0ff"/>
      <text x="394" y="37.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#1d4ed8">${natTitle}</text>

      <!-- Stylized Archipelago / National Hub Graphic -->
      <g transform="translate(296, 58)">
        <rect x="0" y="0" width="196" height="82" rx="12" fill="#edf6ff" stroke="#d5e6fa"/>
        <!-- Stylized Nusantara islands silhouette -->
        <path d="M16 44 Q28 28 46 38 Q56 46 42 54 Q26 56 16 44 Z" fill="#0d9488" opacity="0.82"/>
        <path d="M52 54 Q76 50 98 56 Q96 64 68 64 Q54 62 52 54 Z" fill="#08756d" opacity="0.9"/>
        <path d="M74 28 Q94 20 108 34 Q102 48 82 46 Q70 40 74 28 Z" fill="#14b8a6" opacity="0.82"/>
        <path d="M116 32 Q128 24 134 38 Q128 50 118 46 Z" fill="#0d9488" opacity="0.82"/>
        <path d="M148 36 Q168 28 182 44 Q174 56 154 52 Z" fill="#08756d" opacity="0.85"/>
        <!-- National Policy / Reserve Indicator -->
        <rect x="6" y="6" width="184" height="19" rx="9.5" fill="${policyActive ? '#dcfce7' : '#fff3cd'}" stroke="${policyActive ? '#16a34a' : '#e99a17'}"/>
        <text x="98" y="18.5" text-anchor="middle" font-size="8.8" font-weight="800" fill="${policyActive ? '#166534' : '#854d0e'}">${policyActive ? `✓ Intervensi (+${policy}) · Meredam Tekanan` : 'Belum Ada Intervensi Kebijakan'}</text>
      </g>

      <!-- National Gauges -->
      <g transform="translate(296, 150)">
        <rect x="0" y="0" width="196" height="58" rx="10" fill="#fafcff" stroke="#dce7f5"/>
        <text x="12" y="18" font-size="9" font-weight="800" fill="#52647a">INFLASI NASIONAL</text>
        <text x="184" y="18" text-anchor="end" font-size="13" font-weight="800" fill="${infCol}">${fmtNum(mc.inflation)}%</text>
        <rect x="12" y="27" width="172" height="9" rx="4.5" fill="#e6edf6"/>
        <rect x="12" y="27" width="${Math.min(172, Math.round(infBarW * 1.45))}" height="9" rx="4.5" fill="${infCol}"/>
        <text x="12" y="50" font-size="9.5" font-weight="700" fill="${infCol}">Status: ${mc.status}</text>
      </g>

      <g transform="translate(296, 216)">
        <rect x="0" y="0" width="196" height="62" rx="10" fill="#fafcff" stroke="#dce7f5"/>
        <text x="12" y="18" font-size="9" font-weight="800" fill="#52647a">PDB RIIL NASIONAL</text>
        <text x="184" y="18" text-anchor="end" font-size="12.5" font-weight="800" fill="${gdpCol}">Rp ${Math.round(mc.gdp).toLocaleString('id-ID')} T</text>
        <rect x="12" y="27" width="172" height="9" rx="4.5" fill="#e6edf6"/>
        <rect x="12" y="27" width="${Math.min(172, Math.round(gdpBarW * 1.45))}" height="9" rx="4.5" fill="${gdpCol}"/>
        <text x="12" y="51" font-size="9.2" font-weight="700" fill="#334155">Celah Output ${signedNum(mc.outputGapPct)}% · Pengangguran ${fmtNum(mc.unemployment)}%</text>
      </g>
      ${previewMode ? `<g transform="translate(170, 276)"><rect x="0" y="0" width="180" height="20" rx="10" fill="#14213d"/><text x="90" y="13.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff0b8">Kondisi Awal Sebelum Eskalasi</text></g>` : ''}
    </svg>`;
  }

  /* Informative Macro AD-AS Curve SVG */
  function renderMacroCurve(phenId, shock, policy, opts = {}) {
    const phen = window.EKON_PHENOMENA[phenId];
    const mc = calcMacro(phen, shock, policy);
    const showBase = opts.showBase !== false;

    // Coordinates: Y_idx in [70..130], P_idx in [80..120]
    const x = yv => 74 + ((yv - 70) / 60) * 408;
    const y = pv => 278 - ((pv - 80) / 40) * 236;

    // AD line: Y = 100 + adShift - 1.2*(P - 100) => P = 100 + (100 + adShift - Y)/1.2
    function adSeg(shift) {
      const p1 = 117, y1 = 100 + shift - 1.2 * (p1 - 100);
      const p2 = 83, y2 = 100 + shift - 1.2 * (p2 - 100);
      return { x1: x(Math.max(72, Math.min(128, y1))), y1: y(p1), x2: x(Math.max(72, Math.min(128, y2))), y2: y(p2) };
    }
    // SRAS line: Y = 100 + srasShift + 1.2*(P - 100)
    function srasSeg(shift) {
      const p1 = 83, y1 = 100 + shift + 1.2 * (p1 - 100);
      const p2 = 117, y2 = 100 + shift + 1.2 * (p2 - 100);
      return { x1: x(Math.max(72, Math.min(128, y1))), y1: y(p1), x2: x(Math.max(72, Math.min(128, y2))), y2: y(p2) };
    }

    const ad0 = adSeg(0), sras0 = srasSeg(0);
    const ad1 = adSeg(mc.adShift), sras1 = srasSeg(mc.srasShift);
    const eqX = x(mc.yIdx), eqY = y(mc.pIdx);
    const e0X = x(100), e0Y = y(100);
    const lrasX = x(mc.yPotIdx);

    // Output gap shaded vertical band
    let gapBand = '';
    if (Math.abs(mc.yIdx - mc.yPotIdx) >= 1.5) {
      const gx = Math.min(eqX, lrasX), gw = Math.abs(eqX - lrasX);
      const isRec = mc.yIdx < mc.yPotIdx;
      gapBand = `
        <rect x="${gx}" y="42" width="${gw}" height="236" fill="${isRec ? '#ef4444' : '#f59e0b'}" opacity="0.1"/>
        <rect x="${Math.max(82, Math.min(370, gx + gw / 2 - 54))}" y="246" width="108" height="19" rx="9" fill="${isRec ? '#fee2e2' : '#fef3c7'}" stroke="${isRec ? '#fca5a5' : '#fcd34d'}"/>
        <text x="${Math.max(136, Math.min(424, gx + gw / 2))}" y="258.5" text-anchor="middle" font-size="9.2" font-weight="800" fill="${isRec ? '#b91c1c' : '#b45309'}">${isRec ? 'Celah Perlambatan' : 'Celah Overheating'}</text>
      `;
    }

    let grid = '';
    for (let pt = 85; pt <= 115; pt += 10) {
      const py = y(pt);
      const cpiVal = (phen.macro.baseCPI * pt / 100).toFixed(0);
      grid += `<line x1="74" y1="${py}" x2="486" y2="${py}" stroke="#e7eef6" stroke-width="1"/>
               <text x="66" y="${py + 4}" text-anchor="end" font-size="10.5" fill="#687a90">${cpiVal}</text>`;
    }
    for (let yt = 80; yt <= 120; yt += 10) {
      const qx = x(yt);
      const gdpVal = Math.round(phen.macro.baseGDP * yt / 100);
      grid += `<line x1="${qx}" y1="42" x2="${qx}" y2="278" stroke="#e7eef6" stroke-width="1"/>
               <text x="${qx}" y="294" text-anchor="middle" font-size="10" fill="#687a90">${gdpVal}T</text>`;
    }

    const shifted = Math.abs(mc.adShift) > 0.2 || Math.abs(mc.srasShift) > 0.2;

    return `<svg class="sim-chart-svg" viewBox="0 0 520 330" role="img" aria-label="Kurva Makro AD-AS. IHK ${fmtNum(mc.cpi)}, PDB Riil Rp ${Math.round(mc.gdp)} Triliun.">
      <defs>
        <marker id="arrowMacro" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
          <path d="M0 1 L10 5 L0 9 Z" fill="#14213d"/>
        </marker>
      </defs>
      <rect width="520" height="330" rx="16" fill="#fcfdff" stroke="#e2ebf5"/>
      ${grid}
      ${gapBand}

      <!-- Axes -->
      <line x1="74" y1="278" x2="492" y2="278" stroke="#334155" stroke-width="2"/>
      <line x1="74" y1="278" x2="74" y2="34" stroke="#334155" stroke-width="2"/>
      <text x="12" y="25" font-size="11.5" font-weight="800" fill="#14213d">Tingkat Harga (IHK)</text>
      <text x="488" y="316" text-anchor="end" font-size="11.5" font-weight="800" fill="#14213d">Output / PDB Riil (Y · Triliun Rp)</text>

      <!-- LRAS Potential Output Line -->
      <line x1="${lrasX}" y1="42" x2="${lrasX}" y2="278" stroke="#08756d" stroke-width="2.2" stroke-dasharray="6 4"/>
      <rect x="${lrasX - 38}" y="22" width="76" height="18" rx="9" fill="#d8f8ef" stroke="#08756d"/>
      <text x="${lrasX}" y="34" text-anchor="middle" font-size="9.5" font-weight="800" fill="#065f59">LRAS (Potensial)</text>

      <!-- Baseline AD0 / SRAS0 -->
      ${showBase ? `
        <line x1="${ad0.x1}" y1="${ad0.y1}" x2="${ad0.x2}" y2="${ad0.y2}" stroke="#87c2cc" stroke-width="2" stroke-dasharray="5 5"/>
        <line x1="${sras0.x1}" y1="${sras0.y1}" x2="${sras0.x2}" y2="${sras0.y2}" stroke="#95a9c9" stroke-width="2" stroke-dasharray="5 5"/>
      ` : ''}

      <!-- Active AD1 / SRAS1 -->
      <line x1="${ad1.x1}" y1="${ad1.y1}" x2="${ad1.x2}" y2="${ad1.y2}" stroke="#0891b2" stroke-width="4" stroke-linecap="round"/>
      <line x1="${sras1.x1}" y1="${sras1.y1}" x2="${sras1.x2}" y2="${sras1.y2}" stroke="#2373f4" stroke-width="4" stroke-linecap="round"/>

      <!-- Curve Labels -->
      <g transform="translate(${Math.max(136, Math.min(422, ad1.x2 - 12))}, ${Math.min(262, ad1.y2 - 12)})">
        <rect x="-60" y="-11" width="120" height="19" rx="9" fill="#0891b2"/>
        <text x="0" y="2" text-anchor="middle" font-size="9.3" font-weight="800" fill="#ffffff">AD · Belanja Nasional</text>
      </g>
      <g transform="translate(${Math.max(136, Math.min(418, sras1.x2 - 12))}, ${Math.max(66, sras1.y2 + 6)})">
        <rect x="-65" y="-11" width="130" height="19" rx="9" fill="#2373f4"/>
        <text x="0" y="2" text-anchor="middle" font-size="9.3" font-weight="800" fill="#ffffff">SRAS · Pasokan Agregat</text>
      </g>

      <!-- Projection Lines -->
      <line x1="74" y1="${eqY}" x2="${eqX}" y2="${eqY}" stroke="#14213d" stroke-width="1.5" stroke-dasharray="4 4"/>
      <line x1="${eqX}" y1="${eqY}" x2="${eqX}" y2="278" stroke="#14213d" stroke-width="1.5" stroke-dasharray="4 4"/>

      ${showBase ? `<circle cx="${e0X}" cy="${e0Y}" r="5" fill="#fff" stroke="#64748b" stroke-width="2"/>` : ''}
      ${shifted && showBase ? `<line x1="${e0X}" y1="${e0Y}" x2="${eqX}" y2="${eqY}" stroke="#14213d" stroke-width="2" marker-end="url(#arrowMacro)"/>` : ''}

      <circle cx="${eqX}" cy="${eqY}" r="11" fill="#2373f4" opacity="0.16"/>
      <circle cx="${eqX}" cy="${eqY}" r="6.5" fill="#2373f4" stroke="#ffffff" stroke-width="2.5"/>
      <rect x="${eqX + 10}" y="${eqY - 22}" width="38" height="19" rx="9" fill="#14213d"/>
      <text x="${eqX + 29}" y="${eqY - 9.5}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff0b8">${shifted ? 'E₁' : 'E₀'}</text>

      <!-- Axis Value Pills -->
      <rect x="6" y="${eqY - 10}" width="64" height="20" rx="6" fill="#14213d"/>
      <text x="38" y="${eqY + 3.5}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff0b8">${fmtNum(mc.cpi)}</text>

      <rect x="${eqX - 28}" y="281" width="56" height="20" rx="6" fill="#2373f4"/>
      <text x="${eqX}" y="294.5" text-anchor="middle" font-size="10" font-weight="800" fill="#ffffff">${Math.round(mc.gdp)}T</text>
    </svg>`;
  }

  window.EKON_VISUALS = {
    fmtNum,
    fmtRp,
    signedNum,
    pctStr,
    calcMicro,
    calcMacro,
    renderMicroScene,
    renderMicroCurve,
    renderMacroScene,
    renderMacroCurve
  };
})();
