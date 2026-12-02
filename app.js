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
  // 2. ระบบสลับโหมด (Balance Scale / Practice / Theory)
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

  // ==========================================
  // 3. โหมดที่ 1: ตาชั่งสมดุลสมการ & ตัวแก้สมการทีละขั้นตอน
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
        html += `<div class="step-row"><strong>สรุปคำตอบ: มีคำตอบไม่จำกัด (Infinite Solutions)</strong><span>0 = 0 เป็นจริงเสมอ ไม่ว่าจะแทน x ด้วยจำนวนใดก็ตาม</span></div>`;
      } else {
        html += `<div class="step-row"><strong>สรุปคำตอบ: ไม่มีคำตอบ (No Solution)</strong><span>0 = ${netConst} เป็นเท็จ ไม่มีจำนวนจริงใดทำให้สมการเป็นจริง</span></div>`;
      }
    } else {
      hasUniqueSolution = true;
      const sol = netConst / netA;
      currentSolutionX = Number(sol.toFixed(2));
      const solDisplay = Number.isInteger(sol) ? sol : `${netConst}/${netA} (≈ ${sol.toFixed(2)})`;
      html += `<div class="step-row"><strong>ขั้นที่ 4: หารด้วย ${netA} ทั้งสองข้าง (สมบัติการคูณ/หาร)</strong><span>x = ${solDisplay}</span></div>`;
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

    // ฐานและเสาตั้งกลาง
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 55, 275, 110, 14);
    ctx.fillRect(cx - 8, fulcrumY, 16, 110);

    // จุดหมุนสามเหลี่ยม
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(cx, fulcrumY - 10);
    ctx.lineTo(cx - 16, fulcrumY + 12);
    ctx.lineTo(cx + 16, fulcrumY + 12);
    ctx.closePath();
    ctx.fill();

    // คำนวณมุมเอียงตามผลต่างน้ำหนัก (จำกัดมุมไม่เกิน ±22 องศา)
    const diff = rightVal - leftVal;
    const maxAngle = 0.36; // radians (~20 deg)
    const angle = Math.max(-maxAngle, Math.min(maxAngle, diff * 0.025));
    const isBalanced = Math.abs(diff) < 0.001;

    const armLen = 145;
    const leftX = cx - Math.cos(angle) * armLen;
    const leftY = fulcrumY - Math.sin(angle) * armLen;
    const rightX = cx + Math.cos(angle) * armLen;
    const rightY = fulcrumY + Math.sin(angle) * armLen;

    // คานตาชั่ง
    ctx.strokeStyle = isBalanced ? '#4ade80' : '#94a3b8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(leftX, leftY);
    ctx.lineTo(rightX, rightY);
    ctx.stroke();

    // วาดจานชั่งซ้ายและขวา
    drawPan(ctx, leftX, leftY, `ฝั่งซ้าย = ${leftVal}`, '#38bdf8');
    drawPan(ctx, rightX, rightY, `ฝั่งขวา = ${rightVal}`, '#fbbf24');

    // ป้ายสถานะตรงกลาง
    ctx.fillStyle = isBalanced ? '#4ade80' : '#f87171';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isBalanced ? 'สมการเป็นจริง (BALANCED)' : 'ยังไม่สมดุล (UNBALANCED)', cx, 42);
  }

  function drawPan(ctx, px, py, label, color) {
    // เชือกแขวนจาน
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - 32, py + 45);
    ctx.moveTo(px, py);
    ctx.lineTo(px + 32, py + 45);
    ctx.stroke();

    // จานชั่ง
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(px - 42, py + 45, 84, 7);

    // กล่องน้ำหนักแสดงค่า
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
    const ans = Math.floor(Math.random() * 13) - 4; // -4 ถึง 8
    const c = Math.floor(Math.random() * 4) + 1;  // 1 ถึง 4
    const diffA = Math.floor(Math.random() * 4) + 1;
    const a = c + diffA;
    const b = Math.floor(Math.random() * 15) - 5;
    const d = a * ans + b - c * ans;

    coeffAInput.value = a;
    coeffBInput.value = b;
    coeffCInput.value = c;
    coeffDInput.value = d;
    solveAndRenderSteps();
  });

  // ==========================================
  // 4. โหมดที่ 2: แบบฝึกหัดและโจทย์ปัญหา
  // ==========================================
  const problemLevelSelect = document.getElementById('problemLevelSelect');
  const problemPrompt = document.getElementById('problemPrompt');
  const userAnswerInput = document.getElementById('userAnswerInput');
  const practiceFeedback = document.getElementById('practiceFeedback');

  let currentProblem = { prompt: '', answer: 0, steps: '' };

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
        steps: `1) ย้าย ${b} ไปฝั่งขวา: ${a}x = ${c - b}<br>2) หารด้วย ${a} ทั้งสองข้าง: x = ${c - b} ÷ ${a} = <strong>${x}</strong>`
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
        steps: `1) ลบ ${c}x ทั้งสองข้าง: ${a - c}x + (${b}) = ${d}<br>2) ย้ายค่าคงที่: ${a - c}x = ${d - b}<br>3) หารด้วย ${a - c}: x = <strong>${x}</strong>`
      };
    } else if (lvl === '3') {
      const x = (Math.floor(Math.random() * 6) + 1) * 2;
      const k = Math.floor(Math.random() * 4) + 2;
      const m = Math.floor(Math.random() * 5) + 1;
      const rhs = k * (x + m);
      currentProblem = {
        prompt: `จงแก้สมการที่มีวงเล็บ: &nbsp; <code>${k}(x + ${m}) = ${rhs}</code>`,
        answer: x,
        steps: `1) แจกแจง ${k} เข้าในวงเล็บ: ${k}x + ${k * m} = ${rhs}<br>2) ลบด้วย ${k * m}: ${k}x = ${rhs - k * m}<br>3) หารด้วย ${k}: x = <strong>${x}</strong>`
      };
    } else {
      const n = Math.floor(Math.random() * 20) + 10;
      const sum = 3 * n + 3;
      currentProblem = {
        prompt: `<strong>โจทย์ปัญหา:</strong> จำนวนเต็ม 3 จำนวนเรียงติดกันมีผลบวกเท่ากับ <strong>${sum}</strong> จงหาจำนวนที่น้อยที่สุด (กำหนดให้จำนวนที่น้อยที่สุดคือ <strong>x</strong>)`,
        answer: n,
        steps: `1) ให้จำนวนทั้งสามคือ x, (x + 1), (x + 2)<br>2) ตั้งสมการ: x + (x + 1) + (x + 2) = ${sum} ⇒ 3x + 3 = ${sum}<br>3) แก้สมการ: 3x = ${sum - 3} ⇒ x = <strong>${n}</strong>`
      };
    }

    problemPrompt.innerHTML = currentProblem.prompt;
  }

  document.getElementById('newProblemBtn').addEventListener('click', generatePracticeProblem);
  problemLevelSelect.addEventListener('change', generatePracticeProblem);

  document.getElementById('checkAnswerBtn').addEventListener('click', () => {
    const val = parseFloat(userAnswerInput.value);
    practiceFeedback.classList.remove('hidden');
    if (isNaN(val)) {
      practiceFeedback.innerHTML = '⚠ กรุณากรอกคำตอบเป็นตัวเลขก่อนตรวจคำตอบ';
      return;
    }
    if (Math.abs(val - currentProblem.answer) < 0.01) {
      practiceFeedback.innerHTML = `🎉 <strong>ถูกต้อง! (x = ${currentProblem.answer})</strong><br>${currentProblem.steps}`;
    } else {
      practiceFeedback.innerHTML = `❌ <strong>ยังไม่ถูกต้อง</strong> (คำตอบของคุณคือ ${val}) ลองตรวจสอบการย้ายข้างเครื่องหมายอีกครั้ง หรือกดปุ่ม "ดูเฉลยวิธีทำ"`;
    }
  });

  document.getElementById('showHintBtn').addEventListener('click', () => {
    practiceFeedback.classList.remove('hidden');
    practiceFeedback.innerHTML = `<strong>เฉลยวิธีทำ:</strong><br>${currentProblem.steps}`;
  });

  // เริ่มต้นทำงาน
  solveAndRenderSteps();
  generatePracticeProblem();
});
