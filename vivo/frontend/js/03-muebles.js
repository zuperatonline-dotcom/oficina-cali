// Materiales PBR, billar, estaciones, sofás, nevera, rack, luces.
  // =========================================================================
  // GENERADOR DE TEXTURAS Y MATERIALES PBR DE ALTA RESOLUCIÓN (5X DETAIL)
  // =========================================================================
  const PBR_TEXTURES = (function crearTexturasPBRHiperrealistas() {
    // 1. Cuero Capitoné Acolchado (Bump + Albedo con costuras romboidales)
    const cLeather = document.createElement('canvas');
    cLeather.width = 256; cLeather.height = 256;
    const gL = cLeather.getContext('2d');
    gL.fillStyle = '#808080';
    gL.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 32) {
        const grd = gL.createRadialGradient(x + 16, y + 16, 2, x + 16, y + 16, 20);
        grd.addColorStop(0, '#ffffff');
        grd.addColorStop(0.75, '#909090');
        grd.addColorStop(1, '#303030');
        gL.fillStyle = grd;
        gL.fillRect(x, y, 32, 32);
        // Botón hundido en las esquinas del capitoné
        gL.fillStyle = '#181818';
        gL.beginPath(); gL.arc(x, y, 2.5, 0, Math.PI * 2); gL.fill();
      }
    }
    const texLeatherBump = new THREE.CanvasTexture(cLeather);
    texLeatherBump.wrapS = texLeatherBump.wrapT = THREE.RepeatWrapping;
    texLeatherBump.repeat.set(4, 2);

    // 2. Fibra de Carbono Entrelazada (Desk & PC accents)
    const cCarb = document.createElement('canvas');
    cCarb.width = 128; cCarb.height = 128;
    const gC = cCarb.getContext('2d');
    gC.fillStyle = '#1a1e29';
    gC.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 8) {
      for (let x = 0; x < 128; x += 8) {
        gC.fillStyle = ((x + y) % 16 === 0) ? '#283040' : '#121620';
        gC.fillRect(x, y, 7, 7);
      }
    }
    const texCarbon = new THREE.CanvasTexture(cCarb);
    texCarbon.wrapS = texCarbon.wrapT = THREE.RepeatWrapping;
    texCarbon.repeat.set(10, 6);

    // 3. Veta de Madera Nogal / Espresso de Lujo
    const cWood = document.createElement('canvas');
    cWood.width = 256; cWood.height = 256;
    const gW = cWood.getContext('2d');
    gW.fillStyle = '#4a2618';
    gW.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) {
      gW.strokeStyle = (i % 2 === 0) ? 'rgba(28,12,6,0.34)' : 'rgba(92,50,32,0.28)';
      gW.lineWidth = 1 + (i % 3);
      gW.beginPath();
      const y0 = (i / 90) * 256;
      gW.moveTo(0, y0);
      gW.bezierCurveTo(85, y0 + Math.sin(i) * 8, 170, y0 - Math.cos(i) * 8, 256, y0);
      gW.stroke();
    }
    const texWood = new THREE.CanvasTexture(cWood);
    texWood.wrapS = texWood.wrapT = THREE.RepeatWrapping;
    texWood.encoding = THREE.sRGBEncoding;

    // 4. Aluminio / Acero Inoxidable Cepillado
    const cSteel = document.createElement('canvas');
    cSteel.width = 128; cSteel.height = 128;
    const gS = cSteel.getContext('2d');
    gS.fillStyle = '#cbd5e1';
    gS.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y++) {
      const v = 195 + Math.floor(Math.sin(y * 1.7) * 14 + (Math.random() - 0.5) * 16);
      gS.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
      gS.fillRect(0, y, 128, 1);
    }
    const texBrushedSteel = new THREE.CanvasTexture(cSteel);
    texBrushedSteel.wrapS = texBrushedSteel.wrapT = THREE.RepeatWrapping;

    // 5. Malla Microperforada Hexagonal para Racks de Servidores
    const cMesh = document.createElement('canvas');
    cMesh.width = 256; cMesh.height = 512;
    const gM = cMesh.getContext('2d');
    gM.fillStyle = '#0c1017';
    gM.fillRect(0, 0, 256, 512);
    gM.strokeStyle = '#1e293b';
    gM.lineWidth = 2;
    gM.strokeRect(6, 6, 244, 500);
    for (let y = 24; y < 488; y += 10) {
      for (let x = 22; x < 234; x += 10) {
        gM.fillStyle = '#040609';
        gM.beginPath();
        gM.arc(x + ((y % 20 === 0) ? 3 : 0), y, 3.0, 0, Math.PI * 2);
        gM.fill();
      }
    }
    const texServerDoor = new THREE.CanvasTexture(cMesh);
    texServerDoor.encoding = THREE.sRGBEncoding;

    // 6. Pantalla LCD de Telemetría para Rack de Servidores
    const cLcd = document.createElement('canvas');
    cLcd.width = 128; cLcd.height = 64;
    const gLcd = cLcd.getContext('2d');
    gLcd.fillStyle = '#04121e';
    gLcd.fillRect(0, 0, 128, 64);
    gLcd.strokeStyle = '#35d6ff';
    gLcd.lineWidth = 2;
    gLcd.strokeRect(2, 2, 124, 60);
    gLcd.fillStyle = '#3ddc97';
    gLcd.font = 'bold 11px monospace';
    gLcd.fillText('RACK (DECORATIVO)', 10, 18);
    gLcd.fillStyle = '#35d6ff';
    gLcd.font = '10px monospace';
    gLcd.fillText('sin telemetría real', 10, 34);
    for (let i = 0; i < 14; i++) {
      const bh = 6 + ((i * 7) % 16);
      gLcd.fillStyle = (i % 3 === 0) ? '#ff3fa4' : '#35d6ff';
      gLcd.fillRect(10 + i * 8, 56 - bh, 5, bh);
    }
    const texServerLcd = new THREE.CanvasTexture(cLcd);
    texServerLcd.encoding = THREE.sRGBEncoding;

    // 7. Paño de Billar Profesional Texturizado
    const cFelt = document.createElement('canvas');
    cFelt.width = 128; cFelt.height = 128;
    const gF = cFelt.getContext('2d');
    gF.fillStyle = '#15603e';
    gF.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1200; i++) {
      gF.fillStyle = (i % 2 === 0) ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
      gF.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    const texFelt = new THREE.CanvasTexture(cFelt);
    texFelt.wrapS = texFelt.wrapT = THREE.RepeatWrapping;
    texFelt.repeat.set(6, 4);
    texFelt.encoding = THREE.sRGBEncoding;

    return { texLeatherBump, texCarbon, texWood, texBrushedSteel, texServerDoor, texServerLcd, texFelt };
  })();

  // Textura detallada para lata/botella de Coca-Cola con franja blanca clásica
  const texCocaCola = (function crearTexturaCocaCola() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#dc2626';
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(0, 78);
    g.bezierCurveTo(42, 52, 84, 96, 128, 64);
    g.stroke();
    g.fillStyle = '#ffffff';
    g.font = 'italic bold 20px Georgia, serif';
    g.fillText('Coca-Cola', 12, 56);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  })();

  function construirEstacionTrabajo3D(idAgente, x, z, lado) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = (lado === 'izq') ? Math.PI / 2 : -Math.PI / 2;

    const cfgAg = (CFG.agentes || []).find(a => a.id === idAgente);
    const colAgenteHex = (cfgAg && cfgAg.color) || '#35d6ff';
    const matAccentAg = new THREE.MeshBasicMaterial({ color: colAgenteHex });
    const matKeyGlowAg = new THREE.MeshBasicMaterial({ color: colAgenteHex, transparent: true, opacity: 0.72 });
    workstationAccentMats[idAgente] = [matAccentAg, matKeyGlowAg];

    // Material PBR con fibra de carbono sutil y clearcoat ejecutivo
    const matDesk = new THREE.MeshPhysicalMaterial({
      color: (ESC && ESC.colorEscritorios) || 0x222734,
      roughness: 0.28,
      metalness: 0.32,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
      bumpMap: PBR_TEXTURES.texCarbon,
      bumpScale: 0.003
    });
    deskSurfaceMats.push(matDesk);

    // Tablero principal con bordes biselados dobles y grommet pasacables
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.038, 0.86), matDesk);
    deskTop.position.set(0, 0.696, 0);
    deskTop.castShadow = true; deskTop.receiveShadow = true;
    const deskBevelSub = new THREE.Mesh(new THREE.BoxGeometry(1.81, 0.016, 0.88), matBlackFrame);
    deskBevelSub.position.set(0, 0.678, 0);

    const modestyPanel = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.34, 0.032), matDesk);
    modestyPanel.position.set(0, 0.50, -0.34);
    modestyPanel.castShadow = true; modestyPanel.receiveShadow = true;

    // Pata izquierda en estructura metálica en "Z" / industrial + cajonera derecha con tiradores cromados
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.67, 0.76), matDesk);
    legL.position.set(-0.82, 0.335, 0);
    legL.castShadow = true; legL.receiveShadow = true;
    const legFootL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.82), matChrome);
    legFootL.position.set(-0.82, 0.012, 0);

    const cabinetR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.67, 0.78), matDesk);
    cabinetR.position.set(0.66, 0.335, 0);
    cabinetR.castShadow = true; cabinetR.receiveShadow = true;
    // 3 frentes de gaveta con manijas de aluminio anodizado
    // Frentes de gaveta con material propio (antes compartían matBlackFrame y no tomaban el color elegido para el escritorio)
    const matDrawerFace = matBlackFrame.clone();
    matDrawerFace.color.copy(matDesk.color);
    deskSurfaceMats.push(matDrawerFace);
    [0.16, 0.35, 0.54].forEach(dy => {
      const drawerFace = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.018), matDrawerFace);
      drawerFace.position.set(0.66, dy, 0.395);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.014, 0.025), matChrome);
      handle.position.set(0.66, dy + 0.03, 0.412);
      g.add(drawerFace, handle);
    });

    g.add(deskTop, deskBevelSub, modestyPanel, legL, legFootL, cabinetR);
    g.userData.customColorMats = [matDesk, matDrawerFace];

    // Tiras de luz LED RGB perimetrales + difusor inferior (underglow) del color del agente
    const deskLedFront = new THREE.Mesh(new THREE.BoxGeometry(1.81, 0.016, 0.016), matAccentAg);
    deskLedFront.position.set(0, 0.695, 0.436);
    const deskLedBack = new THREE.Mesh(new THREE.BoxGeometry(1.81, 0.016, 0.016), matAccentAg);
    deskLedBack.position.set(0, 0.695, -0.436);
    const deskLedSideL = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.87), matAccentAg);
    deskLedSideL.position.set(-0.902, 0.695, 0);
    const deskLedSideR = deskLedSideL.clone();
    deskLedSideR.position.x = 0.902;
    g.add(deskLedFront, deskLedBack, deskLedSideL, deskLedSideR);

    const pcSystemGroup = new THREE.Group();
    g.add(pcSystemGroup);

    // =========================================================================
    // GABINETE PC GAMER DE ALTA GAMA EN EL EXTREMO EXTERIOR DERECHO (x = +0.74, z = -0.14)
    // Dejando >0.16m de separación física real respecto al borde derecho de los monitores (x = +0.44)
    // =========================================================================
    const pcCaseGroup = new THREE.Group();
    pcCaseGroup.position.set(0.74, 0.715, -0.14);
    pcCaseGroup.rotation.y = -0.08;
    const matCaseMetal = new THREE.MeshPhysicalMaterial({ color: 0x0d1118, roughness: 0.25, metalness: 0.85, clearcoat: 0.4 });
    const matTemperedGlass = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, clearcoat: 1.0
    });
    // Chasis (trasera, techo, piso, frente y bandeja de placa base)
    const pcBottom = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.025, 0.44), matCaseMetal);
    pcBottom.position.y = 0.012;
    const pcTop = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.022, 0.44), matCaseMetal);
    pcTop.position.y = 0.44;
    const pcBackWall = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.44, 0.02), matCaseMetal);
    pcBackWall.position.set(0, 0.22, -0.21);
    const pcMoboTray = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.42, 0.42), matCaseMetal);
    pcMoboTray.position.set(0.10, 0.22, 0);
    const pcPsuShroud = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.09, 0.42), matCaseMetal);
    pcPsuShroud.position.set(0, 0.055, 0);
    const pcPsuLed = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.36), matAccentAg);
    pcPsuLed.position.set(-0.102, 0.092, 0);

    // Componentes internos iluminados: Placa base, bloque AIO CPU, GPU con barra RGB, 4 módulos RAM y 3 ventiladores RGB
    const aioPump = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.032, 20), matCaseMetal);
    aioPump.rotation.z = Math.PI / 2;
    aioPump.position.set(0.07, 0.29, -0.03);
    const aioRing = new THREE.Mesh(new THREE.RingGeometry(0.020, 0.032, 20), matAccentAg);
    aioRing.rotation.y = -Math.PI / 2;
    aioRing.position.set(0.052, 0.29, -0.03);

    // Tarjeta gráfica GPU dedicada con backplate y barra LED
    const gpuBody = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.048, 0.28), matCaseMetal);
    gpuBody.position.set(0.03, 0.17, -0.01);
    const gpuLedBar = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.014, 0.25), matAccentAg);
    gpuLedBar.position.set(-0.026, 0.175, -0.01);

    // 4 módulos de memoria RAM RGB
    for (let r = 0; r < 4; r++) {
      const ramBar = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.075, 0.006), matAccentAg);
      ramBar.position.set(0.068, 0.29, 0.035 + r * 0.012);
      pcCaseGroup.add(ramBar);
    }

    // 3 ventiladores frontales RGB visibles a través del cristal frontal y lateral
    [0.11, 0.22, 0.33].forEach(fy => {
      const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.006, 8, 20), matAccentAg);
      fanRing.position.set(0, fy, 0.205);
      const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 12), matCaseMetal);
      fanHub.rotation.x = Math.PI / 2;
      fanHub.position.set(0, fy, 0.205);
      pcCaseGroup.add(fanRing, fanHub);
    });

    // Panel lateral izquierdo e inserto frontal de vidrio templado
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.41, 0.41), matTemperedGlass);
    sideGlass.position.set(-0.112, 0.225, 0);
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.41, 0.01), matTemperedGlass);
    frontGlass.position.set(0, 0.225, 0.215);

    pcCaseGroup.add(pcBottom, pcTop, pcBackWall, pcMoboTray, pcPsuShroud, pcPsuLed, aioPump, aioRing, gpuBody, gpuLedBar, sideGlass, frontGlass);
    pcSystemGroup.add(pcCaseGroup);

    // =========================================================================
    // PAR DE MONITORES DUALES CURVOS CENTRADOS FRENTE A LA SILLA (x = -0.34 y x = +0.18)
    // Borde derecho del monitor derecho en x = +0.43; borde izquierdo del PC Tower en x = +0.62 -> Separación libre = 0.19m (0% clipping verificado con Box3)
    // =========================================================================
    const armPost = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.36, 14), matChrome);
    armPost.position.set(-0.08, 0.895, -0.33);
    // Materiales propios de la computadora (monitores, teclado): así se puede colorear sin tocar el resto de la oficina
    const matPcFrame = matBlackFrame.clone();
    const matPcKeys = new THREE.MeshStandardMaterial({ color: 0x1e2534, roughness: 0.35 });
    const matPcWrist = new THREE.MeshStandardMaterial({ color: 0x181d28, roughness: 0.55 });
    const armClamp = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.09), matPcFrame);
    armClamp.position.set(-0.08, 0.738, -0.33);
    pcSystemGroup.add(armPost, armClamp);

    [[-0.34, 0.03, 0.18], [0.18, -0.01, -0.14]].forEach(([mx, mz, ang], idx) => {
      const monGroup = new THREE.Group();
      monGroup.position.set(mx, 1.00, -0.21 + mz);
      monGroup.rotation.y = ang;

      // Carcasa trasera estilizada + bisel ultradelgado (width = 0.50m) + acento LED superior e inferior
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.315, 0.022), matPcFrame);
      frame.castShadow = true;
      const backSpine = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.20, 0.024), matCaseMetal);
      backSpine.position.set(0, 0, -0.018);
      const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.010, 0.025), matAccentAg);
      topTrim.position.y = 0.158;
      const botTrim = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.012, 0.025), matPcFrame);
      botTrim.position.y = -0.158;
      const powerLed = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.005, 0.027), matAccentAg);
      powerLed.position.set(0, -0.158, 0.002);

      const texM = crearTexturaMonitorViva(idAgente, idx);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.29), new THREE.MeshBasicMaterial({ map: texM }));
      screen.position.z = 0.012;

      // Brazo articulado individual conectado al mástil
      const vesaArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.11), matChrome);
      vesaArm.position.set(0, -0.02, -0.06);
      monGroup.add(frame, backSpine, topTrim, botTrim, powerLed, screen, vesaArm);
      pcSystemGroup.add(monGroup);
    });

    // =========================================================================
    // MOUSEPAD EXTENDIDO XXL + TECLADO MECÁNICO RGB DETALLADO + MOUSE ERGONÓMICO
    // Colocados en z=0.09 (y=0.740m) exactamente bajo las manos de los agentes en Typing
    // =========================================================================
    const deskMatPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.78, 0.005, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x0f131c, roughness: 0.78, metalness: 0.08 })
    );
    deskMatPad.position.set(0.02, 0.718, 0.09);
    const deskMatBorder = new THREE.Mesh(new THREE.BoxGeometry(0.788, 0.003, 0.288), matKeyGlowAg);
    deskMatBorder.position.set(0.02, 0.717, 0.09);

    const kbBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.018, 0.155), matCaseMetal);
    kbBase.position.set(-0.04, 0.728, 0.085);
    const kbWristRest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.012, 0.048), matPcWrist);
    kbWristRest.position.set(-0.04, 0.724, 0.182);
    const kbGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.435, 0.132), matKeyGlowAg);
    kbGlow.rotation.x = -Math.PI / 2;
    kbGlow.position.set(-0.04, 0.738, 0.085);

    // Bloques de teclas mecánicas en relieve (5 hileras)
    for (let kr = 0; kr < 5; kr++) {
      const keyRow = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.007, 0.018), matPcKeys);
      keyRow.position.set(-0.04, 0.741, 0.032 + kr * 0.025);
      pcSystemGroup.add(keyRow);
    }

    // Ratón ergonómico inalámbrico con rueda metálica y tira RGB
    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(0.29, 0.721, 0.09);
    const mouseBody = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.026, 0.108), matCaseMetal);
    mouseBody.position.y = 0.013;
    const mouseWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 12), matChrome);
    mouseWheel.rotation.z = Math.PI / 2;
    mouseWheel.position.set(0, 0.026, -0.025);
    const mouseRgb = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.005, 0.012), matAccentAg);
    mouseRgb.position.set(0, 0.005, 0.052);
    mouseGroup.add(mouseBody, mouseWheel, mouseRgb);

    // Taza de café ejecutiva sobre posavasos a la izquierda
    const mugCoaster = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.004, 16), matCaseMetal);
    mugCoaster.position.set(-0.62, 0.718, 0.22);
    const mugBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.034, 0.030, 0.082, 16),
      new THREE.MeshPhysicalMaterial({ color: 0x1e293b, roughness: 0.15, clearcoat: 0.9 })
    );
    mugBody.position.set(-0.62, 0.76, 0.22);
    const mugCoffee = new THREE.Mesh(new THREE.CircleGeometry(0.030, 14), new THREE.MeshStandardMaterial({ color: 0x3b1f0e, roughness: 0.2 }));
    mugCoffee.rotation.x = -Math.PI / 2;
    mugCoffee.position.set(-0.62, 0.802, 0.22);

    pcSystemGroup.add(deskMatPad, deskMatBorder, kbBase, kbWristRest, kbGlow, mouseGroup, mugCoaster, mugBody, mugCoffee);

    // Posavasos individual dinámico para la bebida sacada de la nevera
    const deskDrinkSlot = new THREE.Group();
    deskDrinkSlot.position.set(-0.48, 0.718, 0.18);
    pcSystemGroup.add(deskDrinkSlot);
    deskPhones3D[idAgente] = deskDrinkSlot;

    const sirenLight = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 0.12, 12),
      new THREE.MeshBasicMaterial({ color: 0xff3b30 })
    );
    sirenLight.position.set(0, 1.52, -0.15);
    sirenLight.visible = false;
    g.add(sirenLight);
    sirens3D[idAgente] = sirenLight;

    // =========================================================================
    // SILLA ERGONÓMICA GAMER / EJECUTIVA DE ALTA GAMA (CONESTRELLA DE 5 PUNTAS,
    // 5 RUEDAS DOBLES, PISTÓN HIDRÁULICO, COJÍN LUMBAR, REPOSACABEZAS Y BRAZOS 4D)
    // =========================================================================
    const chair = new THREE.Group();
    chair.position.set(0, 0, 0.62);
    chair.rotation.y = 0;

    const matChairLeather = new THREE.MeshPhysicalMaterial({
      color: 0x151822, roughness: 0.36, metalness: 0.12, clearcoat: 0.32, bumpMap: PBR_TEXTURES.texLeatherBump, bumpScale: 0.004
    });

    // Estrella de 5 brazos cromados + 5 ruedas dobles
    for (let w = 0; w < 5; w++) {
      const angW = (w / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.024, 0.28), matChrome);
      spoke.position.set(Math.sin(angW) * 0.13, 0.055, Math.cos(angW) * 0.13);
      spoke.rotation.y = angW;
      const casterWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.026, 12), matBlackFrame);
      casterWheel.rotation.z = Math.PI / 2;
      casterWheel.position.set(Math.sin(angW) * 0.25, 0.025, Math.cos(angW) * 0.25);
      chair.add(spoke, casterWheel);
    }
    const cCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.36, 14), matChrome);
    cCyl.position.y = 0.23;
    const cBellows = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.050, 0.16, 14), matBlackFrame);
    cBellows.position.y = 0.16;

    // Asiento tipo butaca con refuerzos laterales (bolsters)
    const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.075, 0.48), matChairLeather);
    cSeat.position.y = 0.43; cSeat.castShadow = true; cSeat.receiveShadow = true;
    const bolsterSeatL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.095, 0.46), matChairLeather);
    bolsterSeatL.position.set(-0.23, 0.45, 0);
    bolsterSeatL.rotation.z = 0.22;
    const bolsterSeatR = bolsterSeatL.clone();
    bolsterSeatR.position.x = 0.23;
    bolsterSeatR.rotation.z = -0.22;

    // Respaldo anatómico alto + almohadilla lumbar + reposacabezas integrado + ribetes del color del agente
    const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.68, 0.068), matChairLeather);
    cBack.position.set(0, 0.80, 0.21); cBack.castShadow = true;
    const bolsterBackL = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.62, 0.08), matChairLeather);
    bolsterBackL.position.set(-0.23, 0.79, 0.19);
    bolsterBackL.rotation.y = 0.28;
    const bolsterBackR = bolsterBackL.clone();
    bolsterBackR.position.x = 0.23;
    bolsterBackR.rotation.y = -0.28;

    const lumbarPillow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.13, 0.055), matChairLeather);
    lumbarPillow.position.set(0, 0.56, 0.17);
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.15, 0.075), matChairLeather);
    headrest.position.set(0, 1.19, 0.20);
    const headrestAccent = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.025, 0.08), matAccentAg);
    headrestAccent.position.set(0, 1.19, 0.205);

    const cBackAccent = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.66, 0.018), matAccentAg);
    cBackAccent.position.set(0, 0.80, 0.242);

    // Reposabrazos 4D en "T" con soporte vertical cromado y pad acolchado
    [-0.27, 0.27].forEach(ax => {
      const armPostV = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.20, 0.045), matChrome);
      armPostV.position.set(ax, 0.52, 0.02);
      const armPad4D = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.028, 0.26), matChairLeather);
      armPad4D.position.set(ax, 0.62, 0.02);
      chair.add(armPostV, armPad4D);
    });

    // Luces suaves de la silla (color del agente): bordes del respaldo, aro bajo el asiento y halo en el piso; laten despacio
    const matChairGlow = new THREE.MeshBasicMaterial({ color: colAgenteHex, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false });
    const matChairFloorGlow = new THREE.MeshBasicMaterial({
      map: texturaGlowSuave(), color: colAgenteHex, transparent: true, opacity: 0.3,
      blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
    });
    [-0.24, 0.24].forEach(gx => {
      const tira = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.66, 0.014), matChairGlow);
      tira.position.set(gx, 0.80, 0.256);
      chair.add(tira);
    });
    const tiraCabeza = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.014, 0.014), matChairGlow);
    tiraCabeza.position.set(0, 1.272, 0.246);
    const aroAsiento = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.008, 8, 36), matChairGlow);
    aroAsiento.rotation.x = Math.PI / 2;
    aroAsiento.position.y = 0.385;
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), matChairFloorGlow);
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.02;
    chair.add(tiraCabeza, aroAsiento, halo);
    if (workstationAccentMats[idAgente]) workstationAccentMats[idAgente].push(matChairGlow, matChairFloorGlow);
    let faseSilla = 0;
    for (let ci = 0; ci < idAgente.length; ci++) faseSilla += idAgente.charCodeAt(ci);
    luminariasLatiendo.push(t => {
      const v = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 6) + faseSilla);
      matChairGlow.opacity = 0.05 + 0.75 * v;
      matChairFloorGlow.opacity = 0.04 + 0.38 * v;
    });

    chair.add(cCyl, cBellows, cSeat, bolsterSeatL, bolsterSeatR, cBack, bolsterBackL, bolsterBackR, lumbarPillow, headrest, headrestAccent, cBackAccent);
    g.add(chair);
    chairs3D[idAgente] = chair;

    loftGroup.add(g);
    registrarObjetoEscena3D(g, 'estacion_' + idAgente, 'Estación (' + idAgente.toUpperCase() + ')', true, 1.60, 0.80, { agentId: idAgente });
    // Color de la computadora: carcasa del gabinete, marcos de monitores, teclado y mouse (pantallas, LED y vidrio conservan su aspecto)
    pcSystemGroup.userData.customColorMats = [matCaseMetal, matPcFrame, matPcKeys, matPcWrist];
    registrarObjetoEscena3D(pcSystemGroup, 'pc_' + idAgente, 'Computadora (' + idAgente.toUpperCase() + ')', false, 0.80, 0.40);
    return g;
  }

  // Coordenadas iniciales fijas y ampliamente separadas (3.4m entre cada estación) para los 6 computadores
  const COORDS_ESTACIONES_INICIALES = {
    optimizador: { x: -7.65, z: -1.30, lado: 'izq' },
    analista:    { x: -7.65, z:  2.35, lado: 'izq' },
    editor:      { x: -7.65, z:  6.00, lado: 'izq' },
    soporte:     { x:  7.65, z: -1.30, lado: 'der' },
    trafico:     { x:  7.65, z:  2.35, lado: 'der' },
    vigia:       { x:  7.65, z:  6.00, lado: 'der' }
  };
  const workDesks3D = {};
  ['editor', 'analista', 'optimizador', 'trafico', 'vigia', 'soporte'].forEach(id => {
    const cInit = COORDS_ESTACIONES_INICIALES[id];
    workDesks3D[id] = construirEstacionTrabajo3D(id, cInit.x, cInit.z, cInit.lado);
  });

  // 7. Zona Lounge Hiperrealista 5x (Sofás Capitoné con Cojines Mullidos, Costuras, Patas Cromadas y Almohadones + Mesa de Centro de Cristal Templado y Nogal + Mesa de Billar de Torneo)
  const matSofaLeather = new THREE.MeshPhysicalMaterial({
    color: 0x261d1a, roughness: 0.38, metalness: 0.10, clearcoat: 0.36, clearcoatRoughness: 0.25,
    bumpMap: PBR_TEXTURES.texLeatherBump, bumpScale: 0.008
  });
  const matSofaCushion = new THREE.MeshPhysicalMaterial({
    color: 0x362823, roughness: 0.42, metalness: 0.08, clearcoat: 0.28, clearcoatRoughness: 0.30,
    bumpMap: PBR_TEXTURES.texLeatherBump, bumpScale: 0.010
  });
  const matSofaPiping = new THREE.MeshStandardMaterial({ color: 0x6b4c3e, roughness: 0.35, metalness: 0.25 });
  const matWoodWalnut = new THREE.MeshPhysicalMaterial({
    map: PBR_TEXTURES.texWood, roughness: 0.26, metalness: 0.08, clearcoat: 0.65, clearcoatRoughness: 0.18
  });

  function construirGeometriaSofaHiperrealista(g, w, d, mLeather, mCushion) {
    // 1. Bastidor inferior de madera de nogal + 6 patas metálicas cromadas con regatones
    const woodTrim = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.055, d - 0.04), matWoodWalnut);
    woodTrim.position.set(0, 0.105, 0);
    const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, 0.20, d - 0.02), mLeather);
    baseFrame.position.set(0, 0.23, 0);
    baseFrame.castShadow = true; baseFrame.receiveShadow = true;
    g.add(woodTrim, baseFrame);

    const legX = [-w / 2 + 0.12, 0, w / 2 - 0.12];
    const legZ = [-d / 2 + 0.10, d / 2 - 0.10];
    legX.forEach(lx => {
      legZ.forEach(lz => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.016, 0.085, 12), matChrome);
        leg.position.set(lx, 0.042, lz);
        g.add(leg);
      });
    });

    // 2. Cojines de asiento individuales mullidos con borde redondeado y costura perimetral (piping)
    const numCush = (w >= 2.0) ? 3 : ((w >= 1.65) ? 2 : 1);
    const innerW = w - 0.38;
    const cW = (innerW - (numCush - 1) * 0.02) / numCush;
    const cD = d - 0.20;
    for (let i = 0; i < numCush; i++) {
      const cx = -innerW / 2 + cW / 2 + i * (cW + 0.02);
      const seatCush = new THREE.Mesh(new THREE.BoxGeometry(cW, 0.125, cD), mCushion);
      seatCush.position.set(cx, 0.385, 0.05);
      seatCush.castShadow = true; seatCush.receiveShadow = true;
      // Rulo frontal mullido (bullnose front edge)
      const frontRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, cW - 0.01, 14), mCushion);
      frontRoll.rotation.z = Math.PI / 2;
      frontRoll.position.set(cx, 0.385, 0.05 + cD / 2);
      // Costura frontal
      const seam = new THREE.Mesh(new THREE.BoxGeometry(cW - 0.01, 0.012, 0.012), matSofaPiping);
      seam.position.set(cx, 0.445, 0.05 + cD / 2 - 0.02);

      // Cojín de respaldo capitoné inclinado ergonómicamente con botones
      const backCush = new THREE.Mesh(new THREE.BoxGeometry(cW - 0.01, 0.42, 0.15), mCushion);
      backCush.position.set(cx, 0.62, -d / 2 + 0.21);
      backCush.rotation.x = -0.14;
      backCush.castShadow = true;
      g.add(seatCush, frontRoll, seam, backCush);
    }

    // 3. Estructura trasera capitoné y apoyabrazos biselados con top acolchado
    const backShell = new THREE.Mesh(new THREE.BoxGeometry(w, 0.62, 0.14), mLeather);
    backShell.position.set(0, 0.56, -d / 2 + 0.07);
    backShell.castShadow = true;
    g.add(backShell);

    [-w / 2 + 0.10, w / 2 - 0.10].forEach((ax, aIdx) => {
      const armBody = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.46, d - 0.02), mLeather);
      armBody.position.set(ax, 0.44, 0);
      armBody.castShadow = true; armBody.receiveShadow = true;
      const armRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, d - 0.03, 16), mCushion);
      armRoll.rotation.x = Math.PI / 2;
      armRoll.position.set(ax, 0.66, 0);
      g.add(armBody, armRoll);

      // Almohadones suaves con bordes redondeados del MISMO color y material cuero/textil del sofá (variación sutil de tono +5%) apoyados naturalmente contra el respaldar
      const matPillow = mCushion.clone();
      matPillow.color.copy(mCushion.color).multiplyScalar(1.06);
      matPillow.userData = { toneFactor: 1.06 };
      if (!g.userData.pillowMats) g.userData.pillowMats = [];
      g.userData.pillowMats.push(matPillow);

      const pillowGroup = new THREE.Group();
      // Geometría de almohadón mullido con bordes redondeados (esfera esculpida + ribete suave) apoyada en la base del cojín (topY = 0.448)
      const pillowCore = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 14), matPillow);
      pillowCore.scale.set(1.12, 0.86, 0.44);
      const pillowSeam = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.008, 8, 20), matSofaPiping);
      pillowSeam.scale.set(1.10, 0.84, 0.50);
      pillowGroup.add(pillowCore, pillowSeam);
      pillowGroup.position.set(ax + (aIdx === 0 ? 0.20 : -0.20), 0.448 + 0.115, -d / 2 + 0.29);
      pillowGroup.rotation.set(-0.18, aIdx === 0 ? 0.22 : -0.22, 0);
      pillowCore.castShadow = true; pillowCore.receiveShadow = true;
      g.add(pillowGroup);
    });
  }

  function crearSofa3D(w, d, x, z, rotY, idSofa, labelSofa) {
    const g = new THREE.Group();
    const mL = matSofaLeather.clone();
    const mC = matSofaCushion.clone();
    construirGeometriaSofaHiperrealista(g, w, d, mL, mC);
    g.userData.customColorMats = [mL, mC].concat(g.userData.pillowMats || []);
    g.position.set(x, 0, z);
    g.rotation.y = rotY || 0;
    loftGroup.add(g);
    const seats = (w >= 2.1)
      ? [{ lx: -0.52, lz: 0.08, rotOff: 0, pose: 'sentado_sofa' }, { lx: 0.52, lz: 0.08, rotOff: 0, pose: 'sentado_sofa' }]
      : [{ lx: 0.0,   lz: 0.08, rotOff: 0, pose: 'sentado_sofa' }];
    if (idSofa) registrarObjetoEscena3D(g, idSofa, labelSofa, true, w, d, { esMuebleDescanso: true, seats });
    return g;
  }

  // Muebles del Lounge ampliamente separados entre sí con pasillos despejados
  crearSofa3D(2.3, 0.90, -5.2, -5.75, 0, 'sofa_norte', 'Sofá Lounge Principal');
  crearSofa3D(1.7, 0.88, -5.2, -3.45, Math.PI, 'sofa_oeste', 'Sofá Lounge Sur');
  crearSofa3D(1.5, 0.85, -2.25, -4.60, Math.PI / 2, 'sofa_centro_izq', 'Sillón Ejecutivo Izquierdo');
  crearSofa3D(1.5, 0.85,  2.25, -4.60, -Math.PI / 2, 'sofa_centro_der', 'Sillón Ejecutivo Derecho');

  // Mesa de Centro Lounge de Diseño: Cristal Templado Ahumado + Repisa de Nogal + Columnas Cromadas + Libros de Arte
  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(0, 0, -4.60);
  const ctLowerWood = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.66), matWoodWalnut);
  ctLowerWood.position.y = 0.14; ctLowerWood.castShadow = true; ctLowerWood.receiveShadow = true;
  const ctGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b, transparent: true, opacity: 0.72, roughness: 0.06, metalness: 0.15, clearcoat: 1.0
  });
  const ctTopGlass = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.024, 0.74), ctGlassMat);
  ctTopGlass.position.y = 0.42; ctTopGlass.castShadow = true;
  // Materiales propios: antes el borde usaba matBlackFrame (compartido con ventanas y estanterías) y teñir la mesa cambiaba todo eso
  const matCtRim = matBlackFrame.clone();
  const matCtShelf = matWoodWalnut.clone();
  ctLowerWood.material = matCtShelf;
  ctGlassMat.userData.recolorFisico = { metalness: 0.05, roughness: 0.35, opacity: 0.96 };
  const ctRim = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.030, 0.76), matCtRim);
  ctRim.position.y = 0.412;
  [[-0.54, -0.29], [0.54, -0.29], [-0.54, 0.29], [0.54, 0.29]].forEach(([px, pz]) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.41, 14), matChrome);
    pillar.position.set(px, 0.205, pz);
    coffeeTable.add(pillar);
  });
  // Libros decorativos y bandeja sobre la mesa de centro
  const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.028, 0.19), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));
  book1.position.set(-0.24, 0.446, 0.04);
  const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.024, 0.17), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 }));
  book2.position.set(-0.24, 0.472, 0.04); book2.rotation.y = 0.14;
  const decorTray = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.022, 20), matChrome);
  decorTray.position.set(0.24, 0.443, -0.02);
  coffeeTable.add(ctLowerWood, ctRim, ctTopGlass, book1, book2, decorTray);
  // Se tiñe la mesa completa (borde, tapa y repisa); patas cromadas, libros y bandeja conservan su color
  coffeeTable.userData.customColorMats = [matCtRim, ctGlassMat, matCtShelf];
  loftGroup.add(coffeeTable);
  registrarObjetoEscena3D(coffeeTable, 'mesa_centro_lounge', 'Mesa de Centro Lounge', true, 1.28, 0.76);

  // =========================================================================
  // MESA DE BILLAR PROFESIONAL DE TORNEO (PAÑO TEXTURIZADO, BANDAS DE NOGAL
  // CON DIAMANTES DE NÁCAR, 6 TRONERAS CON RED, 16 BOLAS BRILLANTES Y 2 TACOS)
  // =========================================================================
  const poolGroup = new THREE.Group();
  poolGroup.position.set(5.55, 0, -3.85);
  const matFelt = new THREE.MeshStandardMaterial({ map: PBR_TEXTURES.texFelt, roughness: 0.84, bumpMap: PBR_TEXTURES.texFelt, bumpScale: 0.003 });
  const poolCabinet = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.18, 1.18), matWoodWalnut);
  poolCabinet.position.y = 0.71; poolCabinet.castShadow = true; poolCabinet.receiveShadow = true;
  const poolFelt = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 1.02), matFelt);
  poolFelt.rotation.x = -Math.PI / 2; poolFelt.position.y = 0.822;
  poolFelt.receiveShadow = true;
  poolGroup.add(poolCabinet, poolFelt);

  // 4 bandas perimetrales biseladas de nogal con miras de diamante (mother-of-pearl sights)
  const railLongN = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.065, 0.11), matWoodWalnut);
  railLongN.position.set(0, 0.84, -0.57); railLongN.castShadow = true;
  const railLongS = railLongN.clone(); railLongS.position.z = 0.57;
  const railShortW = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 1.04), matWoodWalnut);
  railShortW.position.set(-1.055, 0.84, 0); railShortW.castShadow = true;
  const railShortE = railShortW.clone(); railShortE.position.x = 1.055;
  poolGroup.add(railLongN, railLongS, railShortW, railShortE);

  const matPearl = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  [-0.72, -0.24, 0.24, 0.72].forEach(sx => {
    [-0.57, 0.57].forEach(sz => {
      const sight = new THREE.Mesh(new THREE.CircleGeometry(0.009, 4), matPearl);
      sight.rotation.x = -Math.PI / 2;
      sight.position.set(sx, 0.874, sz);
      poolGroup.add(sight);
    });
  });

  // 6 Troneras (4 esquinas + 2 centrales) con embocadura cromada, cavidad negra y canasta de red
  const matPocketHole = new THREE.MeshBasicMaterial({ color: 0x05070a });
  const matPocketNet = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7, wireframe: true });
  [
    [-0.98, -0.50], [0, -0.52], [0.98, -0.50],
    [-0.98,  0.50], [0,  0.52], [0.98,  0.50]
  ].forEach(([px, pz]) => {
    // Tronera oscura al ras del paño (sin aros blancos flotantes sobre las bandas de madera) + canasta inferior
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.056, 18), matPocketHole);
    hole.rotation.x = -Math.PI / 2;
    hole.position.set(px, 0.824, pz);
    const netBasket = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.13, 10, 3, true), matPocketNet);
    netBasket.position.set(px, 0.75, pz);
    poolGroup.add(hole, netBasket);
  });

  // 4 patas torneadas robustas con niveladores cromados
  [[-0.85, -0.45], [0.85, -0.45], [-0.85, 0.45], [0.85, 0.45]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.068, 0.66, 16), matWoodWalnut);
    leg.position.set(lx, 0.35, lz); leg.castShadow = true;
    const footC = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.082, 0.04, 16), matChrome);
    footC.position.set(lx, 0.02, lz);
    poolGroup.add(leg, footC);
  });

  // Juego de bolas de billar con acabado lacado brillante (clearcoat 1.0) + bola blanca + 2 tacos de billar detallados
  [
    [-0.48, 0.00, 0xffffff],
    [0.28,  0.00, 0xfacc15],
    [0.335, -0.032, 0x2563eb], [0.335, 0.032, 0xdc2626],
    [0.390, -0.064, 0x7c3aed], [0.390, 0.000, 0x111827], [0.390, 0.064, 0x16a34a],
    [0.445, -0.096, 0xea580c], [0.445, -0.032, 0x991b1b], [0.445, 0.032, 0xf59e0b], [0.445, 0.096, 0x0284c7]
  ].forEach(([bx, bz, bc]) => {
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 16, 16),
      new THREE.MeshPhysicalMaterial({ color: bc, roughness: 0.06, metalness: 0.05, clearcoat: 1.0 })
    );
    ball.position.set(bx, 0.850, bz);
    ball.castShadow = true;
    poolGroup.add(ball);
  });

  // 2 Tacos de billar profesionales (con empuñadura negra, flecha de arce y virola azul)
  [[-0.15, 0.86, 0.36, 0.12], [-0.10, 0.86, -0.38, -0.08]].forEach(([cx, cy, cz, rotY]) => {
    const cue = new THREE.Group();
    cue.position.set(cx, cy, cz);
    cue.rotation.y = rotY;
    const butt = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, 0.65, 10), new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.3 }));
    butt.rotation.z = Math.PI / 2; butt.position.x = -0.32;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.009, 0.68, 10), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.35 }));
    shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.34;
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.015, 10), new THREE.MeshBasicMaterial({ color: 0x0284c7 }));
    tip.rotation.z = Math.PI / 2; tip.position.x = 0.685;
    cue.add(butt, shaft, tip);
    poolGroup.add(cue);
  });

  poolGroup.userData.customColorMats = [matFelt];
  loftGroup.add(poolGroup);
  registrarObjetoEscena3D(poolGroup, 'mesa_billar', 'Mesa de Billar Recreación', true, 2.22, 1.25, {
    esMuebleDescanso: true,
    seats: [
      { lx: -0.35, lz: 0.92, rotOff: Math.PI, pose: 'pie_billar' },
      { lx:  0.45, lz: -0.92, rotOff: 0,      pose: 'pie_billar' }
    ]
  });

  // Generador de una bebida individual 3D ('coca_cola' | 'cerveza' | 'agua') para sacar de la nevera y llevar en la mano
  function crearModeloBebidaIndividual3D(tipo) {
    const bg = new THREE.Group();
    if (tipo === 'cerveza') {
      const matBeerLiquid = new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.86, roughness: 0.12, metalness: 0.05 });
      const matBeerFoam = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.60 });
      const beerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.029, 0.118, 16), matBeerLiquid);
      beerBody.position.y = 0.059;
      const beerFoam = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.026, 16), matBeerFoam);
      beerFoam.position.y = 0.125;
      const beerHandle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.005, 8, 12, Math.PI), matBeerLiquid);
      beerHandle.rotation.y = Math.PI / 2;
      beerHandle.position.set(0, 0.062, 0.030);
      bg.add(beerBody, beerFoam, beerHandle);
    } else if (tipo === 'agua') {
      const matCrystal = new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.42, roughness: 0.06, metalness: 0.1 });
      const matWater = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, roughness: 0.10 });
      const matIce = new THREE.MeshStandardMaterial({ color: 0xf0f9ff, roughness: 0.15, transparent: true, opacity: 0.85 });
      const glassCup = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.027, 0.112, 16), matCrystal);
      glassCup.position.y = 0.056;
      const waterCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.025, 0.086, 14), matWater);
      waterCyl.position.y = 0.046;
      const ice1 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.018), matIce);
      ice1.position.set(0.005, 0.082, 0.004);
      bg.add(glassCup, waterCyl, ice1);
    } else {
      // 'coca_cola'
      const cokeCan = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.115, 16),
        new THREE.MeshStandardMaterial({ map: texCocaCola, roughness: 0.24, metalness: 0.58 })
      );
      cokeCan.position.y = 0.058;
      const cokeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.032, 0.008, 16), matChrome);
      cokeTop.position.y = 0.116;
      bg.add(cokeCan, cokeTop);
    }
    return bg;
  }

  // 7B. Nevera Ejecutiva Hiperrealista French-Door con Puerta Articulada e Interior Iluminado con Bebidas
  let fridgeDoorPivotGlobal = null;
  let fridgeInteriorLightGlobal = null;
  let fridgeOpenTimer = 0;
  function construirNeveraHiperrealista3D() {
    const fr = new THREE.Group();
    const matStainless = new THREE.MeshPhysicalMaterial({
      color: 0xdbe4ef, map: PBR_TEXTURES.texBrushedSteel, roughness: 0.18, metalness: 0.92, clearcoat: 0.35
    });
    const matDarkTrim = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.80 });
    const matCarcasa = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.80 });
    // al recolorear: menos efecto espejo (con metalness alto el color casi no se ve) y el cuerpo un poco más oscuro que las puertas
    matStainless.userData.recolorFisico = { metalness: 0.30, roughness: 0.30 };
    matCarcasa.userData.recolorFisico = { metalness: 0.25, roughness: 0.45 };
    matCarcasa.userData.toneFactor = 0.55;
    const matInteriorGlow = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const carcass = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.92, 0.72), matCarcasa);
    carcass.position.set(0, 0.96, -0.03); carcass.castShadow = true; carcass.receiveShadow = true;

    // Cavidad interior iluminada + PointLight real + estantes con latas de Coca-Cola, jarras de cerveza y vasos de agua
    const innerBack = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.10), matInteriorGlow);
    innerBack.position.set(0, 1.32, 0.28);
    const innerLight = new THREE.PointLight(0xe0f2fe, 0.0, 2.5);
    innerLight.position.set(0, 1.34, 0.34);
    if (!fridgeInteriorLightGlobal) fridgeInteriorLightGlobal = innerLight;
    fr.add(carcass, innerBack, innerLight);
    [0.98, 1.28, 1.56].forEach((sy, sIdx) => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 0.22), new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65 }));
      shelf.position.set(0, sy, 0.31);
      fr.add(shelf);
      [-0.22, 0.0, 0.22].forEach((bx, bIdx) => {
        const tipoB = sIdx === 0 ? 'agua' : (sIdx === 1 ? 'cerveza' : 'coca_cola');
        const itemB = crearModeloBebidaIndividual3D(tipoB);
        itemB.position.set(bx + bIdx * 0.01, sy + 0.01, 0.32);
        fr.add(itemB);
      });
    });

    const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.425, 1.18, 0.06), matStainless);
    doorL.position.set(-0.22, 1.32, 0.39); doorL.castShadow = true;
    const handleL = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.78, 12), matChrome);
    handleL.position.set(-0.04, 1.32, 0.44);

    // Puerta derecha con bisagra real para abrirse cuando un agente saca una bebida o devuelve su vaso de agua
    const doorRPivot = new THREE.Group();
    doorRPivot.position.set(0.43, 1.32, 0.39);
    const doorRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.425, 1.18, 0.06), matStainless);
    doorRMesh.position.set(-0.21, 0, 0); doorRMesh.castShadow = true;
    const handleR = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.78, 12), matChrome);
    handleR.position.set(-0.39, 0, 0.05);
    doorRPivot.add(doorRMesh, handleR);
    if (!fridgeDoorPivotGlobal) fridgeDoorPivotGlobal = doorRPivot;

    const freezerDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.66, 0.06), matStainless);
    freezerDrawer.position.set(0, 0.36, 0.39); freezerDrawer.castShadow = true;
    const handleBot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.68, 12), matChrome);
    handleBot.rotation.z = Math.PI / 2;
    handleBot.position.set(0, 0.58, 0.44);
    const dispenserCavity = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.04), matDarkTrim);
    dispenserCavity.position.set(-0.22, 1.28, 0.415);
    const dispenserScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.08), new THREE.MeshBasicMaterial({ color: 0x35d6ff }));
    dispenserScreen.position.set(-0.22, 1.37, 0.436);
    fr.add(doorL, handleL, doorRPivot, freezerDrawer, handleBot, dispenserCavity, dispenserScreen);
    fr.userData.customColorMats = [matStainless, matCarcasa];
    return fr;
  }
  const fridgeGroup = construirNeveraHiperrealista3D();
  // Nevera ubicada en (-8.50, 0, -4.60) mirando al Este (Math.PI / 2) con pasillo amplio al frente
  fridgeGroup.position.set(-8.48, 0, -5.95);
  fridgeGroup.rotation.y = Math.PI / 2;
  loftGroup.add(fridgeGroup);
  registrarObjetoEscena3D(fridgeGroup, 'nevera_ejecutiva', 'Nevera Ejecutiva French-Door', true, 0.88, 0.78);

  // 7C. Pote de Basura Metálico Hiperrealista con Pedal Cromado y Tapa Articulada
  let trashLidPivotGlobal = null;
  let trashOpenTimer = 0;
  function construirPoteBasura3D() {
    const tc = new THREE.Group();
    const matBin = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.30, metalness: 0.84 });
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.46, 20), matBin);
    cyl.position.y = 0.23; cyl.castShadow = true; cyl.receiveShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.016, 10, 24), matChrome);
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.46;
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.47, -0.18);
    const lidDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.022, 20), matChrome);
    lidDisc.position.set(0, 0, 0.18);
    lidPivot.add(lidDisc);
    if (!trashLidPivotGlobal) trashLidPivotGlobal = lidPivot;
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.06), matChrome);
    pedal.position.set(0, 0.03, 0.17);
    const matPaper = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
    [[-0.04, 0.42, 0.02], [0.05, 0.43, -0.03], [0.0, 0.44, 0.04]].forEach(([px, py, pz]) => {
      const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(0.045, 0), matPaper);
      ball.position.set(px, py, pz);
      tc.add(ball);
    });
    tc.add(cyl, rim, lidPivot, pedal);
    tc.userData.customColorMats = [matBin];
    return tc;
  }
  const trashCanGroup = construirPoteBasura3D();
  trashCanGroup.position.set(-8.55, 0, -1.65);
  loftGroup.add(trashCanGroup);
  registrarObjetoEscena3D(trashCanGroup, 'pote_basura', 'Pote de Basura Metálico', true, 0.40, 0.40);

  // 7D. Racks de Servidores Enterprise 42U Hiperrealistas (Puerta frontal microperforada, rieles de aluminio, 8 bahías hot-swap con discos, pantalla LCD de estado y matriz de LEDs parpadeantes)
  const serverLeds = [];
  function construirRackServidorHiperrealista(si) {
    const srvGroup = new THREE.Group();
    const matRackBody = new THREE.MeshPhysicalMaterial({
      color: 0x111622, roughness: 0.32, metalness: 0.82, clearcoat: 0.25, bumpMap: PBR_TEXTURES.texCarbon, bumpScale: 0.003
    });
    const matPerfDoor = new THREE.MeshStandardMaterial({
      map: PBR_TEXTURES.texServerDoor, roughness: 0.42, metalness: 0.75
    });
    // Materiales propios para poder teñir el servidor completo (puerta, rieles, bandejas y bisel)
    const matSrvTray = matBlackFrame.clone();
    const matSrvMetal = matChrome.clone();
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.35, 0.65), matRackBody);
    rack.position.set(0, 1.175, 0);
    rack.castShadow = true; rack.receiveShadow = true;
    srvGroup.add(rack);

    // Puerta frontal microperforada + rieles laterales de aluminio cepillado + manija de seguridad
    const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.24, 0.022), matPerfDoor);
    frontDoor.position.set(0, 1.175, 0.326);
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.038, 2.26, 0.032), matSrvMetal);
    railL.position.set(-0.34, 1.175, 0.328);
    const railR = railL.clone(); railR.position.x = 0.34;
    const doorLatch = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.18, 0.042), matSrvMetal);
    doorLatch.position.set(0.28, 1.18, 0.342);

    // Pantalla LCD de estado y telemetría en la parte superior del rack
    const lcdBezel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.028), matSrvTray);
    lcdBezel.position.set(0, 2.12, 0.336);
    const lcdScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.12), new THREE.MeshBasicMaterial({ map: PBR_TEXTURES.texServerLcd }));
    lcdScreen.position.set(0, 2.12, 0.352);

    srvGroup.add(frontDoor, railL, railR, doorLatch, lcdBezel, lcdScreen);

    // 8 Chasis Blade / Bahías de discos visibles con barras LED y matriz de LEDs de actividad
    for (let r = 0; r < 8; r++) {
      const by = 0.28 + r * 0.215;
      const bladeTray = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.024), matSrvTray);
      bladeTray.position.set(0, by, 0.332);
      srvGroup.add(bladeTray);

      // 4 caddies de disco NVMe/SAS por chasis
      for (let c = 0; c < 4; c++) {
        const caddy = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.09, 0.012), matSrvMetal);
        caddy.position.set(-0.20 + c * 0.133, by - 0.015, 0.346);
        const actDot = new THREE.Mesh(
          new THREE.BoxGeometry(0.018, 0.018, 0.014),
          new THREE.MeshBasicMaterial({ color: ((si + r + c) % 3 === 0) ? 0x3ddc97 : 0x35d6ff })
        );
        actDot.position.set(-0.16 + c * 0.133, by + 0.01, 0.350);
        srvGroup.add(caddy, actDot);
        serverLeds.push(actDot);
      }

      const colLed = (si + r) % 2 === 0 ? 0x35d6ff : 0xff3fa4;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.024, 0.016), new THREE.MeshBasicMaterial({ color: colLed }));
      strip.position.set(0, by + 0.055, 0.348);
      srvGroup.add(strip);
      serverLeds.push(strip);
    }
    // Color completo: cuerpo, puerta, rieles, bandejas, bisel y discos (los LED conservan su color)
    srvGroup.userData.customColorMats = [matRackBody, matPerfDoor, matSrvTray, matSrvMetal];
    return srvGroup;
  }

  [-7.55, -6.55, 6.45, 7.45].forEach((sx, si) => {
    const srvGroup = construirRackServidorHiperrealista(si);
    srvGroup.position.set(sx, 0, -6.25);
    northWallDecorGroup.add(srvGroup);
    registrarObjetoEscena3D(srvGroup, 'servidor_' + (si + 1), 'Rack de Servidores #' + (si + 1), true, 0.76, 0.65);
  });

  const pointLights3D = [];
  const neonTubes3D = [];
  [
    [-8.62, 2.1, -1.20, 0xff3fa4, 'neon1'],
    [-5.55, 2.1, -6.20, 0xc44dff, 'neon1'],
    [ 8.62, 2.1,  3.55, 0x35d6ff, 'neon2']
  ].forEach(([nx, ny, nz, ncol, rolCol]) => {
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 1.65, 10),
      new THREE.MeshBasicMaterial({ color: ncol })
    );
    tube.position.set(nx, ny, nz);
    tube.userData.rolCol = rolCol;
    roomShellGroup.add(tube);
    neonTubes3D.push(tube);
  });

  const hemiLight = new THREE.HemisphereLight(0x90a4c8, 0x38322c, 0.92);
  scene.add(hemiLight);

  const interiorWallFillLight = new THREE.PointLight(0xffffff, 0.55, 36, 1.2);
  interiorWallFillLight.position.set(0, 3.8, 0.5);
  scene.add(interiorWallFillLight);

  const sunLight = new THREE.DirectionalLight(0xffa463, 1.55);
  sunLight.position.set(-8.5, 13.5, -8.5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 55;
  sunLight.shadow.camera.left = -16;
  sunLight.shadow.camera.right = 16;
  sunLight.shadow.camera.top = 14;
  sunLight.shadow.camera.bottom = -14;
  sunLight.shadow.bias = -0.00035;
  scene.add(sunLight);

  function reconstruirLuces3D() {
    pointLights3D.forEach(pl => scene.remove(pl));
    pointLights3D.length = 0;
    (ESC.luces || []).forEach(l => {
      if (!l.activa) return;
      const p3 = normTo3D(l.x, l.y);
      const pl = new THREE.PointLight(l.color, (l.intensidad || 1.0) * 1.4, (l.radio || 0.2) * 32, 1.8);
      pl.position.set(p3.x, l.id === 'l_mesa' ? 1.45 : 2.5, p3.z);
      scene.add(pl);
      pointLights3D.push(pl);
    });
    actualizarSombrasMesa();
  }
  reconstruirLuces3D();

  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 140;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3]     = (Math.random() - 0.5) * 15;
    dustPositions[i * 3 + 1] = 0.5 + Math.random() * 4.5;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 11;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xffd6a5, size: 0.045, transparent: true, opacity: 0.45 })
  );
  scene.add(dustPoints);
