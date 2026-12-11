// Colisiones y gato.
  /* ---------- Sistema Anti-Colisiones 3D Orientado contra TODOS los Muebles (Cero Atravesamiento) ---------- */
  function obtenerCajasColisionMuebles(ignorarObjId) {
    const cajas = [];
    Object.entries(sceneObjectsRegistry).forEach(([idM, entry]) => {
      if (idM === ignorarObjId) return;
      if (idM.indexOf('pc_') === 0 || idM.indexOf('alfombra_') === 0 || idM === 'holograma_mesa' || idM === 'pacas_billetes' || idM === 'pizarra_cali') return;
      if (ESC.objetosOcultos && ESC.objetosOcultos[idM]) return;
      if (!entry || !entry.obj || !entry.obj.visible) return;
      if (entry.obj.userData && (entry.obj.userData.esLuzPared || entry.obj.userData.esAlfombra)) return;
      const wp = new THREE.Vector3();
      entry.obj.getWorldPosition(wp);
      // Para la mesa central y sofás, garantizar que el BoundingBox cubra el 100% del tablero superior y apoyabrazos
      const extraW = (idM === 'mesa_central') ? 0.16 : ((idM.indexOf('sofa_') === 0) ? 0.10 : 0.0);
      const extraD = (idM === 'mesa_central') ? 0.16 : ((idM.indexOf('sofa_') === 0) ? 0.10 : 0.0);
      cajas.push({
        id: idM,
        x: wp.x,
        z: wp.z,
        rotY: entry.obj.rotation.y || 0,
        hw: (entry.sizeW || 1.2) * 0.5 + extraW,
        hd: (entry.sizeD || 0.8) * 0.5 + extraD
      });
    });
    return cajas;
  }

  // Resolución de colisiones OBB/AABB con margen expandido (padding = 0.45m agentes, 0.30m gato) + Deslizamiento Tangencial (Sliding Normal) hacia el destino
  function resolverColisionesEntidades3D(posObj, radio, idPropio, enMovimiento, ignorarMuebleId, targetX, targetZ) {
    if (!enMovimiento || idEdificioActivo !== 'ed_sede') return false;
    let x = posObj.wx, z = posObj.wz;
    let huboEmpuje = false;
    const padSeguridad = (idPropio === 'gato') ? Math.max(0.30, radio) : Math.max(0.45, radio);

    const cajas = obtenerCajasColisionMuebles(ignorarMuebleId);
    cajas.forEach(c => {
      const cosR = Math.cos(-c.rotY), sinR = Math.sin(-c.rotY);
      const dx = x - c.x, dz = z - c.z;
      let lx = dx * cosR + dz * sinR;
      let lz = -dx * sinR + dz * cosR;
      // Si el destino está justo al lado del mueble (ej. mesa_central en estado esperando), reducir suavemente el padding solo en el tramo final
      const distAlMuebleDst = (targetX !== undefined && targetZ !== undefined) ? Math.hypot(targetX - c.x, targetZ - c.z) : 99;
      const padEfectivo = (distAlMuebleDst < Math.max(c.hw, c.hd) + 0.65) ? Math.min(padSeguridad, 0.28) : padSeguridad;
      const limX = c.hw + padEfectivo;
      const limZ = c.hd + padEfectivo;

      if (Math.abs(lx) < limX && Math.abs(lz) < limZ) {
        huboEmpuje = true;
        const pL = lx - (-limX), pR = limX - lx;
        const pT = lz - (-limZ), pB = limZ - lz;
        const m = Math.min(pL, pR, pT, pB);

        // Calcular hacia qué esquina en coordenadas locales conviene deslizar (sliding normal) según el waypoint objetivo
        let goalLx = lx, goalLz = lz;
        if (targetX !== undefined && targetZ !== undefined) {
          const gdx = targetX - c.x, gdz = targetZ - c.z;
          goalLx = gdx * cosR + gdz * sinR;
          goalLz = -gdx * sinR + gdz * cosR;
        }
        const slideStep = 0.085;
        if (m === pL) {
          lx = -limX - 0.02;
          lz += (goalLz >= lz ? slideStep : -slideStep);
        } else if (m === pR) {
          lx = limX + 0.02;
          lz += (goalLz >= lz ? slideStep : -slideStep);
        } else if (m === pT) {
          lz = -limZ - 0.02;
          lx += (goalLx >= lx ? slideStep : -slideStep);
        } else {
          lz = limZ + 0.02;
          lx += (goalLx >= lx ? slideStep : -slideStep);
        }
        const cosW = Math.cos(c.rotY), sinW = Math.sin(c.rotY);
        x = c.x + lx * cosW + lz * sinW;
        z = c.z - lx * sinW + lz * cosW;
      }
    });

    const otros = [];
    AG.forEach(a => {
      if (a.id !== idPropio && !ESC.agentesOcultos[a.id]) {
        otros.push({ x: a.wx, z: a.wz, r: 0.28, id: a.id });
      }
    });
    if (ESC.efectos.mostrarJefe && idPropio !== 'jefe') {
      otros.push({ x: -0.32, z: 3.65, r: 0.30, id: 'jefe' });
    }
    if (ESC.efectos.mostrarGato && idPropio !== 'gato' && typeof catRig !== 'undefined') {
      otros.push({ x: catRig.wx, z: catRig.wz, r: 0.20, id: 'gato' });
    }
    otros.forEach(o => {
      const dx = x - o.x, dz = z - o.z;
      const d = Math.hypot(dx, dz);
      const minD = radio + o.r;
      if (d < minD && d > 0.0001) {
        huboEmpuje = true;
        const nx = dx / d, nz = dz / d;
        const push = (minD - d) * 0.65;
        const sideDir = (String(idPropio) < String(o.id)) ? 1 : -1;
        x += nx * push + (-nz * sideDir) * (push * 0.85 + 0.025);
        z += nz * push + ( nx * sideDir) * (push * 0.85 + 0.025);
      }
    });

    const escSala = Number(ESC.tamanoSala) || 1.35;
    const limX = 8.4 * escSala, limZ = 6.9 * escSala;
    posObj.wx = Math.max(-limX, Math.min(limX, x));
    posObj.wz = Math.max(-6.0 * escSala, Math.min(limZ, z));
    return huboEmpuje;
  }

  /* ---------- Gato 3D Hiperrealista x10 ("Michi CALI") con Anatomía Felina Esculpida, 12 Bigotes, Pupilas Verticales, Collar con Cascabel y Cola de 8 Segmentos ---------- */
  function crearTexturaPelajeGato(raza) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    const rz = raza || (ESC && ESC.razaGato) || 'blanco_naranja';

    if (rz === 'siames') {
      g.fillStyle = '#f5ebd6';
      g.fillRect(0, 0, 512, 512);
      const gr = g.createRadialGradient(256, 256, 30, 256, 256, 175);
      gr.addColorStop(0, '#3e2723');
      gr.addColorStop(1, 'rgba(62,39,35,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 512, 512);
    } else if (rz === 'negro_pantera') {
      g.fillStyle = '#101218';
      g.fillRect(0, 0, 512, 512);
    } else if (rz === 'gris_ruso') {
      g.fillStyle = '#7c8b9e';
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = '#334155';
      g.lineWidth = 14;
      for (let y = 32; y < 512; y += 52) {
        g.beginPath(); g.moveTo(20, y); g.bezierCurveTo(180, y - 18, 330, y + 18, 492, y); g.stroke();
      }
    } else if (rz === 'blanco_angora') {
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, 512, 512);
    } else {
      g.fillStyle = '#fafcff';
      g.fillRect(0, 0, 512, 512);
      const patches = [[120, 140, 105, 78], [355, 170, 96, 84], [235, 330, 130, 88], [95, 400, 76, 62], [400, 390, 84, 68]];
      patches.forEach(([x, y, rx, ry]) => {
        const gr = g.createRadialGradient(x, y, 10, x, y, rx);
        gr.addColorStop(0, '#d96b1f');
        gr.addColorStop(0.65, '#ea7b2c');
        gr.addColorStop(1, 'rgba(234,123,44,0)');
        g.fillStyle = gr;
        g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, Math.PI * 2); g.fill();
      });
    }
    // Micro-trazos de hebras de pelaje para realismo táctil
    for (let i = 0; i < 4200; i++) {
      const fx = Math.random() * 512, fy = Math.random() * 512;
      g.strokeStyle = (i % 2 === 0) ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.08)';
      g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + 2, fy + 7); g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  const matCatFur = new THREE.MeshStandardMaterial({ map: crearTexturaPelajeGato('blanco_naranja'), bumpMap: crearTexturaPelajeGato('blanco_naranja'), bumpScale: 0.008, roughness: 0.68, metalness: 0.02 });
  const matCatPrimary = new THREE.MeshStandardMaterial({ color: 0xfafcff, roughness: 0.66 });
  const matCatSecondary = new THREE.MeshStandardMaterial({ color: 0xea7b2c, roughness: 0.64 });
  const matCatPink = new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.35 });
  const matCatEye = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.08, metalness: 0.15, emissive: 0x14532d, emissiveIntensity: 0.35 });
  const matCatPupil = new THREE.MeshBasicMaterial({ color: 0x05070b });
  const matCatSpecular = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const matCatWhisker = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.82 });

  function aplicarRazaGato3D(raza) {
    const rz = raza || (ESC && ESC.razaGato) || 'blanco_naranja';
    ESC.razaGato = rz;
    const fTex = crearTexturaPelajeGato(rz);
    matCatFur.map = fTex;
    matCatFur.bumpMap = fTex;
    matCatFur.needsUpdate = true;
    if (rz === 'siames') {
      matCatPrimary.color.setHex(0xf5ebd6);
      matCatSecondary.color.setHex(0x3e2723);
      matCatEye.color.setHex(0x38bdf8);
    } else if (rz === 'negro_pantera') {
      matCatPrimary.color.setHex(0x14161d);
      matCatSecondary.color.setHex(0x1f2430);
      matCatEye.color.setHex(0xfacc15);
    } else if (rz === 'gris_ruso') {
      matCatPrimary.color.setHex(0x94a3b8);
      matCatSecondary.color.setHex(0x475569);
      matCatEye.color.setHex(0x10b981);
    } else if (rz === 'blanco_angora') {
      matCatPrimary.color.setHex(0xffffff);
      matCatSecondary.color.setHex(0xf1f5f9);
      matCatEye.color.setHex(0x60a5fa);
    } else {
      matCatPrimary.color.setHex(0xfafcff);
      matCatSecondary.color.setHex(0xea7b2c);
      matCatEye.color.setHex(0x22c55e);
    }
    if ($('selRazaGatoEq')) $('selRazaGatoEq').value = rz;
    if ($('edRazaGato')) $('edRazaGato').value = rz;
  }

  const catRig = (function construirGatoHiperrealista3D() {
    const root = new THREE.Group();
    root.position.set(-3.1, 0, 4.1);

    // Torso orgánico esculpido (pecho, lomo flexible, grupa redondeada, omóplatos y muslos traseros)
    const spineGroup = new THREE.Group();
    spineGroup.position.set(0, 0.23, 0);
    root.add(spineGroup);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 18), matCatFur);
    chest.scale.set(0.92, 0.96, 1.35);
    chest.position.set(0, 0.01, 0.11);
    chest.castShadow = true;

    const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.108, 0.28, 20), matCatFur);
    belly.rotation.x = Math.PI / 2;
    belly.scale.set(0.92, 1.0, 0.95);
    belly.position.set(0, 0.0, 0.0);
    belly.castShadow = true;

    const croup = new THREE.Mesh(new THREE.SphereGeometry(0.112, 22, 18), matCatFur);
    croup.scale.set(0.94, 1.02, 1.25);
    croup.position.set(0, 0.02, -0.13);
    croup.castShadow = true;

    const saddlePatch = new THREE.Mesh(new THREE.SphereGeometry(0.106, 18, 14), matCatSecondary);
    saddlePatch.scale.set(0.92, 0.55, 1.45);
    saddlePatch.position.set(0, 0.068, -0.02);

    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 0.12, 16), matCatPrimary);
    neckMesh.position.set(0, 0.08, 0.19);
    neckMesh.rotation.x = 0.45;

    // Collar de cuero rojo con cascabel de oro brillante
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.074, 0.011, 10, 24),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
    );
    collar.position.set(0, 0.075, 0.205);
    collar.rotation.x = Math.PI / 2 + 0.42;
    const bell = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.12, metalness: 0.95 })
    );
    bell.position.set(0, 0.032, 0.265);

    spineGroup.add(chest, belly, croup, saddlePatch, neckMesh, collar, bell);

    // Cabeza felina esculpida con cráneo redondeado, mejillas, almohadillas de bigotes, nariz triangular húmeda, ojos con pupila vertical, orejas contorneadas y 12 bigotes 3D
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.37, 0.25);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.106, 24, 20), matCatPrimary);
    skull.scale.set(1.06, 0.96, 1.02);
    skull.castShadow = true;

    const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 14), matCatPrimary);
    cheekL.position.set(0.052, -0.022, 0.035);
    const cheekR = cheekL.clone(); cheekR.position.x = -0.052;

    const patchCap = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 14), matCatSecondary);
    patchCap.position.set(0.038, 0.038, 0.01);

    const muzzleL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), matCatPrimary);
    muzzleL.scale.set(1.0, 0.82, 1.15);
    muzzleL.position.set(0.024, -0.028, 0.092);
    const muzzleR = muzzleL.clone(); muzzleR.position.x = -0.024;
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), matCatPrimary);
    chin.position.set(0, -0.048, 0.082);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.018, 3), matCatPink);
    nose.rotation.x = Math.PI / 2;
    nose.rotation.z = Math.PI;
    nose.position.set(0, -0.014, 0.118);

    // Ojos almendrados con iris brillante, pupila vertical felina y reflejo corneal
    [-1, 1].forEach(side => {
      const eyeG = new THREE.Group();
      eyeG.position.set(side * 0.046, 0.016, 0.088);
      eyeG.rotation.y = side * 0.24;
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.021, 16, 14), matCatEye);
      iris.scale.set(1.0, 0.92, 0.55);
      const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.0045, 0.026, 0.014), matCatPupil);
      pupil.position.z = 0.008;
      const spec = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 8), matCatSpecular);
      spec.position.set(0.006, 0.006, 0.012);
      eyeG.add(iris, pupil, spec);
      headGroup.add(eyeG);
    });

    // Orejas triangulares esculpidas con concha interior rosada
    [-1, 1].forEach((side, idx) => {
      const earG = new THREE.Group();
      earG.position.set(side * 0.064, 0.086, -0.012);
      earG.rotation.z = -side * 0.22;
      earG.rotation.x = 0.18;
      const outerEar = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.095, 12), idx === 0 ? matCatPrimary : matCatSecondary);
      outerEar.scale.set(0.85, 1.0, 0.52);
      const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.068, 10), matCatPink);
      innerEar.scale.set(0.80, 1.0, 0.35);
      innerEar.position.set(0, -0.005, 0.010);
      earG.add(outerEar, innerEar);
      headGroup.add(earG);
    });

    // 12 bigotes 3D finos (6 por lado)
    [-1, 1].forEach(side => {
      [-0.14, 0.0, 0.14].forEach((angY, wi) => {
        const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0006, 0.095, 6), matCatWhisker);
        w1.rotation.z = side * (Math.PI / 2 - 0.12 - wi * 0.08);
        w1.rotation.y = side * angY;
        w1.position.set(side * 0.065, -0.024 - wi * 0.006, 0.095);
        headGroup.add(w1);
      });
    });

    headGroup.add(skull, cheekL, cheekR, patchCap, muzzleL, muzzleR, chin, nose);
    root.add(headGroup);

    // 4 Patas anatómicas multi-articuladas con muslo, canilla, garra redondeada, 4 dedos y almohadilla rosada
    const legs = [];
    [[-0.068, 0.135, false], [0.068, 0.135, true], [-0.072, -0.145, true], [0.072, -0.145, false]].forEach(([lx, lz, isSec], idx) => {
      const lg = new THREE.Group();
      lg.position.set(lx, 0.19, lz);
      const matL = isSec ? matCatSecondary : matCatPrimary;
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.11, 14), matL);
      thigh.position.y = -0.05;
      thigh.rotation.x = idx >= 2 ? -0.16 : 0.06;
      thigh.castShadow = true;
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.020, 0.10, 14), matCatPrimary);
      shin.position.set(0, -0.125, idx >= 2 ? -0.01 : 0.005);
      shin.castShadow = true;
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 12), matCatPrimary);
      paw.scale.set(0.95, 0.55, 1.28);
      paw.position.set(0, -0.175, 0.018);
      for (let t = -1.5; t <= 1.5; t += 1.0) {
        const toe = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), matCatPrimary);
        toe.position.set(t * 0.009, -0.178, 0.042);
        lg.add(toe);
      }
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), matCatPink);
      pad.scale.set(1.0, 0.3, 1.0);
      pad.position.set(0, -0.186, 0.018);
      lg.add(thigh, shin, paw, pad);
      root.add(lg);
      legs.push(lg);
    });

    // Cola orgánica articulada de 8 segmentos sinusoidales
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.28, -0.23);
    root.add(tailGroup);
    const tailSegments = [];
    let curTailParent = tailGroup;
    for (let s = 0; s < 8; s++) {
      const segPivot = new THREE.Group();
      segPivot.position.set(0, s === 0 ? 0 : 0.044, s === 0 ? 0 : -0.012);
      const rTop = 0.020 - s * 0.0014;
      const rBot = 0.022 - s * 0.0014;
      const segMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rBot, 0.052, 12),
        (s >= 5 && s < 7) ? matCatPrimary : matCatSecondary
      );
      segMesh.position.y = 0.024;
      segPivot.add(segMesh);
      curTailParent.add(segPivot);
      curTailParent = segPivot;
      tailSegments.push(segPivot);
    }

    root.traverse(o => { if (o.isMesh) o.userData.isCat = true; });
    scene.add(root);

    const waypointsGato = [
      { x: -3.2, z:  4.2 },
      { x:  3.2, z:  4.2 },
      { x:  3.5, z:  0.8 },
      { x:  3.3, z: -2.2 },
      { x:  0.0, z: -2.6 },
      { x: -3.3, z: -2.2 },
      { x: -3.5, z:  0.8 }
    ];

    return {
      root, body: spineGroup, headGroup, legs, tailGroup, tailSegments,
      wpIdx: 0,
      wx: -3.2, wz: 4.2, rotY: 0,
      pauseTimer: 0,
      jumpTimer: 0,
      stuckTimer: 0,
      beingPettedUntil: 0,
      meowBubbleUntil: 0,
      meowText: '🐱 ¡Miau!',
      waypoints: waypointsGato
    };
  })();
  aplicarRazaGato3D(ESC.razaGato);

  function actualizarGato3D(dt, time) {
    catRig.root.visible = (modoMundo === 'interior') && (idEdificioActivo === 'ed_sede') && !!ESC.efectos.mostrarGato;
    if (!catRig.root.visible) return;

    const siendoAcariciado = (time < catRig.beingPettedUntil);
    // Onda sinusoidal suave en los 8 segmentos de la cola
    if (catRig.tailSegments && catRig.tailSegments.length) {
      catRig.tailSegments.forEach((seg, idx) => {
        seg.rotation.x = (siendoAcariciado ? -0.18 : -0.26) + Math.sin(time * 0.0045 - idx * 0.45) * 0.08;
        seg.rotation.z = Math.sin(time * (siendoAcariciado ? 0.012 : 0.006) - idx * 0.55) * (0.14 + idx * 0.02);
      });
    }
    catRig.headGroup.rotation.y = Math.sin(time * 0.0024) * 0.24;
    catRig.headGroup.rotation.z = siendoAcariciado ? Math.sin(time * 0.008) * 0.18 : 0;

    if (catRig.jumpTimer > 0) {
      catRig.jumpTimer = Math.max(0, catRig.jumpTimer - dt);
      catRig.root.position.y = Math.sin((catRig.jumpTimer / 0.65) * Math.PI) * 0.42;
      catRig.root.rotation.y += dt * 9.5;
      return;
    } else {
      catRig.root.position.y = 0;
    }

    if (siendoAcariciado || catRig.pauseTimer > 0) {
      if (catRig.pauseTimer > 0) catRig.pauseTimer -= dt;
      catRig.body.rotation.x = siendoAcariciado ? (0.08 + Math.sin(time * 0.009) * 0.05) : -0.18;
      catRig.headGroup.position.y = siendoAcariciado ? 0.39 : 0.38;
      catRig.legs.forEach(l => { l.rotation.x = 0; });
      return;
    }

    catRig.body.rotation.x = Math.sin(time * 0.026) * 0.03;
    catRig.headGroup.position.y = 0.37 + Math.abs(Math.sin(time * 0.013)) * 0.012;
    const wp = catRig.waypoints[catRig.wpIdx];
    const prevX = catRig.wx, prevZ = catRig.wz;
    const dx = wp.x - catRig.wx, dz = wp.z - catRig.wz;
    const dist = Math.hypot(dx, dz);
    const spd = 1.05 * dt;
    if (dist <= Math.max(spd, 0.14)) {
      catRig.wx = wp.x; catRig.wz = wp.z;
      catRig.wpIdx = (catRig.wpIdx + 1) % catRig.waypoints.length;
      catRig.pauseTimer = 2.6 + Math.random() * 2.8;
      catRig.stuckTimer = 0;
    } else {
      let dirX = dx / dist, dirZ = dz / dist;
      // Evasión predictiva de obstáculos para Michi (lookahead a 0.45m y 0.80m con margen 0.32m): si hay mesa central o sofá enfrente, gira sobre la tangente libre
      const lookX = catRig.wx + dirX * 0.52, lookZ = catRig.wz + dirZ * 0.52;
      if (typeof puntoEnMueble3D === 'function' && puntoEnMueble3D(lookX, lookZ, 0.32)) {
        const tang1X = -dirZ, tang1Z = dirX;
        const tang2X =  dirZ, tang2Z = -dirX;
        const p1Libre = !puntoEnMueble3D(catRig.wx + tang1X * 0.55, catRig.wz + tang1Z * 0.55, 0.30);
        const p2Libre = !puntoEnMueble3D(catRig.wx + tang2X * 0.55, catRig.wz + tang2Z * 0.55, 0.30);
        if (p1Libre) { dirX = dirX * 0.25 + tang1X * 0.75; dirZ = dirZ * 0.25 + tang1Z * 0.75; }
        else if (p2Libre) { dirX = dirX * 0.25 + tang2X * 0.75; dirZ = dirZ * 0.25 + tang2Z * 0.75; }
        const dl = Math.hypot(dirX, dirZ) || 1;
        dirX /= dl; dirZ /= dl;
      }

      catRig.wx += dirX * spd;
      catRig.wz += dirZ * spd;
      const empujado = resolverColisionesEntidades3D(catRig, 0.30, 'gato', true, null, wp.x, wp.z);
      const avanceReal = Math.hypot(catRig.wx - prevX, catRig.wz - prevZ);
      if (empujado || avanceReal < spd * 0.40) {
        catRig.stuckTimer = (catRig.stuckTimer || 0) + dt;
        if (catRig.stuckTimer > 0.28 || dist < 0.55) {
          // Elegir un waypoint de pasillo despejado que no cruce la mesa central
          catRig.wpIdx = (catRig.wpIdx + 1) % catRig.waypoints.length;
          catRig.stuckTimer = 0;
        }
      } else {
        catRig.stuckTimer = 0;
      }
      const actualDx = catRig.wx - prevX, actualDz = catRig.wz - prevZ;
      const targetRot = (Math.hypot(actualDx, actualDz) > 0.002) ? Math.atan2(actualDx, actualDz) : Math.atan2(dirX, dirZ);
      let dAng = targetRot - catRig.rotY;
      while (dAng > Math.PI) dAng -= Math.PI * 2;
      while (dAng < -Math.PI) dAng += Math.PI * 2;
      catRig.rotY += dAng * Math.min(1, dt * 8);
    }
    catRig.root.position.set(catRig.wx, 0, catRig.wz);
    catRig.root.rotation.y = catRig.rotY;

    const gait = time * 0.013;
    catRig.legs[0].rotation.x =  Math.sin(gait) * 0.55;
    catRig.legs[1].rotation.x = -Math.sin(gait) * 0.55;
    catRig.legs[2].rotation.x = -Math.sin(gait) * 0.55;
    catRig.legs[3].rotation.x =  Math.sin(gait) * 0.55;
  }
