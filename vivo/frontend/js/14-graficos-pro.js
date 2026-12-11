// Gráficos pro: sombras, halos, reflejos y exterior pro.
  /* =========================================================================
     GRÁFICOS PRO: sombras detalladas, halos de luz (bloom simulado), rayos de sol por las ventanas, reflejos de entorno,
     vapor en las tazas, tráfico, aves y árboles con viento en el exterior. Calidad: normal (solo lo básico) / alta / ultra.
     ========================================================================= */
  // --- Sombras de contacto: sombra suave bajo cada mueble (oclusión ambiental), que va pegada al objeto: se mueve y gira con él
  let _texSombraContacto = null;
  function texturaSombraContacto() {
    if (_texSombraContacto) return _texSombraContacto;
    const cvS = document.createElement('canvas');
    cvS.width = cvS.height = 128;
    const gs = cvS.getContext('2d');
    gs.fillStyle = '#000';
    gs.shadowColor = '#000';
    gs.shadowBlur = 22;
    for (let i = 0; i < 2; i++) gs.fillRect(30, 30, 68, 68);
    _texSombraContacto = new THREE.CanvasTexture(cvS);
    return _texSombraContacto;
  }
  const sombrasContacto = [];
  const ID_SIN_SOMBRA_CONTACTO = /^(alfombra_|pc_|holograma_mesa|pizarra_cali|ventana_|consola_ps5|pacas_billetes)/;
  function agregarSombrasContacto() {
    Object.values(sceneObjectsRegistry).forEach(entry => {
      if (!entry || !entry.obj || entry.obj.userData._sombraContacto) return;
      if (ID_SIN_SOMBRA_CONTACTO.test(entry.id)) return;
      if (entry.obj.userData.esLuzPared) return;
      const o = entry.obj;
      const w = (entry.sizeW || 0.8) * 1.25 + 0.15, d = (entry.sizeD || 0.8) * 1.25 + 0.15;
      const mat = new THREE.MeshBasicMaterial({ map: texturaSombraContacto(), transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const dec = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
      dec.rotation.x = -Math.PI / 2;
      dec.position.y = 0.034 - (o.position.y || 0);   // columnas: su origen está a media altura
      dec.renderOrder = 2;
      dec.userData.esSombraContacto = true;
      o.add(dec);
      o.userData._sombraContacto = dec;
      sombrasContacto.push({ dec, id: entry.id });
    });
  }

  // --- Vigas y lámparas del techo: el techo se oculta cuando la cámara sube (zoom out), y un objeto oculto deja de proyectar sombra,
  //     así que sus sombras en el piso desaparecían. Cada una tiene un "proyector de sombra" invisible que sigue activo siempre.
  const proxiesSombraTecho = [];
  (function crearProxiesSombraTecho() {
    const matInvisible = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    ceilingMeshes.forEach(m => {
      if (m.geometry.type !== 'BoxGeometry') return;          // la lámina del techo y los brillos no proyectan sombra
      const proxy = new THREE.Mesh(m.geometry, matInvisible);
      proxy.position.copy(m.position);
      proxy.rotation.copy(m.rotation);
      proxy.scale.copy(m.scale);
      proxy.castShadow = true;
      proxy.userData.esProxySombra = true;
      m.parent.add(proxy);
      m.castShadow = false;                                    // lo proyecta el proxy, que no se oculta
      proxiesSombraTecho.push({ original: m, proxy });
    });
  })();

  // --- Todas las mallas sólidas proyectan y reciben sombra (muebles, objetos añadidos, estructura); las luces, vidrios y hologramas no
  function afinarSombrasEscena() {
    scene.traverse(m => {
      if (!m.isMesh || !m.material || m.userData.esSombraContacto || m.userData.esProxySombra) return;
      if (ceilingMeshes.indexOf(m) !== -1) { m.castShadow = false; return; }   // sus sombras las dan los proxies
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const m0 = mats[0];
      if (m0.isMeshBasicMaterial || m0.transparent || m0.blending === THREE.AdditiveBlending || m.geometry.type === 'PlaneGeometry' || m.geometry.type === 'RingGeometry') return;
      if (m.isSkinnedMesh) { m.castShadow = true; return; }
      m.castShadow = true;
      m.receiveShadow = true;
    });
    agregarSombrasContacto();
  }

  // --- Halos luminosos (bloom simulado): resplandor aditivo alrededor de neones, LEDs, pantalla, holograma y farolas
  const halosPro = [];
  function crearHalo(padre, x, y, z, ancho, alto, hexOColor, opacidad, opciones) {
    const mat = new THREE.SpriteMaterial({
      map: texturaGlowSuave(), color: (hexOColor && hexOColor.isColor) ? hexOColor.clone() : new THREE.Color(hexOColor || 0x35d6ff),
      transparent: true, opacity: opacidad, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false
    });
    const sp = new THREE.Sprite(mat);
    sp.position.set(x, y, z);
    sp.scale.set(ancho, alto, 1);
    sp.renderOrder = 5;
    padre.add(sp);
    const h = Object.assign({ sp, base: opacidad, fase: Math.random() * 6.28, vel: 0.5 + Math.random() * 0.8, flicker: false, amp: 0.25 }, opciones || {});
    halosPro.push(h);
    return h;
  }
  (function construirHalosPro() {
    neonTubes3D.forEach(t => {
      t.geometry.computeBoundingSphere();
      const r = (t.geometry.boundingSphere ? t.geometry.boundingSphere.radius : 1) * 1.6;
      const h = crearHalo(t, 0, 0, 0, Math.min(6, r * 1.2), Math.min(6, r * 1.2), t.material.color, 0.38, { flicker: true, amp: 0.3, tubo: t });
    });
    // LEDs de servidores y pantalla grande
    Object.values(sceneObjectsRegistry).forEach(e => {
      if (/^servidor_/.test(e.id)) crearHalo(e.obj, 0, 1.2, 0.5, 1.5, 2.6, 0x35d6ff, 0.22, { amp: 0.35 });
      if (e.id === 'pizarra_cali') crearHalo(e.obj, 0, 0, 0.3, 8.5, 5.4, 0xffb27a, 0.16, { amp: 0.45, vel: 1.4, flicker: true });
    });
    // Holograma: halo que late
    const holoPos = tableGroup.children.find(c => c === holoGroup);
    holoHaloSprite = crearHalo(tableGroup, 0, 1.45, 0, 3.4, 3.4, 0x35d6ff, 0.34, { amp: 0.4, vel: 1.1 }).sp;
    // Tira LED de cada escritorio en el color del agente
    ['editor', 'analista', 'optimizador', 'trafico', 'vigia', 'soporte'].forEach(id => {
      const g = workDesks3D[id]; const mats = workstationAccentMats[id];
      if (!g || !mats) return;
      crearHalo(g, 0, 0.62, 0.55, 2.7, 0.9, mats[0].color, 0.3, { amp: 0.2, colorDe: mats[0] });
    });
    // Farolas del exterior: se encienden de noche
    streetLights3D.forEach(pl => {
      crearHalo(exteriorWorldGroup, pl.position.x, pl.position.y, pl.position.z, 4.2, 4.2, 0xffd9a0, 0.0, { farola: pl, amp: 0 });
    });
    if (holoHaloSprite) holoHaloSprite.material.color.copy(colorExacto(colorOpuestoHex(colorBaseMesaHex(), 0)));
  })();

  // --- Rayos de sol por las ventanas (haces volumétricos) con motas de polvo en suspensión
  const rayosSol = [];
  function texturaRayoSol() {
    const cvR = document.createElement('canvas');
    cvR.width = 64; cvR.height = 256;
    const gr = cvR.getContext('2d');
    const gh = gr.createLinearGradient(0, 0, 64, 0);
    gh.addColorStop(0, 'rgba(255,255,255,0)'); gh.addColorStop(0.3, 'rgba(255,255,255,0.9)'); gh.addColorStop(0.7, 'rgba(255,255,255,0.9)'); gh.addColorStop(1, 'rgba(255,255,255,0)');
    gr.fillStyle = gh; gr.fillRect(0, 0, 64, 256);
    gr.globalCompositeOperation = 'destination-in';
    const gv = gr.createLinearGradient(0, 0, 0, 256);
    gv.addColorStop(0, 'rgba(0,0,0,0.0)'); gv.addColorStop(0.08, 'rgba(0,0,0,1)'); gv.addColorStop(1, 'rgba(0,0,0,0)');
    gr.fillStyle = gv; gr.fillRect(0, 0, 64, 256);
    return new THREE.CanvasTexture(cvR);
  }
  (function construirRayosSol() {
    const texRayo = texturaRayoSol();
    const dirMundo = new THREE.Vector3(8.5, -13.5, 8.5).normalize();   // del sol hacia la sala
    [['ventana_norte_1', 2.4], ['ventana_norte_2', 2.4], ['ventana_oeste_1', 3.2], ['ventana_oeste_2', 3.2]].forEach(([id, ancho]) => {
      const e = sceneObjectsRegistry[id];
      if (!e) return;
      const g = e.obj;
      g.updateMatrixWorld(true);
      const dirLocal = dirMundo.clone().applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()).invert()).normalize();
      const haz = new THREE.Group();
      haz.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirLocal);
      const mat = new THREE.MeshBasicMaterial({ map: texRayo, color: 0xffd9a8, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
      const largo = 6.2;
      [0, Math.PI / 2].forEach(rot => {
        const geo = new THREE.PlaneGeometry(ancho * 0.9, largo);
        geo.translate(0, largo / 2, 0);
        const pl = new THREE.Mesh(geo, mat);
        pl.rotation.y = rot;
        pl.renderOrder = 4;
        haz.add(pl);
      });
      g.add(haz);
      rayosSol.push({ haz, mat, fase: Math.random() * 6.28 });
    });
  })();

  // --- Reflejos de entorno: mapa de entorno generado (cielo cálido + neones) para metales, cromo, vidrio y piso
  let entornoGenerado = false;
  function generarEntornoReflejos() {
    if (entornoGenerado) return;
    entornoGenerado = true;
    try {
      const pm = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      const cvE = document.createElement('canvas'); cvE.width = 256; cvE.height = 128;
      const ge = cvE.getContext('2d');
      const gv = ge.createLinearGradient(0, 0, 0, 128);
      gv.addColorStop(0, '#6f86b8'); gv.addColorStop(0.45, '#c9a98c'); gv.addColorStop(0.5, '#2a2e3a'); gv.addColorStop(1, '#15171d');
      ge.fillStyle = gv; ge.fillRect(0, 0, 256, 128);
      ge.fillStyle = 'rgba(255,200,140,0.9)'; ge.fillRect(30, 20, 40, 34); ge.fillRect(150, 20, 56, 34);      // ventanales
      ge.fillStyle = 'rgba(53,214,255,0.8)'; ge.fillRect(100, 74, 70, 5);                                      // neón
      ge.fillStyle = 'rgba(255,63,164,0.8)'; ge.fillRect(210, 74, 40, 5);
      const tex = new THREE.CanvasTexture(cvE);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.encoding = THREE.sRGBEncoding;
      const esfera = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide }));
      envScene.add(esfera);
      const rt = pm.fromScene(envScene, 0.02);
      scene.environment = rt.texture;
      // Intensidad por tipo de material: los metales y el cromo reflejan el entorno con fuerza; el piso y el resto solo un toque,
      // para no aclarar la sala ni alterar los colores elegidos.
      scene.traverse(m => {
        if (!m.isMesh || !m.material) return;
        (Array.isArray(m.material) ? m.material : [m.material]).forEach(mm => {
          if (mm.envMapIntensity === undefined) return;
          if (mm === matFloor) mm.envMapIntensity = 0.07;
          else if (mm.transparent) mm.envMapIntensity = 0.5;
          else if (mm.metalness >= 0.6) mm.envMapIntensity = 0.85;
          else mm.envMapIntensity = 0.06;
        });
      });
      pm.dispose();
    } catch (e) { scene.environment = null; }
  }

  // --- Vapor de las tazas de café de cada estación
  const vaporTazas = [];
  (function construirVaporTazas() {
    ['editor', 'analista', 'optimizador', 'trafico', 'vigia', 'soporte'].forEach((id, i) => {
      const g = workDesks3D[id]; if (!g) return;
      for (let k = 0; k < 4; k++) {
        const mat = new THREE.SpriteMaterial({ map: texturaGlowSuave(), color: 0xf1f5f9, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false });
        const sp = new THREE.Sprite(mat);
        sp.position.set(-0.62, 0.82, 0.22);
        sp.scale.set(0.05, 0.05, 1);
        g.add(sp);
        vaporTazas.push({ sp, mat, fase: k / 4 + i * 0.13 });
      }
    });
  })();

  // --- Exterior: tráfico en la avenida, parvada de aves y árboles que se mecen
  const autosTrafico = [];
  (function construirTraficoExterior() {
    const colores = [0xe11d48, 0x2563eb, 0xf59e0b, 0x10b981, 0xe2e8f0, 0x7c3aed, 0x0ea5e9];
    for (let i = 0; i < 7; i++) {
      const car = new THREE.Group();
      const matBody = new THREE.MeshStandardMaterial({ color: colores[i % colores.length], roughness: 0.22, metalness: 0.7 });
      const matGlass = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.9 });
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.66, 1.88), matBody); chassis.position.y = 0.62; chassis.castShadow = true;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.52, 1.62), matGlass); cabin.position.set(-0.2, 1.15, 0);
      car.add(chassis, cabin);
      [[-1.35, 0.95], [1.35, 0.95], [-1.35, -0.95], [1.35, -0.95]].forEach(([wx, wz]) => {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.3, 14), new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.7 }));
        wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.36, wz); car.add(wh);
      });
      const faroMat = new THREE.MeshBasicMaterial({ color: 0xfff1c9, toneMapped: false });
      const cola = new THREE.MeshBasicMaterial({ color: 0xff2d2d, toneMapped: false });
      [-0.65, 0.65].forEach(z => {
        const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.34), faroMat); f.position.set(2.17, 0.66, z);
        const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.36), cola); t.position.set(-2.17, 0.66, z);
        car.add(f, t);
      });
      const luzFaros = crearHalo(car, 5.2, 0.7, 0, 9.5, 3.4, 0xfff1c9, 0.0, { amp: 0, faroCoche: true });
      const carril = i % 2 === 0 ? 1 : -1;
      car.position.set(-120 + i * 36, 0.04, carril > 0 ? 29.7 : 32.6);
      car.rotation.y = carril > 0 ? 0 : Math.PI;
      exteriorWorldGroup.add(car);
      autosTrafico.push({ car, v: (6.5 + (i % 4) * 1.8) * carril, luzFaros });
    }
  })();
  const parvadaAves = [];
  (function construirAves() {
    const matAve = new THREE.MeshBasicMaterial({ color: 0x1b1f2a, side: THREE.DoubleSide });
    for (let i = 0; i < 9; i++) {
      const ave = new THREE.Group();
      const geoAla = new THREE.BufferGeometry();
      geoAla.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0.18, 0, 0, -0.18, 1.1, 0, 0]), 3));
      const alaI = new THREE.Mesh(geoAla, matAve);
      const alaD = new THREE.Mesh(geoAla, matAve); alaD.scale.x = -1;
      ave.add(alaI, alaD);
      ave.scale.setScalar(1.7);
      exteriorWorldGroup.add(ave);
      parvadaAves.push({ ave, alaI, alaD, fase: i * 0.7, radio: 70 + (i % 3) * 18, alt: 36 + (i % 4) * 4, vel: 0.07 + (i % 3) * 0.012 });
    }
  })();

  function graficosProActualizar(t, dt) {
    const pro = efectosProActivos();
    if (pro && !entornoGenerado) generarEntornoReflejos();
    const noche = streetLights3D.length > 0 && streetLights3D[0].intensity > 0.8;
    // sombras de contacto: más marcadas de día; la de la mesa central depende de que sus luces estén apagadas
    const lMesa = (ESC.luces || []).find(l => l.id === 'l_mesa');
    const lucesMesaOn = !lMesa || lMesa.activa !== false;
    sombrasContacto.forEach(sc => {
      sc.dec.visible = sc.id === 'mesa_central' ? !lucesMesaOn : true;
      sc.dec.material.opacity = noche ? 0.4 : 0.55;
    });
    // halos
    for (let i = 0; i < halosPro.length; i++) {
      const h = halosPro[i];
      h.sp.visible = pro;
      if (!pro) continue;
      if (h.colorDe) h.sp.material.color.copy(h.colorDe.color);
      if (h.tubo) h.sp.material.color.copy(h.tubo.material.color);
      let k = 1 + h.amp * 0.5 * Math.sin(t * h.vel * 2.2 + h.fase) ;
      if (h.flicker && Math.sin(t * 7.3 + h.fase * 3) > 0.985) k *= 0.55;   // parpadeo ocasional de neón
      if (h.farola) { h.sp.material.opacity = noche ? 0.75 : 0.0; continue; }
      if (h.faroCoche) { h.sp.material.opacity = noche ? 0.55 : 0.0; continue; }
      h.sp.material.opacity = h.base * k;
    }
    // rayos de sol: dependen de la intensidad del sol y de que esté activo
    const fuerzaSol = sunLight.visible ? Math.max(0, Math.min(1, sunLight.intensity / 1.4)) : 0;
    rayosSol.forEach(r => {
      r.haz.visible = pro && fuerzaSol > 0.05 && modoMundo === 'interior';
      r.mat.opacity = 0.17 * fuerzaSol * (0.8 + 0.2 * Math.sin(t * 0.5 + r.fase));
      r.mat.color.copy(sunLight.color);
    });
    // vapor de tazas
    vaporTazas.forEach(v => {
      v.sp.visible = pro;
      const f = (t * 0.28 + v.fase) % 1;
      v.sp.position.y = 0.82 + f * 0.26;
      v.sp.position.x = -0.62 + Math.sin(f * 6 + v.fase * 9) * 0.02;
      const e = 0.05 + f * 0.1;
      v.sp.scale.set(e, e, 1);
      v.mat.opacity = pro ? Math.sin(f * Math.PI) * 0.22 : 0;
    });
    // exterior (solo si se está viendo)
    // plano cercano de la cámara proporcional al zoom: más precisión de profundidad lejos (evita parpadeos en sombras y decals del piso)
    const nearIdeal = Math.max(0.1, Math.min(3, camDist * 0.03));
    if (Math.abs(camera.near - nearIdeal) > camera.near * 0.08) { camera.near = nearIdeal; camera.updateProjectionMatrix(); }
    // exposición: el exterior de día recibe mucha más luz que la sala y salía quemado/pastel
    const expIdeal = modoMundo === 'exterior' ? (noche ? 1.1 : 0.82) : 1.22;
    renderer.toneMappingExposure += (expIdeal - renderer.toneMappingExposure) * Math.min(1, dt * 3);
    if (modoMundo === 'exterior') exteriorProActualizar(t, reduceMotion ? 0 : dt, noche, fuerzaSol, pro);
    if (modoMundo === 'exterior' && !reduceMotion) {
      autosTrafico.forEach(a => {
        a.car.visible = true;
        a.car.position.x += a.v * dt;
        if (a.v > 0 && a.car.position.x > 130) a.car.position.x = -130;
        if (a.v < 0 && a.car.position.x < -130) a.car.position.x = 130;
      });
      parvadaAves.forEach(b => {
        b.ave.visible = !noche;
        const ang = t * b.vel + b.fase;
        b.ave.position.set(Math.cos(ang) * b.radio, b.alt + Math.sin(t * 0.6 + b.fase) * 2.5, Math.sin(ang) * b.radio);
        b.ave.rotation.y = -ang;
        const aleteo = Math.sin(t * 8 + b.fase * 2) * 0.7;
        b.alaI.rotation.z = aleteo; b.alaD.rotation.z = -aleteo;
      });
      arbolesAnimados.forEach((tr, i) => {
        tr.rotation.z = Math.sin(t * 0.9 + i * 1.3) * 0.012;
        tr.rotation.x = Math.cos(t * 0.7 + i * 0.9) * 0.009;
      });
    }
  }

  /* =========================================================================
     EXTERIOR PRO: terreno con textura rica y variación a gran escala, césped animado por el viento, árboles detallados,
     nubes suaves, ventanas con reflejos y luces nocturnas, asfalto y aceras con textura, peatones, montañas con bruma,
     estanque con agua animada, y sombras del sol que siguen a la cámara (ya no se pierden al alejarse).
     ========================================================================= */
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // Ruido de valor periódico (la textura se repite sin costuras)
  function ruidoPer(x, y, P) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const h = (a, b) => { const aa = ((a % P) + P) % P, bb = ((b % P) + P) % P; const q = Math.sin(aa * 127.1 + bb * 311.7) * 43758.5453; return q - Math.floor(q); };
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return (h(ix, iy) * (1 - u) + h(ix + 1, iy) * u) * (1 - v) + (h(ix, iy + 1) * (1 - u) + h(ix + 1, iy + 1) * u) * v;
  }
  function fbmPer(x, y, P, oct) { let a = 0.5, f = 1, sm = 0, n = 0; for (let i = 0; i < oct; i++) { sm += a * ruidoPer(x * f, y * f, P * f); n += a; a *= 0.5; f *= 2; } return sm / n; }
  function lienzoRuido(tam, fn) {
    const cvN = document.createElement('canvas'); cvN.width = cvN.height = tam;
    const gN = cvN.getContext('2d'); const img = gN.createImageData(tam, tam);
    for (let y = 0; y < tam; y++) for (let x = 0; x < tam; x++) { const c = fn(x / tam, y / tam, x, y); const i = (y * tam + x) * 4; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; }
    gN.putImageData(img, 0, 0);
    return cvN;
  }
  function texDeLienzo(cvT, repX, repY, color) {
    const t = new THREE.CanvasTexture(cvT);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX, repY);
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1);
    if (color) t.encoding = THREE.sRGBEncoding;
    return t;
  }
  const grupoExtPro = new THREE.Group();
  exteriorWorldGroup.add(grupoExtPro);

  // --- Terreno: césped con parches secos, tierra y variación a gran escala que rompe la repetición del patrón
  (function mejorarTerreno() {
    try {
      const rnd = mulberry32(7);
      const cvT = lienzoRuido(512, (u, v) => {
        const g1 = fbmPer(u * 8, v * 8, 8, 4), g2 = fbmPer(u * 5 + 13, v * 5 + 5, 5, 3), g3 = fbmPer(u * 14 + 3, v * 14 + 9, 14, 3);
        let r = 44 + 46 * g1, gg = 92 + 52 * g1, b = 40 + 22 * g1;
        const seco = Math.max(0, (g2 - 0.58) * 4);  r += seco * 55; gg += seco * 18; b -= seco * 8;
        const tierra = Math.max(0, (g3 - 0.70) * 5); r = r + (108 - r) * Math.min(1, tierra); gg = gg + (88 - gg) * Math.min(1, tierra); b = b + (58 - b) * Math.min(1, tierra);
        const f = 0.92 + rnd() * 0.16;
        return [Math.max(0, Math.min(255, r * f)), Math.max(0, Math.min(255, gg * f)), Math.max(0, Math.min(255, b * f))];
      });
      const mt = terrainGroundMesh.material;
      mt.map = texDeLienzo(cvT, 60, 60, true);
      mt.bumpMap = texDeLienzo(cvT, 60, 60, false);
      mt.bumpScale = 1.4;
      mt.roughness = 0.96; mt.metalness = 0.0;
      const cvM = lienzoRuido(256, (u, v) => { const n = fbmPer(u * 4, v * 4, 4, 3); const k = 0.62 + 0.76 * n; return [255 * Math.min(1.3, k * 1.03) / 1.3, 255 * Math.min(1.3, k) / 1.3, 255 * Math.min(1.3, k * 0.93) / 1.3]; });
      const texMacro = texDeLienzo(cvM, 1, 1, true);
      mt.onBeforeCompile = sh => {
        sh.uniforms.macroTex = { value: texMacro };
        sh.fragmentShader = 'uniform sampler2D macroTex;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= texture2D(macroTex, vUv * 0.045).rgb * 1.3;');
      };
      mt.needsUpdate = true;
    } catch (e) {}
  })();

  // --- Césped y flores en instancias, con viento
  const uTiempoHierba = { value: 0 };
  const HIERBA_MAX = 36000;
  let hierbaPro = null;
  (function crearHierba() {
    try {
      // macolla de 5 hojas curvadas hacia afuera (una instancia = una macolla)
      const posG = [], norG = [], colG = [];
      const cb = new THREE.Color(0.10, 0.27, 0.07).convertSRGBToLinear(), ct = new THREE.Color(0.55, 0.78, 0.28).convertSRGBToLinear();
      const rndG = mulberry32(77);
      for (let b = 0; b < 5; b++) {
        const ang = (b / 5) * Math.PI * 2 + rndG() * 0.8, alto = 0.34 + rndG() * 0.30, ancho = 0.055 + rndG() * 0.025, inc = 0.10 + rndG() * 0.14;
        const ca = Math.cos(ang), sa = Math.sin(ang), ox = ca * 0.04, oz = sa * 0.04;
        const px = -sa, pz = ca;                      // perpendicular para el ancho
        posG.push(ox - px * ancho, 0, oz - pz * ancho,  ox + px * ancho, 0, oz + pz * ancho,  ox + ca * inc, alto, oz + sa * inc);
        for (let k = 0; k < 3; k++) norG.push(0, 1, 0);
        colG.push(cb.r, cb.g, cb.b, cb.r, cb.g, cb.b, ct.r, ct.g, ct.b);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(posG, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(norG, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colG, 3));
      const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.92, metalness: 0 });
      mat.onBeforeCompile = sh => {
        sh.uniforms.uTiempo = uTiempoHierba;
        sh.vertexShader = 'uniform float uTiempo;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          float alt = position.y;
          vec4 wp = instanceMatrix * vec4(position, 1.0);
          float onda = sin(uTiempo * 1.7 + wp.x * 0.33 + wp.z * 0.27) * 0.55 + sin(uTiempo * 2.9 + wp.x * 0.9 + wp.z * 0.4) * 0.25;
          transformed.x += onda * alt * alt * 1.1;
          transformed.z += onda * 0.55 * alt * alt * 0.8;`);
      };
      hierbaPro = new THREE.InstancedMesh(geo, mat, HIERBA_MAX);
      hierbaPro.frustumCulled = false;
      hierbaPro.receiveShadow = false;
      grupoExtPro.add(hierbaPro);
    } catch (e) { hierbaPro = null; }
  })();
  // Flores con tallo entre el césped
  const FLORES_MAX = 4500;
  const floresPro = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 7, 5), new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0 }), FLORES_MAX);
  const tallosPro = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004, 0.005, 0.30, 4), new THREE.MeshStandardMaterial({ color: 0x2f6b2a, roughness: 0.9 }), FLORES_MAX);
  floresPro.frustumCulled = tallosPro.frustumCulled = false;
  grupoExtPro.add(floresPro, tallosPro);
  function reconstruirHierba() {
    if (!hierbaPro) return;
    const rnd = mulberry32(1234), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), esc = new THREE.Vector3(), eje = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
    const eds = (ESC.edificiosExterior || []).map(ed => {
      const hr = MUNDO_LISTO ? huellaRotada(ed, 3.2) : { hw: (ed.id === 'ed_sede' ? 19.2 : (ed.tipo === 'torre' ? 14.8 : (ed.tipo === 'casa' ? 12.2 : 16.0))) / 2 + 3.2, hd: (ed.id === 'ed_sede' ? 15.8 : (ed.tipo === 'torre' ? 14.8 : (ed.tipo === 'casa' ? 10.8 : 14.0))) / 2 + 3.2 };
      return { x: ed.x || 0, z: ed.z || 0, hw: hr.hw, hd: hr.hd };
    });
    let n = 0, intentos = 0, nf = 0;
    const colF = new THREE.Color(), paletaFlores = [0xffffff, 0xfff176, 0xf48fb1, 0xce93d8, 0xff8a65, 0x90caf9];
    while (n < HIERBA_MAX && intentos < HIERBA_MAX * 6) {
      intentos++;
      const r = 125 * Math.pow(rnd(), 0.85), a = rnd() * Math.PI * 2;   // más denso cerca del centro
      const x = Math.cos(a) * r, z = Math.sin(a) * r * 0.9 - 10;
      if (z > 20.2 && z < 41.8) continue;                              // avenida y aceras
      if (Math.hypot(x - 24, z - 12) < 9.5) continue;                   // estanque
      if (MUNDO_ZONAS.some(zn => x > zn.x0 && x < zn.x1 && z > zn.z0 && z < zn.z1)) continue;   // calles y parque
      let dentro = false;
      for (let i = 0; i < eds.length; i++) if (Math.abs(x - eds[i].x) < eds[i].hw && Math.abs(z - eds[i].z) < eds[i].hd) { dentro = true; break; }
      if (dentro) continue;
      pos.set(x, -0.03, z);
      q.setFromAxisAngle(eje, rnd() * Math.PI * 2);
      const sc = 0.75 + rnd() * 1.0;
      esc.set(sc, sc, sc);
      m4.compose(pos, q, esc);
      hierbaPro.setMatrixAt(n, m4);
      const t = rnd();
      col.setRGB(0.78 + t * 0.35, 0.84 + t * 0.28, 0.66 + t * 0.2);
      hierbaPro.setColorAt(n, col);
      n++;
      if (nf < FLORES_MAX && rnd() < 0.13) {
        const hf = 0.22 + rnd() * 0.16, tam = 0.8 + rnd() * 0.7;
        m4.compose(new THREE.Vector3(x + (rnd() - 0.5) * 0.3, hf, z + (rnd() - 0.5) * 0.3), q, new THREE.Vector3(tam, tam * 0.7, tam));
        floresPro.setMatrixAt(nf, m4);
        colF.setHex(paletaFlores[Math.floor(rnd() * paletaFlores.length)]); colF.convertSRGBToLinear();
        floresPro.setColorAt(nf, colF);
        m4.compose(new THREE.Vector3(x, hf * 0.5 - 0.03, z), q, new THREE.Vector3(1, hf / 0.30, 1));
        tallosPro.setMatrixAt(nf, m4);
        nf++;
      }
    }
    floresPro.count = tallosPro.count = nf;
    floresPro.instanceMatrix.needsUpdate = tallosPro.instanceMatrix.needsUpdate = true;
    if (floresPro.instanceColor) floresPro.instanceColor.needsUpdate = true;
    hierbaPro.userData.total = n;
    hierbaPro.instanceMatrix.needsUpdate = true;
    if (hierbaPro.instanceColor) hierbaPro.instanceColor.needsUpdate = true;
  }

  // --- Árboles detallados: tronco con corteza, copa de varios volúmenes orgánicos con color variable (se mantienen la posición y el viento)
  const texCorteza = (function () {
    const rnd = mulberry32(99);
    const cvC = lienzoRuido(128, (u, v) => { const n = fbmPer(u * 6, v * 24, 6, 3); const k = 0.5 + 0.9 * n; return [110 * k, 78 * k, 50 * k]; });
    return texDeLienzo(cvC, 1, 2, true);
  })();
  function construirArbolPro(H, conifera, semilla) {
    const rnd = mulberry32(semilla * 7919 + 17);
    const grupo = new THREE.Group();
    const ht = H * (conifera ? 0.22 : 0.40);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.03, H * 0.055, ht, 10), new THREE.MeshStandardMaterial({ map: texCorteza, bumpMap: texCorteza, bumpScale: 1.5, color: 0xb8a088, roughness: 0.95 }));
    trunk.position.y = ht / 2; trunk.castShadow = true; trunk.receiveShadow = true;
    grupo.add(trunk);
    const P = [], N = [], C = [], I = [];
    const base = new THREE.Color();
    function agregar(geo, mtx, tono, desp) {
      const pa = geo.attributes.position, off = P.length / 3;
      const v = new THREE.Vector3();
      for (let i = 0; i < pa.count; i++) {
        v.fromBufferAttribute(pa, i);
        const nr = v.clone().normalize();
        const ruido = ruidoPer(v.x * 2.1 + 40 + semilla, v.y * 2.1 + v.z * 1.7, 64);
        v.addScaledVector(nr, (ruido - 0.5) * desp);
        v.applyMatrix4(mtx);
        P.push(v.x, v.y, v.z);
        const alt = Math.max(0, Math.min(1, v.y / H));
        const k = 0.7 + 0.5 * alt + (ruido - 0.5) * 0.35;
        base.setHSL(tono[0] + (ruido - 0.5) * 0.05, tono[1], tono[2] * k);
        base.convertSRGBToLinear();   // los colores de vértice se leen como lineales: se pasan desde sRGB
        C.push(base.r, base.g, base.b);
      }
      for (let i = 0; i < geo.index.count; i++) I.push(geo.index.array[i] + off);
    }
    const mtx = new THREE.Matrix4();
    if (!conifera) {
      const cx = ht + H * 0.28;
      for (let i = 0; i < 11; i++) {
        const r = H * (0.13 + rnd() * 0.08);
        const a = rnd() * Math.PI * 2, rr = H * 0.20 * Math.sqrt(rnd());
        mtx.compose(new THREE.Vector3(Math.cos(a) * rr, cx + (rnd() - 0.4) * H * 0.26, Math.sin(a) * rr), new THREE.Quaternion(), new THREE.Vector3(r, r * 0.86, r));
        agregar(new THREE.SphereGeometry(1, 14, 11), mtx, [0.25 + rnd() * 0.06, 0.52, 0.30], 0.55);
      }
    } else {
      const niveles = 6;
      for (let i = 0; i < niveles; i++) {
        const f = i / (niveles - 1);
        const r = H * (0.26 - f * 0.20) , alto = H * 0.30;
        mtx.compose(new THREE.Vector3(0, ht + H * 0.10 + f * H * 0.55, 0), new THREE.Quaternion(), new THREE.Vector3(r, alto, r));
        agregar(new THREE.ConeGeometry(1, 1, 12, 3), mtx, [0.33, 0.45, 0.22], 0.28);
      }
    }
    const gC = new THREE.BufferGeometry();
    gC.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    gC.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    gC.setIndex(I);
    gC.computeVertexNormals();
    const copa = new THREE.Mesh(gC, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 }));
    copa.castShadow = true; copa.receiveShadow = true;
    grupo.add(copa);
    return grupo;
  }
  function mejorarArboles() {
    arbolesAnimados.forEach((tr, i) => {
      if (tr.userData.proHecho) return;
      tr.userData.proHecho = true;
      try {
        tr.updateMatrixWorld(true);
        const bb = new THREE.Box3().setFromObject(tr);
        const H = Math.max(2.6, bb.max.y - bb.min.y);
        const conifera = tr.children.length === 3;
        tr.children.forEach(c => { c.visible = false; });
        tr.add(construirArbolPro(H * (0.95 + (i % 5) * 0.06), conifera, i + 3));
      } catch (e) { tr.children.forEach(c => { c.visible = true; }); }
    });
  }
  mejorarArboles();

  // --- Nubes suaves (capa de sprites) que derivan despacio y se tiñen con la luz del sol
  const nubesPro = [];
  (function crearNubesPro() {
    const cvN = document.createElement('canvas'); cvN.width = 256; cvN.height = 128;
    const gN = cvN.getContext('2d'); const rnd = mulberry32(5);
    for (let i = 0; i < 22; i++) {
      const x = 40 + rnd() * 176, y = 50 + rnd() * 34, r = 20 + rnd() * 26;
      const gr = gN.createRadialGradient(x, y, 1, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.6, 'rgba(235,240,250,0.22)'); gr.addColorStop(1, 'rgba(230,236,248,0)');
      gN.fillStyle = gr; gN.beginPath(); gN.arc(x, y, r, 0, 6.2832); gN.fill();
    }
    gN.globalCompositeOperation = 'source-atop';
    const sombra = gN.createLinearGradient(0, 40, 0, 110); sombra.addColorStop(0, 'rgba(255,255,255,0)'); sombra.addColorStop(1, 'rgba(120,135,160,0.38)');
    gN.fillStyle = sombra; gN.fillRect(0, 0, 256, 128);
    const tex = new THREE.CanvasTexture(cvN);
    for (let i = 0; i < 34; i++) {
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, opacity: 0.85, toneMapped: false });
      const sp = new THREE.Sprite(mat);
      const a = rnd() * Math.PI * 2, d = 140 + rnd() * 330;
      sp.position.set(Math.cos(a) * d, 95 + rnd() * 70, Math.sin(a) * d);
      const e = 130 + rnd() * 190; sp.scale.set(e, e * 0.42, 1);
      grupoExtPro.add(sp);
      nubesPro.push({ sp, mat, vel: 0.8 + rnd() * 1.6 });
    }
  })();

  // --- Montañas lejanas con bruma atmosférica
  (function crearMontanas() {
    [[430, 0x5b6b82, 0], [520, 0x7d8da3, 11]].forEach(([R, hex, sem]) => {
      const N = 160, pos = [], idx = [];
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        const rr = fbmPer((i / N) * 10 + sem, 0.3 + sem, 10, 4);
        const hh = 18 + Math.pow(rr, 2.0) * 190;
        pos.push(Math.cos(a) * R, -4, Math.sin(a) * R, Math.cos(a) * R * 0.985, hh, Math.sin(a) * R * 0.985);
        if (i < N) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: hex, roughness: 1, metalness: 0, side: THREE.DoubleSide, flatShading: true }));
      grupoExtPro.add(m);
    });
  })();

  // --- Estanque con agua animada y borde de piedra
  const aguaPro = (function crearEstanque() {
    const cvA = lienzoRuido(256, (u, v) => { const n = fbmPer(u * 8, v * 8, 8, 3); return [n * 255, n * 255, n * 255]; });
    const texBump = texDeLienzo(cvA, 3, 3, false);
    const mat = new THREE.MeshStandardMaterial({ color: 0x1f6f8b, roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.9, bumpMap: texBump, bumpScale: 0.9 });
    const agua = new THREE.Mesh(new THREE.CircleGeometry(7, 56), mat);
    agua.rotation.x = -Math.PI / 2; agua.position.set(24, 0.03, 12); agua.receiveShadow = true;
    const borde = new THREE.Mesh(new THREE.TorusGeometry(7.1, 0.38, 8, 56), new THREE.MeshStandardMaterial({ color: 0x8a909a, roughness: 0.9 }));
    borde.rotation.x = Math.PI / 2; borde.position.set(24, 0.12, 12); borde.castShadow = true; borde.receiveShadow = true;
    grupoExtPro.add(agua, borde);
    return { agua, texBump };
  })();

  // --- Asfalto con textura (parches y grietas) y aceras con juntas
  (function mejorarCalle() {
    try {
      const rnd = mulberry32(21);
      const cvAs = lienzoRuido(256, (u, v) => { const n = fbmPer(u * 6, v * 6, 6, 4), f = 0.9 + rnd() * 0.2; const k = (40 + 26 * n) * f; return [k, k * 1.02, k * 1.08]; });
      const gA = cvAs.getContext('2d'); gA.strokeStyle = 'rgba(8,9,12,0.7)'; gA.lineWidth = 1;
      for (let i = 0; i < 9; i++) { gA.beginPath(); let x = rnd() * 256, y = rnd() * 256; gA.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (rnd() - 0.5) * 40; y += (rnd() - 0.5) * 40; gA.lineTo(x, y); } gA.stroke(); }
      const cvAc = lienzoRuido(128, (u, v) => { const n = fbmPer(u * 5, v * 5, 5, 3); const k = 150 + 45 * n; return [k, k * 1.02, k * 1.06]; });
      const gC = cvAc.getContext('2d'); gC.strokeStyle = 'rgba(70,76,88,0.9)'; gC.lineWidth = 2; gC.strokeRect(0, 0, 128, 128);
      exteriorWorldGroup.children.forEach(m => {
        if (!m.isMesh || m.geometry.type !== 'BoxGeometry') return;
        const pa = m.geometry.parameters;
        if (pa.width === 280 && pa.height === 0.06) { m.material = m.material.clone(); m.material.color.set(0xffffff); m.material.map = texDeLienzo(cvAs, 35, 1.5, true); m.material.bumpMap = texDeLienzo(cvAs, 35, 1.5, false); m.material.bumpScale = 0.6; m.material.roughness = 0.8; m.receiveShadow = true; }
        else if (pa.width === 280 && pa.height === 0.14) { m.material = m.material.clone(); m.material.color.set(0xffffff); m.material.map = texDeLienzo(cvAc, 140, 1.6, true); m.material.bumpMap = texDeLienzo(cvAc, 140, 1.6, false); m.material.bumpScale = 0.5; m.material.roughness = 0.82; }
      });
    } catch (e) {}
  })();

  // --- Peatones que caminan por las aceras
  const peatonesPro = [];
  (function crearPeatones() {
    const rnd = mulberry32(31);
    const ropa = [0xe11d48, 0x2563eb, 0xf59e0b, 0x16a34a, 0x7c3aed, 0x0ea5e9, 0xe5e7eb, 0x1f2937, 0xf97316];
    const piel = [0xf1c9a5, 0xd9a577, 0xa87449, 0x7a5233, 0xffdcc0];
    for (let i = 0; i < 14; i++) {
      const g = new THREE.Group();
      const mc = new THREE.MeshStandardMaterial({ color: ropa[Math.floor(rnd() * ropa.length)], roughness: 0.8 });
      const mp = new THREE.MeshStandardMaterial({ color: 0x232a3a, roughness: 0.85 });
      const mk = new THREE.MeshStandardMaterial({ color: piel[Math.floor(rnd() * piel.length)], roughness: 0.7 });
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.62, 0.24), mc); torso.position.y = 1.13; torso.castShadow = true;
      const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), mk); cabeza.position.y = 1.59; cabeza.castShadow = true;
      const pelo = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: [0x15110d, 0x4a2c17, 0xc8a15a, 0x2b2b2b][Math.floor(rnd() * 4)], roughness: 0.9 })); pelo.position.y = 1.6;
      const piernaI = new THREE.Group(), piernaD = new THREE.Group(), brazoI = new THREE.Group(), brazoD = new THREE.Group();
      [piernaI, piernaD].forEach((pg, k) => { const pm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.78, 0.17), mp); pm.position.y = -0.39; pm.castShadow = true; pg.add(pm); pg.position.set(k ? 0.1 : -0.1, 0.80, 0); });
      [brazoI, brazoD].forEach((bg, k) => { const bm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.56, 0.12), mc); bm.position.y = -0.27; bm.castShadow = true; bg.add(bm); bg.position.set(k ? 0.26 : -0.26, 1.4, 0); });
      g.add(torso, cabeza, pelo, piernaI, piernaD, brazoI, brazoD);
      const dir = rnd() < 0.5 ? 1 : -1;
      const z = [23.0, 23.9, 38.2, 39.1][i % 4];
      g.position.set(-110 + rnd() * 220, 0.14, z);
      g.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      g.scale.setScalar(0.92 + rnd() * 0.16);
      grupoExtPro.add(g);
      peatonesPro.push({ g, piernaI, piernaD, brazoI, brazoD, v: dir * (1.0 + rnd() * 0.7), fase: rnd() * 6.28 });
    }
  })();

  // --- Ventanas de los edificios: vidrio con reflejos y luces nocturnas encendidas al azar
  const matVentanaEnc1 = new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc971, emissiveIntensity: 0.15, roughness: 0.06, metalness: 0.85, envMapIntensity: 1.4 });
  const matVentanaEnc2 = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, emissive: 0x9fd2ff, emissiveIntensity: 0.15, roughness: 0.06, metalness: 0.85, envMapIntensity: 1.4 });
  const matVentanaOff = new THREE.MeshStandardMaterial({ color: 0x6b8fb8, emissive: 0x000000, roughness: 0.04, metalness: 0.95, envMapIntensity: 1.6 });
  function mejorarEdificios() {
    exteriorBuildingsGroup.traverse(m => {
      if (!m.isMesh || m.geometry.type !== 'BoxGeometry' || m.userData.ventanaPro) return;
      const pa = m.geometry.parameters;
      if (Math.abs(pa.width - 1.92) < 0.01 && Math.abs(pa.height - 1.26) < 0.01) {
        m.userData.ventanaPro = true;
        const q = Math.abs(Math.sin(m.position.x * 12.9898 + m.position.y * 78.233 + m.position.z * 37.719)) * 43758.5453 % 1;
        m.material = q < 0.42 ? matVentanaEnc1 : (q < 0.62 ? matVentanaEnc2 : matVentanaOff);
        m.castShadow = false;
      }
    });
  }
  (function mejorarSetos() {
    try {
      const mt = terrainGroundMesh.material;
      exteriorWorldGroup.traverse(m => {
        if (m.isMesh && m.material && m.material.color && m.material.color.getHex() === 0x388e3c && !m.userData.setoPro) {
          m.userData.setoPro = true;
          m.material = m.material.clone();
          m.material.color.setRGB(0.55, 0.78, 0.5);
          m.material.map = mt.map.clone(); m.material.map.repeat.set(3, 1); m.material.map.needsUpdate = true;
          m.material.bumpMap = mt.bumpMap.clone(); m.material.bumpMap.repeat.set(3, 1); m.material.bumpMap.needsUpdate = true;
          m.material.bumpScale = 2.2; m.material.roughness = 0.95;
          m.castShadow = true; m.receiveShadow = true;
        }
      });
    } catch (e) {}
  })();
  mejorarEdificios();
  reconstruirHierba();
  exteriorProHooks = { mejorarEdificios, reconstruirHierba };

  // --- Sombras del sol en el exterior: el volumen de sombras sigue a la cámara y crece con el zoom (antes era fijo en ±95 m y al
  //     alejarse se perdían las sombras de todo lo que quedaba fuera)
  const centroSombraExt = new THREE.Vector3(1e9, 0, 0);
  let mitadSombraExt = 0;
  scene.add(sunLight.target);
  function ajustarSombrasExterior() {
    const mitad = Math.max(45, Math.min(260, camDist * 1.5 + 30));
    const dx = camTarget.x - centroSombraExt.x, dz = camTarget.z - centroSombraExt.z;
    if (Math.hypot(dx, dz) > mitad * 0.22 || Math.abs(mitad - mitadSombraExt) > mitadSombraExt * 0.12) {
      centroSombraExt.set(camTarget.x, 0, camTarget.z);
      mitadSombraExt = mitad;
      sunLight.target.position.copy(centroSombraExt);
      sunLight.target.updateMatrixWorld();
      sunLight.position.copy(centroSombraExt).addScaledVector(dirSolExterior, 150 + mitad);
      const sc = sunLight.shadow.camera;
      sc.left = -mitad; sc.right = mitad; sc.top = mitad; sc.bottom = -mitad;
      sc.near = 1; sc.far = 340 + mitad * 2;
      sc.updateProjectionMatrix();
    } else {
      sunLight.position.copy(sunLight.target.position).addScaledVector(dirSolExterior, 150 + mitadSombraExt);
    }
  }

  function exteriorProActualizar(t, dt, noche, fuerzaSol, pro) {
    ajustarSombrasExterior();
    uTiempoHierba.value = t;
    if (hierbaPro) {
      const n = hierbaPro.userData.total || 0;
      hierbaPro.count = pro ? Math.min(n, calidadGrafica() === 'ultra' ? HIERBA_MAX : 16000) : 0;
      hierbaPro.visible = hierbaPro.count > 0;
      floresPro.visible = tallosPro.visible = pro;
    }
    const k = 0.30 + 0.70 * fuerzaSol;
    nubesPro.forEach(n => {
      n.sp.visible = pro;
      n.sp.position.x += n.vel * dt;
      if (n.sp.position.x > 480) n.sp.position.x = -480;
      n.mat.color.setRGB(Math.min(1, (0.55 + 0.45 * sunLight.color.r) * k), Math.min(1, (0.55 + 0.45 * sunLight.color.g) * k), Math.min(1, (0.6 + 0.4 * sunLight.color.b) * Math.max(k, 0.38)));
    });
    peatonesPro.forEach(p => {
      p.g.visible = pro;
      p.g.position.x += p.v * dt;
      if (p.v > 0 && p.g.position.x > 115) p.g.position.x = -115;
      if (p.v < 0 && p.g.position.x < -115) p.g.position.x = 115;
      const ang = Math.sin(t * 5.2 * Math.abs(p.v) / 1.2 + p.fase) * 0.55;
      p.piernaI.rotation.x = ang; p.piernaD.rotation.x = -ang; p.brazoI.rotation.x = -ang * 0.8; p.brazoD.rotation.x = ang * 0.8;
      p.g.position.y = 0.14 + Math.abs(Math.sin(t * 5.2 * Math.abs(p.v) / 1.2 + p.fase)) * 0.025;
    });
    aguaPro.texBump.offset.x = (t * 0.012) % 1; aguaPro.texBump.offset.y = (t * 0.007) % 1;
    const enc = noche ? 1.0 : 0.12;
    matVentanaEnc1.emissiveIntensity = enc; matVentanaEnc2.emissiveIntensity = enc * 0.9;
  }

  function aplicarFantasmaPlaneados() {
    AG.forEach(a => {
      const rig = charMeshes3D[a.id];
      if (!rig) return;
      const f = (a.estado === 'planeado');
      if (rig._fant === f) return;
      rig._fant = f;
      rig.skinnedMeshes.forEach(sm => {
        if (!sm.material) return;
        sm.material.transparent = f;
        sm.material.opacity = f ? 0.34 : 1;
        sm.material.depthWrite = !f;
        sm.material.needsUpdate = true;
      });
    });
  }
