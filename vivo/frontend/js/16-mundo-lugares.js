// Lugares, urbanismo, avatar, presencia y avisos.
  /* ---------- Parte C1: edificios de los lugares (fachadas con carácter) y objetos para sus interiores ---------- */
  function dimsEdificioExt(ed) {
    if (ed.id === 'ed_sede') return { w: 19.2, d: 15.8 };
    const T = LUGARES_TIPOS[ed.tipo];
    if (T) return { w: T.w, d: T.d };
    return { w: ed.tipo === 'torre' ? 14.8 : (ed.tipo === 'casa' ? 12.2 : 16.0), d: ed.tipo === 'torre' ? 14.8 : (ed.tipo === 'casa' ? 10.8 : 14.0) };
  }
  function huellaRotada(ed, margen) {
    const { w, d } = dimsEdificioExt(ed), c = Math.abs(Math.cos(ed.rotY || 0)), s = Math.abs(Math.sin(ed.rotY || 0));
    return { hw: (c * w + s * d) / 2 + (margen || 0), hd: (s * w + c * d) / 2 + (margen || 0) };
  }
  const _matsLugar = {};
  function matL(hex, o) {
    const k = hex + '|' + (o ? JSON.stringify(o) : '');
    if (!_matsLugar[k]) _matsLugar[k] = new THREE.MeshStandardMaterial(Object.assign({ color: hex, roughness: 0.7, metalness: 0.1 }, o || {}));
    return _matsLugar[k];
  }
  const matMetalG = matL(0x1c2330, { roughness: 0.35, metalness: 0.8 });
  function bx(grupo, w, h, d, mat, x, y, z, sombra) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); if (sombra !== false) { m.castShadow = true; m.receiveShadow = true; }
    grupo.add(m); return m;
  }
  function cil(grupo, rt, rb, h, mat, x, y, z, seg) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 14), mat);
    m.position.set(x, y, z); m.castShadow = true; grupo.add(m); return m;
  }
  function texLetrero(txt, emoji, hexColor, ancho, alto) {
    const c = document.createElement('canvas'); c.width = ancho || 512; c.height = alto || 128;
    const g = c.getContext('2d');
    g.fillStyle = '#0b0f17'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = hexColor; g.lineWidth = 8; g.strokeRect(6, 6, c.width - 12, c.height - 12);
    g.fillStyle = hexColor; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = Math.round(c.height * 0.46), t = (emoji ? emoji + ' ' : '') + txt.toUpperCase();
    g.font = '700 ' + fs + 'px Inter, Arial, sans-serif';
    while (g.measureText(t).width > c.width - 44 && fs > 20) { fs -= 2; g.font = '700 ' + fs + 'px Inter, Arial, sans-serif'; }
    g.fillText(t, c.width / 2, c.height / 2 + 4);
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4;
    return tx;
  }
  const _geoVentana = new THREE.BoxGeometry(1.92, 1.26, 0.16);
  function ventanasLugar(g, w, d, h, nPisos, matMarco) {
    const vanos = Math.max(2, Math.floor(w / 3.4));
    for (let r = 0; r < nPisos; r++) {
      const wy = 1.9 + r * 3.1; if (wy > h - 0.9) continue;
      for (let k = 0; k < vanos; k++) {
        const wx = -w / 2 + (k + 0.5) * (w / vanos);
        [[-1], [1]].forEach(([s]) => {
          if (s === 1 && r === 0 && Math.abs(wx) < 2.6) return;     // vano de la entrada
          const pane = new THREE.Mesh(_geoVentana, matL(0x6b8fb8, { metalness: 0.9, roughness: 0.1 }));
          pane.position.set(wx, wy, s * (d / 2 + 0.04)); g.add(pane);
        });
      }
      const vd = Math.max(2, Math.floor(d / 3.8));
      for (let k = 0; k < vd; k++) {
        const wz = -d / 2 + (k + 0.5) * (d / vd);
        [-1, 1].forEach(s => { const pane = new THREE.Mesh(_geoVentana, matL(0x6b8fb8, { metalness: 0.9, roughness: 0.1 })); pane.rotation.y = Math.PI / 2; pane.position.set(s * (w / 2 + 0.04), wy, wz); g.add(pane); });
      }
    }
  }
  function construirLugarPro(ed) {
    const T = LUGARES_TIPOS[ed.tipo], g = new THREE.Group();
    g.position.set(ed.x || 0, 0, ed.z || 0); g.rotation.y = ed.rotY || 0; g.userData.buildingId = ed.id;
    const { w, d } = dimsEdificioExt(ed), h = T.h, col = new THREE.Color(ed.color || T.color), colHex = '#' + col.getHexString();
    const clic = [];
    const paleta = { gimnasio: 0x2b3340, clinica: 0xeef4f1, contaduria: 0xcdbfa6, laboratorio: 0xdde3ee, estudio_musica: 0x17141f, hogar: 0xe8d9c3, cafe: 0xd9b48f }[ed.tipo] || 0x27303f;
    const matCuerpo = matL(paleta, { roughness: 0.62, metalness: ed.tipo === 'gimnasio' ? 0.25 : 0.08 });
    const matAcento = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.3 });
    const matVidrio = new THREE.MeshStandardMaterial({ color: 0x7fb4d8, emissive: 0x2a5d86, emissiveIntensity: 0.28, roughness: 0.06, metalness: 0.9 });
    const matMetal = matL(0x1c2330, { roughness: 0.35, metalness: 0.8 });
    const matPiedra = matL(0x8b93a1, { roughness: 0.7 });
    const plinth = bx(g, w + 0.8, 0.45, d + 0.8, matPiedra, 0, 0.225, 0); plinth.userData.buildingId = ed.id; clic.push(plinth);
    const cuerpo = bx(g, w, h, d, matCuerpo, 0, h / 2 + 0.2, 0); cuerpo.userData.buildingId = ed.id; clic.push(cuerpo);
    bx(g, w + 0.5, 0.35, d + 0.5, matMetal, 0, h + 0.38, 0);                                   // losa del techo
    const pisos = Math.max(1, Math.round((h - 0.4) / 3.1));
    ventanasLugar(g, w, d, h, pisos, matMetal);
    // Vitrina grande de planta baja (a ambos lados de la puerta)
    [-1, 1].forEach(s => { const v = bx(g, w * 0.30, 2.5, 0.12, matVidrio, s * w * 0.29, 1.75, d / 2 + 0.07, false); v.userData.buildingId = ed.id; });
    // Letrero luminoso sobre la entrada
    const sw = Math.min(10.5, w * 0.62), sh = sw * 0.25;
    const letrero = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: texLetrero(infoLugar(ed).nombre, T.e, colHex, 768, 192), toneMapped: false }));
    letrero.position.set(0, Math.min(h - 0.6, 5.4), d / 2 + 0.2); g.add(letrero); letrero.userData.letrero = true;
    bx(g, sw + 0.3, sh + 0.3, 0.1, matMetal, 0, Math.min(h - 0.6, 5.4), d / 2 + 0.13, false);
    // Puerta, escalones y marquesina (clic para entrar)
    bx(g, 4.2, 0.28, 1.4, matPiedra, 0, 0.14, d / 2 + 0.65);
    const marq = bx(g, 4.4, 0.24, 1.8, matMetal, 0, 3.15, d / 2 + 0.82); clic.push(marq); marq.userData.buildingId = ed.id;
    [-1.85, 1.85].forEach(cx => cil(g, 0.11, 0.13, 3.0, matL(0xc8ced8, { metalness: 0.9, roughness: 0.2 }), cx, 1.6, d / 2 + 1.45, 12));
    const porche = bx(g, 3.2, 2.9, 0.45, matMetal, 0, 1.6, d / 2 + 0.18); porche.userData.buildingId = ed.id; clic.push(porche);
    const brilloPuerta = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.45), new THREE.MeshBasicMaterial({ color: col }));
    brilloPuerta.position.set(0, 1.5, d / 2 + 0.42); brilloPuerta.userData.buildingId = ed.id; g.add(brilloPuerta); clic.push(brilloPuerta);
    // Detalles propios de cada tipo
    if (ed.tipo === 'gimnasio') {
      for (let i = -3; i <= 3; i++) { const fr = bx(g, 0.9, 0.5, 0.1, matAcento, i * 2.2, h - 0.4, d / 2 + 0.06, false); fr.rotation.z = 0.5; }
      const barra = cil(g, 0.18, 0.18, 6.5, matMetal, 0, h + 1.5, 0, 12); barra.rotation.z = Math.PI / 2;
      [-3.1, -2.6, 2.6, 3.1].forEach((px, i) => { const dsc = cil(g, i % 3 === 0 ? 1.1 : 0.85, i % 3 === 0 ? 1.1 : 0.85, 0.38, matAcento, px, h + 1.5, 0, 24); dsc.rotation.z = Math.PI / 2; });
      bx(g, 1.0, 1.2, 1.0, matMetal, 0, h + 0.95, 0);
    } else if (ed.tipo === 'clinica') {
      bx(g, 3.2, 0.9, 0.18, matAcento, 0, h - 1.7, d / 2 + 0.12, false); bx(g, 0.9, 3.2, 0.18, matAcento, 0, h - 1.7, d / 2 + 0.12, false);
      [-1, 1].forEach(s => { bx(g, 3.4, 0.7, 1.0, matL(0x6b4a2f), s * (w * 0.5 - 2.2), 0.55, d / 2 + 1.6); const arb = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 10), matL(0x3f9d57, { roughness: 0.9 })); arb.position.set(s * (w * 0.5 - 2.2), 1.5, d / 2 + 1.6); arb.castShadow = true; g.add(arb); });
      bx(g, w + 0.2, 0.3, 0.5, matAcento, 0, h + 0.7, d / 2, false);
    } else if (ed.tipo === 'contaduria') {
      for (let i = -3; i <= 3; i++) cil(g, 0.38, 0.42, h - 0.6, matL(0xe9e4d8, { roughness: 0.55 }), i * (w / 7.5), (h - 0.6) / 2 + 0.5, d / 2 + 1.0, 18);
      bx(g, w + 1.2, 0.5, 2.6, matL(0xd8d2c2), 0, h + 0.25, d / 2 + 0.4);
      const shP = new THREE.Shape(); shP.moveTo(-w * 0.36, 0); shP.lineTo(w * 0.36, 0); shP.lineTo(0, 2.3); shP.closePath();
      const front = new THREE.Mesh(new THREE.ExtrudeGeometry(shP, { depth: 0.8, bevelEnabled: false }), matL(0xd8d2c2)); front.position.set(0, h + 0.55, d / 2 + 0.0); front.castShadow = true; g.add(front);
      bx(g, w * 0.5, 0.2, 2.6, matAcento, 0, h + 0.62, d / 2 + 0.42, false);
    } else if (ed.tipo === 'laboratorio') {
      const cup = new THREE.Mesh(new THREE.SphereGeometry(4.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xa5d8ff, transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.7 }));
      cup.position.set(w * 0.2, h + 0.55, -d * 0.1); g.add(cup);
      cil(g, 0.7, 0.7, 7.6, matMetal, -w * 0.32, h + 4, -d * 0.2, 14);
      const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.7 });
      const mt = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 12), mat); mt.position.set(-w * 0.32, h + 8.4, -d * 0.2); g.add(mt);
      cil(g, 0.35, 0.35, 1.4, mat, -w * 0.32, h + 9.6, -d * 0.2, 12);
    } else if (ed.tipo === 'estudio_musica') {
      [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { bx(g, 1.3, 1.6, 1.0, matL(0x0d0d12), s * (w / 2 + 1.2), 0.95 + k * 1.65, d / 2 - 1.5); const cono = new THREE.Mesh(new THREE.CircleGeometry(0.5, 20), matL(0x1b1b23)); cono.position.set(s * (w / 2 + 1.2), 0.95 + k * 1.65, d / 2 - 0.99); g.add(cono); } });
      const neon = new THREE.MeshBasicMaterial({ color: col, toneMapped: false });
      const nota = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 8, 24), neon); nota.position.set(-w * 0.32, h - 1.0, d / 2 + 0.3); g.add(nota);
      bx(g, 0.2, 2.6, 0.2, neon, -w * 0.32 + 1.1, h - 0.2, d / 2 + 0.3, false);
      bx(g, w, 0.18, 0.2, neon, 0, h - 2.6, d / 2 + 0.25, false);
    } else if (ed.tipo === 'hogar') {
      const shT = new THREE.Shape(); shT.moveTo(-d * 0.56, 0); shT.lineTo(d * 0.56, 0); shT.lineTo(0, 3.0); shT.closePath();
      const tejado = new THREE.Mesh(new THREE.ExtrudeGeometry(shT, { depth: w + 1.4, bevelEnabled: false }), matL(0x8b3a2e, { roughness: 0.85 }));
      tejado.rotation.y = Math.PI / 2; tejado.position.set(-(w + 1.4) / 2, h + 0.55, 0); tejado.castShadow = true; g.add(tejado);
      bx(g, 1.0, 2.6, 1.0, matL(0x9a8f84), w * 0.28, h + 2.2, -d * 0.1);
      bx(g, w + 1, 0.9, 0.12, matL(0xffffff), 0, 0.7, d / 2 + 6.2);
    } else if (ed.tipo === 'cafe') {
      for (let i = 0; i < 12; i++) bx(g, w / 12, 0.14, 2.2, i % 2 ? matL(0xffffff) : matAcento, -w / 2 + (i + 0.5) * (w / 12), 3.6 - i * 0.0, d / 2 + 1.2, false);
      [-1, 1].forEach(s => { cil(g, 0.5, 0.5, 0.08, matL(0xf4f4f4), s * 3.6, 0.78, d / 2 + 3.6, 16); cil(g, 0.06, 0.06, 0.76, matMetal, s * 3.6, 0.4, d / 2 + 3.6, 8); [-1, 1].forEach(t => cil(g, 0.2, 0.2, 0.06, matAcento, s * 3.6 + t * 0.95, 0.5, d / 2 + 3.6, 12)); });
    }
    // Acera frontal de entrada
    bx(g, 5.0, 0.08, 6.5, matL(0xcbd5e1), 0, 0.04, d / 2 + 3.7, false);
    clic.forEach(m => clickableBuildingMeshes.push(m));
    return g;
  }

  /* ---------- Objetos para los interiores (se crean con el mismo sistema que los demás muebles y se guardan igual) ---------- */
  const MUNDO_OBJETOS = {
    caminadora: () => { const g = new THREE.Group(); bx(g, 0.8, 0.14, 1.7, matL(0x1c2330), 0, 0.18, 0); bx(g, 0.62, 0.04, 1.5, matL(0x2a2f3a), 0, 0.27, 0); [-1, 1].forEach(s => bx(g, 0.06, 1.05, 0.06, matMetalG, s * 0.36, 0.8, -0.72)); bx(g, 0.78, 0.26, 0.1, matL(0x111827), 0, 1.3, -0.72); bx(g, 0.56, 0.16, 0.02, matL(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 0.8 }), 0, 1.3, -0.66); return { g, label: 'Caminadora', sW: 0.9, sD: 1.8 }; },
    bici_spin: () => { const g = new THREE.Group(); bx(g, 0.5, 0.08, 1.0, matMetalG, 0, 0.06, 0); const vol = cil(g, 0.32, 0.32, 0.1, matL(0xf59e0b), 0, 0.55, 0.28, 20); vol.rotation.z = Math.PI / 2; bx(g, 0.06, 0.8, 0.06, matMetalG, 0, 0.5, 0.0); bx(g, 0.28, 0.07, 0.4, matL(0x111827), 0, 1.0, -0.28); bx(g, 0.5, 0.05, 0.05, matMetalG, 0, 1.15, 0.38); return { g, label: 'Bicicleta de spinning', sW: 0.6, sD: 1.1 }; },
    banca_pesas: () => { const g = new THREE.Group(); bx(g, 0.42, 0.12, 1.3, matL(0x111827), 0, 0.46, 0); [-0.18, 0.18].forEach(x => bx(g, 0.06, 0.45, 0.06, matMetalG, x, 0.22, -0.5)); [-0.18, 0.18].forEach(x => bx(g, 0.06, 0.45, 0.06, matMetalG, x, 0.22, 0.5)); [-1, 1].forEach(s => bx(g, 0.06, 0.9, 0.06, matMetalG, s * 0.45, 0.8, -0.55)); const bar = cil(g, 0.025, 0.025, 1.8, matL(0xcfd5df, { metalness: 0.9 }), 0, 1.22, -0.55, 8); bar.rotation.z = Math.PI / 2; [-0.75, 0.75].forEach(x => { const d = cil(g, 0.2, 0.2, 0.06, matL(0x111827), x, 1.22, -0.55, 18); d.rotation.z = Math.PI / 2; }); return { g, label: 'Banca de pesas', sW: 1.9, sD: 1.4 }; },
    rack_mancuernas: () => { const g = new THREE.Group(); bx(g, 1.5, 0.7, 0.45, matMetalG, 0, 0.35, 0); bx(g, 1.5, 0.05, 0.5, matMetalG, 0, 0.72, 0); for (let i = 0; i < 6; i++) { const m = cil(g, 0.07, 0.07, 0.34, matL(0x111827), -0.62 + i * 0.25, 0.86, 0, 10); m.rotation.x = Math.PI / 2; } return { g, label: 'Rack de mancuernas', sW: 1.6, sD: 0.6 }; },
    esterilla: () => { const g = new THREE.Group(); bx(g, 0.7, 0.03, 1.8, matL(0x7c3aed, { roughness: 0.9 }), 0, 0.02, 0, false); return { g, label: 'Esterilla de yoga', sW: 0.8, sD: 1.9 }; },
    escritorio_prof: () => { const g = new THREE.Group(); bx(g, 1.7, 0.06, 0.85, matL(0x6b4a2f, { roughness: 0.5 }), 0, 0.74, 0); [-0.78, 0.78].forEach(x => bx(g, 0.07, 0.72, 0.75, matL(0x5a3e28), x, 0.36, 0)); bx(g, 0.5, 0.32, 0.03, matL(0x111827), 0, 1.05, -0.18); bx(g, 0.46, 0.27, 0.02, matL(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 0.6 }), 0, 1.05, -0.165); bx(g, 0.3, 0.02, 0.4, matL(0xf1f5f9), 0.5, 0.78, 0.1, false); bx(g, 0.5, 0.45, 0.5, matL(0x1f2937), 0, 0.28, 0.85); return { g, label: 'Escritorio de consulta', sW: 1.8, sD: 1.6 }; },
    archivador: () => { const g = new THREE.Group(); bx(g, 0.6, 1.4, 0.55, matL(0x64748b, { metalness: 0.5 }), 0, 0.7, 0); for (let i = 0; i < 4; i++) bx(g, 0.5, 0.02, 0.02, matL(0xe5e7eb), 0, 0.3 + i * 0.32, 0.28, false); return { g, label: 'Archivador', sW: 0.65, sD: 0.6 }; },
    caja_fuerte: () => { const g = new THREE.Group(); bx(g, 0.8, 0.9, 0.7, matL(0x374151, { metalness: 0.7 }), 0, 0.45, 0); cil(g, 0.14, 0.14, 0.06, matL(0xfacc15, { metalness: 0.9 }), 0, 0.5, 0.37, 18).rotation.x = Math.PI / 2; return { g, label: 'Caja fuerte', sW: 0.85, sD: 0.75 }; },
    planta: () => { const g = new THREE.Group(); cil(g, 0.26, 0.2, 0.4, matL(0x9a5b3c), 0, 0.2, 0, 14); const f = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), matL(0x2f8f4e, { roughness: 0.9 })); f.position.y = 0.85; f.castShadow = true; g.add(f); return { g, label: 'Planta', sW: 0.6, sD: 0.6 }; },
    balanza: () => { const g = new THREE.Group(); bx(g, 0.5, 0.06, 0.5, matL(0xe5e7eb), 0, 0.03, 0); bx(g, 0.3, 0.01, 0.12, matL(0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 0.9 }), 0, 0.065, 0.12, false); return { g, label: 'Balanza', sW: 0.55, sD: 0.55 }; },
    camilla: () => { const g = new THREE.Group(); bx(g, 0.8, 0.12, 1.9, matL(0xf1f5f9), 0, 0.72, 0); [-0.3, 0.3].forEach(x => [-0.8, 0.8].forEach(z => bx(g, 0.06, 0.7, 0.06, matMetalG, x, 0.35, z))); return { g, label: 'Camilla de consulta', sW: 0.9, sD: 2.0 }; },
    mesa_lab: () => { const g = new THREE.Group(); bx(g, 2.0, 0.06, 0.8, matL(0xe5e7eb, { roughness: 0.4 }), 0, 0.9, 0); bx(g, 2.0, 0.85, 0.7, matL(0x475569), 0, 0.42, 0); [[-0.6, 0x38bdf8], [-0.2, 0x3ddc97], [0.2, 0xfacc15], [0.6, 0xec4899]].forEach(([x, c]) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 12), new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.7, emissive: c, emissiveIntensity: 0.3 })); m.position.set(x, 1.07, 0); g.add(m); }); return { g, label: 'Mesa de laboratorio', sW: 2.1, sD: 0.9 }; },
    pizarra_blanca: () => { const g = new THREE.Group(); bx(g, 2.0, 1.1, 0.05, matL(0xf8fafc), 0, 1.55, 0); bx(g, 2.1, 1.2, 0.04, matMetalG, 0, 1.55, -0.02, false); return { g, label: 'Pizarra', sW: 2.1, sD: 0.3 }; },
    consola_mezcla: () => { const g = new THREE.Group(); bx(g, 1.8, 0.7, 0.9, matL(0x111827), 0, 0.35, 0); const t = bx(g, 1.7, 0.08, 0.7, matL(0x1f2937), 0, 0.74, 0); for (let i = 0; i < 12; i++) bx(g, 0.04, 0.05, 0.3, matL(i % 3 ? 0xf1f5f9 : 0xec4899, { emissive: i % 3 ? 0x000000 : 0xec4899, emissiveIntensity: 0.5 }), -0.7 + i * 0.127, 0.8, 0.05, false); [-1, 1].forEach(s => { bx(g, 0.4, 0.6, 0.36, matL(0x0d0d12), s * 1.25, 1.05, -0.2); cil(g, 0.13, 0.13, 0.04, matL(0x222a36), s * 1.25, 1.05, -0.01, 16).rotation.x = Math.PI / 2; }); return { g, label: 'Consola de mezcla', sW: 2.8, sD: 1.0 }; },
    piano: () => { const g = new THREE.Group(); bx(g, 1.5, 0.2, 0.45, matL(0x111111), 0, 0.82, 0); bx(g, 1.4, 0.04, 0.2, matL(0xf8fafc), 0, 0.93, 0.08, false); for (let i = 0; i < 8; i++) bx(g, 0.05, 0.05, 0.12, matL(0x111111), -0.55 + i * 0.16, 0.96, 0.04, false); [-0.65, 0.65].forEach(x => bx(g, 0.06, 0.8, 0.4, matL(0x111111), x, 0.4, 0)); return { g, label: 'Teclado / piano', sW: 1.6, sD: 0.6 }; },
    cama: () => { const g = new THREE.Group(); bx(g, 1.6, 0.35, 2.1, matL(0x5b4636), 0, 0.2, 0); bx(g, 1.5, 0.22, 2.0, matL(0xe5e7eb), 0, 0.46, 0.02); bx(g, 1.5, 0.12, 0.9, matL(0x6366f1), 0, 0.6, 0.45); [-0.4, 0.4].forEach(x => bx(g, 0.55, 0.14, 0.38, matL(0xffffff), x, 0.62, -0.78)); bx(g, 1.6, 0.9, 0.08, matL(0x5b4636), 0, 0.7, -1.05); return { g, label: 'Cama', sW: 1.7, sD: 2.2 }; },
    mesa_comedor: () => { const g = new THREE.Group(); bx(g, 1.6, 0.06, 0.9, matL(0x8b6b4a), 0, 0.76, 0); [[-0.7, -0.38], [0.7, -0.38], [-0.7, 0.38], [0.7, 0.38]].forEach(([x, z]) => bx(g, 0.07, 0.74, 0.07, matL(0x6b4f35), x, 0.37, z)); [-0.4, 0.4].forEach(x => [-1, 1].forEach(s => bx(g, 0.4, 0.45, 0.4, matL(0x374151), x, 0.25, s * 0.75))); return { g, label: 'Mesa de comedor', sW: 1.8, sD: 1.9 }; },
    barra_cafe: () => { const g = new THREE.Group(); bx(g, 2.6, 1.05, 0.7, matL(0x7c4a2d), 0, 0.52, 0); bx(g, 2.7, 0.06, 0.8, matL(0xe9e4d8), 0, 1.08, 0); const m = bx(g, 0.5, 0.45, 0.4, matL(0x1f2937, { metalness: 0.6 }), 0.6, 1.33, 0); [-0.8, -0.2].forEach(x => cil(g, 0.1, 0.08, 0.14, matL(0xffffff), x, 1.18, 0.1, 12)); return { g, label: 'Barra de café', sW: 2.8, sD: 0.9 }; }
  };
  /* Plantillas de interior por tipo de lugar: [objeto, x, z] */
  const MUNDO_PLANTILLAS = {
    gimnasio: [['caminadora', -6.4, -5.4], ['caminadora', -4.0, -5.4], ['caminadora', -1.6, -5.4], ['bici_spin', 1.8, -5.4], ['bici_spin', 3.8, -5.4], ['banca_pesas', -6.0, 0.8], ['banca_pesas', -6.0, 3.6], ['rack_mancuernas', 6.2, -1.2], ['esterilla', 0.8, 2.4], ['esterilla', 2.8, 2.4], ['nevera', 6.8, -5.4], ['planta', -7.8, 6.0]],
    clinica: [['escritorio_prof', -4.4, -3.2], ['camilla', 4.8, -3.6], ['balanza', 2.0, -5.4], ['mesa_comedor', 0, 3.2], ['nevera', -6.8, -5.4], ['planta', 7.0, 4.8], ['planta', -7.2, 4.4], ['archivador', 7.0, -5.8]],
    contaduria: [['escritorio_prof', -4.8, -2.4], ['escritorio_prof', 0, -2.4], ['escritorio_prof', 4.8, -2.4], ['archivador', -6.8, -6.0], ['archivador', -5.6, -6.0], ['caja_fuerte', 6.8, -6.0], ['sofa', 0, 3.6], ['planta', 7.2, 4.4]],
    laboratorio: [['mesa_lab', -4.4, -1.6], ['mesa_lab', 0, -1.6], ['mesa_lab', 4.4, -1.6], ['pizarra_blanca', 0, -6.6], ['escritorio_prof', -5.4, 3.2], ['escritorio_prof', 5.4, 3.2], ['archivador', -7.0, -6.0], ['planta', 7.2, -6.0]],
    estudio_musica: [['consola_mezcla', 0, -3.6], ['piano', -5.2, 1.6], ['sofa', 3.6, 2.8], ['sofa', 6.0, 0.6], ['pc_estacion', 5.8, -4.0], ['barra_luz_pared', -4.0, -6.5], ['barra_luz_pared', 4.0, -6.5], ['nevera', -6.8, -5.4]],
    hogar: [['cama', -5.4, -4.0], ['mesa_comedor', 3.6, 1.6], ['sofa', -3.6, 3.2], ['nevera', 6.8, -5.4], ['pc_estacion', 6.0, -2.4], ['planta', -7.4, 5.6], ['basura', 5.2, -5.4]],
    cafe: [['barra_cafe', 0, -5.0], ['mesa_comedor', -4.4, 0.8], ['mesa_comedor', 0, 2.4], ['mesa_comedor', 4.4, 0.8], ['sofa', -6.0, 4.6], ['nevera', 6.8, -5.4], ['planta', 7.2, 5.2]]
  };

  /* ---------- Parte C2: urbanismo (calles, aceras, arcos, rótulos, parque con fuente y pista) ---------- */
  const mundoGrupo = new THREE.Group(); exteriorWorldGroup.add(mundoGrupo);
  const MUNDO_ANIM = { fuente: null, gotas: null, chorros: [] };
  const MUNDO_OBSTACULOS = [{ x: 24, z: 12, r: 9.6 }, { x: 0, z: 72, r: 3.8 }];   // estanque y fuente (círculos por los que no se camina)
  function cLin(h) { return new THREE.Color(h).convertSRGBToLinear(); }
  function rectZona(x0, x1, z0, z1) { MUNDO_ZONAS.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1) }); }
  function texCartel(txt, hex, ancho, alto, fondo) {
    const c = document.createElement('canvas'); c.width = ancho; c.height = alto; const g = c.getContext('2d');
    g.fillStyle = fondo || '#0d1b2a'; g.fillRect(0, 0, ancho, alto);
    g.strokeStyle = hex; g.lineWidth = 6; g.strokeRect(5, 5, ancho - 10, alto - 10);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + Math.round(alto * 0.46) + 'px Inter, Arial, sans-serif';
    let t = txt; while (g.measureText(t).width > ancho - 30 && t.length > 4) t = t.slice(0, -2);
    g.fillText(t, ancho / 2, alto / 2 + 3);
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4; return tx;
  }
  function construirUrbanismoMundo() {
    while (mundoGrupo.children.length) { const c = mundoGrupo.children[0]; mundoGrupo.remove(c); }
    MUNDO_ZONAS.length = 0;
    MUNDO_ANIM.chorros.length = 0; MUNDO_ANIM.fuente = null; MUNDO_ANIM.gotas = null;
    const asf = matL(0x181c24, { roughness: 0.82, metalness: 0.08 }), ace = matL(0xcbd5e1, { roughness: 0.68 }), bord = matL(0x94a3b8, { roughness: 0.6 });
    const lineaAm = new THREE.MeshBasicMaterial({ color: 0xfacc15 }), lineaBl = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const pm = matL(0x1e2430, { metalness: 0.85, roughness: 0.25 });

    function acera(x0, x1, z0, z1) { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), 0.14, Math.abs(z1 - z0)), ace); m.position.set((x0 + x1) / 2, 0.07, (z0 + z1) / 2); m.receiveShadow = true; mundoGrupo.add(m); }
    function farola(x, z, haciaX, haciaZ) {
      const l = new THREE.Group(); l.position.set(x, 0, z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 5.4, 8), pm); pole.position.y = 2.7; pole.castShadow = true; l.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1.2), pm); arm.position.set(haciaX * 0.6, 5.35, haciaZ * 0.6);
      if (haciaX) { arm.rotation.y = Math.PI / 2; arm.position.z = 0; }
      l.add(arm);
      const bulb = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.46), bulb); head.position.set(haciaX * 1.15, 5.28, haciaZ * 1.15); if (haciaX) head.rotation.y = Math.PI / 2; l.add(head);
      mundoGrupo.add(l); streetLampBulbs.push(bulb);
    }
    // Calle N-S: asfalto continuo hasta cruzar la avenida y la calle norte; aceras con huecos en las esquinas
    function calleNS(cx, zNorte, zSur) {
      const A = 10, len = zSur - zNorte;
      const r = new THREE.Mesh(new THREE.BoxGeometry(A, 0.06, len), asf); r.position.set(cx, 0.02, (zNorte + zSur) / 2); r.receiveShadow = true; mundoGrupo.add(r);
      const parche = new THREE.Mesh(new THREE.BoxGeometry(A, 0.145, 3.4), asf); parche.position.set(cx, 0.0725, 23.4); parche.receiveShadow = true; mundoGrupo.add(parche);   // cruza la acera de la avenida
      [-1, 1].forEach(s => acera(cx + s * (A / 2 + 3.0), cx + s * (A / 2), zNorte + 12, 18));
      for (let z = zNorte + 6; z < 15; z += 8) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 4.2), lineaAm); d.rotation.x = -Math.PI / 2; d.position.set(cx, 0.056, z); mundoGrupo.add(d); }
      for (let x = cx - 4.2; x <= cx + 4.3; x += 1.2) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 3.2), lineaBl); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.056, 16.5); mundoGrupo.add(s); }
      for (let z = zNorte + 18; z < 12; z += 20) { farola(cx - (A / 2 + 1.5), z, 1, 0); farola(cx + (A / 2 + 1.5), z + 10, -1, 0); }
      rectZona(cx - A / 2 - 3.6, cx + A / 2 + 3.6, zNorte, 25);
    }
    function calleEO(zc, xO, xE, huecos) {
      const A = 10, len = xE - xO;
      const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, A), asf); r.position.set((xO + xE) / 2, 0.02, zc); r.receiveShadow = true; mundoGrupo.add(r);
      [-1, 1].forEach(s => {
        let a = xO; const sorted = huecos.slice().sort((p, q) => p - q);
        sorted.concat([xE + 9]).forEach(h => { const b = Math.min(xE, h - 9); if (b - a > 1) acera(a, b, zc + s * (A / 2 + 3.0), zc + s * (A / 2)); a = Math.max(a, h + 9); });
      });
      for (let x = xO + 6; x < xE - 4; x += 8) { const d = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.22), lineaAm); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.056, zc); mundoGrupo.add(d); }
      rectZona(xO, xE, zc - A / 2 - 3.6, zc + A / 2 + 3.6);
    }
    const XE = 66, XW = -66, ZN = -78;
    calleNS(XE, ZN - 5, 25); calleNS(XW, ZN - 5, 25);
    calleEO(ZN, -135, 135, [XE, XW]);
    // Pasos de cebra sobre la avenida junto a cada calle lateral
    [XE, XW].forEach(cx => { for (let z = 25.8; z <= 36.2; z += 1.2) { const s = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.55), lineaBl); s.rotation.x = -Math.PI / 2; s.position.set(cx - 6.5, 0.046, z); mundoGrupo.add(s); } });
    // Rótulos de calle y arcos de distrito
    function cartelCalle(x, z, txt, ry) {
      const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = ry || 0;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 8), pm); p.position.y = 1.7; grp.add(p);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.58), new THREE.MeshBasicMaterial({ map: texCartel(txt, '#38bdf8', 512, 114, '#0b3d2e'), toneMapped: false, side: THREE.DoubleSide })); pl.position.y = 3.3; grp.add(pl);
      mundoGrupo.add(grp);
    }
    cartelCalle(XE - 7.2, 20.5, 'Calle Bienestar', 0); cartelCalle(XW + 7.2, 20.5, 'Calle Vida y Estudio', 0);
    cartelCalle(XE + 8.2, ZN + 7.2, 'Calle Norte', Math.PI / 2); cartelCalle(-30, 21.2, 'Av. Principal', 0); cartelCalle(34, 40.4, 'Av. Principal', 0);
    function arco(cx, z, txt, hex) {
      const gA = new THREE.Group(); gA.position.set(cx, 0, z);
      [-1, 1].forEach(s => { const pst = new THREE.Mesh(new THREE.BoxGeometry(0.7, 8, 0.7), matL(0x1c2330, { metalness: 0.7, roughness: 0.35 })); pst.position.set(s * 8.6, 4, 0); pst.castShadow = true; gA.add(pst); });
      const vig = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.9, 0.8), matL(0x1c2330, { metalness: 0.7, roughness: 0.35 })); vig.position.y = 8.2; vig.castShadow = true; gA.add(vig);
      const cart = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), new THREE.MeshBasicMaterial({ map: texCartel(txt, hex, 1024, 160, '#0b0f17'), toneMapped: false, side: THREE.DoubleSide })); cart.position.y = 8.2; gA.add(cart);
      mundoGrupo.add(gA);
    }
    arco(XE, 12, 'DISTRITO BIENESTAR', '#3ddc97'); arco(XW, 12, 'DISTRITO VIDA Y ESTUDIO', '#a78bfa');

    /* ----- Parque Central (al sur de la avenida) ----- */
    const PX = 0, PZ = 72, RX = 46, RZ = 23;
    const cesped = new THREE.Mesh(new THREE.PlaneGeometry(112, 60), new THREE.MeshStandardMaterial({ color: cLin(0x5aa84f), roughness: 0.96, metalness: 0 })); cesped.rotation.x = -Math.PI / 2; cesped.position.set(PX, 0.008, PZ); cesped.receiveShadow = true; mundoGrupo.add(cesped);
    function anillo(rx, rz, ancho, hex, y) {
      const sh = new THREE.Shape(); sh.absellipse(0, 0, rx + ancho / 2, rz + ancho / 2, 0, Math.PI * 2, false, 0);
      const hole = new THREE.Path(); hole.absellipse(0, 0, rx - ancho / 2, rz - ancho / 2, 0, Math.PI * 2, true, 0); sh.holes.push(hole);
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 64), hex.isMaterial ? hex : new THREE.MeshStandardMaterial({ color: cLin(hex), roughness: 0.88 }));
      m.rotation.x = -Math.PI / 2; m.position.set(PX, y, PZ); m.receiveShadow = true; mundoGrupo.add(m);
    }
    anillo(RX, RZ, 3.4, 0xa8452e, 0.03);                 // pista de trote
    anillo(RX - 1.1, RZ - 1.1, 0.12, 0xffffff, 0.034);   // líneas de carril
    anillo(RX + 1.1, RZ + 1.1, 0.12, 0xffffff, 0.034);
    const sendero = matL(0xd6cbb8, { roughness: 0.85 });
    [[PX, PZ, 2 * (RX - 2.6), 3.2, 0], [PX, PZ, 3.2, 2 * (RZ - 2.6), 0]].forEach(([x, z, w, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), sendero); m.position.set(x, 0.04, z); m.receiveShadow = true; mundoGrupo.add(m); });
    const acceso = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.07, 14), sendero); acceso.position.set(PX, 0.04, 49); mundoGrupo.add(acceso);
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.09, 40), matL(0xdcd3c2, { roughness: 0.8 })); plaza.position.set(PX, 0.045, PZ); plaza.receiveShadow = true; mundoGrupo.add(plaza);
    // Fuente con chorros animados
    const piedra = matL(0x9aa3b2, { roughness: 0.7 });
    const cuenca = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.7, 0.75, 32), piedra); cuenca.position.set(PX, 0.4, PZ); cuenca.castShadow = true; mundoGrupo.add(cuenca);
    const agua = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.15, 0.05, 32), new THREE.MeshStandardMaterial({ color: cLin(0x4aa8e8), emissive: cLin(0x1d5f9a), emissiveIntensity: 0.35, transparent: true, opacity: 0.82, roughness: 0.05, metalness: 0.3 })); agua.position.set(PX, 0.80, PZ); mundoGrupo.add(agua); MUNDO_ANIM.fuente = agua;
    const col1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 1.9, 14), piedra); col1.position.set(PX, 1.65, PZ); col1.castShadow = true; mundoGrupo.add(col1);
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 0.9, 0.22, 24), piedra); copa.position.set(PX, 2.0, PZ); copa.castShadow = true; mundoGrupo.add(copa);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const ch = new THREE.Mesh(new THREE.ConeGeometry(0.1, 1.4, 8), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.55 })); ch.position.set(PX + Math.cos(a) * 1.0, 2.9, PZ + Math.sin(a) * 1.0); ch.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); mundoGrupo.add(ch); MUNDO_ANIM.chorros.push(ch); }
    const NG = 90, gpos = new Float32Array(NG * 3), gfase = new Float32Array(NG);
    for (let i = 0; i < NG; i++) gfase[i] = Math.random();
    const geoG = new THREE.BufferGeometry(); geoG.setAttribute('position', new THREE.BufferAttribute(gpos, 3));
    const gotas = new THREE.Points(geoG, new THREE.PointsMaterial({ color: 0xd8f1ff, size: 0.11, transparent: true, opacity: 0.85, depthWrite: false })); gotas.frustumCulled = false; gotas.userData.fase = gfase; mundoGrupo.add(gotas); MUNDO_ANIM.gotas = gotas;
    // Bancas alrededor de la plaza
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + Math.PI / 8, bnc = new THREE.Group(); bnc.position.set(PX + Math.cos(a) * 10.4, 0, PZ + Math.sin(a) * 10.4); bnc.rotation.y = -a - Math.PI / 2;
      bx(bnc, 1.8, 0.1, 0.5, matL(0x7c4a2d), 0, 0.5, 0); bx(bnc, 1.8, 0.5, 0.08, matL(0x7c4a2d), 0, 0.82, -0.24); [-0.8, 0.8].forEach(x => bx(bnc, 0.08, 0.5, 0.45, pm, x, 0.25, 0)); mundoGrupo.add(bnc);
    }
    // Estaciones de ejercicio al aire libre dentro de la pista
    [[-24, 60], [-30, 84], [24, 84], [30, 60]].forEach(([x, z], i) => {
      const e = new THREE.Group(); e.position.set(x, 0, z); e.rotation.y = i * 0.8;
      [-1.1, 1.1].forEach(s => bx(e, 0.1, 2.5, 0.1, matL(0xf59e0b, { metalness: 0.5 }), s, 1.25, 0)); const br = cil(e, 0.05, 0.05, 2.3, pm, 0, 2.45, 0, 8); br.rotation.z = Math.PI / 2;
      if (i % 2) { [-0.5, 0.5].forEach(s => { const pb = cil(e, 0.04, 0.04, 1.8, pm, s, 1.0, 0, 8); pb.rotation.x = Math.PI / 2; [-0.85, 0.85].forEach(zz => bx(e, 0.07, 1.0, 0.07, pm, s, 0.5, zz)); }); }
      mundoGrupo.add(e);
    });
    // Árboles (ya con el detalle del exterior) y farolas del parque
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2, rx = RX + 6.5, rz = RZ + 6.5;
      if (Math.abs(Math.sin(a)) > 0.98 && Math.cos(a) * 0 > 1) continue;
      const tx = PX + Math.cos(a) * rx, tz = PZ + Math.sin(a) * rz;
      if (tz < 46) continue;
      const arb = construirArbolPro(9 + (i % 4) * 1.4, i % 3 === 0, 40 + i); arb.position.set(tx, 0, tz); arb.rotation.y = i; mundoGrupo.add(arb);
    }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.4; farola(PX + Math.cos(a) * 14.5, PZ + Math.sin(a) * 14.5, -Math.cos(a), -Math.sin(a)); }
    const cartP = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.3), new THREE.MeshBasicMaterial({ map: texCartel('PARQUE CENTRAL', '#3ddc97', 640, 130, '#0b3d2e'), toneMapped: false, side: THREE.DoubleSide })); cartP.position.set(PX, 4.2, 44.6); mundoGrupo.add(cartP);
    [-3.4, 3.4].forEach(s => { const pst = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.2, 8), pm); pst.position.set(PX + s, 2.1, 44.6); mundoGrupo.add(pst); });
    rectZona(-56, 56, 44, 100);
    // Quita árboles sueltos del exterior que quedaron encima de calles o del parque
    for (let i = arbolesAnimados.length - 1; i >= 0; i--) {
      const tr = arbolesAnimados[i], px = tr.position.x, pz = tr.position.z;
      if (MUNDO_ZONAS.some(z => px > z.x0 - 1.5 && px < z.x1 + 1.5 && pz > z.z0 - 1.5 && pz < z.z1 + 1.5)) { if (tr.parent) tr.parent.remove(tr); arbolesAnimados.splice(i, 1); }
    }
    if (exteriorProHooks) exteriorProHooks.reconstruirHierba();
  }
  function mundoAnimarUrbano(t, dt) {
    if (!MUNDO_ANIM.gotas || reduceMotion) return;
    const pos = MUNDO_ANIM.gotas.geometry.attributes.position, fase = MUNDO_ANIM.gotas.userData.fase;
    for (let i = 0; i < fase.length; i++) {
      const u = (t * 0.55 + fase[i]) % 1, a = fase[i] * 40.0, r = 0.35 + u * 2.4, y = 2.1 + Math.sin(u * Math.PI) * 1.9;
      pos.setXYZ(i, 0 + Math.cos(a) * r, y - u * u * 0.3, 72 + Math.sin(a) * r);
    }
    pos.needsUpdate = true;
    MUNDO_ANIM.chorros.forEach((c, i) => { c.scale.y = 0.85 + Math.sin(t * 3 + i) * 0.12; });
    if (MUNDO_ANIM.fuente) MUNDO_ANIM.fuente.material.emissiveIntensity = 0.3 + Math.sin(t * 1.4) * 0.06;
  }

  /* ---------- Parte C3: anfitriones, avatar que camina, presencia (otras personas), directorio y HUD ---------- */
  const MUNDO_OBJ_MENU = [['caminadora', '🏃 Caminadora'], ['bici_spin', '🚴 Bicicleta de spinning'], ['banca_pesas', '🏋️ Banca de pesas'], ['rack_mancuernas', '🏋️ Rack de mancuernas'], ['esterilla', '🧘 Esterilla de yoga'], ['escritorio_prof', '🗂️ Escritorio de consulta'], ['archivador', '🗄️ Archivador'], ['caja_fuerte', '🔐 Caja fuerte'], ['planta', '🪴 Planta'], ['balanza', '⚖️ Balanza'], ['camilla', '🛏️ Camilla'], ['mesa_lab', '🧪 Mesa de laboratorio'], ['pizarra_blanca', '📋 Pizarra'], ['consola_mezcla', '🎛️ Consola de mezcla'], ['piano', '🎹 Teclado / piano'], ['cama', '🛌 Cama'], ['mesa_comedor', '🍽️ Mesa de comedor'], ['barra_cafe', '☕ Barra de café']];
  function mundoBotonesObjetos() { return MUNDO_OBJ_MENU.map(([t, l]) => '<button class="ctx-item" data-add-prop="' + t + '"><span>' + l + '</span><span>＋</span></button>').join(''); }

  const MUNDO_HOSTS = [];
  const hostsGrupo = new THREE.Group(); exteriorWorldGroup.add(hostsGrupo);
  function construirPersonaMundo(o) {
    const g = new THREE.Group();
    const mc = new THREE.MeshStandardMaterial({ color: o.ropa, roughness: 0.75 }), mp = new THREE.MeshStandardMaterial({ color: o.pantalon || 0x232a3a, roughness: 0.85 }), mk = new THREE.MeshStandardMaterial({ color: o.piel || 0xd9a577, roughness: 0.7 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.64, 0.25), mc); torso.position.y = 1.13; torso.castShadow = true;
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), mk); cab.position.y = 1.6; cab.castShadow = true;
    const pelo = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: o.pelo || 0x2b2b2b, roughness: 0.9 })); pelo.position.y = 1.62;
    const pI = new THREE.Group(), pD = new THREE.Group(), bI = new THREE.Group(), bD = new THREE.Group();
    [pI, pD].forEach((pg, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.8, 0.18), mp); m.position.y = -0.4; m.castShadow = true; pg.add(m); pg.position.set(k ? 0.11 : -0.11, 0.8, 0); });
    [bI, bD].forEach((bg, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.58, 0.13), mc); m.position.y = -0.27; m.castShadow = true; bg.add(m); bg.position.set(k ? 0.27 : -0.27, 1.42, 0); });
    g.add(torso, cab, pelo, pI, pD, bI, bD);
    g.userData.rig = { pI, pD, bI, bD, mc };
    return g;
  }
  function animarPersona(g, moviendo, t, vel) {
    const r = g.userData.rig; if (!r) return;
    const ang = moviendo ? Math.sin(t * 9 * (vel || 1)) * 0.7 : 0;
    r.pI.rotation.x += (ang - r.pI.rotation.x) * 0.35; r.pD.rotation.x += (-ang - r.pD.rotation.x) * 0.35;
    r.bI.rotation.x += (-ang * 0.8 - r.bI.rotation.x) * 0.35; r.bD.rotation.x += (ang * 0.8 - r.bD.rotation.x) * 0.35;
    g.position.y = 0.14 + (moviendo ? Math.abs(Math.sin(t * 9 * (vel || 1))) * 0.04 : 0);
  }
  function puertaMundo(ed, fuera) {
    const { d } = dimsEdificioExt(ed), lz = d / 2 + (fuera === undefined ? 4.4 : fuera), r = ed.rotY || 0;
    return { x: (ed.x || 0) + Math.sin(r) * lz, z: (ed.z || 0) + Math.cos(r) * lz, ry: r };
  }
  function mundoReconstruirHosts() {
    while (hostsGrupo.children.length) hostsGrupo.remove(hostsGrupo.children[0]);
    MUNDO_HOSTS.length = 0;
    (ESC.edificiosExterior || []).forEach(ed => {
      if (!esLugar(ed)) return;
      const inf = infoLugar(ed), host = (ed.host && ed.host.nombre) ? ed.host : inf.host;
      const r = ed.rotY || 0, { d, w } = dimsEdificioExt(ed), lz = d / 2 + 3.4, lx = Math.min(4.2, w * 0.28);
      const px = (ed.x || 0) + lx * Math.cos(r) + lz * Math.sin(r), pz = (ed.z || 0) - lx * Math.sin(r) + lz * Math.cos(r);
      const g = construirPersonaMundo({ ropa: inf.host.color, piel: [0xf1c9a5, 0xd9a577, 0xa87449, 0x7a5233][MUNDO_HOSTS.length % 4], pelo: [0x15110d, 0x4a2c17, 0x2b2b2b][MUNDO_HOSTS.length % 3] });
      g.position.set(px, 0.14, pz); g.rotation.y = r; g.scale.setScalar(1.02);
      g.userData.base = r; hostsGrupo.add(g);
      MUNDO_HOSTS.push({ id: ed.id, ed, g, nombre: host.nombre, rol: host.rol || '', x: px, z: pz, mira: r, saludo: 0 });
    });
  }

  /* ---------- Avatar propio ---------- */
  const AV = { g: null, x: 0, z: 16, ry: Math.PI, activo: false, mov: false, vx: 0, vz: 0, emo: null, emoHasta: 0 };
  const JOY = { x: 0, y: 0, id: null };
  const MUNDO_REMOTOS = {};
  const MUNDO_PRES = { room: null, ultimo: '', tUlt: 0 };
  const MUNDO_CERCA = { id: null, texto: '' };
  function colorAvatar() { return (VIDA.datos && VIDA.datos.color) || '#35d6ff'; }
  function mundoCrearAvatar() {
    if (AV.g) return;
    AV.g = construirPersonaMundo({ ropa: new THREE.Color(colorAvatar()).getHex(), piel: 0xe0ac7e, pelo: 0x1a1410, pantalon: 0x1f2937 });
    AV.g.scale.setScalar(1.03); AV.g.visible = false; exteriorWorldGroup.add(AV.g);
  }
  function mundoColorear(g, hex) { if (g && g.userData.rig) g.userData.rig.mc.color.set(hex); }
  function mundoPuntoEnEdificio(x, z, m) {
    const eds = ESC.edificiosExterior || [];
    for (let i = 0; i < eds.length; i++) {
      const ed = eds[i], { w, d } = dimsEdificioExt(ed), r = ed.rotY || 0, dx = x - (ed.x || 0), dz = z - (ed.z || 0);
      const lx = dx * Math.cos(r) - dz * Math.sin(r), lz = dx * Math.sin(r) + dz * Math.cos(r);
      if (Math.abs(lx) < w / 2 + m && Math.abs(lz) < d / 2 + m) return true;
    }
    return false;
  }
  function mundoColisiona(x, z) {
    if (x < -150 || x > 150 || z < -125 || z > 140) return true;
    for (const o of MUNDO_OBSTACULOS) if (Math.hypot(x - o.x, z - o.z) < o.r) return true;
    return mundoPuntoEnEdificio(x, z, 0.7);
  }
  /* La cámara que sigue al avatar no se mete dentro de los edificios: se acerca al avatar hasta quedar fuera */
  function mundoAjustarCamara(cx, cz) {
    const tx = camTarget.x, tz = camTarget.z;
    for (let k = 0; k < 12; k++) { if (!mundoPuntoEnEdificio(cx, cz, 1.4)) break; cx = tx + (cx - tx) * 0.82; cz = tz + (cz - tz) * 0.82; }
    return { x: cx, z: cz };
  }
  function mundoAvatarCaminando() { return AV.activo && modoMundo === 'exterior'; }
  function mundoActivarCaminar(on) {
    if (on && modoMundo !== 'exterior') return;
    AV.activo = !!on; mundoCrearAvatar();
    if (on) { const pe = $('panelExteriorBuilder'); if (pe) pe.style.display = 'none'; }
    if (AV.g) AV.g.visible = AV.activo && modoMundo === 'exterior';
    const b = $('btnCaminar'); if (b) b.classList.toggle('abierto', AV.activo);
    if (AV.activo) {
      if (!AV.puesto) { const sede = (ESC.edificiosExterior || []).find(e => e.id === 'ed_sede'); const p = sede ? puertaMundo(sede, 9.0) : { x: 0, z: 16, ry: 0 }; AV.x = p.x; AV.z = p.z; AV.ry = p.ry + Math.PI; AV.puesto = true; }
      goalDist = Math.min(goalDist, 13); goalPitch = Math.max(goalPitch, 0.34);
      if (!lsGet('cali_ayuda_caminar')) { aviso('🚶 Caminas con WASD / flechas o el joystick. Acércate a una puerta para entrar.'); lsSet('cali_ayuda_caminar', '1'); }
    }
    mundoUIEstado();
  }
  function mundoIrA(id, entrar) {
    const ed = (ESC.edificiosExterior || []).find(x => x.id === id); if (!ed) return;
    if (entrar) { mundoEntrarLugar(ed); return; }
    if (modoMundo !== 'exterior') cambiarModoMundo('exterior');
    const p = puertaMundo(ed, 5.2);
    AV.x = p.x; AV.z = p.z; AV.ry = p.ry + Math.PI; AV.puesto = true; mundoCrearAvatar();
    camGoalTarget.set(p.x, 1.5, p.z); goalDist = 14; goalPitch = 0.30; goalYaw = (ed.rotY || 0) + 0.5;
    ESC.camara.seguirId = null;
    if (window.innerWidth <= 820) { const pv = $('panelVida'); if (pv) pv.classList.add('colapsado'); }
  }
  function mundoEntrarLugar(ed) {
    if (!ed) return;
    if (ed.id === 'ed_sede') { entrarAEdificio('ed_sede'); MUNDO_PRES.lugar = 'ed_sede'; mundoPublicar(true); return; }
    const inf = infoLugar(ed); if (!inf) return;
    idEdificioActivo = ed.id;
    nombreOficinaActiva = inf.nombre.toUpperCase(); CFG.tituloPizarra = nombreOficinaActiva;
    cambiarModoMundo('interior');
    if (!ESC.plantillasEdificios || !ESC.plantillasEdificios[ed.id]) { try { cargarPlantillaEnEdificio(ed.id, { id: 'lg_' + ed.tipo, items: MUNDO_PLANTILLAS[ed.tipo] || [] }); } catch (e) { console.error('plantilla', e); } }
    try { if (typeof actualizarTexturaHeaderPizarra === 'function') actualizarTexturaHeaderPizarra(); } catch (e) {}
    actualizarHUD();
    MUNDO_PRES.lugar = ed.id; mundoPublicar(true);
    if (VIDA.datos) { vidaAbrir('lugar', ed.id); if (window.innerWidth <= 820) $('panelVida').classList.add('colapsado'); }
    else aviso(inf.e + ' ' + inf.nombre + ' · abre 🧬 para elegir tu perfil y ver este lugar');
  }
  function mundoAlEntrarExterior() {
    mundoMigrar();
    const salida = (ESC.edificiosExterior || []).find(e => e.id === idEdificioActivo) || (ESC.edificiosExterior || []).find(e => e.id === 'ed_sede');
    if (salida && (MUNDO_PRES.lugar || AV.activo)) { const p = puertaMundo(salida, 5.6); AV.x = p.x; AV.z = p.z; AV.ry = p.ry + Math.PI; AV.puesto = true; }
    MUNDO_PRES.lugar = null; mundoCrearAvatar();
    if (AV.g) AV.g.visible = AV.activo;
    mundoPublicar(true); mundoUIEstado();
  }
  function mundoAlSalirExterior() { if (AV.g) AV.g.visible = false; mundoUIEstado(); }

  /* ---------- Controles en pantalla: botón caminar, botón de acción, joystick y saludo ---------- */
  (function crearControlesMundo() {
    const st = document.createElement('style');
    st.textContent = `
    #btnCaminar,#btnSaludo{position:absolute;z-index:14;width:46px;height:46px;padding:0;border-radius:50%;display:none;align-items:center;justify-content:center;background:#0d1018f2;border:1.5px solid #38bdf8aa;box-shadow:0 6px 18px #000a;cursor:pointer;font-size:21px}
    #btnCaminar{right:126px;bottom:12px}#btnSaludo{right:182px;bottom:12px}
    #btnCaminar.abierto{background:#38bdf8;border-color:#e0f2fe}
    #btnAccion{position:absolute;left:50%;bottom:84px;transform:translateX(-50%);z-index:20;display:none;padding:10px 18px;border-radius:99px;background:#16a34a;border:2px solid #bbf7d0;color:#fff;font-weight:800;font-size:14px;box-shadow:0 8px 24px #000b}
    #joyMundo{position:absolute;left:18px;bottom:104px;width:116px;height:116px;border-radius:50%;background:#0d1018aa;border:2px solid #ffffff33;z-index:13;display:none;touch-action:none}
    #joyMundo i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:#38bdf8cc;border:2px solid #fff;pointer-events:none}
    #ayudaCam{right:240px !important}
    @media (max-width:820px),(pointer:coarse) and (max-width:1024px){
      #btnCaminar,#btnSaludo{width:54px !important;height:54px !important;bottom:max(12px,env(safe-area-inset-bottom,12px)) !important}
      #btnCaminar{right:calc(max(12px,env(safe-area-inset-right,12px)) + 128px) !important}#btnSaludo{right:calc(max(12px,env(safe-area-inset-right,12px)) + 192px) !important}
      #btnAccion{bottom:calc(max(12px,env(safe-area-inset-bottom,12px)) + 150px);font-size:16px;padding:14px 22px;min-height:52px}
      #joyMundo{left:max(14px,env(safe-area-inset-left,14px));bottom:calc(max(12px,env(safe-area-inset-bottom,12px)) + 98px);width:128px;height:128px}
    }
    @media (pointer:coarse) and (orientation:landscape) and (max-height:520px){#btnAccion{bottom:80px}#joyMundo{bottom:84px;width:108px;height:108px}}
    body.menus-ocultos #btnCaminar,body.menus-ocultos #btnSaludo,body.vista-limpia-total #btnCaminar,body.vista-limpia-total #btnSaludo,body.vista-limpia-total #joyMundo,body.vista-limpia-total #btnAccion{display:none !important}`;
    document.head.appendChild(st);
    const stage = $('stage');
    const mk = (id, html, title) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.innerHTML = html; b.title = title; b.setAttribute('aria-label', title); stage.appendChild(b); return b; };
    mk('btnCaminar', '🚶', 'Caminar por el mundo con tu avatar').addEventListener('click', () => mundoActivarCaminar(!AV.activo));
    mk('btnSaludo', '👋', 'Saludar').addEventListener('click', () => { AV.emo = '👋'; AV.emoHasta = performance.now() + 3200; mundoPublicar(true, { e: '👋', et: Date.now() }); });
    const ba = mk('btnAccion', '', 'Entrar'); ba.addEventListener('click', () => { if (MUNDO_CERCA.id) { const ed = (ESC.edificiosExterior || []).find(x => x.id === MUNDO_CERCA.id); if (ed) mundoEntrarLugar(ed); } });
    const joy = document.createElement('div'); joy.id = 'joyMundo'; joy.innerHTML = '<i></i>'; stage.appendChild(joy);
    const knob = joy.firstChild;
    const mover = ev => { const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = ev.clientX - cx, dy = ev.clientY - cy; const m = r.width / 2; const l = Math.hypot(dx, dy); if (l > m) { dx = dx / l * m; dy = dy / l * m; } JOY.x = dx / m; JOY.y = dy / m; knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; };
    joy.addEventListener('pointerdown', ev => { JOY.id = ev.pointerId; try { joy.setPointerCapture(ev.pointerId); } catch (e) {} mover(ev); ev.preventDefault(); });
    joy.addEventListener('pointermove', ev => { if (JOY.id === ev.pointerId) mover(ev); });
    const fin = ev => { if (JOY.id === ev.pointerId) { JOY.id = null; JOY.x = JOY.y = 0; knob.style.transform = ''; } };
    joy.addEventListener('pointerup', fin); joy.addEventListener('pointercancel', fin);
    window.addEventListener('keydown', ev => {
      if (ev.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ev.target.tagName)) return;
      if ((ev.key === 'e' || ev.key === 'E' || ev.key === 'Enter') && mundoAvatarCaminando() && MUNDO_CERCA.id) { const ed = (ESC.edificiosExterior || []).find(x => x.id === MUNDO_CERCA.id); if (ed) mundoEntrarLugar(ed); }
    });
  })();
  function mundoUIEstado() {
    const ext = modoMundo === 'exterior';
    const bc = $('btnCaminar'), bs = $('btnSaludo'), jy = $('joyMundo'), ba = $('btnAccion');
    if (bc) bc.style.display = ext ? 'flex' : 'none';
    if (bs) bs.style.display = (ext && AV.activo) ? 'flex' : 'none';
    const tactil = (window.matchMedia && matchMedia('(pointer: coarse)').matches);
    if (jy) jy.style.display = (ext && AV.activo && tactil) ? 'block' : 'none';
    if (ba) { const mostrar = ext && AV.activo && MUNDO_CERCA.id; ba.style.display = mostrar ? 'block' : 'none'; if (mostrar) ba.textContent = MUNDO_CERCA.texto; }
  }

  /* ---------- Presencia: otras personas que tienen la oficina abierta ---------- */
  function mundoPublicar(forzar, extra) {
    const room = MUNDO_PRES.room; if (!room) return;
    const patch = Object.assign({ n: (VIDA.datos && VIDA.datos.nombre) || 'Visitante', c: colorAvatar(), x: Math.round(AV.x * 10) / 10, z: Math.round(AV.z * 10) / 10, r: Math.round(AV.ry * 100) / 100, m: AV.mov ? 1 : 0, l: MUNDO_PRES.lugar || null, w: (modoMundo === 'exterior' && AV.activo) ? 1 : 0 }, extra || {});
    const clave = JSON.stringify([patch.n, patch.c, patch.x, patch.z, patch.r, patch.m, patch.l, patch.w, patch.e, patch.et]);
    const ahora = performance.now();
    if (!forzar && (clave === MUNDO_PRES.ultimo || ahora - MUNDO_PRES.tUlt < 220)) return;
    MUNDO_PRES.ultimo = clave; MUNDO_PRES.tUlt = ahora;
    try { room.presence(patch).catch(() => {}); } catch (e) {}
  }
  function mundoLeerPeers() {
    const room = MUNDO_PRES.room; if (!room) return;
    const lista = [];
    try {
      room.peers().forEach(pe => {
        const p = pe.presence || {}; if (!p.n || pe.sameTab) return;
        lista.push({ id: pe.peer, nombre: String(p.n).slice(0, 20), lugar: p.l || null, x: Number(p.x) || 0, z: Number(p.z) || 0, ry: Number(p.r) || 0, c: /^#[0-9a-f]{6}$/i.test(p.c) ? p.c : '#35d6ff', m: p.m ? 1 : 0, w: p.w ? 1 : 0, e: typeof p.e === 'string' ? p.e.slice(0, 4) : null, et: p.et || 0 });
      });
    } catch (e) {}
    MUNDO_PEERS_LISTA = lista;
    const vistos = {};
    lista.forEach(pe => {
      vistos[pe.id] = 1;
      let R = MUNDO_REMOTOS[pe.id];
      if (!R) { const g = construirPersonaMundo({ ropa: new THREE.Color(pe.c).getHex(), piel: 0xd9a577, pelo: 0x2b2b2b }); g.visible = false; exteriorWorldGroup.add(g); R = MUNDO_REMOTOS[pe.id] = { g, x: pe.x, z: pe.z, ry: pe.ry, c: pe.c, et: 0, emoHasta: 0, emo: null }; }
      if (R.c !== pe.c) { mundoColorear(R.g, pe.c); R.c = pe.c; }
      R.tx = pe.x; R.tz = pe.z; R.try = pe.ry; R.m = pe.m; R.nombre = pe.nombre; R.lugar = pe.lugar; R.w = pe.w;
      if (pe.e && pe.et && pe.et !== R.et) { R.et = pe.et; R.emo = pe.e; R.emoHasta = performance.now() + 3200; }
    });
    Object.keys(MUNDO_REMOTOS).forEach(id => { if (!vistos[id]) { const R = MUNDO_REMOTOS[id]; if (R.g.parent) R.g.parent.remove(R.g); delete MUNDO_REMOTOS[id]; } });
    const pv = $('panelVida'); if (pv && pv.style.display === 'block' && VIDAUI.tab === 'mundo') vidaRender();
  }
  async function mundoIniciarRoom() {
    let room = null;
    try { room = (window.claude && window.claude.use) ? await window.claude.use('room') : null; } catch (e) { room = null; }
    if (!room) return;
    MUNDO_PRES.room = room;
    try { room.onPeers(() => mundoLeerPeers()); } catch (e) {}
    mundoLeerPeers(); mundoPublicar(true);
  }

  /* ---------- Actualización por cuadro: avatar, anfitriones, remotos, fuente ---------- */
  function mundoActualizar(t, dt) {
    const ext = modoMundo === 'exterior';
    if (ext) mundoAnimarUrbano(t, dt);
    if (!ext) return;
    // Movimiento del avatar propio
    let ix = 0, iz = 0;
    if (AV.activo && !(estadoColocacion3D && estadoColocacion3D.activo)) {
      if (keysDown['w'] || keysDown['arrowup']) iz -= 1; if (keysDown['s'] || keysDown['arrowdown']) iz += 1;
      if (keysDown['a'] || keysDown['arrowleft']) ix -= 1; if (keysDown['d'] || keysDown['arrowright']) ix += 1;
      ix += JOY.x; iz += JOY.y;
    }
    const mag = Math.hypot(ix, iz);
    AV.mov = mag > 0.12;
    if (AV.activo && AV.mov) {
      const vel = (keysDown['shift'] ? 8.5 : 5.2) * Math.min(1, mag), sy = Math.sin(camYaw), cy = Math.cos(camYaw);
      // dirección en el mundo: adelante (iz<0) = alejándose de la cámara
      const wx = (ix * cy + iz * sy) / mag, wz = (-ix * sy + iz * cy) / mag, paso = vel * dt;
      const nx = AV.x + wx * paso, nz = AV.z + wz * paso;
      if (!mundoColisiona(nx, AV.z)) AV.x = nx;
      if (!mundoColisiona(AV.x, nz)) AV.z = nz;
      const objetivo = Math.atan2(wx, wz); let dr = objetivo - AV.ry; while (dr > Math.PI) dr -= 2 * Math.PI; while (dr < -Math.PI) dr += 2 * Math.PI;
      AV.ry += dr * Math.min(1, dt * 12);
    }
    if (AV.g) {
      AV.g.visible = AV.activo; AV.g.position.x = AV.x; AV.g.position.z = AV.z; AV.g.rotation.y = AV.ry;
      animarPersona(AV.g, AV.activo && AV.mov, t, 1);
      if (AV.activo) { camGoalTarget.set(AV.x, 1.5, AV.z); ESC.camara.seguirId = null; }
    }
    // Anfitriones: miran al avatar y saludan cuando está cerca
    const cercaRef = AV.activo ? { x: AV.x, z: AV.z } : { x: camTarget.x, z: camTarget.z };
    MUNDO_HOSTS.forEach(H => {
      const dx = cercaRef.x - H.x, dz = cercaRef.z - H.z, dist = Math.hypot(dx, dz);
      const mirar = dist < 9 ? Math.atan2(dx, dz) : H.mira; let dr = mirar - H.g.rotation.y; while (dr > Math.PI) dr -= 2 * Math.PI; while (dr < -Math.PI) dr += 2 * Math.PI;
      H.g.rotation.y += dr * Math.min(1, dt * 4); H.dist = dist;
      const r = H.g.userData.rig; if (r) { r.bD.rotation.x = dist < 6 ? -2.4 + Math.sin(t * 7) * 0.45 : Math.sin(t * 1.3 + H.x) * 0.05; r.bD.rotation.z = dist < 6 ? -0.25 : 0; H.g.position.y = 0.14 + Math.sin(t * 1.6 + H.z) * 0.012; }
    });
    // Remotos: interpolan posición
    Object.keys(MUNDO_REMOTOS).forEach(id => {
      const R = MUNDO_REMOTOS[id], vis = ext && !R.lugar && R.w;
      R.g.visible = !!vis; if (!vis) return;
      const k = Math.min(1, dt * 8); R.x += (R.tx - R.x) * k; R.z += (R.tz - R.z) * k;
      let dr = R.try - R.ry; while (dr > Math.PI) dr -= 2 * Math.PI; while (dr < -Math.PI) dr += 2 * Math.PI; R.ry += dr * k;
      R.g.position.x = R.x; R.g.position.z = R.z; R.g.rotation.y = R.ry; animarPersona(R.g, R.m && Math.hypot(R.tx - R.x, R.tz - R.z) > 0.15, t, 1);
    });
    // Puerta más cercana
    let mejor = null, md = 5.6;
    if (AV.activo) (ESC.edificiosExterior || []).forEach(ed => { if (!esLugar(ed)) return; const p = puertaMundo(ed, 2.6), d = Math.hypot(AV.x - p.x, AV.z - p.z); if (d < md) { md = d; mejor = ed; } });
    const nuevoId = mejor ? mejor.id : null;
    if (nuevoId !== MUNDO_CERCA.id) { MUNDO_CERCA.id = nuevoId; MUNDO_CERCA.texto = mejor ? '🚪 Entrar: ' + infoLugar(mejor).nombre : ''; mundoUIEstado(); if (mejor) mundoVibrar(25); }
    if (AV.activo || MUNDO_PRES.room) mundoPublicar(false);
  }

  /* ---------- Rótulos en el HUD del exterior ---------- */
  function mundoEnvolverTexto(g, txt, ancho) {
    const pal = String(txt).split(' '), lin = []; let cur = '';
    pal.forEach(p => { const t = cur ? cur + ' ' + p : p; if (g.measureText(t).width > ancho && cur) { lin.push(cur); cur = p; } else cur = t; });
    if (cur) lin.push(cur); return lin.slice(0, 5);
  }
  function mundoPastilla(g, x, y, txt, borde, fs) {
    g.font = '700 ' + (fs || 11) + 'px Inter, sans-serif';
    const tw = Math.min(280, g.measureText(txt).width + 18);
    g.fillStyle = '#090d16ee'; g.strokeStyle = borde; g.lineWidth = 1.6; g.beginPath(); g.roundRect(x - tw / 2, y - 22, tw, 22, 6); g.fill(); g.stroke();
    g.fillStyle = '#f3f4f6'; g.textAlign = 'center'; g.fillText(txt, x, y - 7);
  }
  function mundoDibujarHUDExterior(g) {
    const nec = VIDA.datos ? necesidadesHoy() : {};
    const esc = ESC.tamanoTextoAgentes === 'grande' ? 1.25 : (ESC.tamanoTextoAgentes === 'pequeno' ? 0.9 : 1.1);
    (ESC.edificiosExterior || []).forEach(ed => {
      if (!esLugar(ed)) return;
      const inf = infoLugar(ed), alto = ed.id === 'ed_sede' ? 8.2 : (LUGARES_TIPOS[ed.tipo].h + (ed.tipo === 'gimnasio' ? 3.4 : ed.tipo === 'laboratorio' ? 11 : ed.tipo === 'hogar' ? 4 : 1.8));
      const dist = Math.hypot((ed.x || 0) - camera.position.x, (ed.z || 0) - camera.position.z); if (dist > 190) return;
      const pr = proyectar3DaPantalla(ed.x || 0, alto, ed.z || 0); if (!pr) return;
      const v = nec[inf.nec], aqui = quienEstaEn(ed.id), txt = inf.e + ' ' + inf.nombre + (aqui.length ? ' · ' + aqui.length + ' 👤' : '');
      g.save(); g.translate(pr.x, pr.y); g.scale(esc, esc); g.translate(-pr.x, -pr.y);
      mundoPastilla(g, pr.x, pr.y, txt, inf.color, 11);
      if (v !== undefined) { g.fillStyle = '#1f2533'; g.fillRect(pr.x - 30, pr.y + 3, 60, 5); g.fillStyle = NECESIDADES[inf.nec].c; g.fillRect(pr.x - 30, pr.y + 3, 60 * v, 5); }
      g.restore();
    });
    MUNDO_HOSTS.forEach(H => {
      const cerca = H.dist < 14 || (VIDAUI.lugarId === H.id && $('panelVida') && $('panelVida').style.display === 'block');
      if (!cerca) return;
      const pr = proyectar3DaPantalla(H.g.position.x, 2.15, H.g.position.z); if (!pr) return;
      g.save(); g.translate(pr.x, pr.y); g.scale(esc, esc); g.translate(-pr.x, -pr.y);
      mundoPastilla(g, pr.x, pr.y, H.nombre + ' · ' + H.rol, '#86efac', 10.5);
      if (H.dist < 7 && (AV.activo || VIDAUI.lugarId === H.id)) {
        const tx = consejoLugar(H.ed); g.font = '600 11px Inter, sans-serif'; const lin = mundoEnvolverTexto(g, tx, 200), alto = lin.length * 14 + 12;
        g.fillStyle = '#0f2a1cf2'; g.strokeStyle = '#16a34a'; g.lineWidth = 1.4; g.beginPath(); g.roundRect(pr.x - 108, pr.y - 30 - alto, 216, alto, 8); g.fill(); g.stroke();
        g.fillStyle = '#d1fae5'; g.textAlign = 'left'; lin.forEach((l, i) => g.fillText(l, pr.x - 100, pr.y - 30 - alto + 17 + i * 14)); g.textAlign = 'center';
      }
      g.restore();
    });
    const nombrePersona = (R, nombre, color, emo, hasta) => {
      const pr = proyectar3DaPantalla(R.x, 2.1, R.z); if (!pr) return;
      g.save(); g.translate(pr.x, pr.y); g.scale(esc, esc); g.translate(-pr.x, -pr.y);
      mundoPastilla(g, pr.x, pr.y, nombre, color, 11);
      if (emo && performance.now() < hasta) { g.font = '26px Inter, sans-serif'; g.fillText(emo, pr.x, pr.y - 28); }
      g.restore();
    };
    if (AV.activo) nombrePersona(AV, (VIDA.datos && VIDA.datos.nombre) || 'Tú', '#38bdf8', AV.emo, AV.emoHasta);
    Object.keys(MUNDO_REMOTOS).forEach(id => { const R = MUNDO_REMOTOS[id]; if (R.g.visible) nombrePersona(R, R.nombre, R.c, R.emo, R.emoHasta); });
  }

  /* ---------- Mapa del mundo en el radar (exterior) ---------- */
  const MAPA = { x0: -135, x1: 135, z0: -105, z1: 112 };
  function mapaXY(x, z, S) { return { x: 8 + (x - MAPA.x0) / (MAPA.x1 - MAPA.x0) * (S - 16), y: 8 + (z - MAPA.z0) / (MAPA.z1 - MAPA.z0) * (S - 16) }; }
  function mundoMiniExterior(mc, S, time) {
    mc.fillStyle = '#0c1a12'; mc.fillRect(0, 0, S, S);
    const rect = (x0, z0, x1, z1, col) => { const a = mapaXY(x0, z0, S), b = mapaXY(x1, z1, S); mc.fillStyle = col; mc.fillRect(a.x, a.y, b.x - a.x, b.y - a.y); };
    rect(-56, 44, 56, 100, '#16341f');
    rect(-135, 25, 135, 37, '#2a2f3a'); rect(61, -83, 71, 25, '#2a2f3a'); rect(-71, -83, -61, 25, '#2a2f3a'); rect(-135, -83, 135, -73, '#2a2f3a');
    const pk = mapaXY(0, 72, S); mc.strokeStyle = '#a8452e'; mc.lineWidth = 2; mc.beginPath(); mc.ellipse(pk.x, pk.y, 46 / 270 * (S - 16), 23 / 217 * (S - 16), 0, 0, Math.PI * 2); mc.stroke();
    const pn = mapaXY(24, 12, S); mc.fillStyle = '#2b6cb0'; mc.beginPath(); mc.arc(pn.x, pn.y, 5, 0, Math.PI * 2); mc.fill();
    (ESC.edificiosExterior || []).forEach(ed => {
      const { w, d } = dimsEdificioExt(ed), r = ed.rotY || 0, p = mapaXY(ed.x || 0, ed.z || 0, S), sc = (S - 16) / 270;
      const inf = esLugar(ed) ? infoLugar(ed) : null;
      mc.save(); mc.translate(p.x, p.y); mc.rotate(-r); mc.fillStyle = inf ? inf.color : (ed.color || '#35d6ff'); mc.globalAlpha = 0.9; mc.fillRect(-w / 2 * sc, -d / 2 * sc, w * sc, d * sc); mc.restore();
      mc.globalAlpha = 1;
      if (inf) { mc.font = '10px Inter, sans-serif'; mc.textAlign = 'center'; mc.fillStyle = '#fff'; mc.fillText(inf.e, p.x, p.y + 4); }
    });
    Object.keys(MUNDO_REMOTOS).forEach(id => { const R = MUNDO_REMOTOS[id]; if (!R.g.visible) return; const p = mapaXY(R.x, R.z, S); mc.fillStyle = R.c; mc.beginPath(); mc.arc(p.x, p.y, 3.6, 0, Math.PI * 2); mc.fill(); mc.strokeStyle = '#000'; mc.lineWidth = 1; mc.stroke(); });
    const cp = mapaXY(camera.position.x, camera.position.z, S);
    mc.save(); mc.translate(cp.x, cp.y); mc.rotate(-camYaw); mc.fillStyle = '#ffffff22'; mc.beginPath(); mc.moveTo(0, 0); mc.lineTo(-22, -40); mc.lineTo(22, -40); mc.closePath(); mc.fill(); mc.restore();
    if (AV.activo) { const p = mapaXY(AV.x, AV.z, S); mc.fillStyle = '#38bdf8'; mc.beginPath(); mc.arc(p.x, p.y, 4.6, 0, Math.PI * 2); mc.fill(); mc.strokeStyle = '#fff'; mc.lineWidth = 1.6; mc.stroke(); }
    mc.fillStyle = '#0b0e14'; mc.beginPath(); mc.arc(S / 2, 12, 9, 0, Math.PI * 2); mc.fill(); mc.fillStyle = '#ece9e2'; mc.font = '800 10px Inter, sans-serif'; mc.textAlign = 'center'; mc.fillText('N', S / 2, 15.5);
    return true;
  }
  function mundoClickMini(ev) {
    const r = $('mini').getBoundingClientRect(), S = 240, px = (ev.clientX - r.left) / r.width * S, py = (ev.clientY - r.top) / r.height * S;
    const x = MAPA.x0 + (px - 8) / (S - 16) * (MAPA.x1 - MAPA.x0), z = MAPA.z0 + (py - 8) / (S - 16) * (MAPA.z1 - MAPA.z0);
    let best = null, bd = 18;
    (ESC.edificiosExterior || []).forEach(ed => { if (!esLugar(ed)) return; const d = Math.hypot((ed.x || 0) - x, (ed.z || 0) - z); if (d < bd) { bd = d; best = ed; } });
    if (best) { mundoIrA(best.id, false); return; }
    if (AV.activo && !mundoColisiona(x, z)) { AV.x = x; AV.z = z; }
    camGoalTarget.set(x, 1.5, z);
  }

  /* ---------- Migración (lugares por defecto), bloqueo y arranque ---------- */
  let _urbanoConstruido = false;
  function mundoMigrar() {
    let cambio = false;
    if ((ESC.mundoVersion || 0) < MUNDO_VERSION) {
      ESC.edificiosExterior = ESC.edificiosExterior || [];
      LUGARES_DEFAULT.forEach(L => {
        if (!ESC.edificiosExterior.some(e => e.id === L.id)) ESC.edificiosExterior.push({ id: L.id, nombre: '', tipo: L.tipo, pisos: 2, color: LUGARES_TIPOS[L.tipo].color, x: L.x, z: L.z, rotY: L.rotY });
      });
      ESC.mundoVersion = MUNDO_VERSION; cambio = true;
      if (MUNDO_ES_DUENO && !MUNDO.soloVer) { try { guardarEscenaDB(); } catch (e) {} }
    }
    return cambio;
  }
  function mundoAplicarBloqueo() {
    document.body.classList.toggle('solo-ver', !puedeEditarMundo());
    if (!puedeEditarMundo() && editMode) { try { $('bEditar').click(); } catch (e) {} }
    const bE = $('bEditar'); if (bE) bE.style.display = puedeEditarMundo() ? '' : 'none';
    ['bUndo', 'bRedo'].forEach(id => { const b = $(id); if (b) b.style.display = puedeEditarMundo() ? '' : 'none'; });
    vidaRefrescarUI();
  }
  async function mundoIniciar() {
    // Quién eres: dueño o visitante; id privado para guardar tus datos
    try {
      const u = (window.claude && window.claude.use) ? await window.claude.use('user') : null;
      VIDA.userCap = u;
      if (u) {
        try { MUNDO_ES_DUENO = !!((await u.isOwner()) || (await u.canEdit())); } catch (e) { MUNDO_ES_DUENO = true; }
        try { VIDA.uid = await u.id(); } catch (e) { VIDA.uid = null; }
      }
    } catch (e) {}
    mundoAplicarBloqueo();
    const g = lsGet('cali_perfil'); if (g) vidaCargarPerfil(g);
    vidaRefrescarUI();
    mundoIniciarRoom();
    setInterval(() => { if (VIDA.datos) { vidaCerrarDia(); vidaRefrescarUI(); } mundoRevisarCitas(); }, 60000);
    setTimeout(mundoMigrar, 4500);
  }
  /* Avisos de citas: a la hora marcada (con la página abierta) */
  function mundoRevisarCitas() {
    const D = VIDA.datos; if (!D) return;
    const ahora = new Date(), hoy = hoyStr(), hm = pad2(ahora.getHours()) + ':' + pad2(ahora.getMinutes());
    let cambio = false;
    Object.keys(D.lugares).forEach(id => (D.lugares[id].widgets || []).forEach(w => {
      if (w.tipo !== 'cita') return;
      (w.c || []).forEach(c => {
        if (c.f === hoy && c.h && c.h <= hm && !c.av && diasEntre(hoy, hoy) === 0) {
          const [hh, mm] = c.h.split(':').map(Number); if ((ahora.getHours() * 60 + ahora.getMinutes()) - (hh * 60 + mm) > 90) { c.av = 1; cambio = true; return; }
          c.av = 1; cambio = true; aviso('📅 ' + c.t + ' · ' + c.h); mundoVibrar([120, 60, 120]); mundoSonar('mision');
        }
      });
    }));
    if (cambio) vidaMarcarCambio();
  }

  /* ---------- Parte C4: avisos de agentes, historial de misiones, indicador de Drive, ahorro de batería ---------- */
  const HIST = { lista: [], vistos: null };
  (function cargarHistorial() { try { HIST.lista = JSON.parse(lsGet('cali_hist_misiones') || '[]').slice(0, 20); } catch (e) { HIST.lista = []; } })();
  function estadoVisibleAgente(a) {
    if (!a) return '';
    if (senalPerdida(a)) return 'bloqueado';
    if (tareaCompletaReal(a)) return 'listo';
    return a.estado === 'esperando' ? 'trabajando' : (a.estado || '');   // esperando con tarea a medias (entre videos) cuenta como en curso
  }
  function mundoVigilarAgentes() {
    if (!HIST.vistos) { HIST.vistos = {}; AG.forEach(a => { HIST.vistos[a.id] = { e: estadoVisibleAgente(a), t: a.tarea || '' }; }); return; }
    AG.forEach(a => {
      const e = estadoVisibleAgente(a), prev = HIST.vistos[a.id];
      if (!prev) { HIST.vistos[a.id] = { e, t: a.tarea || '' }; return; }
      if (prev.e !== e) {
        if (e === 'bloqueado') {
          aviso('🚨 ' + a.nombre + ' está bloqueado' + (senalPerdida(a) ? ' (sin señal)' : '')); mundoVibrar([220, 90, 220]); mundoSonar('alerta');
          mundoGuardarHist(a, 'bloqueado');
        }
        prev.e = e; prev.listoDesde = (e === 'listo') ? Date.now() : 0; prev.avisado = false;
      }
      // el aviso de "terminó" solo sale si la tarea sigue completa 20 s después (no entre un video y otro)
      if (e === 'listo' && prev.listoDesde && !prev.avisado && Date.now() - prev.listoDesde >= 20000) {
        prev.avisado = true;
        aviso('✅ ' + a.nombre + ' terminó: ' + (a.tarea || 'misión')); mundoVibrar([90, 50, 90]); mundoSonar('mision');
        mundoGuardarHist(a, 'completada');
      }
      prev.t = a.tarea || '';
    });
  }
  function mundoGuardarHist(a, tipo) {
    HIST.lista.unshift({ a: a.nombre, t: String(a.tarea || '').slice(0, 80), tipo, f: new Date().toISOString() });
    HIST.lista = HIST.lista.slice(0, 20); lsSet('cali_hist_misiones', JSON.stringify(HIST.lista)); mundoPintarHist();
  }
  function mundoPintarHist() {
    let el = $('misHist');
    if (!el) { const ref = $('misFuente'); if (!ref) return; el = document.createElement('div'); el.id = 'misHist'; ref.parentNode.insertBefore(el, ref); }
    if (!HIST.lista.length) { el.innerHTML = ''; return; }
    el.innerHTML = '<div class="mis-sec" style="margin-top:10px">Recientes</div>' + HIST.lista.slice(0, 6).map(h => {
      const d = new Date(h.f), hm = pad2(d.getHours()) + ':' + pad2(d.getMinutes()), hoy = fechaStr(d) === hoyStr();
      return '<div class="mis-ev"><time>' + (hoy ? '' : fechaStr(d).slice(5) + ' ') + hm + '</time>' + (h.tipo === 'bloqueado' ? '🚨 ' : '✅ ') + esc(h.a) + ' · ' + esc(h.t || (h.tipo === 'bloqueado' ? 'bloqueado' : 'completada')) + '</div>';
    }).join('');
  }
  /* Indicador de conexión con Drive sobre el botón 🎯 (verde conectado · ámbar esperando/permiso · rojo error) */
  (function indicadorDrive() {
    const st = document.createElement('style');
    st.textContent = '#btnMisiones::after{content:"";position:absolute;right:2px;bottom:2px;width:11px;height:11px;border-radius:50%;border:2px solid #0d1018;background:#6b7280}#btnMisiones[data-drive="ok"]::after{background:#22c55e}#btnMisiones[data-drive="sin_permiso"]::after,#btnMisiones[data-drive="iniciando"]::after{background:#f59e0b}#btnMisiones[data-drive="error"]::after,#btnMisiones[data-drive="sin_mcp"]::after{background:#ef4444}';
    document.head.appendChild(st);
  })();
  function mundoRefrescarIndicadores() {
    const b = $('btnMisiones'); if (!b) return;
    const e = estadoDriveInfo.estado, fresco = e === 'ok' && (Date.now() - estadoDriveInfo.hora) < 45000;
    b.dataset.drive = (e === 'ok' && !fresco) ? 'error' : e;
    b.title = (b.title || '').split(' · Drive')[0] + ' · Drive: ' + (e === 'ok' ? (fresco ? 'conectado' : 'sin respuesta') : e === 'sin_permiso' ? 'falta aceptar el permiso' : e === 'iniciando' ? 'conectando' : e === 'sin_mcp' ? 'no disponible' : 'error');
  }
  setInterval(() => { try { mundoVigilarAgentes(); mundoRefrescarIndicadores(); } catch (e) {} }, 2000);
  setTimeout(mundoPintarHist, 1200);
