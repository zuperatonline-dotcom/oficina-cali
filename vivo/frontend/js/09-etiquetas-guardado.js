// Etiquetas 2D, minimapa, deshacer, exportar y guardado en BD.
  /* ---------- Etiquetas 2D Proyectadas desde el Espacio 3D ---------- */
  const tempVec3 = new THREE.Vector3();
  function proyectar3DaPantalla(x, y, z) {
    tempVec3.set(x, y, z);
    tempVec3.project(camera);
    if (tempVec3.z > 1) return null;
    return {
      x: (tempVec3.x * 0.5 + 0.5) * W,
      y: (-tempVec3.y * 0.5 + 0.5) * H,
      z: tempVec3.z
    };
  }

  function obtenerTextoEtiquetaAgente(a, est) {
    const modo = (ESC && ESC.modoEtiquetaAgentes) || 'completo';
    const apodo = (a.apodo && a.apodo.trim()) ? a.apodo.trim() : (APODOS_DEFAULT_CALI[a.id] || a.nombre);
    const estadoTxt = (a.aprende && est === 'trabajando') ? 'APRENDIENDO' : (ESTTXT[est] || est);
    if (modo === 'solo_apodo') return apodo.toUpperCase();
    if (modo === 'apodo_estado') return apodo.toUpperCase() + ' · ' + estadoTxt;
    if (modo === 'nombre_apodo') return a.nombre + ' ("' + apodo + '")';
    if (modo === 'solo_funcion') return (a.rol || a.nombre).slice(0, 32);
    return a.nombre + ' · ' + estadoTxt;
  }

  function dibujarHUDFlotante3D(time) {
    ctx.clearRect(0, 0, W, H);
    if (document.body.classList.contains('vista-limpia-total')) return;

    if (modoMundo === 'exterior') {
      // Solo mostrar etiqueta sobre un edificio exterior si el usuario le ha puesto nombre explícitamente
      (ESC.edificiosExterior || []).forEach(ed => {
        if (!ed.nombre || !ed.nombre.trim()) return;
        const hTop = (ed.id === 'ed_sede' ? 7.2 : (Math.max(1, Number(ed.pisos) || 2) * 3.5 + 1.8));
        const pr = proyectar3DaPantalla(ed.x || 0, hTop, ed.z || 0);
        if (!pr) return;
        const txt = ed.nombre.trim();
        ctx.font = '700 11px Inter, sans-serif';
        const tw = Math.min(260, ctx.measureText(txt).width + 18);
        ctx.fillStyle = '#090d16ee';
        ctx.strokeStyle = ed.color || '#35d6ff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(pr.x - tw / 2, pr.y - 22, tw, 22, 6);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f3f4f6';
        ctx.textAlign = 'center';
        ctx.fillText(txt, pr.x, pr.y - 7);
      });
      if (MUNDO_LISTO) mundoDibujarHUDExterior(ctx);
      dibujarRuedaQ();
      return;
    }

    // Botón redondo minimalista con solo el dibujo/señal de salir sobre la Puerta de Salida (sin letras ni texto)
    const escSala = Number(ESC.tamanoSala) || 1.35;
    if (southWallGroup.visible && !document.body.classList.contains('menus-ocultos')) {
      const pDoor = proyectar3DaPantalla(0, 2.55, 7.35 * escSala);
      if (pDoor) {
        ctx.fillStyle = '#071412f0';
        ctx.strokeStyle = '#3ddc97';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(pDoor.x, pDoor.y, 15, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.font = '15px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#3ddc97';
        ctx.fillText('🚪', pDoor.x, pDoor.y + 1);
        ctx.textBaseline = 'alphabetic';
      }
    }

    if (idEdificioActivo !== 'ed_sede') {
      dibujarRuedaQ();
      return;
    }

    if (catRig && catRig.root.visible && performance.now() < catRig.meowBubbleUntil) {
      const pCat = proyectar3DaPantalla(catRig.wx, 0.72, catRig.wz);
      if (pCat) {
        const cTxt = catRig.meowText || '🐱 ¡Miau!';
        ctx.font = '700 10.5px Inter, sans-serif';
        const cw = ctx.measureText(cTxt).width + 16;
        ctx.fillStyle = '#1c1209f2';
        ctx.strokeStyle = '#f0b942';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(pCat.x - cw / 2, pCat.y - 18, cw, 20, 6);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.textAlign = 'center';
        ctx.fillText(cTxt, pCat.x, pCat.y - 4);
      }
    }

    const proyecciones = AG.filter(a => !ESC.agentesOcultos[a.id]).map(a => {
      const p = proyectar3DaPantalla(a.wx, a.pose === 'sentado' || a.pose === 'sentado_sofa' ? 1.50 : 1.98, a.wz);
      return { a, p };
    }).filter(item => item.p !== null).sort((x, y) => y.p.z - x.p.z);

    proyecciones.forEach(({ a, p }) => {
      // Tamaño del texto sobre el agente (config. de sala): pequeño = tamaño original, medio = predeterminado, grande
      const kTxt = ({ pequeno: 1, medio: 1.4, grande: 1.8 })[ESC.tamanoTextoAgentes || 'medio'] || 1.4;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(kTxt, kTxt);
      const px = 0, headY = 0;
      const sinSenal = senalPerdida(a);
      const est = sinSenal ? 'bloqueado' : ((a.estado === 'esperando' && debeIrAReposoPorEspera(a)) ? 'reposo' : (a.estado || 'trabajando'));   // sin señal = bloqueado; esperando 5 min tras terminar = descansando
      const ec = ESTCOL(est);
      const isSel = (sel === a.id || hover === a.id || ESC.camara.seguirId === a.id);

      // Sin punto circular debajo de la etiqueta ni en las computadoras; el nombre lleva directamente el color único del agente
      ctx.font = (isSel ? '700 11.5px' : '600 10.5px') + ' Inter, Segoe UI, sans-serif';
      const textoTag = obtenerTextoEtiquetaAgente(a, est);
      const tw = Math.max(68, Math.min(245, ctx.measureText(textoTag).width + 16));
      const tagY = headY - 22;
      ctx.fillStyle = isSel ? '#0f141ff5' : '#080a0fd8';
      ctx.strokeStyle = a.color || COL().acento;
      ctx.lineWidth = isSel ? 2.0 : 1.3;
      ctx.beginPath();
      ctx.roundRect(px - tw / 2, tagY, tw, 18, 5);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = a.color || '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(textoTag, px, tagY + 12.5);

      // El cuadro de tarea y porcentaje aparece cuando cambia el estado, la tarea o el progreso, y se oculta a los ~10 s (visible mientras el agente esté seleccionado o con el cursor encima)
      const ahoraMs = performance.now();
      const firmaGlobo = est + '|' + (a.tarea || '') + '|' + (Number(a.progreso) || 0) + '|' + (senalPerdida(a) ? 'ss' : '');
      if (a._firmaGlobo !== firmaGlobo) { a._firmaGlobo = firmaGlobo; a._globoHasta = ahoraMs + 10000; }
      const mostrarGlobo = isSel || est === 'trabajando' || est === 'bloqueado' || ahoraMs < (a._globoHasta || 0);   // mientras trabaja (o está bloqueado) la barra de % siempre se ve
      if (mostrarGlobo && (est !== 'planeado' || isSel)) {
        const textoGlobo = sinSenal ? ('Sin señal desde hace ' + minutosSinSenal(a) + ' min') : String(a.tarea || 'Sin tarea');
        const tareaCorta = textoGlobo.slice(0, 40) + (textoGlobo.length > 40 ? '…' : '');
        const prog = Math.max(0, Math.min(100, Number(a.progreso) || 0));
        // Amarillo mientras trabaja, rojo si está bloqueado, verde si la tarea ya está completa
        const aprendeAhora = !!a.aprende && est === 'trabajando';
        const colProg = est === 'bloqueado' ? '#ef4444' : (prog >= 100 ? '#22c55e' : (aprendeAhora ? '#a78bfa' : (est === 'trabajando' ? '#facc15' : ec)));
        ctx.font = '500 10px Inter, sans-serif';
        const gw = Math.max(135, Math.min(205, ctx.measureText(tareaCorta).width + 18));
        const gy = tagY - 38;
        ctx.fillStyle = '#0b0e15eb';
        ctx.strokeStyle = colProg + '99';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(px - gw / 2, gy, gw, 34, 6);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#c8ceda';
        ctx.textAlign = 'center';
        ctx.fillText(tareaCorta, px, gy + 12);

        const bx = px - gw / 2 + 8, by = gy + 20, bw = gw - 52;
        ctx.fillStyle = '#1f2533';
        ctx.fillRect(bx, by, bw, 6);
        ctx.fillStyle = colProg;
        ctx.fillRect(bx, by, (bw * prog) / 100, 6);
        ctx.font = '800 13px Inter, sans-serif';
        ctx.fillStyle = colProg;
        ctx.textAlign = 'right';
        ctx.fillText(prog + '%', px + gw / 2 - 7, gy + 28.5);
        if (aprendeAhora) {
          ctx.font = '18px Inter, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('📖', px, gy - 4 + Math.sin(ahoraMs / 350) * 3);
        }
      }

      if (charlaMesaActiva.speakerId === a.id && charlaMesaActiva.texto && a.pose === 'mesa' && !a.caminando) {
        const msg = '💬 "' + charlaMesaActiva.texto + '"';
        ctx.font = '600 9.5px Inter, sans-serif';
        const mw = Math.min(250, ctx.measureText(msg).width + 16);
        const my = tagY - 66;
        ctx.fillStyle = '#0c1928f5';
        ctx.strokeStyle = '#35d6ff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(px - mw / 2, my, mw, 21, 6);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.textAlign = 'center';
        ctx.fillText(msg.length > 44 ? msg.slice(0, 43) + '…"' : msg, px, my + 14);
      }
      ctx.restore();
    });

    dibujarRuedaQ();
  }

  function dibujarRuedaQ() {
    if (!ruedaAbierta) return;
    const cx = W / 2, cy = H / 2, R = 175, rIn = 62;
    ctx.save();
    ctx.fillStyle = '#06080dcc';
    ctx.fillRect(0, 0, W, H);

    const n = Math.max(1, AG.length);
    AG.forEach((a, i) => {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2 - (Math.PI / n);
      const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2 - (Math.PI / n);
      const isHov = (ruedaHover === a.id);

      ctx.beginPath();
      ctx.arc(cx, cy, isHov ? R + 10 : R, a0 + 0.03, a1 - 0.03);
      ctx.arc(cx, cy, rIn, a1 - 0.03, a0 + 0.03, true);
      ctx.closePath();
      ctx.fillStyle = isHov ? '#1b2436f2' : '#0f141ee8';
      ctx.fill();
      ctx.strokeStyle = isHov ? (a.color || COL().acento) : '#2e3646';
      ctx.lineWidth = isHov ? 3 : 1.5;
      ctx.stroke();

      const mid = (a0 + a1) / 2;
      const tx = cx + Math.cos(mid) * ((R + rIn) / 2);
      const ty = cy + Math.sin(mid) * ((R + rIn) / 2);

      ctx.fillStyle = ESTCOL(a.estado);
      ctx.beginPath(); ctx.arc(tx, ty - 18, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f3f4f6';
      ctx.font = '700 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(a.nombre, tx, ty);
      ctx.fillStyle = '#9aa3b5';
      ctx.font = '600 10px Inter, sans-serif';
      ctx.fillText((ESTTXT[(a.estado === 'esperando' && debeIrAReposoPorEspera(a)) ? 'reposo' : a.estado] || a.estado) + ' · ' + (a.progreso || 0) + '%', tx, ty + 14);
    });

    const centroHov = (ruedaHover === '__general__');
    ctx.beginPath();
    ctx.arc(cx, cy, rIn - 5, 0, Math.PI * 2);
    ctx.fillStyle = centroHov ? '#232c3ef5' : '#0b0e15f2';
    ctx.fill();
    ctx.strokeStyle = centroHov ? COL().acento : '#3a4254';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ece9e2';
    ctx.font = '800 12px "Barlow Condensed", Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VISTA GENERAL', cx, cy - 3);
    ctx.fillStyle = COL().acento;
    ctx.font = '600 9.5px Inter, sans-serif';
    ctx.fillText('SOLTAR Q / CLIC', cx, cy + 12);
    ctx.restore();
  }

  function dibujarMinimapa(time) {
    const S = 240;
    mc.clearRect(0, 0, S, S);
    if (MUNDO_LISTO && modoMundo === 'exterior' && mundoMiniExterior(mc, S, time)) return;
    mc.fillStyle = '#090d14';
    mc.fillRect(0, 0, S, S);

    mc.strokeStyle = '#ffffff18';
    mc.lineWidth = 1;
    mc.strokeRect(18, 22, S - 36, S - 44);
    mc.fillStyle = '#143348aa';
    mc.strokeStyle = '#35d6ff88';
    mc.lineWidth = 1.5;
    mc.fillRect(82, 118, 76, 54);
    mc.strokeRect(82, 118, 76, 54);
    mc.fillStyle = '#ffffff18';
    mc.fillRect(22, 100, 26, 88);
    mc.fillRect(S - 48, 100, 26, 88);
    mc.fillStyle = '#d9775788';
    mc.fillRect(88, 22, 64, 6);

    mc.font = '700 8.5px Inter, sans-serif';
    mc.textAlign = 'center';
    Object.values(CFG.zonas).forEach(z => {
      mc.fillStyle = '#ffffff55';
      mc.fillText(z.nombre, z.x * S, z.y * S - 6);
    });

    mc.save();
    const camNorm = threeDToNorm(camera.position.x, camera.position.z);
    mc.translate(camNorm.nx * S, camNorm.ny * S);
    mc.rotate(-camYaw);
    mc.fillStyle = '#ffffff1a';
    mc.beginPath();
    mc.moveTo(0, 0);
    mc.lineTo(-28, -52);
    mc.lineTo(28, -52);
    mc.closePath();
    mc.fill();
    mc.restore();

    AG.forEach(a => {
      const px = a.rx * S, py = a.ry * S;
      const col = ESTCOL(a.estado);
      const r = a.estado === 'trabajando' && !reduceMotion ? 5.5 + Math.sin(time / 180) * 1.4 : 5;
      mc.fillStyle = col;
      mc.beginPath(); mc.arc(px, py, r, 0, Math.PI * 2); mc.fill();
      mc.strokeStyle = '#000'; mc.lineWidth = 1.2; mc.stroke();
      if (sel === a.id || ESC.camara.seguirId === a.id) {
        mc.strokeStyle = '#fff';
        mc.lineWidth = 2;
        mc.beginPath(); mc.arc(px, py, 9, 0, Math.PI * 2); mc.stroke();
      }
    });

    mc.fillStyle = '#0b0e14';
    mc.beginPath(); mc.arc(S / 2, 12, 9, 0, Math.PI * 2); mc.fill();
    mc.fillStyle = '#ece9e2';
    mc.font = '800 10px Inter, sans-serif';
    mc.fillText('N', S / 2, 15.5);
  }

  /* ---------- Persistencia en Base de Datos (window.claude.use("db")) y localStorage ---------- */
  // true mientras la escena guardada no ha llegado de la BD (carga lenta): evita sobrescribirla con una lista vacía de objetos
  let esperandoExtrasBD = false;
  const CAMPOS_CFG_AGENTE = ['nombre', 'apodo', 'arquetipo3D', 'estiloRobot', 'outfitId', 'colorTop', 'colorBottom', 'colorShoes', 'colorPiel', 'fumando', 'ubicacionCelular', 'revisarCelularDescanso', 'rol', 'zona', 'tipo', 'x', 'y', 'color', 'skill', 'orden'];
  function soloCfgAgente(a) {
    const o = {};
    CAMPOS_CFG_AGENTE.forEach(k => { if (a[k] !== undefined) o[k] = a[k]; });
    return o;
  }

  function recolectarPosicionesEscena3D() {
    const posMap = {};
    Object.entries(sceneObjectsRegistry).forEach(([idO, entry]) => {
      if (!entry || !entry.obj) return;
      posMap[idO] = {
        x: Math.round(entry.obj.position.x * 1000) / 1000,
        z: Math.round(entry.obj.position.z * 1000) / 1000,
        rotY: Math.round((entry.obj.rotation.y || 0) * 1000) / 1000
      };
    });
    ESC.posicionesObjetos3D = posMap;

    // Muebles/objetos añadidos por el usuario (y los de plantillas de edificio): se guardan para volver a crearse al entrar
    if (!esperandoExtrasBD) ESC.objetosExtra = customAddedPropsGroup.children
      .filter(ch => ch && ch.userData && ch.userData.sceneObjId)
      .map(ch => ({
        id: ch.userData.sceneObjId,
        tipo: ch.userData.propTipo || ch.userData.sceneObjId.replace(/^extra_/, '').replace(/_[a-z0-9]+_[0-9]+$/i, ''),
        x: Math.round(ch.position.x * 1000) / 1000,
        z: Math.round(ch.position.z * 1000) / 1000,
        rotY: Math.round((ch.rotation.y || 0) * 1000) / 1000,
        buildingId: ch.userData.buildingId || 'ed_sede'
      }));
  }

  // Recrea los objetos añadidos a partir de una lista [{id,tipo,x,z,rotY,buildingId}] (carga desde BD y deshacer)
  function reconstruirObjetosExtra(lista) {
    while (customAddedPropsGroup.children.length > 0) {
      const ch = customAddedPropsGroup.children[0];
      if (ch.userData && ch.userData.sceneObjId) delete sceneObjectsRegistry[ch.userData.sceneObjId];
      customAddedPropsGroup.remove(ch);
    }
    (lista || []).forEach(cp => {
      const g = crearMallaObjetoExtra3D(cp.tipo, cp.x, cp.z, true, cp.buildingId);
      if (!g) return;
      if (g.userData.sceneObjId && g.userData.sceneObjId !== cp.id) {
        const entryTmp = sceneObjectsRegistry[g.userData.sceneObjId];
        delete sceneObjectsRegistry[g.userData.sceneObjId];
        g.userData.sceneObjId = cp.id;
        g.traverse(m => { if (m.isMesh) m.userData.sceneObjId = cp.id; });
        if (entryTmp) {
          entryTmp.id = cp.id;
          sceneObjectsRegistry[cp.id] = entryTmp;
        }
      }
      g.position.set(cp.x, 0, cp.z);
      g.rotation.y = cp.rotY || 0;
    });
  }

  function aplicarPosicionesYEscalasGuardadas3D() {
    // Migración: el escritorio de Soporte vive a la derecha, junto a Tráfico (Joel, 2026-11-18); ids viejos armador/cazador fuera
    if (ESC.posicionesObjetos3D && ESC.migSoporteDer !== 1) {
      ESC.posicionesObjetos3D.estacion_soporte = { x: 7.65, z: -1.30, rotY: -1.571 };
      ['estaciones', 'descanso', 'esperaMesa'].forEach(t => { if (ESC[t]) { delete ESC[t].armador; delete ESC[t].cazador; } });
      ESC.migSoporteDer = 1;
    }
    if (ESC.posicionesObjetos3D) {
      Object.entries(ESC.posicionesObjetos3D).forEach(([idO, p]) => {
        const entry = sceneObjectsRegistry[idO];
        if (entry && entry.obj && p) {
          if (typeof p.x === 'number') entry.obj.position.x = p.x;
          if (typeof p.z === 'number') entry.obj.position.z = p.z;
          if (typeof p.rotY === 'number') entry.obj.rotation.y = p.rotY;
        }
      });
    }
    if (ESC.escalaAlfombras) {
      Object.entries(ESC.escalaAlfombras).forEach(([idA, sc]) => {
        const entry = sceneObjectsRegistry[idA];
        if (entry && entry.obj && sc) {
          const sx = Number(sc.sx) || 1.0;
          const sz = Number(sc.sz) || 1.0;
          entry.obj.scale.set(sx, 1, sz);
          entry.sizeW = (entry.obj.userData.baseW || 2.55) * sx;
          entry.sizeD = (entry.obj.userData.baseD || 6.30) * sz;
        }
      });
    }
  }

  /* ---------- Sistema de Historial Deshacer (Undo Stack >= 30 estados, Ctrl+Z / Cmd+Z y UI Móvil) ---------- */
  const MAX_UNDO_STATES = 35;
  const undoStack = [];
  const redoStack = [];

  function capturarSnapshotEstadoActual(labelAccion) {
    recolectarPosicionesEscena3D();
    const customPropsSnap = [];
    customAddedPropsGroup.children.forEach(ch => {
      if (!ch || !ch.userData || !ch.userData.sceneObjId) return;
      const oid = ch.userData.sceneObjId;
      const mTipo = oid.replace(/^extra_/, '').replace(/_[a-z0-9]+_[0-9]+$/i, '');
      customPropsSnap.push({
        id: oid,
        tipo: ch.userData.propTipo || mTipo,
        label: ch.userData.sceneObjLabel || 'Objeto 3D',
        x: ch.position.x,
        z: ch.position.z,
        rotY: ch.rotation.y || 0,
        sizeW: ch.userData.sizeW || 0.80,
        sizeD: ch.userData.sizeD || 0.80,
        buildingId: ch.userData.buildingId || idEdificioActivo,
        esLuzPared: !!ch.userData.esLuzPared
      });
    });
    return {
      label: labelAccion || 'Objeto restaurado',
      timestamp: Date.now(),
      CFG: JSON.parse(JSON.stringify(CFG)),
      ESC: JSON.parse(JSON.stringify(ESC)),
      customProps: customPropsSnap,
      agentesEstado: AG.map(a => ({
        id: a.id, nombre: a.nombre, apodo: a.apodo, rol: a.rol, color: a.color,
        outfitId: a.outfitId, colorTop: a.colorTop, colorBottom: a.colorBottom,
        colorShoes: a.colorShoes, colorPiel: a.colorPiel, fumando: a.fumando,
        arquetipo3D: a.arquetipo3D, estiloRobot: a.estiloRobot
      }))
    };
  }

  function actualizarBotonesUndoUI() {
    const cant = undoStack.length;
    const ultimo = cant > 0 ? undoStack[cant - 1].label : '';
    if ($('bRedo')) {
      const cr = redoStack.length;
      $('bRedo').disabled = (cr === 0);
      $('bRedo').textContent = cr > 0 ? `↷ Rehacer (${cr})` : '↷ Rehacer';
      $('bRedo').title = cr > 0 ? 'Rehacer lo que se deshizo (Ctrl+Shift+Z)' : 'Nada que rehacer (Ctrl+Shift+Z)';
    }
    ['bUndo', 'bUndoPanel', 'btnUndoObj3D'].forEach(idBtn => {
      const btn = $(idBtn);
      if (!btn) return;
      btn.disabled = (cant === 0);
      if (idBtn === 'bUndo') {
        btn.textContent = cant > 0 ? `↶ Deshacer (${cant})` : '↶ Deshacer';
        btn.title = cant > 0 ? `Deshacer: ${ultimo} (Ctrl+Z)` : 'Sin acciones para deshacer (Ctrl+Z)';
      } else if (idBtn === 'bUndoPanel') {
        btn.textContent = cant > 0 ? `↶ Deshacer (${cant})` : '↶ Deshacer';
      }
    });
  }

  function guardarSnapshotUndo(labelAccion, snapshotPreCapturado) {
    try {
      const snap = snapshotPreCapturado || capturarSnapshotEstadoActual(labelAccion);
      if (labelAccion) snap.label = labelAccion;
      undoStack.push(snap);
      redoStack.length = 0; // una acción nueva borra lo que se podía rehacer
      if (undoStack.length > MAX_UNDO_STATES) {
        undoStack.shift();
      }
      actualizarBotonesUndoUI();
    } catch (e) {}
  }

  // Deshacer (Ctrl+Z) y rehacer (Ctrl+Shift+Z / Ctrl+Y) comparten la misma restauración de snapshots
  function deshacerUltimaAccion() { return aplicarSnapshotUndoRedo('undo'); }
  function rehacerUltimaAccion() { return aplicarSnapshotUndoRedo('redo'); }
  function aplicarSnapshotUndoRedo(modo) {
    const origen = modo === 'redo' ? redoStack : undoStack;
    const destino = modo === 'redo' ? undoStack : redoStack;
    if (origen.length === 0) {
      aviso(modo === 'redo' ? 'ℹ️ No hay acciones para rehacer' : 'ℹ️ No hay acciones previas para deshacer');
      return false;
    }
    if (estadoColocacion3D.activo) {
      estadoColocacion3D.activo = false;
      estadoColocacion3D.siguiendoMouse = false;
      estadoColocacion3D.obj = null;
      placementGridGroup.visible = false;
      if ($('widgetColocacion3D')) $('widgetColocacion3D').style.display = 'none';
    }
    const snap = origen.pop();
    // El estado actual pasa a la pila contraria para poder volver atrás o adelante
    try { destino.push(capturarSnapshotEstadoActual(snap.label)); } catch (e) {}
    CFG = JSON.parse(JSON.stringify(snap.CFG));
    ESC = JSON.parse(JSON.stringify(snap.ESC));

    // Reconstruir objetos extras personalizados
    reconstruirObjetosExtra(snap.customProps || []);

    // Restaurar propiedades de agentes
    if (Array.isArray(snap.agentesEstado)) {
      snap.agentesEstado.forEach(sa => {
        const ag = AG.find(x => x.id === sa.id);
        if (ag) {
          Object.assign(ag, sa);
          actualizarColorAgente3D(ag.id, ag.color);
          aplicarOutfitYAccesoriosAgente3D(ag.id);
        }
      });
    }

    aplicarTamanoSala3D(ESC.tamanoSala || 1.35);
    aplicarPosicionesYEscalasGuardadas3D();
    actualizarVisibilidadObjetosSala();
    actualizarVisibilidadColumnasOficina();
    construirPuertaSalida3D(ESC.estiloPuerta, ESC.colorPuerta);
    aplicarColoresEscenaEnVivo();
    if (ESC.coloresObjetos) {
      Object.entries(ESC.coloresObjetos).forEach(([oid, hex]) => {
        aplicarColorAObjeto3D(oid, hex, true);
      });
    }
    reconstruirEdificiosExterior();
    reconstruirLuces3D();
    actualizarBotonEquipoVis();
    actualizarHUD();
    if (editMode && $('panel') && $('panel').style.display !== 'none') {
      abrirPanelEdicion();
    }
    guardarEscenaDB();
    guardarDisenoDB();
    actualizarBotonesUndoUI();
    aviso((modo === 'redo' ? '↷ Acción rehecha: ' : '↺ Acción revertida: ') + (snap.label || 'Objeto restaurado'));
    return true;
  }

  function abrirModalExportarImportar() {
    const paquete = sincronizarConfigRepositorio();
    if ($('expTxt')) $('expTxt').value = JSON.stringify(paquete, null, 2);
    if ($('modalExp')) $('modalExp').style.display = 'flex';
    if ($('expTxt')) { $('expTxt').focus(); $('expTxt').select(); }
  }

  let syncRepoTimer = null;
  function sincronizarConfigRepositorio() {
    if (AG && AG.length) {
      CFG.agentes = AG.map(a => Object.assign({ id: a.id }, soloCfgAgente(a)));
    }
    recolectarPosicionesEscena3D();
    const paquete = {
      version: '1.2.0',
      actualizado: new Date().toISOString(),
      CONFIG: CFG,
      ESCENA: ESC
    };
    try {
      localStorage.setItem('oficinaCfg3D', JSON.stringify(CFG));
      localStorage.setItem('oficinaEscena3D', JSON.stringify(ESC));
      localStorage.setItem('oficinaConfigCompletaJSON', JSON.stringify(paquete));
    } catch (e) {}

    return paquete;
  }

  async function cargarConfigRepositorioInicial() {
    try {
      if (typeof fetch !== 'function') return;
      const resp = await fetch('./oficina-config.json', { cache: 'no-store' }).catch(() => null);
      if (!resp || !resp.ok) return;
      const obj = await resp.json().catch(() => null);
      if (!obj || typeof obj !== 'object') return;
      if (obj.CONFIG) CFG = Object.assign(CFG, obj.CONFIG);
      if (obj.ESCENA) ESC = Object.assign(ESC, obj.ESCENA);
      construirAG();
      aplicarPosicionesYEscalasGuardadas3D();
      reconstruirLuces3D();
      actualizarHUD();
    } catch (e) {}
  }

  function guardarLocal() {
    sincronizarConfigRepositorio();
  }

  // Los datos que entrega la BD llegan CONGELADOS (solo lectura, también en lo anidado): cualquier asignación posterior sobre ellos
  // (por ejemplo ESC.coloresObjetos[id] = color) falla en silencio y el cambio nunca se guarda. Siempre se trabaja con una copia propia.
  function clonarDeBD(o) {
    return (o === undefined || o === null) ? o : JSON.parse(JSON.stringify(o));
  }
  // La BD admite UNA escritura a la vez por documento: si llegan varias mientras una está en curso, solo se escribe la más reciente.
  const escribiendoDoc = {}, pendienteDoc = {};
  async function dbSet(path, data) {
    if (!MUNDO_ES_DUENO && (path.indexOf('oficina/') === 0 || path.indexOf('agentes/') === 0)) return true;   // un visitante no escribe en el mundo compartido
    if (!DB) { guardarLocal(); return true; }
    // JSON elimina undefined y convierte NaN/Infinity en null: la BD puede rechazar esos valores y el guardado entero fallaría
    try { data = clonarDeBD(data); } catch (e) {}
    pendienteDoc[path] = data;
    if (escribiendoDoc[path]) return escribiendoDoc[path];
    escribiendoDoc[path] = (async () => {
      let ok = true;
      while (pendienteDoc[path] !== undefined) {
        const d = pendienteDoc[path];
        pendienteDoc[path] = undefined;
        try { await DB.doc(path).set(d); ok = true; }
        catch (e) { ok = false; aviso('No se pudo guardar en BD: ' + ((e && e.code) || 'error')); }
      }
      escribiendoDoc[path] = null;
      return ok;
    })();
    return escribiendoDoc[path];
  }
  async function dbUpd(path, data) {
    if (!DB) { guardarLocal(); return true; }
    try { await DB.doc(path).update(data); return true; }
    catch (e) { aviso('No se pudo actualizar en BD: ' + ((e && e.code) || 'error')); return false; }
  }
  async function dbDel(path) {
    if (!DB) { guardarLocal(); return true; }
    try { await DB.doc(path).delete(); return true; }
    catch (e) { aviso('No se pudo borrar en BD'); return false; }
  }
  let tGuardarEscena = null, tGuardarDiseno = null;
  function guardarEscenaDB() {
    if (!DB) { guardarLocal(); return Promise.resolve(); }
    clearTimeout(tGuardarEscena);
    tGuardarEscena = setTimeout(async () => {
      recolectarPosicionesEscena3D();
      if (JSON.stringify(ESC).length > 900000) { aviso('La escena es demasiado grande para guardarla'); return; }
      const h = huellaEscena();
      const ok = await dbSet('oficina/escena', ESC);
      if (ok && escenaGuardadaHuella !== null) escenaGuardadaHuella = h;
    }, 700);
    return Promise.resolve();
  }
  function guardarDisenoDB() {
    actualizarTexturaHeaderPizarra();
    if (!DB) { guardarLocal(); return Promise.resolve(); }
    clearTimeout(tGuardarDiseno);
    tGuardarDiseno = setTimeout(() => {
      dbSet('oficina/diseno', { tituloPizarra: CFG.tituloPizarra, subtituloPizarra: CFG.subtituloPizarra, colores: CFG.colores });
    }, 700);
    return Promise.resolve();
  }

  function aviso(t) {
    const a = $('aviso');
    a.textContent = t;
    a.style.display = 'block';
    clearTimeout(aviso.h);
    aviso.h = setTimeout(() => { a.style.display = 'none'; }, 3400);
  }

  function fecha(h) { return (h || '').replace('T', ' ').slice(5, 16); }
