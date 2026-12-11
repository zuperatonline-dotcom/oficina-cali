// Barra superior, móvil, sonido, vistas, cine y clips.
  /* ---------- Botones de la Barra Superior y Órdenes 3D ---------- */
  $('bRueda').onclick = () => {
    ruedaAbierta = !ruedaAbierta;
    $('bRueda').classList.toggle('act', ruedaAbierta);
    sonar('rueda');
  };
  $('bZoomIn').onclick = () => { goalDist = Math.max(2.2, goalDist - 1.1); };
  $('bZoomOut').onclick = () => { goalDist = Math.min(11.5, goalDist + 1.1); };

  if ($('bUndo')) {
    $('bUndo').onclick = () => deshacerUltimaAccion();
    if ($('bRedo')) $('bRedo').onclick = () => rehacerUltimaAccion();
  }

  $('bEditar').onclick = () => {
    if (MUNDO_LISTO && !editMode && !puedeEditarMundo()) { aviso('🔒 Edición bloqueada (modo solo ver o visitante)'); return; }
    editMode = !editMode;
    $('bEditar').textContent = editMode ? '✓ Salir de edición' : '✎ Editar diseño';
    $('bEditar').classList.toggle('p', editMode);
    if ($('bReset')) $('bReset').style.display = editMode ? '' : 'none';
    setTimeout(ajustarPosicionBarraSim, 20);
    if (editMode) abrirPanelEdicion();
    else $('panel').style.display = 'none';
  };

  function actualizarSelectSimulador() {
    const s = $('simAgente');
    if (!s) return;
    const prev = s.value;
    s.innerHTML = AG.map(a => `<option value="${esc(a.id)}">${esc(a.nombre)}</option>`).join('');
    if (prev && AG.some(a => a.id === prev)) s.value = prev;
  }


  /* ---------- Móvil: menú ☰, hojas plegables y orden de botones (Android / iPhone) ---------- */
  (function iniciarUIMovil() {
    const mq = window.matchMedia('(max-width: 820px), (pointer: coarse) and (max-width: 1024px)');
    const btnMenu = $('btnMenuMovil'), btns = document.querySelector('.btns'), bucle = $('btnModoBucleMusica'), esquina = $('topCornerControls');
    if (!btnMenu || !btns || !esquina) return;
    const cerrarMenu = () => { document.body.classList.remove('menu-movil'); btnMenu.setAttribute('aria-expanded', 'false'); };
    const ubicar = () => {
      if (mq.matches) { if (bucle && bucle.parentNode !== btns) btns.appendChild(bucle); }      // el botón 🔁 vive dentro del menú ☰
      else { cerrarMenu(); if (bucle && bucle.parentNode !== esquina) esquina.appendChild(bucle); }
    };
    ubicar();
    (mq.addEventListener ? mq.addEventListener('change', ubicar) : mq.addListener(ubicar));
    btnMenu.addEventListener('click', ev => {
      ev.stopPropagation();
      const abrir = !document.body.classList.contains('menu-movil');
      document.body.classList.toggle('menu-movil', abrir);
      btnMenu.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    });
    // Tras elegir una opción el menú se cierra (menos zoom y deshacer/rehacer, que se usan seguido)
    const quedanAbiertos = ['bZoomIn', 'bZoomOut', 'bUndo', 'bRedo', 'btnModoBucleMusica'];
    btns.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (b && mq.matches && quedanAbiertos.indexOf(b.id) === -1) setTimeout(cerrarMenu, 60);
    });
    // Tocar la escena 3D o abrir otro panel también cierra el menú
    ['touchstart', 'mousedown'].forEach(n => $('c').addEventListener(n, cerrarMenu, { passive: true }));
    window.addEventListener('keydown', ev => { if (ev.key === 'Escape') cerrarMenu(); });
    // Tocar la barra superior de una hoja la pliega / despliega (deja a la vista el 3D)
    document.addEventListener('click', ev => {
      const h = ev.target.closest && ev.target.closest('.sheet-drag-handle');
      if (!h || !mq.matches) return;
      const hoja = h.parentElement;
      if (hoja) hoja.classList.toggle('colapsado');
    });
    // Al abrir una hoja nueva se muestra desplegada
    const mo = new MutationObserver(ms => ms.forEach(m => {
      const t = m.target;
      if (t.style.display === 'none') t.classList.remove('colapsado');
    }));
    ['panel', 'panelEquipoVis', 'panelExteriorBuilder', 'panelVida'].forEach(id => { const e = $(id); if (e) mo.observe(e, { attributes: true, attributeFilter: ['style'] }); });
  })();

  $('bSimular').onclick = () => {
    if (modoMundo === 'exterior' || idEdificioActivo !== 'ed_sede') return;
    const bs = $('barraSim');
    const vis = bs.style.display !== 'none';
    bs.style.display = vis ? 'none' : 'flex';
    $('bSimular').classList.toggle('act', !vis);
    if (!vis) ajustarPosicionBarraSim();
  };

  document.querySelectorAll('#barraSim button[data-sim]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = $('simAgente').value;
      const a = AG.find(x => x.id === id);
      if (!a) return;
      const accion = btn.dataset.sim;
      if (accion === 'mision') {
        a.progreso = 100; a._celebSinEspera = true;
        iniciarCaminata3D(a, 'esperando', true, false);
      } else {
        if (accion === 'trabajando' && (a.progreso || 0) === 0) a.progreso = 65;
        if (accion === 'trabajando' && a.tarea === 'Sin construir') a.tarea = '[demo] Procesando lote';
        iniciarCaminata3D(a, accion, false, false);
      }
      actualizarHUD();
    });
  });

  $('bSimTodos').onclick = () => {
    if (modoMundo !== 'interior' || idEdificioActivo !== 'ed_sede') {
      entrarAEdificio('ed_sede');
    }
    const tareasDemo = [
      'Renderizando corte final 9:16 con CTA',
      'Calculando ROAS y ranking de creativos',
      'Evaluando reglas de cierre nocturno',
      'Montando 4 conjuntos en borrador',
      'Cola de webhooks Sendy verificada',
      'Analizando 12 ofertas candidatas'
    ];
    AG.forEach((a, i) => {
      if (ESC.agentesOcultos && ESC.agentesOcultos[a.id]) return;
      if (ESC.objetosOcultos && ESC.objetosOcultos['estacion_' + a.id]) {
        delete ESC.objetosOcultos['estacion_' + a.id];
      }
      a.tarea = '[demo] ' + tareasDemo[i % tareasDemo.length];
      a.progreso = Math.max(45, Number(a.progreso) || (50 + ((i * 8) % 45)));
      a.misionBebida = null;
      a.acariciandoGatoTimer = 0;
      a.accionNeveraTimer = 0;
      a.accionBasuraTimer = 0;
      a.viendoCelular = false;
      a.estado = 'trabajando';
      a.estadoVista = 'trabajando';
      iniciarCaminata3D(a, 'trabajando', false, false);
    });
    actualizarVisibilidadObjetosSala();
    actualizarHUD();
    aviso('▶ ¡Equipo activado! Todos los agentes van hacia sus estaciones a trabajar');
  };

  if ($('bSimNevera')) {
    $('bSimNevera').onclick = () => {
      const id = ($('simAgente') && $('simAgente').value) || sel || (AG[0] && AG[0].id);
      const a = AG.find(x => x.id === id) || AG[0];
      if (!a) return;
      iniciarIdaANeveraOBasura(a, 'ir_nevera_sacar', true);
      aviso('🧊 ' + a.nombre + ' va hacia la nevera ejecutiva');
    };
  }
  if ($('bSimBasura')) {
    $('bSimBasura').onclick = () => {
      const id = ($('simAgente') && $('simAgente').value) || sel || (AG[0] && AG[0].id);
      const a = AG.find(x => x.id === id) || AG[0];
      if (!a) return;
      iniciarIdaANeveraOBasura(a, 'ir_basura_botar', true);
      aviso('🗑️ ' + a.nombre + ' va a botar algo en la papelera');
    };
  }
  if ($('bSimGato')) {
    $('bSimGato').onclick = () => {
      const id = ($('simAgente') && $('simAgente').value) || sel || (AG[0] && AG[0].id);
      const a = AG.find(x => x.id === id) || AG[0];
      if (!a) return;
      ordenarAcariciarGato(a);
      aviso('🐱 ' + a.nombre + ' va a acariciar a Michi CALI');
    };
  }
  window.addEventListener('resize', ajustarPosicionBarraSim);

  /* ---------- Controles de Sonido, Música (10 Canciones), Bucle, Charla en Mesa y Cine con Cortes Épicos ---------- */
  if ($('btnToggleSonido')) {
    $('btnToggleSonido').onclick = () => {
      ESC.efectos.sonido = !ESC.efectos.sonido;
      $('btnToggleSonido').classList.toggle('act-mode', !!ESC.efectos.sonido);
      $('btnToggleSonido').textContent = ESC.efectos.sonido ? '🔊' : '🔇';
      guardarEscenaDB();
      aviso(ESC.efectos.sonido ? '🔊 Sonido activado' : '🔇 Sonido silenciado');
    };
  }
  function abrirMenuCancionesTop(ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    const m = $('menuCancionesTop');
    const b = $('btnToggleMusica');
    if (!m || !b) return;
    if ($('menuVistasCam')) $('menuVistasCam').style.display = 'none';
    const vis = m.style.display === 'block';
    if (vis) {
      m.style.display = 'none';
      return;
    }
    const r = b.getBoundingClientRect();
    const wrapR = $('wrap').getBoundingClientRect();
    m.style.left = Math.max(10, r.left - wrapR.left) + 'px';
    m.style.top  = (r.bottom - wrapR.top + 6) + 'px';
    m.style.display = 'block';
  }

  if ($('btnToggleMusica')) {
    // Clic izquierdo: prende o apaga la música
    $('btnToggleMusica').onclick = () => {
      musicaActiva = !musicaActiva;
      if (musicaActiva && !ESC.efectos.sonido) {
        ESC.efectos.sonido = true;
        if ($('btnToggleSonido')) {
          $('btnToggleSonido').classList.add('act-mode');
          $('btnToggleSonido').textContent = '🔊';
        }
      }
      $('btnToggleMusica').classList.toggle('act-mode', musicaActiva);
      pasoSecuenciador = 0;
      reiniciarTimerMusicaStock();
      const trk = CANCIONES_STOCK_10[cancionActualIdx] || CANCIONES_STOCK_10[0];
      aviso(musicaActiva ? ('🎵 Reproduciendo: ' + trk.nombre) : '⏸️ Música pausada');
    };
    // Clic derecho (contextmenu): despliega el menú flotante con las 10 canciones de ~3 minutos
    $('btnToggleMusica').addEventListener('contextmenu', abrirMenuCancionesTop);
  }
  if ($('menuCancionesTop')) {
    $('menuCancionesTop').querySelectorAll('.v-item').forEach(btn => {
      btn.onclick = ev => {
        ev.stopPropagation();
        $('menuCancionesTop').style.display = 'none';
        seleccionarCancionEstudio(Number(btn.dataset.trackIdx) || 0, false);
      };
    });
  }
  if ($('btnModoBucleMusica')) {
    $('btnModoBucleMusica').onclick = () => {
      musicaBucleUna = !musicaBucleUna;
      $('btnModoBucleMusica').classList.toggle('act-mode', musicaBucleUna);
      $('btnModoBucleMusica').textContent = musicaBucleUna ? '🔂' : '🔁';
      aviso(musicaBucleUna ? '🔂 Bucle: Repetir la misma canción' : '🔁 Bucle: Reproducir las 10 canciones una tras otra');
    };
  }
  if ($('selCancionTop')) {
    $('selCancionTop').onchange = ev => {
      seleccionarCancionEstudio(Number(ev.target.value) || 0, false);
    };
  }

  if ($('bSimCharla')) {
    $('bSimCharla').onclick = () => {
      AG.forEach((a, i) => {
        if (i < 4) iniciarCaminata3D(a, 'esperando', false, false);
      });
      charlaMesaActiva.until = 0;
      camGoalTarget.set(0, 1.25, 1.45);
      goalDist = 4.6;
      goalPitch = 0.24;
      aviso('💬 Agentes reuniéndose en la mesa táctica para conversar en vivo');
    };
  }

  function toggleMenusOnlyHUD() {
    document.body.classList.remove('vista-limpia-total');
    if ($('btnVistaSinNada')) $('btnVistaSinNada').classList.remove('act-mode');
    const oculto = document.body.classList.toggle('menus-ocultos');
    const btn = $('btnPerillaHUD');
    if (btn) btn.classList.toggle('act-mode', oculto);
    aviso(oculto ? '⚙️ Botones ocultos (nombres de agentes visibles)' : '⚙️ Botones y controles visibles');
  }

  function toggleVistaSinNada() {
    document.body.classList.remove('menus-ocultos');
    if ($('btnPerillaHUD')) $('btnPerillaHUD').classList.remove('act-mode');
    const sinNada = document.body.classList.toggle('vista-limpia-total');
    const btn = $('btnVistaSinNada');
    if (btn) btn.classList.toggle('act-mode', sinNada);
  }

  if ($('btnPerillaHUD')) $('btnPerillaHUD').onclick = toggleMenusOnlyHUD;
  if ($('btnVistaSinNada')) $('btnVistaSinNada').onclick = toggleVistaSinNada;

  if ($('bToggleColumnas')) {
    $('bToggleColumnas').onclick = () => {
      ESC.efectos.mostrarColumnas = (ESC.efectos.mostrarColumnas === false) ? true : false;
      actualizarVisibilidadColumnasOficina();
      guardarEscenaDB();
    };
  }
  if ($('chkVisColumnas')) {
    $('chkVisColumnas').onchange = ev => {
      ESC.efectos.mostrarColumnas = ev.target.checked;
      actualizarVisibilidadColumnasOficina();
      guardarEscenaDB();
    };
  }
  if ($('selModoEtiquetaEq')) {
    $('selModoEtiquetaEq').onchange = ev => {
      ESC.modoEtiquetaAgentes = ev.target.value;
      guardarEscenaDB();
    };
  }
  if ($('selRazaGatoEq')) {
    $('selRazaGatoEq').onchange = ev => {
      aplicarRazaGato3D(ev.target.value);
      sonar('miau');
      guardarEscenaDB();
    };
  }

  if ($('bEquipoVis')) {
    $('bEquipoVis').onclick = () => {
      const p = $('panelEquipoVis');
      const vis = p.style.display === 'block';
      if (!vis) cerrarPanelesDerechosExcepto('panelEquipoVis');
      p.style.display = vis ? 'none' : 'block';
      actualizarBotonEquipoVis();
    };
  }
  if ($('bCerrarEqVis')) {
    $('bCerrarEqVis').onclick = () => { $('panelEquipoVis').style.display = 'none'; };
  }
  if ($('bMostrarTodosAg')) {
    $('bMostrarTodosAg').onclick = () => {
      ESC.agentesOcultos = {};
      actualizarBotonEquipoVis();
      guardarEscenaDB();
      aviso('👁️ Todos los agentes visibles en la sala 3D');
    };
  }
  if ($('bOcultarTodosAg')) {
    $('bOcultarTodosAg').onclick = () => {
      AG.forEach(a => { ESC.agentesOcultos[a.id] = true; });
      actualizarBotonEquipoVis();
      guardarEscenaDB();
      aviso('🚫 Agentes ocultos de la visualización');
    };
  }
  if ($('chkVisJefe')) {
    $('chkVisJefe').onchange = ev => {
      ESC.efectos.mostrarJefe = ev.target.checked;
      guardarEscenaDB();
    };
  }
  if ($('chkVisGato')) {
    $('chkVisGato').onchange = ev => {
      ESC.efectos.mostrarGato = ev.target.checked;
      guardarEscenaDB();
    };
  }

  if ($('bPuertaExterior')) {
    $('bPuertaExterior').onclick = () => {
      cambiarModoMundo(modoMundo === 'interior' ? 'exterior' : 'interior');
    };
  }
  if ($('bVolverInterior')) {
    $('bVolverInterior').onclick = () => entrarAEdificio('ed_sede');
    if ($('bCerrarExt')) $('bCerrarExt').onclick = () => { $('panelExteriorBuilder').style.display = 'none'; };
  }

  function crearNuevoEdificioExterior(posX, posZ) {
    if (MUNDO_LISTO && !puedeEditarMundo()) { aviso('🔒 Edición bloqueada'); return; }
    const nombre = ($('extNombre') && $('extNombre').value.trim()) || '';
    const tipo = ($('extTipo') && $('extTipo').value) || 'torre';
    const pisos = Math.max(1, Math.min(12, Number($('extPisos') && $('extPisos').value) || 3));
    const color = ($('extColor') && $('extColor').value) || '#35d6ff';

    let x = posX !== undefined ? Math.round(posX) : 28;
    let z = posZ !== undefined ? Math.round(posZ) : -24;
    const nuevo = {
      id: 'ed_' + Date.now().toString(36),
      nombre, tipo, pisos, color, x, z, rotY: 0
    };
    if (!ESC.edificiosExterior) ESC.edificiosExterior = [];
    ESC.edificiosExterior.push(nuevo);
    reconstruirEdificiosExterior();
    const bMesh = exteriorBuildingsGroup.children.find(ch => ch.userData && ch.userData.buildingId === nuevo.id);
    if (bMesh) {
      iniciarPrevisualizacionObjeto3D(bMesh, nuevo.id, nuevo.nombre || ('Edificio (' + tipo.toUpperCase() + ')'), true, true, nuevo);
    }
  }

  if ($('bAddEdificioAuto')) {
    $('bAddEdificioAuto').onclick = () => crearNuevoEdificioExterior();
  }
  if ($('bModoColocarTerreno')) {
    $('bModoColocarTerreno').onclick = () => crearNuevoEdificioExterior();
  }

  // Modo Cinematográfico Épico con Cortes de Cámara Directos de Película y paneos suaves sin movimientos bruscos
  const OBSTACULOS_BASE_IDS = [{ id: 'mesa_central' }, { id: 'mesa_billar' }, { id: 'mesa_centro_lounge' }];
  const CINE_SHOTS = [
    { nombre: 'CÁMARA 1/7 · Travelling Suave por Estaciones Izquierdas', fov: 38, dur: 7.5 },
    { nombre: 'CÁMARA 2/7 · Órbita Cinematográfica en Mesa Táctica Central', fov: 40, dur: 8.0 },
    { nombre: 'CÁMARA 3/7 · Plano Medio de Agente en Acción',           fov: 36, dur: 7.0 },
    { nombre: 'CÁMARA 4/7 · Detalle de Manos en Teclado & Bebidas',     fov: 34, dur: 6.5 },
    { nombre: 'CÁMARA 5/7 · Plano Heroico Smart TV 85" & PlayStation 5', fov: 42, dur: 7.5 },
    { nombre: 'CÁMARA 6/7 · Travelling Bajo Siguiendo a Michi CALI',    fov: 39, dur: 6.5 },
    { nombre: 'CÁMARA 7/7 · Gran Plano Maestro Panorámico del Loft',    fov: 50, dur: 8.0 }
  ];
  let ultimoCineShotAplicado = -1;

  function salirModoCine() {
    vistaCamara = 'libre';
    ultimoCineShotAplicado = -1;
    document.body.classList.remove('modo-cine');
    camera.fov = 46;
    camera.updateProjectionMatrix();
    if ($('selVistaCam')) $('selVistaCam').value = 'libre';
  }

  function aplicarVistaCamara(modo) {
    vistaCamara = modo;
    const escSala = Number(ESC.tamanoSala) || 1.35;
    if (modo === 'exterior') {
      document.body.classList.remove('modo-cine');
      camera.fov = 46; camera.updateProjectionMatrix();
      cambiarModoMundo('exterior');
      return;
    }
    if (modoMundo === 'exterior') {
      cambiarModoMundo('interior');
    }
    if (modo === 'cine_dinamico') {
      document.body.classList.add('modo-cine');
      cineShotTimer = 0;
      ultimoCineShotAplicado = -1;
      cineAutoDirector = true;
      if ($('bCineAuto')) $('bCineAuto').classList.add('act');
      aviso('🎬 Modo Cine Épico activado (cortes directos de cámara y paneos suaves)');
      return;
    }

    document.body.classList.remove('modo-cine');

    if (modo === 'completa') {
      camera.fov = 58;
      camera.updateProjectionMatrix();
      ESC.camara.seguirId = null;
      camGoalTarget.set(0, 1.15, -0.4);
      goalYaw = 0.0;
      goalPitch = 0.44;
      goalDist = 7.8 * escSala;
    } else if (modo === 'cenital') {
      camera.fov = 54;
      camera.updateProjectionMatrix();
      ESC.camara.seguirId = null;
      camGoalTarget.set(0, 0.5, 0.2);
      goalYaw = 0.0;
      goalPitch = 1.32;
      goalDist = 10.2 * escSala;
    } else if (modo === 'seguir') {
      camera.fov = 46;
      camera.updateProjectionMatrix();
      const targetId = sel || ($('simAgente') && $('simAgente').value) || (AG[0] && AG[0].id);
      if (targetId) {
        ESC.camara.seguirId = targetId;
        goalDist = 3.0;
        goalPitch = 0.20;
      }
    } else {
      camera.fov = 46;
      camera.updateProjectionMatrix();
      resetCamera3D();
    }
  }

  function actualizarEtiquetaBotonVista(modo) {
    const mapTxt = {
      libre: '🎥 Vista General ▾',
      completa: '🏢 Toda la Oficina ▾',
      cenital: '🦅 Vista Cenital ▾',
      seguir: '🎯 Seguir Agente ▾',
      cine_dinamico: '🎬 Cine Épico ▾',
      exterior: '🌆 Vista Exterior ▾'
    };
    if ($('bVistaGeneral')) $('bVistaGeneral').textContent = mapTxt[modo] || '🎥 Vista General ▾';
    if ($('selVistaCam')) $('selVistaCam').value = modo;
    if ($('menuVistasCam')) {
      $('menuVistasCam').querySelectorAll('.v-item').forEach(btn => {
        btn.classList.toggle('act', btn.dataset.vistaCam === modo);
      });
    }
  }

  function abrirMenuVistasCamara(ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    const m = $('menuVistasCam');
    const b = $('btnCamaraEsquina') || $('bVistaGeneral');
    if (!m || !b) return;
    if ($('menuCancionesTop')) $('menuCancionesTop').style.display = 'none';
    const vis = m.style.display === 'block';
    if (vis) {
      m.style.display = 'none';
      return;
    }
    const r = b.getBoundingClientRect();
    const wrapR = $('wrap').getBoundingClientRect();
    m.style.left = Math.max(10, r.left - wrapR.left) + 'px';
    m.style.top  = (r.bottom - wrapR.top + 6) + 'px';
    m.style.display = 'block';
  }

  if ($('btnCamaraEsquina')) {
    // Clic izquierdo: ejecuta inmediatamente la acción de centrar/restablecer la cámara a la vista general clásica de la oficina
    $('btnCamaraEsquina').onclick = ev => {
      if (ev) ev.stopPropagation();
      if ($('menuVistasCam')) $('menuVistasCam').style.display = 'none';
      salirModoCine();
      if (modoMundo === 'exterior') cambiarModoMundo('interior');
      resetCamera3D();
      actualizarEtiquetaBotonVista('libre');
      guardarEscenaDB();
      aviso('🎥 Cámara centrada en la vista general de la oficina');
    };
    // Clic derecho (contextmenu): despliega el menú flotante #menuVistasCam con todas las cámaras disponibles
    $('btnCamaraEsquina').addEventListener('contextmenu', ev => abrirMenuVistasCamara(ev));
  }
  if ($('menuVistasCam')) {
    $('menuVistasCam').querySelectorAll('.v-item').forEach(btn => {
      btn.onclick = ev => {
        ev.stopPropagation();
        const m = btn.dataset.vistaCam;
        $('menuVistasCam').style.display = 'none';
        actualizarEtiquetaBotonVista(m);
        aplicarVistaCamara(m);
      };
    });
  }
  if ($('selVistaCam')) {
    $('selVistaCam').onchange = ev => {
      actualizarEtiquetaBotonVista(ev.target.value);
      aplicarVistaCamara(ev.target.value);
    };
  }
  if ($('bCinePrev')) {
    $('bCinePrev').onclick = () => {
      cineShotIdx = (cineShotIdx - 1 + CINE_SHOTS.length) % CINE_SHOTS.length;
      cineShotTimer = 0;
      ultimoCineShotAplicado = -1;
    };
  }
  if ($('bCineNext')) {
    $('bCineNext').onclick = () => {
      cineShotIdx = (cineShotIdx + 1) % CINE_SHOTS.length;
      cineShotTimer = 0;
      ultimoCineShotAplicado = -1;
    };
  }
  if ($('bCineAuto')) {
    $('bCineAuto').onclick = () => {
      cineAutoDirector = !cineAutoDirector;
      $('bCineAuto').classList.toggle('act', cineAutoDirector);
    };
  }
  if ($('bCineSalir')) {
    $('bCineSalir').onclick = salirModoCine;
  }

  function actualizarDirectorCinematografico(dt, time) {
    if (vistaCamara !== 'cine_dinamico') return;

    const shot = CINE_SHOTS[cineShotIdx] || CINE_SHOTS[0];
    if ($('cineShotLabel')) $('cineShotLabel').textContent = '🎬 ' + shot.nombre;

    if (cineAutoDirector) {
      cineShotTimer += dt;
      if (cineShotTimer >= shot.dur) {
        cineShotTimer = 0;
        cineShotIdx = (cineShotIdx + 1) % CINE_SHOTS.length;
      }
    }

    const p = cineShotTimer / Math.max(1, shot.dur);
    const visAg = AG.filter(a => !ESC.agentesOcultos[a.id]);
    const esCorteNuevo = (ultimoCineShotAplicado !== cineShotIdx);

    if (cineShotIdx === 0) {
      camGoalTarget.set(-6.8, 1.10, -1.5 + p * 5.8);
      goalYaw = -1.12 + p * 0.14;
      goalPitch = 0.13;
      goalDist = 2.65;
    } else if (cineShotIdx === 1) {
      camGoalTarget.set(0, 1.15, 1.45);
      goalYaw = -0.55 + p * 0.75;
      goalPitch = 0.15;
      goalDist = 3.65;
    } else if (cineShotIdx === 2) {
      const movAg = visAg.find(a => a.caminando) || visAg[0] || AG[0];
      if (movAg) {
        camGoalTarget.set(movAg.wx, 1.38, movAg.wz);
        goalYaw = movAg.rotY + Math.PI * 0.82 + p * 0.22;
        goalPitch = 0.16;
        goalDist = 2.45;
      }
    } else if (cineShotIdx === 3) {
      const deskAg = visAg.find(a => a.pose === 'sentado') || visAg[0] || AG[0];
      if (deskAg) {
        camGoalTarget.set(deskAg.wx + (deskAg.wx < 0 ? -0.35 : 0.35), 0.92, deskAg.wz);
        goalYaw = (deskAg.wx < 0 ? 1.28 : -1.28) + p * 0.12;
        goalPitch = 0.17;
        goalDist = 1.75;
      }
    } else if (cineShotIdx === 4) {
      camGoalTarget.set(0, 1.85 + p * 0.55, -5.8);
      goalYaw = -0.15 + p * 0.30;
      goalPitch = 0.10;
      goalDist = 4.6 - p * 0.65;
    } else if (cineShotIdx === 5) {
      if (catRig && catRig.root.visible) {
        camGoalTarget.set(catRig.wx, 0.35, catRig.wz);
        goalYaw = catRig.rotY + 0.55 + p * 0.25;
        goalPitch = 0.12;
        goalDist = 2.15;
      } else {
        camGoalTarget.set(0, 1.2, 0);
        goalYaw = p * 0.4; goalPitch = 0.22; goalDist = 5.0;
      }
    } else {
      camGoalTarget.set(0, 1.25, -0.4);
      goalYaw = -0.32 + p * 0.64;
      goalPitch = 0.32;
      goalDist = 8.6;
    }

    // Al cambiar de cámara (corte cinematográfico directo), saltar limpiamente al nuevo encuadre sin barrido brusco intermedio
    if (esCorteNuevo) {
      ultimoCineShotAplicado = cineShotIdx;
      camera.fov = shot.fov;
      camera.updateProjectionMatrix();
      camYaw = goalYaw;
      camPitch = goalPitch;
      camDist = goalDist;
      camTarget.copy(camGoalTarget);
    }
  }

  function actualizarVisibilidadParedesInterior() {
    if (modoMundo !== 'interior') return;
    const mostrarTecho = (camera.position.y < 4.5 && vistaCamara !== 'cenital');
    ceilingMeshes.forEach(m => { m.visible = mostrarTecho; });
    southWallGroup.visible = true;
    northWallMeshes.forEach(m => { m.visible = true; });
    leftWallMeshes.forEach(m => { m.visible = true; });
    rightWallMeshes.forEach(m => { m.visible = true; });
  }

  /* ---------- Selector de los 17 Clips Mocap Mixamo: Actúa SOLO sobre el agente seleccionado (`sel`) ---------- */
  const selClipEl = $('simClipMixamo');
  if (selClipEl) {
    selClipEl.onchange = () => {
      const clipName = selClipEl.value;
      if (!clipName) return;
      const id = sel || ($('simAgente') && $('simAgente').value);
      if (!id) {
        aviso('👆 Haz clic primero sobre un agente en la sala para seleccionarlo');
        selClipEl.value = '';
        return;
      }
      const a = AG.find(x => x.id === id);
      const rig = charMeshes3D[id];
      if (!a || !rig) return;

      sel = id;
      if ($('simAgente')) $('simAgente').value = id;
      ESC.agentesOcultos[id] = false;
      actualizarBotonEquipoVis();
      a.caminando = false;
      a.rutaCola = [];
      a.stuckTimer = 0;
      rig.manualClipUntil = performance.now() + 9000;
      rig.queuedClip = null;

      if (clipName === 'Sit To Type' || clipName === 'Typing' || clipName === 'Type To Sit') {
        const dstT = destino3DDeAgente(Object.assign({}, a, { estadoVista: 'trabajando' }));
        a.wx = dstT.x; a.wz = dstT.z; a.rotY = dstT.rotY; a.pose = 'sentado';
      } else if (clipName === 'Sitting Sofa' || clipName === 'Sitting Idle' || clipName === 'Sitting Talking' || clipName === 'Stand To Sit') {
        const dstR = destino3DDeAgente(Object.assign({}, a, { estadoVista: 'reposo' }), false);
        a.wx = dstR.x; a.wz = dstR.z; a.rotY = dstR.rotY; a.pose = 'sentado_sofa';
      } else {
        if (a.pose === 'sentado' || a.pose === 'sentado_sofa') {
          const dstM = destino3DDeAgente(Object.assign({}, a, { estadoVista: 'esperando' }));
          a.wx = dstM.x; a.wz = dstM.z; a.rotY = dstM.rotY; a.pose = 'mesa';
        }
      }
      const nm = threeDToNorm(a.wx, a.wz);
      a.rx = nm.nx; a.ry = nm.ny;

      ESC.camara.seguirId = id;
      goalDist = 2.65;
      goalPitch = 0.20;
      rig.playClip(clipName, 0.20, 1.0);
      aviso('🎬 Reproduciendo "' + clipName + '" únicamente en ' + a.nombre);
      setTimeout(() => { selClipEl.value = ''; }, 350);
    };
  }

  const btnFBX = $('bCargarFBX');
  const inpFBX = $('inpFileFBX');
  if (btnFBX && inpFBX) {
    btnFBX.onclick = () => { inpFBX.click(); };
    inpFBX.onchange = ev => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const targetId = sel || ($('simAgente') && $('simAgente').value) || 'analista';
      const ag = AG.find(x => x.id === targetId) || AG[0];
      aviso('Procesando modelo 3D "' + file.name + '" para ' + ag.nombre + '…');
      const reader = new FileReader();
      reader.onload = e => {
        try {
          const buffer = e.target.result;
          const ext = file.name.toLowerCase().split('.').pop();
          const onModelParsed = loadedRoot => {
            const box = new THREE.Box3().setFromObject(loadedRoot);
            const sz = new THREE.Vector3();
            box.getSize(sz);
            if (sz.y > 0.01) {
              const s = 1.80 / sz.y;
              loadedRoot.scale.setScalar(s);
            }
            loadedRoot.traverse(obj => {
              if (obj.isBone && obj.name) {
                obj.name = obj.name.replace(/^mixamorig\d*:/, 'mixamorig_').replace(/:/g, '_');
              }
              if (obj.isMesh) {
                obj.castShadow = true;
                obj.receiveShadow = true;
                obj.frustumCulled = false;
                obj.userData.agentId = ag.id;
                clickableCharacterMeshes.push(obj);
              }
            });
            const oldRig = charMeshes3D[ag.id];
            if (oldRig) {
              oldRig.skinnedMeshes.forEach(m => { m.visible = false; });
              oldRig.root.add(loadedRoot);
              const newMixer = new THREE.AnimationMixer(loadedRoot);
              const cache = decodeMixamoPack();
              const charClips = cache.chars[oldRig.archetype || 'remy'].clips;
              const newActions = {};
              Object.keys(charClips).forEach(cName => {
                const act = newMixer.clipAction(charClips[cName]);
                if (cName === 'Sit To Type' || cName === 'Type To Sit' || cName === 'Stand To Sit' || cName === 'Start Walking' || cName === 'Stop Walking' || cName === 'Walking Turn 180' || cName === 'Walking Left Turn') {
                  act.setLoop(THREE.LoopOnce, 1);
                  act.clampWhenFinished = true;
                }
                newActions[cName] = act;
              });
              oldRig.mixer = newMixer;
              oldRig.actions = newActions;
              oldRig.currentClip = null;
              aplicarPoseEstacionariaMixamo(oldRig, ag.pose, false, ag);
              ESC.camara.seguirId = ag.id;
              goalDist = 3.2;
              aviso('✅ Modelo "' + file.name + '" integrado en ' + ag.nombre);
            }
          };

          if (ext === 'fbx' && THREE.FBXLoader) {
            const loader = new THREE.FBXLoader();
            onModelParsed(loader.parse(buffer, ''));
          } else if ((ext === 'glb' || ext === 'gltf') && THREE.GLTFLoader) {
            const loader = new THREE.GLTFLoader();
            loader.parse(buffer, '', gltf => onModelParsed(gltf.scene));
          } else {
            aviso('Formato no soportado; usa .fbx o .glb');
          }
        } catch (err) {
          aviso('Error al leer archivo 3D: ' + (err.message || err));
        }
      };
      reader.readAsArrayBuffer(file);
    };
  }
