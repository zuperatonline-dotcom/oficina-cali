// Misiones, HUD y paneles de agente y edición.
  /* ---------- Misiones: botón con contador + panel con las misiones en curso (desaparecen al completarse) ---------- */
  // Una misión es la tarea de un agente que sigue en marcha: trabajando, bloqueado o pendiente a medias (esperando con progreso < 100).
  let misionAbiertaId = null;   // misión desplegada en el panel (detalle completo)
  function listaMisiones() {
    const orden = { bloqueado: 0, trabajando: 1, esperando: 2 };
    return AG.filter(a => {
      const est = a.estado || '';
      const prog = Number(a.progreso) || 0;
      if (est === 'planeado' || est === 'reposo' || prog >= 100) return false;
      if (est === 'trabajando' || est === 'bloqueado') return true;
      return est === 'esperando' && prog > 0 && !!a.tarea && !/sin construir/i.test(a.tarea);
    }).sort((x, y) => (orden[x.estado] - orden[y.estado]) || ((Number(y.progreso) || 0) - (Number(x.progreso) || 0)));
  }
  function actualizarMisionesUI() {
    const btn = $('btnMisiones'), badge = $('badgeMisiones'), lista = $('listaMisiones');
    if (!btn || !badge || !lista) return;
    const ms = listaMisiones();
    const nx = Number(window.CLAUDE_ACTIVOS) || 0;   // sesiones y tareas de Claude trabajando (lo calcula pintarExtras en 13-estado-vivo.js)
    const total = ms.length + nx;
    badge.textContent = total > 99 ? '99+' : String(total);
    badge.style.display = total > 0 ? 'block' : 'none';
    btn.title = total > 0 ? ('Misiones en curso: ' + ms.length + (nx ? ' · Claude trabajando: ' + nx : '')) : 'Sin misiones pendientes';
    if ($('misTitulo')) $('misTitulo').textContent = '🎯 Misiones en curso (' + ms.length + ')';
    const fuente = $('misFuente');
    if (fuente) {
      const e = estadoDriveInfo.estado;
      fuente.className = 'mis-fuente' + (e === 'sin_permiso' || e === 'error' ? ' mal' : '');
      fuente.textContent = e === 'ok' ? ('Tareas programadas (Drive): conectado · ' + new Date(estadoDriveInfo.hora).toLocaleTimeString())
        : e === 'sin_permiso' ? 'Tareas programadas (Drive): falta permitir el conector de Google Drive para esta página'
        : e === 'error' ? 'Tareas programadas (Drive): no se pudo leer (' + estadoDriveInfo.code + ')'
        : e === 'sin_mcp' ? 'Tareas programadas (Drive): no disponible en esta vista' : 'Tareas programadas (Drive): conectando…';
    }
    const panel = $('panelMisiones');
    if (!panel || panel.style.display === 'none') return;     // solo se redibuja la lista si el panel está abierto
    if (ms.length === 0) { if (lista.dataset.h !== 'vacio') { lista.innerHTML = '<div class="mis-vacio">Sin misiones de los agentes de la sala ✓</div>'; lista.dataset.h = 'vacio'; } return; }
    const htmlNuevo = ms.map(a => {
      const prog = Math.max(0, Math.min(100, Number(a.progreso) || 0));
      const sinSenal = senalPerdida(a);
      const col = (sinSenal || a.estado === 'bloqueado') ? '#ef4444' : (a.estado === 'trabajando' ? '#facc15' : ESTCOL(a.estado));
      const abierta = misionAbiertaId === a.id;
      const pasos = Array.isArray(a.pasos) ? a.pasos : [];
      const evs = ((ES.eventos || []).filter(e => e.agente === a.id)).slice(0, 5);
      const hora = h => { const m = /T(\d\d:\d\d)/.exec(String(h || '')); return m ? m[1] : ''; };
      let det = '';
      if (abierta) {
        det = '<div class="mis-detalle">';
        if (pasos.length) {
          det += '<div class="mis-sec">Paso a paso</div>' + pasos.map(p => {
            const e = p.e || p.estado || 'pendiente';
            const ico = e === 'hecho' ? '✓' : (e === 'en_curso' ? '▶' : '○');
            return `<div class="mis-paso ${esc(e)}"><span class="pi">${ico}</span><span>${esc(p.t || p.texto || '')}${p.d ? ' · ' + esc(p.d) : ''}</span></div>`;
          }).join('');
        }
        const detalleVisible = sinSenal ? ('Sin señal desde hace ' + minutosSinSenal(a) + ' min') : a.detalle;
        if (detalleVisible) {
          det += `<div class="mis-sec">${sinSenal ? 'Estado' : 'Haciendo ahora'}</div><div class="mis-live"><span class="mis-pulso" style="background:${col}"></span>${esc(detalleVisible)}</div>`;
        }
        if (evs.length) {
          det += '<div class="mis-sec">Últimos eventos</div>' + evs.map(e => `<div class="mis-ev"><time>${esc(hora(e.hora))}</time>${esc(e.texto)}</div>`).join('');
        }
        if (!pasos.length && !evs.length && !detalleVisible) det += '<div class="mis-vacio" style="padding:6px 0">Aún no hay más detalle de esta misión.</div>';
        if (a.actualizado) det += `<div class="mis-sec">Actualizado</div><div style="font-size:11px;color:#c2c7d4">${esc(String(a.actualizado).replace('T', ' ').slice(0, 16))}</div>`;
        det += `<button type="button" class="mis-ir" data-ir="${esc(a.id)}">Ver agente</button></div>`;
      }
      return `<div class="mis-fila" data-ag="${esc(a.id)}">
        <div class="mis-titulo">${esc(a.tarea || 'Sin tarea')}</div>
        <div class="mis-quien"><span class="mis-dot" style="background:${esc(a.color || col)}"></span><b>${esc(a.nombre || a.id)}</b> · <span style="color:${col};font-weight:800">${sinSenal ? 'BLOQUEADO' : esc(String(a.estado).toUpperCase())}</span><span class="mis-flecha">${abierta ? '▾' : '▸'}</span></div>
        ${sinSenal ? `<div class="mis-tarea" style="color:#f87171;margin-top:2px">Sin señal desde hace ${minutosSinSenal(a)} min</div>` : ''}
        <div class="mis-bar"><div class="barra"><i style="width:${prog}%;background:${col}"></i></div><b style="color:${col}">${prog}%</b></div>
        ${det}
      </div>`;
    }).join('');
    // Solo se redibuja si cambió algo: si se reemplazara el contenido cada segundo, un clic podía perderse entre pulsar y soltar
    if (lista.dataset.h !== htmlNuevo) { lista.innerHTML = htmlNuevo; lista.dataset.h = htmlNuevo; }
  }
  (function iniciarBotonMisiones() {
    const btn = $('btnMisiones'), panel = $('panelMisiones');
    if (!btn || !panel) return;
    const abrir = abierto => {
      panel.style.display = abierto ? 'block' : 'none';
      btn.classList.toggle('abierto', abierto);
      btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      if (abierto) actualizarMisionesUI();
    };
    btn.onclick = ev => { ev.stopPropagation(); abrir(panel.style.display === 'none' || panel.style.display === ''); };
    if ($('bCerrarMisiones')) $('bCerrarMisiones').onclick = () => abrir(false);
    $('listaMisiones').addEventListener('click', ev => {
      const ir = ev.target.closest && ev.target.closest('[data-ir]');
      if (ir) { abrir(false); sel = ir.dataset.ir; abrirPanelAgente(ir.dataset.ir); return; }
      if (ev.target.closest && ev.target.closest('.mis-detalle')) return;      // clic dentro del detalle: no se pliega
      const fila = ev.target.closest && ev.target.closest('.mis-fila');
      if (!fila) return;
      misionAbiertaId = (misionAbiertaId === fila.dataset.ag) ? null : fila.dataset.ag;
      actualizarMisionesUI();
    });
    panel.addEventListener('mousedown', ev => ev.stopPropagation());
    document.addEventListener('mousedown', ev => { if (panel.style.display === 'block' && ev.target !== btn && !btn.contains(ev.target)) abrir(false); });
    window.addEventListener('keydown', ev => { if (ev.key === 'Escape' && panel.style.display === 'block') abrir(false); });
    setInterval(actualizarMisionesUI, 1000);
  })();

  function actualizarHUD() {
    $('titulo').innerHTML = `<span><b>CALI</b> · OFICINA DE OPERACIONES</span><span id="badgeEscena">00:00</span>`;
    const m = ES.caja_dia_usd;
    $('monto').textContent = (m === null || m === undefined)
      ? '$ —'
      : ('$' + Number(m).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 }));
    $('nota').textContent = (m === null || m === undefined)
      ? 'CAJA NETA DEL DÍA · aún sin dato real'
      : 'CAJA NETA DEL DÍA · cierre ' + (ES.actualizado || '').replace('T', ' ').slice(0, 16);
    $('nivel').textContent = 'NIVEL ' + (ES.nivel || 1);
    actualizarMisionesUI();

    const bloqueados = AG.filter(a => a.estado === 'bloqueado').length;
    const estEl = $('estrellas');
    if (bloqueados > 0) {
      let sHtml = '';
      for (let i = 1; i <= 6; i++) {
        sHtml += `<span class="${i <= bloqueados ? 'star-on' : 'star-off'}">★</span>`;
      }
      estEl.innerHTML = sHtml;
    } else {
      estEl.innerHTML = '';
    }

    const activos = AG.filter(a => a.estado !== 'planeado').length;
    const trabajando = AG.filter(a => a.estado === 'trabajando').length;
    const progMedio = AG.length ? Math.round(AG.reduce((acc, a) => acc + (Number(a.progreso) || 0), 0) / AG.length) : 0;
    const bs = $('barSalud'), bb = $('barBlindaje'), be = $('barEspecial');
    if (bs) bs.style.width = Math.max(15, Math.round((activos / Math.max(1, AG.length)) * 100)) + '%';
    if (bb) bb.style.width = Math.max(10, Math.round((trabajando / Math.max(1, AG.length)) * 100)) + '%';
    if (be) be.style.width = Math.max(10, progMedio) + '%';

    pintarEstadoPanel();
  }

  function bloqueEstado(a) {
    const evs = (ES.eventos || []).filter(e => e.agente === a.id).slice(0, 5)
      .map(e => `<div class="ev"><time>${esc(fecha(e.hora))}</time>${esc(e.texto)}</div>`).join('')
      || '<div class="ev">Sin eventos todavía</div>';
    const estV = (a.estado === 'esperando' && debeIrAReposoPorEspera(a)) ? 'reposo' : a.estado;
    return `<span class="pill" style="background:${ESTCOL(estV)}">${(a.aprende && estV === 'trabajando') ? 'APRENDIENDO' : (ESTTXT[estV] || esc(a.estado))}</span>
      <div style="margin-top:7px;font-weight:500">${esc(a.tarea)}</div>
      <div class="bar"><i style="width:${Math.max(0, Math.min(100, a.progreso || 0))}%"></i></div>
      <div style="font-size:10.5px;color:var(--sub);margin-bottom:4px">ÚLTIMOS EVENTOS</div>${evs}`;
  }

  function pintarEstadoPanel() {
    if (!sel || editMode) return;
    const a = AG.find(x => x.id === sel), el = $('pst');
    if (!a || !el) return;
    el.innerHTML = bloqueEstado(a);
  }

  function abrirPanelAgente(id) {
    const a = AG.find(x => x.id === id);
    if (!a) return;
    sel = id;
    if ($('simAgente')) $('simAgente').value = id;
    if (editMode) {
      editTab = 'agentes';
      abrirPanelEdicion();
      return;
    }
    const p = $('panel');
    const siguiendo = (ESC.camara.seguirId === a.id);
    cerrarPanelesDerechosExcepto('panel');
    const estaOculto = !!ESC.agentesOcultos[a.id];
    const varInfo = MIXAMO_VARIANTS[a.id] || MIXAMO_VARIANTS.editor;
    const apodoAg = a.apodo || APODOS_DEFAULT_CALI[a.id] || '';
    const rigActual = charMeshes3D[a.id];
    const esRobot = (rigActual && rigActual.archetype === 'alpha') || a.id === 'vigia';
    const curOutfit = a.outfitId || 'original_cali';
    const curCel = a.ubicacionCelular || 'bolsillo';
    let html = `<div class="sheet-drag-handle"></div><h2><span id="agPanelTitleSpan" style="color:${a.color}">${esc(a.nombre)}${apodoAg ? ` <small style="color:#f0b942">("${esc(apodoAg)}")</small>` : ''}</span>
      <span style="display:flex;gap:5px;align-items:center">
        <input type="color" id="inpColorDirectoAg" value="${esc(a.color || '#35d6ff')}" title="Cambiar color del agente y su computador en vivo" style="width:24px;height:22px;padding:0;border-radius:4px;cursor:pointer">
        <button id="bToggleVisAg" class="${estaOculto ? '' : 'act'}" style="font-size:10px;padding:3px 7px">${estaOculto ? '🚫 Oculto' : '👁️ Visible'}</button>
        <button id="bSeguirAg" class="${siguiendo ? 'act' : ''}" style="font-size:10.5px;padding:3px 8px">${siguiendo ? '🎯 Siguiendo' : '🎥 Seguir'}</button>
        <button id="bCerrarPanelX" title="Cerrar menú del personaje" style="background:rgba(239,68,68,0.18);border:1px solid rgba(239,68,68,0.55);color:#fca5a5;font-weight:800;font-size:12px;padding:2px 8px;border-radius:6px;cursor:pointer;line-height:1.2">✕</button>
      </span></h2>
      <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(53,214,255,0.25);border-radius:8px;padding:8px;margin-bottom:8px">
        <div style="font-size:10.5px;font-weight:700;color:#35d6ff;margin-bottom:5px">👔 Personalización Exclusiva de ${esc(a.nombre)}</div>
        <div class="grid2">
          <div><label style="margin-top:2px">Nombre</label><input id="inpCardNombre" value="${esc(a.nombre)}"></div>
          <div><label style="margin-top:2px">Apodo</label><input id="inpCardApodo" value="${esc(apodoAg)}"></div>
        </div>
        <label style="margin-top:5px">Outfit / Vestimenta 3D (10 Estilos · Incluye 3 Raperos Millonarios)</label>
        <select id="selCardOutfit">
          ${Object.entries(OUTFITS_CATALOGO_3D).map(([k, o]) => `<option value="${esc(k)}" ${curOutfit === k ? 'selected' : ''}>${esc(o.nombre)}</option>`).join('')}
        </select>
        <div class="grid3" style="margin-top:5px">
          <div><label style="margin-top:0">Color Ropa Sup.</label><input type="color" id="inpCardColTop" value="${esc(a.colorTop || '#ffffff')}"></div>
          <div><label style="margin-top:0">Color Pantalón</label><input type="color" id="inpCardColBot" value="${esc(a.colorBottom || '#1e293b')}"></div>
          <div><label style="margin-top:0">Color de Piel</label><input type="color" id="inpCardColPiel" value="${esc(a.colorPiel || '#ffffff')}"></div>
        </div>
        ${esRobot ? `<label style="margin-top:5px">🤖 Estructura de Robot 3D</label>
        <select id="selEstiloRobotCard">
          <option value="mecha_pesado" ${(a.estiloRobot || ESC.estiloRobot) === 'mecha_pesado' ? 'selected' : ''}>🛡️ Mecha Titán Blindado</option>
          <option value="androide_ejecutivo" ${(a.estiloRobot || ESC.estiloRobot) === 'androide_ejecutivo' ? 'selected' : ''}>✨ Sintético Daft-Cyber</option>
          <option value="dron_bipedo" ${(a.estiloRobot || ESC.estiloRobot) === 'dron_bipedo' ? 'selected' : ''}>👁️ Recon Bot Ciclópeo</option>
          <option value="guardian_neon" ${(a.estiloRobot || ESC.estiloRobot) === 'guardian_neon' ? 'selected' : ''}>⚔️ Exoesqueleto Samurai Neón</option>
          <option value="alpha_cyber" ${(a.estiloRobot || ESC.estiloRobot) === 'alpha_cyber' ? 'selected' : ''}>🤖 Androide Alpha Sleek</option>
        </select>` : `
        <div style="display:none"><select id="selCardCelular">
          <option value="bolsillo" ${curCel === 'bolsillo' ? 'selected' : ''}>👖 En el bolsillo (lo revisa al descansar en sofá)</option>
          <option value="computador" ${curCel === 'computador' ? 'selected' : ''}>💻 En su computador / escritorio</option>
          <option value="mesa_central" ${curCel === 'mesa_central' ? 'selected' : ''}>🗺️ En la mesa táctica central</option>
        </select></div>
        <label class="chk" style="margin-top:6px"><input type="checkbox" id="chkCardFumar" ${a.fumando ? 'checked' : ''}> 🚬 Fumar cigarro (con brasa y humo 3D en vivo)</label>`}
      </div>
      <div class="rol">${esc(a.rol)}${a.skill ? ` · skill <code>${esc(a.skill)}</code>` : ''}</div>
      <div id="pst">${bloqueEstado(a)}</div>
      <label>Pedirle una acción</label>
      <textarea id="orden" placeholder="Ej.: edita el original 183 de L23"></textarea>
      <div class="row">
        <button class="p" id="bCopiar">Copiar orden</button>
        <button id="bCerrar">Cerrar</button>
      </div>
      <div style="color:var(--sub);font-size:10.5px;margin-top:7px">La orden se copia lista para pegar. Esta página no ejecuta acciones por sí sola.</div>`;
    p.innerHTML = html;
    p.style.display = 'block';

    const fnCerrarPanelAg = () => { sel = null; p.style.display = 'none'; };
    if ($('bCerrar')) $('bCerrar').onclick = fnCerrarPanelAg;
    if ($('bCerrarPanelX')) $('bCerrarPanelX').onclick = fnCerrarPanelAg;
    const guardarCambiosCardAg = () => {
      if ($('inpCardNombre') && $('inpCardNombre').value.trim()) a.nombre = $('inpCardNombre').value.trim();
      if ($('inpCardApodo')) a.apodo = $('inpCardApodo').value.trim();
      if ($('selCardOutfit')) {
        a.outfitId = $('selCardOutfit').value;
        const oDef = OUTFITS_CATALOGO_3D[a.outfitId];
        if (oDef && a.outfitId !== 'original_cali') {
          a.colorTop = oDef.top;
          a.colorBottom = oDef.bottom;
          a.colorShoes = oDef.shoes;
          if ($('inpCardColTop')) $('inpCardColTop').value = a.colorTop;
          if ($('inpCardColBot')) $('inpCardColBot').value = a.colorBottom;
        }
      }
      if ($('selCardCelular')) a.ubicacionCelular = $('selCardCelular').value;
      if ($('chkCardFumar')) a.fumando = $('chkCardFumar').checked;
      aplicarOutfitYAccesoriosAgente3D(a.id);
      guardarDisenoDB();
      actualizarBotonEquipoVis();
      actualizarHUD();
    };
    if ($('inpCardNombre')) $('inpCardNombre').oninput = guardarCambiosCardAg;
    if ($('inpCardApodo')) $('inpCardApodo').oninput = guardarCambiosCardAg;
    if ($('selCardOutfit')) $('selCardOutfit').onchange = guardarCambiosCardAg;
    if ($('selCardCelular')) $('selCardCelular').onchange = guardarCambiosCardAg;
    if ($('chkCardFumar')) $('chkCardFumar').onchange = guardarCambiosCardAg;
    if ($('inpCardColTop')) {
      $('inpCardColTop').oninput = ev => {
        a.colorTop = ev.target.value;
        aplicarOutfitYAccesoriosAgente3D(a.id);
        guardarDisenoDB();
      };
    }
    if ($('inpCardColBot')) {
      $('inpCardColBot').oninput = ev => {
        a.colorBottom = ev.target.value;
        aplicarOutfitYAccesoriosAgente3D(a.id);
        guardarDisenoDB();
      };
    }
    if ($('inpCardColPiel')) {
      $('inpCardColPiel').oninput = ev => {
        a.colorPiel = ev.target.value;
        aplicarOutfitYAccesoriosAgente3D(a.id);
        guardarDisenoDB();
      };
    }
    if ($('inpColorDirectoAg')) {
      $('inpColorDirectoAg').oninput = ev => {
        const ncol = ev.target.value;
        actualizarColorAgente3D(a.id, ncol);
        if ($('agPanelTitleSpan')) $('agPanelTitleSpan').style.color = ncol;
      };
      $('inpColorDirectoAg').onchange = () => { guardarDisenoDB(); };
    }
    if ($('selEstiloRobotCard')) {
      $('selEstiloRobotCard').onchange = ev => {
        const stR = ev.target.value;
        a.estiloRobot = stR;
        ESC.estiloRobot = stR;
        if (charMeshes3D[a.id]) aplicarEstructuraRobot3D(charMeshes3D[a.id], stR, a.color);
        guardarEscenaDB();
        aviso('🤖 Estructura de robot actualizada');
      };
    }
    if ($('bToggleVisAg')) {
      $('bToggleVisAg').onclick = () => {
        ESC.agentesOcultos[a.id] = !ESC.agentesOcultos[a.id];
        actualizarBotonEquipoVis();
        guardarEscenaDB();
        abrirPanelAgente(a.id);
      };
    }
    $('bSeguirAg').onclick = () => {
      if (ESC.camara.seguirId === a.id) {
        resetCamera3D();
      } else {
        ESC.camara.seguirId = a.id;
        goalDist = 3.6;
        goalPitch = 0.24;
      }
      guardarEscenaDB();
      abrirPanelAgente(a.id);
    };
    $('bCopiar').onclick = () => {
      const t = $('orden').value.trim();
      if (!t) { aviso('Escribe primero qué acción quieres pedirle'); return; }
      const txt = (a.skill ? `Usa la skill ${a.skill}. ${t}` : `Actúa como ${a.nombre} (${a.rol}). ${t}`)
        + `\nAl empezar y al terminar, actualiza la oficina.`;
      const mostrarCuadro = () => {
        let r = $('ordenTxt');
        if (!r) {
          r = document.createElement('textarea');
          r.id = 'ordenTxt';
          r.readOnly = true;
          r.style.marginTop = '6px';
          $('orden').after(r);
        }
        r.value = txt;
        r.focus(); r.select();
        aviso('Selecciona y copia la orden del cuadro con Ctrl+C');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt)
          .then(() => aviso('Orden copiada al portapapeles'))
          .catch(mostrarCuadro);
      } else {
        mostrarCuadro();
      }
    };
  }

  function abrirPanelEdicion() {
    cerrarPanelesDerechosExcepto('panel');
    const p = $('panel');
    p.style.display = 'block';
    const tabsHtml = `<div class="tabs">
      <button id="tabAg" class="${editTab === 'agentes' ? 'p' : ''}">Agentes</button>
      <button id="tabSala" class="${editTab === 'sala' ? 'p' : ''}">Sala y Colores</button>
      <button id="tabEsc" class="${editTab === 'escena' ? 'p' : ''}">Escena y Luces</button>
      <button id="tabEf" class="${editTab === 'efectos' ? 'p' : ''}">Efectos</button>
    </div>`;

    let bodyHtml = '';
    if (editTab === 'agentes') {
      const a = AG.find(x => x.id === sel) || AG[0];
      if (a) sel = a.id;
      const curArch = (a && a.arquetipo3D) || (a && MIXAMO_VARIANTS[a.id] && MIXAMO_VARIANTS[a.id].archetype) || 'remy';
      const curRobot = (a && a.estiloRobot) || ESC.estiloRobot || 'mecha_pesado';
      const curApodo = (a && a.apodo) || (a && APODOS_DEFAULT_CALI[a.id]) || '';
      const curOutfit = (a && a.outfitId) || 'original_cali';
      const curCel = (a && a.ubicacionCelular) || 'bolsillo';
      bodyHtml = `<label>Seleccionar agente</label>
        <select id="edSelAg">${AG.map(x => `<option value="${esc(x.id)}" ${x.id === (a && a.id) ? 'selected' : ''}>${esc(x.nombre)} (${esc(x.id)})</option>`).join('')}</select>`;
      if (a) {
        bodyHtml += `<div class="grid2">
            <div><label>Nombre</label><input id="eN" value="${esc(a.nombre)}"></div>
            <div><label>Apodo (Barra 3D)</label><input id="eApodo" value="${esc(curApodo)}"></div>
          </div>
          <label>Outfit Personalizado (10 estilos · Incluye 3 Raperos Millonarios)</label>
          <select id="eOutfitAg">
            ${Object.entries(OUTFITS_CATALOGO_3D).map(([k, o]) => `<option value="${esc(k)}" ${curOutfit === k ? 'selected' : ''}>${esc(o.nombre)}</option>`).join('')}
          </select>
          <div class="grid3">
            <div><label>Color Ropa Sup.</label><input type="color" id="eColTop" value="${esc(a.colorTop || '#ffffff')}"></div>
            <div><label>Color Pantalón</label><input type="color" id="eColBot" value="${esc(a.colorBottom || '#1e293b')}"></div>
            <div><label>Color de Piel</label><input type="color" id="eColPiel" value="${esc(a.colorPiel || '#ffffff')}"></div>
          </div>
          <div class="grid2">
            <div>
              <label>Personaje 3D Mixamo</label>
              <select id="eArch3D">
                <option value="remy" ${curArch === 'remy' ? 'selected' : ''}>🧑 Remy Urbano</option>
                <option value="ch03" ${curArch === 'ch03' ? 'selected' : ''}>👩 Ch03 Ejecutiva</option>
                <option value="ch06" ${curArch === 'ch06' ? 'selected' : ''}>🧔 Ch06 Táctico</option>
                <option value="alpha" ${curArch === 'alpha' ? 'selected' : ''}>🤖 Robot Sintético</option>
              </select>
            </div>
            <div style="display:none">
              <label>📱 Celular 3D</label>
              <select id="eCelularAg">
                <option value="bolsillo" ${curCel === 'bolsillo' ? 'selected' : ''}>👖 Bolsillo / Sofá</option>
                <option value="computador" ${curCel === 'computador' ? 'selected' : ''}>💻 En su Computador</option>
                <option value="mesa_central" ${curCel === 'mesa_central' ? 'selected' : ''}>🗺️ En Mesa Central</option>
              </select>
            </div>
          </div>
          <label class="chk"><input type="checkbox" id="eFumarAg" ${a.fumando ? 'checked' : ''}> 🚬 Activar que fume cigarro con humo 3D en vivo</label>
          <div class="grid2">
            <div><label>Rol</label><input id="eR" value="${esc(a.rol)}"></div>
            <div><label>Color Agente / PC</label><input id="eC" type="color" value="${esc(a.color || '#ff3fa4')}"></div>
          </div>
          <div class="grid2">
            <div>
              <label>Estructura de Robot</label>
              <select id="eRobotStyle">
                <option value="mecha_pesado" ${curRobot === 'mecha_pesado' ? 'selected' : ''}>🛡️ Mecha Titán</option>
                <option value="androide_ejecutivo" ${curRobot === 'androide_ejecutivo' ? 'selected' : ''}>✨ Daft-Cyber</option>
                <option value="dron_bipedo" ${curRobot === 'dron_bipedo' ? 'selected' : ''}>👁️ Recon Ciclópeo</option>
                <option value="guardian_neon" ${curRobot === 'guardian_neon' ? 'selected' : ''}>⚔️ Samurai Neón</option>
                <option value="alpha_cyber" ${curRobot === 'alpha_cyber' ? 'selected' : ''}>🤖 Alpha Sleek</option>
              </select>
            </div>
            <div>
              <label>Barra Flotante</label>
              <select id="eModoEtiqueta">
                <option value="completo" ${ESC.modoEtiquetaAgentes === 'completo' ? 'selected' : ''}>Nombre + Estado</option>
                <option value="apodo_estado" ${ESC.modoEtiquetaAgentes === 'apodo_estado' ? 'selected' : ''}>Apodo + Estado</option>
                <option value="solo_apodo" ${ESC.modoEtiquetaAgentes === 'solo_apodo' ? 'selected' : ''}>Solo Apodo</option>
                <option value="nombre_apodo" ${ESC.modoEtiquetaAgentes === 'nombre_apodo' ? 'selected' : ''}>Nombre + Apodo</option>
                <option value="solo_funcion" ${ESC.modoEtiquetaAgentes === 'solo_funcion' ? 'selected' : ''}>Solo Función</option>
              </select>
            </div>
          </div>
          <div class="grid2" style="display:none">
            <div><input id="eS" value="${esc(a.skill || '')}"></div>
            <div><select id="eZ">${Object.entries(CFG.zonas).map(([k, z]) => `<option value="${esc(k)}" ${k === a.zona ? 'selected' : ''}>${esc(z.nombre)}</option>`).join('')}</select></div>
            <div><input id="eO" type="number" value="${Number(a.orden) || 1}"></div>
          </div>
          <div class="row">
            <button class="p" id="bGuardarAg">Guardar agente</button>
            <button id="bNuevoAg">＋ Agregar</button>
            <button id="bQuitarAg">Quitar</button>
            <button id="bCargarFBXPanel" title="Importar un modelo .fbx o .glb personalizado para este agente">📦 Cargar .FBX</button>
          </div>`;
      }
    } else if (editTab === 'sala') {
      const c = COL();
      const estPared = ESC.estiloPared || 'ladrillo';
      const estPuerta = ESC.estiloPuerta || 'madera_clasica';
      const tamSala = String(ESC.tamanoSala || 1.35);
      const estHolo = ESC.estiloHolograma || 'ciudad_gta';
      const disMesa = ESC.disenoMesaCentral || 'tactica_cali';
      const estPiso = ESC.estiloPiso || 'porcelanato_oscuro';
      const canTV = ESC.canalTV || 'fogata';
      bodyHtml = `<div class="grid2">
          <div>
            <label>Ciclo Solar 3D</label>
            <select id="edModoFondo">
              <option value="tiempo-real" ${ESC.modoFondo === 'tiempo-real' ? 'selected' : ''}>🕒 Hora Real del PC</option>
              <option value="amanecer" ${ESC.modoFondo === 'amanecer' ? 'selected' : ''}>🌅 Amanecer Cálido</option>
              <option value="dia" ${ESC.modoFondo === 'dia' ? 'selected' : ''}>☀️ Día Soleado</option>
              <option value="mediodia" ${ESC.modoFondo === 'mediodia' ? 'selected' : ''}>🌞 Mediodía Radiante</option>
              <option value="tarde" ${(ESC.modoFondo === 'tarde' || ESC.modoFondo === 'gta-original') ? 'selected' : ''}>🌇 Tarde GTA V</option>
              <option value="noche" ${(ESC.modoFondo === 'noche' || ESC.modoFondo === 'loft-vacio') ? 'selected' : ''}>🌙 Noche + Luna</option>
            </select>
          </div>
          <div>
            <label>📺 Canal Video TV 85"</label>
            <select id="edCanalTV">
              <option value="fogata" ${canTV === 'fogata' ? 'selected' : ''}>🔥 Fogata 4K en Vivo</option>
              <option value="paisajes" ${canTV === 'paisajes' ? 'selected' : ''}>🏔️ Paisaje & Lago 4K</option>
              <option value="pacas_dinero" ${canTV === 'pacas_dinero' ? 'selected' : ''}>💵 Lluvia Pacas $100</option>
              <option value="telemetria" ${canTV === 'telemetria' ? 'selected' : ''}>📊 Telemetría CALI</option>
              <option value="galaxia" ${canTV === 'galaxia' ? 'selected' : ''}>🌌 Galaxia Neón 4K</option>
            </select>
          </div>
        </div>
        <div class="grid2" style="margin-top:4px">
          <div>
            <label>Textura Paredes (4)</label>
            <select id="edEstiloPared">
              <option value="ladrillo" ${estPared === 'ladrillo' ? 'selected' : ''}>🧱 Ladrillo Clásico</option>
              <option value="lisa" ${estPared === 'lisa' ? 'selected' : ''}>⬜ Pared Lisa Sólida</option>
              <option value="hormigon" ${estPared === 'hormigon' ? 'selected' : ''}>🏢 Hormigón Visto</option>
              <option value="marmol" ${estPared === 'marmol' ? 'selected' : ''}>🏛️ Mármol Veneciano</option>
              <option value="madera" ${estPared === 'madera' ? 'selected' : ''}>🪵 Listones de Madera</option>
              <option value="tecnologico" ${estPared === 'tecnologico' ? 'selected' : ''}>💠 Hexagonal Táctico</option>
            </select>
          </div>
          <div>
            <label>Piso Hiperrealista</label>
            <select id="edEstiloPiso">
              <option value="porcelanato_oscuro" ${estPiso === 'porcelanato_oscuro' ? 'selected' : ''}>⬛ Porcelanato Biselado</option>
              <option value="marmol_imperial" ${estPiso === 'marmol_imperial' ? 'selected' : ''}>🏛️ Mármol Imperial</option>
              <option value="parquet_roble" ${estPiso === 'parquet_roble' ? 'selected' : ''}>🪵 Parquet de Roble</option>
              <option value="hormigon_pulido" ${estPiso === 'hormigon_pulido' ? 'selected' : ''}>🪨 Hormigón Pulido</option>
            </select>
          </div>
        </div>
        <div class="grid2" style="margin-top:4px">
          <div>
            <label>Diseño Mesa Central (5)</label>
            <select id="edDisenoMesa">
              <option value="tactica_cali" ${disMesa === 'tactica_cali' ? 'selected' : ''}>🗺️ Comando CALI</option>
              <option value="ejecutiva_marmol" ${disMesa === 'ejecutiva_marmol' ? 'selected' : ''}>🏛️ Mármol & Oro</option>
              <option value="cristal_neon" ${disMesa === 'cristal_neon' ? 'selected' : ''}>✨ Cristal & Neón</option>
              <option value="boveda_oro" ${disMesa === 'boveda_oro' ? 'selected' : ''}>🪙 Bóveda Lingotes Oro</option>
              <option value="madera_nogal" ${disMesa === 'madera_nogal' ? 'selected' : ''}>🪵 Nogal Real</option>
            </select>
          </div>
          <div>
            <label>Holograma Mesa (5)</label>
            <select id="edEstiloHolo">
              <option value="ciudad_gta" ${estHolo === 'ciudad_gta' ? 'selected' : ''}>🏙️ Ciudad Rascacielos</option>
              <option value="red_global" ${estHolo === 'red_global' ? 'selected' : ''}>🌍 Globo & Satélites</option>
              <option value="cerebro_ia" ${estHolo === 'cerebro_ia' ? 'selected' : ''}>🧠 Núcleo Neuronal IA</option>
              <option value="embudo_ventas" ${estHolo === 'embudo_ventas' ? 'selected' : ''}>📈 Vórtice ROAS 3D</option>
              <option value="portal_reactor" ${estHolo === 'portal_reactor' ? 'selected' : ''}>💠 Reactor Tesseract</option>
            </select>
          </div>
        </div>
        <div class="grid2" style="margin-top:4px">
          <div>
            <label>Modelo de Puerta (5)</label>
            <select id="edEstiloPuerta">
              <option value="madera_clasica" ${estPuerta === 'madera_clasica' ? 'selected' : ''}>🪵 Madera Tallada</option>
              <option value="ejecutiva_vidrio" ${estPuerta === 'ejecutiva_vidrio' ? 'selected' : ''}>✨ Vidrio Transparente</option>
              <option value="corrediza_automatica" ${estPuerta === 'corrediza_automatica' ? 'selected' : ''}>↔️ Corrediza en Riel</option>
              <option value="arco_ejecutivo" ${estPuerta === 'arco_ejecutivo' ? 'selected' : ''}>🏛️ Arco de Lujo</option>
              <option value="industrial" ${estPuerta === 'industrial' ? 'selected' : ''}>🛡️ Blindada CALI</option>
            </select>
          </div>
          <div>
            <label>Tamaño Habitación</label>
            <select id="edTamanoSala">
              <option value="1" ${tamSala === '1' || tamSala === '1.0' ? 'selected' : ''}>📏 18m (Estándar)</option>
              <option value="1.35" ${tamSala === '1.35' ? 'selected' : ''}>📐 25m (Amplia)</option>
              <option value="1.65" ${tamSala === '1.65' ? 'selected' : ''}>🏢 30m (Gran Loft)</option>
              <option value="2" ${tamSala === '2' || tamSala === '2.0' ? 'selected' : ''}>🏟️ 36m (Mega Hangar)</option>
            </select>
          </div>
        </div>
        <label class="chk" style="margin:5px 0 3px 0"><input type="checkbox" id="chkRodapieSala" ${ESC.efectos.mostrarRodapie !== false ? 'checked' : ''}> Mostrar rodapié uniforme en las 4 paredes</label>
        <div style="margin:5px 0 3px 0">
          <label>Calidad gráfica (sombras, halos, rayos de sol, reflejos)</label>
          <select id="edCalidadGrafica">
            ${[['normal', 'Normal (equipos modestos)'], ['alta', 'Alta (predeterminada)'], ['ultra', 'Ultra (GPU potente)']].map(([v, l]) => `<option value="${v}" ${(ESC.calidadGrafica || 'alta') === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </div>
        <div style="margin:5px 0 3px 0">
          <label>Tamaño del texto sobre los agentes</label>
          <select id="edTamanoTextoAg">
            ${[['pequeno', 'Pequeño (original)'], ['medio', 'Medio (predeterminado)'], ['grande', 'Grande']].map(([v, l]) => `<option value="${v}" ${(ESC.tamanoTextoAgentes || 'medio') === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </div>
        <div class="grid2">
          <div><label>Título TV 85"</label><input id="gT" value="${esc(CFG.tituloPizarra)}"></div>
          <div><label>Subtítulo TV</label><input id="gS" value="${esc(CFG.subtituloPizarra)}"></div>
        </div>
        <div class="grid2">
          <div><label>Luces Mesa Central</label><input type="color" id="edColorLuzMesa" value="${esc(ESC.colorLuzMesa || '#35d6ff')}"></div>
          <div><label>Color Escritorios</label><input type="color" id="edColorEscritorios" value="${esc(ESC.colorEscritorios || '#242936')}"></div>
          <div><label>Alfombra (Centro)</label><input type="color" id="edColorAlfCentro" value="${esc(ESC.colorAlfombraCentro || '#151821')}"></div>
          <div><label>Alfombra (Borde)</label><input type="color" id="edColorAlfBorde" value="${esc(ESC.colorAlfombraBorde || '#565d6b')}"></div>
          <div><label>Color Puerta</label><input type="color" id="edColorPuerta" value="${esc(ESC.colorPuerta || '#7c4a2d')}"></div>
          <div><label>Color Rodapié</label><input type="color" id="edColorRodapie" value="${esc(ESC.colorRodapie || '#151821')}"></div>
          ${[
            ['ladrillo', 'Color Paredes (4)'],
            ['piso', 'Color Piso'],
            ['neon1', 'Neón 1'],
            ['neon2', 'Neón 2']
          ].map(([k, lbl]) => `<div><label>${esc(lbl)}</label><input type="color" data-col="${esc(k)}" value="${esc(c[k] || '#ffffff')}"></div>`).join('')}
        </div>
        <div class="row"><button class="p" id="bGuardarSala">Aplicar y guardar diseño</button></div>`;
    } else if (editTab === 'escena') {
      bodyHtml = `<div style="color:var(--sub);font-size:11px;margin-bottom:6px">Configura las luces puntuales 3D de la escena (se actualizan en tiempo real).</div>
        ${(ESC.luces || []).map((l, idx) => `<div style="display:flex;align-items:center;gap:6px;margin:5px 0">
          <input type="checkbox" data-lact="${idx}" ${l.activa ? 'checked' : ''}>
          <span style="flex:1;font-size:11.5px">${esc(l.nombre)}</span>
          <input type="color" data-lcol="${idx}" value="${esc(l.color)}" style="width:42px;height:24px">
        </div>`).join('')}
        <div class="row"><button class="p" id="bGuardarLuces">Guardar luces y escena</button></div>`;
    } else if (editTab === 'efectos') {
      const ef = ESC.efectos;
      const rzGato = ESC.razaGato || 'blanco_naranja';
      const clNubes = ESC.climaNubes || 'variable';
      const listaEf = [
        ['mostrarColumnas', 'Mostrar columnas adosadas a las paredes y neones'],
        ['mostrarRodapie', 'Mostrar rodapié uniforme en las 4 paredes'],
        ['vidaAutonoma', 'Movimiento autónomo 3D de agentes por la sala'],
        ['hacesLuz', 'Luz solar direccional y sombras 3D'],
        ['particulas', 'Partículas 3D de polvo flotando en el aire'],
        ['holoMesa', 'Holograma 3D animado sobre la mesa táctica'],
        ['pantallasVivas', 'Telemetría en vivo en los 18 monitores y TV 85"'],
        ['mostrarJefe', 'Mostrar Jefe de Operaciones 3D frente a la mesa'],
        ['mostrarGato', 'Mostrar Gato 3D en la oficina (Michi CALI)'],
        ['sonido', 'Efectos de sonido y música (Web Audio)'],
        ['calidadAuto', 'Ajuste automático de calidad según FPS']
      ];
      bodyHtml = `<div class="grid2">
          <div>
            <label>🐱 Raza Michi CALI</label>
            <select id="edRazaGato">
              <option value="blanco_naranja" ${rzGato === 'blanco_naranja' ? 'selected' : ''}>🧡 Blanco y Naranja</option>
              <option value="siames" ${rzGato === 'siames' ? 'selected' : ''}>🐾 Siamés Real</option>
              <option value="negro_pantera" ${rzGato === 'negro_pantera' ? 'selected' : ''}>🖤 Pantera Negra</option>
              <option value="gris_ruso" ${rzGato === 'gris_ruso' ? 'selected' : ''}>🩶 Azul Ruso</option>
              <option value="blanco_angora" ${rzGato === 'blanco_angora' ? 'selected' : ''}>🤍 Blanco Angora</option>
            </select>
          </div>
          <div>
            <label>☁️ Clima de Nubes</label>
            <select id="edClimaNubes">
              <option value="variable" ${clNubes === 'variable' ? 'selected' : ''}>🌤️ Variable Realista</option>
              <option value="despejado" ${clNubes === 'despejado' ? 'selected' : ''}>✨ Cielo Despejado (Sin nubes)</option>
              <option value="nublado" ${clNubes === 'nublado' ? 'selected' : ''}>☁️ Con Nubes Volumétricas</option>
            </select>
          </div>
        </div>`
        + listaEf.map(([k, txt]) => `<label class="chk"><input type="checkbox" data-ef="${k}" ${ef[k] ? 'checked' : ''}>${esc(txt)}</label>`).join('')
        + `<div class="row"><button class="p" id="bGuardarEf">Guardar efectos</button><button id="bRestaurarObjetosSala">🔄 Restaurar objetos quitados</button></div>`;
    }

    const toolbarConfigHtml = `<div class="row" style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.10);justify-content:space-between;align-items:center">
      <button id="bUndoPanel" type="button" title="Revertir el último cambio (Ctrl+Z)" ${undoStack.length === 0 ? 'disabled' : ''} style="border-color:rgba(240,185,66,0.65);color:#fde68a">↶ Deshacer (${undoStack.length})</button>
      <button id="bExport" type="button" title="Exportar, importar o guardar archivo oficina-config.json" style="border-color:rgba(53,214,255,0.55);color:#38bdf8">⇅ Exportar / Importar</button>
    </div>`;
    p.innerHTML = `<div class="sheet-drag-handle"></div><h2><span>⚙️ Configuración / Editar Diseño</span><button id="bCerrarEd" style="font-size:11px;padding:3px 8px">Cerrar</button></h2>` + tabsHtml + bodyHtml + toolbarConfigHtml;

    $('bCerrarEd').onclick = () => { p.style.display = 'none'; };
    if ($('bExport')) $('bExport').onclick = abrirModalExportarImportar;
    if ($('bUndoPanel')) $('bUndoPanel').onclick = () => deshacerUltimaAccion();
    $('tabAg').onclick = () => { editTab = 'agentes'; abrirPanelEdicion(); };
    $('tabSala').onclick = () => { editTab = 'sala'; abrirPanelEdicion(); };
    $('tabEsc').onclick = () => { editTab = 'escena'; abrirPanelEdicion(); };
    $('tabEf').onclick = () => { editTab = 'efectos'; abrirPanelEdicion(); };

    if (editTab === 'agentes') {
      const selEl = $('edSelAg');
      if (selEl) selEl.onchange = () => { sel = selEl.value; abrirPanelEdicion(); };
      if ($('bCargarFBXPanel') && $('inpFileFBX')) {
        $('bCargarFBXPanel').onclick = () => { $('inpFileFBX').click(); };
      }
      if ($('eC')) {
        $('eC').oninput = () => {
          actualizarColorAgente3D(sel, $('eC').value);
        };
      }
      if ($('eOutfitAg')) {
        $('eOutfitAg').onchange = () => {
          const a = AG.find(x => x.id === sel);
          if (!a) return;
          a.outfitId = $('eOutfitAg').value;
          const oDef = OUTFITS_CATALOGO_3D[a.outfitId];
          if (oDef && a.outfitId !== 'original_cali') {
            a.colorTop = oDef.top;
            a.colorBottom = oDef.bottom;
            a.colorShoes = oDef.shoes;
            if ($('eColTop')) $('eColTop').value = a.colorTop;
            if ($('eColBot')) $('eColBot').value = a.colorBottom;
          }
          aplicarOutfitYAccesoriosAgente3D(a.id);
        };
      }
      if ($('eColTop')) {
        $('eColTop').oninput = () => {
          const a = AG.find(x => x.id === sel);
          if (a) { a.colorTop = $('eColTop').value; aplicarOutfitYAccesoriosAgente3D(a.id); }
        };
      }
      if ($('eColBot')) {
        $('eColBot').oninput = () => {
          const a = AG.find(x => x.id === sel);
          if (a) { a.colorBottom = $('eColBot').value; aplicarOutfitYAccesoriosAgente3D(a.id); }
        };
      }
      if ($('eColPiel')) {
        $('eColPiel').oninput = () => {
          const a = AG.find(x => x.id === sel);
          if (a) { a.colorPiel = $('eColPiel').value; aplicarOutfitYAccesoriosAgente3D(a.id); }
        };
      }
      const bG = $('bGuardarAg');
      if (bG) bG.onclick = async () => {
        const a = AG.find(x => x.id === sel);
        if (!a) return;
        a.nombre = $('eN').value.trim() || a.nombre;
        if ($('eApodo')) a.apodo = $('eApodo').value.trim();
        if ($('eOutfitAg')) a.outfitId = $('eOutfitAg').value;
        if ($('eColTop')) a.colorTop = $('eColTop').value;
        if ($('eColBot')) a.colorBottom = $('eColBot').value;
        if ($('eColPiel')) a.colorPiel = $('eColPiel').value;
        if ($('eCelularAg')) a.ubicacionCelular = $('eCelularAg').value;
        if ($('eFumarAg')) a.fumando = $('eFumarAg').checked;
        if ($('eRobotStyle')) { a.estiloRobot = $('eRobotStyle').value; ESC.estiloRobot = a.estiloRobot; }
        if ($('eModoEtiqueta')) { ESC.modoEtiquetaAgentes = $('eModoEtiqueta').value; }
        a.rol = $('eR').value.trim();
        a.color = $('eC').value;
        const newArch = $('eArch3D') ? $('eArch3D').value : a.arquetipo3D;
        const cambioModelo = (newArch && newArch !== (charMeshes3D[a.id] && charMeshes3D[a.id].archetype));
        a.arquetipo3D = newArch;
        if (cambioModelo) {
          if (charMeshes3D[a.id]) scene.remove(charMeshes3D[a.id].root);
          const nRig = crearPersonajeGTA3D(a.id, a.color, a.arquetipo3D, a.estiloRobot);
          nRig.root.position.set(a.wx, 0, a.wz);
          nRig.root.rotation.y = a.rotY;
          aplicarPoseEstacionariaMixamo(nRig, a.pose, false, a);
          charMeshes3D[a.id] = nRig;
        }
        actualizarColorAgente3D(a.id, a.color);
        aplicarOutfitYAccesoriosAgente3D(a.id);
        if (DB) await dbUpd('agentes/' + a.id, soloCfgAgente(a));
        else guardarLocal();
        await guardarEscenaDB();
        actualizarSelectSimulador();
        actualizarBotonEquipoVis();
        aviso('✅ Agente, outfit, cigarro y celular guardados');
        abrirPanelEdicion();
      };
      const bN = $('bNuevoAg');
      if (bN) bN.onclick = async () => {
        const id = 'agente-' + Date.now().toString(36).slice(-4);
        const orden = AG.length + 1;
        const nuevoCfg = {
          id, orden,
          nombre: 'Nuevo agente ' + orden,
          rol: 'Define su función operativa',
          zona: Object.keys(CFG.zonas)[0] || 'edicion',
          tipo: 'escritorio',
          x: 480, y: 460,
          color: '#35d6ff',
          skill: ''
        };
        const nuevoEst = { estado: 'esperando', tarea: 'Operativo', progreso: 25 };
        ESC.estaciones[id] = { x: 0.22, y: 0.65, lado: 'izq' };
        ESC.esperaMesa[id] = { x: 0.50, y: 0.72, dir: 1 };
        ESC.descanso[id]   = { x: 0.35, y: 0.25, tipo: 'sofa' };
        const p3 = normTo3D(0.50, 0.72);
        const completo = Object.assign({}, nuevoCfg, nuevoEst, {
          estadoVista: 'esperando', wx: p3.x, wz: p3.z, rotY: Math.PI, pose: 'mesa',
          rx: 0.50, ry: 0.72, caminando: false, rutaCola: [], fasePaso: 0, celebrando: 0
        });
        charMeshes3D[id] = crearPersonajeGTA3D(id, nuevoCfg.color);
        AG.push(completo);
        sel = id;
        if (DB) {
          await dbSet('agentes/' + id, Object.assign({}, soloCfgAgente(nuevoCfg), nuevoEst));
          await guardarEscenaDB();
        } else {
          guardarLocal();
        }
        actualizarSelectSimulador();
        aviso('Agente 3D creado');
        abrirPanelEdicion();
      };
      const bQ = $('bQuitarAg');
      if (bQ) bQ.onclick = async () => {
        if (AG.length <= 1) { aviso('Debe quedar al menos un agente'); return; }
        if (!bQ.dataset.confirmar) {
          bQ.dataset.confirmar = '1';
          bQ.textContent = '¿Confirmar quitar?';
          return;
        }
        const idBorrar = sel;
        if (charMeshes3D[idBorrar]) {
          scene.remove(charMeshes3D[idBorrar].root);
          delete charMeshes3D[idBorrar];
        }
        AG = AG.filter(x => x.id !== idBorrar);
        sel = AG[0] ? AG[0].id : null;
        if (DB) await dbDel('agentes/' + idBorrar);
        else guardarLocal();
        actualizarSelectSimulador();
        aviso('Agente eliminado');
        abrirPanelEdicion();
      };
    } else if (editTab === 'sala') {
      const aplicarSalaEnVivo = () => {
        ESC.modoFondo = $('edModoFondo').value;
        if ($('edCanalTV')) ESC.canalTV = $('edCanalTV').value;
        if ($('edTamanoSala')) aplicarTamanoSala3D(Number($('edTamanoSala').value) || 1.35);
        if ($('edEstiloPared')) ESC.estiloPared = $('edEstiloPared').value;
        if ($('edEstiloPiso')) ESC.estiloPiso = $('edEstiloPiso').value;
        if ($('edDisenoMesa')) ESC.disenoMesaCentral = $('edDisenoMesa').value;
        if ($('edColorLuzMesa')) ESC.colorLuzMesa = $('edColorLuzMesa').value;
        if ($('edColorEscritorios')) ESC.colorEscritorios = $('edColorEscritorios').value;
        if ($('edColorAlfCentro')) ESC.colorAlfombraCentro = $('edColorAlfCentro').value;
        if ($('edColorAlfBorde')) ESC.colorAlfombraBorde = $('edColorAlfBorde').value;
        if ($('edColorPuerta')) ESC.colorPuerta = $('edColorPuerta').value;
        if ($('edTamanoTextoAg')) ESC.tamanoTextoAgentes = $('edTamanoTextoAg').value;
        if ($('edCalidadGrafica')) {
          ESC.calidadGrafica = $('edCalidadGrafica').value;
          ajustarSombrasSol();
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratioPixelMax()));
        }
        if ($('edColorRodapie')) ESC.colorRodapie = $('edColorRodapie').value;
        if ($('chkRodapieSala')) ESC.efectos.mostrarRodapie = $('chkRodapieSala').checked;
        if ($('edEstiloPuerta')) {
          ESC.estiloPuerta = $('edEstiloPuerta').value;
          construirPuertaSalida3D(ESC.estiloPuerta, ESC.colorPuerta);
        }
        if ($('edEstiloHolo')) {
          ESC.estiloHolograma = $('edEstiloHolo').value;
        }
        CFG.tituloPizarra = $('gT').value.trim() || 'OPERACIONES CALI';
        CFG.subtituloPizarra = $('gS').value.trim() || 'CEREBRO DE VENTAS';
        p.querySelectorAll('input[data-col]').forEach(inp => {
          CFG.colores[inp.dataset.col] = inp.value;
        });
        aplicarColoresEscenaEnVivo();
      };
      ['edModoFondo', 'edCanalTV', 'edTamanoSala', 'edEstiloPared', 'edEstiloPiso', 'edDisenoMesa', 'edEstiloHolo', 'edEstiloPuerta', 'chkRodapieSala', 'edTamanoTextoAg', 'edCalidadGrafica'].forEach(idEl => {
        if ($(idEl)) $(idEl).onchange = aplicarSalaEnVivo;
      });
      ['edColorLuzMesa', 'edColorEscritorios', 'edColorAlfCentro', 'edColorAlfBorde', 'edColorPuerta', 'edColorRodapie', 'gT', 'gS'].forEach(idEl => {
        if ($(idEl)) $(idEl).oninput = aplicarSalaEnVivo;
      });
      p.querySelectorAll('input[data-col]').forEach(inp => {
        inp.oninput = aplicarSalaEnVivo;
        inp.onchange = aplicarSalaEnVivo;
      });
      $('bGuardarSala').onclick = async () => {
        guardarSnapshotUndo('Diseño y colores de sala restaurados');
        aplicarSalaEnVivo();
        await guardarDisenoDB();
        await guardarEscenaDB();
        aviso('🎨 Sala, TV, mesa central, alfombras, piso y colores guardados');
      };
    } else if (editTab === 'escena') {
      const aplicarLucesEnVivo = () => {
        p.querySelectorAll('input[data-lact]').forEach(inp => {
          const idx = Number(inp.dataset.lact);
          if (ESC.luces[idx]) ESC.luces[idx].activa = inp.checked;
        });
        p.querySelectorAll('input[data-lcol]').forEach(inp => {
          const idx = Number(inp.dataset.lcol);
          if (ESC.luces[idx]) ESC.luces[idx].color = inp.value;
        });
        reconstruirLuces3D();
      };
      p.querySelectorAll('input[data-lact]').forEach(inp => { inp.onchange = aplicarLucesEnVivo; });
      p.querySelectorAll('input[data-lcol]').forEach(inp => {
        inp.oninput = aplicarLucesEnVivo;
        inp.onchange = aplicarLucesEnVivo;
      });
      $('bGuardarLuces').onclick = async () => {
        aplicarLucesEnVivo();
        await guardarEscenaDB();
        aviso('💡 Luces 3D actualizadas');
      };
    } else if (editTab === 'efectos') {
      const aplicarEfectosEnVivo = () => {
        p.querySelectorAll('input[data-ef]').forEach(inp => {
          ESC.efectos[inp.dataset.ef] = inp.checked;
        });
        if ($('edRazaGato')) aplicarRazaGato3D($('edRazaGato').value);
        if ($('edClimaNubes')) {
          ESC.climaNubes = $('edClimaNubes').value;
          actualizarCicloSolarTiempoReal(true);
        }
        sunLight.visible = !!ESC.efectos.hacesLuz;
        dustPoints.visible = !!ESC.efectos.particulas;
        actualizarVisibilidadObjetosSala();
        actualizarBotonEquipoVis();
      };
      p.querySelectorAll('input[data-ef]').forEach(inp => { inp.onchange = aplicarEfectosEnVivo; });
      if ($('edRazaGato')) $('edRazaGato').onchange = aplicarEfectosEnVivo;
      if ($('edClimaNubes')) $('edClimaNubes').onchange = aplicarEfectosEnVivo;
      if ($('bRestaurarObjetosSala')) {
        $('bRestaurarObjetosSala').onclick = () => {
          guardarSnapshotUndo('Objetos ocultos restaurados');
          ESC.objetosOcultos = {};
          actualizarVisibilidadObjetosSala();
          guardarEscenaDB();
          aviso('🔄 Todos los objetos de la oficina fueron restaurados');
        };
      }
      $('bGuardarEf').onclick = async () => {
        aplicarEfectosEnVivo();
        await guardarEscenaDB();
        aviso('✨ Efectos, clima y mascota guardados');
      };
    }
  }
