/* ==========================================================================
   Lightweight ISO/IEC 18004 QR Code Generator (Byte Mode, ECC Level M, V1-V6)
   Self-contained, offline-safe SVG & PNG generator for Campus Event Tickets.
   ========================================================================== */

(function (global) {
  'use strict';

  // GF(256) tables with primitive polynomial 0x11D
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  }

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Versions 1..6, Error Correction Level M (0b00)
  const VERSIONS_M = [
    null,
    { size: 21, blocks: 1, dataPerBlock: 16, ecPerBlock: 10, maxBytes: 14, align: [] },
    { size: 25, blocks: 1, dataPerBlock: 28, ecPerBlock: 16, maxBytes: 26, align: [6, 18] },
    { size: 29, blocks: 1, dataPerBlock: 44, ecPerBlock: 26, maxBytes: 42, align: [6, 22] },
    { size: 33, blocks: 2, dataPerBlock: 32, ecPerBlock: 18, maxBytes: 62, align: [6, 26] },
    { size: 37, blocks: 2, dataPerBlock: 43, ecPerBlock: 24, maxBytes: 84, align: [6, 30] },
    { size: 41, blocks: 4, dataPerBlock: 27, ecPerBlock: 16, maxBytes: 106, align: [6, 34] }
  ];

  function encodeBits(bytes, spec) {
    const totalDataBytes = spec.blocks * spec.dataPerBlock;
    const totalBits = totalDataBytes * 8;
    const bits = [];

    const pushBits = (val, count) => {
      for (let i = count - 1; i >= 0; i--) {
        bits.push((val >>> i) & 1);
      }
    };

    // Byte mode indicator (0100) + 8-bit length
    pushBits(0b0100, 4);
    pushBits(bytes.length, 8);
    for (let i = 0; i < bytes.length; i++) {
      pushBits(bytes[i], 8);
    }

    // Terminator (up to 4 zero bits)
    const term = Math.min(4, totalBits - bits.length);
    pushBits(0, term);

    // Pad to byte boundary
    while (bits.length % 8 !== 0) bits.push(0);

    // Pad codewords 0xEC, 0x11
    let padToggle = 0;
    while (bits.length < totalBits) {
      pushBits(padToggle === 0 ? 0xec : 0x11, 8);
      padToggle ^= 1;
    }

    const out = new Uint8Array(totalDataBytes);
    for (let i = 0; i < totalDataBytes; i++) {
      let b = 0;
      for (let bit = 0; bit < 8; bit++) {
        b = (b << 1) | bits[i * 8 + bit];
      }
      out[i] = b;
    }
    return out;
  }

  function interleaveCodewords(dataBytes, spec) {
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < spec.blocks; b++) {
      const start = b * spec.dataPerBlock;
      const slice = dataBytes.slice(start, start + spec.dataPerBlock);
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeRemainder(slice, spec.ecPerBlock));
    }

    const result = [];
    for (let i = 0; i < spec.dataPerBlock; i++) {
      for (let b = 0; b < spec.blocks; b++) {
        result.push(dataBlocks[b][i]);
      }
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (let b = 0; b < spec.blocks; b++) {
        result.push(ecBlocks[b][i]);
      }
    }
    return result;
  }

  function buildBaseMatrix(spec) {
    const n = spec.size;
    // -1 = empty, 0 = light, 1 = dark; isFunc marks fixed function modules
    const grid = Array.from({ length: n }, () => new Int8Array(n).fill(-1));
    const isFunc = Array.from({ length: n }, () => new Uint8Array(n));

    const setFunc = (r, c, val) => {
      if (r >= 0 && r < n && c >= 0 && c < n) {
        grid[r][c] = val;
        isFunc[r][c] = 1;
      }
    };

    const drawFinder = (topR, topC) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = topR + dr;
          const c = topC + dc;
          if (r < 0 || r >= n || c < 0 || c >= n) continue;
          const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inBox && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setFunc(r, c, dark ? 1 : 0);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    // Timing patterns
    for (let i = 8; i < n - 8; i++) {
      const dark = i % 2 === 0 ? 1 : 0;
      setFunc(6, i, dark);
      setFunc(i, 6, dark);
    }

    // Alignment patterns
    for (let i = 0; i < spec.align.length; i++) {
      for (let j = 0; j < spec.align.length; j++) {
        const cr = spec.align[i];
        const cc = spec.align[j];
        if (isFunc[cr][cc]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(cr + dr, cc + dc, dark ? 1 : 0);
          }
        }
      }
    }

    // Reserve format info strips & dark module
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        setFunc(8, i, 0);
        setFunc(i, 8, 0);
      }
    }
    for (let i = 0; i < 8; i++) {
      setFunc(8, n - 1 - i, 0);
      if (i < 7) setFunc(n - 1 - i, 8, 0);
    }
    setFunc(n - 8, 8, 1); // Dark module

    return { grid, isFunc };
  }

  function placeDataBits(grid, isFunc, codewords) {
    const n = grid.length;
    const totalBits = codewords.length * 8;
    let bitIdx = 0;
    let upward = true;

    for (let rightCol = n - 1; rightCol >= 1; rightCol -= 2) {
      if (rightCol === 6) rightCol = 5;
      for (let step = 0; step < n; step++) {
        const r = upward ? n - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = rightCol - dx;
          if (!isFunc[r][c]) {
            let bit = 0;
            if (bitIdx < totalBits) {
              const byteVal = codewords[bitIdx >>> 3];
              bit = (byteVal >>> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            grid[r][c] = bit;
          }
        }
      }
      upward = !upward;
    }
  }

  function maskCondition(maskId, r, c) {
    switch (maskId) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function formatInfoBits(maskId) {
    // ECC M = 0b00, data = (0b00 << 3) | maskId
    const data = maskId & 0x7;
    let rem = data << 10;
    for (let i = 4; i >= 0; i--) {
      if ((rem >>> (i + 10)) & 1) {
        rem ^= 0x537 << i;
      }
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function applyMaskAndFormat(baseGrid, isFunc, maskId) {
    const n = baseGrid.length;
    const mat = baseGrid.map((row) => new Int8Array(row));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!isFunc[r][c] && maskCondition(maskId, r, c)) {
          mat[r][c] ^= 1;
        }
      }
    }

    const fmt = formatInfoBits(maskId);
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >>> i) & 1;
      // Vertical strip top-left & bottom-left
      if (i < 6) mat[i][8] = bit;
      else if (i < 8) mat[i + 1][8] = bit;
      else mat[n - 15 + i][8] = bit;

      // Horizontal strip top-right & top-left
      if (i < 8) mat[8][n - 1 - i] = bit;
      else if (i < 9) mat[8][15 - i] = bit;
      else mat[8][14 - i] = bit;
    }
    return mat;
  }

  function penaltyScore(mat) {
    const n = mat.length;
    let score = 0;

    // Rule 1: 5+ consecutive same color in rows and cols
    for (let r = 0; r < n; r++) {
      let runRow = 1;
      let runCol = 1;
      for (let c = 1; c < n; c++) {
        if (mat[r][c] === mat[r][c - 1]) runRow++;
        else {
          if (runRow >= 5) score += 3 + (runRow - 5);
          runRow = 1;
        }
        if (mat[c][r] === mat[c - 1][r]) runCol++;
        else {
          if (runCol >= 5) score += 3 + (runCol - 5);
          runCol = 1;
        }
      }
      if (runRow >= 5) score += 3 + (runRow - 5);
      if (runCol >= 5) score += 3 + (runCol - 5);
    }

    // Rule 2: 2x2 blocks
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = mat[r][c];
        if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
          score += 3;
        }
      }
    }

    // Rule 4: dark ratio balance
    let dark = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c] === 1) dark++;
      }
    }
    const pct = (dark * 100) / (n * n);
    const k = Math.floor(Math.abs(pct - 50) / 5);
    score += k * 10;
    return score;
  }

  function generateMatrix(text) {
    const bytes = new TextEncoder().encode(String(text || ''));
    let spec = null;
    for (let v = 1; v < VERSIONS_M.length; v++) {
      if (bytes.length <= VERSIONS_M[v].maxBytes) {
        spec = VERSIONS_M[v];
        break;
      }
    }
    if (!spec) {
      throw new Error('QR payload exceeds supported length (106 bytes).');
    }

    const dataBytes = encodeBits(bytes, spec);
    const codewords = interleaveCodewords(dataBytes, spec);
    const { grid, isFunc } = buildBaseMatrix(spec);
    placeDataBits(grid, isFunc, codewords);

    let bestMat = null;
    let bestScore = Infinity;
    for (let maskId = 0; maskId < 8; maskId++) {
      const candidate = applyMaskAndFormat(grid, isFunc, maskId);
      const s = penaltyScore(candidate);
      if (s < bestScore) {
        bestScore = s;
        bestMat = candidate;
      }
    }
    return bestMat;
  }

  function toSvg(text, options = {}) {
    const fg = options.fg || '#14213D';
    const bg = options.bg || '#FAF6EE';
    const sizePx = options.size || 220;
    const quiet = options.quiet ?? 4;

    const mat = generateMatrix(text);
    const n = mat.length;
    const total = n + quiet * 2;

    let pathD = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c] === 1) {
          pathD += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges" role="img" aria-label="Event Entry QR Code"><rect width="${total}" height="${total}" fill="${bg}"/><path d="${pathD}" fill="${fg}"/></svg>`;
  }

  function downloadPng(text, filename, options = {}) {
    const fg = options.fg || '#14213D';
    const bg = options.bg || '#FAF6EE';
    const scale = options.scale || 10;
    const quiet = options.quiet ?? 4;

    const mat = generateMatrix(text);
    const n = mat.length;
    const total = (n + quiet * 2) * scale;

    const canvas = document.createElement('canvas');
    canvas.width = total;
    canvas.height = total;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, total, total);
    ctx.fillStyle = fg;

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c] === 1) {
          ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
        }
      }
    }

    const link = document.createElement('a');
    link.download = filename || 'event-qr-ticket.png';
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  global.CampusQR = { generateMatrix, toSvg, downloadPng };
})(window);
