// Exterior, ciclo solar, edificios, cambio de mundo, calidad y sombras del sol.
  /* ---------- Mundo Exterior Hiperrealista: Avenida Asfaltada, Autos, Farolas, Luna Lejana como el Sol, Estrellas Diminutas y Clima Variable de Nubes ---------- */
  const exteriorWorldGroup = new THREE.Group();
  exteriorWorldGroup.visible = false;
  scene.add(exteriorWorldGroup);
  const exteriorBuildingsGroup = new THREE.Group();
  exteriorWorldGroup.add(exteriorBuildingsGroup);
  const clickableBuildingMeshes = [];

  function crearTexturaJardinExterior() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(256, 256, 20, 256, 256, 360);
    grad.addColorStop(0, '#499e4c');
    grad.addColorStop(0.55, '#3d8c42');
    grad.addColorStop(1, '#347a39');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 32) {
      g.fillStyle = (y % 64 === 0) ? 'rgba(120, 215, 110, 0.11)' : 'rgba(20, 55, 25, 0.08)';
      g.fillRect(0, y, 512, 16);
    }
    for (let i = 0; i < 3800; i++) {
      const x = Math.random() * 512, y = Math.random() * 512;
      g.fillStyle = (i % 3 === 0) ? 'rgba(130, 220, 115, 0.25)' : 'rgba(32, 78, 36, 0.22)';
      g.fillRect(x, y, 2, 3);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(16, 16);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  const terrainGroundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1100, 1100),
    new THREE.MeshStandardMaterial({ map: crearTexturaJardinExterior(), roughness: 0.80, metalness: 0.04 })
  );
  terrainGroundMesh.rotation.x = -Math.PI / 2;
  terrainGroundMesh.position.y = -0.04;
  terrainGroundMesh.receiveShadow = true;
  exteriorWorldGroup.add(terrainGroundMesh);

  // Cúpula Celeste 3D (Sky Dome 1024x1024 con estrellas puntuales hiperrealistas muy pequeñas)
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 1024; skyCanvas.height = 1024;
  const skyCtx = skyCanvas.getContext('2d');
  const skyDomeTex = new THREE.CanvasTexture(skyCanvas);
  skyDomeTex.minFilter = THREE.LinearFilter;
  skyDomeTex.magFilter = THREE.LinearFilter;
  skyDomeTex.encoding = THREE.sRGBEncoding;

  const skyDomeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(680, 40, 28),
    new THREE.MeshBasicMaterial({ map: skyDomeTex, side: THREE.BackSide, depthWrite: false })
  );
  exteriorWorldGroup.add(skyDomeMesh);

  function crearTexturaCoronaSolar() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(128, 128, 6, 128, 128, 124);
    grd.addColorStop(0.0, 'rgba(255, 255, 240, 1.0)');
    grd.addColorStop(0.18, 'rgba(255, 238, 165, 0.85)');
    grd.addColorStop(0.45, 'rgba(255, 195, 90, 0.32)');
    grd.addColorStop(1.0, 'rgba(255, 160, 50, 0.0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function crearTexturaLunaRealista() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#e2e8f0';
    g.fillRect(0, 0, 256, 256);
    const maria = [[85, 95, 42, 32], [155, 110, 48, 36], [115, 155, 38, 28], [65, 150, 26, 22]];
    maria.forEach(([x, y, rx, ry]) => {
      const mg = g.createRadialGradient(x, y, 4, x, y, rx);
      mg.addColorStop(0, 'rgba(100, 116, 139, 0.55)');
      mg.addColorStop(1, 'rgba(148, 163, 184, 0.0)');
      g.fillStyle = mg;
      g.beginPath(); g.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2); g.fill();
    });
    const craters = [[52, 62, 11], [190, 74, 14], [132, 68, 9], [176, 168, 16], [92, 192, 12], [140, 125, 8], [72, 120, 7]];
    craters.forEach(([cx, cy, r]) => {
      g.fillStyle = 'rgba(71, 85, 105, 0.42)';
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(248, 250, 252, 0.65)';
      g.lineWidth = 1.5;
      g.beginPath(); g.arc(cx - 1, cy - 1, r, 0, Math.PI * 2); g.stroke();
    });
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  const celestialGroup = new THREE.Group();
  exteriorWorldGroup.add(celestialGroup);
  const sunSphereMesh = new THREE.Group();
  const sunCoreDisc = new THREE.Mesh(
    new THREE.SphereGeometry(11, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false })
  );
  const sunCoronaSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: crearTexturaCoronaSolar(), color: 0xffe082, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
  );
  sunCoronaSprite.scale.set(95, 95, 1);
  sunSphereMesh.add(sunCoreDisc, sunCoronaSprite);
  celestialGroup.add(sunSphereMesh);

  // Luna exactamente a la misma distancia lejana que el Sol (radio ~470m, esfera radio 10.5)
  const moonSphereMesh = new THREE.Group();
  const moonCore = new THREE.Mesh(
    new THREE.SphereGeometry(10.5, 28, 24),
    new THREE.MeshBasicMaterial({ map: crearTexturaLunaRealista(), color: 0xf8fafc, fog: false })
  );
  const moonGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: crearTexturaCoronaSolar(), color: 0xbae6fd, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
  );
  moonGlow.scale.set(68, 68, 1);
  moonSphereMesh.add(moonCore, moonGlow);
  celestialGroup.add(moonSphereMesh);

  const cloudsGroup = new THREE.Group();
  exteriorWorldGroup.add(cloudsGroup);
  const matCloud3D = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.92, metalness: 0.0, emissive: 0xdbeafe, emissiveIntensity: 0.22
  });
  const cloudClusters = [];
  (function crearNubesVolumetricas3D() {
    for (let i = 0; i < 24; i++) {
      const cg = new THREE.Group();
      const puffs = 4 + (i % 4);
      for (let p = 0; p < puffs; p++) {
        const rad = 4.2 + ((p * 1.7 + i) % 3.8);
        const puff = new THREE.Mesh(new THREE.SphereGeometry(rad, 12, 10), matCloud3D);
        puff.position.set((p - puffs * 0.5) * 4.6, ((p % 2) * 1.4), ((p * 2.3) % 3.2) - 1.6);
        puff.scale.set(1.35, 0.62, 1.05);
        cg.add(puff);
      }
      const ang = (i / 24) * Math.PI * 2;
      const dist = 75 + (i % 4) * 58;
      cg.position.set(Math.cos(ang) * dist, 46 + (i % 5) * 8, Math.sin(ang) * dist);
      cg.rotation.y = (i * 0.7);
      cloudsGroup.add(cg);
      cloudClusters.push({ mesh: cg, speed: 0.65 + (i % 5) * 0.22, idx: i });
    }
  })();

  // Avenida y Calle Hiperrealista en el Exterior (Asfalto, aceras con bordillo, paso de cebra, farolas con conos de luz, hidrantes, bancas y autos deportivos 3D)
  const streetLampBulbs = [];
  const streetLights3D = [];
  (function poblarCalleYJardinExteriorHiperrealista() {
    const matTrunk = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.88 });
    const matLeaves1 = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.70 });
    const matLeaves2 = new THREE.MeshStandardMaterial({ color: 0x43a047, roughness: 0.65 });
    const matHedge = new THREE.MeshStandardMaterial({ color: 0x388e3c, roughness: 0.76 });
    const matPole = new THREE.MeshStandardMaterial({ color: 0x1e2430, metalness: 0.85, roughness: 0.25 });
    const matWalkway = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.68 });
    const matAsphalt = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.82, metalness: 0.08 });
    const matCurb = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.60 });
    const matYellowLine = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const matWhiteLine = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

    // Avenida principal de asfalto frente al edificio (z = 25..37) + aceras norte y sur + paso peatonal
    const roadMesh = new THREE.Mesh(new THREE.BoxGeometry(280, 0.06, 12.0), matAsphalt);
    roadMesh.position.set(0, 0.01, 31.0);
    roadMesh.receiveShadow = true;
    const sidewalkNorth = new THREE.Mesh(new THREE.BoxGeometry(280, 0.14, 3.2), matWalkway);
    sidewalkNorth.position.set(0, 0.07, 23.4);
    sidewalkNorth.receiveShadow = true;
    const sidewalkSouth = new THREE.Mesh(new THREE.BoxGeometry(280, 0.14, 3.2), matWalkway);
    sidewalkSouth.position.set(0, 0.07, 38.6);
    sidewalkSouth.receiveShadow = true;
    const curbN = new THREE.Mesh(new THREE.BoxGeometry(280, 0.18, 0.24), matCurb);
    curbN.position.set(0, 0.09, 25.0);
    const curbS = curbN.clone(); curbS.position.z = 37.0;
    const entryWalkway = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 15.5), matWalkway);
    entryWalkway.position.set(0, 0.04, 14.5);
    entryWalkway.receiveShadow = true;
    exteriorWorldGroup.add(roadMesh, sidewalkNorth, sidewalkSouth, curbN, curbS, entryWalkway);

    // Líneas amarillas discontinuas centrales y paso de cebra peatonal frente a la entrada
    for (let lx = -125; lx <= 125; lx += 8) {
      if (Math.abs(lx) < 6) continue;
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.22), matYellowLine);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(lx, 0.045, 31.0);
      exteriorWorldGroup.add(dash);
    }
    for (let cz = 25.8; cz <= 36.2; cz += 1.2) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.55), matWhiteLine);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(0, 0.046, cz);
      exteriorWorldGroup.add(stripe);
    }

    // 3 Autos Deportivos / Ejecutivos 3D estacionados en la avenida
    function crearAutoDeportivo3D(x, z, rotY, hexBody) {
      const car = new THREE.Group();
      car.position.set(x, 0.04, z);
      car.rotation.y = rotY;
      const matCarBody = new THREE.MeshStandardMaterial({ color: hexBody, roughness: 0.16, metalness: 0.82 });
      const matCarGlass = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.92 });
      const matWheel = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.7 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.68, 1.92), matCarBody);
      chassis.position.y = 0.52; chassis.castShadow = true; chassis.receiveShadow = true;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.54, 1.62), matCarGlass);
      cabin.position.set(-0.2, 1.05, 0); cabin.castShadow = true;
      const headL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.38), matWhiteLine);
      headL.position.set(2.21, 0.58, 0.65);
      const headR = headL.clone(); headR.position.z = -0.65;
      const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 1.72), new THREE.MeshBasicMaterial({ color: 0xff2a2a }));
      tailLight.position.set(-2.21, 0.62, 0);
      [[-1.35, 0.96], [1.35, 0.96], [-1.35, -0.96], [1.35, -0.96]].forEach(([wx, wz]) => {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 16), matWheel);
        wh.rotation.x = Math.PI / 2;
        wh.position.set(wx, 0.36, wz);
        wh.castShadow = true;
        car.add(wh);
      });
      car.add(chassis, cabin, headL, headR, tailLight);
      exteriorWorldGroup.add(car);
    }
    crearAutoDeportivo3D(-14.5, 27.6, 0, 0xdc2626);
    crearAutoDeportivo3D( 16.5, 27.6, 0, 0x38bdf8);
    crearAutoDeportivo3D(-28.0, 34.4, Math.PI, 0xfacc15);

    [[-6.5, 10.5, 6.2, 0.9], [6.5, 10.5, 6.2, 0.9], [-12.5, 0, 0.9, 15.5], [12.5, 0, 0.9, 15.5]].forEach(([hx, hz, hw, hd]) => {
      const hedge = new THREE.Mesh(new THREE.BoxGeometry(hw, 1.05, hd), matHedge);
      hedge.position.set(hx, 0.52, hz);
      hedge.castShadow = true; hedge.receiveShadow = true;
      exteriorWorldGroup.add(hedge);
    });

    // Farolas urbanas dobles a lo largo de la avenida con luz cálida y sombras
    [-44, -22, -7, 7, 22, 44].forEach((lx, idx) => {
      [23.2, 38.8].forEach((lz, sideIdx) => {
        const lamp = new THREE.Group();
        lamp.position.set(lx, 0, lz);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 5.8, 10), matPole);
        pole.position.y = 2.9; pole.castShadow = true;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 1.35), matPole);
        arm.position.set(0, 5.75, sideIdx === 0 ? 0.55 : -0.55);
        const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.52), bulbMat);
        head.position.set(0, 5.68, sideIdx === 0 ? 1.10 : -1.10);
        lamp.add(pole, arm, head);
        exteriorWorldGroup.add(lamp);
        streetLampBulbs.push(bulbMat);
        if (sideIdx === 0 && idx % 2 === 0) {
          const pLight = new THREE.PointLight(0xffcf75, 0.95, 28, 1.5);
          pLight.position.set(lx, 5.2, lz + 1.1);
          exteriorWorldGroup.add(pLight);
          streetLights3D.push(pLight);
        }
      });
    });

    const coords = [
      [-15, 14], [15, 14], [-16, -14], [16, -14],
      [-26, 15], [26, 15], [-18, 44], [18, 44],
      [-48, 16], [48, 16], [-48, -16], [48, -16],
      [-28, 50], [28, 50], [0, 54], [36, 46],
      [-32, 4], [32, 4], [-58, 48], [58, 48],
      [-56, -42], [56, -42], [0, -48], [-18, -36],
      [20, -36], [-75, 12], [75, 12], [-70, -25], [70, -25]
    ];
    coords.forEach(([tx, tz], i) => {
      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);
      const scaleT = 0.85 + (i % 4) * 0.22;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scaleT, 0.36 * scaleT, 2.4 * scaleT, 8), matTrunk);
      tr.position.y = 1.2 * scaleT;
      tr.castShadow = true; tr.receiveShadow = true;
      if (i % 2 === 0) {
        const crMain = new THREE.Mesh(new THREE.SphereGeometry(1.95 * scaleT, 12, 10), matLeaves2);
        crMain.position.y = 3.4 * scaleT;
        crMain.castShadow = true; crMain.receiveShadow = true;
        const crSide1 = new THREE.Mesh(new THREE.SphereGeometry(1.35 * scaleT, 10, 8), matLeaves1);
        crSide1.position.set(0.9 * scaleT, 3.0 * scaleT, 0.5 * scaleT);
        crSide1.castShadow = true;
        const crSide2 = new THREE.Mesh(new THREE.SphereGeometry(1.4 * scaleT, 10, 8), matLeaves1);
        crSide2.position.set(-0.85 * scaleT, 3.1 * scaleT, -0.6 * scaleT);
        crSide2.castShadow = true;
        tree.add(tr, crMain, crSide1, crSide2);
      } else {
        const cr1 = new THREE.Mesh(new THREE.ConeGeometry(1.85 * scaleT, 3.4 * scaleT, 9), matLeaves1);
        cr1.position.y = 3.2 * scaleT;
        cr1.castShadow = true; cr1.receiveShadow = true;
        const cr2 = new THREE.Mesh(new THREE.ConeGeometry(1.38 * scaleT, 2.7 * scaleT, 9), matLeaves2);
        cr2.position.y = 4.6 * scaleT;
        cr2.castShadow = true;
        tree.add(tr, cr1, cr2);
      }
      exteriorWorldGroup.add(tree);
      arbolesAnimados.push(tree);
    });
  })();

  /* ---------- Ciclo Solar Exhaustivo (Sombras y Luces en Todos los Horarios, Reloj Solo Hora, Estrellas Diminutas y Clima de Nubes Variable) ---------- */
  let ultimoMinutoSolar = -1;
  let ultimoModoSolar = '';

  function pintarGradienteCielo(topHex, midHex, botHex, conEstrellas) {
    const grd = skyCtx.createLinearGradient(0, 0, 0, 1024);
    grd.addColorStop(0.0, topHex);
    grd.addColorStop(0.54, midHex);
    grd.addColorStop(1.0, botHex);
    skyCtx.fillStyle = grd;
    skyCtx.fillRect(0, 0, 1024, 1024);

    if (conEstrellas) {
      // 360 estrellas puntuales muy pequeñas y nítidas (radio 0.45..0.95px)
      for (let i = 0; i < 360; i++) {
        const sx = 16 + ((i * 293) % 992);
        const sy = 90 + ((i * 179) % 440);
        const rad = (i % 7 === 0) ? 0.95 : ((i % 3 === 0) ? 0.70 : 0.48);
        const alpha = 0.45 + ((i * 31) % 55) * 0.01;
        skyCtx.fillStyle = (i % 5 === 0) ? `rgba(186, 230, 253, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
        skyCtx.beginPath();
        skyCtx.arc(sx, sy, rad, 0, Math.PI * 2);
        skyCtx.fill();
      }
    }
    skyDomeTex.needsUpdate = true;
  }

  function actualizarCicloSolarTiempoReal(forzar) {
    const ahora = new Date();
    const minDelDia = ahora.getHours() * 60 + ahora.getMinutes();
    const modoCfg = ESC.modoFondo || 'tiempo-real';
    if (!forzar && minDelDia === ultimoMinutoSolar && modoCfg === ultimoModoSolar) return;
    ultimoMinutoSolar = minDelDia;
    ultimoModoSolar = modoCfg;

    const hh = String(ahora.getHours()).padStart(2, '0');
    const mm = String(ahora.getMinutes()).padStart(2, '0');
    const horaDecimal = ahora.getHours() + ahora.getMinutes() / 60;

    let fase = 'dia';
    if (modoCfg === 'tiempo-real') {
      if (horaDecimal >= 5.5 && horaDecimal < 8.0) fase = 'amanecer';
      else if (horaDecimal >= 8.0 && horaDecimal < 11.5) fase = 'dia';
      else if (horaDecimal >= 11.5 && horaDecimal < 15.5) fase = 'mediodia';
      else if (horaDecimal >= 15.5 && horaDecimal < 18.75) fase = 'tarde';
      else fase = 'noche';
    } else if (modoCfg === 'amanecer' || modoCfg === 'dia' || modoCfg === 'mediodia' || modoCfg === 'tarde' || modoCfg === 'noche') {
      fase = modoCfg;
    } else if (modoCfg === 'loft-vacio') {
      fase = 'noche';
    } else {
      fase = 'tarde';
    }

    let skyTop = '#1e88e5', skyMid = '#64b5f6', skyBot = '#bbdefb';
    let fogHex = 0x7ec8f8;
    let sunCol = 0xfff6d6, sunInt = 1.65;
    let hemiSky = 0xb3e5fc, hemiGnd = 0x3b6e38, hemiInt = 0.95;
    let sunPos = [-280, 275, -260];
    let moonPos = [-280, 225, -290]; // Exactamente igual de lejos que el Sol (~460m)
    let moonVis = false, sunVis = true;
    let cloudHex = 0xffffff, cloudEmissive = 0xdbeafe;
    let glassHex = 0x90caf9, winTintHex = 0xdbeafe;

    if (fase === 'amanecer') {
      skyTop = '#2c5aa0'; skyMid = '#f0946d'; skyBot = '#ffd89b';
      fogHex = 0xe8a582;
      sunCol = 0xffb36b; sunInt = 1.50;
      hemiSky = 0xffccaa; hemiGnd = 0x385233; hemiInt = 0.88;
      sunPos = [-360, 135, -280];
      cloudHex = 0xffe4d6; cloudEmissive = 0xfca5a5;
      glassHex = 0xffcc99; winTintHex = 0xffd8b8;
    } else if (fase === 'dia') {
      skyTop = '#1565c0'; skyMid = '#42a5f5'; skyBot = '#b3e5fc';
      fogHex = 0x8cd3ff;
      sunCol = 0xfff8e7; sunInt = 1.78;
      hemiSky = 0xc5e8ff; hemiGnd = 0x3d7038; hemiInt = 1.02;
      sunPos = [-280, 275, -260];
      cloudHex = 0xffffff; cloudEmissive = 0xe0f2fe;
      glassHex = 0xb3e5fc; winTintHex = 0xe0f2fe;
    } else if (fase === 'mediodia') {
      skyTop = '#0d47a1'; skyMid = '#29b6f6'; skyBot = '#e1f5fe';
      fogHex = 0x9be2ff;
      sunCol = 0xffffff; sunInt = 1.95;
      hemiSky = 0xe1f5fe; hemiGnd = 0x45803f; hemiInt = 1.12;
      sunPos = [-85, 365, -290];
      cloudHex = 0xffffff; cloudEmissive = 0xf0f9ff;
      glassHex = 0xe1f5fe; winTintHex = 0xffffff;
    } else if (fase === 'tarde') {
      skyTop = '#243b6b'; skyMid = '#d96b43'; skyBot = '#f7b267';
      fogHex = 0xd98a5f;
      sunCol = 0xff9e58; sunInt = 1.62;
      hemiSky = 0xfab182; hemiGnd = 0x362c26; hemiInt = 0.86;
      sunPos = [340, 145, -310];
      cloudHex = 0xffedd5; cloudEmissive = 0xfdba74;
      glassHex = 0xffd2a6; winTintHex = 0xffcba4;
    } else {
      skyTop = '#03060f'; skyMid = '#081124'; skyBot = '#11203d';
      fogHex = 0x081122;
      sunCol = 0x93c5fd; sunInt = 0.82;
      hemiSky = 0x3b5998; hemiGnd = 0x111722; hemiInt = 0.62;
      sunPos = [-280, 225, -290];
      sunVis = false; moonVis = true;
      cloudHex = 0x475569; cloudEmissive = 0x1e293b;
      glassHex = 0x60a5fa; winTintHex = 0x93c5fd;
    }

    pintarGradienteCielo(skyTop, skyMid, skyBot, fase === 'noche');
    sunSphereMesh.visible = sunVis;
    moonSphereMesh.visible = moonVis;
    sunSphereMesh.position.set(sunPos[0], sunPos[1], sunPos[2]);
    moonSphereMesh.position.set(moonPos[0], moonPos[1], moonPos[2]);

    // Variación realista de nubes (no todas las noches ni todos los días tienen la misma nubosidad)
    const clima = ESC.climaNubes || 'variable';
    let ratioNubes = 0.65;
    if (clima === 'despejado') ratioNubes = 0.0;
    else if (clima === 'nublado') ratioNubes = 1.0;
    else {
      const seedHora = (ahora.getHours() * 7 + ahora.getDate() * 13 + (fase === 'noche' ? 5 : 2)) % 10;
      ratioNubes = seedHora < 3 ? 0.0 : (seedHora < 7 ? 0.45 : 0.85);
    }
    cloudClusters.forEach(c => {
      c.mesh.visible = (c.idx / cloudClusters.length) < ratioNubes;
    });

    matCloud3D.color.setHex(cloudHex);
    matCloud3D.emissive.setHex(cloudEmissive);

    // Sombras y luces calibradas exhaustivamente en interior y exterior para todos los horarios
    sunLight.color.setHex(sunCol);
    sunLight.intensity = sunInt;
    if (modoMundo === 'interior') {
      ajustarSombrasSol();
    } else {
      dirSolExterior.set(sunPos[0] * 0.22, Math.max(28.0, sunPos[1] * 0.26), sunPos[2] * 0.22).normalize();
    }
    streetLights3D.forEach(pl => {
      pl.intensity = (fase === 'noche' || fase === 'tarde' || fase === 'amanecer') ? 1.25 : 0.15;
    });

    hemiLight.color.setHex(hemiSky);
    hemiLight.groundColor.setHex(hemiGnd);
    hemiLight.intensity = hemiInt;

    if (modoMundo === 'exterior') {
      scene.background.setStyle(skyMid);
      scene.fog.color.setHex(fogHex);
      scene.fog.density = 0.0022;   // bruma atmosférica: da profundidad al exterior
    } else {
      const intBg = (fase === 'noche') ? 0x080b12 : (fase === 'tarde' ? 0x16131c : 0x162234);
      scene.background.setHex(intBg);
      scene.fog.color.setHex(intBg);
      scene.fog.density = 0.0040;
    }

    windowGlassMats.forEach(m => { m.color.setHex(glassHex); });
    windowSkyPlanes.forEach(p => {
      p.material.map = (fase === 'tarde') ? texCitySunset : skyDomeTex;
      p.material.color.setHex(winTintHex);
      p.material.needsUpdate = true;
    });

    // El reloj superior muestra ÚNICAMENTE la hora (ej. 01:58) sin texto adicional
    textoCicloSolarBadge = `${hh}:${mm}`;
    const badgeEl = $('badgeEscena');
    if (badgeEl) badgeEl.textContent = textoCicloSolarBadge;
  }

  function aplicarTamanoSala3D(escala) {
    const sc = Math.max(1.0, Math.min(2.2, Number(escala) || Number(ESC.tamanoSala) || 1.35));
    ESC.tamanoSala = sc;
    roomShellGroup.scale.set(sc, 1, sc);
    northWallDecorGroup.position.z = -(sc - 1.0) * 6.62;
    eastWallShelvesGroup.position.x = (sc - 1.0) * 8.95;
    if (typeof ajustarSombrasSol === 'function') ajustarSombrasSol();
  }
  aplicarTamanoSala3D(ESC.tamanoSala || 1.35);

  function aplicarColoresEscenaEnVivo() {
    const c = COL();
    document.documentElement.style.setProperty('--acento', c.acento || '#d97757');

    const wallHex = c.ladrillo || '#4a2a22';
    const newWallTex = crearTexturaParedEstilo(wallHex, ESC.estiloPared || 'ladrillo');
    matBrick.map = newWallTex;
    matBrick.bumpMap = (ESC.estiloPared === 'lisa') ? null : newWallTex;
    matBrick.bumpScale = (ESC.estiloPared === 'lisa') ? 0.0 : 0.028;
    matBrick.roughness = (ESC.estiloPared === 'marmol') ? 0.28 : (ESC.estiloPared === 'lisa' ? 0.62 : 0.80);
    // Color de pared exacto: la textura ya trae el color elegido, así que se muestra por emisión (igual que el color de los objetos)
    // y la luz solo aporta relieve. Antes la luz y el tonemapping la oscurecían y un blanco no llegaba a ser el blanco de los objetos.
    newWallTex.encoding = THREE.sRGBEncoding;
    newWallTex.needsUpdate = true;
    matBrick.color.setRGB(0.2, 0.2, 0.2);
    matBrick.emissive = new THREE.Color(0xffffff);
    matBrick.emissiveMap = newWallTex;
    matBrick.emissiveIntensity = 0.85;
    matBrick.toneMapped = false;
    matBrick.needsUpdate = true;

    rodapieGroup.visible = (ESC.efectos.mostrarRodapie !== false);
    pintarExacto(matRodapie, colorExacto(ESC.colorRodapie || '#151821'), false);
    matRodapie.needsUpdate = true;

    // Alfombras (centro y borde) y escritorios personalizables en vivo
    if (matAlfombraCentro) pintarExacto(matAlfombraCentro, colorExacto(ESC.colorAlfombraCentro || '#151821'), false);
    if (matAlfombraBorde) pintarExacto(matAlfombraBorde, colorExacto(ESC.colorAlfombraBorde || '#565d6b'), false);
    const colEsc = colorExacto(ESC.colorEscritorios || '#242936');
    deskSurfaceMats.forEach(m => pintarExacto(m, colEsc, false));

    const newFloorTex = crearTexturaPiso(c.piso, ESC.estiloPiso || 'porcelanato_oscuro');
    matFloor.map = newFloorTex;
    matFloor.roughness = (ESC.estiloPiso === 'marmol_imperial') ? 0.18 : (ESC.estiloPiso === 'parquet_roble' ? 0.36 : 0.28);
    matFloor.metalness = (ESC.estiloPiso === 'marmol_imperial') ? 0.22 : 0.14;
    matFloor.needsUpdate = true;

    neonTubes3D.forEach(t => {
      const hex = (t.userData.rolCol === 'neon1') ? (c.neon1 || '#ff3fa4') : (c.neon2 || '#35d6ff');
      t.material.color.set(hex);
    });
    if (typeof swNeonR !== 'undefined' && swNeonR.material) swNeonR.material.color.set(c.neon1 || '#ff3fa4');
    if (typeof swNeonL !== 'undefined' && swNeonL.material) swNeonL.material.color.set(c.neon2 || '#35d6ff');

    aplicarDisenoMesaCentral3D(ESC.disenoMesaCentral || 'tactica_cali', ESC.colorLuzMesa || c.neon2 || '#35d6ff');
    construirHologramaMesa3D(ESC.estiloHolograma || 'ciudad_gta');

    if (ESC.luces && ESC.luces.length >= 5) {
      ESC.luces[0].color = c.neon1 || '#ff3fa4';
      ESC.luces[2].color = ESC.colorLuzMesa || c.neon2 || '#35d6ff';
      ESC.luces[4].color = c.neon2 || '#35d6ff';
      reconstruirLuces3D();
    }

    actualizarTexturaHeaderPizarra();
    if (headerBoardMesh && headerBoardMesh.material) {
      headerBoardMesh.material.map = pizarraHeaderTex;
      headerBoardMesh.material.needsUpdate = true;
    }
    actualizarCicloSolarTiempoReal(true);
    actualizarPantallas3D(performance.now());
    actualizarVideoSmartTV(performance.now());
    // La puerta se construye al iniciar con valores por defecto: si lo guardado es distinto (carga desde BD), se reconstruye
    if (((ESC.estiloPuerta || 'madera_clasica') + '|' + (ESC.colorPuerta || '#7c4a2d')) !== puertaConstruidaKey) {
      construirPuertaSalida3D(ESC.estiloPuerta, ESC.colorPuerta);
    }
    // Los colores por objeto (clic derecho → Modificar color) mandan sobre el color global de escritorios y sobre lo que se reconstruyó arriba (holograma)
    if (ESC.coloresObjetos) {
      Object.entries(ESC.coloresObjetos).forEach(([oid, hex]) => aplicarColorAObjeto3D(oid, hex, true));
    }
    actualizarHUD();
  }

  function actualizarVisibilidadColumnasOficina() {
    const vis = (ESC.efectos.mostrarColumnas !== false);
    officeColumnsMeshes.forEach(col => {
      const colId = col.userData && col.userData.sceneObjId;
      const indOculta = colId && ESC.objetosOcultos && ESC.objetosOcultos[colId];
      col.visible = vis && !indOculta;
    });
    neonTubes3D.forEach(t => { t.visible = vis; });
    if (typeof swNeonL !== 'undefined') swNeonL.visible = vis;
    if (typeof swNeonR !== 'undefined') swNeonR.visible = vis;

    const btnC = $('bToggleColumnas');
    if (btnC) {
      btnC.classList.toggle('act', vis);
      btnC.textContent = vis ? '🏛️ Columnas: Sí' : '🏛️ Columnas: No';
    }
    const chkC = $('chkVisColumnas');
    if (chkC) chkC.checked = vis;
  }

  function actualizarVisibilidadObjetosSala() {
    const esSedePrincipal = (idEdificioActivo === 'ed_sede');
    headquartersFurnitureList.forEach(obj => {
      const oid = obj.userData && obj.userData.sceneObjId;
      const ocultoManual = oid && ESC.objetosOcultos && ESC.objetosOcultos[oid];
      obj.visible = esSedePrincipal && !ocultoManual;
    });
    if (holoGroup) {
      holoGroup.visible = esSedePrincipal && !!ESC.efectos.holoMesa && !(ESC.objetosOcultos && ESC.objetosOcultos['holograma_mesa']) && !(ESC.objetosOcultos && ESC.objetosOcultos['mesa_central']);
    }
    customAddedPropsGroup.children.forEach(ch => {
      const edProp = ch.userData.buildingId || 'ed_sede';
      const oid = ch.userData.sceneObjId;
      const oculto = oid && ESC.objetosOcultos && ESC.objetosOcultos[oid];
      ch.visible = (edProp === idEdificioActivo) && !oculto;
    });
    rodapieGroup.visible = (ESC.efectos.mostrarRodapie !== false);
    actualizarVisibilidadColumnasOficina();
  }

  /* ---------- Arquitectura Exterior 3D Hiperrealista (SIN dividir ninguna ventana por la mitad ni tapar la ventana sobre la entrada en ningún edificio) ---------- */
  function construirMallaEdificioExterior(ed) {
    const g = new THREE.Group();
    g.position.set(ed.x || 0, 0, ed.z || 0);
    g.rotation.y = ed.rotY || 0;
    g.userData.buildingId = ed.id;

    const pisos = Math.max(1, Math.min(14, Number(ed.pisos) || 2));
    const colAcento = new THREE.Color(ed.color || '#35d6ff');
    const esSede = (ed.id === 'ed_sede');
    const w = esSede ? 19.2 : (ed.tipo === 'torre' ? 14.8 : (ed.tipo === 'casa' ? 12.2 : 16.0));
    const d = esSede ? 15.8 : (ed.tipo === 'torre' ? 14.8 : (ed.tipo === 'casa' ? 10.8 : 14.0));
    const h = esSede ? 6.4  : pisos * 3.5;

    const matFacade = esSede
      ? matBrick
      : new THREE.MeshStandardMaterial({
          color: ed.tipo === 'torre' ? 0x1e293b : (ed.tipo === 'casa' ? 0xd6c7b8 : 0x27303f),
          roughness: ed.tipo === 'torre' ? 0.28 : 0.64,
          metalness: ed.tipo === 'torre' ? 0.62 : 0.18
        });
    const matSteelBeam = new THREE.MeshStandardMaterial({ color: 0x181f2c, roughness: 0.32, metalness: 0.80 });
    const matConcreteTrim = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.62, metalness: 0.18 });

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.45, d + 0.8), matConcreteTrim);
    plinth.position.y = 0.225;
    plinth.castShadow = true; plinth.receiveShadow = true;
    plinth.userData.buildingId = ed.id;
    g.add(plinth);
    clickableBuildingMeshes.push(plinth);

    const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matFacade);
    bodyMesh.position.y = h / 2 + 0.2;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    bodyMesh.userData.buildingId = ed.id;
    g.add(bodyMesh);
    clickableBuildingMeshes.push(bodyMesh);

    // Pilastras estructurales exteriores SIEMPRE en número PAR (4 pilastras: esquinas y tercios laterales), NUNCA en x=0 para no tapar ni dividir jamás la ventana sobre la entrada
    const pilXCoords = [-w / 2, -w * 0.20, w * 0.20, w / 2];
    pilXCoords.forEach(xPos => {
      [-d / 2 - 0.08, d / 2 + 0.08].forEach(zPos => {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.38, h + 0.3, 0.26), matSteelBeam);
        pil.position.set(xPos, h / 2 + 0.2, zPos);
        pil.castShadow = true;
        g.add(pil);
      });
    });
    for (let lv = 1; lv <= (esSede ? 2 : pisos); lv++) {
      const by = (lv / (esSede ? 2 : pisos)) * h + 0.2;
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.22, d + 0.36), matSteelBeam);
      cornice.position.y = by;
      g.add(cornice);
    }

    // Ventanales panorámicos limpios (SIN barra vertical que los divida a la mitad y alineados en los 3 vanos libres entre pilastras: -w*0.35, 0, +w*0.35)
    const matWinGlass = new THREE.MeshStandardMaterial({
      color: esSede ? 0xffc078 : colAcento,
      emissive: esSede ? 0xd97757 : colAcento,
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.85
    });
    const rows = esSede ? 2 : pisos;
    const bayPositionsX = [-w * 0.35, 0, w * 0.35];
    for (let r = 0; r < rows; r++) {
      const wy = 1.85 + r * (h / rows);
      if (wy > h - 0.6) continue;
      bayPositionsX.forEach(wx => {
        [-d / 2 - 0.06, d / 2 + 0.06].forEach((wz, sideIdx) => {
          if (r === 0 && Math.abs(wx) < 0.5 && sideIdx === 1) return; // Vano de la entrada principal en planta baja frontal
          const wFrame = new THREE.Mesh(new THREE.BoxGeometry(2.10, 1.44, 0.14), matSteelBeam);
          wFrame.position.set(wx, wy, wz);
          const wPane = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.26, 0.16), matWinGlass);
          wPane.position.set(wx, wy, wz);
          const wSill = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.09, 0.26), matConcreteTrim);
          wSill.position.set(wx, wy - 0.72, wz);
          g.add(wFrame, wPane, wSill);
        });
      });
    }

    const steps = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 1.4), matConcreteTrim);
    steps.position.set(0, 0.14, d / 2 + 0.65);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 1.8), matSteelBeam);
    canopy.position.set(0, 3.15, d / 2 + 0.82);
    canopy.castShadow = true;
    [-1.85, 1.85].forEach(cx => {
      const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 3.0, 12), matChrome);
      pCol.position.set(cx, 1.6, d / 2 + 1.45);
      pCol.castShadow = true;
      g.add(pCol);
    });
    const porch = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.9, 0.45), matSteelBeam);
    porch.position.set(0, 1.6, d / 2 + 0.18);
    porch.userData.buildingId = ed.id;
    const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.45), new THREE.MeshBasicMaterial({ color: colAcento }));
    doorGlow.position.set(0, 1.5, d / 2 + 0.42);
    doorGlow.userData.buildingId = ed.id;
    g.add(steps, canopy, porch, doorGlow);
    clickableBuildingMeshes.push(porch, doorGlow, canopy);

    const roofY = h + 0.2;
    const parapetH = 0.65;
    [
      [0, roofY + parapetH / 2,  d / 2 - 0.18, w, parapetH, 0.36],
      [0, roofY + parapetH / 2, -d / 2 + 0.18, w, parapetH, 0.36],
      [-w / 2 + 0.18, roofY + parapetH / 2, 0, 0.36, parapetH, d],
      [ w / 2 - 0.18, roofY + parapetH / 2, 0, 0.36, parapetH, d]
    ].forEach(([px, py, pz, pw, ph, pd]) => {
      const pWall = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), matConcreteTrim);
      pWall.position.set(px, py, pz);
      pWall.castShadow = true;
      g.add(pWall);
    });

    const roofFloor = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.5, 0.16, d - 0.5),
      new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.85 })
    );
    roofFloor.position.y = roofY + 0.08;
    g.add(roofFloor);

    if (ed.tipo === 'casa') {
      const pitchedRoof = new THREE.Mesh(
        new THREE.ConeGeometry(Math.max(w, d) * 0.70, 3.0, 4),
        new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.72 })
      );
      pitchedRoof.position.y = roofY + 1.65;
      pitchedRoof.rotation.y = Math.PI / 4;
      pitchedRoof.castShadow = true;
      g.add(pitchedRoof);
    } else {
      const matHvac = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.6 });
      [[-w * 0.26, -d * 0.22], [-w * 0.10, -d * 0.22]].forEach(([hx, hz]) => {
        const hvacBox = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.05, 1.35), matHvac);
        hvacBox.position.set(hx, roofY + 0.62, hz);
        hvacBox.castShadow = true;
        const fanRing = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 16), matSteelBeam);
        fanRing.position.set(hx, roofY + 1.16, hz);
        g.add(hvacBox, fanRing);
      });

      const matSkylight = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.85 });
      [[-w * 0.20, d * 0.16], [w * 0.20, d * 0.16]].forEach(([sx, sz]) => {
        const skyFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.32, 1.9), matSteelBeam);
        skyFrame.position.set(sx, roofY + 0.24, sz);
        const skyGlass = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.36, 1.65), matSkylight);
        skyGlass.position.set(sx, roofY + 0.26, sz);
        g.add(skyFrame, skyGlass);
      });

      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 3.4, 8), matChrome);
      mast.position.set(w * 0.30, roofY + 1.7, -d * 0.26);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshBasicMaterial({ color: colAcento }));
      beacon.position.set(w * 0.30, roofY + 3.45, -d * 0.26);
      g.add(mast, beacon);
    }

    const neonRoof = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.56, 0.14, d + 0.56),
      new THREE.MeshBasicMaterial({ color: colAcento })
    );
    neonRoof.position.y = roofY + parapetH + 0.08;
    g.add(neonRoof);

    g.userData.topY = roofY + (ed.tipo === 'casa' ? 3.5 : 1.6);
    return g;
  }

  function reconstruirEdificiosExterior() {
    while (exteriorBuildingsGroup.children.length > 0) {
      exteriorBuildingsGroup.remove(exteriorBuildingsGroup.children[0]);
    }
    clickableBuildingMeshes.length = 0;
    if (MUNDO_LISTO) mundoMigrar();
    (ESC.edificiosExterior || []).forEach(ed => {
      const m = (MUNDO_LISTO && LUGARES_TIPOS[ed.tipo] && ed.id !== 'ed_sede') ? construirLugarPro(ed) : construirMallaEdificioExterior(ed);
      exteriorBuildingsGroup.add(m);
    });
    if (MUNDO_LISTO && !_urbanoConstruido) { _urbanoConstruido = true; try { construirUrbanismoMundo(); } catch (e) { console.error('urbanismo', e); } }
    if (exteriorProHooks) { exteriorProHooks.mejorarEdificios(); exteriorProHooks.reconstruirHierba(); }
    pintarListaEdificiosExterior();
    if (MUNDO_LISTO) { try { mundoReconstruirHosts(); } catch (e) { console.error('hosts', e); } }
  }

  function pintarListaEdificiosExterior() {
    const cont = $('listaEdificiosExt');
    if (!cont) return;
    cont.innerHTML = (ESC.edificiosExterior || []).map((ed, idx) => {
      const displayLbl = (ed.nombre && ed.nombre.trim()) ? ed.nombre.trim() : (ed.id === 'ed_sede' ? 'Sede Principal' : ((MUNDO_LISTO && LUGARES_TIPOS[ed.tipo]) ? LUGARES_TIPOS[ed.tipo].e + ' ' + LUGARES_TIPOS[ed.tipo].nombre : ('Edificio #' + (idx + 1) + ' (Sin nombre)')));
      return `
      <div class="ag-vis-row">
        <span style="display:flex;align-items:center;gap:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
          <i style="width:8px;height:8px;border-radius:50%;background:${esc(ed.color || '#35d6ff')};display:inline-block"></i>
          <b>${esc(displayLbl)}</b>
        </span>
        <span style="display:flex;gap:4px">
          <button data-entrar-ed="${esc(ed.id)}" class="p" style="padding:2px 6px;font-size:10px" title="Entrar a este edificio">🚪 Entrar</button>
          ${ed.fijo ? '' : `<button data-borrar-ed="${esc(ed.id)}" style="padding:2px 6px;font-size:10px;color:#ff453a" title="Demoler edificio">✕</button>`}
        </span>
      </div>`;
    }).join('');

    cont.querySelectorAll('button[data-entrar-ed]').forEach(b => {
      b.onclick = () => entrarAEdificio(b.dataset.entrarEd);
    });
    cont.querySelectorAll('button[data-borrar-ed]').forEach(b => {
      b.onclick = () => {
        const idB = b.dataset.borrarEd;
        ESC.edificiosExterior = (ESC.edificiosExterior || []).filter(x => x.id !== idB);
        if (idEdificioActivo === idB) idEdificioActivo = 'ed_sede';
        reconstruirEdificiosExterior();
        guardarEscenaDB();
        aviso('Edificio eliminado del terreno');
      };
    });
  }

  function cerrarPanelesDerechosExcepto(idActivo) {
    ['panel', 'panelEquipoVis', 'panelExteriorBuilder', 'panelVida'].forEach(idP => {
      const el = $(idP);
      if (el && idP !== idActivo) el.style.display = 'none';
    });
    if (idActivo !== 'panel' && editMode) {
      editMode = false;
      if ($('bEditar')) {
        $('bEditar').textContent = '✎ Editar diseño';
        $('bEditar').classList.remove('p');
      }
      if ($('bExport')) $('bExport').style.display = 'none';
      if ($('bReset')) $('bReset').style.display = 'none';
    }
  }

  function ajustarPosicionBarraSim() {
    const btnsEl = document.querySelector('.btns');
    const simEl = $('barraSim');
    if (btnsEl && simEl && simEl.style.display !== 'none') {
      const nextTop = Math.max(82, btnsEl.offsetTop + btnsEl.offsetHeight + 6);
      simEl.style.top = nextTop + 'px';
    }
  }

  function cambiarModoMundo(nuevoModo) {
    modoMundo = nuevoModo;
    const btnP = $('bPuertaExterior');
    const panelExt = $('panelExteriorBuilder');
    const btnSim = $('bSimular');
    const barraSim = $('barraSim');
    if ($('menuContextual3D')) $('menuContextual3D').style.display = 'none';
    if (typeof finalizarPrevisualizacionObjeto3D === 'function') finalizarPrevisualizacionObjeto3D(false);

    if (modoMundo === 'exterior') {
      loftGroup.visible = false;
      exteriorWorldGroup.visible = true;
      Object.values(charMeshes3D).forEach(r => { if (r && r.root) r.root.visible = false; });
      if (bossRig && bossRig.root) bossRig.root.visible = false;
      if (catRig && catRig.root) catRig.root.visible = false;

      if (barraSim) barraSim.style.display = 'none';
      if (btnSim) {
        btnSim.classList.remove('act');
        btnSim.disabled = true;
        btnSim.style.opacity = '0.45';
        btnSim.style.pointerEvents = 'none';
      }

      reconstruirEdificiosExterior();
      actualizarCicloSolarTiempoReal(true);
      camGoalTarget.set(0, 4.0, 0);
      goalDist = 56.0;
      goalPitch = 0.40;
      goalYaw = 0.52;
      if (btnP) {
        btnP.innerHTML = '🏢 Entrar a la oficina';
        btnP.style.borderColor = '#f0b94288';
        btnP.style.color = '#f0b942';
      }
      cerrarPanelesDerechosExcepto('panelExteriorBuilder');
      const abrirConstructor = false;   // el menú del exterior empieza cerrado (se abre desde 🧬 Mundo → Constructor)
      if (panelExt) panelExt.style.display = abrirConstructor ? 'block' : 'none';
      if ($('selVistaCam')) $('selVistaCam').value = 'exterior';
      aviso('🌳 Mundo exterior: toca un lugar para entrar, o usa 🚶 para caminar con tu avatar.');
      if (MUNDO_LISTO) mundoAlEntrarExterior();
    } else {
      loftGroup.visible = true;
      exteriorWorldGroup.visible = false;
      if (MUNDO_LISTO) mundoAlSalirExterior();
      if (panelExt) panelExt.style.display = 'none';
      modoColocarEnTerreno = false;
      if ($('bModoColocarTerreno')) $('bModoColocarTerreno').classList.remove('act');
      if (btnP) {
        btnP.innerHTML = '🚪 Salir al exterior';
        btnP.style.borderColor = '#3ddc9788';
        btnP.style.color = '#3ddc97';
      }

      if (btnSim) {
        const esSede = (idEdificioActivo === 'ed_sede');
        btnSim.disabled = !esSede;
        btnSim.style.opacity = esSede ? '1' : '0.45';
        btnSim.style.pointerEvents = esSede ? 'auto' : 'none';
        if (esSede) {
          if (barraSim) barraSim.style.display = 'flex';
          btnSim.classList.add('act');
          setTimeout(ajustarPosicionBarraSim, 30);
        } else if (barraSim) {
          barraSim.style.display = 'none';
          btnSim.classList.remove('act');
        }
      }

      if (vistaCamara === 'exterior') {
        vistaCamara = 'libre';
        if ($('selVistaCam')) $('selVistaCam').value = 'libre';
      }
      actualizarVisibilidadObjetosSala();
      actualizarCicloSolarTiempoReal(true);
      resetCamera3D();
    }
  }

  // 10 Diseños Predeterminados de Oficina para Edificios Nuevos / Vacíos
  const PLANTILLAS_OFICINA_10 = [
    { id: 'tpl_1', nombre: '1. 🚀 Agencia de Tráfico & Media Buying', desc: '4 estaciones de anuncios, mesa con pacas de $100 USD, sofá ejecutivo y servidor.', items: [['pc_estacion', -5.6, -1.6], ['pc_estacion', -5.6, 2.0], ['pc_estacion', 5.6, -1.6], ['pc_estacion', 5.6, 2.0], ['pacas', 0, 1.2], ['sofa', -4.2, -4.8], ['servidor', 4.8, -5.2]] },
    { id: 'tpl_2', nombre: '2. 🎬 Estudio de Edición & Streaming 4K', desc: '3 estaciones de postproducción, consola PS5, sofá lounge, nevera y luces neón.', items: [['pc_estacion', -5.2, -1.2], ['pc_estacion', -5.2, 2.2], ['pc_estacion', 5.2, 0.5], ['ps5_mesa', 0, -5.4], ['sofa', 0, -2.2], ['nevera', -6.8, -5.2], ['barra_luz_pared', 0, -6.5]] },
    { id: 'tpl_3', nombre: '3. 📈 Sala de Trading & Finanzas Wall St', desc: '6 terminales bursátiles en paralelo, 2 mesas de pacas de dinero y racks.', items: [['pc_estacion', -5.8, -2.2], ['pc_estacion', -5.8, 0.8], ['pc_estacion', -5.8, 3.8], ['pc_estacion', 5.8, -2.2], ['pc_estacion', 5.8, 0.8], ['pc_estacion', 5.8, 3.8], ['pacas', 0, -0.8], ['pacas', 0, 2.2]] },
    { id: 'tpl_4', nombre: '4. 🧠 Centro de Datos & Laboratorio IA', desc: '6 racks de servidores de alto rendimiento, 2 consolas de control y luces LED.', items: [['servidor', -4.8, -5.2], ['servidor', -3.2, -5.2], ['servidor', -1.6, -5.2], ['servidor', 1.6, -5.2], ['servidor', 3.2, -5.2], ['servidor', 4.8, -5.2], ['pc_estacion', -3.6, 1.2], ['pc_estacion', 3.6, 1.2]] },
    { id: 'tpl_5', nombre: '5. 💎 Penthouse Ejecutivo Millonario', desc: '3 sofás VIP, PlayStation 5, nevera French-Door, pacas de billetes y estación.', items: [['sofa', -3.6, -3.2], ['sofa', 3.6, -3.2], ['sofa', 0, 2.8], ['ps5_mesa', 0, -5.4], ['nevera', -6.8, -5.0], ['pacas', 0, -0.4], ['pc_estacion', 6.0, 2.0]] },
    { id: 'tpl_6', nombre: '6. ⚙️ Laboratorio de Automatización & Bots', desc: '4 estaciones técnicas, 3 racks de servidores, estanterías y pote de basura.', items: [['pc_estacion', -5.4, -1.6], ['pc_estacion', -5.4, 2.0], ['pc_estacion', 5.4, -1.6], ['pc_estacion', 5.4, 2.0], ['servidor', 0, -5.4], ['estante', -6.6, -4.8], ['estante', 6.6, -4.8], ['basura', -2.8, -4.8]] },
    { id: 'tpl_7', nombre: '7. 🤝 Sala de Juntas & Estrategia', desc: 'Mesa central financiera, 4 sofás ejecutivos en círculo, nevera y 2 estaciones.', items: [['pacas', 0, 0], ['sofa', -3.2, 0], ['sofa', 3.2, 0], ['sofa', 0, -3.2], ['sofa', 0, 3.2], ['nevera', -6.8, -5.2], ['pc_estacion', 6.2, -3.2]] },
    { id: 'tpl_8', nombre: '8. 🎨 Estudio Creativo Minimalista', desc: '2 estaciones amplias, sofá lounge, estantería de diseño y barras de luz LED.', items: [['pc_estacion', -4.8, 0.8], ['pc_estacion', 4.8, 0.8], ['sofa', 0, -3.6], ['estante', 6.4, -4.4], ['barra_luz_pared', -4.0, -6.5], ['barra_luz_pared', 4.0, -6.5]] },
    { id: 'tpl_9', nombre: '9. 🛡️ Bóveda de Operaciones Nocturna', desc: '4 mesas de pacas de $100 USD, 4 racks de servidores blindados y 2 estaciones.', items: [['pacas', -1.8, -1.2], ['pacas', 1.8, -1.2], ['pacas', -1.8, 1.8], ['pacas', 1.8, 1.8], ['servidor', -5.2, -5.2], ['servidor', 5.2, -5.2], ['pc_estacion', -6.0, 1.6], ['pc_estacion', 6.0, 1.6]] },
    { id: 'tpl_10', nombre: '10. 🎮 Lounge & Gaming Hub con Play 5', desc: '2 consolas PlayStation 5, 3 sofás lounge, nevera con bebidas y 2 PCs.', items: [['ps5_mesa', -2.4, -5.4], ['ps5_mesa', 2.4, -5.4], ['sofa', -2.4, -2.2], ['sofa', 2.4, -2.2], ['sofa', 0, 1.8], ['nevera', -6.8, -5.0], ['pc_estacion', -6.0, 2.2], ['pc_estacion', 6.0, 2.2]] }
  ];

  function limpiarObjetosDeEdificio(idEd) {
    const aBorrar = [];
    customAddedPropsGroup.children.forEach(ch => {
      if ((ch.userData.buildingId || 'ed_sede') === idEd) aBorrar.push(ch);
    });
    aBorrar.forEach(ch => {
      customAddedPropsGroup.remove(ch);
      if (ch.userData.sceneObjId) delete sceneObjectsRegistry[ch.userData.sceneObjId];
    });
  }

  function cargarPlantillaEnEdificio(idEd, tpl) {
    limpiarObjetosDeEdificio(idEd);
    if (tpl && tpl.items) {
      tpl.items.forEach(([tipo, x, z]) => {
        crearMallaObjetoExtra3D(tipo, x, z, true, idEd);
      });
    }
    if (!ESC.plantillasEdificios) ESC.plantillasEdificios = {};
    ESC.plantillasEdificios[idEd] = tpl ? tpl.id : 'vacia';
    actualizarVisibilidadObjetosSala();
    guardarEscenaDB();
  }

  function abrirModalPlantillasEdificio(ed) {
    const modal = $('modalPlantillasOficina');
    if (!modal) return;
    if ($('inpNombreEdificioModal')) $('inpNombreEdificioModal').value = ed.nombre || '';
    if ($('tituloModalPlantillas')) {
      $('tituloModalPlantillas').textContent = '🏢 Configurar Interior del Edificio' + (ed.nombre ? (' · ' + ed.nombre) : '');
    }
    const grid = $('gridPlantillasOficina');
    if (grid) {
      grid.innerHTML = PLANTILLAS_OFICINA_10.map(t => `
        <div class="tpl-card" data-tpl-id="${esc(t.id)}">
          <b>${esc(t.nombre)}</b>
          <small>${esc(t.desc)}</small>
        </div>
      `).join('');
      grid.querySelectorAll('.tpl-card').forEach(card => {
        card.onclick = () => {
          const tId = card.dataset.tplId;
          const tpl = PLANTILLAS_OFICINA_10.find(x => x.id === tId);
          if ($('inpNombreEdificioModal')) {
            ed.nombre = $('inpNombreEdificioModal').value.trim();
          }
          idEdificioActivo = ed.id;
          nombreOficinaActiva = (ed.nombre || tpl.nombre).toUpperCase();
          CFG.tituloPizarra = nombreOficinaActiva;
          modal.style.display = 'none';
          cambiarModoMundo('interior');
          cargarPlantillaEnEdificio(ed.id, tpl);
          actualizarHUD();
          aviso('🏢 Cargado: ' + tpl.nombre);
        };
      });
    }
    if ($('bPlantillaVaciaCero')) {
      $('bPlantillaVaciaCero').onclick = () => {
        if ($('inpNombreEdificioModal')) {
          ed.nombre = $('inpNombreEdificioModal').value.trim();
        }
        idEdificioActivo = ed.id;
        nombreOficinaActiva = (ed.nombre || 'OFICINA NUEVA').toUpperCase();
        CFG.tituloPizarra = nombreOficinaActiva;
        modal.style.display = 'none';
        cambiarModoMundo('interior');
        cargarPlantillaEnEdificio(ed.id, null);
        actualizarHUD();
        aviso('🏗️ Oficina iniciada desde cero (Clic derecho en el suelo para agregar objetos)');
      };
    }
    if ($('bCerrarModalPlantillas')) {
      $('bCerrarModalPlantillas').onclick = () => { modal.style.display = 'none'; };
    }
    modal.style.display = 'flex';
  }

  function entrarAEdificio(idEd) {
    const ed = (ESC.edificiosExterior || []).find(x => x.id === idEd);
    if (!ed || ed.id === 'ed_sede') {
      idEdificioActivo = 'ed_sede';
      nombreOficinaActiva = (ed && ed.nombre && ed.nombre.trim()) ? ed.nombre.toUpperCase() : 'OFICINA DE OPERACIONES';
      CFG.tituloPizarra = nombreOficinaActiva;
      actualizarTexturaHeaderPizarra();
      actualizarHUD();
      cambiarModoMundo('interior');
      return;
    }
    if (MUNDO_LISTO && LUGARES_TIPOS[ed.tipo]) { mundoEntrarLugar(ed); return; }
    abrirModalPlantillasEdificio(ed);
  }

  const DIALOGOS_MESA_CALI = [
    'Revisando pendientes.',
    'Sin novedades por mi lado.',
    'Esperando instrucciones de Joel.',
    'Todo en borrador hasta que Joel apruebe.'
  ];
  let charlaMesaActiva = { speakerId: null, listenerId: null, texto: '', until: 0 };

  function actualizarConversacionMesa(time) {
    if (modoMundo !== 'interior' || idEdificioActivo !== 'ed_sede') return;
    const enMesa = AG.filter(a => !ESC.agentesOcultos[a.id] && !a.caminando && a.pose === 'mesa');
    if (enMesa.length < 2) {
      charlaMesaActiva.speakerId = null;
      return;
    }
    if (time > charlaMesaActiva.until || !enMesa.some(x => x.id === charlaMesaActiva.speakerId)) {
      const idx1 = Math.floor(Math.random() * enMesa.length);
      let idx2 = (idx1 + 1) % enMesa.length;
      const sp = enMesa[idx1];
      const li = enMesa[idx2];
      charlaMesaActiva = {
        speakerId: sp.id,
        listenerId: li.id,
        texto: DIALOGOS_MESA_CALI[Math.floor(Math.random() * DIALOGOS_MESA_CALI.length)],
        until: time + 4600
      };
      const rigSp = charMeshes3D[sp.id];
      if (rigSp && performance.now() > rigSp.manualClipUntil) {
        const talkClip = (Math.random() > 0.5 && rigSp.actions['Talking 2']) ? 'Talking 2' : 'Talking';
        rigSp.playClip(talkClip, 0.35, 1.0);
      }
      const rigLi = charMeshes3D[li.id];
      if (rigLi && performance.now() > rigLi.manualClipUntil && (rigLi.currentClip === 'Talking' || rigLi.currentClip === 'Talking 2')) {
        rigLi.playClip('Idle', 0.35, 1.0);
      }
    }
    const sp = enMesa.find(x => x.id === charlaMesaActiva.speakerId);
    const li = enMesa.find(x => x.id === charlaMesaActiva.listenerId);
    if (sp && li) {
      const mEntry = sceneObjectsRegistry['mesa_central'];
      const mx = (mEntry && mEntry.obj) ? mEntry.obj.position.x : 0;
      const mz = (mEntry && mEntry.obj) ? mEntry.obj.position.z : 1.45;
      const angSpToLi = Math.atan2(li.wx - sp.wx, li.wz - sp.wz);
      const angSpToMesa = Math.atan2(mx - sp.wx, mz - sp.wz);
      let dAng = angSpToLi - angSpToMesa;
      while (dAng > Math.PI) dAng -= Math.PI * 2;
      while (dAng < -Math.PI) dAng += Math.PI * 2;
      sp.rotY = angSpToMesa + THREE.MathUtils.clamp(dAng * 0.35, -0.45, 0.45);
    }
  }

  // --- Calidad gráfica y sombras del sol (aquí porque aplicarTamanoSala3D las usa al cargar)
  function calidadGrafica() { return ES_MOVIL ? 'normal' : (ESC.calidadGrafica || 'alta'); }   // en móvil siempre 'normal'
  function efectosProActivos() { return calidadGrafica() !== 'normal' && !lowQuality; }
  function ratioPixelMax() { return ({ normal: 1.25, alta: 2, ultra: 2.5 })[calidadGrafica()] || 2; }

  // --- Sombras del sol: mapa más fino, sesgo por normal (sin "acné" en objetos delgados) y volumen que cubre TODA la sala
  //     (crece con el tamaño de la sala, antes los objetos lejanos quedaban fuera del mapa de sombras)
  function ajustarSombrasSol() {
    const esc = Math.max(1.0, (Number(ESC.tamanoSala) || 1.35)) / 1.35;
    const tam = calidadGrafica() === 'normal' ? 2048 : 4096;
    if (sunLight.shadow.mapSize.width !== tam) {
      sunLight.shadow.mapSize.set(tam, tam);
      if (sunLight.shadow.map) { sunLight.shadow.map.dispose(); sunLight.shadow.map = null; }
    }
    sunLight.shadow.bias = -0.00018;
    sunLight.shadow.normalBias = 0.028;
    if (modoMundo === 'interior') {
      sunLight.target.position.set(0, 0, 0);
      sunLight.target.updateMatrixWorld();
      sunLight.position.set(-8.5 * esc, 13.5 * esc, -8.5 * esc);
      sunLight.shadow.camera.left = -18 * esc;
      sunLight.shadow.camera.right = 18 * esc;
      sunLight.shadow.camera.top = 16 * esc;
      sunLight.shadow.camera.bottom = -16 * esc;
      sunLight.shadow.camera.far = 60 * esc;
      sunLight.shadow.camera.updateProjectionMatrix();
    }
  }
