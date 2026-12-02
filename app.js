document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. ระบบเปลี่ยน THEME ร่วมกันทั้งเครือข่าย SEIKO
  // ==========================================
  const themes = [
    { id: 'abyssal',  label: 'ABYSSAL' },
    { id: 'phosphor', label: 'PHOSPHOR' },
    { id: 'amber',    label: 'AMBER CRT' },
    { id: 'titanium', label: 'TITANIUM' }
  ];

  let currentThemeIdx = 0;
  const savedThemeId = localStorage.getItem('seiko_labs_theme');
  if (savedThemeId) {
    const idx = themes.findIndex(t => t.id === savedThemeId);
    if (idx !== -1) currentThemeIdx = idx;
  }

  function applyTheme(idx) {
    const t = themes[idx];
    document.documentElement.setAttribute('data-theme', t.id);
    document.getElementById('themeLabel').textContent = t.label;
    localStorage.setItem('seiko_labs_theme', t.id);
  }

  document.getElementById('themeBtn').addEventListener('click', () => {
    currentThemeIdx = (currentThemeIdx + 1) % themes.length;
    applyTheme(currentThemeIdx);
  });
  applyTheme(currentThemeIdx);

  // ==========================================
  // 2. ระบบสลับโหมด (4 โหมด)
  // ==========================================
  const modeTabs = document.querySelectorAll('.m-tab');
  const modeSections = document.querySelectorAll('.mode-section');

  modeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      modeTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = 'mode-' + tab.dataset.mode;
      modeSections.forEach(sec => {
        sec.classList.toggle('hidden', sec.id !== target);
      });
    });
  });

  // ฟังก์ชันช่วยคณิตศาสตร์ (ห.ร.ม. / ค.ร.น. / จัดรูปพหุนาม)
  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function formatSide(xCoeff, constTerm) {
    let parts = [];
    if (xCoeff !== 0) {
      if (xCoeff === 1) parts.push('x');
      else if (xCoeff === -1) parts.push('-x');
      else parts.push(`${xCoeff}x`);
    }
    if (constTerm !== 0) {
      if (parts.length === 0) {
        parts.push(`${constTerm}`);
      } else {
        parts.push(constTerm > 0 ? `+ ${constTerm}` : `- ${Math.abs(constTerm)}`);
      }
    }
    return parts.length > 0 ? parts.join(' ') : '0';
  }

  function formatFractionSimplified(num, den) {
    if (num === 0) return '0';
    if (den < 0) { num = -num; den = -den; }
    const g = gcd(num, den);
    const sn = num / g;
    const sd = den / g;
    if (sd === 1) return `${sn}`;
    return `${sn}/${sd}`;
  }

  // ==========================================
  // 3. โหมดที่ 1: ตาชั่งสมดุลสมการ (ax + b = cx + d)
  // ==========================================
  const coeffAInput = document.getElementById('coeffA');
  const coeffBInput = document.getElementById('coeffB');
  const coeffCInput = document.getElementById('coeffC');
  const coeffDInput = document.getElementById('coeffD');
  const testXSlider = document.getElementById('testXSlider');
  const testXVal = document.getElementById('testXVal');
  const liveEquationBanner = document.getElementById('liveEquationBanner');
  const balanceStatusBadge = document.getElementById('balanceStatusBadge');
  const stepByStepContainer = document.getElementById('stepByStepContainer');

  const canvas = document.getElementById('balanceCanvas');
  const ctx = canvas.getContext('2d');

  let currentSolutionX = 4;
  let hasUniqueSolution = true;

  function solveAndRenderSteps() {
    const a = Number(coeffAInput.value) || 0;
    const b = Number(coeffBInput.value) || 0;
    const c = Number(coeffCInput.value) || 0;
    const d = Number(coeffDInput.value) || 0;

    const leftStr = formatSide(a, b);
    const rightStr = formatSide(c, d);
    liveEquationBanner.textContent = `${leftStr} = ${rightStr}`;

    const netA = a - c;
    const netConst = d - b;
    let html = '';

    html += `<div class="step-row"><strong>ขั้นที่ 1: ตั้งสมการเริ่มต้น</strong><span>${leftStr} = ${rightStr}</span></div>`;

    if (c !== 0) {
      const opText = c > 0 ? `ลบด้วย ${c}x ทั้งสองข้าง` : `บวกด้วย ${Math.abs(c)}x ทั้งสองข้าง`;
      html += `<div class="step-row"><strong>ขั้นที่ 2: รวมพจน์ตัวแปร x ไว้ฝั่งซ้าย (${opText})</strong><span>${formatSide(netA, b)} = ${d}</span></div>`;
    }

    if (b !== 0) {
      const opText = b > 0 ? `ลบด้วย ${b} ทั้งสองข้าง` : `บวกด้วย ${Math.abs(b)} ทั้งสองข้าง`;
      html += `<div class="step-row"><strong>ขั้นที่ 3: ย้ายค่าคงที่ไปฝั่งขวา (${opText})</strong><span>${netA}x = ${netConst}</span></div>`;
    }

    if (netA === 0) {
      hasUniqueSolution = false;
      if (netConst === 0) {
        html += `<div class="step-row"><strong>สรุป: มีคำตอบไม่จำกัด (Infinite Solutions)</strong><span>0 = 0 เป็นจริงเสมอ ทุกจำนวนจริง x ทำให้สมการเป็นจริง</span></div>`;
      } else {
        html += `<div class="step-row"><strong>สรุป: ไม่มีคำตอบ (No Solution)</strong><span>0 = ${netConst} เป็นเท็จ ไม่มีจำนวนจริงใดทำให้สมการเป็นจริง</span></div>`;
      }
    } else {
      hasUniqueSolution = true;
      const sol = netConst / netA;
      currentSolutionX = Number(sol.toFixed(2));
      const fracStr = formatFractionSimplified(netConst, netA);
      const solDisplay = Number.isInteger(sol) ? sol : `${fracStr} (≈ ${sol.toFixed(2)})`;
      html += `<div class="step-row"><strong>ขั้นที่ 4: หารด้วย ${netA} ทั้งสองข้าง</strong><span>x = ${solDisplay}</span></div>`;
    }

    stepByStepContainer.innerHTML = html;
    updateBalanceState();
  }

  function updateBalanceState() {
    const a = Number(coeffAInput.value) || 0;
    const b = Number(coeffBInput.value) || 0;
    const c = Number(coeffCInput.value) || 0;
    const d = Number(coeffDInput.value) || 0;
    const testX = Number(testXSlider.value);

    testXVal.textContent = `x = ${testX}`;
    const leftVal = a * testX + b;
    const rightVal = c * testX + d;
    const diff = rightVal - leftVal;

    if (Math.abs(diff) < 0.001) {
      balanceStatusBadge.textContent = `✓ สมดุล! (${leftVal} = ${rightVal})`;
    } else if (diff > 0) {
      balanceStatusBadge.textContent = `ฝั่งขวาหนักกว่า (${leftVal} < ${rightVal})`;
    } else {
      balanceStatusBadge.textContent = `ฝั่งซ้ายหนักกว่า (${leftVal} > ${rightVal})`;
    }

    drawBalanceScale(leftVal, rightVal);
  }

  function drawBalanceScale(leftVal, rightVal) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const fulcrumY = 165;

    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 55, 275, 110, 14);
    ctx.fillRect(cx - 8, fulcrumY, 16, 110);

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(cx, fulcrumY - 10);
    ctx.lineTo(cx - 16, fulcrumY + 12);
    ctx.lineTo(cx + 16, fulcrumY + 12);
    ctx.closePath();
    ctx.fill();

    const diff = rightVal - leftVal;
    const maxAngle = 0.36;
    const angle = Math.max(-maxAngle, Math.min(maxAngle, diff * 0.025));
    const isBalanced = Math.abs(diff) < 0.001;

    const armLen = 145;
    const leftX = cx - Math.cos(angle) * armLen;
    const leftY = fulcrumY - Math.sin(angle) * armLen;
    const rightX = cx + Math.cos(angle) * armLen;
    const rightY = fulcrumY + Math.sin(angle) * armLen;

    ctx.strokeStyle = isBalanced ? '#4ade80' : '#94a3b8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(leftX, leftY);
    ctx.lineTo(rightX, rightY);
    ctx.stroke();

    drawPan(ctx, leftX, leftY, `ฝั่งซ้าย = ${leftVal}`, '#38bdf8');
    drawPan(ctx, rightX, rightY, `ฝั่งขวา = ${rightVal}`, '#fbbf24');

    ctx.fillStyle = isBalanced ? '#4ade80' : '#f87171';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isBalanced ? 'สมการเป็นจริง (BALANCED)' : 'ยังไม่สมดุล (UNBALANCED)', cx, 42);
  }

  function drawPan(ctx, px, py, label, color) {
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - 32, py + 45);
    ctx.moveTo(px, py);
    ctx.lineTo(px + 32, py + 45);
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px - 42, py + 45, 84, 7);

    ctx.fillStyle = color;
    ctx.fillRect(px - 36, py + 15, 72, 30);

    ctx.fillStyle = '#03060c';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, px, py + 34);
  }

  [coeffAInput, coeffBInput, coeffCInput, coeffDInput].forEach(inp => {
    inp.addEventListener('input', solveAndRenderSteps);
  });
  testXSlider.addEventListener('input', updateBalanceState);

  document.getElementById('snapSolutionBtn').addEventListener('click', () => {
    if (!hasUniqueSolution) return;
    if (currentSolutionX < Number(testXSlider.min)) testXSlider.min = Math.floor(currentSolutionX - 5);
    if (currentSolutionX > Number(testXSlider.max)) testXSlider.max = Math.ceil(currentSolutionX + 5);
    testXSlider.value = currentSolutionX;
    updateBalanceState();
  });

  document.getElementById('randomEqBtn').addEventListener('click', () => {
    const ans = Math.floor(Math.random() * 13) - 4;
    const c = Math.floor(Math.random() * 4) + 1;
    const a = c + Math.floor(Math.random() * 4) + 1;
    const b = Math.floor(Math.random() * 15) - 5;
    const d = a * ans + b - c * ans;
    coeffAInput.value = a;
    coeffBInput.value = b;
    coeffCInput.value = c;
    coeffDInput.value = d;
    solveAndRenderSteps();
  });

  // ==========================================
  // 4. โหมดที่ 2: เครื่องมือแก้สมการเศษส่วน (Fractional Solver)
  // ==========================================
  const fa1 = document.getElementById('fa1');
  const fb1 = document.getElementById('fb1');
  const fp1 = document.getElementById('fp1');
  const fOp = document.getElementById('fOp');
  const fa2 = document.getElementById('fa2');
  const fb2 = document.getElementById('fb2');
  const fq2 = document.getElementById('fq2');
  const frNum = document.getElementById('frNum');
  const frDen = document.getElementById('frDen');

  const fracVisualBoard = document.getElementById('fracVisualBoard');
  const lcmBadge = document.getElementById('lcmBadge');
  const fracStepsContainer = document.getElementById('fracStepsContainer');

  function solveFractionalEquation() {
    const a1 = Number(fa1.value) || 0;
    const b1 = Number(fb1.value) || 0;
    const p1 = Math.max(1, Math.abs(Number(fp1.value) || 1));
    const op = Number(fOp.value); // +1 หรือ -1
    const a2 = Number(fa2.value) || 0;
    const b2 = Number(fb2.value) || 0;
    const q2 = Math.max(1, Math.abs(Number(fq2.value) || 1));
    const rn = Number(frNum.value) || 0;
    const rd = Math.max(1, Math.abs(Number(frDen.value) || 1));

    const num1Str = formatSide(a1, b1);
    const num2Str = formatSide(a2, b2);
    const opSymbol = op === 1 ? '+' : '−';

    // วาดกระดานเศษส่วนสวยงาม
    fracVisualBoard.innerHTML = `
      <div class="v-frac"><span class="v-num">${num1Str}</span><span class="v-den">${p1}</span></div>
      <span class="v-op">${opSymbol}</span>
      <div class="v-frac"><span class="v-num">${num2Str}</span><span class="v-den">${q2}</span></div>
      <span class="v-op">=</span>
      ${rd === 1 ? `<span style="color:var(--accent)">${rn}</span>` : `<div class="v-frac"><span class="v-num">${rn}</span><span class="v-den">${rd}</span></div>`}
    `;

    // หา ค.ร.น. (LCM) ของตัวส่วนทั้ง 3 ตัว
    const L = lcm(lcm(p1, q2), rd);
    lcmBadge.textContent = `ค.ร.น. ของ (${p1}, ${q2}, ${rd}) = ${L}`;

    const m1 = L / p1;
    const m2 = L / q2;
    const mr = L / rd;

    // กระจายพจน์หลังคูณ ค.ร.น.
    const expA1 = m1 * a1;
    const expB1 = m1 * b1;
    const expA2 = op * m2 * a2;
    const expB2 = op * m2 * b2;
    const rhsTotal = mr * rn;

    const totalX = expA1 + expA2;
    const totalConst = expB1 + expB2;
    const netRhs = rhsTotal - totalConst;

    let stepsHtml = '';
    stepsHtml += `<div class="step-row"><strong>ขั้นที่ 1: หา ค.ร.น. ของตัวส่วน (${p1}, ${q2}, ${rd})</strong><span>ได้ ค.ร.น. = <strong>${L}</strong> (นำ ${L} คูณตลอดทั้งสมการเพื่อกำจัดตัวส่วน)</span></div>`;

    stepsHtml += `<div class="step-row"><strong>ขั้นที่ 2: คูณ ${L} เข้าทุกพจน์ (ตัดทอนตัวส่วน)</strong><span>${m1}(${num1Str}) ${opSymbol} ${m2}(${num2Str}) = ${mr}(${rn})</span></div>`;

    const expandedLeftStr = `${formatSide(expA1, expB1)} ${expA2 >= 0 ? '+ ' + formatSide(expA2, expB2) : formatSide(expA2, expB2)}`;
    stepsHtml += `<div class="step-row"><strong>ขั้นที่ 3: กระจายตัวคูณเข้าวงเล็บ ${op === -1 ? '(ระวังกระจายเครื่องหมายลบ!)' : ''}</strong><span>${expandedLeftStr} = ${rhsTotal}</span></div>`;

    stepsHtml += `<div class="step-row"><strong>ขั้นที่ 4: รวมพจน์ที่คล้ายกันฝั่งซ้าย</strong><span>${formatSide(totalX, totalConst)} = ${rhsTotal}</span></div>`;

    if (totalX === 0) {
      stepsHtml += `<div class="step-row"><strong>สรุปคำตอบ:</strong><span>${netRhs === 0 ? 'มีคำตอบไม่จำกัด (0 = 0)' : `ไม่มีคำตอบ (0 = ${netRhs})`}</span></div>`;
    } else {
      const fracAns = formatFractionSimplified(netRhs, totalX);
      const decAns = (netRhs / totalX).toFixed(2);
      const ansText = fracAns.includes('/') ? `${fracAns} (หรือ ${decAns})` : fracAns;
      stepsHtml += `<div class="step-row"><strong>ขั้นที่ 5: ย้ายข้างและหารด้วย ${totalX}</strong><span>${totalX}x = ${netRhs} &nbsp;⇒&nbsp; <strong>x = ${ansText}</strong></span></div>`;
    }

    fracStepsContainer.innerHTML = stepsHtml;
  }

  [fa1, fb1, fp1, fOp, fa2, fb2, fq2, frNum, frDen].forEach(el => {
    el.addEventListener('input', solveFractionalEquation);
    el.addEventListener('change', solveFractionalEquation);
  });

  document.getElementById('randomFracBtn').addEventListener('click', () => {
    const denoms = [2, 3, 4, 5, 6];
    fp1.value = denoms[Math.floor(Math.random() * denoms.length)];
    fq2.value = denoms[Math.floor(Math.random() * denoms.length)];
    frDen.value = denoms[Math.floor(Math.random() * denoms.length)];
    fa1.value = Math.floor(Math.random() * 4) + 1;
    fb1.value = Math.floor(Math.random() * 9) - 4;
    fa2.value = Math.floor(Math.random() * 3) + 1;
    fb2.value = Math.floor(Math.random() * 9) - 4;
    frNum.value = Math.floor(Math.random() * 11) - 3;
    fOp.value = Math.random() > 0.45 ? '-1' : '1';
    solveFractionalEquation();
  });

  document.getElementById('trapSignPresetBtn').addEventListener('click', () => {
    fa1.value = 3; fb1.value = 1; fp1.value = 4;
    fOp.value = '-1';
    fa2.value = 2; fb2.value = -3; fq2.value = 3;
    frNum.value = 2; frDen.value = 1;
    solveFractionalEquation();
  });

  // ==========================================
  // 5. โหมดที่ 3: แบบฝึกหัด 5 ระดับ (รองรับคำตอบเศษส่วน & โจทย์ลึก)
  // ==========================================
  const problemLevelSelect = document.getElementById('problemLevelSelect');
  const problemPrompt = document.getElementById('problemPrompt');
  const userAnswerInput = document.getElementById('userAnswerInput');
  const practiceFeedback = document.getElementById('practiceFeedback');

  let currentProblem = { prompt: '', answer: 0, displayAns: '', steps: '' };

  function parseUserNumber(str) {
    str = str.trim();
    if (!str) return NaN;
    if (str.includes('/')) {
      const parts = str.split('/');
      if (parts.length !== 2) return NaN;
      const num = parseFloat(parts[0]);
      const den = parseFloat(parts[1]);
      if (isNaN(num) || isNaN(den) || den === 0) return NaN;
      return num / den;
    }
    return parseFloat(str);
  }

  function generatePracticeProblem() {
    const lvl = problemLevelSelect.value;
    userAnswerInput.value = '';
    practiceFeedback.classList.add('hidden');

    if (lvl === '1') {
      const x = Math.floor(Math.random() * 15) - 5;
      const a = Math.floor(Math.random() * 7) + 2;
      const b = Math.floor(Math.random() * 19) - 9;
      const c = a * x + b;
      currentProblem = {
        prompt: `จงหาค่าของ <strong>x</strong> จากสมการ: &nbsp; <code>${formatSide(a, b)} = ${c}</code>`,
        answer: x,
        displayAns: `${x}`,
        steps: `1) ย้าย ${b} ไปฝั่งขวา: ${a}x = ${c - b}<br>2) หารด้วย ${a} ทั้งสองข้าง: x = <strong>${x}</strong>`
      };
    } else if (lvl === '2') {
      const x = Math.floor(Math.random() * 13) - 4;
      const c = Math.floor(Math.random() * 4) + 1;
      const a = c + Math.floor(Math.random() * 4) + 2;
      const b = Math.floor(Math.random() * 15) - 7;
      const d = a * x + b - c * x;
      currentProblem = {
        prompt: `จงหาค่าของ <strong>x</strong> จากสมการ: &nbsp; <code>${formatSide(a, b)} = ${formatSide(c, d)}</code>`,
        answer: x,
        displayAns: `${x}`,
        steps: `1) รวมพจน์ x ไว้ฝั่งซ้าย: ${a - c}x + (${b}) = ${d}<br>2) ย้ายค่าคงที่: ${a - c}x = ${d - b}<br>3) หารด้วย ${a - c}: x = <strong>${x}</strong>`
      };
    } else if (lvl === '3') {
      // สมการเศษส่วน: (ax + b)/p = (cx + d)/q (คูณไขว้) หรือบวกลบเศษส่วน
      const type = Math.random() > 0.5 ? 'cross' : 'lcm';
      if (type === 'cross') {
        const p = 3, q = 4;
        const x = Math.floor(Math.random() * 9) - 2;
        const a = 2, b = 1, c = 1;
        // 4(2x + 1) = 3(x + d) => 8x + 4 = 3x + 3d => 5x + 4 = 3d (เลือก x ที่ทำให้ 5x + 4 หาร 3 ลงตัว)
        const validXs = [-2, 1, 4, 7];
        const chosenX = validXs[Math.floor(Math.random() * validXs.length)];
        const d = (4 * (a * chosenX + b) - 3 * c * chosenX) / 3;
        currentProblem = {
          prompt: `จงแก้สมการสัดส่วน (คูณไขว้): &nbsp; <code>(${formatSide(a, b)}) / ${p} = (${formatSide(c, d)}) / ${q}</code>`,
          answer: chosenX,
          displayAns: `${chosenX}`,
          steps: `1) คูณไขว้ทั้งสองข้าง: ${q}(${formatSide(a, b)}) = ${p}(${formatSide(c, d)})<br>2) กระจายวงเล็บ: ${q * a}x + ${q * b} = ${p * c}x + ${p * d}<br>3) ย้ายข้างแก้สมการ: ${q * a - p * c}x = ${p * d - q * b} &nbsp;⇒&nbsp; <strong>x = ${chosenX}</strong>`
        };
      } else {
        // (x + 2)/3 - (x - 1)/2 = k
        const k = Math.floor(Math.random() * 4) - 2; // -2 ถึง 1
        // คูณ 6: 2(x + 2) - 3(x - 1) = 6k => 2x + 4 - 3x + 3 = 6k => -x + 7 = 6k => x = 7 - 6k
        const ans = 7 - 6 * k;
        currentProblem = {
          prompt: `จงแก้สมการเศษส่วน (ระวังเครื่องหมายลบ!): &nbsp; <code>(x + 2)/3 − (x − 1)/2 = ${k}</code>`,
          answer: ans,
          displayAns: `${ans}`,
          steps: `1) หา ค.ร.น. ของ 3 และ 2 คือ <strong>6</strong> แล้วคูณตลอดทั้งสมการ<br>2) ได้สมการ: 2(x + 2) − 3(x − 1) = ${6 * k}<br>3) กระจายวงเล็บ (ระวัง −3 × −1 = +3): 2x + 4 − 3x + 3 = ${6 * k}<br>4) รวมพจน์: −x + 7 = ${6 * k} &nbsp;⇒&nbsp; −x = ${6 * k - 7} &nbsp;⇒&nbsp; <strong>x = ${ans}</strong>`
        };
      }
    } else if (lvl === '4') {
      // สมการทศนิยม: 0.2x + 0.5 = 0.5x - 0.7
      const ans = Math.floor(Math.random() * 7) + 2; // 2 ถึง 8
      // 2x + 5 = 5x - d => d = 3x - 5
      const d = 3 * ans - 5;
      const dDec = (d / 10).toFixed(1);
      currentProblem = {
        prompt: `จงแก้สมการทศนิยม: &nbsp; <code>0.2x + 0.5 = 0.5x − ${dDec}</code>`,
        answer: ans,
        displayAns: `${ans}`,
        steps: `1) คูณ 10 ตลอดทั้งสมการเพื่อกำจัดทศนิยม: 2x + 5 = 5x − ${d}<br>2) ย้ายข้าง: 5 + ${d} = 5x − 2x &nbsp;⇒&nbsp; 3x = ${5 + d}<br>3) หารด้วย 3: <strong>x = ${ans}</strong>`
      };
    } else {
      // ระดับ 5: โจทย์ปัญหาเชิงลึก (ความเข้มข้นสารละลาย หรือ อัตราเร็ว)
      const mode = Math.random() > 0.5 ? 'mixture' : 'speed';
      if (mode === 'mixture') {
        // เติมน้ำบริสุทธิ์ x ลิตร ลงในน้ำเกลือ 20% ปริมาตร 30 ลิตร เพื่อให้เจือจางเหลือ 15%
        // 0.20(30) = 0.15(30 + x) => 6 = 4.5 + 0.15x => 0.15x = 1.5 => x = 10
        currentProblem = {
          prompt: `<strong>โจทย์ปัญหาความเข้มข้นสารละลาย:</strong> มีสารละลายน้ำเกลือเข้มข้น <strong>20%</strong> ปริมาตร <strong>30 ลิตร</strong> ต้องเติมน้ำบริสุทธิ์ลงไปอีกกี่ลิตร (ให้เป็น <strong>x</strong> ลิตร) จึงจะได้สารละลายน้ำเกลือเจือจางเหลือ <strong>15%</strong>`,
          answer: 10,
          displayAns: `10`,
          steps: `1) ปริมาณเนื้อเกลือคงที่: (20/100) × 30 = (15/100) × (30 + x)<br>2) คูณ 100 ทั้งสองข้าง: 600 = 15(30 + x) &nbsp;⇒&nbsp; 600 = 450 + 15x<br>3) แก้สมการ: 15x = 150 &nbsp;⇒&nbsp; <strong>x = 10 ลิตร</strong>`
        };
      } else {
        // รถยนต์ A วิ่งด้วยอัตราเร็ว 60 km/h ออกจากจุดเริ่มต้นก่อน 1 ชั่วโมง จากนั้นรถ B วิ่งตามด้วยอัตราเร็ว 80 km/h ต้องใช้เวลากี่ชั่วโมง (x) รถ B จึงจะตามทันรถ A
        // 60(x + 1) = 80x => 60x + 60 = 80x => 20x = 60 => x = 3
        currentProblem = {
          prompt: `<strong>โจทย์ปัญหาอัตราเร็ว (s = vt):</strong> รถยนต์ A วิ่งออกจากจุดเริ่มต้นด้วยอัตราเร็วคงที่ <strong>60 กม./ชม.</strong> หลังจากนั้น <strong>1 ชั่วโมง</strong> รถยนต์ B วิ่งตามออกจากจุดเดียวกันด้วยอัตราเร็ว <strong>80 กม./ชม.</strong> รถยนต์ B ต้องใช้เวลาวิ่งกี่ชั่วโมง (<strong>x</strong>) จึงจะตามทันรถยนต์ A`,
          answer: 3,
          displayAns: `3`,
          steps: `1) เมื่อตามทัน ระยะทางของรถทั้งสองคันจะเท่ากัน (s_A = s_B)<br>2) รถ A วิ่งก่อน 1 ชม. จึงใช้เวลา (x + 1) ชม. &nbsp;⇒&nbsp; 60(x + 1) = 80x<br>3) กระจายวงเล็บ: 60x + 60 = 80x &nbsp;⇒&nbsp; 20x = 60 &nbsp;⇒&nbsp; <strong>x = 3 ชั่วโมง</strong>`
        };
      }
    }

    problemPrompt.innerHTML = currentProblem.prompt;
  }

  document.getElementById('newProblemBtn').addEventListener('click', generatePracticeProblem);
  problemLevelSelect.addEventListener('change', generatePracticeProblem);

  document.getElementById('checkAnswerBtn').addEventListener('click', () => {
    const val = parseUserNumber(userAnswerInput.value);
    practiceFeedback.classList.remove('hidden');
    if (isNaN(val)) {
      practiceFeedback.innerHTML = '⚠ กรุณากรอกคำตอบเป็นตัวเลข หรือเศษส่วน (เช่น 3/2 หรือ -4) ก่อนตรวจคำตอบ';
      return;
    }
    if (Math.abs(val - currentProblem.answer) < 0.01) {
      practiceFeedback.innerHTML = `🎉 <strong>ถูกต้อง! (x = ${currentProblem.displayAns})</strong><br>${currentProblem.steps}`;
    } else {
      practiceFeedback.innerHTML = `❌ <strong>ยังไม่ถูกต้อง</strong> (คำตอบของคุณคือ ${userAnswerInput.value}) ลองตรวจสอบการหา ค.ร.น. หรือเครื่องหมายอีกครั้ง หรือกดปุ่ม "ดูเฉลยวิธีทำละเอียด"`;
    }
  });

  document.getElementById('showHintBtn').addEventListener('click', () => {
    practiceFeedback.classList.remove('hidden');
    practiceFeedback.innerHTML = `<strong>เฉลยวิธีทำละเอียด:</strong><br>${currentProblem.steps}`;
  });

  // เริ่มต้นทำงานทั้งหมด
  solveAndRenderSteps();
  solveFractionalEquation();
  generatePracticeProblem();
});
