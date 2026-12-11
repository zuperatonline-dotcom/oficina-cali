// Sala loft: paredes, ventanas, puerta, TV, mesa central, pantallas.
  /* ---------- Construcción de la Sala Loft GTA V en 3D ---------- */
  const loftGroup = new THREE.Group();
  scene.add(loftGroup);

  const matBrick = new THREE.MeshStandardMaterial({ map: texBrick, bumpMap: texBrick, bumpScale: 0.035, roughness: 0.85, metalness: 0.05 });
  const matConc  = new THREE.MeshStandardMaterial({ map: texConc, bumpMap: texConc, bumpScale: 0.02, roughness: 0.82, metalness: 0.08 });
  const matFloor = new THREE.MeshStandardMaterial({ map: texFloor, roughness: 0.50, metalness: 0.16 });
  const matBlackFrame = new THREE.MeshStandardMaterial({ color: 0x0d0f14, roughness: 0.35, metalness: 0.72 });
  const matChrome = new THREE.MeshStandardMaterial({ color: 0x9aa3b2, roughness: 0.22, metalness: 0.88 });

  // 1. Piso principal y Alfombras tácticas con borde gris
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), matFloor);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  loftGroup.add(floorMesh);

  const matAlfombraBorde = new THREE.MeshStandardMaterial({ color: 0x565d6b, roughness: 0.82, metalness: 0.08 });
  const matAlfombraCentro = new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.88, metalness: 0.04 });
  const carpetsList3D = [];

  const carpetsMap3D = {};
  function crearAlfombraConBorde(w, d, x, z, idAlf, nombreAlf) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), matAlfombraBorde);
    base.position.y = 0.006;
    base.receiveShadow = true;
    const inner = new THREE.Mesh(new THREE.BoxGeometry(w - 0.48, 0.016, d - 0.48), matAlfombraCentro);
    inner.position.y = 0.009;
    inner.receiveShadow = true;
    g.add(base, inner);
    g.position.set(x, 0, z);
    g.userData.baseW = w;
    g.userData.baseD = d;
    g.userData.esAlfombra = true;
    loftGroup.add(g);
    carpetsList3D.push(g);
    if (idAlf) carpetsMap3D[idAlf] = { group: g, id: idAlf, label: nombreAlf, w, d };
    return g;
  }
  // Alfombra central y dos alfombras laterales 100% simétricas centradas en z = +2.35 (cubriendo exactamente las 3 estaciones de PC en z = -1.30, +2.35 y +6.00 a cada lado)
  crearAlfombraConBorde(4.60, 6.30,  0.00, 1.45, 'alfombra_central', 'Alfombra Central');
  crearAlfombraConBorde(2.55, 9.30, -7.45, 2.35, 'alfombra_izq',     'Alfombra Estaciones Izquierda');
  crearAlfombraConBorde(2.55, 9.30,  7.45, 2.35, 'alfombra_der',     'Alfombra Estaciones Derecha');

  const sceneObjectsRegistry = {};
  const headquartersFurnitureList = [];
  const customAddedPropsGroup = new THREE.Group();
  loftGroup.add(customAddedPropsGroup);

  const roomShellGroup = new THREE.Group();
  loftGroup.add(roomShellGroup);
  roomShellGroup.add(floorMesh);

  const northWallDecorGroup = new THREE.Group();
  loftGroup.add(northWallDecorGroup);
  const eastWallShelvesGroup = new THREE.Group();
  loftGroup.add(eastWallShelvesGroup);

  // Registro con dimensiones reales exactas (sizeW, sizeD) en metros para que la cuadrícula y las colisiones ocupen únicamente el espacio real del objeto
  function registrarObjetoEscena3D(obj3D, idObj, labelObj, esMuebleSede = true, sizeW = 0.80, sizeD = 0.80, extraMeta = null) {
    if (!obj3D) return obj3D;
    obj3D.userData.sceneObjId = idObj;
    obj3D.userData.sceneObjLabel = labelObj;
    obj3D.userData.sizeW = sizeW;
    obj3D.userData.sizeD = sizeD;
    if (extraMeta) Object.assign(obj3D.userData, extraMeta);
    obj3D.traverse(ch => {
      if (ch.isMesh) {
        ch.userData.sceneObjId = idObj;
        ch.userData.sceneObjLabel = labelObj;
      }
    });
    sceneObjectsRegistry[idObj] = {
      id: idObj, label: labelObj, obj: obj3D, esMuebleSede,
      sizeW, sizeD, radius: Math.hypot(sizeW, sizeD) * 0.45,
      meta: extraMeta || {}
    };
    if (esMuebleSede) headquartersFurnitureList.push(obj3D);
    return obj3D;
  }

  carpetsList3D.forEach((cg, idx) => {
    const names = ['Alfombra Central', 'Alfombra Estaciones Izquierda', 'Alfombra Estaciones Derecha'];
    const ids = ['alfombra_central', 'alfombra_izq', 'alfombra_der'];
    const idA = ids[idx] || ('alfombra_' + idx);
    const nmA = names[idx] || 'Alfombra';
    registrarObjetoEscena3D(cg, idA, nmA, true, cg.userData.baseW || 2.55, cg.userData.baseD || 6.30, { esAlfombra: true });
  });

  function crearMallaParedUVMundo(w, h, d, x, y, z, materialPared) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const uv = geo.attributes.uv;
    const tileW = 4.2, tileH = 2.75;
    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i) + x;
      const wy = pos.getY(i) + y;
      const wz = pos.getZ(i) + z;
      const nx = Math.abs(norm.getX(i));
      const nz = Math.abs(norm.getZ(i));
      if (nx > 0.5) {
        uv.setXY(i, (wz + 10.0) / tileW, wy / tileH);
      } else if (nz > 0.5) {
        uv.setXY(i, (wx + 10.0) / tileW, wy / tileH);
      } else {
        uv.setXY(i, (wx + 10.0) / tileW, (wz + 10.0) / tileW);
      }
    }
    uv.needsUpdate = true;
    const m = new THREE.Mesh(geo, materialPared || matBrick);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    return m;
  }

  const northWallMeshes = [];
  const leftWallMeshes = [];
  const rightWallMeshes = [];
  const ceilingMeshes = [];
  const officeColumnsMeshes = [];
  const windowSkyPlanes = [];
  const windowGlassMats = [];

  const backCenterPanel = crearMallaParedUVMundo(3.9, 5.8, 0.26, 0, 2.9, -6.8, matBrick);
  roomShellGroup.add(backCenterPanel);
  northWallMeshes.push(backCenterPanel);

  [[-6.8, 2.9, -6.8, 4.9, 5.8, 0.26], [6.8, 2.9, -6.8, 4.9, 5.8, 0.26],
   [-3.15, 0.55, -6.8, 2.42, 1.1, 0.26], [3.15, 0.55, -6.8, 2.42, 1.1, 0.26],
   [-3.15, 5.15, -6.8, 2.42, 1.3, 0.26], [3.15, 5.15, -6.8, 2.42, 1.3, 0.26]
  ].forEach(([x, y, z, w, h, d]) => {
    const m = crearMallaParedUVMundo(w, h, d, x, y, z, matBrick);
    roomShellGroup.add(m);
    northWallMeshes.push(m);
  });

  const rightWall = crearMallaParedUVMundo(0.28, 5.8, 14.7, 9.2, 2.9, 0.425, matBrick);
  roomShellGroup.add(rightWall);
  rightWallMeshes.push(rightWall);

  const leftWallBase  = crearMallaParedUVMundo(0.28, 1.05, 14.7, -9.2, 0.525,  0.425, matBrick);
  const leftWallTop   = crearMallaParedUVMundo(0.28, 0.95, 14.7, -9.2, 5.325,  0.425, matBrick);
  const leftWallBack  = crearMallaParedUVMundo(0.28, 3.80, 1.72, -9.2, 2.950, -6.060, matBrick);
  const leftWallMid   = crearMallaParedUVMundo(0.28, 3.80, 1.60, -9.2, 2.950, -1.200, matBrick);
  const leftWallFront = crearMallaParedUVMundo(0.28, 3.80, 4.96, -9.2, 2.950,  5.280, matBrick);
  roomShellGroup.add(leftWallBase, leftWallTop, leftWallBack, leftWallMid, leftWallFront);
  leftWallMeshes.push(leftWallBase, leftWallTop, leftWallBack, leftWallMid, leftWallFront);

  // Constructor 5x de Estanterías Metálicas Industriales con objetos apoyados exactamente en y = shelfBoardTopY + (itemHeight / 2) (0.000m de flotación)
  function poblarEstanteriaHiperrealista5x(sh, shelfLevels, shelfThickness, shelfDepth) {
    const matShelfFrame = matBlackFrame.clone();
    const matOrgBoxBody = new THREE.MeshStandardMaterial({ color: 0x263244, roughness: 0.55, metalness: 0.15 });
    const matOrgBoxLid  = new THREE.MeshStandardMaterial({ color: 0x161e2b, roughness: 0.42, metalness: 0.25 });
    const matCardboard  = new THREE.MeshStandardMaterial({ color: 0x8c6d4e, roughness: 0.78, metalness: 0.05 });
    const matLabelWhite = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const matHandleCut  = new THREE.MeshBasicMaterial({ color: 0x090c12 });
    const matPotCeramic = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.22, clearcoat: 0.65 });
    const matSucculent  = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.48 });
    const matTechBox    = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.45, clearcoat: 0.5 });
    const matTechStripe = new THREE.MeshBasicMaterial({ color: 0x35d6ff });

    // Helper para crear caja organizadora con tapa separada, etiqueta frontal y asas recortadas apoyada al 100% sobre topY
    function agregarCajaOrganizadora(topY, zPos, w, bodyH, d, matBody, matLid) {
      const bodyY = topY + bodyH * 0.5;
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, d), matBody);
      body.position.set(0, bodyY, zPos);
      body.castShadow = true; body.receiveShadow = true;

      const lidH = 0.028;
      const lidY = topY + bodyH + lidH * 0.5;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.016, lidH, d + 0.016), matLid);
      lid.position.set(0, lidY, zPos);
      lid.castShadow = true;

      // Etiqueta frontal clasificadora en la cara interior de la sala (-X)
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(d * 0.46, bodyH * 0.36), matLabelWhite);
      lbl.rotation.y = -Math.PI / 2;
      lbl.position.set(-w * 0.5 - 0.002, bodyY, zPos);

      // Asas laterales recortadas
      const handle = new THREE.Mesh(new THREE.BoxGeometry(w + 0.006, 0.024, 0.075), matHandleCut);
      handle.position.set(0, topY + bodyH * 0.72, zPos);
      sh.add(body, lid, lbl, handle);
    }

    // Repisa 1 (Inferior: y = 0.60, topY = 0.62): 2 cajas organizadoras ejecutivas con tapa y etiqueta
    const top1 = shelfLevels[0] + shelfThickness * 0.5;
    agregarCajaOrganizadora(top1, -0.36, 0.36, 0.24, 0.44, matOrgBoxBody, matOrgBoxLid);
    agregarCajaOrganizadora(top1,  0.34, 0.36, 0.24, 0.42, matCardboard, matOrgBoxLid);

    // Repisa 2 (Media-Baja: y = 1.25, topY = 1.27): Pila de 3 libros de tapa dura + Caja de Hardware RTX/Server
    const top2 = shelfLevels[1] + shelfThickness * 0.5;
    const bookColors = [0x1e3a8a, 0x991b1b, 0x065f46];
    let curBookTop = top2;
    bookColors.forEach((bHex, bIdx) => {
      const bH = 0.042;
      const bW = 0.28 - bIdx * 0.015;
      const bD = 0.34 - bIdx * 0.015;
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(bW, bH, bD),
        new THREE.MeshStandardMaterial({ color: bHex, roughness: 0.42 })
      );
      book.position.set(0, curBookTop + bH * 0.5, -0.34);
      book.rotation.y = (bIdx - 1) * 0.08;
      book.castShadow = true; book.receiveShadow = true;
      sh.add(book);
      curBookTop += bH;
    });

    // Caja de hardware tecnológico con banda neón apoyada exactamente sobre top2
    const techH = 0.22;
    const techBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, techH, 0.42), matTechBox);
    techBox.position.set(0, top2 + techH * 0.5, 0.30);
    techBox.castShadow = true; techBox.receiveShadow = true;
    const techStripe = new THREE.Mesh(new THREE.BoxGeometry(0.326, 0.022, 0.424), matTechStripe);
    techStripe.position.set(0, top2 + techH * 0.68, 0.30);
    sh.add(techBox, techStripe);

    // Repisa 3 (Media-Alta: y = 1.90, topY = 1.92): 5 Archivadores Verticales Corporativos con lomo metálico + Planta Suculenta en Maceta de Cerámica
    const top3 = shelfLevels[2] + shelfThickness * 0.5;
    const binderCols = [0x1d4ed8, 0xb91c1c, 0x047857, 0xd97706, 0x334155];
    const binderH = 0.29, binderW = 0.26, binderD = 0.062;
    binderCols.forEach((cHex, idxB) => {
      const bz = -0.48 + idxB * 0.082;
      const binder = new THREE.Mesh(
        new THREE.BoxGeometry(binderW, binderH, binderD),
        new THREE.MeshStandardMaterial({ color: cHex, roughness: 0.46 })
      );
      binder.position.set(0, top3 + binderH * 0.5, bz);
      binder.castShadow = true; binder.receiveShadow = true;
      // Etiqueta de lomo + ojillo metálico
      const spineLbl = new THREE.Mesh(new THREE.PlaneGeometry(binderD * 0.68, 0.09), matLabelWhite);
      spineLbl.rotation.y = -Math.PI / 2;
      spineLbl.position.set(-binderW * 0.5 - 0.002, top3 + binderH * 0.68, bz);
      const ringHole = new THREE.Mesh(new THREE.CircleGeometry(0.010, 12), matChrome);
      ringHole.rotation.y = -Math.PI / 2;
      ringHole.position.set(-binderW * 0.5 - 0.002, top3 + binderH * 0.24, bz);
      sh.add(binder, spineLbl, ringHole);
    });

    // Maceta de cerámica + roseta de planta suculenta apoyada exactamente sobre top3
    const potH = 0.11;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, potH, 16), matPotCeramic);
    pot.position.set(0, top3 + potH * 0.5, 0.38);
    pot.castShadow = true; pot.receiveShadow = true;
    const succ1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 1), matSucculent);
    succ1.scale.set(1.1, 0.65, 1.1);
    succ1.position.set(0, top3 + potH + 0.032, 0.38);
    const succ2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.048, 1), matSucculent);
    succ2.position.set(0, top3 + potH + 0.068, 0.38);
    sh.add(pot, succ1, succ2);

    // Repisa 4 (Superior: y = 2.55, topY = 2.57): Caja organizadora con tapa + Kit de Servidor
    const top4 = shelfLevels[3] + shelfThickness * 0.5;
    agregarCajaOrganizadora(top4, -0.34, 0.35, 0.22, 0.44, matOrgBoxBody, matOrgBoxLid);
    agregarCajaOrganizadora(top4,  0.32, 0.34, 0.20, 0.40, matCardboard, matOrgBoxLid);

    sh.userData.customColorMats = [matShelfFrame];
    return matShelfFrame;
  }

  function crearEstanteriaDerecha(zPos, idEst, nombreEst) {
    const sh = new THREE.Group();
    sh.position.set(8.68, 0, zPos);
    const shelfLevels = [0.60, 1.25, 1.90, 2.55];
    const shelfThickness = 0.04;
    const matShelfFrame = poblarEstanteriaHiperrealista5x(sh, shelfLevels, shelfThickness, 1.60);
    shelfLevels.forEach(y => {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.55, shelfThickness, 1.60), matShelfFrame);
      shelf.position.y = y;
      shelf.castShadow = true; shelf.receiveShadow = true;
      sh.add(shelf);
    });
    [[-0.24, -0.76], [0.24, -0.76], [-0.24, 0.76], [0.24, 0.76]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.8, 0.04), matShelfFrame);
      post.position.set(px, 1.4, pz);
      post.castShadow = true;
      sh.add(post);
    });
    eastWallShelvesGroup.add(sh);
    if (idEst) registrarObjetoEscena3D(sh, idEst, nombreEst, true, 0.60, 1.60);
    return sh;
  }
  crearEstanteriaDerecha(-4.90, 'estante_norte', 'Estantería Industrial Norte');
  crearEstanteriaDerecha(-2.90, 'estante_sur', 'Estantería Industrial Central');

  function crearVentanalIndustrial(w, h, x, y, z, rotY, idVentana, nombreVentana) {
    const g = new THREE.Group();
    const matMarcoVentana = matBlackFrame.clone(); // marco propio: se puede colorear sin afectar al resto
    const skyMat = new THREE.MeshBasicMaterial({ map: texCitySunset, color: 0xffffff });
    const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, h - 0.04), skyMat);
    skyPlane.position.set(0, 0, -0.05);
    g.add(skyPlane);
    windowSkyPlanes.push(skyPlane);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd2a6, transparent: true, opacity: 0.16, roughness: 0.1, metalness: 0.1
    });
    windowGlassMats.push(glassMat);
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat));

    const cols = 4, rows = 5;
    for (let c = 0; c <= cols; c++) {
      const bx = -w / 2 + (c / cols) * w;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, h, 0.08), matMarcoVentana);
      bar.position.set(bx, 0, 0.02);
      bar.castShadow = true;
      g.add(bar);
    }
    for (let r = 0; r <= rows; r++) {
      const by = -h / 2 + (r / rows) * h;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.055, 0.08), matMarcoVentana);
      bar.position.set(0, by, 0.02);
      bar.castShadow = true;
      g.add(bar);
    }
    g.position.set(x, y, z);
    g.rotation.y = rotY || 0;
    roomShellGroup.add(g);
    g.userData.customColorMats = [matMarcoVentana];
    if (idVentana) registrarObjetoEscena3D(g, idVentana, nombreVentana, false, w, 0.10);
    return g;
  }
  northWallMeshes.push(crearVentanalIndustrial(2.4, 3.4, -3.15, 2.8, -6.70, 0, 'ventana_norte_1', 'Ventana Norte Izquierda'));
  northWallMeshes.push(crearVentanalIndustrial(2.4, 3.4,  3.15, 2.8, -6.70, 0, 'ventana_norte_2', 'Ventana Norte Derecha'));
  leftWallMeshes.push(crearVentanalIndustrial(3.2, 3.8, -9.08, 2.95, -3.6, Math.PI / 2, 'ventana_oeste_1', 'Ventana Oeste Norte'));
  leftWallMeshes.push(crearVentanalIndustrial(3.2, 3.8, -9.08, 2.95,  1.2, Math.PI / 2, 'ventana_oeste_2', 'Ventana Oeste Sur'));

  // 2B. Cuarta Pared Sur (z = +7.65)
  const southWallGroup = new THREE.Group();
  roomShellGroup.add(southWallGroup);

  const swLeft = crearMallaParedUVMundo(7.9, 5.8, 0.28, -5.25, 2.9, 7.65, matBrick);
  const swRight = crearMallaParedUVMundo(7.9, 5.8, 0.28, 5.25, 2.9, 7.65, matBrick);
  const swTopLintel = crearMallaParedUVMundo(2.6, 3.0, 0.28, 0, 4.3, 7.65, matBrick);
  const swColL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 5.8, 0.54), matConc);
  swColL.position.set(-4.35, 2.9, 7.46);
  const swColR = new THREE.Mesh(new THREE.BoxGeometry(0.58, 5.8, 0.54), matConc);
  swColR.position.set(4.35, 2.9, 7.46);
  officeColumnsMeshes.push(swColL, swColR);
  const swNeonL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.045, 0.045), new THREE.MeshBasicMaterial({ color: 0x35d6ff }));
  swNeonL.position.set(-6.4, 3.8, 7.48);
  const swNeonR = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.045, 0.045), new THREE.MeshBasicMaterial({ color: 0xff3fa4 }));
  swNeonR.position.set(6.4, 3.8, 7.48);
  southWallGroup.add(swLeft, swRight, swTopLintel, swColL, swColR, swNeonL, swNeonR);

  // 2C. Rodapié 3D Uniforme en las 4 Paredes
  const rodapieGroup = new THREE.Group();
  roomShellGroup.add(rodapieGroup);
  const matRodapie = new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.45, metalness: 0.35 });
  [
    [0, 0.08, -6.64, 18.2, 0.16, 0.06],
    [-5.25, 0.08, 7.49, 7.9, 0.16, 0.06],
    [ 5.25, 0.08, 7.49, 7.9, 0.16, 0.06],
    [-9.04, 0.08, 0.425, 0.06, 0.16, 14.5],
    [ 9.04, 0.08, 0.425, 0.06, 0.16, 14.5]
  ].forEach(([rx, ry, rz, rw, rh, rd]) => {
    const rm = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), matRodapie);
    rm.position.set(rx, ry, rz);
    rodapieGroup.add(rm);
  });

  // 2D. Constructor de 5 Puertas 3D (con icono circular superior de salir sin texto ni letras)
  const exitDoorGroup = new THREE.Group();
  exitDoorGroup.position.set(0, 0, 7.56);
  southWallGroup.add(exitDoorGroup);
  const clickableDoorMeshes = [];

  let puertaConstruidaKey = '';
  function construirPuertaSalida3D(estilo, hexColorPuerta) {
    while (exitDoorGroup.children.length > 0) {
      exitDoorGroup.remove(exitDoorGroup.children[0]);
    }
    clickableDoorMeshes.length = 0;
    const st = estilo || (ESC && ESC.estiloPuerta) || 'madera_clasica';
    const colHex = hexColorPuerta || (ESC && ESC.colorPuerta) || '#7c4a2d';
    puertaConstruidaKey = st + '|' + colHex;
    const colMain = colorExacto(colHex);
    const colDark = colMain.clone().multiplyScalar(0.62);
    const colLight = colMain.clone().lerp(new THREE.Color(0xffffff), 0.18);

    const matDoorMain = new THREE.MeshStandardMaterial({ color: colMain, roughness: 0.46, metalness: 0.14 });
    const matDoorDark = new THREE.MeshStandardMaterial({ color: colDark, roughness: 0.54, metalness: 0.12 });
    const matDoorTrim = new THREE.MeshStandardMaterial({ color: colLight, roughness: 0.38, metalness: 0.20 });
    [[matDoorMain, colMain], [matDoorDark, colDark], [matDoorTrim, colLight]].forEach(([mm, cc]) => pintarExacto(mm, cc, false));
    const matBrass = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.20, metalness: 0.92 });
    const matSteel = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.90 });

    // Botón 3D redondo luminoso sobre la puerta (sin texto)
    const exitRoundMount = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 24), matBlackFrame);
    exitRoundMount.rotation.x = Math.PI / 2;
    exitRoundMount.position.set(0, 3.08, -0.14);
    const exitRoundGlow = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), new THREE.MeshBasicMaterial({ color: 0x3ddc97, side: THREE.DoubleSide }));
    exitRoundGlow.position.set(0, 3.08, -0.19);
    exitDoorGroup.add(exitRoundMount, exitRoundGlow);

    function agregarManillaDetallada(xPos, yPos, matHandle, esPalanca) {
      const hGroup = new THREE.Group();
      hGroup.position.set(xPos, yPos, 0);
      [-0.075, 0.075].forEach(zSide => {
        const dir = zSide < 0 ? -1 : 1;
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.21, 0.016), matHandle);
        plate.position.set(0, 0, zSide);
        const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 10), matBlackFrame);
        keyhole.rotation.x = Math.PI / 2;
        keyhole.position.set(0, -0.055, zSide + dir * 0.006);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 10), matHandle);
        stem.rotation.x = Math.PI / 2;
        stem.position.set(0, 0.03, zSide + dir * 0.03);
        hGroup.add(plate, keyhole, stem);
        if (esPalanca) {
          const lever = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.022, 0.024), matHandle);
          lever.position.set(xPos < 0 ? -0.05 : 0.05, 0.03, zSide + dir * 0.058);
          hGroup.add(lever);
        } else {
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 14), matHandle);
          knob.position.set(0, 0.03, zSide + dir * 0.062);
          hGroup.add(knob);
        }
      });
      exitDoorGroup.add(hGroup);
    }

    if (st === 'madera_clasica') {
      const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.86, 0.34), matDoorDark);
      jambL.position.set(-1.26, 1.43, 0);
      const jambR = jambL.clone(); jambR.position.x = 1.26;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.16, 0.36), matDoorDark);
      lintel.position.set(0, 2.82, 0);
      exitDoorGroup.add(jambL, jambR, lintel);

      [-0.60, 0.60].forEach(lx => {
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.74, 0.10), matDoorMain);
        leaf.position.set(lx, 1.37, 0);
        exitDoorGroup.add(leaf);
        [0.52, 1.36, 2.18].forEach(py => {
          const outerBev = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.58, 0.125), matDoorDark);
          outerBev.position.set(lx, py, 0);
          const innerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.145), matDoorTrim);
          innerPanel.position.set(lx, py, 0);
          exitDoorGroup.add(outerBev, innerPanel);
        });
        [0.45, 1.37, 2.30].forEach(hy => {
          const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.10, 8), matBrass);
          hinge.position.set(lx < 0 ? -1.18 : 1.18, hy, -0.06);
          exitDoorGroup.add(hinge);
        });
      });
      agregarManillaDetallada(-0.13, 1.05, matBrass, true);
      agregarManillaDetallada( 0.13, 1.05, matBrass, true);

    } else if (st === 'ejecutiva_vidrio') {
      const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.84, 0.32), matSteel);
      jambL.position.set(-1.25, 1.42, 0);
      const jambR = jambL.clone(); jambR.position.x = 1.25;
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.10, 0.32), matSteel);
      topBar.position.set(0, 2.80, 0);
      exitDoorGroup.add(jambL, jambR, topBar);

      const matClearGlass = new THREE.MeshPhysicalMaterial({
        color: 0xdbeafe, transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0.12
      });
      const matFrostedBand = new THREE.MeshBasicMaterial({
        color: colMain, transparent: true, opacity: 0.55
      });

      [-0.60, 0.60].forEach(lx => {
        const glassLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.16, 2.72, 0.04), matClearGlass);
        glassLeaf.position.set(lx, 1.36, 0);
        exitDoorGroup.add(glassLeaf);
        [[0.22, -0.46], [2.50, -0.46]].forEach(([cy, ox]) => {
          const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.07), matSteel);
          clamp.position.set(lx < 0 ? lx + ox : lx - ox, cy, 0);
          exitDoorGroup.add(clamp);
        });
        [0.95, 1.35, 1.75].forEach(fy => {
          const band = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.09, 0.05), matFrostedBand);
          band.position.set(lx, fy, 0);
          exitDoorGroup.add(band);
        });
        [-0.07, 0.07].forEach(zs => {
          const pullBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 12), matSteel);
          pullBar.position.set(lx < 0 ? -0.14 : 0.14, 1.22, zs);
          exitDoorGroup.add(pullBar);
        });
      });

    } else if (st === 'corrediza_automatica') {
      const trackRail = new THREE.Mesh(new THREE.BoxGeometry(3.70, 0.14, 0.22), matSteel);
      trackRail.position.set(0, 2.90, -0.14);
      const sensorPod = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.10, 0.16), matBlackFrame);
      sensorPod.position.set(0, 3.02, -0.18);
      const sensorLaser = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.04), new THREE.MeshBasicMaterial({ color: 0x35d6ff }));
      sensorLaser.position.set(0, 3.02, -0.265);
      exitDoorGroup.add(trackRail, sensorPod, sensorLaser);

      const matSlideGlass = new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd, transparent: true, opacity: 0.38, roughness: 0.12, metalness: 0.15
      });

      [[-0.74, -0.10], [0.74, -0.18]].forEach(([lx, lz]) => {
        const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.74, 0.06), matDoorMain);
        frameOuter.position.set(lx, 1.37, lz);
        const glassCenter = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.32, 0.07), matSlideGlass);
        glassCenter.position.set(lx, 1.37, lz);
        [0.85, 1.37, 1.89].forEach(by => {
          const mullion = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.05, 0.075), matDoorDark);
          mullion.position.set(lx, by, lz);
          exitDoorGroup.add(mullion);
        });
        [-0.45, 0.45].forEach(rx => {
          const hanger = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06), matSteel);
          hanger.position.set(lx + rx, 2.80, lz);
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), matBrass);
          wheel.rotation.x = Math.PI / 2;
          wheel.position.set(lx + rx, 2.90, lz);
          exitDoorGroup.add(hanger, wheel);
        });
        const flushPull = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.08), matSteel);
        flushPull.position.set(lx < 0 ? lx + 0.54 : lx - 0.54, 1.12, lz);
        exitDoorGroup.add(frameOuter, glassCenter, flushPull);
      });

    } else if (st === 'arco_ejecutivo') {
      const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.40, 0.34), matDoorDark);
      jambL.position.set(-1.24, 1.20, 0);
      const jambR = jambL.clone(); jambR.position.x = 1.24;
      const archCrown = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.11, 10, 28, Math.PI), matDoorDark);
      archCrown.position.set(0, 2.38, -0.05);
      const transomGlass = new THREE.Mesh(
        new THREE.CircleGeometry(1.18, 24, 0, Math.PI),
        new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
      );
      transomGlass.position.set(0, 2.38, -0.04);
      exitDoorGroup.add(jambL, jambR, archCrown, transomGlass);
      [0.25, 0.50, 0.75].forEach(f => {
        const ang = f * Math.PI;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.12, 0.06), matBrass);
        spoke.position.set(Math.cos(ang) * 0.55, 2.38 + Math.sin(ang) * 0.55, -0.04);
        spoke.rotation.z = ang - Math.PI / 2;
        exitDoorGroup.add(spoke);
      });
      [-0.58, 0.58].forEach(lx => {
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.14, 2.36, 0.11), matDoorMain);
        leaf.position.set(lx, 1.18, 0);
        const longPanel = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.88, 0.14), matDoorTrim);
        longPanel.position.set(lx, 1.18, 0);
        const goldInlay = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.92, 0.125), matBrass);
        goldInlay.position.set(lx, 1.18, 0);
        exitDoorGroup.add(leaf, goldInlay, longPanel);
      });
      agregarManillaDetallada(-0.12, 1.05, matBrass, false);
      agregarManillaDetallada( 0.12, 1.05, matBrass, false);

    } else {
      const frameArmor = new THREE.Mesh(new THREE.BoxGeometry(2.68, 2.88, 0.34), matDoorDark);
      frameArmor.position.y = 1.44;
      exitDoorGroup.add(frameArmor);
      [-0.60, 0.60].forEach(lx => {
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.72, 0.15), matDoorMain);
        leaf.position.set(lx, 1.36, 0);
        const visorGlass = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.92, 0.18),
          new THREE.MeshBasicMaterial({ color: 0x35d6ff, transparent: true, opacity: 0.52 })
        );
        visorGlass.position.set(lx, 1.78, 0);
        const pushBar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.05, 0.21), matSteel);
        pushBar.position.set(lx, 1.02, 0);
        exitDoorGroup.add(leaf, visorGlass, pushBar);
        [0.42, 1.05, 1.68, 2.30].forEach(by => {
          const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.20, 8), matSteel);
          bolt.rotation.x = Math.PI / 2;
          bolt.position.set(lx < 0 ? -1.06 : 1.06, by, 0);
          exitDoorGroup.add(bolt);
        });
      });
      const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.024, 10, 24), matSteel);
      wheelRing.position.set(-0.58, 1.32, -0.11);
      exitDoorGroup.add(wheelRing);
      for (let s = 0; s < 4; s++) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.38, 8), matSteel);
        spoke.rotation.z = (s * Math.PI) / 4;
        spoke.position.set(-0.58, 1.32, -0.11);
        exitDoorGroup.add(spoke);
      }
      agregarManillaDetallada(0.15, 1.05, matSteel, true);
    }

    exitDoorGroup.traverse(m => {
      if (m.isMesh) {
        m.userData.isExitDoor = true;
        clickableDoorMeshes.push(m);
      }
    });
  }
  construirPuertaSalida3D((ESC && ESC.estiloPuerta) || 'madera_clasica', (ESC && ESC.colorPuerta) || '#7c4a2d');

  // 3. Columnas de Hormigón Armado: ubicadas en z = +3.55 en las paredes laterales (jamás cerca de las estanterías z=-4.9..-2.9 ni de las ventanas)
  [[-5.55, -6.52], [5.55, -6.52], [-8.92, -1.20], [8.92, 3.55]].forEach(([cx, cz], cIdx) => {
    // Material propio (matConc se comparte con el techo) y se tiñe con color liso para que salga el elegido
    const matColumna = matConc.clone();
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.56, 5.8, 0.56), matColumna);
    col.userData.customColorMats = [matColumna];
    col.position.set(cx, 2.9, cz);
    col.castShadow = true;
    col.receiveShadow = true;
    roomShellGroup.add(col);
    officeColumnsMeshes.push(col);
    registrarObjetoEscena3D(col, 'columna_' + (cIdx + 1), 'Columna de Pared #' + (cIdx + 1), false, 0.60, 0.60);
  });

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), matConc);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 5.75;
  roomShellGroup.add(ceiling);
  ceilingMeshes.push(ceiling);
  for (let z = -6.0; z <= 4.5; z += 2.6) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.38, 0.42), matConc);
    beam.position.set(0, 5.56, z);
    roomShellGroup.add(beam);
    ceilingMeshes.push(beam);
  }
  [-4.35, 0, 4.35].forEach(x => {
    const beamL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 15), matConc);
    beamL.position.set(x, 5.56, 0);
    roomShellGroup.add(beamL);
    ceilingMeshes.push(beamL);
  });

  const matLedWhite = new THREE.MeshBasicMaterial({ color: 0xeaf4ff });
  [-3.1, 0, 3.1].forEach(lx => {
    const lampBox = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.22), matBlackFrame);
    lampBox.position.set(lx, 5.05, -3.2);
    const lampGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.18), matLedWhite);
    lampGlow.rotation.x = Math.PI / 2;
    lampGlow.position.set(lx, 5.00, -3.2);
    roomShellGroup.add(lampBox, lampGlow);
    ceilingMeshes.push(lampBox, lampGlow);
  });

  // 4. Smart TV 3D Gigante de 85" Ultra-HD con Reproductor de Videos Animados en Vivo (Fogata 4K, Paisajes, Pacas de Dinero y Telemetría) + PlayStation 5
  // Smart TV 85" centrado en su propio origen local (z=0) para poder moverse y colgarse en cualquiera de las 4 paredes sin desaparecer jamás
  const tvCaliGroup = new THREE.Group();
  tvCaliGroup.position.set(0, 0, -6.58);
  northWallDecorGroup.add(tvCaliGroup);

  actualizarTexturaHeaderPizarra();
  const headerBoardMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.64, 0.92),
    new THREE.MeshBasicMaterial({ map: pizarraHeaderTex })
  );
  headerBoardMesh.position.set(0, 4.18, 0.08);
  tvCaliGroup.add(headerBoardMesh);

  const matTvChassis = new THREE.MeshStandardMaterial({ color: 0x0d111a, roughness: 0.22, metalness: 0.88 });
  const matTvTrim = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.25, metalness: 0.92 });
  const mainBoardFrame = new THREE.Mesh(new THREE.BoxGeometry(3.88, 3.36, 0.09), matTvChassis);
  mainBoardFrame.position.set(0, 3.04, 0.02);
  mainBoardFrame.castShadow = true;
  const tvMetallicRim = new THREE.Mesh(new THREE.BoxGeometry(3.94, 3.42, 0.05), matTvTrim);
  tvMetallicRim.position.set(0, 3.04, 0.0);
  const tvChinBar = new THREE.Mesh(new THREE.BoxGeometry(3.88, 0.06, 0.11), matTvTrim);
  tvChinBar.position.set(0, 1.38, 0.04);
  const tvStandbyLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.022, 0.12), new THREE.MeshBasicMaterial({ color: 0x35d6ff }));
  tvStandbyLed.position.set(0, 1.38, 0.05);
  const tvAmbilight = new THREE.Mesh(
    new THREE.PlaneGeometry(4.25, 3.70),
    new THREE.MeshBasicMaterial({ color: 0xff7b29, transparent: true, opacity: 0.20 })
  );
  tvAmbilight.position.set(0, 3.04, -0.02);
  tvCaliGroup.add(tvAmbilight, tvMetallicRim, mainBoardFrame, tvChinBar, tvStandbyLed);
  tvCaliGroup.userData.customColorMats = [matTvTrim, matTvChassis];
  tvCaliGroup.userData.esLuzPared = true;

  // Lienzo de video animado en vivo para la pantalla principal del Smart TV 85"
  const tvVideoCanvas = document.createElement('canvas');
  tvVideoCanvas.width = 512; tvVideoCanvas.height = 312;
  const tvVideoCtx = tvVideoCanvas.getContext('2d');
  const tvVideoTex = new THREE.CanvasTexture(tvVideoCanvas);
  tvVideoTex.encoding = THREE.sRGBEncoding;

  const mainBoardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.64, 2.22),
    new THREE.MeshBasicMaterial({ map: tvVideoTex })
  );
  mainBoardFace.position.set(0, 2.55, 0.075);
  tvCaliGroup.add(mainBoardFace);

  const pinPoints3D = [new THREE.Vector3(-1.1, 3.1, 0.08), new THREE.Vector3(1.1, 2.1, 0.08)];
  const redStringLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pinPoints3D),
    new THREE.LineBasicMaterial({ color: 0x35d6ff, transparent: true, opacity: 0.0 })
  );
  tvCaliGroup.add(redStringLine);
  registrarObjetoEscena3D(tvCaliGroup, 'pizarra_cali', 'Smart TV 85" 4K (Videos en Vivo)', true, 3.80, 0.30, { esLuzPared: true });

  // Controlador de rotación automática o fija de canales del Smart TV 85" según velocidad en minutos
  const CANALES_TV_LISTA = ['fogata', 'paisajes', 'pacas_dinero', 'telemetria', 'galaxia'];
  let ultimoCambioCanalTV = performance.now();

  function verificarRotacionDinamicaTV(time) {
    if (!ESC) return;
    if (ESC.modoAnimTV === 'dinamica') {
      const mins = Math.max(0.1, Number(ESC.velocidadTVMinutos) || 1);
      const intervaloMs = mins * 60000;
      if (time - ultimoCambioCanalTV >= intervaloMs) {
        ultimoCambioCanalTV = time;
        const idxAct = CANALES_TV_LISTA.indexOf(ESC.canalTV || 'fogata');
        ESC.canalTV = CANALES_TV_LISTA[(idxAct + 1) % CANALES_TV_LISTA.length];
        if ($('wTvCanal')) $('wTvCanal').value = ESC.canalTV;
        if ($('edCanalTV')) $('edCanalTV').value = ESC.canalTV;
      }
    } else {
      ultimoCambioCanalTV = time;
    }
  }

  // Renderizador de 5 canales de video animados en el Smart TV 85" (Fogata 4K, Paisajes, Pacas de Dinero, Telemetría, Galaxia Neón)
  function actualizarVideoSmartTV(time) {
    verificarRotacionDinamicaTV(time);
    const canal = (ESC && ESC.canalTV) || 'fogata';
    const g = tvVideoCtx;
    const Wv = 512, Hv = 312;
    const t = time * 0.001;

    if (canal === 'fogata') {
      if (tvAmbilight && tvAmbilight.material) tvAmbilight.material.color.setHex(0xff6b1a);
      const bg = g.createRadialGradient(256, 250, 20, 256, 180, 290);
      bg.addColorStop(0, '#451204');
      bg.addColorStop(0.55, '#180602');
      bg.addColorStop(1, '#050408');
      g.fillStyle = bg;
      g.fillRect(0, 0, Wv, Hv);

      // Troncos de madera ardientes con brasas incandescentes
      g.save();
      g.translate(256, 262);
      [[-0.22, -95, -14, 190, 28], [0.24, -95, -14, 190, 28], [0, -75, -4, 150, 24]].forEach(([ang, x, y, w, h]) => {
        g.save();
        g.rotate(ang);
        g.fillStyle = '#2b1409';
        g.fillRect(x, y, w, h);
        g.fillStyle = `rgba(255, 90, 15, ${0.45 + Math.sin(t * 6 + ang * 4) * 0.25})`;
        g.fillRect(x + 18, y + 3, w - 36, 7);
        g.restore();
      });
      g.restore();

      // Lenguas de fuego multicapa dinámicas
      for (let i = 0; i < 28; i++) {
        const phase = t * (4.2 + (i % 5) * 0.6) + i * 1.1;
        const fx = 256 + ((i - 13.5) * 8.2) + Math.sin(phase) * 12;
        const fh = 75 + Math.sin(phase * 1.3) * 38 + (14 - Math.abs(i - 13.5)) * 6.5;
        const fw = 22 + (14 - Math.abs(i - 13.5)) * 1.8;
        const fy = 262;
        const fg = g.createLinearGradient(fx, fy, fx, fy - fh);
        fg.addColorStop(0, 'rgba(255, 255, 210, 0.92)');
        fg.addColorStop(0.35, 'rgba(255, 175, 25, 0.82)');
        fg.addColorStop(0.75, 'rgba(235, 55, 10, 0.55)');
        fg.addColorStop(1, 'rgba(180, 15, 0, 0.0)');
        g.fillStyle = fg;
        g.beginPath();
        g.moveTo(fx - fw, fy);
        g.quadraticCurveTo(fx - fw * 0.6 + Math.cos(phase) * 14, fy - fh * 0.55, fx + Math.sin(phase) * 10, fy - fh);
        g.quadraticCurveTo(fx + fw * 0.6 + Math.cos(phase) * 14, fy - fh * 0.55, fx + fw, fy);
        g.closePath();
        g.fill();
      }
      // Chispas ascendentes
      for (let s = 0; s < 22; s++) {
        const sy = 255 - ((t * 68 + s * 37) % 235);
        const sx = 256 + Math.sin(t * 3 + s * 2.1) * (40 + (s % 5) * 18);
        g.fillStyle = s % 2 === 0 ? '#fde047' : '#fb923c';
        g.beginPath(); g.arc(sx, sy, 1.8 + (s % 2), 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,0.65)';
      g.font = '700 11px Inter, sans-serif';
      g.fillText('🔥 4K ULTRA HD · FOGATA AMBIENTAL EN VIVO', 16, 24);

    } else if (canal === 'paisajes') {
      if (tvAmbilight && tvAmbilight.material) tvAmbilight.material.color.setHex(0x38bdf8);
      const skyG = g.createLinearGradient(0, 0, 0, 195);
      skyG.addColorStop(0, '#0f172a');
      skyG.addColorStop(0.45, '#1e3a8a');
      skyG.addColorStop(0.78, '#f97316');
      skyG.addColorStop(1, '#fde047');
      g.fillStyle = skyG;
      g.fillRect(0, 0, Wv, 195);

      // Sol poniente reflejándose en el lago
      const sunY = 148 + Math.sin(t * 0.4) * 10;
      const sunGrd = g.createRadialGradient(256, sunY, 8, 256, sunY, 64);
      sunGrd.addColorStop(0, '#fffbeb');
      sunGrd.addColorStop(0.4, 'rgba(253, 224, 71, 0.75)');
      sunGrd.addColorStop(1, 'rgba(249, 115, 22, 0)');
      g.fillStyle = sunGrd;
      g.beginPath(); g.arc(256, sunY, 64, 0, Math.PI * 2); g.fill();

      // Cordilleras y montañas nevadas en capas con parallax
      [[0.15, '#1e1b4b', 135], [0.35, '#1e293b', 160], [0.65, '#0f172a', 182]].forEach(([spd, col, baseY], li) => {
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(0, 195);
        for (let x = 0; x <= Wv; x += 16) {
          const mh = Math.sin((x + t * 18 * spd) * 0.018 + li * 2) * 32 + Math.cos((x + t * 10 * spd) * 0.045) * 16;
          g.lineTo(x, baseY - Math.abs(mh));
        }
        g.lineTo(Wv, 195);
        g.closePath();
        g.fill();
      });

      // Lago cristalino con ondas de agua animadas
      const lakeG = g.createLinearGradient(0, 195, 0, Hv);
      lakeG.addColorStop(0, '#ea580c');
      lakeG.addColorStop(0.35, '#1d4ed8');
      lakeG.addColorStop(1, '#090d16');
      g.fillStyle = lakeG;
      g.fillRect(0, 195, Wv, Hv - 195);
      for (let w = 0; w < 18; w++) {
        const wy = 200 + w * 6;
        const ww = 65 - w * 2.2 + Math.sin(t * 4 + w) * 14;
        g.fillStyle = 'rgba(254, 240, 138, 0.45)';
        g.fillRect(256 - ww / 2 + Math.sin(t * 3 + w * 0.7) * 8, wy, ww, 2.2);
      }
      g.fillStyle = 'rgba(255,255,255,0.75)';
      g.font = '700 11px Inter, sans-serif';
      g.fillText('🏔️ 4K NATURALEZA · LAGO ALPINO EN VIVO', 16, 24);

    } else if (canal === 'pacas_dinero') {
      if (tvAmbilight && tvAmbilight.material) tvAmbilight.material.color.setHex(0x22c55e);
      const bg = g.createRadialGradient(256, 156, 20, 256, 156, 280);
      bg.addColorStop(0, '#064e3b');
      bg.addColorStop(0.6, '#022c22');
      bg.addColorStop(1, '#020617');
      g.fillStyle = bg;
      g.fillRect(0, 0, Wv, Hv);

      // Lluvia y bóveda de pacas de $100 USD y lingotes de oro
      for (let i = 0; i < 24; i++) {
        const bx = (i * 73 + Math.sin(t * 1.8 + i) * 28) % (Wv - 60);
        const by = ((t * (55 + (i % 5) * 14) + i * 47) % (Hv + 50)) - 30;
        const rot = Math.sin(t * 2.5 + i) * 0.35;
        g.save();
        g.translate(bx + 30, by + 15);
        g.rotate(rot);
        // Fajo 3D de $100
        g.fillStyle = '#15803d';
        g.fillRect(-34, -15, 68, 30);
        g.strokeStyle = '#86efac';
        g.lineWidth = 2;
        g.strokeRect(-31, -12, 62, 24);
        g.fillStyle = '#eab308';
        g.fillRect(-8, -16, 16, 32);
        g.fillStyle = '#dcfce7';
        g.font = '800 11px Inter, sans-serif';
        g.fillText('$100', -27, 4);
        g.restore();
      }
      g.fillStyle = 'rgba(6, 20, 14, 0.82)';
      g.fillRect(110, 232, 292, 58);
      g.strokeStyle = '#fbbf24';
      g.lineWidth = 2;
      g.strokeRect(110, 232, 292, 58);
      g.fillStyle = '#4ade80';
      g.font = '800 22px Barlow Condensed, Inter, sans-serif';
      g.fillText('💵 BÓVEDA · DECORATIVA', 128, 262);
      g.fillStyle = '#fde68a';
      g.font = '600 11px Inter, sans-serif';
      g.fillText('SIN DATO REAL · SOLO AMBIENTE', 132, 280);

    } else if (canal === 'galaxia') {
      if (tvAmbilight && tvAmbilight.material) tvAmbilight.material.color.setHex(0xa855f7);
      const bg = g.createRadialGradient(256, 156, 10, 256, 156, 260);
      bg.addColorStop(0, '#3b0764');
      bg.addColorStop(0.5, '#0f172a');
      bg.addColorStop(1, '#020617');
      g.fillStyle = bg;
      g.fillRect(0, 0, Wv, Hv);
      for (let i = 0; i < 65; i++) {
        const ang = (i * 0.42) + t * 0.65;
        const rad = ((i * 19 + t * 40) % 220);
        const sx = 256 + Math.cos(ang) * rad * 1.25;
        const sy = 156 + Math.sin(ang) * rad * 0.72;
        g.fillStyle = (i % 3 === 0) ? '#38bdf8' : ((i % 2 === 0) ? '#f472b6' : '#fde047');
        g.beginPath(); g.arc(sx, sy, 1.5 + (i % 3), 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,0.80)';
      g.font = '700 11px Inter, sans-serif';
      g.fillText('🌌 4K COSMOS · NEBULOSA & GALAXIA EN VIVO', 16, 24);
    } else {
      // 'telemetria'
      if (tvAmbilight && tvAmbilight.material) tvAmbilight.material.color.setHex(0x35d6ff);
      g.fillStyle = '#07111d';
      g.fillRect(0, 0, Wv, Hv);
      g.strokeStyle = '#35d6ff55';
      g.lineWidth = 2;
      g.strokeRect(8, 8, Wv - 16, Hv - 16);
      AG.forEach((a, idx) => {
        const y = 36 + idx * 42;
        g.fillStyle = '#0f1c2e';
        g.fillRect(20, y, Wv - 40, 34);
        g.fillStyle = a.color || '#35d6ff';
        g.fillRect(20, y, 6, 34);
        g.fillStyle = '#f8fafc';
        g.font = '700 13px Inter, sans-serif';
        g.fillText((a.apodo ? a.apodo.toUpperCase() + ' · ' : '') + a.nombre, 36, y + 15);
        g.fillStyle = '#94a3b8';
        g.font = '500 11px Inter, sans-serif';
        g.fillText(a.tarea || 'Operativo', 36, y + 29);
        const wProg = Math.max(12, ((Number(a.progreso) || 50) / 100) * 140);
        g.fillStyle = '#1e293b';
        g.fillRect(Wv - 175, y + 11, 140, 12);
        g.fillStyle = a.color || '#3ddc97';
        g.fillRect(Wv - 175, y + 11, wProg, 12);
      });
    }
    tvVideoTex.needsUpdate = true;
  }

  // 4B. Mueble Multimedia Flotante + Consola PlayStation 5 (Play 5) 3D Detallada y 2 Mandos DualSense
  const ps5Group = new THREE.Group();
  ps5Group.position.set(0, 0, -6.26);
  northWallDecorGroup.add(ps5Group);

  function construirModeloPlayStation5() {
    const g = new THREE.Group();
    const matConsoleShelf = new THREE.MeshStandardMaterial({ color: 0x161b26, roughness: 0.35, metalness: 0.65 });
    const matPs5White = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.08 });
    const matPs5Black = new THREE.MeshStandardMaterial({ color: 0x090c12, roughness: 0.12, metalness: 0.78 });
    const matPs5BlueLed = new THREE.MeshBasicMaterial({ color: 0x0072ce });

    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.08, 0.56), matConsoleShelf);
    shelf.position.set(0, 0.58, 0);
    shelf.castShadow = true; shelf.receiveShadow = true;
    const shelfLed = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.018, 0.57), matPs5BlueLed);
    shelfLed.position.set(0, 0.54, 0);
    g.add(shelf, shelfLed);

    const consoleUnit = new THREE.Group();
    consoleUnit.position.set(-0.62, 0.62, 0.02);
    const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.026, 24), matPs5Black);
    standBase.position.y = 0.013;
    const coreBlack = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.48, 0.28), matPs5Black);
    coreBlack.position.y = 0.25;
    coreBlack.castShadow = true;
    const ledStripL = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.45, 0.285), matPs5BlueLed);
    ledStripL.position.set(-0.048, 0.25, 0.004);
    const ledStripR = ledStripL.clone();
    ledStripR.position.x = 0.048;
    const plateL = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.51, 0.30), matPs5White);
    plateL.position.set(-0.064, 0.26, 0);
    plateL.rotation.z = 0.035;
    plateL.castShadow = true;
    const plateR = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.51, 0.30), matPs5White);
    plateR.position.set(0.064, 0.26, 0);
    plateR.rotation.z = -0.035;
    plateR.castShadow = true;
    const discDrive = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.24), matPs5White);
    discDrive.position.set(0.082, 0.16, 0.01);
    const discSlot = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.16, 0.012), matPs5Black);
    discSlot.position.set(0.096, 0.16, 0.125);
    consoleUnit.add(standBase, coreBlack, ledStripL, ledStripR, plateL, plateR, discDrive, discSlot);
    g.add(consoleUnit);

    [0.12, 0.56].forEach((cx, idx) => {
      const ctrl = new THREE.Group();
      ctrl.position.set(cx, 0.645, 0.06);
      ctrl.rotation.y = idx === 0 ? 0.25 : -0.22;
      const bodyW = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.038, 0.11), matPs5White);
      bodyW.castShadow = true;
      const gripL = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.042, 0.13), matPs5White);
      gripL.position.set(-0.068, -0.004, 0.035);
      gripL.rotation.y = 0.24;
      const gripR = gripL.clone();
      gripR.position.x = 0.068;
      gripR.rotation.y = -0.24;
      const lowerBlack = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.026, 0.08), matPs5Black);
      lowerBlack.position.set(0, -0.006, 0.025);
      const touchpad = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.012, 0.048), matPs5White);
      touchpad.position.set(0, 0.021, -0.015);
      const touchLed = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.008, 0.052), matPs5BlueLed);
      touchLed.position.set(0, 0.019, -0.015);
      const stickL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.012, 0.026, 10), matPs5Black);
      stickL.position.set(-0.032, 0.026, 0.022);
      const stickR = stickL.clone();
      stickR.position.x = 0.032;
      ctrl.add(bodyW, gripL, gripR, lowerBlack, touchLed, touchpad, stickL, stickR);
      g.add(ctrl);
    });
    return g;
  }
  ps5Group.add(construirModeloPlayStation5());
  registrarObjetoEscena3D(ps5Group, 'consola_ps5', 'PlayStation 5 (Play 5) + 2 Mandos DualSense', true, 1.60, 0.56);

  // 5. Mesa Táctica Central 3D con Mapa Holográfico y Relieve 3D
  const tableGroup = new THREE.Group();
  tableGroup.position.set(0, 0, 1.45);
  loftGroup.add(tableGroup);

  // Material propio: antes compartía matBlackFrame con los marcos de las ventanas y al teñir la mesa cambiaba también las ventanas
  const matTableBase = matBlackFrame.clone();
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.78, 2.55), matTableBase);
  tableBase.position.y = 0.39;
  tableBase.castShadow = true;
  tableBase.receiveShadow = true;
  tableGroup.add(tableBase);

  const matTableRim = new THREE.MeshStandardMaterial({ color: 0x3b424d, roughness: 0.32, metalness: 0.75 });
  const tableTopRim = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.10, 3.48), matTableRim);
  tableTopRim.position.y = 0.83;
  tableTopRim.castShadow = true;
  tableTopRim.receiveShadow = true;
  tableGroup.add(tableTopRim);

  const matMapSurface = new THREE.MeshStandardMaterial({
    map: texMapaMesa,
    emissive: 0x268fd9,
    emissiveMap: texMapaMesa,
    emissiveIntensity: 1.0,
    roughness: 0.16,
    metalness: 0.22
  });
  const mapSurfaceMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.28, 3.18), matMapSurface);
  mapSurfaceMesh.rotation.x = -Math.PI / 2;
  mapSurfaceMesh.position.y = 0.885;
  tableGroup.add(mapSurfaceMesh);

  const holoGroup = new THREE.Group();
  holoGroup.position.y = 0.90;
  tableGroup.add(holoGroup);

  const holoRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.58, 48),
    new THREE.MeshBasicMaterial({ color: 0x35d6ff, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
  );
  holoRing.rotation.x = -Math.PI / 2;
  holoRing.position.y = 0.02;
  holoGroup.add(holoRing);

  // Tiras de luz LED perimetrales e inferiores en la Mesa Táctica Central + 5 Diseños Predeterminados de Mesa
  const matTableLedGlow = new THREE.MeshBasicMaterial({ color: 0x35d6ff });
  const tableRimLedTop = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.024, 3.52), matTableLedGlow);
  tableRimLedTop.position.y = 0.875;
  const tableRimLedBot = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.03, 2.62), matTableLedGlow);
  tableRimLedBot.position.y = 0.02;
  const tableDecorExtraGroup = new THREE.Group();
  tableGroup.add(tableRimLedTop, tableRimLedBot, tableDecorExtraGroup);

  // Luces bajo la mesa: tira LED bajo el voladizo, resplandor en el piso y una luz puntual que ilumina el suelo alrededor
  const matBajoMesa = new THREE.MeshBasicMaterial({ color: 0x35d6ff, transparent: true, opacity: 0.95, toneMapped: false });
  const grupoBajoMesa = new THREE.Group();
  [[0, -1.60, 2.40, 0.03], [0, 1.60, 2.40, 0.03], [-1.19, 0, 0.03, 3.20], [1.19, 0, 0.03, 3.20]].forEach(([x, z, w, d]) => {
    const tira = new THREE.Mesh(new THREE.BoxGeometry(w, 0.024, d), matBajoMesa);
    tira.position.set(x, 0.772, z);
    grupoBajoMesa.add(tira);
  });
  const matGlowPisoMesa = new THREE.MeshBasicMaterial({
    map: texturaGlowRect(), color: 0x35d6ff, transparent: true, opacity: 0.8,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  });
  const glowPisoMesa = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 6.0), matGlowPisoMesa);
  glowPisoMesa.rotation.x = -Math.PI / 2;
  glowPisoMesa.position.y = 0.05;
  grupoBajoMesa.add(glowPisoMesa);
  const luzBajoMesa = new THREE.PointLight(0x35d6ff, 1.5, 5.8, 2);
  luzBajoMesa.position.set(0, 0.32, 0);
  grupoBajoMesa.add(luzBajoMesa);
  tableGroup.add(grupoBajoMesa);
  luminariasLatiendo.push(t => {
    const v = 0.5 + 0.5 * Math.sin(t * (Math.PI * 2 / 8));
    matGlowPisoMesa.opacity = 0.55 + 0.30 * v;
    luzBajoMesa.intensity = 1.2 + 0.5 * v;
  });
  function actualizarLucesBajoMesa() {
    const c = colorExacto(colorBaseMesaHex());
    matBajoMesa.color.copy(c);
    matGlowPisoMesa.color.copy(c);
    luzBajoMesa.color.copy(c);
  }

  // Lógica de sombras de la mesa: con sus luces prendidas (Luz Holograma Mesa + luces de abajo) la mesa no necesita proyectar
  // sombra; con las luces apagadas vuelve a proyectarla. Las luces de abajo solo se ven si esa luz está prendida.
  function actualizarSombrasMesa() {
    const lMesa = (ESC && ESC.luces || []).find(l => l.id === 'l_mesa');
    const lucesPrendidas = !lMesa || lMesa.activa !== false;
    tableBase.castShadow = !lucesPrendidas;
    tableTopRim.castShadow = !lucesPrendidas;
    grupoBajoMesa.visible = lucesPrendidas;
  }

  function aplicarDisenoMesaCentral3D(diseno, hexLuz) {
    const ds = diseno || (ESC && ESC.disenoMesaCentral) || 'tactica_cali';
    const colLuz = new THREE.Color(hexLuz || (ESC && ESC.colorLuzMesa) || '#35d6ff');
    if (!(ESC && ESC.coloresObjetos && ESC.coloresObjetos['mesa_central'])) matTableLedGlow.color.copy(colLuz);
    if (holoRing && holoRing.material) {
      holoRing.material.color.copy(colorExacto(colorOpuestoHex(colorBaseMesaHex(), 0)));
      holoRing.material.toneMapped = false;
    }
    actualizarLucesBajoMesa();
    // con color propio elegido para la mesa, la superficie no se vuelve a iluminar con el color de las luces
    if (matMapSurface && !(ESC && ESC.coloresObjetos && ESC.coloresObjetos['mesa_central'])) matMapSurface.emissive.copy(colLuz);

    while (tableDecorExtraGroup.children.length > 0) {
      tableDecorExtraGroup.remove(tableDecorExtraGroup.children[0]);
    }

    if (ds === 'ejecutiva_marmol') {
      tableTopRim.material.color.setHex(0xd4af37);
      tableTopRim.material.metalness = 0.90;
      tableTopRim.material.roughness = 0.20;
      tableBase.material.color.setHex(0x111318);
    } else if (ds === 'cristal_neon') {
      tableTopRim.material.color.copy(colLuz);
      tableTopRim.material.metalness = 0.85;
      tableTopRim.material.roughness = 0.12;
      tableBase.material.color.setHex(0x0b1322);
      [[-1.1, -1.5], [1.1, -1.5], [-1.1, 1.5], [1.1, 1.5]].forEach(([px, pz]) => {
        const neonPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.82, 12), matTableLedGlow);
        neonPillar.position.set(px, 0.41, pz);
        tableDecorExtraGroup.add(neonPillar);
      });
    } else if (ds === 'boveda_oro') {
      tableTopRim.material.color.setHex(0xfbbf24);
      tableTopRim.material.metalness = 0.94;
      tableTopRim.material.roughness = 0.16;
      const matGoldBar = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.18, metalness: 0.95 });
      for (let gx = -0.45; gx <= 0.45; gx += 0.30) {
        for (let gz = -0.60; gz <= 0.60; gz += 0.40) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.09), matGoldBar);
          bar.position.set(gx, 0.91, gz);
          tableDecorExtraGroup.add(bar);
        }
      }
    } else if (ds === 'madera_nogal') {
      tableTopRim.material.color.setHex(0x5c341d);
      tableTopRim.material.metalness = 0.12;
      tableTopRim.material.roughness = 0.42;
      tableBase.material.color.setHex(0x2b180e);
    } else {
      tableTopRim.material.color.setHex(0x3b424d);
      tableTopRim.material.metalness = 0.75;
      tableTopRim.material.roughness = 0.32;
      tableBase.material.color.setHex(0x161920);
    }
    // Color libre elegido por el usuario: manda sobre el color del diseño (solo mesa, nunca ventanas)
    const hexMesaLibre = ESC && ESC.coloresObjetos && ESC.coloresObjetos['mesa_central'];
    if (hexMesaLibre) {
      pintarExacto(tableTopRim.material, colorExacto(hexMesaLibre), false);
      pintarExacto(tableBase.material, colorExacto(hexMesaLibre), false);
    }
    tableTopRim.material.needsUpdate = true;
    tableBase.material.needsUpdate = true;
  }

  const matWireHolo = new THREE.MeshBasicMaterial({ color: 0x35d6ff, wireframe: true, transparent: true, opacity: 0.55 });
  const holoTerrain = new THREE.Group();
  holoGroup.add(holoTerrain);
  let holoScannerMesh = null;
  let holoSecondaryGroup = null;

  function construirHologramaMesa3D(estilo) {
    while (holoTerrain.children.length > 0) {
      holoTerrain.remove(holoTerrain.children[0]);
    }
    holoScannerMesh = null;
    holoSecondaryGroup = new THREE.Group();
    holoTerrain.add(holoSecondaryGroup);

    const st = estilo || (ESC && ESC.estiloHolograma) || 'ciudad_gta';
    // El holograma toma el color OPUESTO al de la mesa (y más luminoso) para que se distinga bien sobre ella
    const baseMesa = colorBaseMesaHex();
    const colHex = colorOpuestoHex(baseMesa, 0);
    const colAlt = colorOpuestoHex(baseMesa, 1);
    const matWire = new THREE.MeshBasicMaterial({ color: colorExacto(colHex), wireframe: true, transparent: true, opacity: 0.95, toneMapped: false });
    const matSolidGlow = new THREE.MeshBasicMaterial({ color: colorExacto(colHex), transparent: true, opacity: 0.36, side: THREE.DoubleSide, toneMapped: false });
    if (holoHaloSprite) holoHaloSprite.material.color.copy(colorExacto(colHex));
    const matAccent = new THREE.MeshBasicMaterial({ color: colorExacto(colAlt), wireframe: true, transparent: true, opacity: 0.95, toneMapped: false });
    const matGold = new THREE.MeshBasicMaterial({ color: colorExacto(colAlt), wireframe: true, transparent: true, opacity: 1.0, toneMapped: false });

    if (st === 'red_global') {
      const globeWire = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 14), matWire);
      globeWire.position.y = 0.44;
      const globeCore = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), matSolidGlow);
      globeCore.position.y = 0.44;
      holoTerrain.add(globeWire, globeCore);
      [0.45, -0.52, 0.95].forEach((tilt, idx) => {
        const orbit = new THREE.Mesh(new THREE.TorusGeometry(0.52 + idx * 0.06, 0.008, 8, 42), idx === 1 ? matAccent : matGold);
        orbit.position.y = 0.44;
        orbit.rotation.x = Math.PI / 2 + tilt;
        orbit.rotation.y = idx * 0.6;
        const sat = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), matGold);
        sat.position.set(0.52 + idx * 0.06, 0, 0);
        orbit.add(sat);
        holoSecondaryGroup.add(orbit);
      });
    } else if (st === 'cerebro_ia') {
      const coreIco = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), matWire);
      coreIco.position.y = 0.46;
      const innerIco = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), matAccent);
      innerIco.position.y = 0.46;
      holoTerrain.add(coreIco, innerIco);
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const r = 0.44 + (i % 2) * 0.10;
        const ny = 0.26 + (i % 3) * 0.18;
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), i % 2 === 0 ? matGold : matAccent);
        node.position.set(Math.cos(ang) * r, ny, Math.sin(ang) * r);
        const beamPts = [new THREE.Vector3(0, 0.46, 0), node.position.clone()];
        const beam = new THREE.Line(new THREE.BufferGeometry().setFromPoints(beamPts), new THREE.LineBasicMaterial({ color: colorExacto(colHex), toneMapped: false }));
        holoSecondaryGroup.add(node, beam);
      }
      holoScannerMesh = innerIco;
    } else if (st === 'embudo_ventas') {
      for (let r = 0; r < 6; r++) {
        const rad = 0.18 + r * 0.085;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.009, 8, 36), r % 2 === 0 ? matWire : matGold);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.14 + r * 0.11;
        holoSecondaryGroup.add(ring);
      }
      for (let b = 0; b < 8; b++) {
        const ang = (b / 8) * Math.PI * 2;
        const bh = 0.16 + (b % 4) * 0.11;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.065, bh, 0.065), b % 2 === 0 ? matSolidGlow : matAccent);
        bar.position.set(Math.cos(ang) * 0.36, bh / 2 + 0.04, Math.sin(ang) * 0.36);
        holoTerrain.add(bar);
      }
      const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), matGold);
      crown.position.y = 0.82;
      holoTerrain.add(crown);
      holoScannerMesh = crown;
    } else if (st === 'portal_reactor') {
      const outerCube = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.52), matWire);
      outerCube.position.y = 0.46;
      outerCube.rotation.set(0.4, 0.4, 0.2);
      const innerCube = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), matAccent);
      innerCube.position.y = 0.46;
      const plasmaTorus = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.016, 10, 36), matGold);
      plasmaTorus.position.y = 0.46;
      plasmaTorus.rotation.x = Math.PI / 3;
      holoTerrain.add(outerCube);
      holoSecondaryGroup.add(innerCube, plasmaTorus);
      holoScannerMesh = innerCube;
    } else {
      const towers = [
        [0, 0, 0.16, 0.62, 0.16], [-0.22, 0.15, 0.12, 0.44, 0.12], [0.24, -0.14, 0.13, 0.48, 0.13],
        [-0.25, -0.22, 0.11, 0.32, 0.11], [0.22, 0.24, 0.12, 0.36, 0.12], [0, -0.32, 0.14, 0.28, 0.10],
        [0, 0.34, 0.12, 0.30, 0.12], [-0.38, 0, 0.09, 0.24, 0.09], [0.38, 0.04, 0.10, 0.26, 0.10]
      ];
      towers.forEach(([tx, tz, tw, th, td], idx) => {
        const bGlow = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), matSolidGlow);
        bGlow.position.set(tx, th / 2 + 0.02, tz);
        const bWire = new THREE.Mesh(new THREE.BoxGeometry(tw + 0.006, th + 0.006, td + 0.006), idx === 0 ? matGold : matWire);
        bWire.position.set(tx, th / 2 + 0.02, tz);
        holoTerrain.add(bGlow, bWire);
      });
      const scanRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.48, 36), matAccent);
      scanRing.rotation.x = -Math.PI / 2;
      scanRing.position.y = 0.30;
      holoTerrain.add(scanRing);
      holoScannerMesh = scanRing;
    }
  }
  construirHologramaMesa3D((ESC && ESC.estiloHolograma) || 'ciudad_gta');
  aplicarDisenoMesaCentral3D((ESC && ESC.disenoMesaCentral) || 'tactica_cali', (ESC && ESC.colorLuzMesa) || '#35d6ff');

  // Solo tapa y base se tiñen: LED, mapa, holograma y sillas conservan su color
  tableGroup.userData.customColorMats = [matTableRim, matTableBase];
  // La superficie grande (mapa holográfico) también toma el color exacto elegido; sin color elegido conserva su mapa y su brillo
  tableGroup.userData.alColorear = col => {
    // La losa LED (matTableLedGlow) cubre toda la tapa: es la superficie que realmente se ve, y sin teñirla la mesa seguía celeste
    matTableLedGlow.color.copy(col);
    matTableLedGlow.toneMapped = false;
    matTableLedGlow.needsUpdate = true;
    matMapSurface.map = null;
    matMapSurface.emissiveMap = null;
    matMapSurface.emissive.setHex(0x000000);
    matMapSurface.color.copy(col);
    matMapSurface.metalness = 0.05;
    matMapSurface.roughness = 0.5;
    matMapSurface.needsUpdate = true;
    // El holograma y las luces bajo la mesa siguen al color de la mesa (holograma = color opuesto)
    actualizarLucesBajoMesa();
    holoRing.material.color.copy(colorExacto(colorOpuestoHex(colorBaseMesaHex(), 0)));
    construirHologramaMesa3D((ESC && ESC.estiloHolograma) || 'ciudad_gta');
    const hCustom = ESC && ESC.coloresObjetos && ESC.coloresObjetos['holograma_mesa'];
    if (hCustom) aplicarColorAObjeto3D('holograma_mesa', hCustom, true);
  };
  registrarObjetoEscena3D(tableGroup, 'mesa_central', 'Mesa Táctica Central', true, 2.40, 3.20);
  registrarObjetoEscena3D(holoGroup, 'holograma_mesa', 'Holograma Táctico 3D', true, 0.80, 0.80);

  // Constructor de Smartphone 3D Hiperrealista (para bolsillo/mano, escritorio o mesa central)
  function crearSmartphone3D(colorPantallaHex) {
    const ph = new THREE.Group();
    const matCase = new THREE.MeshStandardMaterial({ color: 0x11151f, roughness: 0.20, metalness: 0.90 });
    const matScreen = new THREE.MeshBasicMaterial({ color: colorPantallaHex || 0x35d6ff });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.009, 0.146), matCase);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.134), matScreen);
    scr.rotation.x = -Math.PI / 2;
    scr.position.y = 0.005;
    ph.add(body, scr);
    return ph;
  }

  const tablePhones3D = {};
  ['editor', 'analista', 'optimizador', 'trafico', 'vigia', 'soporte'].forEach((idAg, idx) => {
    const ph = crearSmartphone3D(0x35d6ff);
    const side = idx < 3 ? -0.95 : 0.95;
    const zOff = (idx % 3 - 1) * 0.72;
    ph.position.set(side, 0.892, zOff);
    ph.rotation.y = side < 0 ? 0.4 : -0.4;
    ph.visible = false;
    tableGroup.add(ph);
    tablePhones3D[idAg] = ph;
  });

  // 5B. Pequeñas Pacas de Billetes ($100 USD) sobre la Mesa Táctica Central
  const cashStacksGroup = new THREE.Group();
  cashStacksGroup.position.y = 0.886;
  tableGroup.add(cashStacksGroup);
  (function construirPacasDeBilletesMesa() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#2d6a3e';
    g.fillRect(0, 0, 128, 64);
    g.strokeStyle = '#a3e6b4';
    g.lineWidth = 4;
    g.strokeRect(5, 5, 118, 54);
    g.strokeStyle = '#1b4328';
    g.lineWidth = 1.5;
    g.strokeRect(10, 10, 108, 44);
    g.fillStyle = '#408a54';
    g.beginPath(); g.ellipse(64, 32, 18, 14, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d8f3dc';
    g.font = 'bold 14px Inter, sans-serif';
    g.fillText('100', 14, 24);
    g.fillText('100', 90, 50);
    const texBill = new THREE.CanvasTexture(c);
    texBill.encoding = THREE.sRGBEncoding;

    const matBillTop = new THREE.MeshStandardMaterial({ map: texBill, roughness: 0.65, metalness: 0.05 });
    const matBillSide = new THREE.MeshStandardMaterial({ color: 0x6ea87a, roughness: 0.78 });
    const matBandGold = new THREE.MeshStandardMaterial({ color: 0xf5c451, roughness: 0.4, metalness: 0.3 });
    const matMaterials = [matBillSide, matBillSide, matBillTop, matBillSide, matBillSide, matBillSide];

    function crearPacaIndividual(x, y, z, rotY) {
      const paca = new THREE.Group();
      const billMesh = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.034, 0.078), matMaterials);
      billMesh.castShadow = true;
      billMesh.receiveShadow = true;
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.081), matBandGold);
      paca.add(billMesh, strap);
      paca.position.set(x, y + 0.017, z);
      paca.rotation.y = rotY || 0;
      return paca;
    }

    const gruposPacas = [
      { bx: -0.84, bz:  1.16, r:  0.28, niveles: [[0,0,0], [0.18,0,0.03], [-0.08,0,-0.09], [0.05,0.034,0.01], [0.04,0.068,0.0]] },
      { bx:  0.86, bz:  1.12, r: -0.35, niveles: [[0,0,0], [-0.18,0,0.02], [0.06,0,-0.09], [-0.05,0.034,0.0]] },
      { bx: -0.86, bz: -1.14, r:  0.42, niveles: [[0,0,0], [0.17,0,-0.02], [0.05,0.034,-0.01]] },
      { bx:  0.84, bz: -1.08, r: -0.22, niveles: [[0,0,0], [-0.17,0,0.04], [0.0,0,-0.09], [-0.06,0.034,0.01], [-0.05,0.068,0.0]] }
    ];
    gruposPacas.forEach(gp => {
      gp.niveles.forEach(([ox, oy, oz], idx) => {
        cashStacksGroup.add(crearPacaIndividual(gp.bx + ox, oy, gp.bz + oz, gp.r + (idx * 0.08 - 0.12)));
      });
    });
  })();
  registrarObjetoEscena3D(cashStacksGroup, 'pacas_billetes', 'Pacas de Billetes ($100 USD)', true, 0.40, 0.40);

  // 6. Las 6 Estaciones de Trabajo 3D (Escritorio + 3 Monitores Curvos + Teclado + Lata + Silla Ejecutiva con Brazos Cromados)
  const monitorCanvases = {};
  const chairs3D = {};
  const sirens3D = {};

  function crearTexturaMonitorViva(idAgente, idxMon) {
    const c = document.createElement('canvas');
    c.width = 160; c.height = 96;
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    if (!monitorCanvases[idAgente]) monitorCanvases[idAgente] = [];
    monitorCanvases[idAgente].push({ canvas: c, ctx: c.getContext('2d'), tex, idxMon });
    return tex;
  }

  function actualizarPantallas3D(time) {
    if (!ESC.efectos.pantallasVivas) return;
    AG.forEach((a, ai) => {
      const lista = monitorCanvases[a.id];
      if (!lista) return;
      const trab = (a.estadoVista === 'trabajando' || a.estado === 'trabajando');
      const bloq = (a.estado === 'bloqueado');
      const colPrin = bloq ? '#ff453a' : (trab ? (a.color || '#3ddc97') : '#2e98c4');
      lista.forEach(m => {
        const g = m.ctx;
        g.fillStyle = bloq ? '#260608' : '#071521';
        g.fillRect(0, 0, 160, 96);
        g.strokeStyle = colPrin;
        g.lineWidth = 2;
        g.strokeRect(2, 2, 156, 92);

        if (m.idxMon === 1) {
          g.fillStyle = colPrin + '33';
          g.beginPath(); g.arc(80, 48, 28, 0, Math.PI * 2); g.fill();
          g.strokeStyle = colPrin;
          g.beginPath(); g.arc(80, 48, 16 + Math.sin(time / 250 + ai) * 7, 0, Math.PI * 2); g.stroke();
        }
        for (let r = 0; r < 6; r++) {
          const wBar = 25 + ((Math.sin(time / 180 + r * 1.7 + m.idxMon + ai) + 1) * 0.5) * 95;
          g.fillStyle = r === 0 ? '#ffffffcc' : colPrin;
          g.fillRect(12, 12 + r * 12, wBar, 5);
        }
        m.tex.needsUpdate = true;
      });
    });
  }

  const workstationAccentMats = {};
  const deskSurfaceMats = [];
  const deskPhones3D = {};
