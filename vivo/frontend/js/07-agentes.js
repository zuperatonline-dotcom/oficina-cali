// Asientos, rutas A*, movimiento y rutinas de los agentes.
  /* ---------- Sistema de Reserva Estricta de Asientos, Pathfinding A* en Cuadrícula 2D y Anclaje Sin Clipping ---------- */
  const asientosReservados = {}; // Mapa seatKey ('objId_seatIdx') -> agentId

  function liberarReservaAsiento(idAgente) {
    Object.keys(asientosReservados).forEach(k => {
      if (asientosReservados[k] === idAgente) delete asientosReservados[k];
    });
  }

  function calcularCoordMundoDesdeMueble(obj3D, lx, lz, rotOff) {
    const ry = obj3D.rotation.y || 0;
    const cosR = Math.cos(ry), sinR = Math.sin(ry);
    const wx = obj3D.position.x + lx * cosR + lz * sinR;
    const wz = obj3D.position.z - lx * sinR + lz * cosR;
    return { x: wx, z: wz, rotY: ry + (rotOff || 0) };
  }

  function elegirSlotDescansoDinamico(idAgente) {
    liberarReservaAsiento(idAgente);
    const candidatos = [];
    Object.values(sceneObjectsRegistry).forEach(entry => {
      if (!entry.obj || !entry.obj.visible) return;
      const uData = entry.obj.userData || {};
      if (uData.esMuebleDescanso && Array.isArray(uData.seats)) {
        uData.seats.forEach((s, sIdx) => {
          const seatKey = entry.id + '_' + sIdx;
          // Posición sobre el cojín (lz = 0.18m para que las rodillas queden fuera del borde frontal del sofá)
          const lzSeat = (s.pose === 'sentado_sofa') ? 0.18 : s.lz;
          const pt = calcularCoordMundoDesdeMueble(entry.obj, s.lx, lzSeat, s.rotOff);
          const reservadoPorOtro = (asientosReservados[seatKey] && asientosReservados[seatKey] !== idAgente);
          const ocupadoFisicamente = AG.some(otro =>
            otro.id !== idAgente &&
            !ESC.agentesOcultos[otro.id] &&
            ((otro.asientoReservadoKey === seatKey) || Math.hypot(otro.wx - pt.x, otro.wz - pt.z) < 0.72)
          );
          candidatos.push({
            seatKey,
            objId: entry.id,
            lx: s.lx,
            lz: lzSeat,
            rotOff: s.rotOff || 0,
            pose: s.pose || 'sentado_sofa',
            x: pt.x,
            z: pt.z,
            rotY: pt.rotY,
            ocupado: reservadoPorOtro || ocupadoFisicamente
          });
        });
      }
    });
    const libres = candidatos.filter(c => !c.ocupado);
    if (libres.length > 0) {
      const elegido = libres[Math.floor(Math.random() * libres.length)];
      asientosReservados[elegido.seatKey] = idAgente;
      return elegido;
    }
    // Si todos los asientos están ocupados/reservados, elegir un punto libre en el lounge sin superponerse con nadie
    const idxAg = Math.max(0, ['editor', 'analista', 'optimizador', 'trafico', 'vigia', 'soporte'].indexOf(idAgente));
    return { seatKey: null, objId: null, lx: 0, lz: 0, rotOff: 0, pose: 'mesa', x: -2.5 + idxAg * 0.85, z: -2.2, rotY: 0 };
  }

  function destino3DDeAgente(a, forzarNuevoDescanso) {
    const id = a.id;
    let est = a.estadoVista || a.estado || 'esperando';
    if (est === 'planeado') est = 'trabajando';

    if (est === 'trabajando' || est === 'bloqueado') {
      liberarReservaAsiento(id);
      const deskEntry = sceneObjectsRegistry['estacion_' + id];
      if (deskEntry && deskEntry.obj && deskEntry.obj.visible) {
        // Anclaje en lz = 0.62 (con silla en z = 0.66 y teclado en z = 0.22): las manos quedan exactamente sobre el teclado y el pecho/torso jamás toca el borde de la mesa (z = 0.43)
        const pt = calcularCoordMundoDesdeMueble(deskEntry.obj, 0, 0.58, Math.PI);
        const seatKey = 'estacion_' + id + '_0';
        asientosReservados[seatKey] = id;
        a.asientoReservadoKey = seatKey;
        a.muebleAnclado = { objId: 'estacion_' + id, lx: 0, lz: 0.58, rotOff: Math.PI, pose: 'sentado', seatKey };
        return { x: pt.x, z: pt.z, rotY: pt.rotY, pose: 'sentado' };
      }
    }

    if (est === 'reposo') {
      if (!forzarNuevoDescanso && a.muebleAnclado && a.muebleAnclado.objId && a.muebleAnclado.seatKey && sceneObjectsRegistry[a.muebleAnclado.objId] && sceneObjectsRegistry[a.muebleAnclado.objId].obj.visible) {
        // Verificar que otro agente no haya ocupado este asiento
        const conflicto = AG.some(otro => otro.id !== id && !ESC.agentesOcultos[otro.id] && !otro.caminando && otro.asientoReservadoKey === a.muebleAnclado.seatKey);
        if (!conflicto) {
          asientosReservados[a.muebleAnclado.seatKey] = id;
          const mObj = sceneObjectsRegistry[a.muebleAnclado.objId].obj;
          const pt = calcularCoordMundoDesdeMueble(mObj, a.muebleAnclado.lx, a.muebleAnclado.lz, a.muebleAnclado.rotOff);
          return { x: pt.x, z: pt.z, rotY: pt.rotY, pose: a.muebleAnclado.pose };
        }
      }
      const slot = elegirSlotDescansoDinamico(id);
      a.asientoReservadoKey = slot.seatKey;
      a.muebleAnclado = slot.objId ? { objId: slot.objId, lx: slot.lx, lz: slot.lz, rotOff: slot.rotOff, pose: slot.pose, seatKey: slot.seatKey } : null;
      return { x: slot.x, z: slot.z, rotY: slot.rotY, pose: slot.pose };
    }

    // Estado 'esperando': alrededor de la posición actual de la Mesa Táctica Central con separación garantizada
    liberarReservaAsiento(id);
    const mesaEntry = sceneObjectsRegistry['mesa_central'];
    const mx = (mesaEntry && mesaEntry.obj) ? mesaEntry.obj.position.x : 0;
    const mz = (mesaEntry && mesaEntry.obj) ? mesaEntry.obj.position.z : 1.45;
    const idxAg = Math.max(0, ['editor', 'analista', 'optimizador', 'trafico', 'vigia', 'soporte'].indexOf(id));
    const side = (idxAg % 2 === 0) ? -1 : 1;
    const row = Math.floor(idxAg / 2) - 1;
    const lx = side * 2.05;
    const lz = row * 1.25;
    if (mesaEntry && mesaEntry.obj) {
      const pt = calcularCoordMundoDesdeMueble(mesaEntry.obj, lx, lz, 0);
      const angMesa = Math.atan2(mx - pt.x, mz - pt.z);
      a.asientoReservadoKey = 'mesa_central_' + idxAg;
      asientosReservados[a.asientoReservadoKey] = id;
      a.muebleAnclado = { objId: 'mesa_central', lx, lz, rotOff: 0, pose: 'mesa', faceCenter: true, seatKey: a.asientoReservadoKey };
      return { x: pt.x, z: pt.z, rotY: angMesa, pose: 'mesa' };
    }
    return { x: mx + lx, z: mz + lz, rotY: Math.atan2(-lx, -lz), pose: 'mesa' };
  }

  // Verifica si un punto (px, pz) está dentro de la caja de colisión (OBB/AABB) de CUALQUIER mueble (sin ignorar el sofá objetivo durante el acercamiento)
  function puntoEnMueble3D(px, pz, margenExtra) {
    const cajas = obtenerCajasColisionMuebles(null);
    const m = margenExtra !== undefined ? margenExtra : 0.45;
    for (let k = 0; k < cajas.length; k++) {
      const c = cajas[k];
      const cosR = Math.cos(-c.rotY), sinR = Math.sin(-c.rotY);
      const dx = px - c.x, dz = pz - c.z;
      const lx = dx * cosR + dz * sinR;
      const lz = -dx * sinR + dz * cosR;
      if (Math.abs(lx) < (c.hw + m) && Math.abs(lz) < (c.hd + m)) {
        return true;
      }
    }
    return false;
  }

  function segmentoLibreDeMuebles3D(x0, z0, x1, z1, margen) {
    const dist = Math.hypot(x1 - x0, z1 - z0);
    const steps = Math.max(3, Math.ceil(dist / 0.22));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (puntoEnMueble3D(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, margen)) return false;
    }
    return true;
  }

  // Pathfinding A* sobre cuadrícula 2D de la sala para rodear sofás, mesas, escritorios y nevera por los pasillos sin atravesar jamás ningún mueble
  function calcularRutaAStar3D(x0, z0, x1, z1) {
    if (segmentoLibreDeMuebles3D(x0, z0, x1, z1, 0.45)) {
      return [{ x: x1, z: z1 }];
    }
    const step = 0.40;
    const minX = -9.0, maxX = 9.0, minZ = -6.8, maxZ = 7.2;
    const cols = Math.round((maxX - minX) / step) + 1;
    const rows = Math.round((maxZ - minZ) / step) + 1;
    const toGrid = (wx, wz) => ({
      c: Math.max(0, Math.min(cols - 1, Math.round((wx - minX) / step))),
      r: Math.max(0, Math.min(rows - 1, Math.round((wz - minZ) / step)))
    });
    const toWorld = (c, r) => ({ x: minX + c * step, z: minZ + r * step });

    const start = toGrid(x0, z0);
    const goal = toGrid(x1, z1);
    const key = (c, r) => c + '_' + r;

    const open = [{ c: start.c, r: start.r, g: 0, f: Math.hypot(goal.c - start.c, goal.r - start.r) }];
    const cameFrom = {};
    const gScore = {};
    gScore[key(start.c, start.r)] = 0;
    const closed = new Set();

    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]
    ];

    let iter = 0;
    let bestNode = start;
    let bestDist = Math.hypot(goal.c - start.c, goal.r - start.r);

    while (open.length > 0 && iter < 650) {
      iter++;
      open.sort((a, b) => a.f - b.f);
      const cur = open.shift();
      const kCur = key(cur.c, cur.r);
      if (closed.has(kCur)) continue;
      closed.add(kCur);

      const dGoal = Math.hypot(goal.c - cur.c, goal.r - cur.r);
      if (dGoal < bestDist) {
        bestDist = dGoal;
        bestNode = cur;
      }
      if (cur.c === goal.c && cur.r === goal.r) {
        bestNode = cur;
        break;
      }

      for (let d = 0; d < dirs.length; d++) {
        const nc = cur.c + dirs[d][0];
        const nr = cur.r + dirs[d][1];
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
        const kNext = key(nc, nr);
        if (closed.has(kNext)) continue;
        const wPt = toWorld(nc, nr);
        const esMetaOCerca = (Math.hypot(nc - goal.c, nr - goal.r) <= 1.5) || (Math.hypot(nc - start.c, nr - start.r) <= 1.2);
        if (!esMetaOCerca && puntoEnMueble3D(wPt.x, wPt.z, 0.44)) continue;

        const tentativeG = cur.g + dirs[d][2];
        if (gScore[kNext] === undefined || tentativeG < gScore[kNext]) {
          cameFrom[kNext] = cur;
          gScore[kNext] = tentativeG;
          open.push({ c: nc, r: nr, g: tentativeG, f: tentativeG + Math.hypot(goal.c - nc, goal.r - nr) });
        }
      }
    }

    const rawPath = [];
    let curr = bestNode;
    while (curr && (curr.c !== start.c || curr.r !== start.r)) {
      rawPath.unshift(toWorld(curr.c, curr.r));
      curr = cameFrom[key(curr.c, curr.r)];
    }
    rawPath.push({ x: x1, z: z1 });

    // Simplificar ruta (String Pulling / Line of Sight) para movimiento fluido en diagonal por pasillos libres
    const smooth = [];
    let anchorX = x0, anchorZ = z0;
    for (let i = 0; i < rawPath.length; i++) {
      if (i === rawPath.length - 1 || !segmentoLibreDeMuebles3D(anchorX, anchorZ, rawPath[i + 1].x, rawPath[i + 1].z, 0.42)) {
        smooth.push(rawPath[i]);
        anchorX = rawPath[i].x;
        anchorZ = rawPath[i].z;
      }
    }
    return smooth.length > 0 ? smooth : [{ x: x1, z: z1 }];
  }

  // Genera la ruta completa rodeando muebles hasta colocarse frente al cojín del sofá (lz = +0.86m) o junto a la silla de PC antes de sentarse
  function calcularRuta3D(x0, z0, x1, z1, aObj) {
    if (reduceMotion) return [{ x: x1, z: z1 }];
    const puntosFinales = [];
    let targetX = x1, targetZ = z1;

    // 1. Si el destino es sentarse en un sofá, el personaje se detiene AFUERA y ENFRENTE del borde delantero del cojín (lz = +0.58m, jamás dentro del centro geométrico del mueble)
    let startX = x0, startZ = z0;
    const preWaypoints = [];

    if (aObj && aObj.muebleAnclado && aObj.muebleAnclado.pose === 'sentado_sofa' && aObj.muebleAnclado.objId && sceneObjectsRegistry[aObj.muebleAnclado.objId]) {
      const sObj = sceneObjectsRegistry[aObj.muebleAnclado.objId].obj;
      if (sObj) {
        // Primero llega al punto de pasillo (lz = +0.88m) y su punto final de parada de pie está justo frente al borde delantero del cojín (lz = +0.58m)
        const approachCorridor = calcularCoordMundoDesdeMueble(sObj, aObj.muebleAnclado.lx, 0.88, aObj.muebleAnclado.rotOff);
        const standFrontEdge   = calcularCoordMundoDesdeMueble(sObj, aObj.muebleAnclado.lx, 0.58, aObj.muebleAnclado.rotOff);
        targetX = approachCorridor.x;
        targetZ = approachCorridor.z;
        puntosFinales.push({ x: standFrontEdge.x, z: standFrontEdge.z, esPasoFinalAsiento: true });
      }
    } else if (aObj && aObj.muebleAnclado && aObj.muebleAnclado.pose === 'sentado' && aObj.muebleAnclado.objId && sceneObjectsRegistry[aObj.muebleAnclado.objId]) {
      // 2. Si el destino es sentarse en su computador, caminar al costado de la silla (lx=0.32, lz=1.02)
      const dObj = sceneObjectsRegistry[aObj.muebleAnclado.objId].obj;
      if (dObj) {
        const sideChairPt = calcularCoordMundoDesdeMueble(dObj, 0.32, 1.02, Math.PI);
        targetX = sideChairPt.x;
        targetZ = sideChairPt.z;
      }
    }

    const rutaPasillos = calcularRutaAStar3D(startX, startZ, targetX, targetZ);
    return preWaypoints.concat(rutaPasillos, puntosFinales);
  }

  function aplicarPoseEstacionariaMixamo(rig, pose, desdeTransicion, agenteObj) {
    if (!rig) return;
    if (agenteObj) sincronizarMeshBebidaAgente(agenteObj);
    if (pose === 'sentado') {
      if (desdeTransicion) {
        rig.playClip('Sit To Type', 0.18, 1.15);
        rig.queuedClip = 'Typing';
        rig.queuedTimer = 0.90;
      } else {
        rig.playClip('Typing', 0.20, 1.0);
        rig.queuedClip = null;
      }
    } else if (pose === 'sentado_sofa') {
      if (desdeTransicion && rig.actions['Stand To Sit']) {
        rig.playClip('Stand To Sit', 0.18, 1.25);
        rig.queuedClip = 'Sitting Sofa';
        rig.queuedTimer = 1.05;
      } else {
        rig.playClip('Sitting Sofa', 0.22, 0.90);
        rig.queuedClip = null;
      }
    } else {
      // CrossFade inmediato a Idle al detenerse para eliminar cualquier caminata en el mismo sitio
      rig.playClip('Idle', 0.16, 1.0);
      rig.queuedClip = null;
    }
  }

  const CLIPS_SENTADO_O_FIJOS = {
    'Sitting Sofa': true,
    'Sitting Idle': true,
    'Sitting Talking': true,
    'Sit To Type': true,
    'Typing': true,
    'Type To Sit': true,
    'Stand To Sit': true
  };

  // Resetea inmediatamente position.y = 0, limpia rotaciones residuales en X/Z del grupo raíz y de Hips/piernas, cancela colas de clips de sentado y fuerza el clip de caminata
  function forzarEstadoLocomocionLimpio(a, rig) {
    if (!rig) return;
    rig.queuedClip = null;
    rig.queuedTimer = 0;
    rig.manualClipUntil = 0;
    rig.root.position.y = 0;
    rig.root.rotation.x = 0;
    rig.root.rotation.z = 0;
    const bHips = rig.bones.find(b => b.name === 'mixamorig_Hips');
    if (bHips) {
      bHips.rotation.x = 0;
      bHips.rotation.z = 0;
    }
    const wClip = rig.walkClipName || 'Walking';
    if (rig.currentClip !== wClip) {
      rig.playClip(wClip, 0.12, 1.0);
    }
  }

  function iniciarCaminata3D(a, nuevoEstado, celebrarAlLlegar, soloVistaAutonoma) {
    const prevEstado = a.estado;
    const prevPose = a.pose;
    a.muebleNidoAnterior = a.muebleAnclado ? Object.assign({}, a.muebleAnclado) : null;
    if (!soloVistaAutonoma) a.estado = nuevoEstado;
    a.estadoVista = nuevoEstado;
    a.misionBebida = null;
    a.acariciandoGatoTimer = 0;
    const dst = destino3DDeAgente(a, nuevoEstado === 'reposo');
    const rig = charMeshes3D[a.id];
    if (rig) {
      rig.manualClipUntil = 0;
    }

    if (reduceMotion) {
      a.wx = dst.x; a.wz = dst.z; a.rotY = dst.rotY; a.pose = dst.pose;
      a.caminando = false; a.rutaCola = []; a.stuckTimer = 0; a.chairAction = null;
      const nm = threeDToNorm(a.wx, a.wz);
      a.rx = nm.nx; a.ry = nm.ny;
      aplicarPoseEstacionariaMixamo(rig, a.pose, false, a);
      if (celebrarAlLlegar) celebrarMision(a);
      return;
    }

    if (Math.hypot(dst.x - a.wx, dst.z - a.wz) > 0.20) {
      a.poseDestino = dst.pose;
      a.rotDestino = dst.rotY;
      a.celebrarAlLlegar = !!celebrarAlLlegar;
      a.stuckTimer = 0;

      if (prevPose === 'sentado' && !a.chairAction) {
        // Secuencia hiperrealista Sit-to-Stand desde la silla del PC (3 fases: 1. Type To Sit + silla atrás 0.18m; 2. Impulso de levantarse con Stand To Sit invertido; 3. Silla a su sitio + paso lateral + Walking)
        a.chairAction = {
          type: 'stand',
          timer: 0,
          dur: 1.56,
          standClipStarted: false,
          idleStarted: false,
          dstX: dst.x,
          dstZ: dst.z
        };
        a.caminando = false;
        if (rig) {
          rig.queuedClip = null;
          rig.playClip('Type To Sit', 0.14, 1.35);
        }
        sincronizarMeshBebidaAgente(a);
      } else if (prevPose === 'sentado_sofa' && !a.chairAction && a.muebleNidoAnterior && a.muebleNidoAnterior.objId) {
        // Secuencia hiperrealista Sit-to-Stand desde el sofá: inclina el torso hacia adelante, extiende rodillas (Stand To Sit invertido) avanzando de lz=0.18 a lz=0.58 fuera del sofá, pasa a Idle y recién camina
        a.chairAction = {
          type: 'sofa_stand',
          timer: 0,
          dur: 1.32,
          sofaId: a.muebleNidoAnterior.objId,
          lx: a.muebleNidoAnterior.lx || 0,
          rotOff: a.muebleNidoAnterior.rotOff || 0,
          standClipStarted: false,
          dstX: dst.x,
          dstZ: dst.z
        };
        a.caminando = false;
        sincronizarMeshBebidaAgente(a);
      } else {
        a.chairAction = null;
        a.pose = 'mesa';
        a.rutaCola = calcularRuta3D(a.wx, a.wz, dst.x, dst.z, a);
        a.caminando = true;
        a.walkDelay = 0;
        forzarEstadoLocomocionLimpio(a, rig);
        sincronizarMeshBebidaAgente(a);
      }
    } else {
      a.pose = dst.pose;
      a.rotY = dst.rotY;
      a.stuckTimer = 0;
      aplicarPoseEstacionariaMixamo(rig, a.pose, true, a);
      if (celebrarAlLlegar) celebrarMision(a);
    }
    if (!soloVistaAutonoma && nuevoEstado === 'bloqueado' && prevEstado !== 'bloqueado') {
      sonar('alerta');
      mostrarToastGTA('ALERTA DE BLOQUEO', a.nombre + ' requiere atención en su estación.', COL().bloqueo);
    }
  }

  let confettiParticles3D = [];
  let smokeParticles3D = [];

  /* "Misión completada" solo cuando la tarea ENTERA terminó: esperando, 100 %, todos los pasos hechos y sin volver a trabajar en 20 s
     (entre un video y otro el Editor pasa un instante por esperando/100: eso no es el fin de la tarea) */
  function tareaCompletaReal(a) {
    return a.estado === 'esperando' && (Number(a.progreso) || 0) >= 100 && (!Array.isArray(a.pasos) || !a.pasos.length || a.pasos.every(p => p && p.e === 'hecho'));
  }
  function celebrarMision(a) {
    if (a._celebSinEspera) { a._celebSinEspera = false; celebrarMisionReal(a); return; }   // botón de simulación
    clearTimeout(a._celebTimer);
    if (!tareaCompletaReal(a)) return;
    a._celebTimer = setTimeout(() => { if (tareaCompletaReal(a)) celebrarMisionReal(a); }, 20000);
  }
  function celebrarMisionReal(a) {
    a.celebrando = performance.now() + 3400;
    sonar('mision');
    const bm = $('bannerMision');
    $('bmTitulo').textContent = 'MISIÓN COMPLETADA';
    $('bmSub').textContent = a.nombre.toUpperCase() + ' · ' + (a.tarea || 'TAREA FINALIZADA');
    bm.style.display = 'flex';
    clearTimeout(celebrarMisionReal.h);
    celebrarMisionReal.h = setTimeout(() => { bm.style.display = 'none'; }, 3400);

    for (let i = 0; i < 36; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.06, 0.02),
        new THREE.MeshBasicMaterial({ color: [0xf0b942, 0x3ddc97, 0x35d6ff, 0xff3fa4][i % 4] })
      );
      m.position.set(a.wx, 1.9, a.wz);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 3.2;
      scene.add(m);
      confettiParticles3D.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 2.2 + Math.random() * 2.8,
        vz: Math.sin(ang) * spd,
        life: 1.4
      });
    }
  }

  function mostrarToastGTA(titulo, texto, colorBorde) {
    const feed = $('feedGTA');
    if (!feed) return;
    const div = document.createElement('div');
    div.className = 'gta-toast';
    if (colorBorde) div.style.borderLeftColor = colorBorde;
    div.innerHTML = `<b>${esc(titulo)}</b>${esc(texto)}`;
    feed.appendChild(div);
    while (feed.children.length > 3) feed.removeChild(feed.firstChild);
    setTimeout(() => { if (div.parentNode) div.remove(); }, 4500);
  }

  function actualizarBotonEquipoVis() {
    const btn = $('bEquipoVis');
    if (btn && AG) {
      const visCount = AG.filter(a => !ESC.agentesOcultos[a.id]).length;
      btn.textContent = `👥 Equipo (${visCount}/${AG.length})`;
    }
    const cont = $('listaVisAgentes');
    if (cont && AG) {
      cont.innerHTML = AG.map(a => {
        const vis = !ESC.agentesOcultos[a.id];
        const apodoTxt = a.apodo ? ` <small style="color:#f0b942">"${esc(a.apodo)}"</small>` : '';
        return `<div class="ag-vis-row">
          <span style="display:flex;align-items:center;gap:6px">
            <i style="width:8px;height:8px;border-radius:50%;background:${esc(a.color || '#35d6ff')};display:inline-block"></i>
            <b>${esc(a.nombre)}</b>${apodoTxt}
          </span>
          <button data-vis-ag="${esc(a.id)}" class="${vis ? 'p' : ''}" style="padding:2px 8px;font-size:10px">
            ${vis ? '👁️ En sala' : '🚫 Oculto'}
          </button>
        </div>`;
      }).join('');
      cont.querySelectorAll('button[data-vis-ag]').forEach(b => {
        b.onclick = () => {
          const id = b.dataset.visAg;
          ESC.agentesOcultos[id] = !ESC.agentesOcultos[id];
          actualizarBotonEquipoVis();
          guardarEscenaDB();
        };
      });
    }
    if ($('chkVisJefe')) $('chkVisJefe').checked = !!ESC.efectos.mostrarJefe;
    if ($('chkVisGato')) $('chkVisGato').checked = !!ESC.efectos.mostrarGato;
    if ($('selModoEtiquetaEq')) $('selModoEtiquetaEq').value = ESC.modoEtiquetaAgentes || 'completo';
    if ($('selRazaGatoEq')) $('selRazaGatoEq').value = ESC.razaGato || 'blanco_naranja';
  }

  function construirAG() {
    Object.values(charMeshes3D).forEach(rig => scene.remove(rig.root));
    clickableCharacterMeshes.length = 0;
    Object.keys(asientosReservados).forEach(k => delete asientosReservados[k]);

    const usedCols = {};
    AG = CFG.agentes.map((a, idx) => {
      if (COLORES_UNICOS_AGENTES[a.id] && (!a.color || usedCols[a.color])) {
        a.color = COLORES_UNICOS_AGENTES[a.id];
      }
      usedCols[a.color] = true;
      if (!a.apodo && APODOS_DEFAULT_CALI[a.id]) a.apodo = APODOS_DEFAULT_CALI[a.id];
      if (!a.outfitId || a.outfitId === 'sin_ropa_interior') a.outfitId = 'original_cali';

      const estObj = Object.assign({}, (ES.agentes && ES.agentes[a.id]) || { estado: 'planeado', tarea: 'Sin construir', progreso: 0 });
      const combinado = Object.assign({}, a, estObj);
      combinado.estadoVista = combinado.estado;

      const rig = crearPersonajeGTA3D(combinado.id, combinado.color, combinado.arquetipo3D, combinado.estiloRobot || ESC.estiloRobot);
      charMeshes3D[combinado.id] = rig;

      const dst = destino3DDeAgente(combinado, true);
      combinado.wx = dst.x;
      combinado.wz = dst.z;
      combinado.rotY = dst.rotY;
      combinado.pose = dst.pose;
      const nm = threeDToNorm(dst.x, dst.z);
      combinado.rx = nm.nx;
      combinado.ry = nm.ny;
      combinado.caminando = false;
      combinado.rutaCola = [];
      combinado.stuckTimer = 0;
      combinado.fasePaso = idx * 1.3;
      combinado.celebrando = 0;
      combinado.walkDelay = 0;
      combinado.chairAction = null;
      combinado.bebidaActual = null;
      combinado.misionBebida = null;
      combinado.bebidaCooldown = 480 + idx * 45;
      combinado.reposoActividadTimer = 180 + Math.random() * 120;
      combinado.viendoCelular = (combinado.pose === 'sentado_sofa' && combinado.id !== 'vigia');
      combinado.celularTimer = 6 + idx * 3;
      combinado.acariciandoGatoTimer = 0;
      combinado.acariciandoGatoDur = 10.0;

      rig.root.position.set(combinado.wx, 0, combinado.wz);
      rig.root.rotation.y = combinado.rotY;
      aplicarPoseEstacionariaMixamo(rig, combinado.pose, false, combinado);
      return combinado;
    });

    AG.forEach(a => {
      actualizarColorAgente3D(a.id, a.color);
      aplicarOutfitYAccesoriosAgente3D(a.id);
    });

    if (ESC.coloresObjetos) {
      Object.entries(ESC.coloresObjetos).forEach(([oid, hex]) => {
        if (typeof aplicarColorAObjeto3D === 'function') aplicarColorAObjeto3D(oid, hex, true);
      });
    }

    actualizarSelectSimulador();
    actualizarBotonEquipoVis();
    actualizarVisibilidadObjetosSala();
    aplicarTamanoSala3D(ESC.tamanoSala || 1.35);
    aplicarPosicionesYEscalasGuardadas3D();
    aplicarColoresEscenaEnVivo();
    setTimeout(ajustarPosicionBarraSim, 60);
    afinarSombrasEscena();
  }

  // Reproduce Stand To Sit invertido (timeScale < 0) para simular la biomecánica humana real de levantarse (Sit-to-Stand)
  function reproducirStandToSitInvertido(rig, durSec) {
    if (!rig || !rig.actions || !rig.actions['Stand To Sit']) {
      if (rig) rig.playClip('Idle', 0.20, 1.0);
      return;
    }
    const act = rig.actions['Stand To Sit'];
    const clipDur = act.getClip().duration || 2.2;
    if (rig.currentClip && rig.currentClip !== 'Stand To Sit' && rig.actions[rig.currentClip]) {
      rig.actions[rig.currentClip].fadeOut(0.14);
    }
    act.reset();
    act.setLoop(THREE.LoopOnce, 1);
    act.clampWhenFinished = true;
    act.time = clipDur * 0.86;
    act.timeScale = -(clipDur * 0.86) / Math.max(0.35, durSec || 0.65);
    act.fadeIn(0.14).play();
    rig.currentClip = 'Stand To Sit';
  }

  // Motor de Coreografía Cinemática de Asiento y Levantado (PC Chair + Lounge Sofa)
  function actualizarCoreografiaSillaPC(a, rig, dt) {
    if (!a.chairAction) return false;
    const chAct = a.chairAction;
    chAct.timer += dt;
    const chair = chairs3D[a.id];
    const deskEntry = sceneObjectsRegistry['estacion_' + a.id];
    const deskObj = deskEntry ? deskEntry.obj : null;

    // 1. Sentarse en silla de PC
    if (chAct.type === 'sit') {
      const p = Math.min(1, chAct.timer / chAct.dur);
      if (p < 0.34) {
        const k = p / 0.34;
        if (chair) {
          chair.position.z = 0.62 + k * 0.24;
          chair.rotation.y = -0.28 * Math.sin(k * Math.PI * 0.5);
        }
        if (deskObj) {
          const pt = calcularCoordMundoDesdeMueble(deskObj, 0.32 * (1 - k * 0.35), 0.96 - k * 0.10, Math.PI);
          a.wx = pt.x; a.wz = pt.z; a.rotY = pt.rotY;
        }
      } else if (p < 0.68) {
        const k = (p - 0.34) / 0.34;
        if (!chAct.clipPlayed && rig) {
          chAct.clipPlayed = true;
          rig.playClip('Sit To Type', 0.18, 1.25);
        }
        if (chair) {
          chair.position.z = 0.86;
          chair.rotation.y = -0.28 * (1 - k);
        }
        if (deskObj) {
          const pt = calcularCoordMundoDesdeMueble(deskObj, 0.21 * (1 - k), 0.86 - k * 0.10, Math.PI);
          a.wx = pt.x; a.wz = pt.z; a.rotY = pt.rotY;
        }
      } else {
        const k = (p - 0.68) / 0.32;
        if (chair) {
          chair.position.z = 0.86 - k * 0.24;
          chair.rotation.y = 0;
        }
        if (deskObj) {
          const pt = calcularCoordMundoDesdeMueble(deskObj, 0, 0.76 - k * 0.18, Math.PI);
          a.wx = pt.x; a.wz = pt.z; a.rotY = pt.rotY;
        }
      }
      if (chAct.timer >= chAct.dur) {
        if (chair) { chair.position.z = 0.62; chair.rotation.y = 0; }
        a.chairAction = null;
        a.pose = 'sentado';
        if (rig) rig.playClip('Typing', 0.20, 1.0);
        sincronizarMeshBebidaAgente(a);
        if (a.celebrarAlLlegar) {
          a.celebrarAlLlegar = false;
          celebrarMision(a);
        }
      }
      return true;
    }

    // 2. Secuencia Hiperrealista Sit-to-Stand al levantarse de la silla de PC (3 fases paso a paso)
    if (chAct.type === 'stand') {
      const p = Math.min(1, chAct.timer / chAct.dur);
      chAct.forwardLean = 0;
      if (p < 0.32) {
        // Fase 1: Type To Sit (retira manos del teclado a los muslos) mientras la silla retrocede suavemente 0.18m-0.22m para abrir espacio
        const k = p / 0.32;
        const ease = k * k * (3 - 2 * k);
        if (chair) {
          chair.position.z = 0.62 + ease * 0.20;
          chair.rotation.y = -0.18 * ease;
        }
        if (deskObj) {
          const pt = calcularCoordMundoDesdeMueble(deskObj, 0, 0.58 + ease * 0.20, Math.PI);
          a.wx = pt.x; a.wz = pt.z; a.rotY = pt.rotY;
        }
      } else if (p < 0.74) {
        // Fase 2: Impulso de levantarse (reproduce Stand To Sit invertido con inclinación de torso hacia adelante para hacer palanca y extensión progresiva de rodillas hasta postura erguida)
        const k = (p - 0.32) / 0.42;
        const ease = k * k * (3 - 2 * k);
        if (!chAct.standClipStarted && rig) {
          chAct.standClipStarted = true;
          reproducirStandToSitInvertido(rig, chAct.dur * 0.42);
        }
        chAct.forwardLean = Math.sin(k * Math.PI) * 14.0;
        if (chair) {
          chair.position.z = 0.82 + ease * 0.14;
          chair.rotation.y = -0.18 - 0.10 * ease;
        }
        if (deskObj) {
          const pt = calcularCoordMundoDesdeMueble(deskObj, ease * 0.18, 0.78 + ease * 0.16, Math.PI);
          a.wx = pt.x; a.wz = pt.z; a.rotY = pt.rotY;
        }
      } else {
        // Fase 3: Salida limpia (erguido en Idle, la silla vuelve a su posición original 0.62, el agente da un paso lateral fuera del área de la silla y gira hacia su destino)
        const k = (p - 0.74) / 0.26;
        const ease = k * k * (3 - 2 * k);
        if (!chAct.idleStarted && rig) {
          chAct.idleStarted = true;
          if (rig.actions['Stand To Sit']) rig.actions['Stand To Sit'].timeScale = 1.0;
          rig.playClip('Idle', 0.16, 1.0);
        }
        if (chair) {
          chair.position.z = 0.96 - ease * 0.34;
          chair.rotation.y = -0.28 * (1 - ease);
        }
        if (deskObj) {
          const pt = calcularCoordMundoDesdeMueble(deskObj, 0.18 + ease * 0.18, 0.94 + ease * 0.08, Math.PI);
          a.wx = pt.x; a.wz = pt.z;
          const angDst = Math.atan2(chAct.dstX - a.wx, chAct.dstZ - a.wz);
          a.rotY = pt.rotY + (angDst - pt.rotY) * ease;
        }
      }
      if (chAct.timer >= chAct.dur) {
        if (chair) { chair.position.z = 0.62; chair.rotation.y = 0; }
        if (rig && rig.actions['Stand To Sit']) rig.actions['Stand To Sit'].timeScale = 1.0;
        const dstX = chAct.dstX, dstZ = chAct.dstZ;
        a.chairAction = null;
        a.pose = 'mesa';
        a.rutaCola = calcularRuta3D(a.wx, a.wz, dstX, dstZ, a);
        a.caminando = true;
        forzarEstadoLocomocionLimpio(a, rig);
        sincronizarMeshBebidaAgente(a);
      }
      return true;
    }

    // 3. Sentarse en sofá sin atravesar jamás el mueble (Point #4: se detiene en lz=+0.58m frente al cojín, gira dando la espalda al respaldar, y compensa el desplazamiento horizontal/vertical de Hips en Stand To Sit hasta lz=+0.18m)
    if (chAct.type === 'sofa_sit') {
      const sEntry = sceneObjectsRegistry[chAct.sofaId];
      const sObj = sEntry ? sEntry.obj : null;
      const p = Math.min(1, chAct.timer / chAct.dur);
      if (p < 0.22) {
        // Fase A: Parado afuera frente al borde delantero del cojín (lz = +0.58m), gira suavemente para dar la espalda al respaldar
        const k = p / 0.22;
        if (rig && rig.currentClip !== 'Idle') rig.playClip('Idle', 0.12, 1.0);
        if (sObj) {
          const pt = calcularCoordMundoDesdeMueble(sObj, chAct.lx, 0.58, chAct.rotOff);
          a.wx = pt.x; a.wz = pt.z;
          let diff = pt.rotY - a.rotY;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          a.rotY += diff * Math.min(1, k * 1.3);
        }
      } else {
        // Fase B: Ejecuta Stand To Sit mientras traslada la raíz desde lz=+0.58m (de pie afuera) hasta lz=+0.18m (glúteos sobre el cojín y pantorrillas por delante en lz=+0.60m)
        const k = (p - 0.22) / 0.78;
        const ease = k * k * (3 - 2 * k);
        if (!chAct.clipPlayed && rig) {
          chAct.clipPlayed = true;
          if (rig.actions['Stand To Sit']) rig.actions['Stand To Sit'].timeScale = 1.0;
          rig.playClip('Stand To Sit', 0.16, 1.35);
        }
        if (sObj) {
          const lzCur = 0.58 - ease * 0.40;
          const pt = calcularCoordMundoDesdeMueble(sObj, chAct.lx, lzCur, chAct.rotOff);
          a.wx = pt.x; a.wz = pt.z; a.rotY = pt.rotY;
        }
      }
      if (chAct.timer >= chAct.dur) {
        a.chairAction = null;
        a.pose = 'sentado_sofa';
        if (rig) {
          rig.queuedClip = null;
          rig.playClip('Sitting Sofa', 0.22, 0.92);
        }
        sincronizarMeshBebidaAgente(a);
        if (a.celebrarAlLlegar) {
          a.celebrarAlLlegar = false;
          celebrarMision(a);
        }
      }
      return true;
    }

    // 4. Secuencia Hiperrealista Sit-to-Stand al levantarse del sofá (Point #5)
    if (chAct.type === 'sofa_stand') {
      const sEntry = sceneObjectsRegistry[chAct.sofaId];
      const sObj = sEntry ? sEntry.obj : null;
      const p = Math.min(1, chAct.timer / chAct.dur);
      chAct.forwardLean = 0;
      if (p < 0.76) {
        // Fase 1: Inclina ligeramente el torso hacia adelante para hacer palanca y extiende las rodillas (Stand To Sit invertido), trasladando la cadera de lz=+0.18m a lz=+0.58m fuera del sofá
        const k = p / 0.76;
        const ease = k * k * (3 - 2 * k);
        if (!chAct.standClipStarted && rig) {
          chAct.standClipStarted = true;
          reproducirStandToSitInvertido(rig, chAct.dur * 0.76);
        }
        chAct.forwardLean = Math.sin(k * Math.PI) * 15.0;
        if (sObj) {
          const lzCur = 0.18 + ease * 0.40;
          const pt = calcularCoordMundoDesdeMueble(sObj, chAct.lx, lzCur, chAct.rotOff);
          a.wx = pt.x; a.wz = pt.z; a.rotY = pt.rotY;
        }
      } else {
        // Fase 2: Completamente erguido en Idle afuera del sofá (lz=+0.58m), gira hacia su destino antes de iniciar Walking
        const k = (p - 0.76) / 0.24;
        if (!chAct.idleStarted && rig) {
          chAct.idleStarted = true;
          if (rig.actions['Stand To Sit']) rig.actions['Stand To Sit'].timeScale = 1.0;
          rig.playClip('Idle', 0.15, 1.0);
        }
        if (sObj) {
          const pt = calcularCoordMundoDesdeMueble(sObj, chAct.lx, 0.58, chAct.rotOff);
          a.wx = pt.x; a.wz = pt.z;
          const angDst = Math.atan2(chAct.dstX - a.wx, chAct.dstZ - a.wz);
          let diff = angDst - pt.rotY;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          a.rotY = pt.rotY + diff * k;
        }
      }
      if (chAct.timer >= chAct.dur) {
        if (rig && rig.actions['Stand To Sit']) rig.actions['Stand To Sit'].timeScale = 1.0;
        const dstX = chAct.dstX, dstZ = chAct.dstZ;
        a.chairAction = null;
        a.pose = 'mesa';
        a.rutaCola = calcularRuta3D(a.wx, a.wz, dstX, dstZ, a);
        a.caminando = true;
        forzarEstadoLocomocionLimpio(a, rig);
        sincronizarMeshBebidaAgente(a);
      }
      return true;
    }

    return false;
  }

  function buscarMuebleInteractivoMasCercano(a, tipoBuscado) {
    let bestEntry = null;
    let bestDist = Infinity;
    Object.entries(sceneObjectsRegistry).forEach(([idObj, entry]) => {
      if (!entry || !entry.obj || !entry.obj.visible) return;
      if (ESC.objetosOcultos && ESC.objetosOcultos[idObj]) return;
      const esNevera = (idObj === 'nevera_ejecutiva' || idObj.indexOf('extra_nevera_') === 0);
      const esBasura = (idObj === 'pote_basura' || idObj.indexOf('extra_basura_') === 0);
      if ((tipoBuscado === 'nevera' && esNevera) || (tipoBuscado === 'basura' && esBasura)) {
        const wp = new THREE.Vector3();
        entry.obj.getWorldPosition(wp);
        const d = Math.hypot(wp.x - (a ? a.wx : 0), wp.z - (a ? a.wz : 0));
        if (d < bestDist) {
          bestDist = d;
          bestEntry = entry;
        }
      }
    });
    return bestEntry;
  }

  function iniciarIdaANeveraOBasura(a, tipoMision, forzarManual) {
    const rig = charMeshes3D[a && a.id];
    if (!a || !rig) return false;
    if (!forzarManual && (rig.archetype === 'alpha' || a.id === 'vigia')) return false;
    if (ESC.agentesOcultos && ESC.agentesOcultos[a.id]) {
      ESC.agentesOcultos[a.id] = false;
      actualizarBotonEquipoVis();
    }

    const esBasura = (tipoMision === 'ir_basura_botar');
    let entry = buscarMuebleInteractivoMasCercano(a, esBasura ? 'basura' : 'nevera');
    if (!entry) {
      const defId = esBasura ? 'pote_basura' : 'nevera_ejecutiva';
      if (ESC.objetosOcultos && ESC.objetosOcultos[defId]) {
        delete ESC.objetosOcultos[defId];
        actualizarVisibilidadObjetosSala();
      }
      entry = sceneObjectsRegistry[defId];
    }
    if (!entry || !entry.obj) return false;

    const prevSofaRef = a.muebleAnclado ? Object.assign({}, a.muebleAnclado) : null;
    a.estadoAntesDeEvento = a.estadoVista || a.estado || 'trabajando';
    a.misionBebida = tipoMision;
    a.targetInteractObjId = entry.id;
    a.acariciandoGatoTimer = 0;
    a.accionNeveraTimer = 0;
    a.accionBasuraTimer = 0;
    a.viendoCelular = false;

    const distFront = esBasura ? 0.56 : 0.80;
    const pt = calcularCoordMundoDesdeMueble(entry.obj, 0, distFront, Math.PI);
    a.muebleAnclado = null;
    a.poseDestino = 'mesa';
    a.rotDestino = pt.rotY;

    if (a.pose === 'sentado' && !a.chairAction) {
      a.chairAction = { type: 'stand', timer: 0, dur: 1.56, standClipStarted: false, idleStarted: false, dstX: pt.x, dstZ: pt.z };
      a.caminando = false;
      rig.queuedClip = null;
      rig.playClip('Type To Sit', 0.14, 1.35);
    } else if (a.pose === 'sentado_sofa' && !a.chairAction && prevSofaRef && prevSofaRef.objId) {
      a.chairAction = { type: 'sofa_stand', timer: 0, dur: 1.32, sofaId: prevSofaRef.objId, lx: prevSofaRef.lx || 0, rotOff: prevSofaRef.rotOff || 0, standClipStarted: false, dstX: pt.x, dstZ: pt.z };
      a.caminando = false;
    } else {
      a.chairAction = null;
      a.pose = 'mesa';
      a.rutaCola = calcularRuta3D(a.wx, a.wz, pt.x, pt.z, a);
      a.caminando = true;
      forzarEstadoLocomocionLimpio(a, rig);
    }
    sincronizarMeshBebidaAgente(a);
    return true;
  }

  function ordenarAcariciarGato(a) {
    if (!a) return false;
    const rig = charMeshes3D[a.id];
    if (!rig) return false;
    if (ESC.agentesOcultos && ESC.agentesOcultos[a.id]) {
      ESC.agentesOcultos[a.id] = false;
      actualizarBotonEquipoVis();
    }
    if (!ESC.efectos.mostrarGato) {
      ESC.efectos.mostrarGato = true;
      if ($('chkVisGato')) $('chkVisGato').checked = true;
    }
    if (catRig && catRig.root) {
      catRig.root.visible = true;
      catRig.pauseTimer = 15.0;
    }
    const prevSofaRef = a.muebleAnclado ? Object.assign({}, a.muebleAnclado) : null;
    a.estadoAntesDeEvento = a.estadoVista || a.estado || 'trabajando';
    a.misionBebida = 'ir_acariciar_gato';
    a.acariciandoGatoTimer = 0;
    a.accionNeveraTimer = 0;
    a.accionBasuraTimer = 0;
    a.viendoCelular = false;

    const ang = Math.atan2(a.wx - catRig.wx, a.wz - catRig.wz);
    const tx = catRig.wx + Math.sin(ang) * 0.50;
    const tz = catRig.wz + Math.cos(ang) * 0.50;
    a.muebleAnclado = null;
    a.poseDestino = 'mesa';
    a.rotDestino = Math.atan2(catRig.wx - tx, catRig.wz - tz);

    if (a.pose === 'sentado' && !a.chairAction) {
      a.chairAction = { type: 'stand', timer: 0, dur: 1.56, standClipStarted: false, idleStarted: false, dstX: tx, dstZ: tz };
      a.caminando = false;
      rig.queuedClip = null;
      rig.playClip('Type To Sit', 0.14, 1.35);
    } else if (a.pose === 'sentado_sofa' && !a.chairAction && prevSofaRef && prevSofaRef.objId) {
      a.chairAction = { type: 'sofa_stand', timer: 0, dur: 1.32, sofaId: prevSofaRef.objId, lx: prevSofaRef.lx || 0, rotOff: prevSofaRef.rotOff || 0, standClipStarted: false, dstX: tx, dstZ: tz };
      a.caminando = false;
    } else {
      a.chairAction = null;
      a.pose = 'mesa';
      a.rutaCola = calcularRuta3D(a.wx, a.wz, tx, tz, a);
      a.caminando = true;
      forzarEstadoLocomocionLimpio(a, rig);
    }
    return true;
  }

  function actualizarCicloBebidasYCelularYCaricias(dt, time) {
    if (modoMundo !== 'interior' || idEdificioActivo !== 'ed_sede' || reduceMotion) return;

    if (fridgeDoorPivotGlobal) {
      if (fridgeOpenTimer > 0) {
        fridgeOpenTimer = Math.max(0, fridgeOpenTimer - dt);
        fridgeDoorPivotGlobal.rotation.y += (1.24 - fridgeDoorPivotGlobal.rotation.y) * Math.min(1, dt * 8);
        if (fridgeInteriorLightGlobal) {
          fridgeInteriorLightGlobal.intensity += (1.45 - fridgeInteriorLightGlobal.intensity) * Math.min(1, dt * 10);
        }
      } else {
        fridgeDoorPivotGlobal.rotation.y += (0 - fridgeDoorPivotGlobal.rotation.y) * Math.min(1, dt * 6);
        if (fridgeInteriorLightGlobal) {
          fridgeInteriorLightGlobal.intensity += (0.0 - fridgeInteriorLightGlobal.intensity) * Math.min(1, dt * 8);
        }
      }
    }
    if (trashLidPivotGlobal) {
      if (trashOpenTimer > 0) {
        trashOpenTimer = Math.max(0, trashOpenTimer - dt);
        trashLidPivotGlobal.rotation.x += (-1.05 - trashLidPivotGlobal.rotation.x) * Math.min(1, dt * 10);
      } else {
        trashLidPivotGlobal.rotation.x += (0 - trashLidPivotGlobal.rotation.x) * Math.min(1, dt * 8);
      }
    }

    AG.forEach(a => {
      if (ESC.agentesOcultos[a.id] || a.id === 'vigia') return;
      const rig = charMeshes3D[a.id];
      if (!rig || rig.archetype === 'alpha') return;

      a.celularTimer = (a.celularTimer || 8) - dt;
      if (a.celularTimer <= 0) {
        if (a.pose === 'sentado' || a.caminando || a.acariciandoGatoTimer > 0) {
          a.viendoCelular = false;
          a.celularTimer = 5 + Math.random() * 6;
        } else if (a.pose === 'sentado_sofa' || a.estadoVista === 'reposo') {
          a.viendoCelular = !a.viendoCelular;
          a.celularTimer = a.viendoCelular ? (14 + Math.random() * 12) : (6 + Math.random() * 7);
        } else {
          a.viendoCelular = !a.viendoCelular && (Math.random() < 0.45);
          a.celularTimer = a.viendoCelular ? (6 + Math.random() * 6) : (14 + Math.random() * 16);
        }
      }
      if (a.pose === 'sentado' || a.acariciandoGatoTimer > 0) a.viendoCelular = false;

      if (!a.caminando && !a.chairAction && !a.misionBebida && a.acariciandoGatoTimer <= 0 && !a.accionNeveraTimer && !a.accionBasuraTimer) {
        const trabajandoAhora = (a.estado === 'trabajando');   // mientras trabaja no se levanta de su PC (ni para devolver el vaso)
        if (a.bebidaActual) {
          if (trabajandoAhora) { a.bebidaActual.timerSorbo = Math.max(a.bebidaActual.timerSorbo || 0, 1); return; }
          a.bebidaActual.timerSorbo = (a.bebidaActual.timerSorbo || 18) - dt;
          if (a.bebidaActual.timerSorbo <= 0) {
            a.bebidaActual.sorbosRestantes--;
            a.bebidaActual.timerSorbo = 22 + Math.random() * 15;
            if (a.bebidaActual.sorbosRestantes <= 0) {
              if (a.bebidaActual.tipo === 'agua') {
                iniciarIdaANeveraOBasura(a, 'ir_nevera_guardar');
              } else {
                iniciarIdaANeveraOBasura(a, 'ir_basura_botar');
              }
            }
          }
        } else if (ESC.efectos.vidaAutonoma) {
          a.bebidaCooldown = (a.bebidaCooldown || 480) - dt;
          const alguienYendoNevera = AG.some(o => o.misionBebida === 'ir_nevera_sacar' || o.misionBebida === 'ir_nevera_guardar' || o.accionNeveraTimer > 0);
          // Trabajando: no se levanta. Solo va por agua/café cuando terminó (esperando) o descansa, cada 8–12 minutos
          if (a.bebidaCooldown <= 0 && !trabajandoAhora && !alguienYendoNevera && (a.estado === 'reposo' || a.estado === 'esperando')) {
            a.bebidaCooldown = 480 + Math.random() * 240;
            iniciarIdaANeveraOBasura(a, 'ir_nevera_sacar');
          }
        }
      }
    });
  }

  function actualizarPersonajeMixamo3D(rig, a, time, dt) {
    if (!rig) return;
    const root = rig.root;
    const oculto = !!ESC.agentesOcultos[a.id] || (modoMundo !== 'interior') || (idEdificioActivo !== 'ed_sede');
    root.visible = !oculto;
    if (oculto) return;

    const enCoreografiaSilla = actualizarCoreografiaSillaPC(a, rig, dt);

    if (!a.caminando && !enCoreografiaSilla && a.muebleAnclado && a.muebleAnclado.objId && a.acariciandoGatoTimer <= 0) {
      const mEntry = sceneObjectsRegistry[a.muebleAnclado.objId];
      if (!mEntry || !mEntry.obj || !mEntry.obj.visible) {
        iniciarCaminata3D(a, a.estadoVista || a.estado || 'esperando', false, true);
      } else {
        const pt = calcularCoordMundoDesdeMueble(mEntry.obj, a.muebleAnclado.lx, a.muebleAnclado.lz, a.muebleAnclado.rotOff);
        a.wx = pt.x;
        a.wz = pt.z;
        if (!a.muebleAnclado.faceCenter) {
          a.rotY = pt.rotY;
        }
      }
    }

    root.position.set(a.wx, 0.0, a.wz);

    let diffAng = a.rotY - root.rotation.y;
    while (diffAng > Math.PI) diffAng -= Math.PI * 2;
    while (diffAng < -Math.PI) diffAng += Math.PI * 2;
    root.rotation.y += diffAng * Math.min(1, dt * 10);

    const isSel = (sel === a.id || hover === a.id || ESC.camara.seguirId === a.id);
    rig.selRing.material.opacity = isSel ? 0.88 : 0.0;
    rig.selRing.position.y = 0.02;

    if (sirens3D[a.id]) {
      sirens3D[a.id].visible = (a.estado === 'bloqueado');
    }
    if (chairs3D[a.id] && a.pose === 'sentado' && !a.caminando && !enCoreografiaSilla) {
      chairs3D[a.id].rotation.y = Math.sin(time * 0.0012 + a.fasePaso) * 0.04;
    }

    if (rig.handPhoneMesh) {
      rig.handPhoneMesh.visible = !!a.viendoCelular && !a.caminando && a.pose !== 'sentado';
    }

    if (a.fumando && rig.cigarTipNode && Math.random() < 0.32) {
      const tipWorld = new THREE.Vector3();
      rig.cigarTipNode.getWorldPosition(tipWorld);
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.48, depthWrite: false })
      );
      puff.position.copy(tipWorld);
      scene.add(puff);
      smokeParticles3D.push({
        mesh: puff,
        vx: (Math.random() - 0.5) * 0.12,
        vy: 0.28 + Math.random() * 0.16,
        vz: (Math.random() - 0.5) * 0.12,
        life: 1.35
      });
    }

    if (rig.queuedClip && performance.now() > rig.manualClipUntil) {
      rig.queuedTimer -= dt;
      if (rig.queuedTimer <= 0) {
        const nextC = rig.queuedClip;
        rig.queuedClip = null;
        rig.playClip(nextC, 0.20, 1.0);
      }
    }

    if (rig.mixer) {
      rig.mixer.update(dt);
    }

    // Root Motion Lock estricto post-mixer: anula cualquier traslación X/Z residual en mixamorig_Hips para evitar saltos de posición
    const bHipsRootLock = rig.bones.find(b => b.name === 'mixamorig_Hips');
    if (bHipsRootLock) {
      bHipsRootLock.position.x = 0;
      bHipsRootLock.position.z = 0;
    }

    // Si el agente está en la fase de impulso Sit-to-Stand (silla o sofá), aplicar la inclinación natural del torso hacia adelante en espacio del personaje
    if (a.chairAction && a.chairAction.forwardLean && a.chairAction.forwardLean > 0.01) {
      const bSp = rig.bones.find(b => b.name === 'mixamorig_Spine');
      const bSp1 = rig.bones.find(b => b.name === 'mixamorig_Spine1');
      if (bSp)  bSp.rotation.x  += (a.chairAction.forwardLean * 0.55) * Math.PI / 180;
      if (bSp1) bSp1.rotation.x += (a.chairAction.forwardLean * 0.45) * Math.PI / 180;
    }

    // Helper universal para rotar cualquier hueso en el espacio canónico del personaje (+X izquierda, +Y arriba, +Z al frente) sin importar su preQ de Mixamo
    const qParW = new THREE.Quaternion();
    const qBoneW = new THREE.Quaternion();
    const qDelta = new THREE.Quaternion();
    const eulTmp = new THREE.Euler();
    const vBoneWorld = new THREE.Vector3();
    const rotarHuesoEspacioPersonaje = (boneName, rxDeg, ryDeg, rzDeg) => {
      const bone = rig.bones.find(b => b.name === boneName);
      if (!bone || !bone.parent) return;
      bone.parent.updateWorldMatrix(true, false);
      bone.updateWorldMatrix(false, false);
      bone.parent.getWorldQuaternion(qParW);
      bone.getWorldQuaternion(qBoneW);
      eulTmp.set(rxDeg * Math.PI / 180, ryDeg * Math.PI / 180, rzDeg * Math.PI / 180, 'ZYX');
      qDelta.setFromEuler(eulTmp);
      qBoneW.premultiply(qDelta);
      bone.quaternion.copy(qParW.invert()).multiply(qBoneW);
      bone.updateMatrixWorld(true);
    };

    // Anclaje estricto de pies al suelo (Prohibido Y < 0.025m en LeftFoot, RightFoot, LeftToeBase, RightToeBase, LeftLeg y RightLeg)
    const anclarPiesAlSuelo = () => {
      const bHips = rig.bones.find(b => b.name === 'mixamorig_Hips');
      if (!bHips) return;
      const nombresPies = ['mixamorig_LeftFoot', 'mixamorig_RightFoot', 'mixamorig_LeftToeBase', 'mixamorig_RightToeBase', 'mixamorig_LeftLeg', 'mixamorig_RightLeg'];
      let minY = Infinity;
      for (let i = 0; i < nombresPies.length; i++) {
        const bf = rig.bones.find(b => b.name === nombresPies[i]);
        if (bf) {
          bf.updateWorldMatrix(true, false);
          bf.getWorldPosition(vBoneWorld);
          if (vBoneWorld.y < minY) minY = vBoneWorld.y;
        }
      }
      if (minY < Infinity && minY < 0.028) {
        bHips.position.y += (0.028 - minY);
        bHips.updateMatrixWorld(true);
      }
    };

    // -------------------------------------------------------------------------
    // A. ANIMACIÓN HIPERREALISTA DE ACARICIAR / ALIMENTAR A MICHI (Block 7)
    // Flexión trigonométrica controlada (θ = 36°, ΔY = L_leg*(1-cos θ) ≈ -0.15m) + anclaje Y >= 0.028m
    // -------------------------------------------------------------------------
    if (a.acariciandoGatoTimer > 0) {
      if (rig.currentClip !== 'Idle') {
        rig.queuedClip = null;
        rig.playClip('Idle', 0.12, 1.0);
      }
      a.acariciandoGatoTimer = Math.max(0, a.acariciandoGatoTimer - dt);
      const totCatDur = a.acariciandoGatoDur || 10.0;
      const elapsed = totCatDur - a.acariciandoGatoTimer;
      let crouchFactor = 1.0;
      if (elapsed < 1.1) crouchFactor = Math.sin((elapsed / 1.1) * (Math.PI / 2));
      else if (elapsed > totCatDur - 1.1) crouchFactor = Math.max(0, Math.cos(((elapsed - (totCatDur - 1.1)) / 1.1) * (Math.PI / 2)));

      a.rotY = Math.atan2(catRig.wx - a.wx, catRig.wz - a.wz);

      const savedPosX = root.position.x, savedPosZ = root.position.z;
      root.position.set(0, 0, 0);
      root.rotation.set(0, 0, 0);
      root.updateMatrixWorld(true);

      const bHips = rig.bones.find(b => b.name === 'mixamorig_Hips');
      if (bHips) {
        bHips.position.y = (bHips.position.y || 0.98) - 0.16 * crouchFactor;
        bHips.updateMatrixWorld(true);
      }

      const thetaLeg = 38.0 * crouchFactor;
      rotarHuesoEspacioPersonaje('mixamorig_LeftUpLeg',  -thetaLeg, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_RightUpLeg', -thetaLeg, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_LeftLeg',     2.0 * thetaLeg, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_RightLeg',    2.0 * thetaLeg, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_LeftFoot',   -thetaLeg, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_RightFoot',  -thetaLeg, 0, 0);

      anclarPiesAlSuelo();

      rotarHuesoEspacioPersonaje('mixamorig_Spine',  15 * crouchFactor, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_Spine1', 13 * crouchFactor, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_Spine2',  8 * crouchFactor, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_Neck',    8 * crouchFactor, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_Head',   10 * crouchFactor, 0, 0);

      rotarHuesoEspacioPersonaje('mixamorig_LeftArm',     -26 * crouchFactor, 0, -8 * crouchFactor);
      rotarHuesoEspacioPersonaje('mixamorig_LeftForeArm', -38 * crouchFactor, 0, 14 * crouchFactor);

      const waveHoriz = Math.sin(time * 0.0075) * 12.0;
      const waveFore  = Math.cos(time * 0.0075) * 7.0;
      rotarHuesoEspacioPersonaje('mixamorig_RightArm',     -38 * crouchFactor, (-6 + waveHoriz * 0.5) * crouchFactor, 8 * crouchFactor);
      rotarHuesoEspacioPersonaje('mixamorig_RightForeArm', (-42 + waveFore) * crouchFactor, (8 + waveHoriz) * crouchFactor, -10 * crouchFactor);
      rotarHuesoEspacioPersonaje('mixamorig_RightHand',     14 * crouchFactor, (waveHoriz * 0.9) * crouchFactor, 0);

      root.position.set(savedPosX, 0, savedPosZ);
      root.rotation.set(0, a.rotY, 0);
      root.updateMatrixWorld(true);

      if (Math.random() < 0.25) {
        const heartMesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.032, 0),
          new THREE.MeshBasicMaterial({ color: Math.random() < 0.5 ? 0xff3fa4 : 0xfbbf24 })
        );
        heartMesh.position.set(catRig.wx + (Math.random() - 0.5) * 0.24, 0.45, catRig.wz + (Math.random() - 0.5) * 0.24);
        scene.add(heartMesh);
        confettiParticles3D.push({
          mesh: heartMesh,
          vx: (Math.random() - 0.5) * 0.25,
          vy: 0.55 + Math.random() * 0.25,
          vz: (Math.random() - 0.5) * 0.25,
          life: 1.1
        });
      }

      if (a.acariciandoGatoTimer <= 0) {
        if (rig) rig.playClip('Idle', 0.25, 1.0);
        iniciarCaminata3D(a, a.estadoAntesDeEvento || a.estadoVista || a.estado || 'reposo', false, true);
      }
    }

    // -------------------------------------------------------------------------
    // B. ANIMACIÓN HUMANA DE SACAR / GUARDAR BEBIDA EN LA NEVERA (Block 9.1)
    // -------------------------------------------------------------------------
    if (a.accionNeveraTimer && a.accionNeveraTimer > 0) {
      if (rig.currentClip !== 'Idle') {
        rig.queuedClip = null;
        rig.playClip('Idle', 0.12, 1.0);
      }
      a.accionNeveraTimer = Math.max(0, a.accionNeveraTimer - dt);
      const totDur = a.accionNeveraDur || 3.2;
      const el = totDur - a.accionNeveraTimer;
      const savedPosX = root.position.x, savedPosZ = root.position.z;
      root.position.set(0, 0, 0);
      root.rotation.set(0, 0, 0);
      root.updateMatrixWorld(true);

      if (el < 1.0) {
        const k = Math.sin((el / 1.0) * (Math.PI / 2));
        fridgeOpenTimer = 1.8;
        rotarHuesoEspacioPersonaje('mixamorig_Spine',          8 * k, 0, 0);
        rotarHuesoEspacioPersonaje('mixamorig_RightArm',     -44 * k, -8 * k, 6 * k);
        rotarHuesoEspacioPersonaje('mixamorig_RightForeArm', -32 * k, 0, -8 * k);
      } else if (el < 2.15) {
        const k = Math.sin(((el - 1.0) / 1.15) * Math.PI);
        fridgeOpenTimer = 1.4;
        if (!a.accionNeveraItemTomado && el >= 1.50) {
          a.accionNeveraItemTomado = true;
          if (a.accionNeveraModo === 'sacar') {
            const tipos = ['coca_cola', 'cerveza', 'agua'];
            const tElegido = tipos[Math.floor(Math.random() * tipos.length)];
            a.bebidaActual = { tipo: tElegido, sorbosRestantes: 3, timerSorbo: 5.5 };
          } else {
            a.bebidaActual = null;
          }
          sincronizarMeshBebidaAgente(a);
        }
        rotarHuesoEspacioPersonaje('mixamorig_Spine',         10 + 6 * k, 0, 0);
        rotarHuesoEspacioPersonaje('mixamorig_Spine1',         8 * k, 0, 0);
        rotarHuesoEspacioPersonaje('mixamorig_RightArm',     -44 - 16 * k, -4 * k, 5);
        rotarHuesoEspacioPersonaje('mixamorig_RightForeArm', -32 + 10 * k, 0, -6);
        rotarHuesoEspacioPersonaje('mixamorig_LeftArm',      -28 * k, 10 * k, -6 * k);
      } else {
        const k = 1.0 - Math.min(1, (el - 2.15) / 1.05);
        fridgeOpenTimer = 0;
        rotarHuesoEspacioPersonaje('mixamorig_Spine',          6 * k, 0, 0);
        rotarHuesoEspacioPersonaje('mixamorig_LeftArm',      -32 * k, 10 * k, -6 * k);
        rotarHuesoEspacioPersonaje('mixamorig_LeftForeArm',  -24 * k, 0, 8 * k);
        rotarHuesoEspacioPersonaje('mixamorig_RightArm',     -24 * (1 - k * 0.5), -10, 6);
        rotarHuesoEspacioPersonaje('mixamorig_RightForeArm', -52 * (1 - k * 0.4), 14, -8);
      }

      anclarPiesAlSuelo();
      root.position.set(savedPosX, 0, savedPosZ);
      root.rotation.set(0, a.rotY, 0);
      root.updateMatrixWorld(true);

      if (a.accionNeveraTimer <= 0) {
        a.accionNeveraTimer = 0;
        iniciarCaminata3D(a, a.estadoAntesDeEvento || a.estadoVista || a.estado || 'trabajando', false, true);
      }
    }

    // -------------------------------------------------------------------------
    // C. ANIMACIÓN HUMANA DE BOTAR OBJETO EN LA PAPELERA CON PARÁBOLA FÍSICA (Block 9.2)
    // -------------------------------------------------------------------------
    if (a.accionBasuraTimer && a.accionBasuraTimer > 0) {
      if (rig.currentClip !== 'Idle') {
        rig.queuedClip = null;
        rig.playClip('Idle', 0.12, 1.0);
      }
      a.accionBasuraTimer = Math.max(0, a.accionBasuraTimer - dt);
      const totDur = a.accionBasuraDur || 2.3;
      const el = totDur - a.accionBasuraTimer;
      const savedPosX = root.position.x, savedPosZ = root.position.z;
      root.position.set(0, 0, 0);
      root.rotation.set(0, 0, 0);
      root.updateMatrixWorld(true);

      if (rig.handTrashProp) {
        rig.handTrashProp.visible = (!a.accionBasuraSoltado && !a.bebidaActual);
      }

      let env = 0;
      if (el < 0.85) env = Math.sin((el / 0.85) * (Math.PI / 2));
      else if (el < 1.45) env = 1.0;
      else env = Math.max(0, Math.cos(((el - 1.45) / 0.85) * (Math.PI / 2)));

      rotarHuesoEspacioPersonaje('mixamorig_Spine',         12 * env, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_Spine1',         8 * env, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_Neck',          10 * env, 0, 0);
      rotarHuesoEspacioPersonaje('mixamorig_RightArm',     -46 * env, -6 * env, 6 * env);
      rotarHuesoEspacioPersonaje('mixamorig_RightForeArm', -24 * env, 0, -8 * env);

      anclarPiesAlSuelo();
      root.position.set(savedPosX, 0, savedPosZ);
      root.rotation.set(0, a.rotY, 0);
      root.updateMatrixWorld(true);

      if (!a.accionBasuraSoltado && el >= 0.88) {
        a.accionBasuraSoltado = true;
        if (rig.handTrashProp) rig.handTrashProp.visible = false;
        const tipoEnvase = (a.bebidaActual && a.bebidaActual.tipo) || 'coca_cola';
        a.bebidaActual = null;
        sincronizarMeshBebidaAgente(a);
        sonar('basura');

        const bRH = rig.bones.find(b => b.name === 'mixamorig_RightHand');
        const handW = new THREE.Vector3(a.wx, 0.92, a.wz);
        if (bRH) {
          bRH.updateWorldMatrix(true, false);
          bRH.getWorldPosition(handW);
        }
        const trashId = a.targetInteractObjId || 'pote_basura';
        const trashEntry = sceneObjectsRegistry[trashId] || buscarMuebleInteractivoMasCercano(a, 'basura') || sceneObjectsRegistry['pote_basura'];
        const binPos = new THREE.Vector3(a.wx + Math.sin(a.rotY) * 0.45, 0.22, a.wz + Math.cos(a.rotY) * 0.45);
        if (trashEntry && trashEntry.obj) trashEntry.obj.getWorldPosition(binPos);

        const dropMesh = crearModeloBebidaIndividual3D(tipoEnvase);
        dropMesh.position.copy(handW);
        scene.add(dropMesh);
        const flightT = 0.52;
        confettiParticles3D.push({
          mesh: dropMesh,
          vx: (binPos.x - handW.x) / flightT,
          vy: 0.85,
          vz: (binPos.z - handW.z) / flightT,
          life: flightT
        });
      }

      if (a.accionBasuraTimer <= 0) {
        a.accionBasuraTimer = 0;
        if (rig.handTrashProp) rig.handTrashProp.visible = false;
        iniciarCaminata3D(a, a.estadoAntesDeEvento || a.estadoVista || a.estado || 'trabajando', false, true);
      }
    } else if (rig.handTrashProp) {
      rig.handTrashProp.visible = false;
    }

    // -------------------------------------------------------------------------
    // D. POSTURA NATURAL DE LECTURA DE CELULAR / ENTRETENIMIENTO CON INTERPOLACIÓN SUAVE (Task 1)
    // Codo cerca del torso a la altura del pecho, smartphone en la palma y cuello estabilizado
    // -------------------------------------------------------------------------
    const debeUsarCelular = !!(a.viendoCelular && !a.caminando && !a.chairAction && a.pose !== 'sentado' && a.acariciandoGatoTimer <= 0 && !a.accionNeveraTimer && !a.accionBasuraTimer);
    const targetPhoneBlend = debeUsarCelular ? 1.0 : 0.0;
    rig.phoneBlend = (rig.phoneBlend || 0) + (targetPhoneBlend - (rig.phoneBlend || 0)) * Math.min(1, dt * 6.0);
    if (rig.handPhoneMesh) {
      rig.handPhoneMesh.visible = (rig.phoneBlend > 0.12);
    }

    if (rig.phoneBlend > 0.01) {
      const pb = rig.phoneBlend;
      const savedPosX = root.position.x, savedPosZ = root.position.z;
      root.position.set(0, 0, 0);
      root.rotation.set(0, 0, 0);
      root.updateMatrixWorld(true);

      // Postura ergonómica: hombro relajado, brazo superior pegado al torso (-14°, -8°, -6°) y antebrazo flexionado a la altura del pecho
      const headNod = Math.sin(time * 0.0028) * 1.8;
      rotarHuesoEspacioPersonaje('mixamorig_Neck', (9 + headNod) * pb, -2.5 * pb, 0);
      rotarHuesoEspacioPersonaje('mixamorig_Head', (11 + headNod) * pb, -3.0 * pb, 0);

      const scrollWave = Math.sin(time * 0.007) * 3.2;
      const thumbTap   = Math.cos(time * 0.014) * 2.5;
      rotarHuesoEspacioPersonaje('mixamorig_RightShoulder',  2.0 * pb, -3.0 * pb, -4.0 * pb);
      rotarHuesoEspacioPersonaje('mixamorig_RightArm',     -14.0 * pb, -8.0 * pb, -6.0 * pb);
      rotarHuesoEspacioPersonaje('mixamorig_RightForeArm', (-56.0 + scrollWave * 0.35) * pb, 20.0 * pb, -12.0 * pb);
      rotarHuesoEspacioPersonaje('mixamorig_RightHand',    (-6.0 + scrollWave * 0.5) * pb, (10.0 + thumbTap) * pb, 6.0 * pb);

      if (a.pose !== 'sentado_sofa') anclarPiesAlSuelo();
      root.position.set(savedPosX, 0, savedPosZ);
      root.rotation.set(0, a.rotY, 0);
      root.updateMatrixWorld(true);
    }

    // -------------------------------------------------------------------------
    // E. ESTABILIZACIÓN UNIVERSAL DE CUELLO Y CABEZA (THREE.MathUtils.clamp + Quaternion.slerp)
    // Aplicada en TODOS los estados (caminata, idle, mesa, sentado, celular, eventos) para evitar giros bruscos
    // -------------------------------------------------------------------------
    const bNeck = rig.bones.find(b => b.name === 'mixamorig_Neck');
    const bHead = rig.bones.find(b => b.name === 'mixamorig_Head');
    const slerpAlpha = Math.min(1.0, dt * 11.5);
    if (bNeck && rig.restQuatNeck) {
      const qInv = rig.restQuatNeck.clone().invert();
      const qRel = qInv.multiply(bNeck.quaternion);
      eulTmp.setFromQuaternion(qRel, 'YXZ');
      eulTmp.x = THREE.MathUtils.clamp(eulTmp.x, -0.30, 0.34);
      eulTmp.y = THREE.MathUtils.clamp(eulTmp.y, -0.40, 0.40);
      eulTmp.z = THREE.MathUtils.clamp(eulTmp.z, -0.20, 0.20);
      qDelta.setFromEuler(eulTmp);
      const qTargetNeck = rig.restQuatNeck.clone().multiply(qDelta);
      if (!rig.prevNeckQuat) rig.prevNeckQuat = qTargetNeck.clone();
      rig.prevNeckQuat.slerp(qTargetNeck, slerpAlpha);
      bNeck.quaternion.copy(rig.prevNeckQuat);
    }
    if (bHead && rig.restQuatHead) {
      const qInvH = rig.restQuatHead.clone().invert();
      const qRelH = qInvH.multiply(bHead.quaternion);
      eulTmp.setFromQuaternion(qRelH, 'YXZ');
      eulTmp.x = THREE.MathUtils.clamp(eulTmp.x, -0.34, 0.36);
      eulTmp.y = THREE.MathUtils.clamp(eulTmp.y, -0.45, 0.45);
      eulTmp.z = THREE.MathUtils.clamp(eulTmp.z, -0.22, 0.22);
      qDelta.setFromEuler(eulTmp);
      const qTargetHead = rig.restQuatHead.clone().multiply(qDelta);
      if (!rig.prevHeadQuat) rig.prevHeadQuat = qTargetHead.clone();
      rig.prevHeadQuat.slerp(qTargetHead, slerpAlpha);
      bHead.quaternion.copy(rig.prevHeadQuat);
    }
  }

  function finalizarLlegadaAgente(a, rig) {
    a.caminando = false;
    a.rutaCola = [];
    a.stuckTimer = 0;

    if (a.misionBebida === 'ir_nevera_sacar' || a.misionBebida === 'ir_nevera_guardar') {
      const modoNev = (a.misionBebida === 'ir_nevera_sacar') ? 'sacar' : 'guardar';
      a.misionBebida = null;
      a.accionNeveraModo = modoNev;
      a.accionNeveraDur = 3.2;
      a.accionNeveraTimer = 3.2;
      a.accionNeveraItemTomado = false;
      fridgeOpenTimer = 2.5;
      sonar('nevera');
      a.bebidaCooldown = 480 + Math.random() * 240;
      if (rig) rig.playClip('Idle', 0.16, 1.0);
      return;
    }

    if (a.misionBebida === 'ir_basura_botar') {
      a.misionBebida = null;
      a.accionBasuraDur = 2.3;
      a.accionBasuraTimer = 2.3;
      a.accionBasuraSoltado = false;
      trashOpenTimer = 1.9;
      a.bebidaCooldown = 480 + Math.random() * 240;
      if (rig) rig.playClip('Idle', 0.16, 1.0);
      return;
    }

    // Secuencia de 10 segundos exactos para acariciar a Michi CALI
    if (a.misionBebida === 'ir_acariciar_gato') {
      a.misionBebida = null;
      a.pose = 'mesa';
      a.acariciandoGatoTimer = 10.0;
      a.acariciandoGatoDur = 10.0;
      catRig.pauseTimer = 10.5;
      catRig.beingPettedUntil = performance.now() + 10000;
      catRig.meowBubbleUntil = performance.now() + 10000;
      catRig.meowText = '🐱 ♥ ¡Prrr! (' + (a.apodo || a.nombre) + ' acariciando a Michi)';
      sonar('ronroneo');
      if (rig) rig.playClip('Idle', 0.16, 1.0);
      return;
    }

    if (a.poseDestino === 'sentado') {
      a.chairAction = { type: 'sit', timer: 0, dur: 1.42, clipPlayed: false };
      return;
    }
    if (a.poseDestino === 'sentado_sofa' && a.muebleAnclado && a.muebleAnclado.objId) {
      a.chairAction = {
        type: 'sofa_sit',
        timer: 0,
        dur: 1.38,
        sofaId: a.muebleAnclado.objId,
        lx: a.muebleAnclado.lx || 0,
        rotOff: a.muebleAnclado.rotOff || 0,
        clipPlayed: false
      };
      return;
    }

    a.pose = a.poseDestino || a.pose;
    a.rotY = a.rotDestino !== undefined ? a.rotDestino : a.rotY;
    aplicarPoseEstacionariaMixamo(rig, a.pose, true, a);
    if (a.celebrarAlLlegar) {
      a.celebrarAlLlegar = false;
      celebrarMision(a);
    }
  }

  function actualizarMovimientoAgentes3D(dt, time) {
    actualizarCicloBebidasYCelularYCaricias(dt, time);

    // Actualizar temporizador anti-atasco (ghostPassTimer) de cada agente
    AG.forEach(a => {
      if (a.ghostPassTimer && a.ghostPassTimer > 0) {
        a.ghostPassTimer = Math.max(0, a.ghostPassTimer - dt);
      }
    });

    // Separación espacial + Fuerza de Evasión Lateral Tangencial (Tangential Steering hacia la derecha a < 0.92m) para que dos agentes de frente se rodeen con fluidez
    for (let i = 0; i < AG.length; i++) {
      const a1 = AG[i];
      if (ESC.agentesOcultos[a1.id] || a1.pose === 'sentado' || a1.pose === 'sentado_sofa' || a1.chairAction) continue;
      for (let j = i + 1; j < AG.length; j++) {
        const a2 = AG[j];
        if (ESC.agentesOcultos[a2.id] || a2.pose === 'sentado' || a2.pose === 'sentado_sofa' || a2.chairAction) continue;
        // Si alguno tiene ventana temporal anti-atasco activa (ghostPassTimer > 0), desactivar colisión mutua para que destraben de inmediato
        if ((a1.ghostPassTimer && a1.ghostPassTimer > 0) || (a2.ghostPassTimer && a2.ghostPassTimer > 0)) continue;

        const dx = a1.wx - a2.wx, dz = a1.wz - a2.wz;
        const d = Math.hypot(dx, dz);
        if (d < 0.92 && d > 0.0001) {
          const nx = dx / d, nz = dz / d;
          // Tangente hacia la derecha de cada agente para rodearse mutuamente sin bloquearse de frente
          const tangX = -nz, tangZ = nx;
          const steerStrength = (0.92 - d) * 1.65 * dt;
          if (a1.caminando) {
            a1.wx += tangX * steerStrength;
            a1.wz += tangZ * steerStrength;
          }
          if (a2.caminando) {
            a2.wx -= tangX * steerStrength;
            a2.wz -= tangZ * steerStrength;
          }
          const minSep = 0.62;
          if (d < minSep) {
            const push = (minSep - d) * 0.5;
            if (!a1.muebleAnclado || a1.caminando) { a1.wx += nx * push; a1.wz += nz * push; }
            if (!a2.muebleAnclado || a2.caminando) { a2.wx -= nx * push; a2.wz -= nz * push; }
          }
        }
      }
    }

    AG.forEach(a => {
      const rig = charMeshes3D[a.id];
      if (a.caminando && a.rutaCola && a.rutaCola.length > 0) {
        if (a.walkDelay && a.walkDelay > 0) {
          a.walkDelay -= dt;
        } else {
          // Prohibir estrictamente cualquier traslación (X, Z) si el clip activo es de tipo sentado; forzar el reseteo a nivel del suelo y clip Walking/Strut Walking antes de mover
          if (rig && (CLIPS_SENTADO_O_FIJOS[rig.currentClip] || rig.queuedClip)) {
            forzarEstadoLocomocionLimpio(a, rig);
          }

          const wp = a.rutaCola[0];
          const prevX = a.wx, prevZ = a.wz;
          const dx = wp.x - a.wx, dz = wp.z - a.wz;
          const dist = Math.hypot(dx, dz);
          // Velocidad de traslación de "Toro" (trafico) reducida un 30% (0.98 m/s) y sincronizada con su zancada para eliminar cualquier deslizamiento (foot-sliding)
          const baseWalkSpd = (a.id === 'trafico')
            ? 0.98
            : ((rig && rig.walkClipName === 'Strut Walking') ? 1.18 : 1.45);
          const stepMove = baseWalkSpd * dt;
          const stopThreshold = (a.rutaCola.length === 1) ? Math.max(stepMove, 0.11) : Math.max(stepMove, 0.14);

          if (dist <= stopThreshold) {
            a.wx += (wp.x - a.wx) * 0.85;
            a.wz += (wp.z - a.wz) * 0.85;
            a.rutaCola.shift();
            a.stuckTimer = 0;
            a.deadlockTimer = 0;
            if (a.rutaCola.length === 0) {
              a.wx = wp.x; a.wz = wp.z;
              finalizarLlegadaAgente(a, rig);
            } else {
              const nextWp = a.rutaCola[0];
              a.rotY = Math.atan2(nextWp.x - a.wx, nextWp.z - a.wz);
            }
          } else {
            const fx = dx / dist, fz = dz / dist;
            // Steering suave: repulsión tangencial ante agentes y bordes de muebles cercanos (jamás teletransportar)
            let evadeX = 0, evadeZ = 0;
            let cercaDeAgente = false;
            for (let k = 0; k < AG.length; k++) {
              const otro = AG[k];
              if (otro.id === a.id || ESC.agentesOcultos[otro.id] || otro.pose === 'sentado') continue;
              const odx = otro.wx - a.wx, odz = otro.wz - a.wz;
              const od = Math.hypot(odx, odz);
              if (od < 1.05 && od > 0.001) {
                cercaDeAgente = true;
                const dotFront = (odx / od) * fx + (odz / od) * fz;
                if (dotFront > 0.10 && (!a.ghostPassTimer || a.ghostPassTimer <= 0)) {
                  const latFactor = (1.05 - od) * 1.10;
                  evadeX += (-fz) * latFactor;
                  evadeZ += ( fx) * latFactor;
                }
              }
            }

            // Lookahead de obstáculo de mueble a 0.48m para deslizarse suavemente alrededor de esquinas
            const ignorarMueble = (wp.esPasoFinalAsiento && a.muebleAnclado) ? a.muebleAnclado.objId : null;
            const lookAheadX = a.wx + fx * 0.48, lookAheadZ = a.wz + fz * 0.48;
            if (!wp.esPasoFinalAsiento && puntoEnMueble3D(lookAheadX, lookAheadZ, 0.34)) {
              const t1x = -fz, t1z = fx;
              const t2x =  fz, t2z = -fx;
              const libre1 = !puntoEnMueble3D(a.wx + t1x * 0.55, a.wz + t1z * 0.55, 0.28);
              const libre2 = !puntoEnMueble3D(a.wx + t2x * 0.55, a.wz + t2z * 0.55, 0.28);
              if (libre1) { evadeX += t1x * 0.95; evadeZ += t1z * 0.95; }
              else if (libre2) { evadeX += t2x * 0.95; evadeZ += t2z * 0.95; }
            }

            let moveX = fx + evadeX, moveZ = fz + evadeZ;
            const moveLen = Math.hypot(moveX, moveZ) || 1;
            moveX /= moveLen; moveZ /= moveLen;

            a.wx += moveX * stepMove;
            a.wz += moveZ * stepMove;
            const ignorarAgentesCol = (a.ghostPassTimer && a.ghostPassTimer > 0);
            const empujado = resolverColisionesEntidades3D(a, 0.42, a.id, !ignorarAgentesCol, ignorarMueble, wp.x, wp.z);
            const avance = Math.hypot(a.wx - prevX, a.wz - prevZ);
            a.rotY = Math.atan2(moveX, moveZ);

            if (cercaDeAgente && (empujado || avance < stepMove * 0.45)) {
              a.deadlockTimer = (a.deadlockTimer || 0) + dt;
              if (a.deadlockTimer > 0.30) {
                a.deadlockTimer = 0;
                a.ghostPassTimer = 1.25;
                const sideWpX = a.wx + (-fz) * 0.58 + fx * 0.42;
                const sideWpZ = a.wz + ( fx) * 0.58 + fz * 0.42;
                if (!puntoEnMueble3D(sideWpX, sideWpZ, 0.22)) {
                  a.rutaCola.unshift({ x: sideWpX, z: sideWpZ });
                }
              }
            } else {
              a.deadlockTimer = Math.max(0, (a.deadlockTimer || 0) - dt);
            }

            if (rig && rig.currentClip && (rig.currentClip === 'Walking' || rig.currentClip === 'Strut Walking') && rig.actions[rig.currentClip]) {
              const realVel = avance / Math.max(0.001, dt);
              const cadenceFactor = (a.id === 'trafico') ? 1.12 : 1.0;
              rig.actions[rig.currentClip].timeScale = Math.max(0.65, Math.min(1.35, (realVel / baseWalkSpd) * cadenceFactor));
            }

            // Anti-Stuck Suave sin Teletransportación: nunca saltar a destino si dist > 0.28m; deslizar tangencialmente y recalcular ruta
            if (empujado || avance < stepMove * 0.35) {
              a.stuckTimer = (a.stuckTimer || 0) + dt;
              if (a.rutaCola.length > 1 && (dist < 0.52 || a.stuckTimer > 0.34)) {
                a.rutaCola.shift();
                a.stuckTimer = 0;
              } else if (a.rutaCola.length === 1) {
                if (dist < 0.28 && a.stuckTimer > 0.20) {
                  finalizarLlegadaAgente(a, rig);
                } else if (a.stuckTimer > 0.42) {
                  a.stuckTimer = 0;
                  a.ghostPassTimer = 1.4;
                  const slideSign = ((a.id.charCodeAt(0) % 2) === 0) ? 1 : -1;
                  const bypassX = a.wx + (-fz * slideSign) * 0.65 + fx * 0.35;
                  const bypassZ = a.wz + ( fx * slideSign) * 0.65 + fz * 0.35;
                  if (!puntoEnMueble3D(bypassX, bypassZ, 0.20)) {
                    a.rutaCola.unshift({ x: bypassX, z: bypassZ });
                  } else {
                    a.wx += (-fz * slideSign) * stepMove * 1.15;
                    a.wz += ( fx * slideSign) * stepMove * 1.15;
                  }
                }
              }
            } else {
              a.stuckTimer = Math.max(0, (a.stuckTimer || 0) - dt * 0.5);
            }
          }
          const nm = threeDToNorm(a.wx, a.wz);
          a.rx = nm.nx; a.ry = nm.ny;
        }
      }
      actualizarPersonajeMixamo3D(rig, a, time, dt);
    });

    for (let i = smokeParticles3D.length - 1; i >= 0; i--) {
      const sp = smokeParticles3D[i];
      sp.mesh.position.x += sp.vx * dt;
      sp.mesh.position.y += sp.vy * dt;
      sp.mesh.position.z += sp.vz * dt;
      sp.mesh.scale.addScalar(dt * 1.4);
      sp.life -= dt;
      sp.mesh.material.opacity = Math.max(0, sp.life * 0.32);
      if (sp.life <= 0) {
        scene.remove(sp.mesh);
        smokeParticles3D.splice(i, 1);
      }
    }

    actualizarConversacionMesa(time);
    actualizarGato3D(dt, time);
    actualizarCicloSolarTiempoReal(false);

    if (modoMundo === 'exterior') {
      cloudClusters.forEach(c => {
        if (!c.mesh.visible) return;
        c.mesh.position.x += c.speed * dt;
        if (c.mesh.position.x > 260) c.mesh.position.x = -260;
      });
    }

    bossRig.root.visible = (modoMundo === 'interior') && (idEdificioActivo === 'ed_sede') && !!ESC.efectos.mostrarJefe;
    if (bossRig.root.visible && bossRig.mixer) {
      bossRig.mixer.update(dt);
    }
  }

  // Comportamiento Autónomo Pausado y Respeto Absoluto al Estado Operativo (3 a 5 minutos reales = 180 a 300 segundos):
  // - 'trabajando': permanece sentado trabajando en su computadora asignada de forma continua.
  // - 'esperando' / 'bloqueado': permanece en su puesto de la mesa central o zona asignada sin deambular.
  // - 'reposo': permanece en su actividad de descanso (sofá, billar, TV, gato, celular) entre 3 y 5 minutos reales (180–300s) antes de cambiar a otro punto de descanso.
  // Cuando un agente termina su tarea (progreso 100) y lleva 5 minutos esperando, se va a reposar
  const ESPERA_A_REPOSO_MS = 5 * 60 * 1000;
  setInterval(() => {
    const t = performance.now();
    AG.forEach(a => {
      if (a.estado === 'esperando' && (Number(a.progreso) || 0) >= 100) {
        if (a._esperandoDesde === undefined) a._esperandoDesde = t;
      } else {
        a._esperandoDesde = undefined;
      }
    });
  }, 2000);
  function debeIrAReposoPorEspera(a) {
    if (a._esperandoDesde === undefined) return false;
    const tAct = fechaAgenteMs(a.actualizado);   // se mide desde su `actualizado`; si no hay, desde que la vista lo vio esperando
    if (!isNaN(tAct)) return Date.now() - tAct >= ESPERA_A_REPOSO_MS;
    return performance.now() - a._esperandoDesde >= ESPERA_A_REPOSO_MS;
  }
  setInterval(() => {
    if (reduceMotion || !ESC.efectos.vidaAutonoma || modoMundo !== 'interior' || idEdificioActivo !== 'ed_sede') return;
    const dtCheck = 5.0;
    AG.forEach(a => {
      if (ESC.agentesOcultos[a.id] || a.caminando || a.chairAction || a.misionBebida || a.acariciandoGatoTimer > 0 || a.accionNeveraTimer > 0 || a.accionBasuraTimer > 0) return;
      const rig = charMeshes3D[a.id];
      if (rig && performance.now() <= rig.manualClipUntil) return;

      let estadoReal = a.estado === 'planeado' ? 'trabajando' : (a.estado || 'trabajando');
      if (estadoReal === 'esperando' && debeIrAReposoPorEspera(a)) estadoReal = 'reposo';
      if (estadoReal === 'trabajando' && senalPerdida(a)) estadoReal = 'bloqueado';   // sin señal: se ve como bloqueado (solo vista) hasta que reporte de nuevo

      // 1. Si su estado real es 'trabajando', 'esperando' o 'bloqueado', asegurar que esté en su puesto operativo correspondiente
      if (estadoReal === 'trabajando' || estadoReal === 'esperando' || estadoReal === 'bloqueado') {
        if (a.estadoVista !== estadoReal) {
          iniciarCaminata3D(a, estadoReal, false, true);
        }
        return;
      }

      // 2. Si su estado real es 'reposo', descontar su temporizador de descanso (180 a 300 segundos = 3 a 5 minutos)
      if (estadoReal === 'reposo') {
        // Pasó a reposo por llevar 10 min esperando tras terminar: se mueve a la zona de descanso (solo vista; el estado real lo escriben los agentes)
        if (a.estadoVista !== 'reposo') { iniciarCaminata3D(a, 'reposo', false, true); return; }
        a.reposoActividadTimer = (a.reposoActividadTimer !== undefined ? a.reposoActividadTimer : 210) - dtCheck;
        if (a.reposoActividadTimer <= 0) {
          a.reposoActividadTimer = 180 + Math.random() * 120; // 3 a 5 minutos reales
          if (ESC.efectos.mostrarGato && catRig && catRig.root.visible && a.id !== 'vigia' && Math.random() < 0.35) {
            a.misionBebida = 'ir_acariciar_gato';
            a.pose = 'mesa';
            catRig.pauseTimer = 13.5;
            const ang = Math.atan2(a.wx - catRig.wx, a.wz - catRig.wz);
            const tx = catRig.wx + Math.sin(ang) * 0.50;
            const tz = catRig.wz + Math.cos(ang) * 0.50;
            a.muebleAnclado = null;
            a.poseDestino = 'mesa';
            a.rotDestino = Math.atan2(catRig.wx - tx, catRig.wz - tz);
            a.rutaCola = calcularRuta3D(a.wx, a.wz, tx, tz, a);
            a.caminando = true;
            forzarEstadoLocomocionLimpio(a, rig);
          } else {
            iniciarCaminata3D(a, 'reposo', false, true);
          }
        }
      }
    });
  }, 5000);
