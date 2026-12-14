/**
 * Toán Lớp 2 - Ngân hàng câu hỏi & Trình tạo câu hỏi chuẩn SGK (GDPT 2018)
 * Bao gồm đầy đủ Học kỳ 1, Học kỳ 2 và Đề thi thử Học kỳ (4 đáp án A, B, C, D).
 */

window.ToanLop2Data = (function () {
  // ===== TIỆN ÍCH CHUNG =====
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  /**
   * Tạo đúng 4 đáp án không trùng lặp và trả về { options, correctIndex }.
   */
  function buildOptions(correctVal, candidateDistractors, formatFn) {
    const fmt = formatFn || ((v) => String(v));
    const correctStr = fmt(correctVal);
    const seen = new Set([correctStr]);
    const distractors = [];

    for (let i = 0; i < candidateDistractors.length; i++) {
      const s = fmt(candidateDistractors[i]);
      if (!seen.has(s)) {
        seen.add(s);
        distractors.push(s);
        if (distractors.length === 3) break;
      }
    }

    // Bổ sung nếu chưa đủ 3 đáp án nhiễu (chỉ dùng cho giá trị số)
    let offset = 1;
    while (distractors.length < 3 && typeof correctVal === "number") {
      const candidates = [correctVal + offset, Math.max(0, correctVal - offset)];
      for (const c of candidates) {
        const s = fmt(c);
        if (!seen.has(s)) {
          seen.add(s);
          distractors.push(s);
          if (distractors.length === 3) break;
        }
      }
      offset++;
    }

    const all = shuffle([correctStr, ...distractors.slice(0, 3)]);
    return {
      options: all,
      correctIndex: all.indexOf(correctStr),
    };
  }

  // ===== SVG MINH HỌA =====
  function renderClockSVG(hour, minute) {
    const hAngle = ((hour % 12) + minute / 60) * 30 - 90;
    const mAngle = minute * 6 - 90;
    const hRad = (hAngle * Math.PI) / 180;
    const mRad = (mAngle * Math.PI) / 180;
    const hx = 100 + Math.cos(hRad) * 42;
    const hy = 100 + Math.sin(hRad) * 42;
    const mx = 100 + Math.cos(mRad) * 62;
    const my = 100 + Math.sin(mRad) * 62;

    let numbers = "";
    for (let n = 1; n <= 12; n++) {
      const a = ((n * 30 - 90) * Math.PI) / 180;
      const nx = 100 + Math.cos(a) * 74;
      const ny = 100 + Math.sin(a) * 74 + 5;
      numbers += `<text x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#1E293B">${n}</text>`;
    }

    return `
      <svg viewBox="0 0 200 200" width="180" height="180" role="img" aria-label="Đồng hồ chỉ ${hour} giờ ${minute} phút">
        <circle cx="100" cy="100" r="92" fill="#FFFBEB" stroke="#F59E0B" stroke-width="6"/>
        <circle cx="100" cy="100" r="85" fill="#FFFFFF" stroke="#FDE68A" stroke-width="2"/>
        ${numbers}
        <line x1="100" y1="100" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#1D4ED8" stroke-width="6" stroke-linecap="round"/>
        <line x1="100" y1="100" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#EF4444" stroke-width="4" stroke-linecap="round"/>
        <circle cx="100" cy="100" r="6" fill="#1E293B"/>
      </svg>
    `;
  }

  function renderBrokenLine3SVG(l1, l2, unit) {
    return `
      <svg viewBox="0 0 280 120" width="260" height="112" role="img" aria-label="Đường gấp khúc ABC">
        <polyline points="30,90 135,28 245,86" fill="none" stroke="#2563EB" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="30" cy="90" r="5" fill="#EF4444"/>
        <circle cx="135" cy="28" r="5" fill="#EF4444"/>
        <circle cx="245" cy="86" r="5" fill="#EF4444"/>
        <text x="20" y="108" font-size="15" font-weight="700" fill="#1E293B">A</text>
        <text x="130" y="18" font-size="15" font-weight="700" fill="#1E293B">B</text>
        <text x="248" y="106" font-size="15" font-weight="700" fill="#1E293B">C</text>
        <text x="68" y="50" font-size="14" font-weight="700" fill="#0F766E">${l1} ${unit}</text>
        <text x="195" y="48" font-size="14" font-weight="700" fill="#0F766E">${l2} ${unit}</text>
      </svg>
    `;
  }

  function renderBrokenLine4SVG(l1, l2, l3, unit) {
    return `
      <svg viewBox="0 0 320 125" width="300" height="118" role="img" aria-label="Đường gấp khúc ABCD">
        <polyline points="25,92 105,30 205,88 290,28" fill="none" stroke="#2563EB" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="25" cy="92" r="5" fill="#EF4444"/>
        <circle cx="105" cy="30" r="5" fill="#EF4444"/>
        <circle cx="205" cy="88" r="5" fill="#EF4444"/>
        <circle cx="290" cy="28" r="5" fill="#EF4444"/>
        <text x="15" y="112" font-size="15" font-weight="700" fill="#1E293B">A</text>
        <text x="100" y="20" font-size="15" font-weight="700" fill="#1E293B">B</text>
        <text x="200" y="110" font-size="15" font-weight="700" fill="#1E293B">C</text>
        <text x="292" y="22" font-size="15" font-weight="700" fill="#1E293B">D</text>
        <text x="45" y="52" font-size="13" font-weight="700" fill="#0F766E">${l1} ${unit}</text>
        <text x="148" y="48" font-size="13" font-weight="700" fill="#0F766E">${l2} ${unit}</text>
        <text x="250" y="72" font-size="13" font-weight="700" fill="#0F766E">${l3} ${unit}</text>
      </svg>
    `;
  }

  function renderTriangleSplitSVG(splits) {
    // splits = 1 -> 3 tam giác; splits = 2 -> 6 tam giác
    const lines =
      splits === 1
        ? `<line x1="120" y1="20" x2="120" y2="125" stroke="#2563EB" stroke-width="3"/>`
        : `<line x1="120" y1="20" x2="90" y2="125" stroke="#2563EB" stroke-width="3"/>
           <line x1="120" y1="20" x2="155" y2="125" stroke="#2563EB" stroke-width="3"/>`;
    return `
      <svg viewBox="0 0 240 145" width="220" height="132" role="img" aria-label="Hình tam giác được chia nhỏ">
        <polygon points="120,20 30,125 210,125" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.5" stroke-linejoin="round"/>
        ${lines}
      </svg>
    `;
  }

  function renderTwoSquaresSVG() {
    return `
      <svg viewBox="0 0 240 115" width="220" height="106" role="img" aria-label="Hai hình vuông ghép liền nhau">
        <rect x="40" y="20" width="80" height="80" fill="#FEF3C7" stroke="#D97706" stroke-width="3.5"/>
        <rect x="120" y="20" width="80" height="80" fill="#FEF3C7" stroke="#D97706" stroke-width="3.5"/>
      </svg>
    `;
  }

  function renderRectDiagonalSVG() {
    return `
      <svg viewBox="0 0 240 120" width="220" height="110" role="img" aria-label="Hình chữ nhật có đường chéo">
        <rect x="40" y="20" width="160" height="80" fill="#ECFDF5" stroke="#059669" stroke-width="3.5"/>
        <line x1="40" y1="20" x2="200" y2="100" stroke="#059669" stroke-width="3"/>
      </svg>
    `;
  }

  function renderPictureChartSVG(items) {
    // items: [{ label, count, emoji }]
    const rows = items
      .map((it, idx) => {
        const y = 32 + idx * 38;
        const icons = Array(it.count).fill(it.emoji).join(" ");
        return `
          <text x="16" y="${y}" font-size="14" font-weight="700" fill="#1E293B">${it.label}</text>
          <text x="115" y="${y}" font-size="18">${icons}</text>
        `;
      })
      .join("");
    return `
      <svg viewBox="0 0 320 140" width="300" height="132" role="img" aria-label="Biểu đồ tranh">
        <rect x="4" y="4" width="312" height="132" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
        ${rows}
      </svg>
    `;
  }

  function renderTensOnesSVG(tens, ones) {
    let rods = "";
    for (let i = 0; i < tens; i++) {
      const x = 14 + i * 18;
      rods += `<rect x="${x}" y="22" width="12" height="68" rx="3" fill="#3B82F6" stroke="#1D4ED8" stroke-width="1.5"/>`;
    }
    let cubes = "";
    const startX = 14 + tens * 18 + 14;
    for (let j = 0; j < ones; j++) {
      const col = j % 3;
      const row = Math.floor(j / 3);
      const x = startX + col * 16;
      const y = 76 - row * 16;
      cubes += `<rect x="${x}" y="${y}" width="12" height="12" rx="2.5" fill="#FBBF24" stroke="#D97706" stroke-width="1.5"/>`;
    }
    return `
      <svg viewBox="0 0 300 112" width="280" height="104" role="img" aria-label="${tens} chục và ${ones} đơn vị">
        <rect x="4" y="4" width="292" height="104" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
        ${rods}
        ${cubes}
        <text x="150" y="103" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">${tens} thanh chục • ${ones} khối đơn vị</text>
      </svg>
    `;
  }

  function renderAdd20SVG(a, b, emoji) {
    const icon = emoji || "🍎";
    const leftIcons = Array(a).fill(icon).join("");
    const rightIcons = Array(b).fill(icon).join("");
    return `
      <svg viewBox="0 0 320 96" width="300" height="90" role="img" aria-label="${a} cộng ${b}">
        <rect x="6" y="10" width="132" height="76" rx="12" fill="#EFF6FF" stroke="#93C5FD" stroke-width="2"/>
        <text x="72" y="42" text-anchor="middle" font-size="15">${leftIcons}</text>
        <text x="72" y="72" text-anchor="middle" font-size="15" font-weight="800" fill="#1D4ED8">${a}</text>
        <text x="160" y="54" text-anchor="middle" font-size="22" font-weight="900" fill="#EA580C">+</text>
        <rect x="182" y="10" width="132" height="76" rx="12" fill="#FEF3C7" stroke="#FCD34D" stroke-width="2"/>
        <text x="248" y="42" text-anchor="middle" font-size="15">${rightIcons}</text>
        <text x="248" y="72" text-anchor="middle" font-size="15" font-weight="800" fill="#B45309">${b}</text>
      </svg>
    `;
  }

  function renderVerticalCalcSVG(a, b, op) {
    return `
      <svg viewBox="0 0 180 120" width="165" height="110" role="img" aria-label="Đặt tính ${a} ${op} ${b}">
        <rect x="6" y="6" width="168" height="108" rx="14" fill="#FFFBEB" stroke="#FDE68A" stroke-width="2.5"/>
        <text x="122" y="40" text-anchor="end" font-size="24" font-weight="800" fill="#1E293B" letter-spacing="4">${a}</text>
        <text x="48" y="68" text-anchor="middle" font-size="22" font-weight="800" fill="#EA580C">${op}</text>
        <text x="122" y="72" text-anchor="end" font-size="24" font-weight="800" fill="#1E293B" letter-spacing="4">${b}</text>
        <line x1="36" y1="82" x2="136" y2="82" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
        <text x="106" y="105" text-anchor="end" font-size="20" font-weight="800" fill="#2563EB">?</text>
      </svg>
    `;
  }

  function renderMeasureSVG(icon, title, badge) {
    return `
      <svg viewBox="0 0 260 90" width="240" height="84" role="img" aria-label="${title}">
        <rect x="6" y="8" width="248" height="74" rx="14" fill="#F0FDF4" stroke="#86EFAC" stroke-width="2"/>
        <text x="44" y="54" text-anchor="middle" font-size="34">${icon}</text>
        <text x="150" y="42" text-anchor="middle" font-size="15" font-weight="800" fill="#166534">${title}</text>
        <text x="150" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="#0F766E">${badge}</text>
      </svg>
    `;
  }

  function renderWordStorySVG(emoji, line1, line2) {
    return `
      <svg viewBox="0 0 320 92" width="300" height="86" role="img" aria-label="Minh họa bài toán">
        <rect x="6" y="8" width="308" height="76" rx="14" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="2"/>
        <text x="38" y="56" text-anchor="middle" font-size="32">${emoji}</text>
        <text x="72" y="38" font-size="14" font-weight="800" fill="#1E293B">${line1}</text>
        <text x="72" y="62" font-size="14" font-weight="700" fill="#2563EB">${line2}</text>
      </svg>
    `;
  }

  function renderGroupsSVG(groups, perGroup, emoji) {
    const shown = Math.min(groups, 6);
    let boxes = "";
    const boxW = Math.floor(288 / shown) - 6;
    for (let i = 0; i < shown; i++) {
      const x = 16 + i * (boxW + 6);
      const icons = Array(perGroup).fill(emoji).join("");
      boxes += `
        <rect x="${x}" y="14" width="${boxW}" height="62" rx="10" fill="#FFFBEB" stroke="#FBBF24" stroke-width="2"/>
        <text x="${x + boxW / 2}" y="52" text-anchor="middle" font-size="14">${icons}</text>
      `;
    }
    const extra = groups > 6 ? ` (và ${groups - 6} nhóm nữa)` : "";
    return `
      <svg viewBox="0 0 320 96" width="300" height="90" role="img" aria-label="${groups} nhóm, mỗi nhóm ${perGroup}">
        ${boxes}
        <text x="160" y="90" text-anchor="middle" font-size="12" font-weight="700" fill="#64748B">${groups} nhóm × ${perGroup}${extra}</text>
      </svg>
    `;
  }

  // ===== TRÌNH TẠO CÂU HỎI TỰ ĐỘNG THEO CHỦ ĐỀ =====

  // 1. HK1 - Số và cấu tạo số (phạm vi 100)
  function genTopic1Question(diff = "normal") {
    if (diff === "hard" && Math.random() < 0.45) {
      const hardStatic = [
        () => {
          const { options, correctIndex } = buildOptions(98, [99, 90, 89, 97]);
          return {
            prompt: "Số lớn nhất có hai chữ số khác nhau là:",
            options,
            correctIndex,
            explanation: "Số lớn nhất có hai chữ số là 99 (hai chữ số giống nhau). Vậy số lớn nhất có hai chữ số khác nhau là 98.",
          };
        },
        () => {
          const { options, correctIndex } = buildOptions(89, [90, 99, 88, 79]);
          return {
            prompt: "Hiệu của số lớn nhất có hai chữ số và số bé nhất có hai chữ số là:",
            options,
            correctIndex,
            explanation: "Số lớn nhất có hai chữ số là 99, số bé nhất có hai chữ số là 10. Hiệu là 99 - 10 = 89.",
          };
        },
        () => {
          const u = randInt(1, 5);
          const d = randInt(2, 4);
          const t = u + d;
          const num = t * 10 + u;
          const { options, correctIndex } = buildOptions(num, [u * 10 + t, num + 10, num - 10, num + 1]);
          return {
            prompt: `Tìm một số có hai chữ số, biết chữ số hàng đơn vị là ${u} và chữ số hàng chục lớn hơn chữ số hàng đơn vị là ${d}:`,
            options,
            correctIndex,
            explanation: `Chữ số hàng chục là ${u} + ${d} = ${t}. Ghép ${t} chục và ${u} đơn vị được số ${num}.`,
          };
        },
      ];
      return pick(hardStatic)();
    }

    const maxRange = diff === "easy" ? 50 : 99;
    const kind = diff === "easy" ? randInt(1, 3) : randInt(1, 5);
    if (kind === 1) {
      // Số liền trước / liền sau
      const isBefore = Math.random() < 0.5;
      const n = isBefore ? randInt(11, maxRange + 1) : randInt(10, maxRange);
      const ans = isBefore ? n - 1 : n + 1;
      const label = isBefore ? "liền trước" : "liền sau";
      const { options, correctIndex } = buildOptions(ans, [
        isBefore ? n + 1 : n - 1,
        ans + 10,
        Math.max(1, ans - 10),
        n,
      ]);
      return {
        prompt: `Số ${label} của số ${n} là:`,
        options,
        correctIndex,
        explanation: `Số ${label} của ${n} là ${n} ${isBefore ? "- 1" : "+ 1"} = ${ans}.`,
      };
    }

    if (kind === 2) {
      // Cấu tạo số (chục và đơn vị)
      const tens = randInt(2, diff === "easy" ? 5 : 9);
      const ones = randInt(1, 9);
      const num = tens * 10 + ones;
      const { options, correctIndex } = buildOptions(num, [
        ones * 10 + tens,
        tens * 10,
        num + 10,
        num - 1,
      ]);
      return {
        prompt: `Số gồm ${tens} chục và ${ones} đơn vị là:`,
        svg: renderTensOnesSVG(tens, ones),
        options,
        correctIndex,
        explanation: `${tens} chục là ${tens * 10}, thêm ${ones} đơn vị được số ${num}.`,
      };
    }

    if (kind === 3) {
      // Số lớn nhất / bé nhất trong 4 số
      const nums = new Set();
      while (nums.size < 4) nums.add(randInt(15, maxRange));
      const arr = Array.from(nums);
      const findMax = Math.random() < 0.5;
      const ans = findMax ? Math.max(...arr) : Math.min(...arr);
      const sorted = arr.slice().sort((a, b) => a - b);
      const opts = shuffle(arr).map(String);
      return {
        prompt: `Trong các số ${arr.join(", ")}, số ${findMax ? "lớn nhất" : "bé nhất"} là:`,
        options: opts,
        correctIndex: opts.indexOf(String(ans)),
        explanation: `Xếp theo thứ tự từ bé đến lớn: ${sorted.join(" < ")}. Vậy số ${findMax ? "lớn nhất" : "bé nhất"} là ${ans}.`,
      };
    }

    if (kind === 4) {
      // Thành phần phép tính: Tổng, Số hạng, Hiệu, Số bị trừ, Số trừ
      const a = randInt(12, 45);
      const b = randInt(11, 40);
      const variant = randInt(1, 2);
      if (variant === 1) {
        const sum = a + b;
        const { options, correctIndex } = buildOptions(sum, [a + b + 10, Math.abs(a - b), sum - 1, sum + 1]);
        return {
          prompt: `Tổng của ${a} và ${b} là:`,
          options,
          correctIndex,
          explanation: `Tổng là kết quả phép cộng: ${a} + ${b} = ${sum}.`,
        };
      } else {
        const big = Math.max(a, b) + 20;
        const small = Math.min(a, b);
        const diffVal = big - small;
        const { options, correctIndex } = buildOptions(diffVal, [big + small, diffVal + 10, Math.max(1, diffVal - 10), diffVal + 1]);
        return {
          prompt: `Hiệu của ${big} và ${small} là:`,
          options,
          correctIndex,
          explanation: `Hiệu là kết quả phép trừ: ${big} - ${small} = ${diffVal}.`,
        };
      }
    }

    // kind === 5: Số tròn chục giữa hai số
    const tens = randInt(2, 8) * 10;
    const low = tens - randInt(3, 8);
    const high = tens + randInt(3, 8);
    const { options, correctIndex } = buildOptions(tens, [tens - 10, tens + 10, low + 1, high - 1]);
    return {
      prompt: `Số tròn chục ở giữa ${low} và ${high} là:`,
      options,
      correctIndex,
      explanation: `Các số tròn chục là 10, 20, 30,... Giữa ${low} và ${high} có số tròn chục là ${tens}.`,
    };
  }

  // 2. HK1 - Cộng, trừ qua 10 (phạm vi 20)
  function genTopic2Question(diff = "normal") {
    if (diff === "hard" && Math.random() < 0.5) {
      // Tìm số còn thiếu: a + ? = total hoặc total - ? = ans
      const a = randInt(5, 9);
      const b = randInt(11 - a, 9);
      const total = a + b;
      const { options, correctIndex } = buildOptions(b, [b + 1, Math.max(1, b - 1), total + a, b + 2]);
      return {
        prompt: `Số thích hợp điền vào chỗ chấm: ${a} + ... = ${total}`,
        options,
        correctIndex,
        explanation: `Ta lấy tổng trừ đi số đã biết: ${total} - ${a} = ${b}.`,
      };
    }

    const kind = diff === "easy" ? randInt(1, 2) : randInt(1, 3);
    if (kind === 1) {
      // Cộng qua 10: a + b > 10, a, b in [4..9]
      const a = randInt(5, 9);
      const b = randInt(11 - a, 9);
      const ans = a + b;
      const { options, correctIndex } = buildOptions(ans, [ans - 1, ans + 1, ans - 2, ans + 2]);
      return {
        prompt: `Kết quả của phép tính ${a} + ${b} là:`,
        svg: renderAdd20SVG(a, b, pick(["🍎", "⭐", "🍓", "🎈"])),
        options,
        correctIndex,
        explanation: `Tách ${b} = ${10 - a} + ${b - (10 - a)}. Ta có ${a} + ${10 - a} = 10, 10 + ${b - (10 - a)} = ${ans}.`,
      };
    }

    if (kind === 2) {
      // Trừ qua 10: 11..18 - 3..9
      const total = randInt(11, 18);
      const sub = randInt(total - 9, 9);
      const ans = total - sub;
      const { options, correctIndex } = buildOptions(ans, [ans + 1, Math.max(1, ans - 1), ans + 2, ans + 10]);
      return {
        prompt: `Kết quả của phép tính ${total} - ${sub} là:`,
        options,
        correctIndex,
        explanation: `${total} - ${sub} = ${ans} (vì ${ans} + ${sub} = ${total}).`,
      };
    }

    // kind === 3: Dãy tính 2 bước phạm vi 20
    const a = randInt(6, 9);
    const b = randInt(5, 9);
    const c = randInt(2, 6);
    const ans = a + b - c;
    const { options, correctIndex } = buildOptions(ans, [ans + 1, ans - 1, a + b + c, ans + 2]);
    return {
      prompt: `Tính: ${a} + ${b} - ${c} = ?`,
      options,
      correctIndex,
      explanation: `Tính từ trái sang phải: ${a} + ${b} = ${a + b}, rồi lấy ${a + b} - ${c} = ${ans}.`,
    };
  }

  // 3. HK1 - Cộng, trừ có nhớ (phạm vi 100)
  function genTopic3Question(diff = "normal") {
    if (diff === "easy") {
      // Cộng/trừ không nhớ trong phạm vi 100
      const isAdd = Math.random() < 0.5;
      if (isAdd) {
        const a1 = randInt(1, 5);
        const a0 = randInt(1, 5);
        const b1 = randInt(1, 8 - a1);
        const b0 = randInt(1, 9 - a0);
        const a = a1 * 10 + a0;
        const b = b1 * 10 + b0;
        const ans = a + b;
        const { options, correctIndex } = buildOptions(ans, [ans + 10, Math.max(1, ans - 10), ans + 1, ans - 1]);
        return {
          prompt: `Kết quả của phép tính ${a} + ${b} là:`,
          svg: renderVerticalCalcSVG(a, b, "+"),
          options,
          correctIndex,
          explanation: `Cộng từ phải sang trái: ${a0} + ${b0} = ${a0 + b0}, ${a1} + ${b1} = ${a1 + b1}. Vậy ${a} + ${b} = ${ans}.`,
        };
      } else {
        const b1 = randInt(1, 4);
        const b0 = randInt(1, 5);
        const a1 = b1 + randInt(1, 4);
        const a0 = b0 + randInt(1, 4);
        const a = a1 * 10 + a0;
        const b = b1 * 10 + b0;
        const ans = a - b;
        const { options, correctIndex } = buildOptions(ans, [ans + 10, Math.max(1, ans - 10), ans + 1, ans - 1]);
        return {
          prompt: `Kết quả của phép tính ${a} - ${b} là:`,
          svg: renderVerticalCalcSVG(a, b, "-"),
          options,
          correctIndex,
          explanation: `Trừ từ phải sang trái: ${a0} - ${b0} = ${a0 - b0}, ${a1} - ${b1} = ${a1 - b1}. Vậy ${a} - ${b} = ${ans}.`,
        };
      }
    }

    if (diff === "hard" && Math.random() < 0.5) {
      // Tìm x nâng cao: x + a = b + c hoặc total - x = b + c
      if (Math.random() < 0.5) {
        const b = randInt(18, 35);
        const c = randInt(15, 32);
        const sum = b + c;
        const a = randInt(12, 28);
        const x = sum - a;
        const { options, correctIndex } = buildOptions(x, [sum + a, x + 10, Math.max(1, x - 10), x + 1]);
        return {
          prompt: `Tìm x, biết: x + ${a} = ${b} + ${c}`,
          options,
          correctIndex,
          explanation: `Tính vế phải trước: ${b} + ${c} = ${sum}. Ta có x + ${a} = ${sum}, nên x = ${sum} - ${a} = ${x}.`,
        };
      } else {
        const a = randInt(24, 48);
        const b = randInt(16, 35);
        const c = randInt(14, 28);
        const ans = a + b - c;
        const { options, correctIndex } = buildOptions(ans, [ans + 10, Math.max(1, ans - 10), a + b + c, ans + 1]);
        return {
          prompt: `Tính giá trị biểu thức: ${a} + ${b} - ${c} = ?`,
          options,
          correctIndex,
          explanation: `Tính từ trái sang phải: ${a} + ${b} = ${a + b}, rồi lấy ${a + b} - ${c} = ${ans}.`,
        };
      }
    }
    const kind = randInt(1, 4);
    if (kind === 1) {
      // Cộng có nhớ trong phạm vi 100
      const a1 = randInt(2, 6);
      const a0 = randInt(4, 9);
      const b1 = randInt(1, 8 - a1);
      const b0 = randInt(10 - a0, 9);
      const a = a1 * 10 + a0;
      const b = b1 * 10 + b0;
      const ans = a + b;
      const { options, correctIndex } = buildOptions(ans, [
        ans - 10, // quên nhớ 1 chục
        ans + 10,
        ans - 1,
        ans + 1,
      ]);
      return {
        prompt: `Kết quả của phép tính ${a} + ${b} là:`,
        svg: renderVerticalCalcSVG(a, b, "+"),
        options,
        correctIndex,
        explanation: `${a0} + ${b0} = ${a0 + b0} viết ${(a0 + b0) % 10} nhớ 1. ${a1} + ${b1} thêm 1 bằng ${a1 + b1 + 1}. Vậy ${a} + ${b} = ${ans}.`,
      };
    }

    if (kind === 2) {
      // Trừ có nhớ trong phạm vi 100
      const a1 = randInt(4, 9);
      const a0 = randInt(0, 6);
      const b1 = randInt(1, a1 - 2);
      const b0 = randInt(a0 + 1, 9);
      const a = a1 * 10 + a0;
      const b = b1 * 10 + b0;
      const ans = a - b;
      const { options, correctIndex } = buildOptions(ans, [
        ans + 10, // quên trả nhớ
        Math.max(1, ans - 10),
        ans + 1,
        ans - 1,
      ]);
      return {
        prompt: `Kết quả của phép tính ${a} - ${b} là:`,
        svg: renderVerticalCalcSVG(a, b, "-"),
        options,
        correctIndex,
        explanation: `${a0} không trừ được ${b0}, lấy 1${a0} - ${b0} = ${10 + a0 - b0}, nhớ 1. ${b1} thêm 1 bằng ${b1 + 1}, ${a1} - ${b1 + 1} = ${a1 - b1 - 1}. Vậy ${a} - ${b} = ${ans}.`,
      };
    }

    if (kind === 3) {
      // Tìm x (số hạng / số bị trừ / số trừ)
      const variant = randInt(1, 3);
      if (variant === 1) {
        const x = randInt(15, 48);
        const b = randInt(12, 45);
        const sum = x + b;
        const { options, correctIndex } = buildOptions(x, [sum + b, x + 10, Math.max(1, x - 10), x + 1]);
        return {
          prompt: `Tìm x, biết: x + ${b} = ${sum}`,
          options,
          correctIndex,
          explanation: `Muốn tìm số hạng chưa biết, ta lấy tổng trừ đi số hạng kia: x = ${sum} - ${b} = ${x}.`,
        };
      } else if (variant === 2) {
        const b = randInt(15, 38);
        const diff = randInt(18, 45);
        const x = b + diff;
        const { options, correctIndex } = buildOptions(x, [diff - b > 0 ? diff - b : b - diff, x - 10, x + 10, x - 1]);
        return {
          prompt: `Tìm x, biết: x - ${b} = ${diff}`,
          options,
          correctIndex,
          explanation: `Muốn tìm số bị trừ, ta lấy hiệu cộng với số trừ: x = ${diff} + ${b} = ${x}.`,
        };
      } else {
        const total = randInt(55, 92);
        const x = randInt(16, 42);
        const diff = total - x;
        const { options, correctIndex } = buildOptions(x, [total + diff, x + 10, Math.max(1, x - 10), x + 2]);
        return {
          prompt: `Tìm x, biết: ${total} - x = ${diff}`,
          options,
          correctIndex,
          explanation: `Muốn tìm số trừ, ta lấy số bị trừ trừ đi hiệu: x = ${total} - ${diff} = ${x}.`,
        };
      }
    }

    // kind === 4: Điền dấu >, <, =
    const a = randInt(25, 55);
    const b = randInt(14, 38);
    const left = a + b;
    const delta = pick([-5, 0, 5, -10, 10]);
    const right = left + delta;
    const ans = left > right ? ">" : left < right ? "<" : "=";
    const opts = [">", "<", "=", "+"];
    return {
      prompt: `Dấu thích hợp điền vào chỗ chấm: ${a} + ${b} ... ${right}`,
      options: opts,
      correctIndex: opts.indexOf(ans),
      explanation: `Ta có ${a} + ${b} = ${left}. Vì ${left} ${ans} ${right} nên điền dấu "${ans}".`,
    };
  }

  // 4. HK1 - Đo lường, Xem giờ & Lịch
  const TOPIC4_STATIC = [
    {
      prompt: "1 tuần lễ có mấy ngày?",
      options: ["5 ngày", "6 ngày", "7 ngày", "10 ngày"],
      correctIndex: 2,
      explanation: "Một tuần lễ có 7 ngày: Thứ Hai, Thứ Ba, Thứ Tư, Thứ Năm, Thứ Sáu, Thứ Bảy và Chủ Nhật.",
    },
    {
      prompt: "Hôm nay là Thứ Năm. Ngày mai là thứ mấy?",
      options: ["Thứ Tư", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"],
      correctIndex: 1,
      explanation: "Sau Thứ Năm là Thứ Sáu.",
    },
    {
      prompt: "Hôm qua là Thứ Hai. Hôm nay là thứ mấy?",
      options: ["Chủ Nhật", "Thứ Ba", "Thứ Tư", "Thứ Năm"],
      correctIndex: 1,
      explanation: "Hôm qua là Thứ Hai thì hôm nay là Thứ Ba.",
    },
    {
      prompt: "Đơn vị đo khối lượng nào thường dùng để cân bao gạo?",
      options: ["Xăng-ti-mét (cm)", "Lít (l)", "Ki-lô-gam (kg)", "Giờ"],
      correctIndex: 2,
      explanation: "Ki-lô-gam (kg) là đơn vị dùng để đo khối lượng (cân nặng).",
    },
    {
      prompt: "Đơn vị đo dung tích (lượng nước, sữa) là:",
      options: ["Lít (l)", "Ki-lô-gam (kg)", "Đề-xi-mét (dm)", "Xăng-ti-mét (cm)"],
      correctIndex: 0,
      explanation: "Lít (viết tắt là l) dùng để đo dung tích chất lỏng như nước, sữa, dầu ăn.",
    },
  ];

  function genTopic4Question(diff = "normal") {
    if (diff === "hard" && Math.random() < 0.35) {
      // Xem lịch cộng ngày trong tuần
      const days = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu"];
      const startDay = randInt(5, 18);
      const offset = randInt(2, 4);
      const ans = startDay + offset;
      const { options, correctIndex } = buildOptions(ans, [ans - 1, ans + 1, ans + 2, startDay + 7], (v) => `Ngày ${v}`);
      return {
        prompt: `Thứ Hai tuần này là ngày ${startDay}. Hỏi ${days[offset]} tuần đó là ngày mấy?`,
        options,
        correctIndex,
        explanation: `Từ Thứ Hai đến ${days[offset]} là thêm ${offset} ngày: ${startDay} + ${offset} = ${ans} (Ngày ${ans}).`,
      };
    }

    const kind = randInt(1, 4);
    if (kind === 1) {
      // Xem đồng hồ (giờ đúng hoặc giờ rưỡi)
      const h = randInt(1, 12);
      const isHalf = diff === "easy" ? false : Math.random() < (diff === "hard" ? 0.65 : 0.45);
      const m = isHalf ? 30 : 0;
      const ans = isHalf ? `${h} giờ 30 phút` : `${h} giờ`;
      const otherH1 = (h % 12) + 1;
      const otherH2 = h === 1 ? 12 : h - 1;
      const candidates = isHalf
        ? [`${h} giờ`, `${otherH1} giờ 30 phút`, `6 giờ ${h} phút`]
        : [`${otherH1} giờ`, `${otherH2} giờ`, `${h} giờ 30 phút`];
      const { options, correctIndex } = buildOptions(ans, candidates, (v) => v);
      return {
        prompt: "Đồng hồ bên dưới đang chỉ mấy giờ?",
        svg: renderClockSVG(h, m),
        options,
        correctIndex,
        explanation: isHalf
          ? `Kim ngắn chỉ qua số ${h}, kim dài chỉ số 6 nên đồng hồ chỉ ${h} giờ 30 phút (hay ${h} giờ rưỡi).`
          : `Kim ngắn chỉ số ${h}, kim dài chỉ số 12 nên đồng hồ chỉ đúng ${h} giờ.`,
      };
    }

    if (kind === 2) {
      // Đổi dm <-> cm
      const dm = randInt(1, 8);
      const cmExtra = pick([0, 2, 5, 7]);
      if (cmExtra === 0) {
        const ans = dm * 10;
        const { options, correctIndex } = buildOptions(ans, [dm, dm * 100, ans + 10], (v) => `${v} cm`);
        return {
          prompt: `Số thích hợp điền vào chỗ chấm: ${dm} dm = ... cm`,
          options,
          correctIndex,
          explanation: `Vì 1 dm = 10 cm nên ${dm} dm = ${ans} cm.`,
        };
      } else {
        const ans = dm * 10 + cmExtra;
        const { options, correctIndex } = buildOptions(ans, [dm + cmExtra, cmExtra * 10 + dm, ans + 10], (v) => `${v} cm`);
        return {
          prompt: `Số thích hợp điền vào chỗ chấm: ${dm} dm ${cmExtra} cm = ... cm`,
          options,
          correctIndex,
          explanation: `Đổi ${dm} dm = ${dm * 10} cm. Cộng thêm ${cmExtra} cm được ${ans} cm.`,
        };
      }
    }

    if (kind === 3) {
      // Phép tính với kg hoặc lít
      const unit = Math.random() < 0.5 ? "kg" : "l";
      const unitName = unit === "kg" ? "kg" : "lít";
      const a = randInt(15, 45);
      const b = randInt(12, 35);
      const isAdd = Math.random() < 0.5;
      const ans = isAdd ? a + b : a + 20 - b;
      const left = isAdd ? a : a + 20;
      const op = isAdd ? "+" : "-";
      const { options, correctIndex } = buildOptions(ans, [ans + 10, Math.max(1, ans - 10), ans + 1], (v) => `${v} ${unitName}`);
      return {
        prompt: `Tính: ${left} ${unitName} ${op} ${b} ${unitName} = ?`,
        options,
        correctIndex,
        explanation: `Thực hiện phép tính ${left} ${op} ${b} = ${ans}, rồi giữ nguyên đơn vị là ${unitName}: ${ans} ${unitName}.`,
      };
    }

    return pick(TOPIC4_STATIC);
  }

  // 5. HK1 - Hình học
  const TOPIC5_STATIC = [
    {
      prompt: "Hình bên dưới có tất cả bao nhiêu hình tam giác?",
      svg: renderTriangleSplitSVG(1),
      options: ["1 hình", "2 hình", "3 hình", "4 hình"],
      correctIndex: 2,
      explanation: "Có 2 hình tam giác nhỏ (trái và phải) và 1 hình tam giác lớn ghép lại. Tổng cộng có 2 + 1 = 3 hình tam giác.",
    },
    {
      prompt: "Hình bên dưới có tất cả bao nhiêu hình tam giác?",
      svg: renderTriangleSplitSVG(2),
      options: ["3 hình", "4 hình", "5 hình", "6 hình"],
      correctIndex: 3,
      explanation: "Có 3 tam giác đơn + 2 tam giác ghép đôi + 1 tam giác lớn ngoài cùng = 6 hình tam giác.",
    },
    {
      prompt: "Hình bên dưới có tất cả bao nhiêu hình tứ giác?",
      svg: renderTwoSquaresSVG(),
      options: ["1 hình", "2 hình", "3 hình", "4 hình"],
      correctIndex: 2,
      explanation: "Có 2 hình vuông nhỏ (mỗi hình là 1 tứ giác) và 1 hình chữ nhật lớn ghép từ 2 hình nhỏ. Tổng cộng có 3 hình tứ giác.",
    },
    {
      prompt: "Hình bên dưới có bao nhiêu hình tam giác?",
      svg: renderRectDiagonalSVG(),
      options: ["1 hình", "2 hình", "3 hình", "4 hình"],
      correctIndex: 1,
      explanation: "Đường chéo chia hình chữ nhật thành 2 hình tam giác bằng nhau.",
    },
    {
      prompt: "Hình tứ giác là hình có mấy cạnh?",
      options: ["3 cạnh", "4 cạnh", "5 cạnh", "6 cạnh"],
      correctIndex: 1,
      explanation: "Hình tứ giác có 4 cạnh và 4 đỉnh.",
    },
  ];

  function genTopic5Question(diff = "normal") {
    const lineChance = diff === "easy" ? 0.6 : diff === "hard" ? 0.45 : 0.5;
    if (Math.random() < lineChance) {
      // Đường gấp khúc 3 hoặc 4 điểm
      const unit = pick(["cm", "dm"]);
      const use3Pts = diff === "easy" ? true : diff === "hard" ? false : Math.random() < 0.55;
      if (use3Pts) {
        const l1 = randInt(4, 12);
        const l2 = randInt(5, 14);
        const ans = l1 + l2;
        const { options, correctIndex } = buildOptions(ans, [Math.abs(l1 - l2) + 1, ans + 2, ans - 1], (v) => `${v} ${unit}`);
        return {
          prompt: `Tính độ dài đường gấp khúc ABC như hình vẽ:`,
          svg: renderBrokenLine3SVG(l1, l2, unit),
          options,
          correctIndex,
          explanation: `Độ dài đường gấp khúc ABC bằng tổng độ dài 2 đoạn thẳng: ${l1} + ${l2} = ${ans} (${unit}).`,
        };
      } else {
        const l1 = randInt(3, 9);
        const l2 = randInt(4, 10);
        const l3 = randInt(3, 9);
        const ans = l1 + l2 + l3;
        const { options, correctIndex } = buildOptions(ans, [l1 + l2, ans + 2, ans - 2], (v) => `${v} ${unit}`);
        return {
          prompt: `Tính độ dài đường gấp khúc ABCD như hình vẽ:`,
          svg: renderBrokenLine4SVG(l1, l2, l3, unit),
          options,
          correctIndex,
          explanation: `Độ dài đường gấp khúc ABCD là: ${l1} + ${l2} + ${l3} = ${ans} (${unit}).`,
        };
      }
    }
    return pick(TOPIC5_STATIC);
  }

  // 6. HK1 - Giải toán có lời văn (bao gồm bài toán thuận, bài toán ngược & 2 bước)
  function genTopic6Question(diff = "normal") {
    // Chọn loại bài: thuận hay ngược/nâng cao tùy mức độ
    const useInverse =
      diff === "easy"
        ? false
        : diff === "normal"
        ? Math.random() < 0.5
        : Math.random() < 0.8;

    if (useInverse) {
      if (diff === "hard" && Math.random() < 0.35) {
        // Bài toán giải bằng 2 bước tính
        const a = randInt(16, 28);
        const more = randInt(4, 12);
        const b = a + more;
        const ans = a + b;
        const { options, correctIndex } = buildOptions(
          ans,
          [b, a + more, ans - 10, ans + 10],
          (v) => `${v} học sinh`
        );
        return {
          prompt: `Lớp 2A có ${a} học sinh. Lớp 2B có nhiều hơn lớp 2A là ${more} học sinh. Hỏi cả hai lớp có tất cả bao nhiêu học sinh?`,
          svg: renderWordStorySVG("🎒", `Lớp 2A: ${a} bạn • 2B nhiều hơn ${more} bạn`, `Hỏi: Cả hai lớp có ? học sinh`),
          options,
          correctIndex,
          explanation: `Bước 1: Số học sinh lớp 2B là ${a} + ${more} = ${b} (học sinh). Bước 2: Cả hai lớp có ${a} + ${b} = ${ans} (học sinh).`,
        };
      }

      const invKind = randInt(1, 4);
      if (invKind === 1) {
        // BÀI TOÁN NGƯỢC "NHIỀU HƠN" -> PHẢI LÀM PHÉP TRỪ
        const big = randInt(25, 58);
        const diffVal = randInt(6, 16);
        const ans = big - diffVal;
        const names = pick([
          ["Lan", "Mai", "bông hoa", "🌸"],
          ["Minh", "Hùng", "viên bi", "🔵"],
          ["Tổ 1", "Tổ 2", "cây xanh", "🌳"],
        ]);
        const { options, correctIndex } = buildOptions(
          ans,
          [big + diffVal, ans + 10, Math.max(1, ans - 10)],
          (v) => `${v} ${names[2]}`
        );
        return {
          prompt: `${names[0]} có ${big} ${names[2]}. ${names[0]} có nhiều hơn ${names[1]} ${diffVal} ${names[2]}. Hỏi ${names[1]} có bao nhiêu ${names[2]}?`,
          svg: renderWordStorySVG(names[3], `${names[0]}: ${big} ${names[2]} (nhiều hơn ${names[1]} ${diffVal})`, `Hỏi ${names[1]}: ? ${names[2]}`),
          options,
          correctIndex,
          explanation: `Bài toán ngược: ${names[0]} nhiều hơn ${names[1]} nghĩa là ${names[1]} ít hơn ${names[0]}. Ta làm phép trừ: ${big} - ${diffVal} = ${ans} (${names[2]}).`,
        };
      }

      if (invKind === 2) {
        // BÀI TOÁN NGƯỢC "ÍT HƠN" -> PHẢI LÀM PHÉP CỘNG
        const small = randInt(18, 42);
        const diffVal = randInt(7, 17);
        const ans = small + diffVal;
        const { options, correctIndex } = buildOptions(
          ans,
          [small - diffVal, ans + 10, ans - 10],
          (v) => `${v} quả`
        );
        return {
          prompt: `Thùng thứ nhất có ${small} quả cam. Thùng thứ nhất có ít hơn thùng thứ hai ${diffVal} quả cam. Hỏi thùng thứ hai có bao nhiêu quả cam?`,
          svg: renderWordStorySVG("🍊", `Thùng 1: ${small} quả (ít hơn Thùng 2 là ${diffVal})`, `Hỏi Thùng 2: ? quả cam`),
          options,
          correctIndex,
          explanation: `Bài toán ngược: Thùng 1 ít hơn Thùng 2 nghĩa là Thùng 2 nhiều hơn Thùng 1. Ta làm phép cộng: ${small} + ${diffVal} = ${ans} (quả).`,
        };
      }

      if (invKind === 3) {
        // BÀI TOÁN NGƯỢC TÌM SỐ BAN ĐẦU (đã bán + còn lại -> CỘNG)
        const sold = randInt(12, 26);
        const left = randInt(18, 38);
        const ans = sold + left;
        const { options, correctIndex } = buildOptions(
          ans,
          [Math.abs(left - sold), ans + 10, ans - 10],
          (v) => `${v} quyển vở`
        );
        return {
          prompt: `Sau khi bán đi ${sold} quyển vở, cửa hàng còn lại ${left} quyển vở. Hỏi lúc đầu cửa hàng có bao nhiêu quyển vở?`,
          svg: renderWordStorySVG("📚", `Đã bán: ${sold} quyển • Còn lại: ${left} quyển`, `Hỏi lúc đầu: ? quyển vở`),
          options,
          correctIndex,
          explanation: `Bài toán ngược: Số vở lúc đầu bằng số đã bán cộng số còn lại: ${sold} + ${left} = ${ans} (quyển vở).`,
        };
      }

      // invKind === 4: BÀI TOÁN NGƯỢC TÌM SỐ BAN ĐẦU (có thêm lên -> TRỪ)
      const added = randInt(9, 18);
      const total = randInt(32, 56);
      const ans = total - added;
      const { options, correctIndex } = buildOptions(
        ans,
        [total + added, ans + 10, Math.max(1, ans - 10)],
        (v) => `${v} người`
      );
      return {
        prompt: `Trên xe buýt có một số hành khách. Sau khi có thêm ${added} người lên xe thì trên xe có tất cả ${total} người. Hỏi lúc đầu trên xe có bao nhiêu người?`,
        svg: renderWordStorySVG("🚌", `Thêm ${added} người → Tất cả ${total} người`, `Hỏi lúc đầu: ? người`),
        options,
        correctIndex,
        explanation: `Bài toán ngược: Lấy tổng số người trừ đi số người mới lên thêm: ${total} - ${added} = ${ans} (người).`,
      };
    }

    // Bài toán thuận cơ bản
    const kind = randInt(1, 4);
    if (kind === 1) {
      // Bài toán "nhiều hơn"
      const a = randInt(16, 38);
      const more = randInt(6, 15);
      const ans = a + more;
      const names = pick([
        ["Lan", "Mai", "bông hoa", "🌸"],
        ["Minh", "Hùng", "viên bi", "🔵"],
        ["Lớp 2A", "Lớp 2B", "cây xanh", "🌳"],
      ]);
      const { options, correctIndex } = buildOptions(ans, [a - more, ans + 10, ans - 10], (v) => `${v} ${names[2]}`);
      return {
        prompt: `${names[0]} có ${a} ${names[2]}. ${names[1]} có nhiều hơn ${names[0]} ${more} ${names[2]}. Hỏi ${names[1]} có bao nhiêu ${names[2]}?`,
        svg: renderWordStorySVG(names[3], `${names[0]}: ${a} ${names[2]}`, `${names[1]}: nhiều hơn ${more} ${names[2]}`),
        options,
        correctIndex,
        explanation: `${names[1]} có nhiều hơn nên ta làm phép cộng: ${a} + ${more} = ${ans} (${names[2]}).`,
      };
    }

    if (kind === 2) {
      // Bài toán "ít hơn"
      const a = randInt(28, 54);
      const less = randInt(7, 16);
      const ans = a - less;
      const { options, correctIndex } = buildOptions(ans, [a + less, ans + 10, Math.max(1, ans - 10)], (v) => `${v} quả`);
      return {
        prompt: `Thùng thứ nhất có ${a} quả cam. Thùng thứ hai có ít hơn thùng thứ nhất ${less} quả cam. Hỏi thùng thứ hai có bao nhiêu quả cam?`,
        svg: renderWordStorySVG("🍊", `Thùng 1: ${a} quả cam`, `Thùng 2: ít hơn ${less} quả cam`),
        options,
        correctIndex,
        explanation: `Thùng thứ hai có ít hơn nên ta làm phép trừ: ${a} - ${less} = ${ans} (quả).`,
      };
    }

    if (kind === 3) {
      // Gộp lại (tất cả bao nhiêu)
      const a = randInt(18, 36);
      const b = randInt(15, 34);
      const ans = a + b;
      const { options, correctIndex } = buildOptions(ans, [ans - 10, ans + 10, Math.abs(a - b) + 5], (v) => `${v} học sinh`);
      return {
        prompt: `Lớp 2A có ${a} học sinh, lớp 2B có ${b} học sinh. Hỏi cả hai lớp có tất cả bao nhiêu học sinh?`,
        svg: renderWordStorySVG("🎒", `Lớp 2A: ${a} học sinh`, `Lớp 2B: ${b} học sinh • Cả hai lớp: ?`),
        options,
        correctIndex,
        explanation: `Cả hai lớp có tất cả: ${a} + ${b} = ${ans} (học sinh).`,
      };
    }

    // kind === 4: Bớt đi / còn lại
    const total = randInt(35, 65);
    const sold = randInt(12, 26);
    const ans = total - sold;
    const { options, correctIndex } = buildOptions(ans, [total + sold, ans + 10, ans - 1], (v) => `${v} quyển vở`);
    return {
      prompt: `Cửa hàng có ${total} quyển vở, đã bán đi ${sold} quyển vở. Hỏi cửa hàng còn lại bao nhiêu quyển vở?`,
      svg: renderWordStorySVG("📚", `Có tất cả: ${total} quyển vở`, `Đã bán: ${sold} quyển vở • Còn lại: ?`),
      options,
      correctIndex,
      explanation: `Số quyển vở còn lại là: ${total} - ${sold} = ${ans} (quyển vở).`,
    };
  }

  // 7. HK2 - Phép nhân & Phép chia (Bảng 2 và 5)
  function genTopic7Question(diff = "normal") {
    if (diff === "hard" && Math.random() < 0.45) {
      const table = Math.random() < 0.5 ? 2 : 5;
      const factor = randInt(3, 9);
      const extra = randInt(6, 20);
      const isAdd = Math.random() < 0.5;
      const prod = table * factor;
      const ans = isAdd ? prod + extra : prod + 20 - extra;
      const tail = isAdd ? extra : 20 - extra;
      const op = isAdd ? "+" : (extra > 20 ? "-" : "+");
      const realAns = isAdd ? prod + extra : prod - Math.min(prod - 1, extra);
      const usedExtra = isAdd ? extra : Math.min(prod - 1, extra);
      const { options, correctIndex } = buildOptions(realAns, [realAns + table, Math.max(1, realAns - table), realAns + 10]);
      return {
        prompt: `Tính giá trị biểu thức: ${table} × ${factor} ${isAdd ? "+" : "-"} ${usedExtra} = ?`,
        options,
        correctIndex,
        explanation: `Thực hiện phép nhân trước: ${table} × ${factor} = ${prod}, rồi tính ${prod} ${isAdd ? "+" : "-"} ${usedExtra} = ${realAns}.`,
      };
    }

    const kind = diff === "easy" ? pick([1, 3]) : randInt(1, 4);
    const table = Math.random() < 0.5 ? 2 : 5;
    if (kind === 1) {
      // Phép nhân bảng 2 hoặc 5
      const factor = randInt(2, diff === "easy" ? 5 : 10);
      const ans = table * factor;
      const { options, correctIndex } = buildOptions(ans, [table + factor, ans + table, Math.max(1, ans - table)]);
      return {
        prompt: `Kết quả của phép tính ${table} × ${factor} là:`,
        options,
        correctIndex,
        explanation: `Theo bảng nhân ${table}: ${table} × ${factor} = ${ans}.`,
      };
    }

    if (kind === 2) {
      // Phép chia bảng 2 hoặc 5
      const factor = randInt(2, 10);
      const dividend = table * factor;
      const { options, correctIndex } = buildOptions(factor, [factor + 1, Math.max(1, factor - 1), dividend - table]);
      return {
        prompt: `Kết quả của phép tính ${dividend} : ${table} là:`,
        options,
        correctIndex,
        explanation: `Vì ${table} × ${factor} = ${dividend} nên ${dividend} : ${table} = ${factor}.`,
      };
    }

    if (kind === 3) {
      // Chuyển tổng các số hạng bằng nhau thành phép nhân
      const count = randInt(3, 6);
      const val = table;
      const sumStr = Array(count).fill(val).join(" + ");
      const ans = `${val} × ${count}`;
      const { options, correctIndex } = buildOptions(
        ans,
        [`${val} + ${count}`, `${val} × ${count + 1}`, `${val + 1} × ${count}`],
        (v) => v
      );
      return {
        prompt: `Tổng ${sumStr} được viết thành phép nhân là:`,
        svg: renderGroupsSVG(count, val, val === 2 ? "🍒" : "⭐"),
        options,
        correctIndex,
        explanation: `Số ${val} được lấy ${count} lần nên viết thành phép nhân là ${val} × ${count}.`,
      };
    }

    // kind === 4: Toán có lời văn dùng bảng nhân/chia 2 hoặc 5
    const groups = randInt(3, 8);
    const ans = table * groups;
    const item = table === 2 ? "chiếc đũa" : "ngón tay";
    const groupName = table === 2 ? "đôi đũa" : "bàn tay";
    const { options, correctIndex } = buildOptions(ans, [table + groups, ans + table, ans - table], (v) => `${v} ${item}`);
    return {
      prompt: `Mỗi ${groupName} có ${table} ${item}. Hỏi ${groups} ${groupName} như vậy có bao nhiêu ${item}?`,
      svg: renderGroupsSVG(groups, table, table === 2 ? "🥢" : "✋"),
      options,
      correctIndex,
      explanation: `Số ${item} là: ${table} × ${groups} = ${ans} (${item}).`,
    };
  }

  // 8. HK2 - Số có 3 chữ số & Cộng trừ phạm vi 1000
  function genTopic8Question(diff = "normal") {
    if (diff === "hard" && Math.random() < 0.45) {
      // Cộng có nhớ phạm vi 1000 hoặc đổi đơn vị ghép m dm -> cm
      if (Math.random() < 0.5) {
        const a = randInt(2, 5) * 100 + randInt(4, 8) * 10 + randInt(5, 9);
        const b = randInt(1, 3) * 100 + randInt(3, 6) * 10 + randInt(5, 9);
        const ans = a + b;
        const { options, correctIndex } = buildOptions(ans, [ans - 10, ans - 100, ans + 10]);
        return {
          prompt: `Kết quả của phép tính ${a} + ${b} là:`,
          svg: renderVerticalCalcSVG(a, b, "+"),
          options,
          correctIndex,
          explanation: `Cộng có nhớ lần lượt từ phải sang trái: ${a} + ${b} = ${ans}.`,
        };
      } else {
        const m = randInt(1, 5);
        const dm = randInt(2, 9);
        const ans = m * 100 + dm * 10;
        const { options, correctIndex } = buildOptions(ans, [m * 10 + dm, m * 100 + dm, ans + 10], (v) => `${v} cm`);
        return {
          prompt: `Số thích hợp điền vào chỗ chấm: ${m} m ${dm} dm = ... cm`,
          svg: renderMeasureSVG("📏", `Đổi đơn vị đo độ dài`, `1 m = 100 cm • 1 dm = 10 cm`),
          options,
          correctIndex,
          explanation: `Đổi ${m} m = ${m * 100} cm và ${dm} dm = ${dm * 10} cm. Cộng lại được ${ans} cm.`,
        };
      }
    }

    const kind = diff === "easy" ? pick([1, 4]) : randInt(1, 4);
    if (kind === 1) {
      // Cấu tạo số có 3 chữ số
      const h = randInt(1, 9);
      const t = randInt(0, 9);
      const o = randInt(1, 9);
      const num = h * 100 + t * 10 + o;
      const { options, correctIndex } = buildOptions(num, [h * 100 + o * 10 + t, o * 100 + t * 10 + h, num + 10]);
      return {
        prompt: `Số gồm ${h} trăm, ${t} chục và ${o} đơn vị là:`,
        options,
        correctIndex,
        explanation: `${h} trăm = ${h * 100}, ${t} chục = ${t * 10}, ${o} đơn vị = ${o}. Ghép lại được số ${num}.`,
      };
    }

    if (kind === 2) {
      // Cộng không nhớ phạm vi 1000
      const a = randInt(1, 4) * 100 + randInt(1, 4) * 10 + randInt(1, 4);
      const b = randInt(1, 4) * 100 + randInt(1, 4) * 10 + randInt(1, 4);
      const ans = a + b;
      const { options, correctIndex } = buildOptions(ans, [ans + 10, ans - 10, ans + 100]);
      return {
        prompt: `Kết quả của phép tính ${a} + ${b} là:`,
        svg: renderVerticalCalcSVG(a, b, "+"),
        options,
        correctIndex,
        explanation: `Cộng lần lượt từ phải sang trái (hàng đơn vị, hàng chục, hàng trăm): ${a} + ${b} = ${ans}.`,
      };
    }

    if (kind === 3) {
      // Trừ không nhớ phạm vi 1000
      const b1 = randInt(1, 4);
      const b2 = randInt(1, 4);
      const b3 = randInt(1, 4);
      const a = (b1 + randInt(1, 4)) * 100 + (b2 + randInt(1, 4)) * 10 + (b3 + randInt(1, 4));
      const b = b1 * 100 + b2 * 10 + b3;
      const ans = a - b;
      const { options, correctIndex } = buildOptions(ans, [ans + 100, Math.max(1, ans - 10), ans + 10]);
      return {
        prompt: `Kết quả của phép tính ${a} - ${b} là:`,
        svg: renderVerticalCalcSVG(a, b, "-"),
        options,
        correctIndex,
        explanation: `Trừ lần lượt từ phải sang trái: ${a} - ${b} = ${ans}.`,
      };
    }

    // kind === 4: Đổi đơn vị m -> dm, cm
    const m = randInt(1, 6);
    const toCm = Math.random() < 0.5;
    const ans = toCm ? m * 100 : m * 10;
    const unit = toCm ? "cm" : "dm";
    const { options, correctIndex } = buildOptions(ans, [m * 10, m * 100, m + 10], (v) => `${v} ${unit}`);
    return {
      prompt: `Số thích hợp điền vào chỗ chấm: ${m} m = ... ${unit}`,
      svg: renderMeasureSVG("📏", `Đổi đơn vị đo độ dài`, `1 m = 10 dm = 100 cm`),
      options,
      correctIndex,
      explanation: toCm ? `Vì 1 m = 100 cm nên ${m} m = ${ans} cm.` : `Vì 1 m = 10 dm nên ${m} m = ${ans} dm.`,
    };
  }

  // 9. HK2 - Hình khối & Thống kê đơn giản
  const TOPIC9_STATIC = [
    {
      prompt: "Hình chữ nhật có mấy góc vuông?",
      options: ["2 góc vuông", "3 góc vuông", "4 góc vuông", "1 góc vuông"],
      correctIndex: 2,
      explanation: "Hình chữ nhật có 4 góc vuông và 2 cặp cạnh đối diện bằng nhau.",
    },
    {
      prompt: "Điểm giống nhau giữa hình vuông và hình chữ nhật là:",
      options: [
        "Đều có 4 cạnh bằng nhau",
        "Đều có 4 góc vuông",
        "Đều có 3 cạnh",
        "Đều có đường cong",
      ],
      correctIndex: 1,
      explanation: "Cả hình vuông và hình chữ nhật đều là hình tứ giác có 4 góc vuông.",
    },
    {
      prompt: "Quả bóng đá có dạng hình khối gì?",
      options: ["Khối lập phương", "Khối hộp chữ nhật", "Khối trụ", "Khối cầu"],
      correctIndex: 3,
      explanation: "Quả bóng đá, viên bi có dạng khối cầu.",
    },
    {
      prompt: "Lon sữa đặc (hộp sữa Ông Thọ) có dạng hình khối gì?",
      options: ["Khối trụ", "Khối cầu", "Khối lập phương", "Hình tam giác"],
      correctIndex: 0,
      explanation: "Lon sữa đặc có hai mặt đáy là hình tròn bằng nhau, có dạng khối trụ.",
    },
  ];

  function genTopic9Question() {
    if (Math.random() < 0.55) {
      const counts = [randInt(2, 5), randInt(2, 5), randInt(2, 5)];
      // Đảm bảo có 1 giá trị lớn nhất duy nhất
      const maxVal = Math.max(...counts) + 1;
      const maxIdx = randInt(0, 2);
      counts[maxIdx] = maxVal;
      const fruits = [
        { label: "Táo", count: counts[0], emoji: "🍎" },
        { label: "Cam", count: counts[1], emoji: "🍊" },
        { label: "Chuối", count: counts[2], emoji: "🍌" },
      ];
      const askMax = Math.random() < 0.6;
      if (askMax) {
        const ans = fruits[maxIdx].label;
        const opts = shuffle(["Táo", "Cam", "Chuối", "Dâu"]);
        return {
          prompt: "Quan sát biểu đồ tranh bên dưới. Loại quả nào có nhiều nhất?",
          svg: renderPictureChartSVG(fruits),
          options: opts,
          correctIndex: opts.indexOf(ans),
          explanation: `Đếm trên biểu đồ: Táo có ${counts[0]} quả, Cam có ${counts[1]} quả, Chuối có ${counts[2]} quả. Vậy ${ans} có nhiều nhất (${maxVal} quả).`,
        };
      } else {
        const total = counts[0] + counts[1] + counts[2];
        const { options, correctIndex } = buildOptions(total, [total + 1, total - 1, total + 2], (v) => `${v} quả`);
        return {
          prompt: "Quan sát biểu đồ tranh bên dưới. Cả ba loại có tất cả bao nhiêu quả?",
          svg: renderPictureChartSVG(fruits),
          options,
          correctIndex,
          explanation: `Tổng số quả là: ${counts[0]} + ${counts[1]} + ${counts[2]} = ${total} (quả).`,
        };
      }
    }
    return pick(TOPIC9_STATIC);
  }

  // ===== DANH SÁCH CHỦ ĐỀ =====
  const TOPICS = [
    {
      id: "hk1-so",
      semester: 1,
      icon: "🔢",
      color: "#2563EB",
      title: "Số & Cấu tạo số (đến 100)",
      desc: "Số liền trước, liền sau, chục và đơn vị, so sánh số, tổng và hiệu.",
      generate: genTopic1Question,
    },
    {
      id: "hk1-cong-tru-20",
      semester: 1,
      icon: "➕",
      color: "#0D9488",
      title: "Cộng, trừ qua 10 (phạm vi 20)",
      desc: "Bảng cộng, bảng trừ qua 10 và tính nhẩm nhanh dãy 2 phép tính.",
      generate: genTopic2Question,
    },
    {
      id: "hk1-cong-tru-100",
      semester: 1,
      icon: "🧮",
      color: "#7C3AED",
      title: "Cộng, trừ có nhớ (phạm vi 100)",
      desc: "Cộng trừ có nhớ, tìm x (số hạng, số bị trừ, số trừ) và điền dấu.",
      generate: genTopic3Question,
    },
    {
      id: "hk1-do-luong",
      semester: 1,
      icon: "⏰",
      color: "#D97706",
      title: "Đo lường, Xem giờ & Lịch",
      desc: "Xem đồng hồ, ngày trong tuần, đổi đơn vị dm - cm, tính với kg và lít.",
      generate: genTopic4Question,
    },
    {
      id: "hk1-hinh-hoc",
      semester: 1,
      icon: "📐",
      color: "#DB2777",
      title: "Hình học & Đường gấp khúc",
      desc: "Tính độ dài đường gấp khúc, đếm hình tam giác, hình tứ giác.",
      generate: genTopic5Question,
    },
    {
      id: "hk1-loi-van",
      semester: 1,
      icon: "📝",
      color: "#059669",
      title: "Giải toán có lời văn",
      desc: "Bài toán thuận, bài toán ngược (nhiều hơn, ít hơn, tìm số ban đầu) và 2 bước tính.",
      generate: genTopic6Question,
    },
    {
      id: "hk2-nhan-chia",
      semester: 2,
      icon: "✖️",
      color: "#E11D48",
      title: "Phép nhân & Phép chia (2 và 5)",
      desc: "Ý nghĩa phép nhân, bảng nhân 2, 5 và bảng chia 2, 5.",
      generate: genTopic7Question,
    },
    {
      id: "hk2-pham-vi-1000",
      semester: 2,
      icon: "💯",
      color: "#0284C7",
      title: "Số có 3 chữ số & Cộng trừ đến 1000",
      desc: "Cấu tạo số trăm-chục-đơn vị, cộng trừ đến 1000 và đổi đơn vị m.",
      generate: genTopic8Question,
    },
    {
      id: "hk2-hinh-thong-ke",
      semester: 2,
      icon: "📊",
      color: "#4F46E5",
      title: "Hình khối & Biểu đồ tranh",
      desc: "Hình chữ nhật, hình vuông, khối trụ, khối cầu và đọc biểu đồ tranh.",
      generate: genTopic9Question,
    },
  ];

  function getTopicById(id) {
    return TOPICS.find((t) => t.id === id);
  }

  /**
   * Tạo bộ câu hỏi không trùng lặp nội dung cho 1 lượt luyện tập.
   */
  function generatePracticeSet(topicId, count = 10, difficulty = "normal") {
    const topic = getTopicById(topicId);
    if (!topic) return [];
    const seenPrompts = new Set();
    const questions = [];
    let guard = 0;

    while (questions.length < count && guard < 150) {
      guard++;
      const q = topic.generate(difficulty);
      const key = q.prompt + "|" + (q.svg || "");
      if (!seenPrompts.has(key)) {
        seenPrompts.add(key);
        questions.push({
          ...q,
          topicTitle: topic.title,
        });
      }
    }
    return questions;
  }

  /**
   * Tạo đề thi thử tổng hợp Học kỳ 1 hoặc Học kỳ 2 (10 câu đủ các dạng).
   */
  function generateExamSet(semester, difficulty = "normal") {
    const semTopics =
      semester === 1
        ? TOPICS.filter((t) => t.semester === 1)
        : TOPICS; // HK2 tổng hợp kiến thức cả năm, ưu tiên HK2 + vài câu trọng tâm

    const plan =
      semester === 1
        ? [
            "hk1-so",
            "hk1-so",
            "hk1-cong-tru-20",
            "hk1-cong-tru-100",
            "hk1-cong-tru-100",
            "hk1-do-luong",
            "hk1-do-luong",
            "hk1-hinh-hoc",
            "hk1-loi-van",
            "hk1-loi-van",
          ]
        : [
            "hk2-nhan-chia",
            "hk2-nhan-chia",
            "hk2-pham-vi-1000",
            "hk2-pham-vi-1000",
            "hk2-hinh-thong-ke",
            "hk2-hinh-thong-ke",
            "hk1-do-luong",
            "hk1-hinh-hoc",
            "hk1-loi-van",
            "hk1-cong-tru-100",
          ];

    const seen = new Set();
    const questions = [];
    for (const tid of plan) {
      const topic = getTopicById(tid) || semTopics[0];
      let q = topic.generate(difficulty);
      let tries = 0;
      while (seen.has(q.prompt + "|" + (q.svg || "")) && tries < 15) {
        q = topic.generate(difficulty);
        tries++;
      }
      seen.add(q.prompt + "|" + (q.svg || ""));
      questions.push({
        ...q,
        topicTitle: topic.title,
      });
    }
    return questions;
  }

  return {
    TOPICS,
    getTopicById,
    generatePracticeSet,
    generateExamSet,
  };
})();
