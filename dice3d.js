// 테모아 (TaleMoa) v5.5 — 진짜 3D 다면체 주사위 엔진 (d4 · d6 · d8 · d10/d100 · d12 · d20)
// 순수 3D 기하학 + 쿼터니언/회전행렬 + 아핀 면 매핑 숫자 + 방향광 브라스 셰이딩 (외부 라이브러리 0개)
window.TaleMoaDice3D = (function () {
  const PHI = (1 + Math.sqrt(5)) / 2;

  function norm(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function scale(v, s) { return [v[0] * s, v[1] * s, v[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function matMul(A, B) {
    const out = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        out[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
      }
    }
    return out;
  }

  function matVec(M, v) {
    return [
      M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
      M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
      M[6] * v[0] + M[7] * v[1] + M[8] * v[2]
    ];
  }

  function rotAxis(axis, angle) {
    const [x, y, z] = norm(axis);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const t = 1 - c;
    return [
      t * x * x + c, t * x * y - s * z, t * x * z + s * y,
      t * x * y + s * z, t * y * y + c, t * y * z - s * x,
      t * x * z - s * y, t * y * z + s * x, t * z * z + c
    ];
  }

  // 볼록 다면체의 각 면 법선·중심·로컬 (U, V) 직교 기저 계산 (모든 면 외향 보장)
  function finalizeMesh(verts, rawFaces, textScale, edgeUpMode = false) {
    const faces = rawFaces.map((f) => {
      let idx = f.idx.slice();
      let c = [0, 0, 0];
      idx.forEach((i) => { c = add(c, verts[i]); });
      c = scale(c, 1 / idx.length);

      let n = norm(cross(sub(verts[idx[1]], verts[idx[0]]), sub(verts[idx[2]], verts[idx[0]])));
      if (dot(n, c) < 0) {
        idx.reverse();
        n = scale(n, -1);
      }

      // 면 위의 '위쪽' 기준 벡터 설정 (정사각형은 변의 중점, 삼각형/오각형/연꼴은 꼭짓점)
      let topPt = verts[idx[0]];
      if (edgeUpMode && idx.length >= 2) {
        topPt = scale(add(verts[idx[0]], verts[idx[1]]), 0.5);
      }
      const rawUp = sub(topPt, c);
      const projUp = sub(rawUp, scale(n, dot(rawUp, n)));
      const up = norm(projUp);
      const vAxis = scale(up, -1); // 캔버스 +Y는 아래쪽
      const uAxis = norm(cross(vAxis, n)); // (uAxis, vAxis, n) 오른손 직교계

      return {
        idx,
        val: f.val,
        center: c,
        normal: n,
        u: uAxis,
        v: vAxis,
        textScale
      };
    });
    return { verts, faces };
  }

  // 쌍대 다면체(정12면체 ↔ 정20면체)로 정밀한 면 인덱스 자동 생성
  function facesFromDualNormals(verts, normals, kPerFace, pairValues) {
    const used = new Set();
    const faces = [];
    let pairIdx = 0;

    // 마주보는 면 쌍(N, -N)끼리 합이 (면수+1)이 되도록 번호 부여
    const ordered = [];
    normals.forEach((n, i) => {
      if (used.has(i)) return;
      used.add(i);
      let opp = -1;
      let minDot = 2;
      for (let j = i + 1; j < normals.length; j++) {
        if (used.has(j)) continue;
        const d = dot(n, normals[j]);
        if (d < minDot) { minDot = d; opp = j; }
      }
      if (opp >= 0) {
        used.add(opp);
        pairIdx += 1;
        ordered.push({ n, val: pairIdx });
        ordered.push({ n: normals[opp], val: pairValues - pairIdx });
      }
    });

    ordered.forEach(({ n, val }) => {
      const scored = verts.map((v, i) => ({ i, d: dot(v, n) })).sort((a, b) => b.d - a.d);
      const picked = scored.slice(0, kPerFace).map((x) => x.i);

      // 법선 n 기준으로 꼭짓점을 반시계 방향 정렬
      const ref = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const bx = norm(cross(ref, n));
      const by = cross(n, bx);
      picked.sort((ia, ib) => {
        const a = Math.atan2(dot(verts[ia], by), dot(verts[ia], bx));
        const b = Math.atan2(dot(verts[ib], by), dot(verts[ib], bx));
        return a - b;
      });
      faces.push({ idx: picked, val });
    });

    return faces;
  }

  function makeD4() {
    const verts = [
      [1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]
    ].map(norm);
    const raw = [
      { idx: [0, 1, 2], val: 1 },
      { idx: [0, 3, 1], val: 2 },
      { idx: [0, 2, 3], val: 3 },
      { idx: [1, 3, 2], val: 4 }
    ];
    return finalizeMesh(verts, raw, 0.56, false);
  }

  function makeD6() {
    const verts = [];
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) verts.push(norm([x, y, z]));
      }
    }
    // 0:(-,-,-) 1:(-,-,+) 2:(-,+,-) 3:(-,+,+) 4:(+,-,-) 5:(+,-,+) 6:(+,+,-) 7:(+,+,+)
    const raw = [
      { idx: [1, 5, 7, 3], val: 1 }, // +Z
      { idx: [4, 0, 2, 6], val: 6 }, // -Z
      { idx: [0, 4, 5, 1], val: 2 }, // -Y (top)
      { idx: [3, 7, 6, 2], val: 5 }, // +Y (bottom)
      { idx: [5, 4, 6, 7], val: 3 }, // +X
      { idx: [0, 1, 3, 2], val: 4 }  // -X
    ];
    return finalizeMesh(verts, raw, 0.56, true);
  }

  function makeD8() {
    const verts = [
      [0, -1, 0], // 0 top
      [0, 1, 0],  // 1 bottom
      [1, 0, 0],  // 2
      [0, 0, 1],  // 3
      [-1, 0, 0], // 4
      [0, 0, -1]  // 5
    ];
    const raw = [
      { idx: [0, 3, 2], val: 1 },
      { idx: [1, 5, 4], val: 8 },
      { idx: [0, 4, 3], val: 2 },
      { idx: [1, 2, 5], val: 7 },
      { idx: [0, 5, 4], val: 3 },
      { idx: [1, 3, 2], val: 6 },
      { idx: [0, 2, 5], val: 4 },
      { idx: [1, 4, 3], val: 5 }
    ];
    return finalizeMesh(verts, raw, 0.50, false);
  }

  function makeD10() {
    // 정확한 평면 조건을 만족하는 정오각 트라페조헤드론 (h/H = tan^2(18°))
    const r = 0.96;
    const H = 1.05;
    const h = H * ((1 - Math.cos(Math.PI / 5)) / (1 + Math.cos(Math.PI / 5)));
    const verts = [[0, -H, 0], [0, H, 0]]; // 0: top pole, 1: bottom pole
    for (let k = 0; k < 5; k++) {
      const a = (2 * Math.PI * k) / 5;
      verts.push([r * Math.cos(a), -h, r * Math.sin(a)]); // 2..6 upper ring
    }
    for (let k = 0; k < 5; k++) {
      const a = (2 * Math.PI * (k + 0.5)) / 5;
      verts.push([r * Math.cos(a), h, r * Math.sin(a)]); // 7..11 lower ring
    }
    const raw = [];
    const upperVals = [1, 3, 5, 7, 9];
    const lowerVals = [10, 8, 6, 4, 2];
    for (let k = 0; k < 5; k++) {
      const u1 = 2 + k;
      const u2 = 2 + ((k + 1) % 5);
      const l1 = 7 + k;
      const l2 = 7 + ((k + 1) % 5);
      raw.push({ idx: [0, u1, l1, u2], val: upperVals[k] });
      raw.push({ idx: [1, l1, u2, l2], val: lowerVals[k] });
    }
    return finalizeMesh(verts, raw, 0.45, false);
  }

  function icosaVerts() {
    const v = [];
    for (const s1 of [-1, 1]) {
      for (const s2 of [-1, 1]) {
        v.push(norm([0, s1, s2 * PHI]));
        v.push(norm([s1, s2 * PHI, 0]));
        v.push(norm([s2 * PHI, 0, s1]));
      }
    }
    return v;
  }

  function dodecaVerts() {
    const inv = 1 / PHI;
    const v = [];
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        for (const z of [-1, 1]) v.push(norm([x, y, z]));
      }
    }
    for (const s1 of [-1, 1]) {
      for (const s2 of [-1, 1]) {
        v.push(norm([0, s1 * PHI, s2 * inv]));
        v.push(norm([s1 * PHI, s2 * inv, 0]));
        v.push(norm([s2 * inv, 0, s1 * PHI]));
      }
    }
    return v;
  }

  function makeD12() {
    const verts = dodecaVerts();
    const normals = icosaVerts();
    const raw = facesFromDualNormals(verts, normals, 5, 13);
    return finalizeMesh(verts, raw, 0.39, false);
  }

  function makeD20() {
    const verts = icosaVerts();
    const normals = dodecaVerts();
    const raw = facesFromDualNormals(verts, normals, 3, 21);
    return finalizeMesh(verts, raw, 0.36, false);
  }

  const MESH_CACHE = {};
  function getMesh(sides) {
    const key = sides === 100 ? 10 : sides;
    if (!MESH_CACHE[key]) {
      if (key === 4) MESH_CACHE[key] = makeD4();
      else if (key === 6) MESH_CACHE[key] = makeD6();
      else if (key === 8) MESH_CACHE[key] = makeD8();
      else if (key === 10) MESH_CACHE[key] = makeD10();
      else if (key === 12) MESH_CACHE[key] = makeD12();
      else MESH_CACHE[key] = makeD20();
    }
    return MESH_CACHE[key];
  }

  // 주사위 브라스 셰이딩 (키 라이트 + 림 라이트 + 스페큘러)
  const LIGHT_KEY = norm([-0.42, -0.56, 0.72]);
  const LIGHT_FILL = norm([0.52, 0.44, 0.38]);

  function shadeBrass(nRot) {
    const d1 = Math.max(0, dot(nRot, LIGHT_KEY));
    const d2 = Math.max(0, dot(nRot, LIGHT_FILL));
    const half = norm(add(LIGHT_KEY, [0, 0, 1]));
    const spec = Math.pow(Math.max(0, dot(nRot, half)), 14) * 0.24;
    const lum = Math.min(1.18, 0.38 + d1 * 0.62 + d2 * 0.18 + spec);
    const r = Math.min(252, Math.round(188 * lum + 24 * spec));
    const g = Math.min(228, Math.round(150 * lum + 20 * spec));
    const b = Math.min(155, Math.round(74 * lum + 12 * spec));
    return `rgb(${r},${g},${b})`;
  }

  let activeRaf = 0;

  function roll(canvas, sides, finalVal, opts = {}) {
    if (activeRaf) {
      cancelAnimationFrame(activeRaf);
      activeRaf = 0;
    }

    const duration = opts.duration || 680;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssSize = 156;
    canvas.width = cssSize * dpr;
    canvas.height = cssSize * dpr;
    canvas.style.width = `${cssSize}px`;
    canvas.style.height = `${cssSize}px`;

    const ctx = canvas.getContext("2d");
    const mesh = getMesh(sides);
    const safeVal = Math.max(1, Math.min(sides, Number(finalVal) || 1));

    // d100은 d10 메시를 쓰되 각 면에 백분위 숫자를 배치 (목표 면에 safeVal 각인)
    let faceLabels = mesh.faces.map((f) => f.val);
    let targetFace = mesh.faces.find((f) => f.val === safeVal) || mesh.faces[0];
    if (sides === 100) {
      targetFace = mesh.faces[0];
      faceLabels = mesh.faces.map((_, i) => (i === 0 ? safeVal : ((safeVal + i * 11 - 1) % 100) + 1));
    }

    // 목표 면(targetFace)이 카메라(+Z)를 정면으로, 숫자가 반듯하게 서도록 하는 정확한 3D 회전 행렬
    const R_align = [
      targetFace.u[0], targetFace.u[1], targetFace.u[2],
      targetFace.v[0], targetFace.v[1], targetFace.v[2],
      targetFace.normal[0], targetFace.normal[1], targetFace.normal[2]
    ];
    // 착지 시 주변 인접면의 입체감이 살아나도록 자연스러운 테이블탑 틸트 적용
    const tiltAmt = sides === 6 ? 0.28 : sides === 4 ? 0.22 : 0.14;
    const R_rest = matMul(rotAxis([1, 0, 0], -tiltAmt), rotAxis([0, 1, 0], tiltAmt * 1.15));
    const R_target = matMul(R_rest, R_align);

    // 랜덤 3D 회전축 2개로 자연스러운 다축 텀블링 후 정확히 R_target에 착지
    const axis1 = norm([
      (Math.random() > 0.5 ? 1 : -1) * (0.65 + Math.random() * 0.5),
      (Math.random() > 0.5 ? 1 : -1) * (0.55 + Math.random() * 0.5),
      (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.4)
    ]);
    const axis2 = norm([axis1[1], -axis1[0], 0.5]);
    const totalSpin = Math.PI * (4.2 + Math.random() * 1.6);
    const wobbleAmp = 1.65;

    const camDist = 4.2;
    const focal = cssSize * 1.48;
    const cx = cssSize / 2;
    const cy = cssSize / 2;

    function project(p, yOff, scaleMul) {
      const z = camDist - p[2];
      const f = (focal * scaleMul) / z;
      return [cx + p[0] * f, cy + yOff + p[1] * f];
    }

    function renderFrame(progress) {
      // 부드러운 감속 (easeOutQuart) + 2단 테이블 바운스
      const u = 1 - Math.pow(1 - progress, 4);
      const rem = (1 - u) * totalSpin;
      const wob = Math.sin(progress * Math.PI * 2.5) * Math.pow(1 - progress, 1.8) * wobbleAmp;
      const R = matMul(rotAxis(axis1, rem), matMul(rotAxis(axis2, wob), R_target));

      // 착지 바운스 높이 (0~1 사이에서 2번 통통 튀고 정지)
      const bounce = progress < 0.72
        ? Math.abs(Math.sin((progress / 0.72) * Math.PI * 2)) * (1 - progress / 0.72) * 18
        : Math.sin(((progress - 0.72) / 0.28) * Math.PI) * 3.5;
      const scaleMul = 1 + bounce * 0.004;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssSize, cssSize);

      // 테이블 바닥 그림자 (공중에 뜰수록 옅고 넓게, 착지할수록 선명하게)
      const shR = 38 + bounce * 0.75;
      const shAlpha = Math.max(0.14, 0.42 - bounce * 0.012);
      const grad = ctx.createRadialGradient(cx, cy + 50, 4, cx, cy + 50, shR);
      grad.addColorStop(0, `rgba(0, 0, 0, ${shAlpha})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 50, shR, shR * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // 모든 꼭짓점 회전 변환
      const rVerts = mesh.verts.map((v) => matVec(R, v));

      // 보이는 면만 필터링(원근 백페이스 컬링) 후 깊이순 정렬
      const drawList = [];
      mesh.faces.forEach((face, fIdx) => {
        const cRot = matVec(R, face.center);
        const nRot = matVec(R, face.normal);
        const viewDir = [-cRot[0], -cRot[1], camDist - cRot[2]];
        const facing = dot(nRot, norm(viewDir));
        if (facing <= 0.01) return;
        drawList.push({ face, fIdx, cRot, nRot, facing });
      });
      drawList.sort((a, b) => a.cRot[2] - b.cRot[2]);

      drawList.forEach(({ face, fIdx, cRot, nRot, facing }) => {
        const pts = face.idx.map((i) => project(rVerts[i], -bounce, scaleMul));

        // 1) 면 채우기 (브라스 방향광)
        ctx.beginPath();
        pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.closePath();
        ctx.fillStyle = shadeBrass(nRot);
        ctx.fill();

        // 2) 모서리 하이라이트(상아빛 베벨)
        ctx.lineJoin = "round";
        ctx.lineWidth = 1.65;
        ctx.strokeStyle = "rgba(246, 241, 230, 0.84)";
        ctx.stroke();

        // 3) 면 위에 3D 아핀 변환으로 숫자 직접 각인!
        const uRot = matVec(R, face.u);
        const vRot = matVec(R, face.v);
        const s = face.textScale;
        const q0 = project(cRot, -bounce, scaleMul);
        const qU = project(add(cRot, scale(uRot, s)), -bounce, scaleMul);
        const qV = project(add(cRot, scale(vRot, s)), -bounce, scaleMul);

        const a = (qU[0] - q0[0]) / 24;
        const b = (qU[1] - q0[1]) / 24;
        const c = (qV[0] - q0[0]) / 24;
        const d = (qV[1] - q0[1]) / 24;

        const label = String(faceLabels[fIdx]);
        const fontSize = label.length >= 3 ? 22 : label.length === 2 ? 26 : 31;
        const inkAlpha = Math.min(1, 0.35 + facing * 0.78);

        ctx.save();
        ctx.transform(a, b, c, d, q0[0], q0[1]);
        ctx.font = `700 ${fontSize}px 'Noto Serif KR', Georgia, serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        // 미세한 양각/음각 하이라이트
        ctx.fillStyle = `rgba(255, 246, 222, ${inkAlpha * 0.48})`;
        ctx.fillText(label, 0, 1.4);

        // 본 숫자 각인
        ctx.fillStyle = `rgba(12, 13, 16, ${inkAlpha})`;
        ctx.fillText(label, 0, 0);

        // 6과 9 혼동 방지 밑줄 (d6의 6, 다면체의 6/9)
        if ((label === "6" || (sides >= 8 && label === "9"))) {
          ctx.fillRect(-7, fontSize * 0.42, 14, 2.2);
        }
        ctx.restore();
      });
    }

    return new Promise((resolve) => {
      const t0 = performance.now();
      function tick(now) {
        const p = Math.min(1, (now - t0) / duration);
        renderFrame(p);
        if (p < 1) {
          activeRaf = requestAnimationFrame(tick);
        } else {
          activeRaf = 0;
          resolve();
        }
      }
      activeRaf = requestAnimationFrame(tick);
    });
  }

  return { roll };
})();
