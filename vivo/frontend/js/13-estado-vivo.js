// Exportar/importar, autoguardado, estado desde Drive y BD, tamaño del lienzo.
  /* ---------- Exportar e Importar Configuración ---------- */
  if ($('bExport')) {
    $('bExport').onclick = abrirModalExportarImportar;
  }
  if ($('bGuardarArchivoJson')) {
    $('bGuardarArchivoJson').onclick = async () => {
      const paquete = sincronizarConfigRepositorio();
      const jsonStr = JSON.stringify(paquete, null, 2);
      if ($('expTxt')) $('expTxt').value = jsonStr;
      try {
        if (window.showSaveFilePicker) {
          const handle = await window.showSaveFilePicker({
            suggestedName: 'oficina-config.json',
            types: [{ description: 'JSON Config File', accept: { 'application/json': ['.json'] } }]
          });
          const writable = await handle.createWritable();
          await writable.write(jsonStr);
          await writable.close();
          aviso('💾 Archivo oficina-config.json guardado en tu carpeta de repositorio / Obsidian');
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
      if ($('expTxt')) { $('expTxt').focus(); $('expTxt').select(); }
      aviso('Este navegador no permite guardar archivo: copia el texto seleccionado (Ctrl+C)');
    };
  }
  $('bModalCerrar').onclick = () => { $('modalExp').style.display = 'none'; };
  $('bExpCopiar').onclick = () => {
    const t = $('expTxt').value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(() => aviso('Configuración copiada')).catch(() => { $('expTxt').select(); });
    } else {
      $('expTxt').select();
      aviso('Pulsa Ctrl+C para copiar el texto seleccionado');
    }
  };
  $('bImpAplicar').onclick = async () => {
    try {
      const obj = JSON.parse($('expTxt').value);
      if (obj.CONFIG) CFG = Object.assign(CFG, obj.CONFIG);
      if (obj.ESCENA) ESC = Object.assign(ESC, obj.ESCENA);
      construirAG();
      reconstruirLuces3D();
      await guardarDisenoDB();
      await guardarEscenaDB();
      actualizarHUD();
      $('modalExp').style.display = 'none';
      aviso('Configuración 3D importada correctamente');
    } catch (e) {
      aviso('El JSON no tiene un formato válido');
    }
  };

  $('bReset').onclick = async () => {
    const btn = $('bReset');
    if (!btn.dataset.ok) {
      btn.dataset.ok = '1';
      btn.textContent = '¿Seguro? Clic otra vez';
      setTimeout(() => { delete btn.dataset.ok; btn.textContent = '↺ Restablecer'; }, 4000);
      return;
    }
    delete btn.dataset.ok;
    btn.textContent = '↺ Restablecer';
    CFG = JSON.parse(JSON.stringify(window.CONFIG));
    ESC = JSON.parse(JSON.stringify(window.ESCENA_DEFAULT));
    resetCamera3D();
    if (DB) {
      await guardarDisenoDB();
      await guardarEscenaDB();
      for (const a of CFG.agentes) {
        const prev = AG.find(x => x.id === a.id);
        await dbSet('agentes/' + a.id, Object.assign({}, soloCfgAgente(a), {
          estado: (prev && prev.estado) || 'planeado',
          tarea: (prev && prev.tarea) || 'Sin construir',
          progreso: (prev && prev.progreso) || 0
        }));
      }
    } else {
      try {
        localStorage.removeItem('oficinaCfg3D');
        localStorage.removeItem('oficinaEscena3D');
      } catch (e) {}
      construirAG();
      reconstruirLuces3D();
    }
    actualizarHUD();
    $('panel').style.display = 'none';
    sel = null;
    aviso('Diseño y escena 3D restaurados');
  };

  /* ---------- Autoguardado: la ficha de cada agente y la escena se guardan solas en la BD ---------- */
  const cfgAgenteGuardada = {};
  let escenaGuardadaHuella = null;
  let ignorarEcoEscenaHasta = 0;
  let guardandoEscenaAuto = false;
  let reintentoEscenaDesde = 0;
  let autoguardadoActivo = false;
  function huellaCfgAgente(a) { return JSON.stringify(soloCfgAgente(a)); }
  // Diseño de la sala (título, subtítulo y colores): se autoguarda igual que la escena, sin depender del botón Guardar
  let disenoGuardadoHuella = null;
  function huellaDiseno() { return JSON.stringify({ t: CFG.tituloPizarra, s: CFG.subtituloPizarra, c: CFG.colores }); }
  function huellaEscena() {
    recolectarPosicionesEscena3D();
    const c = Object.assign({}, ESC);
    delete c.camara; // la cámara de cada persona no se comparte
    return JSON.stringify(c);
  }
  function iniciarAutoguardado() {
    if (autoguardadoActivo) return;
    autoguardadoActivo = true;
    setInterval(() => {
      if (!DB) return;
      AG.forEach(a => {
        const h = huellaCfgAgente(a);
        if (cfgAgenteGuardada[a.id] === undefined) { cfgAgenteGuardada[a.id] = h; return; }
        if (h !== cfgAgenteGuardada[a.id]) { cfgAgenteGuardada[a.id] = h; dbUpd('agentes/' + a.id, soloCfgAgente(a)); }
      });
      const hd = huellaDiseno();
      if (disenoGuardadoHuella === null) disenoGuardadoHuella = hd;
      else if (hd !== disenoGuardadoHuella) {
        disenoGuardadoHuella = hd;
        dbSet('oficina/diseno', { tituloPizarra: CFG.tituloPizarra, subtituloPizarra: CFG.subtituloPizarra, colores: CFG.colores });
      }
      const he = huellaEscena();
      if (escenaGuardadaHuella !== null && he !== escenaGuardadaHuella && !guardandoEscenaAuto && Date.now() >= reintentoEscenaDesde) {
        if (JSON.stringify(ESC).length > 900000) { escenaGuardadaHuella = he; aviso('La escena es demasiado grande para guardarla'); return; }
        guardandoEscenaAuto = true;
        dbSet('oficina/escena', ESC).then(ok => {
          if (ok) escenaGuardadaHuella = he;               // solo se da por guardado si la BD lo confirmó
          else reintentoEscenaDesde = Date.now() + 8000;   // si falló, se vuelve a intentar en unos segundos
        }).finally(() => { guardandoEscenaAuto = false; });
      }
    }, 1500);
  }
  function quitarVeloCarga() {
    const v = document.getElementById('veloCarga');
    if (!v) return;
    v.style.opacity = '0';
    setTimeout(() => { if (v.parentNode) v.parentNode.removeChild(v); }, 400);
  }

  /* ---------- Estado por archivo desde el Drive de Joel (para las tareas programadas, que no pueden escribir en la BD sin aprobación) ----------
     CALI - EDITOR/recursos/estado-{agente}.json lo escribe el agente con estado.py. La página lo lee con el conector de Google Drive del
     espectador (capacidad mcp, solo lectura de estos archivos) y lo mezcla con la BD: gana el que tenga `actualizado` más nuevo. */
  const ESTADO_DRIVE_ARCHIVOS = { editor: '1W4IJv-72HBN-53Uq7rNPgpHXoXwSx-Ly' };   // id de Drive de cada estado-{agente}.json
  const ALIAS_AGENTE = { trafficker: 'trafico' };   // estado-trafficker.json = estado-trafico.json (gana el más nuevo)
  const ESTADOS_VALIDOS = ['trabajando', 'esperando', 'bloqueado', 'reposo'];
  /* 'aprendiendo' (el agente ve un video, lee un proceso o recibe una regla): internamente es 'trabajando' (se queda en su escritorio) con la marca aprende = true; se ve como 📖 APRENDIENDO */
  function normEstadoAprende(d) { return d && d.estado === 'aprendiendo' ? Object.assign({}, d, { estado: 'trabajando', aprende: true }) : (d ? Object.assign({}, d, { aprende: false }) : d); }
  /* "Misión completada" solo si este navegador vio al agente trabajando y luego llegar a 100 (no al abrir con un estado ya terminado) */
  function finTareaVisto(ex, est, fin) {
    const ok = !!fin && ex._viTrabajar === true;
    if (est === 'trabajando') ex._viTrabajar = true; else if (fin) ex._viTrabajar = false;
    return ok;
  }
  function marcarAprende(a, v) {
    v = !!v;
    if (v && !a.aprende) { try { aviso('📖 ' + a.nombre + ' está aprendiendo' + (a.tarea ? ': ' + String(a.tarea).replace(/^Aprendiendo:\s*/i, '').slice(0, 60) : '')); } catch (e) {} }
    a.aprende = v;
  }
  /* Porcentaje de la TAREA completa: con varios pasos (videos) = (hechos + avance del paso en curso) / total; con 1 solo, el valor tal cual */
  function progresoTarea(estado, prog, pasos) {
    prog = Math.max(0, Math.min(100, Number(prog) || 0));
    if (!Array.isArray(pasos) || pasos.length < 2) return prog;
    if (estado === 'esperando' && prog >= 100) return 100;   // el agente cerró la tarea
    const total = pasos.length, hechos = pasos.filter(p => p && p.e === 'hecho').length, enCurso = pasos.some(p => p && p.e === 'en_curso');
    if (hechos >= total) return 100;
    const pct = Math.floor(100 * (hechos + (enCurso ? prog / 100 : 0)) / total);
    return Math.min(99, pct);
  }
  function limpiarTexto(t, max) { return typeof t === 'string' ? t.slice(0, max) : undefined; }
  function aplicarEstadoExterno(id, d) {
    const ex = AG.find(x => x.id === id);
    if (!ex || !d || typeof d !== 'object') return false;
    if (d.estado === 'descansando') d = Object.assign({}, d, { estado: 'reposo' });   // 'descansando' = 'reposo' (nombre interno)
    d = normEstadoAprende(d);
    const tNuevo = Date.parse(d.actualizado);
    if (isNaN(tNuevo) || ESTADOS_VALIDOS.indexOf(d.estado) === -1) return false;
    const tActual = Date.parse(ex.actualizado || '');
    if (!isNaN(tActual) && tNuevo <= tActual) return false;                       // no es más nuevo que lo que ya se muestra
    let prog = Math.max(0, Math.min(100, Number(d.progreso) || 0));
    const pasos = Array.isArray(d.pasos) ? d.pasos.slice(0, 30).map(p => ({ t: limpiarTexto(p && p.t, 80) || '', e: ['hecho', 'en_curso', 'pendiente'].indexOf(p && p.e) !== -1 ? p.e : 'pendiente', d: limpiarTexto(p && p.d, 120) })) : undefined;
    prog = progresoTarea(d.estado, prog, pasos);   // porcentaje de la tarea completa, no de un solo video
    const tarea = limpiarTexto(d.tarea, 140), detalle = limpiarTexto(d.detalle, 220);
    const cambioEst = d.estado !== ex.estado;
    const finTarea = finTareaVisto(ex, d.estado, prog >= 100 && (ex.progreso || 0) < 100);
    if (tarea !== undefined) ex.tarea = tarea;
    ex.progreso = prog; ex.detalle = detalle; ex.pasos = pasos; ex.actualizado = d.actualizado; marcarAprende(ex, d.aprende);
    ES.agentes = ES.agentes || {};
    ES.agentes[id] = Object.assign(ES.agentes[id] || {}, { estado: d.estado, tarea: ex.tarea, progreso: prog, detalle, pasos, actualizado: d.actualizado, aprende: !!d.aprende });
    if (cambioEst) iniciarCaminata3D(ex, d.estado, finTarea, false);
    else if (ex.estadoVista !== d.estado) iniciarCaminata3D(ex, d.estado, finTarea, true);   // estaba en reposo por falta de señal: vuelve a su puesto
    else if (finTarea) celebrarMision(ex);
    actualizarHUD();
    return true;
  }
  /* Claude en vivo (Joel, 2026-12-09): todo trabajo de Claude que no es un agente de la sala escribe recursos/estado-<id>.json con estado.py:
     tarea-<id> (tareas programadas), sesion-<nombre> (sesiones de Claude Code), editor-<laptop> (laptops del Editor) u otro id.
     Se descubren con una búsqueda en la carpeta recursos cada 15 s y solo se descarga el archivo que cambió (modifiedTime): el costo depende
     de los cambios, no de cuántas sesiones y tareas haya. Se muestran en 🎯 (sección «Claude en vivo») y los activos suman al contador. */
  const CARPETA_RECURSOS_ID = '119yMKDRaoKSbqbqPfz3qGhbSjYYp32ca';
  const EXTRAS = {};        // id -> { fileId, mod, d, hora }
  const EXTRA_VISIBLE_H = 18;   // lo terminado se sigue viendo 18 h
  let ultimaBusquedaExtras = 0, extraAbierto = null;
  async function leerExtras(mcp, servidor) {
    if (Date.now() - ultimaBusquedaExtras > 15000) {
      ultimaBusquedaExtras = Date.now();
      try {
        const r = await mcp.callTool(servidor, 'search_files', { query: "parentId = '" + CARPETA_RECURSOS_ID + "' and title contains 'estado-' and trashed = false", excludeContentSnippets: true, pageSize: 100 }, { cache: false });
        const lista = (r && r.payload && (r.payload.files || r.payload)) || [];
        (Array.isArray(lista) ? lista : []).forEach(f => {
          const m = /^estado-([a-z0-9_-]+)\.json$/i.exec(f && f.title || ''); if (!m || !f.id) return;
          const nid = m[1].toLowerCase();
          if (nid === 'editor') return;                                                       // ya se lee por id fijo
          if (AG.some(a => a.id === nid) || ALIAS_AGENTE[nid]) { ESTADO_DRIVE_ARCHIVOS[nid] = f.id; return; }       // agente de la sala (ej. soporte, trafico): se aplica como el Editor
          if (/^(nube|estado)$/.test(nid)) return;
          const mod = Date.parse(f.modifiedTime || '') || 0;
          if (!isNaN(mod) && mod && Date.now() - mod > EXTRA_VISIBLE_H * 3600000 * 3) return;   // archivos de hace días: ni se descargan
          EXTRAS[nid] = Object.assign(EXTRAS[nid] || {}, { fileId: f.id, modNuevo: mod });
        });
      } catch (e) {}
    }
    for (const id of Object.keys(EXTRAS)) {
      const x = EXTRAS[id];
      if (x.d && x.mod && x.modNuevo && x.modNuevo <= x.mod) continue;                       // no cambió desde la última descarga
      try {
        const r = await mcp.callTool(servidor, 'download_file_content', { fileId: x.fileId }, { cache: false });
        const b64 = r && r.payload && r.payload.content; if (!b64) continue;
        x.d = JSON.parse(new TextDecoder('utf-8').decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0)))); x.hora = Date.now(); x.mod = x.modNuevo || Date.now();
      } catch (e) {}
    }
    pintarExtras();
  }
  function grupoExtra(id, d) {
    const t = (d && d.tipo) || '';
    if (/^editor-/.test(id)) return 'laptop';
    if (t === 'tarea' || /^tarea-/.test(id)) return 'tarea';
    if (t === 'sesion' || /^sesion-/.test(id)) return 'sesion';
    return 'otro';
  }
  function nombreExtra(id, d) {
    if (d && d.nombre) return String(d.nombre).slice(0, 60);
    const base = id.replace(/^(tarea|sesion)-/, '').replace(/^editor-/, 'Editor · ').replace(/[-_]+/g, ' ');
    return base.charAt(0).toUpperCase() + base.slice(1);
  }
  function infoExtra(id) {
    const x = EXTRAS[id], d = x && x.d; if (!d) return null;
    const t = fechaAgenteMs(d.actualizado), min = isNaN(t) ? 0 : Math.floor((Date.now() - t) / 60000);
    const est0 = d.estado === 'descansando' ? 'reposo' : (d.estado || '');
    const activo = est0 === 'trabajando' || est0 === 'aprendiendo' || est0 === 'bloqueado';
    if (!activo && min > EXTRA_VISIBLE_H * 60) return null;
    const sinSenal = (est0 === 'trabajando' || est0 === 'aprendiendo') && min >= 5;
    return { id, d, min, sinSenal, activo, est: sinSenal ? 'sin_senal' : est0, grupo: grupoExtra(id, d), pr: progresoTarea(est0 === 'aprendiendo' ? 'trabajando' : est0, d.progreso, d.pasos) };
  }
  function haceTexto(min) { return min < 1 ? 'ahora' : min < 60 ? 'hace ' + min + ' min' : min < 1440 ? 'hace ' + Math.floor(min / 60) + ' h' : 'hace ' + Math.floor(min / 1440) + ' d'; }
  function pintarExtras() {
    let el = $('misClaude');
    if (!el) {
      const ref = $('misFuente'); if (!ref) return;
      el = document.createElement('div'); el.id = 'misClaude'; ref.parentNode.insertBefore(el, ref);
      el.addEventListener('click', ev => {
        const f = ev.target.closest && ev.target.closest('[data-ex]'); if (!f) return;
        if (ev.target.closest('.mis-detalle')) return;
        extraAbierto = extraAbierto === f.dataset.ex ? null : f.dataset.ex; el.dataset.h = ''; pintarExtras();
      });
    }
    const vs = Object.keys(EXTRAS).map(infoExtra).filter(Boolean);
    window.CLAUDE_ACTIVOS = vs.filter(v => v.activo && !v.sinSenal).length;   // el contador de 🎯 (10-paneles.js) lo suma
    if (!vs.length) { if (el.dataset.h !== 'vacio') { el.innerHTML = ''; el.dataset.h = 'vacio'; } return; }
    const colE = { trabajando: '#facc15', aprendiendo: '#a78bfa', esperando: '#3ddc97', bloqueado: '#ef4444', sin_senal: '#ef4444', reposo: '#6fa8ff' };
    const txtE = { trabajando: 'TRABAJANDO', aprendiendo: 'APRENDIENDO', esperando: 'TERMINÓ', bloqueado: 'BLOQUEADO', sin_senal: 'SIN SEÑAL', reposo: 'EN PAUSA' };
    const titulos = { sesion: '💬 Sesiones de Claude', tarea: '⏰ Tareas programadas', laptop: '💻 Laptops del Editor', otro: '🤖 Otros trabajos' };
    const orden = v => (v.est === 'bloqueado' || v.est === 'sin_senal') ? 0 : v.activo ? 1 : 2;
    const activos = window.CLAUDE_ACTIVOS;
    let html = '<div class="mis-sec" style="margin-top:10px">Claude en vivo · ' + activos + ' en marcha · ' + vs.length + ' en las últimas ' + EXTRA_VISIBLE_H + ' h</div>';
    ['sesion', 'tarea', 'laptop', 'otro'].forEach(g => {
      const fs = vs.filter(v => v.grupo === g).sort((a, b) => (orden(a) - orden(b)) || (a.min - b.min));
      if (!fs.length) return;
      html += '<div class="mis-sec" style="margin-top:6px;opacity:.85">' + titulos[g] + ' (' + fs.length + ')</div>';
      html += fs.map(v => {
        const d = v.d, col = colE[v.est] || '#9aa3b5', abierta = extraAbierto === v.id;
        const linea = v.sinSenal ? 'Sin señal desde hace ' + v.min + ' min' : (d.detalle || '');
        let det = '';
        if (abierta) {
          const pasos = Array.isArray(d.pasos) ? d.pasos.slice(0, 30) : [];
          det = '<div class="mis-detalle">' + (pasos.length ? '<div class="mis-sec">Paso a paso</div>' + pasos.map(p => {
            const e = p && p.e || 'pendiente', ico = e === 'hecho' ? '✓' : (e === 'en_curso' ? '▶' : '○');
            return '<div class="mis-paso ' + esc(e) + '"><span class="pi">' + ico + '</span><span>' + esc(p && p.t || '') + (p && p.d ? ' · ' + esc(p.d) : '') + '</span></div>';
          }).join('') : '') +
            '<div class="mis-sec">Actualizado</div><div style="font-size:11px;color:#c2c7d4">' + esc(String(d.actualizado || '').replace('T', ' ').slice(0, 16)) + ' UTC' + (d.equipo ? ' · ' + esc(d.equipo) : '') + ' · id ' + esc(v.id) + '</div></div>';
        }
        return '<div class="mis-fila" data-ex="' + esc(v.id) + '"><div class="mis-top"><span class="mis-dot" style="background:' + col + '"></span><b>' + esc(nombreExtra(v.id, d)) + '</b>' +
          (d.equipo ? '<span style="color:#8f96a6;font-size:10px">' + esc(d.equipo) + '</span>' : '') +
          '<span class="mis-est" style="color:' + col + '">' + txtE[v.est] + '</span></div>' +
          '<div class="mis-tarea">' + esc(d.tarea || '') + (linea ? '<br><span style="color:' + (v.sinSenal ? '#f87171' : '#8f96a6') + '">' + esc(linea) + '</span>' : '') +
          '<br><span style="color:#6b7280;font-size:10px">' + haceTexto(v.min) + '</span></div>' +
          (v.activo ? '<div class="mis-bar"><div class="barra"><i style="width:' + v.pr + '%;background:' + col + '"></i></div><b style="color:' + col + '">' + v.pr + '%</b></div>' : '') +
          det + '</div>';
      }).join('');
    });
    if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }   // solo si cambió (no se pierden clics)
  }
  setInterval(() => { try { pintarExtras(); } catch (e) {} }, 30000);   // "hace N min" y "sin señal" avanzan aunque no llegue nada
  async function iniciarEstadoDrive() {
    let mcp = null;
    try { mcp = (window.claude && window.claude.use) ? await window.claude.use('mcp') : null; } catch (e) { mcp = null; }
    if (!mcp) { estadoDriveInfo = { estado: 'sin_mcp', hora: 0 }; return; }
    let servidor = 'Google Drive';
    try {
      const lt = await mcp.listTools();
      const srv = (lt && lt.servers || []).find(x => /google.?drive/i.test(x.server));
      if (srv) servidor = srv.server;
    } catch (e) {}
    // Lectura directa por id (sin buscar, sin retraso de indexación): cada 3 s si hay trabajo en curso, cada 5 s si no
    let leyendo = false, espera = 5000;
    const leer = async () => {
      if (leyendo || document.hidden) { setTimeout(leer, espera); return; }
      leyendo = true;
      try {
        for (const [id, fileId] of Object.entries(ESTADO_DRIVE_ARCHIVOS)) {
          try {
            const r = await mcp.callTool(servidor, 'download_file_content', { fileId }, { cache: false });
            const b64 = r && r.payload && r.payload.content;
            if (!b64) throw { code: 'sin_contenido' };
            const txt = new TextDecoder('utf-8').decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0)));
            aplicarEstadoExterno(ALIAS_AGENTE[id] || id, JSON.parse(txt));
            estadoDriveInfo = { estado: 'ok', hora: Date.now() };
            espera = AG.some(a => a.estado === 'trabajando' || a.estado === 'bloqueado') ? 3000 : 5000;
          } catch (e) {
            const code = e && e.code;
            const sinPermiso = ['consent_required', 'not_granted', 'approval_required', 'blocked_by_policy', 'server_not_connected', 'needs_reauth'].indexOf(code) !== -1;
            estadoDriveInfo = { estado: sinPermiso ? 'sin_permiso' : 'error', hora: Date.now(), code: code || String(e && e.message || e) };
            espera = sinPermiso ? 60000 : 20000;   // sin permiso no se insiste cada pocos segundos
          }
        }
      } finally { leyendo = false; }
      try { await leerExtras(mcp, servidor); } catch (e) {}
      actualizarMisionesUI();
      setTimeout(leer, espera);
    };
    leer();
  }

  /* ---------- Conexión en Vivo con window.claude.use("db") ---------- */
  async function iniciarDB() {
    const db = (window.claude && window.claude.use) ? await (async () => {
      try { return await window.claude.use('db'); } catch (e) { return null; }
    })() : null;
    if (!db) {
      // Sin base de datos: se queda con el estado inicial honesto de window.ESTADO
      quitarVeloCarga();
      return;
    }
    DB = db;
    dbConectada = true;

    // Carga inicial: se espera a recibir agentes y escena desde la BD y se construye la sala UNA vez con todo ya aplicado
    // (atuendos, muebles, colores, y cada agente directamente en su sitio, sin caminar desde la mesa).
    const carga = { agentes: false, escena: false, hecha: false, docs: null };
    const construirConDatosDeBD = () => {
      if (carga.hecha || !(carga.agentes && carga.escena)) return;
      carga.hecha = true;
      if (carga.docs) {
        ES.agentes = ES.agentes || {};
        carga.docs.forEach(d => {
          ES.agentes[d.id] = { estado: d.estado || 'planeado', tarea: d.tarea !== undefined ? d.tarea : '', progreso: progresoTarea(d.estado, d.progreso, d.pasos), detalle: d.detalle, pasos: d.pasos, actualizado: d.actualizado, aprende: !!d.aprende };
          const cfg = CFG.agentes.find(x => x.id === d.id);
          if (cfg) CAMPOS_CFG_AGENTE.forEach(k => { if (d[k] !== undefined) cfg[k] = d[k]; });
          else CFG.agentes.push(Object.assign({ id: d.id }, soloCfgAgente(d)));
        });
        CFG.agentes = carga.docs.map(d => CFG.agentes.find(x => x.id === d.id)).filter(Boolean);
      }
      // Objetos añadidos antes de construir: así reciben su posición y color guardados
      if (Array.isArray(ESC.objetosExtra)) reconstruirObjetosExtra(ESC.objetosExtra);
      construirAG();
      reconstruirLuces3D();
      actualizarTexturaHeaderPizarra();
      actualizarHUD();
      AG.forEach(a => { cfgAgenteGuardada[a.id] = huellaCfgAgente(a); });
      escenaGuardadaHuella = huellaEscena();
      quitarVeloCarga();
      iniciarAutoguardado();
    };
    setTimeout(() => { if (!carga.hecha && !carga.escena) esperandoExtrasBD = true; carga.agentes = true; carga.escena = true; construirConDatosDeBD(); }, 3500);

    db.collection('agentes').onSnapshot(snap => {
      if (!snap || snap.empty) { if (!carga.hecha) { carga.agentes = true; construirConDatosDeBD(); } return; }
      const docs = snap.docs.map(d => Object.assign({ id: d.id }, clonarDeBD(d.data())))
        .map(d => d.estado === 'descansando' ? Object.assign(d, { estado: 'reposo' }) : d)
        .map(d => normEstadoAprende(d))
        .sort((a, b) => (a.orden || 99) - (b.orden || 99));
      if (!carga.hecha) { carga.docs = docs; carga.agentes = true; construirConDatosDeBD(); return; }
      docs.forEach(d => {
        const ex = AG.find(x => x.id === d.id);
        if (ex) {
          // si hay un cambio local sin guardar todavía, no se pisa con lo que llegó de la BD
          const pendienteLocal = cfgAgenteGuardada[ex.id] !== undefined && huellaCfgAgente(ex) !== cfgAgenteGuardada[ex.id];
          if (!pendienteLocal) {
            CAMPOS_CFG_AGENTE.forEach(k => { if (d[k] !== undefined) ex[k] = d[k]; });
            aplicarOutfitYAccesoriosAgente3D(ex.id);
            cfgAgenteGuardada[ex.id] = huellaCfgAgente(ex);
          }
          // Si el estado que llegó por Drive (tareas programadas) es más nuevo que este documento, no se pisa con el viejo
          const dbMasViejo = ex.actualizado && (!d.actualizado || Date.parse(d.actualizado) < Date.parse(ex.actualizado));
          if (!dbMasViejo) {
          const cambioEst = d.estado && d.estado !== ex.estado;
          const progTarea = d.progreso !== undefined ? progresoTarea(d.estado, d.progreso, d.pasos) : ex.progreso;   // % de la tarea completa
          const finTarea = finTareaVisto(ex, d.estado, progTarea >= 100 && (ex.progreso || 0) < 100);
          ex.tarea = d.tarea !== undefined ? d.tarea : ex.tarea;
          ex.progreso = progTarea;
          ex.detalle = d.detalle; ex.pasos = d.pasos; ex.actualizado = d.actualizado; marcarAprende(ex, d.aprende);   // lo que hace el agente en este momento (lo escribe el agente)
          if (cambioEst) iniciarCaminata3D(ex, d.estado, finTarea, false);
          else if (d.estado && ex.estadoVista !== d.estado && d.estado !== 'planeado') iniciarCaminata3D(ex, d.estado, finTarea, true);   // vuelve de "sin señal"
          else if (finTarea) celebrarMision(ex);
          }
        } else {
          const dst = destino3DDeAgente(d);
          const nm = threeDToNorm(dst.x, dst.z);
          charMeshes3D[d.id] = crearPersonajeGTA3D(d.id, d.color);
          AG.push(Object.assign({}, d, {
            estadoVista: d.estado, wx: dst.x, wz: dst.z, rotY: dst.rotY, pose: dst.pose,
            rx: nm.nx, ry: nm.ny, caminando: false, rutaCola: [], fasePaso: 0, celebrando: 0
          }));
        }
      });
      AG = AG.filter(x => docs.some(d => d.id === x.id));
      CFG.agentes = AG.map(a => Object.assign({ id: a.id }, soloCfgAgente(a)));
      actualizarSelectSimulador();
      actualizarHUD();
    }, () => {});

    db.doc('oficina/estado').onSnapshot(s => {
      if (s && s.exists) {
        ES = Object.assign({}, ES, clonarDeBD(s.data()));
        actualizarHUD();
      }
    }, () => {});

    let ultimoEvKey = '';
    db.doc('oficina/eventos').onSnapshot(s => {
      if (s && s.exists) {
        const lista = (s.data() && s.data().lista) || [];
        if (lista.length) {
          const top = lista[0];
          const k = (top.hora || '') + '|' + (top.agente || '') + '|' + (top.texto || '');
          if (ultimoEvKey && k !== ultimoEvKey) {
            const ag = AG.find(x => x.id === top.agente);
            mostrarToastGTA(ag ? ag.nombre : (top.agente || 'EVENTO'), top.texto || '', ag ? ag.color : COL().acento);
          }
          ultimoEvKey = k;
        }
        ES.eventos = lista;
        pintarEstadoPanel();
      }
    }, () => {});

    db.doc('oficina/diseno').onSnapshot(s => {
      if (s && s.exists) {
        const d = clonarDeBD(s.data()) || {};
        if (d.tituloPizarra !== undefined) CFG.tituloPizarra = d.tituloPizarra;
        if (d.subtituloPizarra !== undefined) CFG.subtituloPizarra = d.subtituloPizarra;
        const coloresAntes = JSON.stringify(CFG.colores);
        if (d.colores) CFG.colores = Object.assign({}, CFG.colores, d.colores);
        // El diseño suele llegar después de construir la sala: si trae colores distintos, se aplican a paredes, piso y neones
        if (JSON.stringify(CFG.colores) !== coloresAntes) aplicarColoresEscenaEnVivo();
        actualizarTexturaHeaderPizarra();
        actualizarHUD();
      }
    }, () => {});

    db.doc('oficina/escena').onSnapshot(s => {
      if (Date.now() < ignorarEcoEscenaHasta) return;
      if (!(s && s.exists)) { esperandoExtrasBD = false; if (!carga.hecha) { carga.escena = true; construirConDatosDeBD(); } return; }
      if (s && s.exists) {
        // El eco de mis propias escrituras no aporta nada, y una lectura no debe pisar cambios locales que aún no se han guardado
        if (carga.hecha && !esperandoExtrasBD) {
          if (s.metadata && s.metadata.hasPendingWrites) return;
          if (escenaGuardadaHuella !== null && huellaEscena() !== escenaGuardadaHuella) return;
        }
        const d = clonarDeBD(s.data()) || {};
        ESC = Object.assign({}, ESC, d);
        if (d.estaciones) ESC.estaciones = Object.assign({}, ESC.estaciones, d.estaciones);
        if (d.esperaMesa) ESC.esperaMesa = Object.assign({}, ESC.esperaMesa, d.esperaMesa);
        if (d.descanso)   ESC.descanso   = Object.assign({}, ESC.descanso,   d.descanso);
        if (d.efectos)    ESC.efectos    = Object.assign({}, ESC.efectos,    d.efectos);
        if (d.camara)     ESC.camara     = Object.assign({}, ESC.camara,     d.camara);
        if (!carga.hecha) { carga.escena = true; construirConDatosDeBD(); return; }
        if (esperandoExtrasBD) {
          // La escena llegó tarde: ahora sí se recrean los objetos guardados
          esperandoExtrasBD = false;
          if (Array.isArray(ESC.objetosExtra)) {
            reconstruirObjetosExtra(ESC.objetosExtra);
            aplicarPosicionesYEscalasGuardadas3D();
            aplicarColoresEscenaEnVivo();
          }
        }
        reconstruirLuces3D();
        actualizarHUD();
      }
    }, () => {});
  }

  /* ---------- Sincronización Dinámica Full-Responsive de Canvas 3D (#c) y HUD 2D (#cHud) ---------- */
  function sincronizarDimensionesStage3D() {
    const stageEl = $('stage');
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (!rect || rect.width < 100 || rect.height < 100) return;
    const targetW = Math.round(rect.width);
    const targetH = Math.round(rect.height);
    if (Math.abs(W - targetW) > 1 || Math.abs(H - targetH) > 1) {
      W = targetW;
      H = targetH;
      cv.width = W;
      cv.height = H;
      cvHud.width = W;
      cvHud.height = H;
      camera.aspect = W / H;
      camera.zoom = camera.aspect < 1 ? Math.max(0.55, 0.45 + 0.55 * camera.aspect) : 1;   // pantalla vertical: abre el encuadre para ver más sala
      camera.updateProjectionMatrix();
      renderer.setSize(W, H, false);
    }
  }
  window.addEventListener('resize', () => {
    sincronizarDimensionesStage3D();
    ajustarPosicionBarraSim();
  });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      sincronizarDimensionesStage3D();
      ajustarPosicionBarraSim();
    }, 120);
  });
  setTimeout(sincronizarDimensionesStage3D, 10);

  /* ---------- Bucle Principal de Renderizado 3D (60 FPS) ---------- */
