// Cámara, colocar/rotar objetos, menú contextual, puntero y teclado.
  /* ---------- Controles de Cámara 3D ---------- */
  let pointerDown = false, pointerMoved = false, pointerButton = 0;
  let downX = 0, downY = 0;

  function pickRuedaQ(sx, sy) {
    const dx = sx - W / 2, dy = sy - H / 2;
    const dist = Math.hypot(dx, dy);
    if (dist < 58) return '__general__';
    if (dist > 195) return null;
    const n = Math.max(1, AG.length);
    let ang = Math.atan2(dy, dx) + Math.PI / 2 + (Math.PI / n);
    while (ang < 0) ang += Math.PI * 2;
    ang = ang % (Math.PI * 2);
    const idx = Math.floor((ang / (Math.PI * 2)) * n);
    return AG[idx] ? AG[idx].id : null;
  }

  function raycastAgente3D(clientX, clientY) {
    const r = cv.getBoundingClientRect();
    const ndcX = ((clientX - r.left) / r.width) * 2 - 1;
    const ndcY = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera({ x: ndcX, y: ndcY }, camera);
    const hits = raycaster.intersectObjects(clickableCharacterMeshes, false);
    if (hits.length > 0 && hits[0].object && hits[0].object.userData.agentId) {
      return hits[0].object.userData.agentId;
    }
    return null;
  }

  cv.addEventListener('mousedown', ev => {
    const r = cv.getBoundingClientRect();
    const sx = (ev.clientX - r.left) * W / r.width;
    const sy = (ev.clientY - r.top) * H / r.height;
    if (ruedaAbierta) {
      aplicarSeleccionRueda(pickRuedaQ(sx, sy));
      return;
    }
    pointerDown = true;
    pointerMoved = false;
    pointerButton = ev.button;
    downX = ev.clientX;
    downY = ev.clientY;
  });

  window.addEventListener('mousemove', ev => {
    const r = cv.getBoundingClientRect();
    const sx = (ev.clientX - r.left) * W / r.width;
    const sy = (ev.clientY - r.top) * H / r.height;
    if (ruedaAbierta) {
      ruedaHover = pickRuedaQ(sx, sy);
      return;
    }
    if (pointerDown) {
      const dx = ev.clientX - downX;
      const dy = ev.clientY - downY;
      if (Math.hypot(dx, dy) > 4) pointerMoved = true;
      downX = ev.clientX;
      downY = ev.clientY;
      if (pointerButton === 2 || pointerButton === 1 || ev.shiftKey) {
        ESC.camara.seguirId = null;
        if (vistaCamara === 'cine_dinamico') salirModoCine();
        const panSpeed = Math.max(0.009, camDist * 0.00145);
        const rightX = Math.cos(camYaw);
        const rightZ = -Math.sin(camYaw);
        const fwdX   = -Math.sin(camYaw);
        const fwdZ   = -Math.cos(camYaw);
        camGoalTarget.x += (-dx * rightX + dy * fwdX) * panSpeed;
        camGoalTarget.z += (-dx * rightZ + dy * fwdZ) * panSpeed;
        const escSala = Number(ESC.tamanoSala) || 1.35;
        const limX = (modoMundo === 'exterior') ? 220 : 8.0 * escSala;
        const limZ = (modoMundo === 'exterior') ? 220 : 6.6 * escSala;
        camGoalTarget.x = Math.max(-limX, Math.min(limX, camGoalTarget.x));
        camGoalTarget.z = Math.max(-limZ, Math.min(limZ, camGoalTarget.z));
      } else {
        if (vistaCamara === 'cine_dinamico' && cineAutoDirector) {
          cineAutoDirector = false;
          if ($('bCineAuto')) $('bCineAuto').classList.remove('act');
        }
        goalYaw -= dx * 0.0065;
        const maxPitch = (modoMundo === 'exterior' || vistaCamara === 'cenital') ? 1.48 : 1.28;
        goalPitch = Math.max(0.05, Math.min(maxPitch, goalPitch + dy * 0.0055));
      }
      return;
    }
    const hitId = raycastAgente3D(ev.clientX, ev.clientY);
    hover = hitId;
    cv.style.cursor = hitId ? 'pointer' : 'grab';
    const tip = $('tip');
    if (hitId) {
      const a = AG.find(x => x.id === hitId);
      if (a) {
        tip.textContent = a.nombre + ' · ' + ((a.aprende && a.estado === 'trabajando') ? 'APRENDIENDO' : (ESTTXT[a.estado] || a.estado)) + ' (' + (a.progreso || 0) + '%)';
        tip.style.display = 'block';
        const sr = $('stage').getBoundingClientRect();
        tip.style.left = Math.min(sr.width - 190, Math.max(10, ev.clientX - sr.left + 14)) + 'px';
        tip.style.top = Math.max(10, ev.clientY - sr.top + 10) + 'px';
      }
    } else {
      tip.style.display = 'none';
    }
  });

  // Bloquear SIEMPRE el menú contextual nativo de Windows/navegador al hacer clic derecho
  window.addEventListener('contextmenu', ev => {
    ev.preventDefault();
  }, { capture: true });

  // Cuadrícula 3D de Previsualización Acoplada Simétricamente a los Cuadros del Piso (0.40m x 0.40m) y Ajustada al Tamaño Exacto de Cada Objeto
  const placementGridGroup = new THREE.Group();
  placementGridGroup.visible = false;
  scene.add(placementGridGroup);
  let placementTiles = [];

  // Cuadrícula de previsualización ajustada milimétricamente al BoundingBox exacto (sizeW x sizeD) del objeto para no sobresalir jamás hacia el muro
  function reconstruirCuadriculaSimetricaPiso(sizeW, sizeD) {
    while (placementGridGroup.children.length > 0) {
      placementGridGroup.remove(placementGridGroup.children[0]);
    }
    placementTiles = [];
    const wExact = Math.max(0.24, sizeW || 0.80);
    const dExact = Math.max(0.24, sizeD || 0.80);
    const cols = Math.max(2, Math.round(wExact / 0.32));
    const rows = Math.max(2, Math.round(dExact / 0.32));
    const cellW = wExact / cols;
    const cellD = dExact / rows;
    const tileGeo = new THREE.PlaneGeometry(Math.max(0.05, cellW - 0.02), Math.max(0.05, cellD - 0.02));
    for (let cx = 0; cx < cols; cx++) {
      for (let cz = 0; cz < rows; cz++) {
        const ox = (cx - (cols - 1) * 0.5) * cellW;
        const oz = (cz - (rows - 1) * 0.5) * cellD;
        const matTile = new THREE.MeshBasicMaterial({
          color: 0x22c55e, transparent: true, opacity: 0.50, side: THREE.DoubleSide, depthWrite: false
        });
        const tile = new THREE.Mesh(tileGeo, matTile);
        tile.rotation.x = -Math.PI / 2;
        tile.position.set(ox, 0.018, oz);
        placementGridGroup.add(tile);
        placementTiles.push(matTile);
      }
    }
  }

  let estadoColocacion3D = {
    activo: false,
    siguiendoMouse: false,
    esEdificioExterior: false,
    edData: null,
    obj: null,
    id: null,
    label: '',
    esNuevo: false,
    esPared: false,
    sizeW: 0.80,
    sizeD: 0.80,
    origX: 0,
    origZ: 0,
    origRotY: 0,
    valido: true
  };

  function obtenerDimensionesRotadas(sizeW, sizeD, rotY) {
    const c = Math.abs(Math.cos(rotY || 0));
    const s = Math.abs(Math.sin(rotY || 0));
    return {
      hx: (sizeW * c + sizeD * s) * 0.5,
      hz: (sizeW * s + sizeD * c) * 0.5
    };
  }

  // Validar posición de edificios en el exterior
  function verificarPosicionValidaEdificioExterior(x, z, sizeW, sizeD, rotY, idIgnorar) {
    const own = obtenerDimensionesRotadas(sizeW || 14, sizeD || 14, rotY || 0);
    // Evitar colocar encima de la avenida asfaltada principal (z = 22..40)
    if (z + own.hz > 21.5 && z - own.hz < 40.5) return false;
    for (let i = 0; i < (ESC.edificiosExterior || []).length; i++) {
      const ed = ESC.edificiosExterior[i];
      if (ed.id === idIgnorar) continue;
      const wO = dimsEdificioExt(ed).w;
      const dO = dimsEdificioExt(ed).d;
      const oth = obtenerDimensionesRotadas(wO, dO, ed.rotY || 0);
      if (Math.abs(x - (ed.x || 0)) < (own.hx + oth.hx + 1.5) && Math.abs(z - (ed.z || 0)) < (own.hz + oth.hz + 1.5)) {
        return false;
      }
    }
    return true;
  }

  // Permitir colocar objetos PEGADOS a las 4 paredes (el único sitio bloqueado junto a la pared es donde haya una columna activa u otro objeto)
  function verificarPosicionValidaColocacion(x, z, sizeW, sizeD, rotY, idIgnorar, esLuzPared) {
    if (modoMundo === 'exterior' && estadoColocacion3D.esEdificioExterior) {
      return verificarPosicionValidaEdificioExterior(x, z, sizeW, sizeD, rotY, idIgnorar);
    }
    const escSala = Number(ESC.tamanoSala) || 1.35;
    if (esLuzPared) {
      for (const [idOther, entry] of Object.entries(sceneObjectsRegistry)) {
        if (idOther === idIgnorar || !entry.obj || !entry.obj.visible) continue;
        if (idOther.indexOf('col_pared_') === 0) {
          const wpC = new THREE.Vector3();
          entry.obj.getWorldPosition(wpC);
          if (Math.hypot(x - wpC.x, z - wpC.z) < 0.95) return false;
        }
      }
      return true;
    }

    const own = obtenerDimensionesRotadas(sizeW || 0.80, sizeD || 0.80, rotY || 0);
    // Cara interna exacta de los 4 muros de ladrillo (±9.055*escSala, -6.665*escSala, +7.515*escSala) menos la mitad exacta del bounding box del objeto (own.hx, own.hz)
    const wallW = 9.06 * escSala - own.hx;
    const wallN = -6.67 * escSala + own.hz;
    const wallS = 7.51 * escSala - own.hz;
    if (x < -wallW - 0.08 || x > wallW + 0.08 || z < wallN - 0.08 || z > wallS + 0.08) return false;

    for (const [idOther, entry] of Object.entries(sceneObjectsRegistry)) {
      if (idOther === idIgnorar || !entry.obj || !entry.obj.visible) continue;
      if (idOther.indexOf('pc_') === 0 || idOther.indexOf('alfombra_') === 0 || (estadoColocacion3D.id && estadoColocacion3D.id.indexOf('alfombra_') === 0) || idOther === 'holograma_mesa' || idOther === 'pacas_billetes') continue;
      if (entry.obj.userData && entry.obj.userData.esLuzPared) continue;
      const esColumna = (idOther.indexOf('columna_') === 0 || idOther.indexOf('col_pared_') === 0);
      if (esColumna && ESC.efectos.mostrarColumnas === false) continue;
      const wp = new THREE.Vector3();
      entry.obj.getWorldPosition(wp);
      const oth = obtenerDimensionesRotadas(entry.sizeW || 0.80, entry.sizeD || 0.80, entry.obj.rotation.y || 0);
      const margin = esColumna ? 0.02 : 0.06;
      if (Math.abs(x - wp.x) < (own.hx + oth.hx - margin) && Math.abs(z - wp.z) < (own.hz + oth.hz - margin)) {
        return false;
      }
    }
    return true;
  }

  function actualizarPosicionWidgetColocacion3D() {
    const wEl = $('widgetColocacion3D');
    if (!wEl) return;
    if (!estadoColocacion3D.activo || !estadoColocacion3D.obj) {
      wEl.style.display = 'none';
      placementGridGroup.visible = false;
      return;
    }
    placementGridGroup.visible = true;
    const wp = new THREE.Vector3();
    estadoColocacion3D.obj.getWorldPosition(wp);
    placementGridGroup.position.set(wp.x, 0, wp.z);
    placementGridGroup.rotation.y = estadoColocacion3D.obj.rotation.y;

    const esValido = verificarPosicionValidaColocacion(
      wp.x, wp.z,
      estadoColocacion3D.sizeW, estadoColocacion3D.sizeD,
      estadoColocacion3D.obj.rotation.y,
      estadoColocacion3D.id,
      estadoColocacion3D.esPared
    );
    estadoColocacion3D.valido = esValido;
    const hexTile = esValido ? 0x22c55e : 0xef4444;
    placementTiles.forEach(m => { m.color.setHex(hexTile); });

    // Si estamos editando el Smart TV 85" (`pizarra_cali`), mostrar los controles integrados de Canal, Modo Fijo/Dinámico y Velocidad en Minutos
    const tvExtra = $('widgetTvExtra');
    if (tvExtra) {
      const esTV = (estadoColocacion3D.id === 'pizarra_cali');
      tvExtra.style.display = esTV ? 'flex' : 'none';
      if (esTV) {
        if ($('wTvCanal')) $('wTvCanal').value = ESC.canalTV || 'fogata';
        if ($('wTvModo')) $('wTvModo').value = ESC.modoAnimTV || 'dinamica';
        if ($('wTvMinutos')) $('wTvMinutos').value = String(ESC.velocidadTVMinutos || 1);
      }
    }

    // Mientras el usuario está arrastrando/desplazando activamente el objeto, ocultar temporalmente el widget para que los botones jamás estorben al ratón; mostrarlo limpiamente apenas suelte/fije el clic
    if (estadoColocacion3D.siguiendoMouse) {
      wEl.style.display = 'none';
      wEl.style.opacity = '0';
      wEl.style.pointerEvents = 'none';
      return;
    }
    const hWidget = estadoColocacion3D.esEdificioExterior ? ((estadoColocacion3D.obj.userData && estadoColocacion3D.obj.userData.topY) || 8.0) : 1.35;
    const scr = proyectar3DaPantalla(wp.x, hWidget, wp.z);
    if (scr) {
      wEl.style.display = 'flex';
      wEl.style.opacity = '1';
      wEl.style.pointerEvents = 'auto';
      wEl.style.left = Math.min(W - 140, Math.max(140, scr.x)) + 'px';
      wEl.style.top  = Math.min(H - 60, Math.max(58, scr.y)) + 'px';
    }
  }

  if ($('wTvCanal')) {
    $('wTvCanal').onchange = ev => {
      ESC.canalTV = ev.target.value;
      ultimoCambioCanalTV = performance.now();
      actualizarVideoSmartTV(performance.now());
      guardarEscenaDB();
      aviso('📺 Canal del Smart TV 85": ' + ev.target.options[ev.target.selectedIndex].text);
    };
  }
  if ($('wTvModo')) {
    $('wTvModo').onchange = ev => {
      ESC.modoAnimTV = ev.target.value;
      ultimoCambioCanalTV = performance.now();
      guardarEscenaDB();
      aviso(ESC.modoAnimTV === 'dinamica' ? '🔄 TV en modo Dinámico (cambio automático)' : '📌 TV en modo Animación Fija');
    };
  }
  if ($('wTvMinutos')) {
    $('wTvMinutos').onchange = ev => {
      ESC.velocidadTVMinutos = Number(ev.target.value) || 1;
      ultimoCambioCanalTV = performance.now();
      guardarEscenaDB();
      aviso('⏱️ Velocidad de cambio del TV: cada ' + ESC.velocidadTVMinutos + ' min');
    };
  }

  function iniciarPrevisualizacionObjeto3D(obj3D, idObj, labelObj, esNuevo, esEdificioExt, edDataRef, preSnap) {
    if (estadoColocacion3D.activo) finalizarPrevisualizacionObjeto3D(true);
    const snapBeforeEdit = preSnap || (!esNuevo ? capturarSnapshotEstadoActual('Posición de ' + (labelObj || 'objeto') + ' restaurada') : null);
    const entry = sceneObjectsRegistry[idObj] || {};
    const sW = esEdificioExt ? dimsEdificioExt(edDataRef || {}).w : (entry.sizeW || obj3D.userData.sizeW || 0.80);
    const sD = esEdificioExt ? dimsEdificioExt(edDataRef || {}).d : (entry.sizeD || obj3D.userData.sizeD || 0.80);
    reconstruirCuadriculaSimetricaPiso(sW, sD);
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    estadoColocacion3D = {
      activo: true,
      siguiendoMouse: !isTouchDevice,
      esEdificioExterior: !!esEdificioExt,
      edData: edDataRef || null,
      obj: obj3D,
      id: idObj,
      label: labelObj || 'Objeto 3D',
      esNuevo: !!esNuevo,
      esPared: !!(obj3D.userData && obj3D.userData.esLuzPared) || idObj === 'pizarra_cali',
      sizeW: sW,
      sizeD: sD,
      origX: obj3D.position.x,
      origZ: obj3D.position.z,
      origRotY: obj3D.rotation.y || 0,
      snapBeforeEdit,
      valido: true
    };
    actualizarPosicionWidgetColocacion3D();
    aviso('✎ Editando "' + estadoColocacion3D.label + '" · Arrastra/haz clic para posicionar y pulsa Check (✓) para confirmar o X (✕) para cancelar');
  }

  function rotarObjetoEnPrevisualizacion() {
    if (!estadoColocacion3D.activo || !estadoColocacion3D.obj) return;
    estadoColocacion3D.obj.rotation.y += Math.PI / 4;
    if (estadoColocacion3D.esEdificioExterior && estadoColocacion3D.edData) {
      estadoColocacion3D.edData.rotY = estadoColocacion3D.obj.rotation.y;
    }
    actualizarPosicionWidgetColocacion3D();
  }

  function finalizarPrevisualizacionObjeto3D(confirmar) {
    if (!estadoColocacion3D.activo || !estadoColocacion3D.obj) return;
    const st = estadoColocacion3D;
    if (confirmar) {
      if (!st.valido) {
        aviso('⚠️ Espacio ocupado en rojo: mueve a una zona libre en verde antes de confirmar');
        return;
      }
      if (st.snapBeforeEdit) {
        const cambioPos = Math.hypot(st.obj.position.x - st.origX, st.obj.position.z - st.origZ) > 0.005 || Math.abs((st.obj.rotation.y || 0) - st.origRotY) > 0.005;
        if (cambioPos || st.esNuevo) {
          guardarSnapshotUndo(st.esNuevo ? ('Creación de ' + st.label + ' revertida') : ('Movimiento de ' + st.label + ' revertido'), st.snapBeforeEdit);
        }
      }
      if (st.esEdificioExterior && st.edData) {
        st.edData.x = Math.round(st.obj.position.x * 10) / 10;
        st.edData.z = Math.round(st.obj.position.z * 10) / 10;
        st.edData.rotY = st.obj.rotation.y || 0;
        pintarListaEdificiosExterior();
      }
      aviso('✅ Guardada la posición de ' + st.label);
    } else {
      if (st.esNuevo) {
        if (st.esEdificioExterior && st.edData) {
          ESC.edificiosExterior = (ESC.edificiosExterior || []).filter(x => x.id !== st.edData.id);
          reconstruirEdificiosExterior();
        } else {
          if (st.obj.parent) st.obj.parent.remove(st.obj);
          delete sceneObjectsRegistry[st.id];
        }
        aviso('🗑️ Descartado');
      } else {
        st.obj.position.x = st.origX;
        st.obj.position.z = st.origZ;
        st.obj.rotation.y = st.origRotY;
        if (st.esEdificioExterior && st.edData) {
          st.edData.x = st.origX;
          st.edData.z = st.origZ;
          st.edData.rotY = st.origRotY;
        }
      }
    }
    estadoColocacion3D.activo = false;
    estadoColocacion3D.siguiendoMouse = false;
    estadoColocacion3D.esEdificioExterior = false;
    estadoColocacion3D.edData = null;
    estadoColocacion3D.obj = null;
    estadoColocacion3D.snapBeforeEdit = null;
    placementGridGroup.visible = false;
    if ($('widgetColocacion3D')) $('widgetColocacion3D').style.display = 'none';
    guardarEscenaDB();
  }

  function eliminarObjetoEnPrevisualizacion() {
    if (!estadoColocacion3D.activo || !estadoColocacion3D.obj) return;
    const st = estadoColocacion3D;
    if (st.esEdificioExterior && st.edData && st.edData.fijo) {
      aviso('⚠️ La Sede Principal no se puede demoler, pero sí puedes moverla o rotarla');
      return;
    }
    // Guardar snapshot en Undo Stack antes de eliminar el objeto o edificio
    if (st.snapBeforeEdit) {
      st.obj.position.x = st.origX;
      st.obj.position.z = st.origZ;
      st.obj.rotation.y = st.origRotY;
      guardarSnapshotUndo('Objeto restaurado (' + st.label + ')', st.snapBeforeEdit);
    } else {
      guardarSnapshotUndo('Objeto restaurado (' + st.label + ')');
    }

    if (st.esEdificioExterior && st.edData) {
      ESC.edificiosExterior = (ESC.edificiosExterior || []).filter(x => x.id !== st.edData.id);
      reconstruirEdificiosExterior();
    } else if (st.esNuevo) {
      if (st.obj.parent) st.obj.parent.remove(st.obj);
      delete sceneObjectsRegistry[st.id];
    } else if (st.id) {
      if (!ESC.objetosOcultos) ESC.objetosOcultos = {};
      ESC.objetosOcultos[st.id] = true;
      actualizarVisibilidadObjetosSala();
    }
    estadoColocacion3D.activo = false;
    estadoColocacion3D.siguiendoMouse = false;
    estadoColocacion3D.esEdificioExterior = false;
    estadoColocacion3D.edData = null;
    estadoColocacion3D.obj = null;
    estadoColocacion3D.snapBeforeEdit = null;
    placementGridGroup.visible = false;
    if ($('widgetColocacion3D')) $('widgetColocacion3D').style.display = 'none';
    guardarEscenaDB();
    aviso('🗑️ Eliminado correctamente · Pulsa Ctrl+Z o ↶ Deshacer para restaurar');
  }

  if ($('btnUndoObj3D')) {
    $('btnUndoObj3D').onclick = ev => { ev.stopPropagation(); deshacerUltimaAccion(); };
  }
  if ($('btnRotarObj3D')) {
    $('btnRotarObj3D').onclick = ev => { ev.stopPropagation(); rotarObjetoEnPrevisualizacion(); };
  }
  if ($('btnConfirmarObj3D')) {
    $('btnConfirmarObj3D').onclick = ev => { ev.stopPropagation(); finalizarPrevisualizacionObjeto3D(true); };
  }
  if ($('btnCancelarObj3D')) {
    $('btnCancelarObj3D').onclick = ev => { ev.stopPropagation(); finalizarPrevisualizacionObjeto3D(false); };
  }
  if ($('btnEliminarObj3D')) {
    $('btnEliminarObj3D').onclick = ev => { ev.stopPropagation(); eliminarObjetoEnPrevisualizacion(); };
  }

  // Helper compartido para mover el objeto en edición 3D tanto con mouse como con dedo (touch)
  function moverObjetoEnColocacionPorClientXY(clientX, clientY) {
    if (!estadoColocacion3D.activo || !estadoColocacion3D.obj) return;
    const r = cv.getBoundingClientRect();
    const ndcX = ((clientX - r.left) / r.width) * 2 - 1;
    const ndcY = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera({ x: ndcX, y: ndcY }, camera);

    if (modoMundo === 'exterior' && estadoColocacion3D.esEdificioExterior) {
      const hitT = raycaster.intersectObject(terrainGroundMesh, false);
      if (hitT.length > 0) {
        const pt = hitT[0].point;
        estadoColocacion3D.obj.position.x = Math.round(pt.x);
        estadoColocacion3D.obj.position.z = Math.round(pt.z);
        actualizarPosicionWidgetColocacion3D();
      }
      return;
    }

    if (modoMundo !== 'interior') return;
    const hitFloor = raycaster.intersectObject(floorMesh, false);
    if (hitFloor.length > 0) {
      const pt = hitFloor[0].point;
      // Resolución fina de 0.02m (2cm) sin saltos bruscos de 0.40m para poder adosar cualquier mueble o servidor a ras de las paredes y esquinas
      let gx = Math.round(pt.x * 50) / 50;
      let gz = Math.round(pt.z * 50) / 50;
      const escSala = Number(ESC.tamanoSala) || 1.35;

      if (estadoColocacion3D.esPared) {
        const limWallX = 9.02 * escSala;
        const limWallN = -6.63 * escSala;
        const limWallS = 7.47 * escSala;
        gx = Math.max(-limWallX + 1.4, Math.min(limWallX - 1.4, gx));
        gz = Math.max(limWallN + 1.4, Math.min(limWallS - 1.4, gz));
        const dN = Math.abs(pt.z - limWallN);
        const dS = Math.abs(pt.z - limWallS);
        const dW = Math.abs(pt.x - (-limWallX));
        const dE = Math.abs(pt.x - limWallX);
        const m = Math.min(dN, dS, dW, dE);
        if (m === dN) { gz = limWallN; estadoColocacion3D.obj.rotation.y = 0; }
        else if (m === dS) { gz = limWallS; estadoColocacion3D.obj.rotation.y = Math.PI; }
        else if (m === dW) { gx = -limWallX; estadoColocacion3D.obj.rotation.y = Math.PI / 2; }
        else { gx = limWallX; estadoColocacion3D.obj.rotation.y = -Math.PI / 2; }
        estadoColocacion3D.obj.position.y = 0;
      } else {
        // Cálculo exacto: cara interna de la pared (±9.06*escSala, -6.67*escSala, +7.51*escSala) menos la mitad exacta del BoundingBox rotado (own.hx, own.hz) = CERO margen invisible
        const own = obtenerDimensionesRotadas(estadoColocacion3D.sizeW, estadoColocacion3D.sizeD, estadoColocacion3D.obj.rotation.y || 0);
        const limW = 9.06 * escSala - own.hx;
        const limN = -6.67 * escSala + own.hz;
        const limS = 7.51 * escSala - own.hz;
        if (pt.x <= -limW + 0.18 || gx < -limW) gx = -limW;
        else if (pt.x >= limW - 0.18 || gx > limW) gx = limW;
        if (pt.z <= limN + 0.18 || gz < limN) gz = limN;
        else if (pt.z >= limS - 0.18 || gz > limS) gz = limS;
      }

      const parentObj = estadoColocacion3D.obj.parent;
      if (parentObj && parentObj !== loftGroup && parentObj !== customAddedPropsGroup) {
        estadoColocacion3D.obj.position.x = gx - parentObj.position.x;
        estadoColocacion3D.obj.position.z = gz - parentObj.position.z;
      } else {
        estadoColocacion3D.obj.position.x = gx;
        estadoColocacion3D.obj.position.z = gz;
      }
      actualizarPosicionWidgetColocacion3D();
    }
  }

  cv.addEventListener('mousemove', ev => {
    if (!estadoColocacion3D.activo || !estadoColocacion3D.siguiendoMouse || !estadoColocacion3D.obj || pointerDown) return;
    moverObjetoEnColocacionPorClientXY(ev.clientX, ev.clientY);
  });

  function crearMallaObjetoExtra3D(tipo, ptX, ptZ, silencioso, buildingIdForzado) {
    const idExtra = 'extra_' + tipo + '_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 999);
    const escSala = Number(ESC.tamanoSala) || 1.35;
    const x = Math.round(Math.max(-8.4 * escSala, Math.min(8.4 * escSala, ptX || 0)) / 0.40) * 0.40;
    const z = Math.round(Math.max(-6.1 * escSala, Math.min(6.8 * escSala, ptZ || 0)) / 0.40) * 0.40;
    const snapPreAdd = !silencioso ? capturarSnapshotEstadoActual('Creación de objeto revertida') : null;
    let g = new THREE.Group();
    g.position.set(x, 0, z);
    g.userData.propTipo = tipo;
    g.userData.buildingId = buildingIdForzado || idEdificioActivo;
    let label = 'Objeto 3D';
    let sW = 0.80, sD = 0.80;
    let extraMeta = null;

    if (tipo === 'pc_estacion') {
      label = 'Estación con Computadora';
      sW = 1.60; sD = 0.80;
      const matD = new THREE.MeshStandardMaterial({ color: ESC.colorEscritorios || 0x242936, roughness: 0.38, metalness: 0.28 });
      deskSurfaceMats.push(matD);
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.045, 0.8), matD);
      desk.position.y = 0.695;
      const modP = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.32, 0.035), matD);
      modP.position.set(0, 0.51, -0.32);
      const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.69, 0.74), matD);
      leg1.position.set(-0.72, 0.345, 0);
      const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.68, 0.74), matD);
      leg2.position.set(0.58, 0.34, 0);
      const matMonExtra = matBlackFrame.clone();
      const mon = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.03), matMonExtra);
      mon.position.set(0, 0.96, -0.18);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.32), new THREE.MeshBasicMaterial({ color: 0x35d6ff }));
      scr.position.set(0, 0.96, -0.16);
      g.add(desk, modP, leg1, leg2, mon, scr);
      g.userData.customColorMats = [matD, matMonExtra];
    } else if (MUNDO_LISTO && MUNDO_OBJETOS[tipo]) {
      const om = MUNDO_OBJETOS[tipo](); label = om.label; sW = om.sW; sD = om.sD; g.add(om.g);
    } else if (tipo === 'ps5_mesa') {
      label = 'Consola PlayStation 5 + 2 Mandos';
      sW = 1.60; sD = 0.56;
      g.add(construirModeloPlayStation5());
    } else if (tipo === 'sofa') {
      label = 'Sofá Lounge Ejecutivo';
      sW = 1.80; sD = 0.88;
      const matS = matSofaLeather.clone();
      const matC = matSofaCushion.clone();
      construirGeometriaSofaHiperrealista(g, 1.80, 0.88, matS, matC);
      g.userData.customColorMats = [matS, matC].concat(g.userData.pillowMats || []);
      extraMeta = { esMuebleDescanso: true, seats: [{ lx: -0.42, lz: 0.08, rotOff: 0, pose: 'sentado_sofa' }, { lx: 0.42, lz: 0.08, rotOff: 0, pose: 'sentado_sofa' }] };
    } else if (tipo === 'servidor') {
      label = 'Rack de Servidores';
      sW = 0.76; sD = 0.65;
      const srvClone = construirRackServidorHiperrealista(Math.floor(Math.random() * 4));
      g.add(srvClone);
      g.userData.customColorMats = srvClone.userData.customColorMats;
    } else if (tipo === 'nevera') {
      label = 'Nevera Ejecutiva French-Door';
      sW = 0.88; sD = 0.78;
      g.add(construirNeveraHiperrealista3D());
    } else if (tipo === 'basura') {
      label = 'Pote de Basura Metálico';
      sW = 0.40; sD = 0.40;
      g.add(construirPoteBasura3D());
    } else if (tipo === 'barra_luz_pared') {
      label = 'Barra de Luz LED en Pared';
      sW = 0.40; sD = 0.40;
      const matL = new THREE.MeshBasicMaterial({ color: (CFG.colores && CFG.colores.neon2) || 0x35d6ff });
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.85, 12), matL);
      tube.position.set(0, 2.65, 0);
      const mount1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.12), matBlackFrame);
      mount1.position.set(0, 1.85, -0.04);
      const mount2 = mount1.clone(); mount2.position.y = 3.45;
      g.add(tube, mount1, mount2);
      g.userData.customColorMats = [matL];
      extraMeta = { esLuzPared: true };
    } else if (tipo === 'estante') {
      label = 'Estantería Industrial';
      sW = 1.40; sD = 0.55;
      const matE = matBlackFrame.clone();
      for (let y = 0.6; y <= 2.4; y += 0.6) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.5), matE);
        sh.position.y = y;
        g.add(sh);
      }
      const post1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.5, 0.04), matE);
      post1.position.set(-0.66, 1.25, -0.22);
      const post2 = post1.clone(); post2.position.x = 0.66;
      const post3 = post1.clone(); post3.position.z = 0.22;
      const post4 = post2.clone(); post4.position.z = 0.22;
      g.add(post1, post2, post3, post4);
      g.userData.customColorMats = [matE];
    } else {
      label = 'Mesa con Pacas de Billetes';
      sW = 1.20; sD = 0.80;
      const matT = matBlackFrame.clone();
      const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.72, 0.8), matT);
      tbl.position.y = 0.36;
      const cash = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.28), new THREE.MeshStandardMaterial({ color: 0x2d6a3e, roughness: 0.6 }));
      cash.position.y = 0.78;
      g.add(tbl, cash);
      g.userData.customColorMats = [matT];
    }

    // Si el modelo viene de un constructor interno (nevera, basura...) hereda sus materiales coloreables para teñir solo las partes correctas
    if (!g.userData.customColorMats) {
      const interno = g.children.find(c => c.userData && Array.isArray(c.userData.customColorMats));
      if (interno) g.userData.customColorMats = interno.userData.customColorMats;
    }
    g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    customAddedPropsGroup.add(g);
    registrarObjetoEscena3D(g, idExtra, label, false, sW, sD, extraMeta);
    afinarSombrasEscena();
    actualizarVisibilidadObjetosSala();
    if (!silencioso) {
      iniciarPrevisualizacionObjeto3D(g, idExtra, label, true, false, null, snapPreAdd);
    }
    return g;
  }

  function raycastObjetoEscena3D(clientX, clientY) {
    const r = cv.getBoundingClientRect();
    const ndcX = ((clientX - r.left) / r.width) * 2 - 1;
    const ndcY = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera({ x: ndcX, y: ndcY }, camera);
    const candidatos = [];
    Object.values(sceneObjectsRegistry).forEach(entry => {
      if (entry.obj && entry.obj.visible) candidatos.push(entry.obj);
    });
    const hits = raycaster.intersectObjects(candidatos, true);
    let fallbackCarpet = null;
    for (let i = 0; i < hits.length; i++) {
      let cur = hits[i].object;
      while (cur) {
        if (cur.userData && cur.userData.sceneObjId && sceneObjectsRegistry[cur.userData.sceneObjId]) {
          const hitId = cur.userData.sceneObjId;
          if (hitId.indexOf('pc_') === 0 && sceneObjectsRegistry['estacion_' + hitId.slice(3)]) {
            return sceneObjectsRegistry['estacion_' + hitId.slice(3)];
          }
          if (hitId.indexOf('alfombra_') === 0) {
            if (!fallbackCarpet) fallbackCarpet = sceneObjectsRegistry[hitId];
            break;
          }
          return sceneObjectsRegistry[hitId];
        }
        cur = cur.parent;
      }
    }
    return fallbackCarpet;
  }

  // Menú contextual de clic derecho (en interior permite Editar y Cambiar Color de cualquier objeto + controles del TV; en exterior permite Editar/Mover, Cambiar Color o Construir Edificios)
  function mostrarMenuContextual3D(clientX, clientY) {
    const menu = $('menuContextual3D');
    if (!menu) return;
    if (MUNDO_LISTO && !puedeEditarMundo()) { aviso(MUNDO_ES_DUENO ? '🔒 Modo solo ver activo (🧬 Mi Vida → Yo para quitarlo)' : '🔒 Modo visitante: no puedes editar el mundo'); return; }

    const r = cv.getBoundingClientRect();
    const ndcX = ((clientX - r.left) / r.width) * 2 - 1;
    const ndcY = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera({ x: ndcX, y: ndcY }, camera);

    if (modoMundo === 'exterior') {
      const hitB = raycaster.intersectObjects(clickableBuildingMeshes, false);
      const bId = (hitB.length > 0 && hitB[0].object && hitB[0].object.userData.buildingId) ? hitB[0].object.userData.buildingId : null;
      const ed = bId ? (ESC.edificiosExterior || []).find(x => x.id === bId) : null;
      let html = `<div class="ctx-title"><span>🏙️ Edificio Exterior 3D</span><button id="bCerrarCtx3D" style="padding:1px 5px;font-size:10px">✕</button></div>`;
      if (ed) {
        const lbl = (ed.nombre && ed.nombre.trim()) ? ed.nombre.trim() : (ed.id === 'ed_sede' ? 'Sede Principal' : 'Edificio Exterior');
        html += `<button class="ctx-item" id="bCtxEditarEdificio"><span>✎ Editar / Mover <b>${esc(lbl)}</b></span><span>✥</span></button>
          <div class="ctx-item" style="cursor:default"><span>🎨 Color del edificio</span><input type="color" id="inpCtxColorEdificio" value="${esc(ed.color || '#35d6ff')}" style="width:36px;height:22px;padding:0;cursor:pointer"></div>
          <button class="ctx-item" id="bCtxEntrarEdificio"><span>🚪 Entrar a <b>${esc(lbl)}</b></span><span>➔</span></button>`;
      } else {
        html += `<button class="ctx-item" id="bCtxNuevoEdificio"><span>🏗️ Construir y colocar edificio aquí</span><span>＋</span></button>`;
      }
      menu.innerHTML = html;
      menu.style.left = Math.min(r.width - 275, Math.max(12, clientX - r.left)) + 'px';
      menu.style.top  = Math.min(r.height - 220, Math.max(12, clientY - r.top)) + 'px';
      menu.style.display = 'block';
      if ($('bCerrarCtx3D')) $('bCerrarCtx3D').onclick = () => { menu.style.display = 'none'; };
      if ($('bCtxEditarEdificio') && ed) {
        $('bCtxEditarEdificio').onclick = () => {
          menu.style.display = 'none';
          const bMesh = exteriorBuildingsGroup.children.find(ch => ch.userData && ch.userData.buildingId === ed.id);
          if (bMesh) iniciarPrevisualizacionObjeto3D(bMesh, ed.id, ed.nombre || 'Edificio Exterior', false, true, ed);
        };
      }
      if ($('inpCtxColorEdificio') && ed) {
        $('inpCtxColorEdificio').oninput = ev => {
          ed.color = ev.target.value;
          reconstruirEdificiosExterior();
          guardarEscenaDB();
        };
      }
      if ($('bCtxEntrarEdificio') && ed) {
        $('bCtxEntrarEdificio').onclick = () => { menu.style.display = 'none'; entrarAEdificio(ed.id); };
      }
      if ($('bCtxNuevoEdificio')) {
        $('bCtxNuevoEdificio').onclick = () => {
          menu.style.display = 'none';
          const hitT = raycaster.intersectObject(terrainGroundMesh, false);
          const pt = hitT.length > 0 ? hitT[0].point : { x: 25, z: -20 };
          crearNuevoEdificioExterior(pt.x, pt.z, true);
        };
      }
      return;
    }

    const hitAgId = (idEdificioActivo === 'ed_sede') ? raycastAgente3D(clientX, clientY) : null;
    const agCtx = hitAgId ? AG.find(x => x.id === hitAgId) : (AG.find(x => x.id === (sel || ($('simAgente') && $('simAgente').value))) || AG[0]);
    const hitEntry = raycastObjetoEscena3D(clientX, clientY);
    const hitFloor = raycaster.intersectObject(floorMesh, false);
    const pt = (hitFloor.length > 0) ? hitFloor[0].point : { x: 0, z: 0 };
    const ocultosIds = Object.keys(ESC.objetosOcultos || {}).filter(k => ESC.objetosOcultos[k] && sceneObjectsRegistry[k]);

    let html = `<div class="ctx-title"><span>🛠️ Menú Contextual 3D</span><button id="bCerrarCtx3D" style="padding:1px 5px;font-size:10px">✕</button></div>`;
    if (hitEntry) {
      const matsColor = hitEntry.obj && hitEntry.obj.userData && hitEntry.obj.userData.customColorMats;
      const colActual = (ESC.coloresObjetos && ESC.coloresObjetos[hitEntry.id])
        || (matsColor && matsColor[0] && matsColor[0].color ? '#' + matsColor[0].color.getHexString() : '#35d6ff');
      html += `<button class="ctx-item" data-editar-obj="${esc(hitEntry.id)}"><span>✎ Editar <b>${esc(hitEntry.label)}</b></span><span>✥</span></button>
        <div class="ctx-item" style="cursor:default">
          <span>${hitEntry.id.indexOf('estacion_') === 0 ? '🎨 Color del escritorio' : '🎨 Modificar color'}</span>
          <input type="color" id="inpCtxColorObj" value="${esc(colActual)}" style="width:36px;height:22px;padding:0;border-radius:4px;cursor:pointer">
        </div>`;
      // La computadora de cada estación es un objeto aparte (pc_*): se le puede dar su propio color
      const pcEntry = hitEntry.id.indexOf('estacion_') === 0 ? sceneObjectsRegistry['pc_' + hitEntry.id.slice(9)] : null;
      if (pcEntry) {
        const pcMats = pcEntry.obj.userData.customColorMats;
        const colPc = (ESC.coloresObjetos && ESC.coloresObjetos[pcEntry.id])
          || (pcMats && pcMats[0] && pcMats[0].color ? '#' + pcMats[0].color.getHexString() : '#35d6ff');
        html += `<div class="ctx-item" style="cursor:default">
          <span>🖥️ Color de la computadora</span>
          <input type="color" id="inpCtxColorPc" value="${esc(colPc)}" style="width:36px;height:22px;padding:0;border-radius:4px;cursor:pointer">
        </div>`;
      }
      if (hitEntry.id === 'pizarra_cali') {
        const canTV = ESC.canalTV || 'fogata';
        const modTV = ESC.modoAnimTV || 'dinamica';
        const minTV = String(ESC.velocidadTVMinutos || 1);
        html += `<div style="border-top:1px solid rgba(255,255,255,0.1);margin-top:5px;padding-top:5px">
          <div style="font-size:10px;color:#38bdf8;font-weight:700;margin-bottom:4px">📺 Controles de Animación Smart TV 85"</div>
          <label style="font-size:10px;color:#cbd5e1;display:block">Animación actual:</label>
          <select id="ctxTvCanal" style="width:100%;margin-bottom:4px;padding:3px 6px;font-size:10.5px">
            <option value="fogata" ${canTV === 'fogata' ? 'selected' : ''}>🔥 Fogata 4K en Vivo</option>
            <option value="paisajes" ${canTV === 'paisajes' ? 'selected' : ''}>🏔️ Paisaje & Lago 4K</option>
            <option value="pacas_dinero" ${canTV === 'pacas_dinero' ? 'selected' : ''}>💵 Lluvia Pacas $100</option>
            <option value="telemetria" ${canTV === 'telemetria' ? 'selected' : ''}>📊 Telemetría CALI</option>
            <option value="galaxia" ${canTV === 'galaxia' ? 'selected' : ''}>🌌 Galaxia Neón 4K</option>
          </select>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">
            <div>
              <label style="font-size:9.5px;color:#cbd5e1;display:block">Modo:</label>
              <select id="ctxTvModo" style="width:100%;padding:3px;font-size:10px">
                <option value="fija" ${modTV === 'fija' ? 'selected' : ''}>📌 Fija</option>
                <option value="dinamica" ${modTV === 'dinamica' ? 'selected' : ''}>🔄 Dinámica</option>
              </select>
            </div>
            <div>
              <label style="font-size:9.5px;color:#cbd5e1;display:block">Cambio (min):</label>
              <select id="ctxTvMin" style="width:100%;padding:3px;font-size:10px">
                <option value="0.25" ${minTV === '0.25' ? 'selected' : ''}>0.25 min</option>
                <option value="0.5" ${minTV === '0.5' ? 'selected' : ''}>0.5 min</option>
                <option value="1" ${minTV === '1' ? 'selected' : ''}>1 min</option>
                <option value="2" ${minTV === '2' ? 'selected' : ''}>2 min</option>
                <option value="3" ${minTV === '3' ? 'selected' : ''}>3 min</option>
                <option value="5" ${minTV === '5' ? 'selected' : ''}>5 min</option>
                <option value="10" ${minTV === '10' ? 'selected' : ''}>10 min</option>
              </select>
            </div>
          </div>
        </div>`;
      }
      if (hitEntry.id && hitEntry.id.indexOf('alfombra_') === 0) {
        if (!ESC.escalaAlfombras) ESC.escalaAlfombras = {};
        const scA = ESC.escalaAlfombras[hitEntry.id] || { sx: hitEntry.obj.scale.x || 1.0, sz: hitEntry.obj.scale.z || 1.0 };
        const curSx = Number(scA.sx || 1.0).toFixed(2);
        const curSz = Number(scA.sz || 1.0).toFixed(2);
        html += `<div style="border-top:1px solid rgba(255,255,255,0.12);margin-top:6px;padding-top:6px">
          <div style="font-size:10.5px;color:#35d6ff;font-weight:700;margin-bottom:5px">📐 Redimensionar Alfombra (Ejes X y Z)</div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#cbd5e1;margin-bottom:2px">
            <span>Ancho (X): <b id="lblAlfSx">${curSx}x</b></span>
            <span style="display:flex;gap:3px">
              <button type="button" id="bAlfSxMinus" style="padding:1px 6px;font-size:10px">－</button>
              <button type="button" id="bAlfSxPlus" style="padding:1px 6px;font-size:10px">＋</button>
            </span>
          </div>
          <input type="range" id="rngAlfSx" min="0.40" max="2.60" step="0.05" value="${curSx}" style="width:100%;margin-bottom:6px">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#cbd5e1;margin-bottom:2px">
            <span>Largo (Z): <b id="lblAlfSz">${curSz}x</b></span>
            <span style="display:flex;gap:3px">
              <button type="button" id="bAlfSzMinus" style="padding:1px 6px;font-size:10px">－</button>
              <button type="button" id="bAlfSzPlus" style="padding:1px 6px;font-size:10px">＋</button>
            </span>
          </div>
          <input type="range" id="rngAlfSz" min="0.40" max="2.60" step="0.05" value="${curSz}" style="width:100%">
        </div>`;
      }
    } else {
      html += `<div style="font-size:10px;color:#94a3b8;margin:4px 4px 3px 4px">➕ Agregar objeto en este punto:</div>
        <button class="ctx-item" data-add-prop="pc_estacion"><span>💻 Estación con Computadora</span><span>＋</span></button>
        <button class="ctx-item" data-add-prop="sofa"><span>🛋️ Sofá Lounge Ejecutivo</span><span>＋</span></button>
        <button class="ctx-item" data-add-prop="nevera"><span>🧊 Nevera Ejecutiva French-Door</span><span>＋</span></button>
        <button class="ctx-item" data-add-prop="basura"><span>🗑️ Pote de Basura Metálico</span><span>＋</span></button>
        <button class="ctx-item" data-add-prop="barra_luz_pared"><span>💡 Barra de Luz LED en Pared</span><span>＋</span></button>
        <button class="ctx-item" data-add-prop="ps5_mesa"><span>🎮 Consola PlayStation 5 + Mandos</span><span>＋</span></button>
        <button class="ctx-item" data-add-prop="servidor"><span>🖥️ Rack de Servidores</span><span>＋</span></button>
        <button class="ctx-item" data-add-prop="estante"><span>🗄️ Estantería Industrial</span><span>＋</span></button>
        <button class="ctx-item" data-add-prop="pacas"><span>💵 Mesa con Pacas de Billetes</span><span>＋</span></button>` + (MUNDO_LISTO ? mundoBotonesObjetos() : '');

      if (ocultosIds.length > 0) {
        html += `<div style="font-size:10px;color:#f0b942;margin:6px 4px 3px 4px">👁️ Objetos quitados (${ocultosIds.length}):</div>`;
        ocultosIds.slice(0, 4).forEach(oid => {
          const item = sceneObjectsRegistry[oid];
          html += `<button class="ctx-item" data-restaurar-obj="${esc(oid)}"><span>↩️ Mostrar ${esc(item.label)}</span><span>👁️</span></button>`;
        });
        html += `<button class="ctx-item" id="bRestaurarTodosCtx" style="border-color:#3ddc9766;color:#3ddc97;margin-top:4px"><span>🔄 Restaurar todos</span><span>✓</span></button>`;
      }
    }

    menu.innerHTML = html;
    const leftPx = Math.min( r.width - 285, Math.max(12, clientX - r.left) );
    const topPx  = Math.min( r.height - 340, Math.max(12, clientY - r.top) );
    menu.style.left = leftPx + 'px';
    menu.style.top  = topPx + 'px';
    menu.style.display = 'block';

    if ($('bCerrarCtx3D')) $('bCerrarCtx3D').onclick = () => { menu.style.display = 'none'; };
    if ($('inpCtxColorObj') && hitEntry) {
      let colorSnapSaved = false;
      $('inpCtxColorObj').oninput = ev => {
        if (!colorSnapSaved) {
          colorSnapSaved = true;
          guardarSnapshotUndo('Color de ' + hitEntry.label + ' restaurado');
        }
        aplicarColorAObjeto3D(hitEntry.id, ev.target.value, false);
      };
    }
    if ($('inpCtxColorPc') && hitEntry) {
      const pcId = 'pc_' + hitEntry.id.slice(9);
      let pcSnapSaved = false;
      $('inpCtxColorPc').oninput = ev => {
        if (!pcSnapSaved) {
          pcSnapSaved = true;
          guardarSnapshotUndo('Color de la computadora restaurado');
        }
        aplicarColorAObjeto3D(pcId, ev.target.value, false);
      };
    }
    if ($('ctxTvCanal')) {
      $('ctxTvCanal').onchange = ev => {
        ESC.canalTV = ev.target.value;
        ultimoCambioCanalTV = performance.now();
        actualizarVideoSmartTV(performance.now());
        guardarEscenaDB();
      };
    }
    if ($('ctxTvModo')) {
      $('ctxTvModo').onchange = ev => {
        ESC.modoAnimTV = ev.target.value;
        ultimoCambioCanalTV = performance.now();
        guardarEscenaDB();
      };
    }
    if ($('ctxTvMin')) {
      $('ctxTvMin').onchange = ev => {
        ESC.velocidadTVMinutos = Number(ev.target.value) || 1;
        ultimoCambioCanalTV = performance.now();
        guardarEscenaDB();
      };
    }
    if (hitEntry && hitEntry.id && hitEntry.id.indexOf('alfombra_') === 0) {
      const aplicarEscalaAlfombra = (nx, nz) => {
        const sx = Math.max(0.35, Math.min(3.0, Number(nx) || 1.0));
        const sz = Math.max(0.35, Math.min(3.0, Number(nz) || 1.0));
        hitEntry.obj.scale.set(sx, 1, sz);
        hitEntry.sizeW = (hitEntry.obj.userData.baseW || 2.55) * sx;
        hitEntry.sizeD = (hitEntry.obj.userData.baseD || 6.30) * sz;
        if (!ESC.escalaAlfombras) ESC.escalaAlfombras = {};
        ESC.escalaAlfombras[hitEntry.id] = { sx, sz };
        if ($('lblAlfSx')) $('lblAlfSx').textContent = sx.toFixed(2) + 'x';
        if ($('lblAlfSz')) $('lblAlfSz').textContent = sz.toFixed(2) + 'x';
        if ($('rngAlfSx')) $('rngAlfSx').value = String(sx);
        if ($('rngAlfSz')) $('rngAlfSz').value = String(sz);
        guardarEscenaDB();
      };
      if ($('rngAlfSx')) $('rngAlfSx').oninput = ev => aplicarEscalaAlfombra(ev.target.value, ($('rngAlfSz') && $('rngAlfSz').value) || hitEntry.obj.scale.z);
      if ($('rngAlfSz')) $('rngAlfSz').oninput = ev => aplicarEscalaAlfombra(($('rngAlfSx') && $('rngAlfSx').value) || hitEntry.obj.scale.x, ev.target.value);
      if ($('bAlfSxMinus')) $('bAlfSxMinus').onclick = () => aplicarEscalaAlfombra((hitEntry.obj.scale.x || 1) - 0.10, hitEntry.obj.scale.z || 1);
      if ($('bAlfSxPlus'))  $('bAlfSxPlus').onclick  = () => aplicarEscalaAlfombra((hitEntry.obj.scale.x || 1) + 0.10, hitEntry.obj.scale.z || 1);
      if ($('bAlfSzMinus')) $('bAlfSzMinus').onclick = () => aplicarEscalaAlfombra(hitEntry.obj.scale.x || 1, (hitEntry.obj.scale.z || 1) - 0.10);
      if ($('bAlfSzPlus'))  $('bAlfSzPlus').onclick  = () => aplicarEscalaAlfombra(hitEntry.obj.scale.x || 1, (hitEntry.obj.scale.z || 1) + 0.10);
    }
    menu.querySelectorAll('button[data-editar-obj]').forEach(b => {
      b.onclick = () => {
        const entry = sceneObjectsRegistry[b.dataset.editarObj];
        menu.style.display = 'none';
        if (entry && entry.obj) {
          iniciarPrevisualizacionObjeto3D(entry.obj, entry.id, entry.label, false);
        }
      };
    });
    menu.querySelectorAll('button[data-add-prop]').forEach(b => {
      b.onclick = () => {
        menu.style.display = 'none';
        crearMallaObjetoExtra3D(b.dataset.addProp, pt.x, pt.z, false);
      };
    });
    menu.querySelectorAll('button[data-restaurar-obj]').forEach(b => {
      b.onclick = () => {
        const idO = b.dataset.restaurarObj;
        if (ESC.objetosOcultos) delete ESC.objetosOcultos[idO];
        actualizarVisibilidadObjetosSala();
        guardarEscenaDB();
        menu.style.display = 'none';
        aviso('👁️ Objeto restaurado en la oficina');
      };
    });
    if ($('bRestaurarTodosCtx')) {
      $('bRestaurarTodosCtx').onclick = () => {
        ESC.objetosOcultos = {};
        actualizarVisibilidadObjetosSala();
        guardarEscenaDB();
        menu.style.display = 'none';
        aviso('🔄 Todos los objetos restaurados');
      };
    }
  }

  cv.addEventListener('dblclick', ev => {
    if ($('menuContextual3D')) $('menuContextual3D').style.display = 'none';
    if ($('menuVistasCam')) $('menuVistasCam').style.display = 'none';

    if (modoMundo === 'exterior') {
      const r = cv.getBoundingClientRect();
      const ndcX = ((ev.clientX - r.left) / r.width) * 2 - 1;
      const ndcY = -((ev.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera({ x: ndcX, y: ndcY }, camera);
      const hitB = raycaster.intersectObjects(clickableBuildingMeshes, false);
      if (hitB.length > 0 && hitB[0].object && hitB[0].object.userData.buildingId) {
        const bId = hitB[0].object.userData.buildingId;
        const ed = (ESC.edificiosExterior || []).find(x => x.id === bId);
        const bMesh = exteriorBuildingsGroup.children.find(ch => ch.userData && ch.userData.buildingId === bId);
        if (ed && bMesh && (!MUNDO_LISTO || puedeEditarMundo())) {
          iniciarPrevisualizacionObjeto3D(bMesh, ed.id, ed.nombre || 'Edificio Exterior', false, true, ed);
        }
      }
      return;
    }

    if (idEdificioActivo === 'ed_sede') {
      const hitAgId = raycastAgente3D(ev.clientX, ev.clientY);
      if (hitAgId && !ESC.agentesOcultos[hitAgId]) {
        sel = hitAgId;
        ESC.camara.seguirId = hitAgId;
        goalDist = 2.05;
        goalPitch = 0.15;
        editMode = false;
        if ($('bEditar')) {
          $('bEditar').textContent = '✎ Editar diseño';
          $('bEditar').classList.remove('p');
        }
        abrirPanelAgente(hitAgId);
        const ag = AG.find(x => x.id === hitAgId);
        if (ag) aviso('🎯 Cámara en primer plano siguiendo a ' + ag.nombre + ' · Personaliza su outfit y accesorios');
        return;
      }
    }

    const hitObj = raycastObjetoEscena3D(ev.clientX, ev.clientY);
    if (hitObj && hitObj.obj) {
      if (hitObj.id === 'pizarra_cali') {
        mostrarMenuContextual3D(ev.clientX, ev.clientY);
        return;
      }
      iniciarPrevisualizacionObjeto3D(hitObj.obj, hitObj.id, hitObj.label, false);
    }
  });

  window.addEventListener('mouseup', ev => {
    if (!pointerDown) return;
    pointerDown = false;
    if (!pointerMoved) {
      if ($('menuVistasCam') && !ev.target.closest('#menuVistasCam') && !ev.target.closest('#btnCamaraEsquina')) {
        $('menuVistasCam').style.display = 'none';
      }
      if ($('menuCancionesTop') && !ev.target.closest('#menuCancionesTop') && !ev.target.closest('#btnToggleMusica')) {
        $('menuCancionesTop').style.display = 'none';
      }
      if (estadoColocacion3D.activo && ev.button === 0) {
        estadoColocacion3D.siguiendoMouse = !estadoColocacion3D.siguiendoMouse;
        actualizarPosicionWidgetColocacion3D();
        if (!estadoColocacion3D.siguiendoMouse) {
          aviso('📌 Posicionado · Puedes rotarlo (🔄) o presionar el botón redondo Check (✓) para confirmar');
        }
        return;
      }
      if (ev.button === 2) {
        mostrarMenuContextual3D(ev.clientX, ev.clientY);
        return;
      }
      if ($('menuContextual3D')) $('menuContextual3D').style.display = 'none';

      const r = cv.getBoundingClientRect();
      const ndcX = ((ev.clientX - r.left) / r.width) * 2 - 1;
      const ndcY = -((ev.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera({ x: ndcX, y: ndcY }, camera);

      if (modoMundo === 'exterior') {
        if (modoColocarEnTerreno) {
          const hitT = raycaster.intersectObject(terrainGroundMesh, false);
          if (hitT.length > 0) {
            const pt = hitT[0].point;
            crearNuevoEdificioExterior(pt.x, pt.z);
            modoColocarEnTerreno = false;
            if ($('bModoColocarTerreno')) $('bModoColocarTerreno').classList.remove('act');
            return;
          }
        }
        const hitB = raycaster.intersectObjects(clickableBuildingMeshes, false);
        if (hitB.length > 0 && hitB[0].object && hitB[0].object.userData.buildingId) {
          entrarAEdificio(hitB[0].object.userData.buildingId);
          return;
        }
        return;
      }

      if (southWallGroup.visible) {
        const hitDoor = raycaster.intersectObjects(clickableDoorMeshes, false);
        if (hitDoor.length > 0) {
          cambiarModoMundo('exterior');
          return;
        }
      }
      if (catRig && catRig.root.visible) {
        const hitCat = raycaster.intersectObjects(catRig.root.children, true);
        if (hitCat.length > 0) {
          catRig.jumpTimer = 0.65;
          catRig.meowBubbleUntil = performance.now() + 3800;
          sonar('miau');
          aviso('🐱 Michi CALI: ¡Miau!');
          return;
        }
      }
      if (idEdificioActivo === 'ed_sede') {
        const hitId = raycastAgente3D(ev.clientX, ev.clientY);
        // El menú #panel solo cambia de agente si se hace clic sobre otro agente; jamás se cierra al hacer clic en el piso o rotar la cámara
        if (hitId && !ESC.agentesOcultos[hitId]) abrirPanelAgente(hitId);
      }
    }
  });

  cv.addEventListener('contextmenu', ev => ev.preventDefault());

  cv.addEventListener('wheel', ev => {
    ev.preventDefault();
    const factor = ev.deltaY > 0 ? 1.10 : 0.90;
    const escSala = Number(ESC.tamanoSala) || 1.35;
    const maxD = (modoMundo === 'exterior') ? 260.0 : (12.8 * escSala);
    goalDist = Math.max(1.6, Math.min(maxD, goalDist * factor));
  }, { passive: false });

  let touchX = 0, touchY = 0, touchMoved = false;
  let touchMode = 'none'; // 'one' | 'pinch'
  let pinchDist0 = 0, pinchMidX = 0, pinchMidY = 0;
  let longPressTimer = null;
  let lastTapTime = 0, lastTapX = 0, lastTapY = 0;

  cv.addEventListener('touchstart', ev => {
    clearTimeout(longPressTimer);
    if (ev.touches.length === 2) {
      touchMode = 'pinch';
      touchMoved = true;
      const t0 = ev.touches[0], t1 = ev.touches[1];
      pinchDist0 = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      pinchMidX = (t0.clientX + t1.clientX) * 0.5;
      pinchMidY = (t0.clientY + t1.clientY) * 0.5;
      return;
    }
    const t = ev.touches[0];
    if (!t) return;
    touchMode = 'one';
    const r = cv.getBoundingClientRect();
    const sx = (t.clientX - r.left) * W / r.width;
    const sy = (t.clientY - r.top) * H / r.height;
    if (ruedaAbierta) {
      aplicarSeleccionRueda(pickRuedaQ(sx, sy));
      return;
    }
    touchX = t.clientX; touchY = t.clientY; touchMoved = false;
    const startClientX = t.clientX, startClientY = t.clientY;
    // Tap prolongado (460ms) abre el menú contextual 3D (equivalente a clic derecho en móvil)
    longPressTimer = setTimeout(() => {
      if (!touchMoved && touchMode === 'one' && !estadoColocacion3D.activo) {
        touchMoved = true;
        mostrarMenuContextual3D(startClientX, startClientY);
      }
    }, 460);
  }, { passive: true });

  cv.addEventListener('touchmove', ev => {
    if (ev.touches.length === 2) {
      clearTimeout(longPressTimer);
      touchMode = 'pinch';
      touchMoved = true;
      const t0 = ev.touches[0], t1 = ev.touches[1];
      const curDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const curMidX = (t0.clientX + t1.clientX) * 0.5;
      const curMidY = (t0.clientY + t1.clientY) * 0.5;

      if (pinchDist0 > 12 && curDist > 12) {
        const scale = pinchDist0 / curDist;
        const escSala = Number(ESC.tamanoSala) || 1.35;
        const maxD = (modoMundo === 'exterior') ? 260.0 : (12.8 * escSala);
        goalDist = Math.max(1.6, Math.min(maxD, goalDist * scale));
      }
      pinchDist0 = curDist;

      // Paneo suave a 2 dedos
      const dx = curMidX - pinchMidX;
      const dy = curMidY - pinchMidY;
      pinchMidX = curMidX;
      pinchMidY = curMidY;
      ESC.camara.seguirId = null;
      const panSpeed = Math.max(0.008, camDist * 0.0014);
      const rightX = Math.cos(camYaw), rightZ = -Math.sin(camYaw);
      const fwdX = -Math.sin(camYaw), fwdZ = -Math.cos(camYaw);
      camGoalTarget.x += (-dx * rightX + dy * fwdX) * panSpeed;
      camGoalTarget.z += (-dx * rightZ + dy * fwdZ) * panSpeed;
      const escSala = Number(ESC.tamanoSala) || 1.35;
      const limX = (modoMundo === 'exterior') ? 220 : 8.0 * escSala;
      const limZ = (modoMundo === 'exterior') ? 220 : 6.6 * escSala;
      camGoalTarget.x = Math.max(-limX, Math.min(limX, camGoalTarget.x));
      camGoalTarget.z = Math.max(-limZ, Math.min(limZ, camGoalTarget.z));
      return;
    }

    const t = ev.touches[0];
    if (!t || touchMode !== 'one') return;
    const dx = t.clientX - touchX, dy = t.clientY - touchY;
    if (Math.hypot(dx, dy) > 6) {
      touchMoved = true;
      clearTimeout(longPressTimer);
    }
    touchX = t.clientX; touchY = t.clientY;

    // Si estamos colocando/moviendo un objeto 3D en móvil, 1 dedo arrastra el objeto sobre el piso/pared
    if (estadoColocacion3D.activo && estadoColocacion3D.obj) {
      estadoColocacion3D.siguiendoMouse = false;
      moverObjetoEnColocacionPorClientXY(t.clientX, t.clientY);
      return;
    }

    goalYaw -= dx * 0.0065;
    const maxPitch = (modoMundo === 'exterior' || vistaCamara === 'cenital') ? 1.48 : 1.28;
    goalPitch = Math.max(0.06, Math.min(maxPitch, goalPitch + dy * 0.0055));
  }, { passive: true });

  cv.addEventListener('touchend', ev => {
    clearTimeout(longPressTimer);
    if (ev.touches.length === 0) {
      if (!touchMoved && touchMode === 'one' && ev.changedTouches && ev.changedTouches[0]) {
        const t = ev.changedTouches[0];
        const nowTap = performance.now();
        // Doble tap rápido (< 300ms) abre #menuContextual3D o edita objeto
        if (nowTap - lastTapTime < 300 && Math.hypot(t.clientX - lastTapX, t.clientY - lastTapY) < 28) {
          lastTapTime = 0;
          mostrarMenuContextual3D(t.clientX, t.clientY);
          touchMode = 'none';
          return;
        }
        lastTapTime = nowTap;
        lastTapX = t.clientX;
        lastTapY = t.clientY;

        if (estadoColocacion3D.activo && estadoColocacion3D.obj) {
          estadoColocacion3D.siguiendoMouse = false;
          moverObjetoEnColocacionPorClientXY(t.clientX, t.clientY);
          return;
        }
        if ($('menuContextual3D')) $('menuContextual3D').style.display = 'none';
        const hitId = raycastAgente3D(t.clientX, t.clientY);
        if (hitId && !ESC.agentesOcultos[hitId]) {
          abrirPanelAgente(hitId);
        }
      }
      touchMode = 'none';
    }
  });

  $('mini').addEventListener('click', ev => {
    if (modoMundo === 'exterior') { mundoClickMini(ev); return; }
    const r = $('mini').getBoundingClientRect();
    const mx = (ev.clientX - r.left) / r.width;
    const my = (ev.clientY - r.top) / r.height;
    let best = null, bd = 1e9;
    AG.forEach(a => {
      const d = Math.hypot(a.rx - mx, a.ry - my);
      if (d < 0.16 && d < bd) { bd = d; best = a; }
    });
    if (best) {
      ESC.camara.seguirId = best.id;
      goalDist = 3.6;
      goalPitch = 0.24;
      abrirPanelAgente(best.id);
    } else {
      resetCamera3D();
    }
  });

  function aplicarSeleccionRueda(idElegido) {
    ruedaAbierta = false;
    $('bRueda').classList.remove('act');
    if (!idElegido) return;
    sonar('rueda');
    if (idElegido === '__general__') {
      resetCamera3D();
      aviso('Cámara 3D: Vista general del loft');
    } else {
      ESC.camara.seguirId = idElegido;
      goalDist = 3.5;
      goalPitch = 0.23;
      abrirPanelAgente(idElegido);
    }
    guardarEscenaDB();
  }

  window.addEventListener('keydown', ev => {
    if ((ev.ctrlKey || ev.metaKey) && (ev.key === 'z' || ev.key === 'Z') && !ev.shiftKey) {
      if (ev.target && ['INPUT', 'TEXTAREA'].includes(ev.target.tagName)) return;
      ev.preventDefault();
      deshacerUltimaAccion();
      return;
    }
    // Ctrl+Shift+Z (o Ctrl+Y): lo contrario a deshacer
    if ((ev.ctrlKey || ev.metaKey) && (((ev.key === 'z' || ev.key === 'Z') && ev.shiftKey) || ev.key === 'y' || ev.key === 'Y')) {
      if (ev.target && ['INPUT', 'TEXTAREA'].includes(ev.target.tagName)) return;
      ev.preventDefault();
      rehacerUltimaAccion();
      return;
    }
    if (ev.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(ev.target.tagName)) return;
    keysDown[ev.key.toLowerCase()] = true;
    if ((ev.key === 'q' || ev.key === 'Q') && !ruedaAbierta) {
      ruedaAbierta = true;
      $('bRueda').classList.add('act');
      sonar('rueda');
    } else if ((ev.key === 'r' || ev.key === 'R') && estadoColocacion3D.activo) {
      rotarObjetoEnPrevisualizacion();
    } else if ((ev.key === 'Enter') && estadoColocacion3D.activo) {
      finalizarPrevisualizacionObjeto3D(true);
    } else if ((ev.key === 'Delete' || ev.key === 'Backspace') && estadoColocacion3D.activo) {
      eliminarObjetoEnPrevisualizacion();
    } else if (ev.key === 'h' || ev.key === 'H') {
      toggleMenusOnlyHUD();
    } else if (ev.key === 'v' || ev.key === 'V') {
      toggleVistaSinNada();
    } else if (ev.key === 'Escape') {
      if (estadoColocacion3D.activo) {
        finalizarPrevisualizacionObjeto3D(false);
        return;
      }
      if ($('modalPlantillasOficina')) $('modalPlantillasOficina').style.display = 'none';
      ruedaAbierta = false;
      $('bRueda').classList.remove('act');
      $('modalExp').style.display = 'none';
      if ($('menuContextual3D')) $('menuContextual3D').style.display = 'none';
      if (vistaCamara === 'cine_dinamico') salirModoCine();
    }
  });

  window.addEventListener('keyup', ev => {
    keysDown[ev.key.toLowerCase()] = false;
    if ((ev.key === 'q' || ev.key === 'Q') && ruedaAbierta) {
      aplicarSeleccionRueda(ruedaHover || '__general__');
    }
  });
