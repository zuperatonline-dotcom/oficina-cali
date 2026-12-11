// Motor Mixamo, atuendos y personajes.
  /* =========================================================================
     MOTOR MIXAMO 3D + 10 OUTFITS (3 RAPEROS MILLONARIOS + ROPA INTERIOR NEGRA) + CIGARRO/HUMO + CELULAR + 10 CANCIONES + CALLE EXTERIOR HIPERREALISTA
     ========================================================================= */
  const charMeshes3D = {};
  const raycaster = new THREE.Raycaster();
  const clickableCharacterMeshes = [];
  let nombreOficinaActiva = 'OFICINA DE OPERACIONES';
  let idEdificioActivo = 'ed_sede';
  let modoMundo = 'interior';
  let vistaCamara = 'libre';
  let cineAutoDirector = true;
  let cineShotIdx = 0;
  let cineShotTimer = 0;
  let modoColocarEnTerreno = false;

  if (!ESC.agentesOcultos) ESC.agentesOcultos = {};
  if (!ESC.objetosOcultos) ESC.objetosOcultos = {};
  if (ESC.efectos.mostrarGato === undefined) ESC.efectos.mostrarGato = true;
  if (ESC.efectos.mostrarColumnas === undefined) ESC.efectos.mostrarColumnas = true;
  if (ESC.efectos.mostrarRodapie === undefined) ESC.efectos.mostrarRodapie = true;
  if (ESC.efectos.mostrarJefe === undefined) ESC.efectos.mostrarJefe = false;
  if (!ESC.estiloPared) ESC.estiloPared = 'ladrillo';
  if (!ESC.estiloPuerta) ESC.estiloPuerta = 'madera_clasica';
  if (!ESC.colorPuerta) ESC.colorPuerta = '#7c4a2d';
  if (!ESC.tamanoTextoAgentes) ESC.tamanoTextoAgentes = 'medio';
  if (!ESC.calidadGrafica) ESC.calidadGrafica = 'alta';
  if (!ESC.colorRodapie) ESC.colorRodapie = '#151821';
  if (!ESC.tamanoSala) ESC.tamanoSala = 1.35;
  if (!ESC.estiloHolograma) ESC.estiloHolograma = 'ciudad_gta';
  if (!ESC.disenoMesaCentral) ESC.disenoMesaCentral = 'tactica_cali';
  if (!ESC.colorLuzMesa) ESC.colorLuzMesa = '#35d6ff';
  if (!ESC.colorEscritorios) ESC.colorEscritorios = '#242936';
  if (!ESC.colorAlfombraCentro) ESC.colorAlfombraCentro = '#151821';
  if (!ESC.colorAlfombraBorde) ESC.colorAlfombraBorde = '#565d6b';
  if (!ESC.estiloPiso) ESC.estiloPiso = 'porcelanato_oscuro';
  if (!ESC.canalTV) ESC.canalTV = 'fogata';
  if (!ESC.climaNubes) ESC.climaNubes = 'variable';
  if (!ESC.estiloRobot) ESC.estiloRobot = 'mecha_pesado';
  if (!ESC.razaGato) ESC.razaGato = 'blanco_naranja';
  if (!ESC.modoEtiquetaAgentes) ESC.modoEtiquetaAgentes = 'completo';
  if (!ESC.plantillasEdificios) ESC.plantillasEdificios = {};
  if (!ESC.modoFondo || ESC.modoFondo === 'gta-original') ESC.modoFondo = 'tiempo-real';

  const COLORES_UNICOS_AGENTES = {
    editor:      '#ff3fa4',
    analista:    '#35d6ff',
    optimizador: '#a855f7',
    trafico:     '#22c55e',
    vigia:       '#f59e0b',
    soporte:     '#14b8a6'
  };

  const APODOS_DEFAULT_CALI = {
    editor: 'Rico',
    analista: 'Vega',
    optimizador: 'Valeria',
    trafico: 'Toro',
    vigia: 'Nexus-5',
    soporte: 'Lia'
  };

  // Edificios exteriores sin nombres forzados (el usuario decide si ponerles nombre)
  if (!ESC.edificiosExterior) {
    ESC.edificiosExterior = [
      { id: 'ed_sede', nombre: '', tipo: 'loft', pisos: 2, color: '#d97757', x: 0, z: 0, fijo: true },
      { id: 'ed_norte', nombre: '', tipo: 'torre', pisos: 5, color: '#35d6ff', x: -38, z: -28 },
      { id: 'ed_este', nombre: '', tipo: 'casa', pisos: 2, color: '#3ddc97', x: 38, z: -20 },
      { id: 'ed_sur', nombre: '', tipo: 'bunker', pisos: 3, color: '#f0b942', x: -34, z: -55 }
    ];
  } else {
    ESC.edificiosExterior.forEach(ed => {
      if (ed.nombre && (ed.nombre.indexOf('Torre Creativa') === 0 || ed.nombre.indexOf('Casa Operativa') === 0 || ed.nombre.indexOf('Data Center') === 0 || ed.nombre.indexOf('Sede Central') === 0)) {
        ed.nombre = '';
      }
    });
  }

  // Catálogo de 10 Outfits Personalizados (incluyendo 3 Raperos Millonarios con cadenas cubanas 3D y opción Sin Ropa con ropa interior negra obligatoria)
  const OUTFITS_CATALOGO_3D = {
    original_cali:     { nombre: '1. 💼 Ejecutivo Urbano CALI (Original)',       top: '#ffffff', bottom: '#ffffff', shoes: '#ffffff', tipo: 'normal' },
    rapero_oro:        { nombre: '2. 💎 Rapero Millonario "King Gold" (Cadenas Oro + Rolex)', top: '#111318', bottom: '#18181b', shoes: '#eab308', tipo: 'rapero_oro' },
    rapero_iced:       { nombre: '3. ❄️ Rapero Millonario "Iced Out Platinum" (Diamantes)', top: '#f8fafc', bottom: '#0f172a', shoes: '#38bdf8', tipo: 'rapero_iced' },
    rapero_trap:       { nombre: '4. 🔥 Rapero Millonario "Trap Lord Red" (Gorra + 3 Cadenas)', top: '#dc2626', bottom: '#111318', shoes: '#ef4444', tipo: 'rapero_trap' },
    traje_wallstreet:  { nombre: '5. 👔 Magnate Wall Street (Traje + Corbata Dorada)', top: '#1e293b', bottom: '#0f172a', shoes: '#111827', tipo: 'wallstreet' },
    cyber_neon:        { nombre: '6. ⚡ Operaciones Cyber-Neón (Pechera + Visor)', top: '#0284c7', bottom: '#0f172a', shoes: '#38bdf8', tipo: 'cyber' },
    streetwear_tokyo:  { nombre: '7. 🏮 Streetwear Tokyo Drift (Púrpura + Cascos)', top: '#9333ea', bottom: '#1e1b4b', shoes: '#ec4899', tipo: 'tokyo' },
    miami_vice:        { nombre: '8. 🌴 Miami Penthouse (Turquesa + Blanco)',     top: '#2dd4bf', bottom: '#f8fafc', shoes: '#f59e0b', tipo: 'miami' },
    deportivo_pro:      { nombre: '9. 👟 Athleisure Pro (Verde Esmeralda)',        top: '#10b981', bottom: '#1f2937', shoes: '#34d399', tipo: 'deportivo' },
    ejecutivo_imperial: { nombre: '10. 👑 Gala Imperial Black & Gold (Smoking VIP)', top: '#0f172a', bottom: '#090d16', shoes: '#eab308', tipo: 'imperial' }
  };

  const MIXAMO_VARIANTS = {
    editor:      { archetype: 'remy',  walkClip: 'Walking',       skinHex: 0x6f432a, topTint: 0xffffff, bottomTint: 0xffffff, shoeTint: 0xffffff, bodyTint: 0xffffff, hairTint: 0xffffff, roughTop: 0.60, metalTop: 0.08, badge: 'Remy Original (Mixamo)' },
    optimizador: { archetype: 'ch03',  walkClip: 'Walking',       skinHex: 0xd9a17c, bodyTint: 0xffffff, roughTop: 0.45, metalTop: 0.12, badge: 'Ch03 Ejecutiva (Mixamo)' },
    soporte:     { archetype: 'remy',  walkClip: 'Walking',       skinHex: 0x7a4b30, topTint: 0xd96b43, bottomTint: 0x2e3440, shoeTint: 0xe5e9f0, bodyTint: 0xdfb290, hairTint: 0x221c18, roughTop: 0.48, metalTop: 0.14, badge: 'Remy Táctico Terracota' },
    analista:    { archetype: 'ch06',  walkClip: 'Strut Walking', skinHex: 0x5c3824, bodyTint: 0xffffff, clothTint: 0xffffff, roughTop: 0.52, metalTop: 0.12, headset: 0x35d6ff, badge: 'Ch06 Urbano + Cascos' },
    trafico:     { archetype: 'ch06',  walkClip: 'Strut Walking', skinHex: 0x6b422b, bodyTint: 0xf5e1d3, clothTint: 0x9be7c4, roughTop: 0.46, metalTop: 0.16, glasses: 0x3ddc97, badge: 'Ch06 Ejecutivo Verde' },
    jefe:        { archetype: 'ch06',  walkClip: 'Strut Walking', skinHex: 0x6b422b, bodyTint: 0xedd5c5, clothTint: 0xffb088, roughTop: 0.38, metalTop: 0.24, glasses: 0xd97757, badge: 'Ch06 Jefe de Operaciones' },
    vigia:       { archetype: 'alpha', walkClip: 'Strut Walking', skinHex: 0x1e293b, surfTint: 0xf59e0b, jointTint: 0x0f172a, emissiveSurf: 0x073654, visor: 0xf59e0b, badge: 'Robot Táctico (5 Estructuras)' }
  };

  let MIXAMO_CACHE = null;

  function inflateZlib(data) {
    if (window.pako && window.pako.inflate) return window.pako.inflate(data);
    let pos = (data[0] === 0x78) ? 2 : 0;
    let bitBuf = 0, bitCnt = 0;
    let out = new Uint8Array(data.length * 4), outPos = 0;
    function ensureCap(n) {
      if (outPos + n > out.length) {
        const next = new Uint8Array(Math.max(out.length * 2, outPos + n));
        next.set(out); out = next;
      }
    }
    function bits(n) {
      while (bitCnt < n) { bitBuf |= (data[pos++] || 0) << bitCnt; bitCnt += 8; }
      const v = bitBuf & ((1 << n) - 1); bitBuf >>>= n; bitCnt -= n; return v;
    }
    function buildTree(lengths) {
      const counts = new Int32Array(16), offsets = new Int32Array(16);
      for (let i = 0; i < lengths.length; i++) counts[lengths[i]]++;
      counts[0] = 0;
      for (let i = 1; i < 16; i++) offsets[i] = (offsets[i - 1] + counts[i - 1]) << 1;
      const table = new Int32Array(1 << 15); table.fill(-1);
      for (let sym = 0; sym < lengths.length; sym++) {
        const len = lengths[sym]; if (!len) continue;
        let code = offsets[len]++, rev = 0;
        for (let b = 0; b < len; b++) rev = (rev << 1) | ((code >>> b) & 1);
        const step = 1 << len, entry = (len << 16) | sym;
        for (let idx = rev; idx < (1 << 15); idx += step) table[idx] = entry;
      }
      return table;
    }
    function decodeSym(table) {
      while (bitCnt < 15) { bitBuf |= (data[pos++] || 0) << bitCnt; bitCnt += 8; }
      const entry = table[bitBuf & 0x7fff], len = entry >>> 16;
      bitBuf >>>= len; bitCnt -= len; return entry & 0xffff;
    }
    const fixedLitLens = new Uint8Array(288);
    for (let i = 0; i <= 143; i++) fixedLitLens[i] = 8;
    for (let i = 144; i <= 255; i++) fixedLitLens[i] = 9;
    for (let i = 256; i <= 279; i++) fixedLitLens[i] = 7;
    for (let i = 280; i <= 287; i++) fixedLitLens[i] = 8;
    const fixedDistLens = new Uint8Array(32); fixedDistLens.fill(5);
    let fixedLitTree = null, fixedDistTree = null;
    const lenBase = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
    const lenExtra = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
    const distBase = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
    const distExtra = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
    const clOrder = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
    let bfinal = 0;
    while (!bfinal) {
      bfinal = bits(1); const btype = bits(2);
      if (btype === 0) {
        bitBuf = 0; bitCnt = 0;
        const len = data[pos] | (data[pos + 1] << 8); pos += 4;
        ensureCap(len); out.set(data.subarray(pos, pos + len), outPos);
        pos += len; outPos += len;
      } else {
        let litTree, distTree;
        if (btype === 1) {
          if (!fixedLitTree) { fixedLitTree = buildTree(fixedLitLens); fixedDistTree = buildTree(fixedDistLens); }
          litTree = fixedLitTree; distTree = fixedDistTree;
        } else {
          const hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
          const clLens = new Uint8Array(19);
          for (let i = 0; i < hclen; i++) clLens[clOrder[i]] = bits(3);
          const clTree = buildTree(clLens);
          const allLens = new Uint8Array(hlit + hdist);
          let idx = 0;
          while (idx < allLens.length) {
            const s = decodeSym(clTree);
            if (s < 16) allLens[idx++] = s;
            else if (s === 16) { let rep = bits(2) + 3, prev = allLens[idx - 1]; while (rep-- > 0) allLens[idx++] = prev; }
            else if (s === 17) { let rep = bits(3) + 3; while (rep-- > 0) allLens[idx++] = 0; }
            else { let rep = bits(7) + 11; while (rep-- > 0) allLens[idx++] = 0; }
          }
          litTree = buildTree(allLens.subarray(0, hlit));
          distTree = buildTree(allLens.subarray(hlit));
        }
        while (true) {
          const sym = decodeSym(litTree);
          if (sym === 256) break;
          if (sym < 256) { ensureCap(1); out[outPos++] = sym; }
          else {
            const lIdx = sym - 257, length = lenBase[lIdx] + bits(lenExtra[lIdx]);
            const dSym = decodeSym(distTree), dist = distBase[dSym] + bits(distExtra[dSym]);
            ensureCap(length); let srcIdx = outPos - dist;
            for (let k = 0; k < length; k++) out[outPos++] = out[srcIdx++];
          }
        }
      }
    }
    return out.subarray(0, outPos);
  }

  function quatMultiply(ax, ay, az, aw, bx, by, bz, bw) {
    return [
      aw * bx + ax * bw + ay * bz - az * by,
      aw * by - ax * bz + ay * bw + az * bx,
      aw * bz + ax * by - ay * bx + az * bw,
      aw * bw - ax * bx - ay * by - az * bz
    ];
  }

  function eulerDegToQuat(dx, dy, dz) {
    const e = new THREE.Euler(dx * Math.PI / 180, dy * Math.PI / 180, dz * Math.PI / 180, 'XYZ');
    const q = new THREE.Quaternion().setFromEuler(e);
    return [q.x, q.y, q.z, q.w];
  }

  function decodeMixamoPack() {
    if (MIXAMO_CACHE) return MIXAMO_CACHE;
    const pack = window.MIXAMO_PACK;
    if (!pack || !pack.b64) return null;

    const bstr = atob(pack.b64);
    const comp = new Uint8Array(bstr.length);
    for (let i = 0; i < bstr.length; i++) comp[i] = bstr.charCodeAt(i);
    const u8 = inflateZlib(comp);
    let ptr = 0;

    function readDeltaZigZag(len, scale) {
      const out = new Float32Array(len);
      let acc = 0;
      const loOff = ptr, hiOff = ptr + len;
      for (let i = 0; i < len; i++) {
        const zz = u8[loOff + i] | (u8[hiOff + i] << 8);
        const d = (zz >>> 1) ^ -(zz & 1);
        acc += d;
        out[i] = acc * scale;
      }
      ptr += len * 2;
      return out;
    }

    function readDeltaZigZagInt(len) {
      const out = new Int32Array(len);
      let acc = 0;
      const loOff = ptr, hiOff = ptr + len;
      for (let i = 0; i < len; i++) {
        const zz = u8[loOff + i] | (u8[hiOff + i] << 8);
        const d = (zz >>> 1) ^ -(zz & 1);
        acc += d;
        out[i] = acc;
      }
      ptr += len * 2;
      return out;
    }

    function readDeltaI16(len, scale) {
      const out = new Float32Array(len);
      let acc = 0;
      for (let i = 0; i < len; i++) {
        const v = (u8[ptr] | (u8[ptr + 1] << 8)) << 16 >> 16;
        ptr += 2;
        acc = (acc + v) << 16 >> 16;
        out[i] = acc * scale;
      }
      return out;
    }

    function readBytes(len) {
      const sub = u8.subarray(ptr, ptr + len);
      ptr += len;
      return sub;
    }

    const textures = {};
    Object.keys(pack.textures || {}).forEach(k => {
      textures[k] = cargarTexturaBase64(pack.textures[k]);
    });

    const charsDecoded = {};
    ['remy', 'ch06', 'ch03', 'alpha'].forEach(cKey => {
      const ch = pack.chars[cKey];
      if (!ch) return;
      const meshes = {};
      ch.meshes.forEach(m => {
        const nV = m.v;
        const px = readDeltaZigZag(nV, 1 / 500);
        const py = readDeltaZigZag(nV, 1 / 500);
        const pz = readDeltaZigZag(nV, 1 / 500);
        let uu = null, uv = null;
        if (!m.noUV) {
          uu = readDeltaZigZag(nV, 1 / 512);
          uv = readDeltaZigZag(nV, 1 / 512);
        }
        const b0 = readBytes(nV);
        const b1 = readBytes(nV);
        const w0 = readBytes(nV);
        const pvi = readDeltaZigZagInt(m.pvi);
        const flags = readBytes(m.fb);

        const posArr = new Float32Array(nV * 3);
        const uvArr = new Float32Array(nV * 2);
        const skinIdxArr = new Uint16Array(nV * 4);
        const skinWgtArr = new Float32Array(nV * 4);

        for (let i = 0; i < nV; i++) {
          const i3 = i * 3, i2 = i * 2, i4 = i * 4;
          posArr[i3]     = px[i];
          posArr[i3 + 1] = py[i];
          posArr[i3 + 2] = pz[i];
          if (uu && uv) {
            uvArr[i2]     = uu[i];
            uvArr[i2 + 1] = uv[i];
          }
          skinIdxArr[i4]     = b0[i];
          skinIdxArr[i4 + 1] = b1[i];
          skinIdxArr[i4 + 2] = 0;
          skinIdxArr[i4 + 3] = 0;
          const wf = w0[i] / 255;
          skinWgtArr[i4]     = wf;
          skinWgtArr[i4 + 1] = 1 - wf;
          skinWgtArr[i4 + 2] = 0;
          skinWgtArr[i4 + 3] = 0;
        }

        const tris = [];
        const poly = [];
        for (let k = 0; k < m.pvi; k++) {
          poly.push(pvi[k]);
          const isEnd = (flags[k >> 3] >> (7 - (k & 7))) & 1;
          if (isEnd) {
            for (let t = 1; t < poly.length - 1; t++) {
              tris.push(poly[0], poly[t], poly[t + 1]);
            }
            poly.length = 0;
          }
        }

        if (cKey === 'ch03') {
          // Separar geométricamente los triángulos de Valeria (ch03) en 3 sub-mallas:
          // 1) 'Tops' (blusa/top en Spine1/Spine2), 2) 'Bottoms' (pantalón/calzado en Hips/Legs), y 3) 'Body' (piel de rostro, cuello, brazos, manos y abdomen + cabello)
          const trisTop = [], trisBot = [], trisBody = [];
          for (let t = 0; t < tris.length; t += 3) {
            const i0 = tris[t], i1 = tris[t + 1], i2 = tris[t + 2];
            const yAvg = (py[i0] + py[i1] + py[i2]) / 3;
            const xAvg = (Math.abs(px[i0]) + Math.abs(px[i1]) + Math.abs(px[i2])) / 3;
            const bone0 = b0[i0];
            // Blusa sin mangas de Valeria: huesos de torso (1,2,3) entre y=1.19..1.40 y x < 0.145
            const esBlusa = (bone0 === 1 || bone0 === 2 || bone0 === 3) && (yAvg >= 1.19 && yAvg <= 1.405) && (xAvg < 0.145);
            // Pantalón y botas de Valeria: cadera y piernas (0, 57..66) por debajo de y=1.06
            const esPantalon = (bone0 === 0 || bone0 >= 57) && (yAvg <= 1.06);
            if (esBlusa) {
              trisTop.push(i0, i1, i2);
            } else if (esPantalon) {
              trisBot.push(i0, i1, i2);
            } else {
              trisBody.push(i0, i1, i2);
            }
          }
          [
            ['Body', trisBody],
            ['Tops', trisTop],
            ['Bottoms', trisBot]
          ].forEach(([subName, subTris]) => {
            if (!subTris.length) return;
            const gSub = new THREE.BufferGeometry();
            gSub.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
            gSub.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
            gSub.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIdxArr, 4));
            gSub.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWgtArr, 4));
            gSub.setIndex(subTris);
            gSub.computeVertexNormals();
            meshes[subName] = gSub;
          });
        } else {
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
          geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
          geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIdxArr, 4));
          geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWgtArr, 4));
          geo.setIndex(tris);
          geo.computeVertexNormals();
          meshes[m.name] = geo;
        }
      });
      charsDecoded[cKey] = {
        hipsY: ch.hipsY,
        bones: ch.bones,
        geometries: meshes,
        clips: {}
      };
    });

    const rawAnims = {};
    Object.entries(pack.anims).forEach(([cName, cMeta]) => {
      const nS = cMeta.n;
      const times = new Float32Array(nS);
      for (let i = 0; i < nS; i++) times[i] = (i / Math.max(1, nS - 1)) * cMeta.dur;
      const decodedTracks = [];
      cMeta.tracks.forEach(tr => {
        const boneName = pack.boneNames[tr.b];
        if (tr.t === 'p') {
          const tx = readDeltaI16(nS, 1 / 1000);
          const ty = readDeltaI16(nS, 1 / 1000);
          const tz = readDeltaI16(nS, 1 / 1000);
          decodedTracks.push({ type: 'p', boneName, tx, ty, tz });
        } else {
          const qx = readDeltaI16(nS, 1 / 16384);
          const qy = readDeltaI16(nS, 1 / 16384);
          const qz = readDeltaI16(nS, 1 / 16384);
          const qw = readDeltaI16(nS, 1 / 16384);
          decodedTracks.push({ type: 'q', boneName, qx, qy, qz, qw });
        }
      });
      rawAnims[cName] = { dur: cMeta.dur, nS, times, decodedTracks };
    });

    const remyBoneMap = {};
    charsDecoded.remy.bones.forEach(b => { remyBoneMap[b.n] = b; });
    const SEATED_UPPER_BONES = {
      mixamorig_Spine: true, mixamorig_Spine1: true, mixamorig_Spine2: true,
      mixamorig_LeftShoulder: true, mixamorig_LeftArm: true, mixamorig_LeftForeArm: true, mixamorig_LeftHand: true,
      mixamorig_RightShoulder: true, mixamorig_RightArm: true, mixamorig_RightForeArm: true, mixamorig_RightHand: true
    };

    function axisAngleDegToQuat(ax, ay, az, deg) {
      const len = Math.hypot(ax, ay, az) || 1;
      const rad = (deg * Math.PI / 180) * 0.5;
      const s = Math.sin(rad);
      return [(ax / len) * s, (ay / len) * s, (az / len) * s, Math.cos(rad)];
    }

    // En 'Sitting Sofa', reemplazar los tracks del tren superior por los de 'Sitting Idle' para que los codos (z=+0.18m) y manos (z=+0.35m) estén SIEMPRE hacia adelante sobre los muslos/cojín y jamás hacia atrás
    if (rawAnims['Sitting Sofa'] && rawAnims['Sitting Idle']) {
      rawAnims['Sitting Sofa'] = rawAnims['Sitting Idle'];
    }

    ['remy', 'ch06', 'ch03', 'alpha'].forEach(cKey => {
      const ch = charsDecoded[cKey];
      if (!ch) return;
      const boneMap = {};
      ch.bones.forEach(b => { boneMap[b.n] = b; });
      const hipsRatio = ch.hipsY / (pack.baseHipsY || 0.99467);

      Object.entries(rawAnims).forEach(([cName, rAnim]) => {
        const tracks = [];
        const nS = rAnim.nS;
        const isSofaClip = (cName === 'Sitting Sofa' || cName === 'Sitting Idle');
        const isDeskClip = (cName === 'Typing' || cName === 'Sit To Type' || cName === 'Type To Sit');
        const isSeatedOrTalkClip = (
          isDeskClip || isSofaClip || cName === 'Sitting Talking' ||
          cName === 'Stand To Sit' || cName === 'Talking' || cName === 'Talking 2'
        );

        rAnim.decodedTracks.forEach(tr => {
          const bDef = boneMap[tr.boneName];
          if (!bDef) return;
          if (tr.type === 'p') {
            const pVals = new Float32Array(nS * 3);
            let ySeatAdj = 0.0;
            if (isDeskClip) {
              // Altura exacta de cadera en el escritorio para que las palmas y dedos toquen físicamente la superficie del teclado (y=0.740m) sin flotar en el aire
              ySeatAdj = (cKey === 'ch03') ? 0.014 : (cKey === 'ch06' ? -0.048 : 0.004);
            } else if (isSofaClip || cName === 'Sitting Talking') {
              ySeatAdj = (cKey === 'ch06') ? -0.055 : (cKey === 'remy' ? -0.032 : (cKey === 'ch03' ? -0.025 : -0.032));
            }
            const sofaTargetAdj = (cKey === 'ch06') ? -0.055 : (cKey === 'remy' ? -0.032 : (cKey === 'ch03' ? -0.025 : -0.032));
            const isRootHips = (tr.boneName === 'mixamorig_Hips');
            for (let i = 0; i < nS; i++) {
              const blendSofa = (cName === 'Stand To Sit') ? Math.max(0, Math.min(1, (i - 8) / 10)) : 1.0;
              const curAdj = (cName === 'Stand To Sit') ? (sofaTargetAdj * blendSofa) : ySeatAdj;
              // Root Motion Lock: anular desplazamiento X/Z residual en mixamorig_Hips para evitar saltos al reiniciar el loop del clip
              pVals[i * 3]     = isRootHips ? 0.0 : tr.tx[i];
              pVals[i * 3 + 1] = tr.ty[i] * hipsRatio + curAdj;
              pVals[i * 3 + 2] = isRootHips ? 0.0 : tr.tz[i];
            }
            tracks.push(new THREE.VectorKeyframeTrack(tr.boneName + '.position', rAnim.times, pVals));
          } else {
            const useRemyPre = ((cKey === 'ch06' || cKey === 'ch03') && isSeatedOrTalkClip && SEATED_UPPER_BONES[tr.boneName] && remyBoneMap[tr.boneName]);
            const pre = useRemyPre ? remyBoneMap[tr.boneName].preQ : bDef.preQ;
            const qVals = new Float32Array(nS * 4);

            // Calibración milimétrica sobre el eje horizontal del mundo:
            // En Typing / Sit To Type, baja las palmas y dedos hasta y=0.740..0.752m (tocando físicamente el teclado en z=0.09m) manteniendo los codos en y=0.765..0.795m sobre la mesa (0.718m)
            let qWorldPitch = null;
            if (isDeskClip) {
              const degArm  = (cKey === 'ch03') ? 11.0 : (cKey === 'ch06' ? -6.0 : 3.0);
              const degFore = (cKey === 'ch03') ? -4.0 : (cKey === 'ch06' ? -6.5 : -4.0);
              if (tr.boneName === 'mixamorig_LeftArm' && degArm !== 0) {
                qWorldPitch = axisAngleDegToQuat(-0.511, -0.223, 0.830, degArm);
              } else if (tr.boneName === 'mixamorig_RightArm' && degArm !== 0) {
                qWorldPitch = axisAngleDegToQuat(-0.811, 0.325, -0.486, degArm);
              } else if (tr.boneName === 'mixamorig_LeftForeArm' && degFore !== 0) {
                qWorldPitch = axisAngleDegToQuat(-0.540, 0.840, 0.120, degFore);
              } else if (tr.boneName === 'mixamorig_RightForeArm' && degFore !== 0) {
                qWorldPitch = axisAngleDegToQuat(-0.810, -0.270, -0.520, degFore);
              }
            } else if (isSofaClip) {
              const degArmSofa  = (cKey === 'ch06') ? -11.0 : (cKey === 'ch03' ? 2.0 : 0.0);
              const degForeSofa = (cKey === 'ch06') ? -9.0  : -2.0;
              if (tr.boneName === 'mixamorig_LeftArm' && degArmSofa !== 0) {
                qWorldPitch = axisAngleDegToQuat(-0.340, 0.390, 0.860, degArmSofa);
              } else if (tr.boneName === 'mixamorig_RightArm' && degArmSofa !== 0) {
                qWorldPitch = axisAngleDegToQuat(-0.440, -0.520, -0.730, degArmSofa);
              } else if (tr.boneName === 'mixamorig_LeftForeArm' && degForeSofa !== 0) {
                qWorldPitch = axisAngleDegToQuat(-0.380, 0.590, 0.710, degForeSofa);
              } else if (tr.boneName === 'mixamorig_RightForeArm' && degForeSofa !== 0) {
                qWorldPitch = axisAngleDegToQuat(-0.440, -0.520, -0.730, degForeSofa);
              }
            }

            for (let i = 0; i < nS; i++) {
              let ax = tr.qx[i], ay = tr.qy[i], az = tr.qz[i], aw = tr.qw[i];
              const l = Math.hypot(ax, ay, az, aw) || 1;
              ax /= l; ay /= l; az /= l; aw /= l;
              let [fx, fy, fz, fw] = quatMultiply(pre[0], pre[1], pre[2], pre[3], ax, ay, az, aw);
              if (qWorldPitch) {
                [fx, fy, fz, fw] = quatMultiply(fx, fy, fz, fw, qWorldPitch[0], qWorldPitch[1], qWorldPitch[2], qWorldPitch[3]);
              }
              qVals[i * 4]     = fx;
              qVals[i * 4 + 1] = fy;
              qVals[i * 4 + 2] = fz;
              qVals[i * 4 + 3] = fw;
            }
            tracks.push(new THREE.QuaternionKeyframeTrack(tr.boneName + '.quaternion', rAnim.times, qVals));
          }
        });
        ch.clips[cName] = new THREE.AnimationClip(cName, rAnim.dur, tracks);
      });
    });

    MIXAMO_CACHE = { textures, chars: charsDecoded };
    return MIXAMO_CACHE;
  }

  // Constructor de 5 estructuras de Robot 3D para Vigía de Sendy
  function aplicarEstructuraRobot3D(rig, estiloRobot, hexColor) {
    if (!rig || !rig.bones) return;
    if (rig.robotParts && rig.robotParts.length) {
      rig.robotParts.forEach(p => { if (p.parent) p.parent.remove(p); });
    }
    rig.robotParts = [];
    if (rig.archetype !== 'alpha') return;

    const st = estiloRobot || (ESC && ESC.estiloRobot) || 'mecha_pesado';
    const colMain = new THREE.Color(hexColor || '#f59e0b');
    const colDark = colMain.clone().multiplyScalar(0.24);
    const matArmor = new THREE.MeshStandardMaterial({ color: colMain, roughness: 0.22, metalness: 0.88, emissive: colMain.clone().multiplyScalar(0.25), emissiveIntensity: 0.45 });
    const matDarkMetal = new THREE.MeshStandardMaterial({ color: colDark, roughness: 0.35, metalness: 0.85 });
    const matGlow = new THREE.MeshBasicMaterial({ color: colMain });
    const matChromeDome = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.08, metalness: 0.96 });

    const bHead = rig.bones.find(b => b.name === 'mixamorig_Head');
    const bChest = rig.bones.find(b => b.name === 'mixamorig_Spine2') || rig.bones.find(b => b.name === 'mixamorig_Spine1');
    const bLArm = rig.bones.find(b => b.name === 'mixamorig_LeftArm');
    const bRArm = rig.bones.find(b => b.name === 'mixamorig_RightArm');
    const bLFore = rig.bones.find(b => b.name === 'mixamorig_LeftForeArm');
    const bRFore = rig.bones.find(b => b.name === 'mixamorig_RightForeArm');

    function addPart(bone, mesh) {
      if (!bone) return;
      bone.add(mesh);
      rig.robotParts.push(mesh);
    }

    if (st === 'mecha_pesado') {
      if (bChest) {
        const chestGroup = new THREE.Group();
        const breastplate = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.22), matArmor);
        breastplate.position.set(0, 0.08, 0.04);
        const arcRing = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.025, 16), matGlow);
        arcRing.rotation.x = Math.PI / 2;
        arcRing.position.set(0, 0.10, 0.155);
        const jetpack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.14), matDarkMetal);
        jetpack.position.set(0, 0.10, -0.14);
        [-0.08, 0.08].forEach(jx => {
          const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.12, 12), matArmor);
          thruster.position.set(jx, -0.06, -0.16);
          const nozzleGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 12), matGlow);
          nozzleGlow.position.set(jx, -0.12, -0.16);
          chestGroup.add(thruster, nozzleGlow);
        });
        chestGroup.add(breastplate, arcRing, jetpack);
        addPart(bChest, chestGroup);
      }
      [bLArm, bRArm].forEach(bArm => {
        const pauldron = new THREE.Group();
        const pMain = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.20), matArmor);
        pMain.position.set(0, 0.04, 0);
        const pStripe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.03, 0.21), matGlow);
        pStripe.position.set(0, 0.06, 0);
        pauldron.add(pMain, pStripe);
        addPart(bArm, pauldron);
      });
      [bLFore, bRFore].forEach(bFore => {
        const shield = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.22, 0.11), matDarkMetal);
        shield.position.set(0, 0.10, 0.03);
        addPart(bFore, shield);
      });
      if (bHead) {
        const hGroup = new THREE.Group();
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.042, 0.10), matGlow);
        visor.position.set(0, 0.10, 0.065);
        [-0.085, 0.085].forEach(ax => {
          const ant = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.18, 0.025), matArmor);
          ant.position.set(ax, 0.18, -0.01);
          hGroup.add(ant);
        });
        hGroup.add(visor);
        addPart(bHead, hGroup);
      }
    } else if (st === 'androide_ejecutivo') {
      if (bHead) {
        const hGroup = new THREE.Group();
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 18), matChromeDome);
        dome.scale.set(0.95, 1.12, 1.08);
        dome.position.set(0, 0.10, 0.01);
        const ledVisor = new THREE.Mesh(new THREE.CylinderGeometry(0.122, 0.122, 0.052, 20, 1, true, -Math.PI * 0.38, Math.PI * 0.76), matGlow);
        ledVisor.position.set(0, 0.10, 0.012);
        hGroup.add(dome, ledVisor);
        addPart(bHead, hGroup);
      }
      if (bChest) {
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 10, 24), matGlow);
        collar.rotation.x = Math.PI / 2;
        collar.position.set(0, 0.22, 0.01);
        addPart(bChest, collar);
      }
    } else if (st === 'dron_bipedo') {
      if (bHead) {
        const camHead = new THREE.Group();
        const camBox = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.15, 0.22), matDarkMetal);
        camBox.position.set(0, 0.10, 0.01);
        const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.10, 16), matArmor);
        lensBarrel.rotation.x = Math.PI / 2;
        lensBarrel.position.set(0, 0.10, 0.12);
        const lensEye = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.02, 16), matGlow);
        lensEye.rotation.x = Math.PI / 2;
        lensEye.position.set(0, 0.10, 0.165);
        camHead.add(camBox, lensBarrel, lensEye);
        addPart(bHead, camHead);
      }
      if (bChest) {
        const radarGroup = new THREE.Group();
        const spinePack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.12), matDarkMetal);
        spinePack.position.set(0, 0.08, -0.12);
        const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.03, 0.03, 14), matArmor);
        dish.rotation.x = Math.PI / 3;
        dish.position.set(0.08, 0.28, -0.14);
        radarGroup.add(spinePack, dish);
        addPart(bChest, radarGroup);
      }
    } else if (st === 'guardian_neon') {
      if (bHead) {
        const samGroup = new THREE.Group();
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.036, 0.09), matGlow);
        visor.position.set(0, 0.10, 0.068);
        [-1, 1].forEach(dir => {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 0.015), matGlow);
          fin.position.set(dir * 0.065, 0.19, 0.06);
          fin.rotation.z = dir * 0.48;
          samGroup.add(fin);
        });
        samGroup.add(visor);
        addPart(bHead, samGroup);
      }
      [bLFore, bRFore].forEach(bFore => {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.30, 0.055), matGlow);
        blade.position.set(0, 0.12, 0.055);
        addPart(bFore, blade);
      });
      if (bChest) {
        const coreV = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), matGlow);
        coreV.position.set(0, 0.10, 0.13);
        addPart(bChest, coreV);
      }
    } else {
      if (bHead) {
        const vg = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.036, 0.085), matGlow);
        vg.position.set(0, 0.102, 0.068);
        addPart(bHead, vg);
      }
    }
  }

  // Construye un collar/cadena fina, elegante y realista con eslabones toroidales pequeños y estilizados que rodean los 360° del cuello (incluyendo la nuca) y descansan pegados sobre el cuello en V
  function construirCadenaCubanaAnatomica3D(archKey, matChain, matPendant, escalaLargo, conMedallon) {
    const grp = new THREE.Group();
    // Contorno 3D de 10 puntos medido exactamente a +2.5mm de la piel del cuello/nuca y de la caída del cuello en V en el espacio local de mixamorig_Spine2
    const prof = (archKey === 'ch06')
      ? { yBack: 0.192, zBack: -0.142, xNeck: 0.064, ySide: 0.186, zSide: -0.025, xClav: 0.056, yClav: 0.156, zClav: 0.136, xMid: 0.032, yMid: 0.115, zMid: 0.146, yTip: 0.078, zTip: 0.154 }
      : (archKey === 'ch03'
        ? { yBack: 0.158, zBack: -0.072, xNeck: 0.048, ySide: 0.148, zSide: -0.010, xClav: 0.044, yClav: 0.122, zClav: 0.096, xMid: 0.026, yMid: 0.088, zMid: 0.058, yTip: 0.058, zTip: 0.074 }
        : { yBack: 0.184, zBack: -0.082, xNeck: 0.056, ySide: 0.178, zSide: -0.015, xClav: 0.050, yClav: 0.148, zClav: 0.080, xMid: 0.028, yMid: 0.112, zMid: 0.104, yTip: 0.082, zTip: 0.122 });

    const dropY = (escalaLargo || 0) * 0.014;
    const dropZ = (escalaLargo || 0) * 0.004;
    const pts = [
      new THREE.Vector3(0, prof.yBack, prof.zBack),
      new THREE.Vector3(prof.xNeck * 0.72, prof.yBack - 0.003, prof.zBack * 0.65),
      new THREE.Vector3(prof.xNeck, prof.ySide, prof.zSide),
      new THREE.Vector3(prof.xClav, prof.yClav, prof.zClav),
      new THREE.Vector3(prof.xMid, prof.yMid - dropY * 0.5, prof.zMid + dropZ * 0.5),
      new THREE.Vector3(0, prof.yTip - dropY, prof.zTip + dropZ),
      new THREE.Vector3(-prof.xMid, prof.yMid - dropY * 0.5, prof.zMid + dropZ * 0.5),
      new THREE.Vector3(-prof.xClav, prof.yClav, prof.zClav),
      new THREE.Vector3(-prof.xNeck, prof.ySide, prof.zSide),
      new THREE.Vector3(-prof.xNeck * 0.72, prof.yBack - 0.003, prof.zBack * 0.65)
    ];
    const curve = new THREE.CatmullRomCurve3(pts, true);

    // Hilo interior metálico muy fino (1.4mm) + 64 eslabones toroidales pequeños, planos y elegantes
    const coreWire = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.0014, 8, true), matChain);
    grp.add(coreWire);

    const nLinks = 64;
    const linkGeo = new THREE.TorusGeometry(0.0034, 0.0011, 8, 12);
    for (let i = 0; i < nLinks; i++) {
      const u = i / nLinks;
      const p = curve.getPointAt(u);
      const tang = curve.getTangentAt(u);
      const link = new THREE.Mesh(linkGeo, matChain);
      link.position.copy(p);
      link.lookAt(p.clone().add(tang));
      link.scale.set(1.15, 0.72, 0.90);
      if (i % 2 === 0) link.rotateZ(0.38);
      else link.rotateZ(-0.38);
      grp.add(link);
    }

    if (conMedallon) {
      const pLow = pts[5];
      const bail = new THREE.Mesh(new THREE.TorusGeometry(0.0042, 0.0012, 8, 12), matChain);
      bail.position.set(0, pLow.y - 0.004, pLow.z + 0.001);
      bail.rotation.y = Math.PI / 2;

      const medGroup = new THREE.Group();
      medGroup.position.set(0, pLow.y - 0.017, pLow.z + 0.004);
      medGroup.rotation.x = -0.22;
      const outerHalo = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.0032, 24), matChain);
      outerHalo.rotation.x = Math.PI / 2;
      const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.010, 0.0012, 8, 20), matPendant);
      innerRim.position.z = 0.0018;
      const centerEmblem = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.0038, 16), matPendant);
      centerEmblem.rotation.x = Math.PI / 2;
      centerEmblem.position.z = 0.001;
      medGroup.add(outerHalo, innerRim, centerEmblem);
      grp.add(bail, medGroup);
    }
    return grp;
  }

  // Aplicar cualquiera de los 10 Outfits Personalizados + Color de Ropa separado de Color de Piel + Cigarro + Bebida + Celular
  function aplicarOutfitYAccesoriosAgente3D(idAgente) {
    const a = AG.find(x => x.id === idAgente);
    const rig = charMeshes3D[idAgente];
    if (!a || !rig) return;

    if (rig.outfitParts && rig.outfitParts.length) {
      rig.outfitParts.forEach(p => { if (p.parent) p.parent.remove(p); });
    }
    rig.outfitParts = [];
    rig.cigarTipNode = null;

    const cache = decodeMixamoPack();
    const cfgVar = MIXAMO_VARIANTS[idAgente] || MIXAMO_VARIANTS.editor;
    if (a.outfitId === 'sin_ropa_interior') a.outfitId = 'ejecutivo_imperial';
    const outfitKey = a.outfitId || 'original_cali';
    const outfitDef = OUTFITS_CATALOGO_3D[outfitKey] || OUTFITS_CATALOGO_3D.original_cali;

    const topHex = a.colorTop || outfitDef.top || '#ffffff';
    const botHex = a.colorBottom || outfitDef.bottom || '#ffffff';
    const shoeHex = a.colorShoes || outfitDef.shoes || '#ffffff';
    const skinHex = a.colorPiel || '#ffffff';
    const isRapper = (outfitKey === 'rapero_oro' || outfitKey === 'rapero_iced' || outfitKey === 'rapero_trap');

    // 1. Filtrado estricto de sub-mallas: Color de Ropa afecta EXCLUSIVAMENTE a las prendas (Tops / Bottoms / Ch06_2) y Color de Piel afecta EXCLUSIVAMENTE a la piel (Body / Ch06_1)
    rig.skinnedMeshes.forEach(sm => {
      if (!sm.material) return;
      if (rig.archetype === 'remy' || rig.archetype === 'ch03') {
        if (sm.name === 'Tops') {
          sm.material.map = (rig.archetype === 'ch03') ? cache.textures.ch03_body : cache.textures.top;
          sm.material.color.set(topHex);
          sm.material.roughness = isRapper ? 0.35 : (outfitKey === 'ejecutivo_imperial' ? 0.25 : 0.52);
          sm.material.metalness = isRapper ? 0.18 : (outfitKey === 'ejecutivo_imperial' ? 0.22 : 0.08);
        } else if (sm.name === 'Bottoms') {
          sm.material.map = (rig.archetype === 'ch03') ? cache.textures.ch03_body : cache.textures.bottom;
          sm.material.color.set(botHex);
          sm.material.roughness = 0.55;
        } else if (sm.name === 'Shoes') {
          sm.material.color.set(shoeHex);
          sm.material.roughness = 0.28;
          sm.material.metalness = 0.25;
        } else if (sm.name === 'Body') {
          sm.material.map = (rig.archetype === 'ch03') ? cache.textures.ch03_body : cache.textures.body;
          sm.material.color.set(skinHex);
          sm.material.roughness = 0.52;
        }
      } else if (rig.archetype === 'ch06') {
        if (sm.name === 'Ch06_2') {
          sm.material.map = cache.textures.ch06_cloth;
          sm.material.color.set(topHex);
          sm.material.roughness = isRapper ? 0.34 : 0.48;
          sm.material.metalness = isRapper ? 0.20 : 0.12;
        } else if (sm.name === 'Ch06_1') {
          sm.material.map = cache.textures.ch06_body;
          sm.material.color.set(skinHex);
        }
      }
      sm.material.needsUpdate = true;
    });

    const bHead = rig.bones.find(b => b.name === 'mixamorig_Head');
    const bChest = rig.bones.find(b => b.name === 'mixamorig_Spine2') || rig.bones.find(b => b.name === 'mixamorig_Spine1');
    const bLFore = rig.bones.find(b => b.name === 'mixamorig_LeftForeArm');
    const bRHand = rig.bones.find(b => b.name === 'mixamorig_RightHand');
    const bLHand = rig.bones.find(b => b.name === 'mixamorig_LeftHand');

    function addAcc(bone, obj) {
      if (!bone) return;
      bone.add(obj);
      rig.outfitParts.push(obj);
    }

    const matGold = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.16, metalness: 0.94, emissive: 0x332004, emissiveIntensity: 0.12 });
    matGold.color.setHex(0xeab308);
    const matDiamond = new THREE.MeshStandardMaterial({ color: 0xbfefff, roughness: 0.05, metalness: 0.3, emissive: 0x1a3a4a, emissiveIntensity: 0.2 });
    const matSilverPlatinum = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.95, emissive: 0x1e293b, emissiveIntensity: 0.10 });
    const matObsidian = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.15, metalness: 0.88 });

    // 2. Collar / Cadena Fina y Realista en Oro 18k o Plata/Platino + Reloj + Gafas
    if (isRapper && rig.archetype !== 'alpha') {
      const mPrimary = (outfitKey === 'rapero_iced') ? matSilverPlatinum : matGold;
      const mSecondary = (outfitKey === 'rapero_iced') ? matGold : matSilverPlatinum;
      if (bChest) {
        const cMain = construirCadenaCubanaAnatomica3D(rig.archetype, mPrimary, mSecondary, 0.25, true);
        addAcc(bChest, cMain);
      }
      if (bLFore) {
        // Reloj de lujo con bisel y esfera brillante en la muñeca izquierda
        const watchG = new THREE.Group();
        watchG.position.set(0, 0.21, 0);
        const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.022, 16), mPrimary);
        const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 16), mSecondary);
        dial.rotation.z = Math.PI / 2;
        dial.position.set(0.032, 0, 0);
        watchG.add(strap, dial);
        addAcc(bLFore, watchG);
      }
      if (bHead) {
        // Gafas de diseñador con montura dorada/platino y lentes oscuros biselados + aretes de diamante
        const glassesG = new THREE.Group();
        glassesG.position.set(0, 0.098, 0.072);
        const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.028, 0.012), matObsidian);
        lensL.position.x = 0.034;
        const lensR = lensL.clone(); lensR.position.x = -0.034;
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.006, 0.014), mPrimary);
        bridge.position.y = 0.011;
        glassesG.add(lensL, lensR, bridge);
        addAcc(bHead, glassesG);

        // Aretes de diamante (studs) en las orejas
        [-0.078, 0.078].forEach(ex => {
          const stud = new THREE.Mesh(new THREE.OctahedronGeometry(0.0075, 0), matDiamond);
          stud.position.set(ex, 0.075, 0.005);
          addAcc(bHead, stud);
        });

        if (outfitKey === 'rapero_trap') {
          const capGroup = new THREE.Group();
          const matCapRed = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42 });
          const crown = new THREE.Mesh(new THREE.SphereGeometry(0.102, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), matCapRed);
          crown.position.set(0, 0.125, -0.005);
          const visor = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.008, 0.095), matCapRed);
          visor.position.set(0, 0.132, 0.088);
          visor.rotation.x = 0.08;
          const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.008), matGold);
          emblem.position.set(0, 0.155, 0.095);
          capGroup.add(crown, visor, emblem);
          addAcc(bHead, capGroup);
        }
      }
    } else if ((outfitKey === 'traje_wallstreet' || outfitKey === 'ejecutivo_imperial') && bChest) {
      const zFront = (rig.archetype === 'ch06') ? 0.146 : 0.108;
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.012), matGold);
      tie.position.set(0, 0.04, zFront);
      tie.rotation.x = -0.14;
      addAcc(bChest, tie);
    } else if (outfitKey === 'cyber_neon' && bHead) {
      const visorC = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.032, 0.065), matDiamond);
      visorC.position.set(0, 0.10, 0.065);
      addAcc(bHead, visorC);
    }

    // 3. Cigarro 3D encendido con brasa roja (si a.fumando === true)
    if (a.fumando && bHead && rig.archetype !== 'alpha') {
      const cigarG = new THREE.Group();
      cigarG.position.set(0.022, 0.042, 0.095);
      cigarG.rotation.y = 0.18;
      const paper = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0055, 0.0055, 0.068, 10),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 })
      );
      paper.rotation.x = Math.PI / 2;
      paper.position.z = 0.034;
      const ember = new THREE.Mesh(
        new THREE.SphereGeometry(0.0068, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff4500 })
      );
      ember.position.z = 0.069;
      cigarG.add(paper, ember);
      addAcc(bHead, cigarG);
      rig.cigarTipNode = ember;
    }

    // 4. Contenedor en la mano derecha para la ÚNICA bebida sacada de la nevera (`rig.handDrinkGroup`)
    if (bRHand && rig.archetype !== 'alpha') {
      const drinkHolder = new THREE.Group();
      drinkHolder.position.set(-0.02, 0.09, 0.04);
      drinkHolder.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
      addAcc(bRHand, drinkHolder);
      rig.handDrinkGroup = drinkHolder;
      sincronizarMeshBebidaAgente(a);
    }

    // 5. Smartphone 3D detallado sujeto exactamente en la palma de mixamorig_RightHand (o LeftHand) con pantalla orientada hacia el rostro
    const handForPhone = bRHand || bLHand;
    if (handForPhone && rig.archetype !== 'alpha' && idAgente !== 'vigia') {
      const handPh = crearSmartphone3D(a.color || 0x35d6ff);
      // Coordenadas locales calibradas para descansar exactamente sobre la palma de la mano derecha
      handPh.position.set(0.012, 0.064, 0.022);
      handPh.rotation.set(0.14, -0.16, -1.52);
      handPh.visible = !!a.viendoCelular;
      addAcc(handForPhone, handPh);
      rig.handPhoneMesh = handPh;

      // Prop temporal de vaso/papel en la mano para el evento de botar algo en la basura
      const trashProp = new THREE.Group();
      const cupBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.020, 0.068, 12),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 })
      );
      const cupBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.027, 0.023, 0.022, 12),
        new THREE.MeshStandardMaterial({ color: 0xd97757, roughness: 0.65 })
      );
      const paperBall = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.024, 0),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 })
      );
      paperBall.position.set(0, 0.038, 0);
      trashProp.add(cupBody, cupBand, paperBall);
      trashProp.position.set(0.010, 0.066, 0.030);
      trashProp.rotation.set(Math.PI / 2, 0, 0);
      trashProp.visible = false;
      addAcc(handForPhone, trashProp);
      rig.handTrashProp = trashProp;
    }
  }

  function sincronizarMeshBebidaAgente(a) {
    if (!a) return;
    const rig = charMeshes3D[a.id];
    const deskSlot = deskPhones3D[a.id];
    if (rig && rig.handDrinkGroup) {
      while (rig.handDrinkGroup.children.length > 0) {
        rig.handDrinkGroup.remove(rig.handDrinkGroup.children[0]);
      }
    }
    if (deskSlot) {
      while (deskSlot.children.length > 0) {
        deskSlot.remove(deskSlot.children[0]);
      }
    }
    if (!a.bebidaActual || !a.bebidaActual.tipo) return;
    // Si está sentado tecleando en el computador con ambas manos, posa su única bebida en su escritorio; en cualquier otro lugar la lleva en la mano
    const enEscritorioTecleando = (!a.caminando && a.pose === 'sentado' && !a.chairAction);
    if (enEscritorioTecleando && deskSlot) {
      deskSlot.add(crearModeloBebidaIndividual3D(a.bebidaActual.tipo));
    } else if (rig && rig.handDrinkGroup) {
      rig.handDrinkGroup.add(crearModeloBebidaIndividual3D(a.bebidaActual.tipo));
    }
  }

  function crearAccesoriosHuesoCabeza(headBone, cfgVar, rootGroup, archKey) {
    if (!headBone || archKey === 'alpha') return;
    if (cfgVar.headset) {
      const hg = new THREE.Group();
      const matBand = new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.3, metalness: 0.8 });
      const matGlow = new THREE.MeshBasicMaterial({ color: cfgVar.headset });
      const cupL = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.028, 16), matBand);
      cupL.rotation.z = Math.PI / 2;
      cupL.position.set(0.088, 0.095, 0.01);
      const ringL = new THREE.Mesh(new THREE.RingGeometry(0.026, 0.036, 16), matGlow);
      ringL.rotation.y = Math.PI / 2;
      ringL.position.set(0.103, 0.095, 0.01);
      const cupR = cupL.clone(); cupR.position.x = -0.088;
      const ringR = ringL.clone(); ringR.rotation.y = -Math.PI / 2; ringR.position.x = -0.103;
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.010, 8, 24, Math.PI), matBand);
      band.position.set(0, 0.115, 0.005);
      hg.add(cupL, ringL, cupR, ringR, band);
      headBone.add(hg);
    }
    if (cfgVar.glasses) {
      const gg = new THREE.Mesh(
        new THREE.BoxGeometry(0.135, 0.026, 0.065),
        new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.15, metalness: 0.9, emissive: cfgVar.glasses, emissiveIntensity: 0.25 })
      );
      gg.position.set(0, 0.102, 0.068);
      headBone.add(gg);
    }
  }

  function obtenerMatPersonaje(archKey, mName, cache, cfgVar, colorAgenteHex) {
    if (archKey === 'alpha') {
      const baseHex = colorAgenteHex || cfgVar.surfTint || 0xf59e0b;
      const colMain = new THREE.Color(baseHex);
      if (mName === 'Alpha_Joints') {
        const colJoint = colMain.clone().multiplyScalar(0.22);
        return new THREE.MeshStandardMaterial({
          color: colJoint, roughness: 0.35, metalness: 0.82, skinning: true
        });
      }
      const colEmissive = colMain.clone().multiplyScalar(0.32);
      return new THREE.MeshStandardMaterial({
        color: colMain, roughness: 0.20, metalness: 0.85,
        emissive: colEmissive, emissiveIntensity: 0.45, skinning: true
      });
    }
    if (archKey === 'ch03') {
      return new THREE.MeshStandardMaterial({
        map: cache.textures.ch03_body, color: cfgVar.bodyTint || 0xffffff,
        roughness: 0.46, metalness: 0.10, skinning: true
      });
    }
    if (archKey === 'ch06') {
      if (mName === 'Ch06_2') {
        return new THREE.MeshStandardMaterial({
          map: cache.textures.ch06_cloth, color: cfgVar.clothTint || 0xffffff,
          roughness: cfgVar.roughTop || 0.5, metalness: cfgVar.metalTop || 0.15, skinning: true
        });
      }
      return new THREE.MeshStandardMaterial({
        map: cache.textures.ch06_body, color: cfgVar.bodyTint || 0xffffff,
        roughness: 0.52, metalness: 0.08, skinning: true
      });
    }
    const matMap = {
      Body: new THREE.MeshStandardMaterial({ map: cache.textures.body, color: cfgVar.bodyTint || 0xffffff, roughness: 0.55, metalness: 0.05, skinning: true }),
      Tops: new THREE.MeshStandardMaterial({ map: cache.textures.top, color: cfgVar.topTint || 0xffffff, roughness: cfgVar.roughTop || 0.55, metalness: cfgVar.metalTop || 0.1, skinning: true }),
      Bottoms: new THREE.MeshStandardMaterial({ map: cache.textures.bottom, color: cfgVar.bottomTint || 0xffffff, roughness: 0.72, metalness: 0.08, skinning: true }),
      Shoes: new THREE.MeshStandardMaterial({ map: cache.textures.shoes, color: cfgVar.shoeTint || 0xffffff, roughness: 0.42, metalness: 0.20, skinning: true }),
      Hair: new THREE.MeshStandardMaterial({ map: cache.textures.hair, color: cfgVar.hairTint || 0xffffff, roughness: 0.75, metalness: 0.05, skinning: true }),
      Eyes: new THREE.MeshStandardMaterial({ map: cache.textures.body, color: 0xffffff, roughness: 0.15, metalness: 0.10, skinning: true })
    };
    return matMap[mName] || matMap.Body;
  }

  // Actualizar el color del agente y sincronizar inmediatamente el color de su computador asignado
  function actualizarColorAgente3D(idAgente, hexColor) {
    const a = AG.find(x => x.id === idAgente);
    const cfgAg = CFG.agentes.find(x => x.id === idAgente);
    if (a) a.color = hexColor;
    if (cfgAg) cfgAg.color = hexColor;
    if (workstationAccentMats[idAgente]) {
      workstationAccentMats[idAgente].forEach(m => { if (m && m.color) m.color.set(hexColor); });
    }
    const rig = charMeshes3D[idAgente];
    if (rig) {
      if (rig.selRing && rig.selRing.material) rig.selRing.material.color.set(hexColor);
      if (rig.archetype === 'alpha') {
        const colMain = new THREE.Color(hexColor);
        rig.skinnedMeshes.forEach(sm => {
          if (!sm.material) return;
          if (sm.name === 'Alpha_Joints') {
            sm.material.color.copy(colMain).multiplyScalar(0.22);
          } else {
            sm.material.color.copy(colMain);
            if (sm.material.emissive) sm.material.emissive.copy(colMain).multiplyScalar(0.32);
          }
          sm.material.needsUpdate = true;
        });
        aplicarEstructuraRobot3D(rig, (a && a.estiloRobot) || ESC.estiloRobot, hexColor);
      }
    }
    actualizarPantallas3D(performance.now());
    actualizarHUD();
    actualizarBotonEquipoVis();
  }

  function crearPersonajeGTA3D(idAgente, colorAcento, customArch, customRobotStyle) {
    const cache = decodeMixamoPack();
    const cfgVar = MIXAMO_VARIANTS[idAgente] || MIXAMO_VARIANTS.editor;
    const desiredArch = customArch || cfgVar.archetype;
    const archKey = (cache.chars[desiredArch]) ? desiredArch : 'remy';
    const charData = cache.chars[archKey];

    const root = new THREE.Group();
    root.userData.agentId = idAgente;

    const selRing = new THREE.Mesh(
      new THREE.RingGeometry(0.34, 0.42, 32),
      new THREE.MeshBasicMaterial({ color: colorAcento || 0x35d6ff, side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
    );
    selRing.rotation.x = -Math.PI / 2;
    selRing.position.y = 0.02;
    root.add(selRing);

    const bones = charData.bones.map(b => {
      const bone = new THREE.Bone();
      bone.name = b.n;
      bone.position.fromArray(b.t);
      bone.quaternion.fromArray(b.q);
      return bone;
    });
    charData.bones.forEach((b, idx) => {
      if (b.p >= 0) bones[b.p].add(bones[idx]);
      else root.add(bones[idx]);
    });

    root.updateMatrixWorld(true);
    const skeleton = new THREE.Skeleton(bones);

    const skinnedMeshes = [];
    Object.keys(charData.geometries).forEach(mName => {
      const geo = charData.geometries[mName];
      const mat = obtenerMatPersonaje(archKey, mName, cache, cfgVar, colorAcento);
      const sm = new THREE.SkinnedMesh(geo, mat);
      sm.name = mName;
      sm.castShadow = true;
      sm.receiveShadow = true;
      sm.frustumCulled = false;
      sm.userData.agentId = idAgente;
      root.add(sm);
      sm.bind(skeleton);
      skinnedMeshes.push(sm);
      if (idAgente !== 'jefe') clickableCharacterMeshes.push(sm);
    });

    const headBone = bones.find(b => b.name === 'mixamorig_Head');
    const neckBone = bones.find(b => b.name === 'mixamorig_Neck');
    const restQuatNeck = neckBone ? neckBone.quaternion.clone() : new THREE.Quaternion();
    const restQuatHead = headBone ? headBone.quaternion.clone() : new THREE.Quaternion();
    crearAccesoriosHuesoCabeza(headBone, cfgVar, root, archKey);

    const mixer = new THREE.AnimationMixer(root);
    const actions = {};
    Object.keys(charData.clips).forEach(cName => {
      const act = mixer.clipAction(charData.clips[cName]);
      if (cName === 'Sit To Type' || cName === 'Type To Sit' || cName === 'Stand To Sit' || cName === 'Start Walking' || cName === 'Stop Walking' || cName === 'Walking Turn 180' || cName === 'Walking Left Turn') {
        act.setLoop(THREE.LoopOnce, 1);
        act.clampWhenFinished = true;
      } else {
        act.setLoop(THREE.LoopRepeat, Infinity);
      }
      actions[cName] = act;
    });

    scene.add(root);

    const rig = {
      root,
      bones,
      skeleton,
      skinnedMeshes,
      selRing,
      mixer,
      actions,
      archetype: archKey,
      robotParts: [],
      outfitParts: [],
      cigarTipNode: null,
      handPhoneMesh: null,
      handTrashProp: null,
      restQuatNeck,
      restQuatHead,
      prevNeckQuat: restQuatNeck.clone(),
      prevHeadQuat: restQuatHead.clone(),
      phoneBlend: 0,
      currentClip: null,
      walkClipName: cfgVar.walkClip || 'Walking',
      queuedClip: null,
      queuedTimer: 0,
      manualClipUntil: 0,
      playClip(clipName, fadeSec = 0.24, timeScale = 1.0) {
        const nextAct = this.actions[clipName];
        if (!nextAct) return;
        if (this.currentClip === clipName && nextAct.isRunning()) {
          nextAct.timeScale = timeScale;
          return;
        }
        const prevAct = this.currentClip ? this.actions[this.currentClip] : null;
        nextAct.enabled = true;
        nextAct.timeScale = timeScale;
        nextAct.reset().play();
        if (prevAct && prevAct !== nextAct) {
          prevAct.crossFadeTo(nextAct, fadeSec, false);
        }
        this.currentClip = clipName;
      }
    };

    if (archKey === 'alpha') {
      aplicarEstructuraRobot3D(rig, customRobotStyle || ESC.estiloRobot || 'mecha_pesado', colorAcento);
    }

    rig.playClip('Idle', 0.01, 1.0);
    mixer.update((idAgente.charCodeAt(0) % 7) * 0.65);

    return rig;
  }

  const bossRig = crearPersonajeGTA3D('jefe', '#d97757');
  bossRig.root.position.set(-0.32, 0, 3.65);
  bossRig.root.rotation.y = Math.PI;
  bossRig.root.visible = !!ESC.efectos.mostrarJefe;
