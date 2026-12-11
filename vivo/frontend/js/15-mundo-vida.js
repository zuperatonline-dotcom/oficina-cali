// Mundo Vida: datos, perfil y panel.
  /* =========================================================================
     MUNDO VIDA — ciudad con lugares útiles (gimnasio, nutrición, contaduría, estudio, música, hogar…), perfil con necesidades
     tipo Sims, XP y racha, agenda, avatar que camina, otras personas en línea y directorio. Todo guardado por persona.
     Parte A: catálogo de lugares, widgets, perfil, necesidades, consejos, agenda.
     ========================================================================= */
  const MUNDO_VERSION = 1;
  const NECESIDADES = {
    energia:    { n: 'Energía',     e: '😴', c: '#a78bfa' },
    nutricion:  { n: 'Nutrición',   e: '🥗', c: '#3ddc97' },
    ejercicio:  { n: 'Ejercicio',   e: '💪', c: '#f59e0b' },
    finanzas:   { n: 'Finanzas',    e: '💰', c: '#38bdf8' },
    estudio:    { n: 'Estudio',     e: '📚', c: '#818cf8' },
    creatividad:{ n: 'Creatividad', e: '🎵', c: '#ec4899' },
    negocio:    { n: 'Negocio',     e: '📈', c: '#d97757' },
    animo:      { n: 'Ánimo',       e: '😊', c: '#facc15' },
    social:     { n: 'Social',      e: '🤝', c: '#22d3ee' },
    hogar:      { n: 'Hogar',       e: '🏠', c: '#fb923c' }
  };
  const CATEGORIAS_LUGAR = {
    negocio: { n: 'Negocio', e: '🏢' }, fitness: { n: 'Fitness', e: '💪' }, salud: { n: 'Salud', e: '🥗' },
    finanzas: { n: 'Finanzas', e: '📊' }, estudio: { n: 'Estudio', e: '🧪' }, creativo: { n: 'Música', e: '🎵' },
    hogar: { n: 'Hogar', e: '🏠' }, social: { n: 'Social', e: '☕' }
  };
  const CAT_GASTO = ['Comida', 'Transporte', 'Hogar', 'Salud', 'Ocio', 'Negocio', 'Estudio', 'Otros'];

  /* Catálogo: dimensiones (w × d × h en metros), color, widgets por defecto, anfitrión y frases de consejo según el avance (bajo/medio/alto) */
  const LUGARES_TIPOS = {
    gimnasio: { nombre: 'Gimnasio', e: '💪', cat: 'fitness', color: '#f59e0b', w: 18, d: 14, h: 7.2, nec: 'ejercicio',
      host: { nombre: 'Entrenador', rol: 'Tu entrenador', color: 0xf97316 },
      frases: { bajo: 'Hoy no has entrenado todavía. Con 20 minutos ya cuenta: calienta y empieza por lo básico.', medio: 'Vas por buen camino. Termina tu rutina y estira antes de irte.', alto: 'Rutina completa. Descansa, hidrátate y come proteína.' },
      widgets: () => [
        WG.check('Rutina de hoy', ['Calentamiento 10 min', 'Fuerza 45 min', 'Cardio 20 min', 'Estiramiento 10 min'], { nec: 'ejercicio' }),
        WG.cont('Minutos de ejercicio', 'min', 45, 15, 'ejercicio'),
        WG.reg('Peso corporal', 'kg', null, 0), WG.reg('Cintura', 'cm', null, 0), WG.cita('Sesiones con el entrenador')] },
    clinica: { nombre: 'Clínica de Nutrición', e: '🥗', cat: 'salud', color: '#3ddc97', w: 16, d: 14, h: 6.4, nec: 'nutricion',
      host: { nombre: 'Nutriólogo', rol: 'Tu nutriólogo', color: 0x10b981 },
      frases: { bajo: 'Aún falta mucho por hoy: toma agua y registra tus comidas.', medio: 'Buen avance. Completa tus comidas y tu agua.', alto: 'Día de nutrición completo. Mantén la constancia.' },
      widgets: () => [
        WG.cont('Agua', 'vasos', 8, 1, 'nutricion'),
        WG.check('Comidas del día', ['Desayuno', 'Almuerzo', 'Cena', 'Merienda saludable'], { nec: 'nutricion' }),
        WG.reg('Peso', 'kg', null, 0), WG.cita('Consultas'), WG.nota('Plan de comidas')] },
    contaduria: { nombre: 'Contaduría', e: '📊', cat: 'finanzas', color: '#38bdf8', w: 17, d: 14, h: 8.4, nec: 'finanzas',
      host: { nombre: 'Contador', rol: 'Tu contador', color: 0x0ea5e9 },
      frases: { bajo: 'Hoy no has registrado movimientos. Anota ingresos y gastos para no perder el control.', medio: 'Vas bien. Revisa los pagos que vencen esta semana.', alto: 'Finanzas al día. Buen momento para apartar algo de ahorro.' },
      widgets: () => [
        WG.fin(0),
        WG.check('Pendientes contables', ['Registrar ingresos de hoy', 'Registrar gastos de hoy', 'Revisar pagos por vencer'], { nec: 'finanzas' }),
        WG.meta('Meta de ahorro', 0, 'USD', 'finanzas'), WG.cita('Pagos y vencimientos'), WG.nota('Notas contables')] },
    laboratorio: { nombre: 'Laboratorio / Universidad', e: '🧪', cat: 'estudio', color: '#a78bfa', w: 16, d: 13, h: 7.0, nec: 'estudio',
      host: { nombre: 'Tutor', rol: 'Tu tutor de estudio', color: 0x8b5cf6 },
      frases: { bajo: 'Todavía no estudias hoy. Empieza con un bloque corto de 25 minutos, sin celular.', medio: 'Buen ritmo. Cierra tus tareas de hoy antes de cenar.', alto: 'Estudio del día cumplido. Repasa 10 minutos antes de dormir.' },
      widgets: () => [
        WG.cont('Horas de estudio', 'h', 3, 0.5, 'estudio'),
        WG.check('Tareas de hoy', ['Repasar apuntes', 'Hacer tarea / informe', 'Practicar ejercicios'], { nec: 'estudio' }),
        WG.cita('Exámenes y entregas'), WG.meta('Avance de la licenciatura', 100, '%', 'estudio'), WG.nota('Apuntes rápidos')] },
    estudio_musica: { nombre: 'Estudio de Música', e: '🎵', cat: 'creativo', color: '#ec4899', w: 15, d: 13, h: 6.0, nec: 'creatividad',
      host: { nombre: 'Productor', rol: 'Tu productor', color: 0xec4899 },
      frases: { bajo: 'Hoy no has creado nada. Abre el beat y escribe 8 compases, solo eso.', medio: 'Buen flujo. Termina la idea antes de que se enfríe.', alto: 'Sesión cumplida. Guarda las ideas y respalda los archivos.' },
      widgets: () => [
        WG.cont('Minutos creando', 'min', 60, 15, 'creatividad'),
        WG.check('Producción', ['Escribir letra', 'Grabar', 'Mezcla', 'Publicar contenido'], { nec: 'creatividad' }),
        WG.meta('Lanzamiento', 0, 'canciones', 'creatividad'), WG.nota('Ideas y letras')] },
    hogar: { nombre: 'Casa', e: '🏠', cat: 'hogar', color: '#fbbf24', w: 13, d: 11, h: 6.2, nec: 'hogar',
      host: { nombre: 'Asistente del hogar', rol: 'Tu hogar', color: 0xf59e0b },
      frases: { bajo: 'Empieza por lo simple: tiende la cama y ordena un espacio.', medio: 'Casa casi lista. Cierra lo que falta y descansa.', alto: 'Hogar en orden. Duerme a tu hora para recuperar energía.' },
      widgets: () => [
        WG.reg('Horas de sueño', 'h', 'energia', 7), WG.reg('Ánimo (1 a 5)', '', 'animo', 0),
        WG.check('Rutina del hogar', ['Tender la cama', 'Ordenar', 'Cocinar / lavar platos'], { nec: 'hogar' }), WG.nota('Pendientes de la casa')] },
    cafe: { nombre: 'Café Central', e: '☕', cat: 'social', color: '#22d3ee', w: 13, d: 11, h: 5.2, nec: 'social',
      host: { nombre: 'Barista', rol: 'Punto de encuentro', color: 0x22d3ee },
      frases: { bajo: 'Escribe a alguien hoy: un mensaje corto mantiene vivas las relaciones.', medio: 'Buen contacto. Agenda ese plan que tienes pendiente.', alto: 'Día social cumplido. Disfruta.' },
      widgets: () => [
        WG.check('Conectar', ['Escribir a un amigo o familiar', 'Salir o ver gente'], { nec: 'social' }), WG.cita('Planes'), WG.nota('Ideas de planes')] }
  };
  const SEDE_LUGAR = { e: '🏢', cat: 'negocio', color: '#d97757', nec: 'negocio',
    host: { nombre: 'Jefe de operaciones', rol: 'CALI', color: 0xd97757 },
    frases: { bajo: 'Revisa tus pendientes de ventas: WhatsApp, campañas y videos por aprobar.', medio: 'Buen avance. Cierra lo pendiente del día y registra las ventas.', alto: 'Operación del día al corriente.' },
    widgets: () => [
      WG.check('Rutina de ventas', ['Revisar WhatsApp pendientes', 'Responder consultas', 'Revisar campañas', 'Aprobar videos del Editor', 'Registrar ventas del día'], { nec: 'negocio' }),
      WG.reg('Ventas del día', 'USD', 'negocio', 0), WG.meta('Meta mensual de ventas', 0, 'USD', 'negocio'), WG.nota('Notas del negocio')] };

  /* Lugares que se crean por defecto la primera vez (posiciones pensadas para un orden urbano lógico, sin tocar tus edificios) */
  const LUGARES_DEFAULT = [
    { id: 'lg_gimnasio',   tipo: 'gimnasio',       x: 90,  z: -12, rotY: -Math.PI / 2 },
    { id: 'lg_clinica',    tipo: 'clinica',        x: 90,  z: -42, rotY: -Math.PI / 2 },
    { id: 'lg_musica',     tipo: 'estudio_musica', x: 90,  z: 10,  rotY: -Math.PI / 2 },
    { id: 'lg_contaduria', tipo: 'contaduria',     x: -90, z: -12, rotY: Math.PI / 2 },
    { id: 'lg_laboratorio',tipo: 'laboratorio',    x: -90, z: -42, rotY: Math.PI / 2 },
    { id: 'lg_hogar',      tipo: 'hogar',          x: -90, z: 10,  rotY: Math.PI / 2 },
    { id: 'lg_cafe',       tipo: 'cafe',           x: 46,  z: 62,  rotY: Math.PI }
  ];

  function uidCorto() { return Math.random().toString(36).slice(2, 8); }
  const WG = {
    check: (titulo, items, o) => ({ id: uidCorto(), tipo: 'check', titulo, diario: true, nec: (o && o.nec) || null, items: items.map(t => ({ t, ult: null })) }),
    cont: (titulo, unidad, meta, paso, nec) => ({ id: uidCorto(), tipo: 'cont', titulo, unidad, meta, paso: paso || 1, nec: nec || null, v: {} }),
    reg: (titulo, unidad, nec, meta) => ({ id: uidCorto(), tipo: 'reg', titulo, unidad, nec: nec || null, meta: meta || 0, e: [] }),
    meta: (titulo, obj, unidad, nec) => ({ id: uidCorto(), tipo: 'meta', titulo, obj: obj || 0, act: 0, unidad, nec: nec || null }),
    fin: (presupuesto) => ({ id: uidCorto(), tipo: 'fin', titulo: 'Ingresos y gastos', nec: 'finanzas', presupuesto: presupuesto || 0, e: [] }),
    cita: (titulo) => ({ id: uidCorto(), tipo: 'cita', titulo, c: [] }),
    nota: (titulo) => ({ id: uidCorto(), tipo: 'nota', titulo, texto: '' })
  };
  function infoLugar(ed) {
    if (!ed) return null;
    if (ed.id === 'ed_sede') return Object.assign({ nombre: ed.nombre || 'Sede CALI' }, SEDE_LUGAR);
    const t = LUGARES_TIPOS[ed.tipo];
    return t ? Object.assign({}, t, { nombre: (ed.nombre && ed.nombre.trim()) || t.nombre, color: ed.color || t.color }) : null;
  }
  function esLugar(ed) { return !!(ed && (ed.id === 'ed_sede' || LUGARES_TIPOS[ed.tipo])); }

  /* ---------- Fechas (hora local) ---------- */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fechaStr(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function hoyStr() { return fechaStr(new Date()); }
  function mesStr(f) { return (f || hoyStr()).slice(0, 7); }
  function diasEntre(a, b) { return Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 86400000); }
  function fmtNum(n) { n = Number(n) || 0; return Math.abs(n) >= 100 || Number.isInteger(n) ? String(Math.round(n * 100) / 100) : String(Math.round(n * 100) / 100); }

  /* ---------- Perfil: guardado local siempre, y en la BD (privado por persona) si hay sesión ---------- */
  const VIDA = { perfil: null, slug: null, datos: null, uid: null, userCap: null, listo: false, sucio: false, timer: null, dbUnsub: null };
  function slugPerfil(n) { return String(n || 'invitado').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 24) || 'invitado'; }
  function perfilNuevo(nombre) {
    return { v: 1, nombre, mod: 0, xp: 0, racha: 0, mejorRacha: 0, ultDia: null, scores: {}, xpKeys: {}, xpDia: '', lugares: {}, color: '#35d6ff' };
  }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function datosLugar(id, ed) {
    const D = VIDA.datos; if (!D) return null;
    if (!D.lugares[id]) {
      const inf = infoLugar(ed || (ESC.edificiosExterior || []).find(x => x.id === id));
      D.lugares[id] = { widgets: inf ? inf.widgets() : [] }; VIDA.semillaNueva = true;
    }
    return D.lugares[id];
  }
  function vidaMarcarCambio() {
    if (!VIDA.datos) return;
    VIDA.datos.mod = Date.now(); VIDA.sucio = true;
    clearTimeout(VIDA.timer); VIDA.timer = setTimeout(vidaGuardar, 900);
  }
  function recortarDatos(D) {
    Object.values(D.lugares).forEach(L => (L.widgets || []).forEach(w => {
      if (w.e && w.e.length > 400) w.e = w.e.slice(-400);
      if (w.v) { const ks = Object.keys(w.v).sort(); while (ks.length > 120) delete w.v[ks.shift()]; }
    }));
    const sk = Object.keys(D.scores).sort(); while (sk.length > 60) delete D.scores[sk.shift()];
  }
  async function vidaGuardar() {
    if (!VIDA.datos || !VIDA.sucio) return;
    VIDA.sucio = false;
    recortarDatos(VIDA.datos);
    const json = JSON.stringify(VIDA.datos);
    lsSet('cali_vida_' + VIDA.slug, json);
    if (DB && VIDA.uid) {
      try { await DB.doc('data/users/' + VIDA.uid + '/vida_' + VIDA.slug).set(JSON.parse(json)); }
      catch (e) { VIDA.sucio = true; }
    }
  }
  function vidaAplicarRemoto(d) {
    if (!d || typeof d !== 'object' || !d.lugares) return false;
    if (VIDA.datos && (d.mod || 0) <= (VIDA.datos.mod || 0)) return false;
    VIDA.datos = JSON.parse(JSON.stringify(d));
    lsSet('cali_vida_' + VIDA.slug, JSON.stringify(VIDA.datos));
    return true;
  }
  function vidaCargarPerfil(nombre) {
    VIDA.perfil = nombre; VIDA.slug = slugPerfil(nombre);
    lsSet('cali_perfil', nombre);
    let D = null;
    try { D = JSON.parse(lsGet('cali_vida_' + VIDA.slug) || 'null'); } catch (e) {}
    VIDA.datos = (D && D.lugares) ? D : perfilNuevo(nombre);
    try { mundoMigrar(); listaLugares().forEach(ed => datosLugar(ed.id, ed)); } catch (e) { console.error('semilla vida', e); }
    if (VIDA.semillaNueva) { VIDA.semillaNueva = false; vidaMarcarCambio(); }   // cada lugar trae sus bloques por defecto desde el primer día
    if (VIDA.dbUnsub) { try { VIDA.dbUnsub(); } catch (e) {} VIDA.dbUnsub = null; }
    if (DB && VIDA.uid) {
      try {
        VIDA.dbUnsub = DB.doc('data/users/' + VIDA.uid + '/vida_' + VIDA.slug).onSnapshot(s => {
          if (s && s.exists) { const d = clonarDeBD(s.data()); if (d && vidaAplicarRemoto(d)) { vidaRefrescarUI(); } }
          else if (VIDA.datos && VIDA.datos.mod) { VIDA.sucio = true; vidaGuardar(); }
        }, () => {});
      } catch (e) {}
    }
    vidaCerrarDia();
    vidaRefrescarUI();
  }

  /* ---------- Necesidades, XP, racha y consejos ---------- */
  function widgetHoy(w, hoy) {
    // devuelve { f: 0..1 o null (sin medida), t: texto corto }
    if (w.tipo === 'check') {
      const tot = w.items.length; if (!tot) return { f: null, t: '' };
      const hechos = w.items.filter(i => w.diario ? i.ult === hoy : !!i.hecho).length;
      return { f: hechos / tot, t: hechos + '/' + tot };
    }
    if (w.tipo === 'cont') { const v = Number((w.v || {})[hoy]) || 0; return { f: w.meta > 0 ? Math.min(1, v / w.meta) : (v > 0 ? 1 : 0), t: fmtNum(v) + (w.meta ? '/' + fmtNum(w.meta) : '') + ' ' + (w.unidad || '') }; }
    if (w.tipo === 'reg') {
      const hoyE = (w.e || []).filter(x => x.f === hoy); const ult = hoyE[hoyE.length - 1];
      if (!ult) return { f: 0, t: 'sin registro hoy' };
      return { f: w.meta > 0 ? Math.min(1, ult.v / w.meta) : 1, t: fmtNum(ult.v) + ' ' + (w.unidad || '') };
    }
    if (w.tipo === 'meta') return { f: w.obj > 0 ? Math.max(0, Math.min(1, w.act / w.obj)) : null, t: fmtNum(w.act) + (w.obj ? '/' + fmtNum(w.obj) : '') + ' ' + (w.unidad || '') };
    if (w.tipo === 'fin') { const n = (w.e || []).filter(x => x.f === hoy).length; return { f: n > 0 ? 1 : 0, t: n ? n + ' mov. hoy' : 'sin movimientos hoy' }; }
    return { f: null, t: '' };
  }
  function necesidadesHoy() {
    const D = VIDA.datos, hoy = hoyStr(), acc = {};
    if (!D) return acc;
    Object.keys(D.lugares).forEach(id => (D.lugares[id].widgets || []).forEach(w => {
      if (!w.nec || !NECESIDADES[w.nec]) return;
      const r = widgetHoy(w, hoy); if (r.f === null) return;
      (acc[w.nec] = acc[w.nec] || []).push(r.f);
    }));
    const out = {};
    Object.keys(acc).forEach(k => { out[k] = acc[k].reduce((a, b) => a + b, 0) / acc[k].length; });
    return out;
  }
  function puntajeDia() { const n = necesidadesHoy(), ks = Object.keys(n); return ks.length ? ks.reduce((a, k) => a + n[k], 0) / ks.length : 0; }
  function nivelDeXP(xp) { return Math.floor(Math.sqrt(Math.max(0, xp) / 60)) + 1; }
  function xpParaNivel(n) { return 60 * (n - 1) * (n - 1); }
  function vidaXP(n, clave) {
    const D = VIDA.datos; if (!D) return;
    const hoy = hoyStr();
    if (D.xpDia !== hoy) { D.xpDia = hoy; D.xpKeys = {}; }
    if (clave) { if (D.xpKeys[clave]) return; D.xpKeys[clave] = 1; }
    const nivAntes = nivelDeXP(D.xp);
    D.xp += n;
    if (nivelDeXP(D.xp) > nivAntes) { aviso('🎉 ¡Subiste al nivel ' + nivelDeXP(D.xp) + '!'); mundoVibrar([60, 40, 90]); mundoSonar('mision'); }
  }
  /* Al cambiar de día se cierra el anterior: racha si llegó al 50 % */
  function vidaCerrarDia() {
    const D = VIDA.datos; if (!D) return;
    const hoy = hoyStr();
    if (D.ultDia && D.ultDia !== hoy) {
      const ayer = D.scores[D.ultDia] || 0;
      const sinFalla = diasEntre(D.ultDia, hoy) === 1;
      if (ayer >= 0.5 && sinFalla) { D.racha += 1; }
      else if (ayer >= 0.5) { D.racha = 1; } else { D.racha = 0; }
      D.mejorRacha = Math.max(D.mejorRacha || 0, D.racha);
    }
    D.ultDia = hoy;
    D.scores[hoy] = puntajeDia();
  }
  function saludo() { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : (h < 19 ? 'Buenas tardes' : 'Buenas noches'); }
  function consejoLugar(ed) {
    const inf = infoLugar(ed); if (!inf) return '';
    const n = necesidadesHoy()[inf.nec];
    const f = inf.frases;
    if (n === undefined) return saludo() + '. ' + f.medio;
    return saludo() + '. ' + (n < 0.34 ? f.bajo : (n < 0.8 ? f.medio : f.alto));
  }
  function consejosGenerales() {
    const n = necesidadesHoy(), out = [];
    Object.keys(n).sort((a, b) => n[a] - n[b]).slice(0, 3).forEach(k => {
      if (n[k] >= 0.8) return;
      const lg = [{ id: 'ed_sede' }].concat(ESC.edificiosExterior || []).find(ed => { const inf = infoLugar(ed); return inf && inf.nec === k; });
      const inf = lg ? infoLugar(lg) : null;
      out.push({ nec: k, lugarId: lg ? lg.id : null, texto: NECESIDADES[k].e + ' ' + NECESIDADES[k].n + ' al ' + Math.round(n[k] * 100) + '%' + (inf ? ' · ' + inf.nombre : '') });
    });
    return out;
  }
  function agendaProxima(dias) {
    const D = VIDA.datos, out = []; if (!D) return out;
    const hoy = hoyStr(), lim = fechaStr(new Date(Date.now() + dias * 86400000));
    Object.keys(D.lugares).forEach(id => (D.lugares[id].widgets || []).forEach(w => {
      if (w.tipo !== 'cita') return;
      (w.c || []).forEach((c, i) => { if (c.f >= hoy && c.f <= lim) out.push({ f: c.f, h: c.h || '', t: c.t, lugarId: id, wid: w.id, i, w: w.titulo }); });
    }));
    return out.sort((a, b) => (a.f + a.h).localeCompare(b.f + b.h));
  }

  /* ---------- Parte B: panel "Mi Vida" (Hoy · Mundo · Lugar · Yo) ---------- */
  const MUNDO = { soloVer: lsGet('cali_solover') === '1', sonidos: lsGet('cali_notif_sonido') !== '0', vibracion: lsGet('cali_notif_vib') !== '0' };
  const VIDAUI = { tab: 'hoy', lugarId: null, confirm: null, editW: false };
  function mundoVibrar(p) { try { if (MUNDO.vibracion && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function mundoSonar(k) { try { if (MUNDO.sonidos && typeof sonar === 'function') sonar(k); } catch (e) {} }
  function puedeEditarMundo() { return MUNDO_ES_DUENO && !MUNDO.soloVer; }

  (function estilosVida() {
    const st = document.createElement('style');
    st.id = 'cssVida';
    st.textContent = `
    #btnVida{position:absolute;right:70px;bottom:12px;z-index:14;width:46px;height:46px;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#0d1018f2;border:1.5px solid #3ddc97aa;box-shadow:0 6px 18px #000a;cursor:pointer;font-size:21px}
    #btnVida.abierto{background:#3ddc97;border-color:#bbf7d0}
    #btnVida .vb{position:absolute;top:-7px;right:-6px;min-width:30px;padding:0 5px;height:18px;border-radius:99px;background:#16a34a;color:#fff;border:2px solid #0d1018;font:800 10px/14px Inter,sans-serif;text-align:center}
    #ayudaCam{right:134px !important}
    #panelVida{position:absolute;top:116px;right:14px;z-index:68;width:370px;max-height:calc(100% - 150px);overflow-y:auto;background:rgba(11,14,21,.97);border:1px solid rgba(61,220,151,.45);border-radius:13px;padding:12px 13px;color:#e5e9f0;font-size:12px;box-shadow:0 14px 36px rgba(0,0,0,.82);backdrop-filter:blur(10px);display:none}
    #panelVida h3{margin:0 0 6px;font-size:13px;display:flex;justify-content:space-between;align-items:center;color:#86efac}
    .vd-tabs{display:flex;gap:4px;margin:6px 0 9px}
    .vd-tabs button{flex:1;padding:6px 4px;font-size:11.5px}
    .vd-tabs button.on{background:#16a34a;border-color:#86efac;color:#fff;font-weight:700}
    .vd-xp{display:flex;align-items:center;gap:8px;font-size:11px;color:#9aa3b5}
    .vd-xp .bar{flex:1;margin:0;height:7px}
    .vd-xp .bar i{background:linear-gradient(90deg,#22c55e,#facc15)}
    .vd-need{display:grid;grid-template-columns:22px 1fr 36px;align-items:center;gap:6px;margin:4px 0;font-size:11.5px}
    .vd-need .b{height:9px;border-radius:5px;background:#1f2533;overflow:hidden}.vd-need .b i{display:block;height:100%;border-radius:5px;transition:width .4s}
    .vd-need.sin{opacity:.35}
    .vd-sec{font:700 10px Inter,sans-serif;letter-spacing:.08em;color:#8f96a6;margin:11px 0 5px;text-transform:uppercase}
    .vd-row{display:flex;align-items:center;gap:8px;padding:6px 4px;border-top:1px solid #ffffff10}
    .vd-row:first-child{border-top:none}
    .vd-row b{font-weight:600;color:#f1f5f9}
    .vd-row small{color:#8f96a6;display:block;font-size:10.5px}
    .vd-row .fl{flex:1;min-width:0}
    .vd-btn{padding:5px 9px;font-size:11px;border-radius:7px}
    .vd-w{border:1px solid #ffffff14;border-radius:10px;padding:9px 10px;margin:8px 0;background:#ffffff06}
    .vd-wh{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;font-weight:700;font-size:12px;color:#f1f5f9}
    .vd-wh span.t{flex:1}
    .vd-chk{display:flex;align-items:center;gap:8px;padding:5px 2px;cursor:pointer;font-size:12px}
    .vd-chk.ok span{text-decoration:line-through;color:#7fd9a0}
    .vd-chk input{width:20px;height:20px;margin:0;flex-shrink:0}
    .vd-inl{display:flex;gap:5px;margin-top:6px;flex-wrap:wrap}
    .vd-inl input,.vd-inl select{flex:1;min-width:70px;padding:6px 7px;font-size:12px}
    .vd-big{display:flex;align-items:center;justify-content:center;gap:12px;margin:4px 0}
    .vd-big b{font-size:20px;min-width:96px;text-align:center}
    .vd-big button{width:40px;height:40px;font-size:18px;border-radius:50%;padding:0}
    .vd-bub{background:#0f2a1c;border:1px solid #16a34a88;border-radius:10px;padding:8px 10px;margin:6px 0 4px;font-size:12px;line-height:1.4;color:#d1fae5}
    .vd-bub small{display:block;color:#6ee7b7;margin-bottom:3px;font-weight:700}
    .vd-bub em{display:block;margin-top:4px;color:#6b7f74;font-size:10px;font-style:normal}
    .vd-spark{width:100%;height:34px;display:block}
    .vd-mini{font-size:10.5px;color:#8f96a6}
    .vd-chips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
    .vd-chips button{padding:7px 12px}
    .vd-chips button.on{background:#16a34a;border-color:#86efac;color:#fff}
    .vd-warn{color:#fbbf24;font-size:11px;margin:6px 0}
    .vd-aqui{font-size:10px;color:#22d3ee}
    @media (max-width:820px),(pointer:coarse) and (max-width:1024px){
      #btnVida{width:54px !important;height:54px !important;right:calc(max(12px,env(safe-area-inset-right,12px)) + 64px) !important;bottom:max(12px,env(safe-area-inset-bottom,12px)) !important;font-size:24px}
      #panelVida{position:fixed !important;left:max(6px,env(safe-area-inset-left,6px)) !important;right:max(6px,env(safe-area-inset-right,6px)) !important;top:auto !important;bottom:max(6px,env(safe-area-inset-bottom,6px)) !important;width:auto !important;max-height:64dvh !important;padding:12px !important;border-radius:16px 16px 12px 12px !important;z-index:93 !important;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;font-size:14px !important}
      #panelVida.colapsado{max-height:none !important;overflow:hidden !important}
      #panelVida button,#panelVida select{min-height:42px;font-size:13px}
      #panelVida input:not([type=checkbox]){min-height:42px}
      #panelVida .vd-chk{min-height:44px}
      #panelVida .vd-chk input{width:26px;height:26px}
      .vd-need{font-size:13px}.vd-row small{font-size:12px}.vd-mini{font-size:12px}
      #panelVida .vd-btn{padding:8px 11px;font-size:13px}
    }
    @media (pointer:coarse) and (orientation:landscape) and (max-height:520px){
      #panelVida{left:auto !important;width:min(420px,56%) !important;top:calc(max(6px,env(safe-area-inset-top,6px)) + 52px) !important;bottom:8px !important;max-height:none !important;border-radius:14px !important}
      #btnVida{bottom:8px !important}
    }
    body.menus-ocultos #btnVida,body.menus-ocultos #panelVida,body.vista-limpia-total #btnVida,body.vista-limpia-total #panelVida{opacity:0 !important;pointer-events:none !important}`;
    document.head.appendChild(st);
  })();

  (function crearDomVida() {
    const stage = $('stage');
    const b = document.createElement('button');
    b.id = 'btnVida'; b.type = 'button'; b.setAttribute('aria-label', 'Mi Vida'); b.title = 'Mi Vida: necesidades, lugares, agenda';
    b.innerHTML = '🧬<span class="vb" id="vidaBadge">0%</span>';
    stage.appendChild(b);
    const p = document.createElement('div');
    p.id = 'panelVida';
    p.innerHTML = '<div class="sheet-drag-handle"></div><h3><span id="vidaTitulo">🧬 Mi Vida</span><button id="vidaCerrar" type="button" style="padding:3px 9px" aria-label="Cerrar">✕</button></h3><div id="vidaCuerpo"></div>';
    stage.appendChild(p);
    b.addEventListener('click', () => { if (p.style.display === 'block') vidaCerrarPanel(); else vidaAbrir(VIDAUI.tab, VIDAUI.lugarId); });
    p.querySelector('#vidaCerrar').addEventListener('click', vidaCerrarPanel);
    p.addEventListener('click', vidaClick);
    p.addEventListener('change', vidaChange);
  })();
  function vidaCerrarPanel() { $('panelVida').style.display = 'none'; $('btnVida').classList.remove('abierto'); }
  function vidaAbrir(tab, lugarId) {
    mundoMigrar();
    if (!VIDA.datos) { const g = lsGet('cali_perfil'); if (g) vidaCargarPerfil(g); }
    VIDAUI.tab = (tab === 'lugar' && !lugarId) ? 'hoy' : (tab || 'hoy');
    if (lugarId) VIDAUI.lugarId = lugarId;
    cerrarPanelesDerechosExcepto('panelVida');
    const p = $('panelVida'); p.style.display = 'block'; p.classList.remove('colapsado');
    $('btnVida').classList.add('abierto');
    vidaRender();
  }
  function vidaRefrescarUI() {
    if (VIDA.datos) { VIDA.datos.scores[hoyStr()] = puntajeDia(); }
    const bd = $('vidaBadge'); if (bd) bd.textContent = VIDA.datos ? Math.round(puntajeDia() * 100) + '%' : '—';
    const p = $('panelVida'); if (p && p.style.display === 'block') vidaRender();
  }
  function barraHTML(f, c) { return '<div class="b"><i style="width:' + Math.round(Math.max(0, Math.min(1, f)) * 100) + '%;background:' + c + '"></i></div>'; }
  function quienEstaEn(id) {
    const out = [];
    (MUNDO_PEERS_LISTA || []).forEach(pe => { if (pe.lugar === id) out.push(pe.nombre); });
    return out;
  }

  function vidaRender() {
    const cu = $('vidaCuerpo'); if (!cu) return;
    const D = VIDA.datos;
    if (!D) {
      const nombres = ['Joel', 'Dana'];
      cu.innerHTML = '<div class="vd-sec">¿Quién eres?</div><div class="vd-chips">' + nombres.map(n => '<button data-a="perfil" data-n="' + n + '">' + n + '</button>').join('') + '</div>' +
        '<div class="vd-inl"><input id="vdPerfilNuevo" maxlength="20" placeholder="Otro nombre"><button class="vd-btn" data-a="perfilnuevo">Entrar</button></div>' +
        '<div class="vd-mini" style="margin-top:8px">Tus datos de vida se guardan por persona y no los ve nadie más. Joel y Dana usan la misma cuenta, por eso se elige el perfil.</div>';
      $('vidaTitulo').textContent = '🧬 Mi Vida'; return;
    }
    const niv = nivelDeXP(D.xp), base = xpParaNivel(niv), sig = xpParaNivel(niv + 1);
    $('vidaTitulo').textContent = '🧬 ' + D.nombre + ' · Nivel ' + niv;
    const tabs = [['hoy', '📅 Hoy'], ['mundo', '🗺️ Mundo'], ['lugar', '📋 Lugar'], ['yo', '👤 Yo']];
    let h = '<div class="vd-xp"><span>⭐ ' + D.xp + ' XP</span><div class="bar"><i style="width:' + Math.round(100 * (D.xp - base) / Math.max(1, sig - base)) + '%"></i></div><span>🔥 ' + (D.racha || 0) + ' d</span></div>';
    h += '<div class="vd-tabs">' + tabs.map(t => '<button data-a="tab" data-t="' + t[0] + '" class="' + (VIDAUI.tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div>';
    if (VIDAUI.tab === 'hoy') h += vistaHoy();
    else if (VIDAUI.tab === 'mundo') h += vistaMundo();
    else if (VIDAUI.tab === 'lugar') h += vistaLugar();
    else h += vistaYo();
    cu.innerHTML = h;
  }

  function vistaHoy() {
    const D = VIDA.datos, hoy = hoyStr(), n = necesidadesHoy();
    let h = '<div class="vd-sec">Mis necesidades hoy · ' + Math.round(puntajeDia() * 100) + '%</div>';
    Object.keys(NECESIDADES).forEach(k => {
      const N = NECESIDADES[k], v = n[k];
      h += '<div class="vd-need' + (v === undefined ? ' sin' : '') + '"><span>' + N.e + '</span><div><div style="display:flex;justify-content:space-between"><span>' + N.n + '</span></div>' + barraHTML(v === undefined ? 0 : v, N.c) + '</div><b>' + (v === undefined ? '—' : Math.round(v * 100) + '%') + '</b></div>';
    });
    const cons = consejosGenerales();
    if (cons.length) {
      h += '<div class="vd-sec">Lo que más te falta</div>';
      cons.forEach(c => { h += '<div class="vd-row"><div class="fl"><b>' + esc(c.texto) + '</b></div>' + (c.lugarId ? '<button class="vd-btn" data-a="abrir" data-id="' + esc(c.lugarId) + '">Abrir</button>' : '') + '</div>'; });
    }
    const pend = [];
    Object.keys(D.lugares).forEach(id => (D.lugares[id].widgets || []).forEach(w => {
      if (w.tipo !== 'check') return;
      w.items.forEach((it, i) => { if (!(w.diario ? it.ult === hoy : it.hecho)) pend.push({ id, w, i, it }); });
    }));
    h += '<div class="vd-sec">Pendientes de hoy (' + pend.length + ')</div>';
    if (!pend.length) h += '<div class="vd-mini">Nada pendiente. Buen trabajo.</div>';
    pend.slice(0, 8).forEach(p => {
      const ed = p.id === 'ed_sede' ? { id: 'ed_sede' } : (ESC.edificiosExterior || []).find(x => x.id === p.id), inf = infoLugar(ed);
      h += '<label class="vd-chk"><input type="checkbox" data-a="chk" data-l="' + esc(p.id) + '" data-w="' + p.w.id + '" data-i="' + p.i + '"><span>' + (inf ? inf.e + ' ' : '') + esc(p.it.t) + '</span></label>';
    });
    const ag = agendaProxima(7);
    h += '<div class="vd-sec">Agenda · próximos 7 días</div>';
    if (!ag.length) h += '<div class="vd-mini">Sin citas ni vencimientos. Agrégalos en cada lugar.</div>';
    ag.slice(0, 6).forEach(c => { h += '<div class="vd-row"><div class="fl"><b>' + esc(c.t) + '</b><small>' + (c.f === hoy ? 'Hoy' : c.f) + (c.h ? ' · ' + esc(c.h) : '') + ' · ' + esc(c.w) + '</small></div><button class="vd-btn" data-a="abrir" data-id="' + esc(c.lugarId) + '">Ver</button></div>'; });
    const sc = Object.keys(D.scores).sort().slice(-7);
    if (sc.length > 1) h += '<div class="vd-sec">Últimos días</div>' + sparkSVG(sc.map(k => D.scores[k] * 100), 100);
    h += '<div class="vd-mini" style="margin-top:8px">Las barras salen de lo que registras en cada lugar. Si una necesidad no tiene datos, aparece apagada.</div>';
    return h;
  }

  function sparkSVG(vals, maxV) {
    if (!vals.length) return '';
    const w = 300, hh = 34, mx = maxV || Math.max.apply(null, vals) || 1, mn = maxV ? 0 : Math.min.apply(null, vals);
    const rng = (mx - mn) || 1;
    const pts = vals.map((v, i) => (vals.length === 1 ? w / 2 : i * (w / (vals.length - 1))).toFixed(1) + ',' + (hh - 4 - ((v - mn) / rng) * (hh - 8)).toFixed(1)).join(' ');
    return '<svg class="vd-spark" viewBox="0 0 ' + w + ' ' + hh + '" preserveAspectRatio="none"><polyline fill="none" stroke="#3ddc97" stroke-width="2" points="' + pts + '"/></svg>';
  }

  function listaLugares() {
    const lugares = [{ id: 'ed_sede' }].concat((ESC.edificiosExterior || []).filter(ed => ed.id !== 'ed_sede'));
    return lugares.filter(ed => esLugar(ed));
  }
  function vistaMundo() {
    const n = necesidadesHoy();
    let h = '';
    const porCat = {};
    listaLugares().forEach(ed => { const inf = infoLugar(ed.id === 'ed_sede' ? (ESC.edificiosExterior || []).find(x => x.id === 'ed_sede') || ed : ed); if (inf) (porCat[inf.cat] = porCat[inf.cat] || []).push({ ed, inf }); });
    Object.keys(CATEGORIAS_LUGAR).forEach(cat => {
      if (!porCat[cat]) return;
      h += '<div class="vd-sec">' + CATEGORIAS_LUGAR[cat].e + ' ' + CATEGORIAS_LUGAR[cat].n + '</div>';
      porCat[cat].forEach(({ ed, inf }) => {
        const v = n[inf.nec], aqui = quienEstaEn(ed.id);
        h += '<div class="vd-row"><div class="fl"><b>' + inf.e + ' ' + esc(inf.nombre) + '</b><small>' + (v === undefined ? 'sin datos hoy' : NECESIDADES[inf.nec].n + ' ' + Math.round(v * 100) + '%') + '</small>' + (aqui.length ? '<span class="vd-aqui">● ' + esc(aqui.join(', ')) + ' aquí</span>' : '') + '</div>' +
          '<button class="vd-btn" data-a="abrir" data-id="' + esc(ed.id) + '">📋</button><button class="vd-btn" data-a="ir" data-id="' + esc(ed.id) + '">📍</button><button class="vd-btn" data-a="entrar" data-id="' + esc(ed.id) + '">🚪</button></div>';
      });
    });
    const peers = MUNDO_PEERS_LISTA || [];
    h += '<div class="vd-sec">En línea ahora</div>';
    h += peers.length ? peers.map(p => '<div class="vd-row"><div class="fl"><b>' + esc(p.nombre) + '</b><small>' + (p.lugar ? esc(nombreLugarPorId(p.lugar)) : 'En la calle') + '</small></div></div>').join('') : '<div class="vd-mini">Solo tú por ahora. Cuando alguien más abra la oficina, aparecerá aquí y caminando por el mundo.</div>';
    if (puedeEditarMundo()) h += '<div class="vd-inl" style="margin-top:8px"><button class="vd-btn" data-a="constructor">🏗️ Constructor de edificios</button></div>';
    h += '<div class="vd-mini" style="margin-top:8px">📋 abre el panel del lugar · 📍 te lleva a su puerta · 🚪 entra.</div>';
    return h;
  }
  function nombreLugarPorId(id) { const ed = (ESC.edificiosExterior || []).find(x => x.id === id); const inf = infoLugar(ed || { id }); return inf ? inf.nombre : id; }

  function vistaLugar() {
    const id = VIDAUI.lugarId;
    const ed = id ? ((ESC.edificiosExterior || []).find(x => x.id === id) || (id === 'ed_sede' ? { id: 'ed_sede' } : null)) : null;
    const inf = infoLugar(ed);
    if (!ed || !inf) return '<div class="vd-mini">Elige un lugar en la pestaña Mundo.</div>';
    const L = datosLugar(id, ed);
    const host = (ed.host && ed.host.nombre) ? ed.host : inf.host;
    let h = '<div class="vd-row"><div class="fl"><b style="font-size:14px">' + inf.e + ' ' + esc(inf.nombre) + '</b><small>' + CATEGORIAS_LUGAR[inf.cat].n + '</small></div><button class="vd-btn" data-a="ir" data-id="' + esc(id) + '">📍 Ir</button><button class="vd-btn" data-a="entrar" data-id="' + esc(id) + '">🚪 Entrar</button></div>';
    h += '<div class="vd-bub"><small>' + esc(host.nombre) + ' · ' + esc(host.rol || '') + '</small>' + esc(consejoLugar(ed)) + '<em>Consejo automático según lo que registras; no sustituye a un profesional.</em></div>';
    if (puedeEditarMundo()) h += '<div class="vd-inl"><input id="vdHostNombre" maxlength="30" placeholder="Nombre del anfitrión" value="' + esc(host.nombre) + '"><button class="vd-btn" data-a="hostguardar" data-id="' + esc(id) + '">Guardar</button></div>';
    (L.widgets || []).forEach(w => { h += renderWidget(id, w); });
    h += '<div class="vd-sec">Agregar bloque</div><div class="vd-inl"><select id="vdNuevoTipo"><option value="check">☑️ Lista de tareas</option><option value="cont">➕ Contador diario</option><option value="reg">📈 Registro (peso, ventas…)</option><option value="meta">🎯 Meta con progreso</option><option value="fin">💵 Ingresos y gastos</option><option value="cita">📅 Citas / vencimientos</option><option value="nota">📝 Nota</option></select><input id="vdNuevoTitulo" maxlength="40" placeholder="Título"></div>' +
      '<div class="vd-inl"><input id="vdNuevoUnidad" maxlength="12" placeholder="Unidad (opcional)"><input id="vdNuevoMeta" type="number" step="any" placeholder="Meta (opcional)"><select id="vdNuevoNec"><option value="">Necesidad: ninguna</option>' + Object.keys(NECESIDADES).map(k => '<option value="' + k + '">' + NECESIDADES[k].e + ' ' + NECESIDADES[k].n + '</option>').join('') + '</select></div><div class="vd-inl"><button class="vd-btn" data-a="wadd" data-l="' + esc(id) + '">＋ Agregar bloque</button></div>';
    return h;
  }

  function renderWidget(lid, w) {
    const hoy = hoyStr(), r = widgetHoy(w, hoy), a = ' data-l="' + esc(lid) + '" data-w="' + w.id + '"';
    const conf = VIDAUI.confirm === w.id;
    let h = '<div class="vd-w"><div class="vd-wh"><span class="t">' + esc(w.titulo) + (w.nec && NECESIDADES[w.nec] ? ' <small class="vd-mini">' + NECESIDADES[w.nec].e + '</small>' : '') + '</span>' + (r.f !== null && r.t ? '<small class="vd-mini">' + esc(r.t) + '</small>' : '') + '<button class="vd-btn" data-a="wdel"' + a + ' title="Quitar bloque" style="padding:2px 8px">' + (conf ? '¿Seguro?' : '✕') + '</button></div>';
    if (w.tipo === 'check') {
      w.items.forEach((it, i) => {
        const ok = w.diario ? it.ult === hoy : !!it.hecho;
        h += '<div style="display:flex;align-items:center"><label class="vd-chk' + (ok ? ' ok' : '') + '" style="flex:1"><input type="checkbox" data-a="chk"' + a + ' data-i="' + i + '"' + (ok ? ' checked' : '') + '><span>' + esc(it.t) + '</span></label><button class="vd-btn" data-a="chkdel"' + a + ' data-i="' + i + '" style="padding:1px 7px;opacity:.55">✕</button></div>';
      });
      h += '<div class="vd-inl"><input id="in-' + w.id + '" maxlength="60" placeholder="Nueva tarea"><button class="vd-btn" data-a="chkadd"' + a + '>＋</button></div>';
    } else if (w.tipo === 'cont') {
      const v = Number((w.v || {})[hoy]) || 0;
      h += '<div class="vd-big"><button data-a="contmenos"' + a + '>−</button><b>' + fmtNum(v) + (w.meta ? ' / ' + fmtNum(w.meta) : '') + ' <small class="vd-mini">' + esc(w.unidad || '') + '</small></b><button data-a="contmas"' + a + '>＋</button></div>' + barraHTML(w.meta ? v / w.meta : (v > 0 ? 1 : 0), '#3ddc97') +
        '<div class="vd-inl"><input id="in-' + w.id + '" type="number" step="any" placeholder="Meta diaria" value="' + (w.meta || '') + '"><button class="vd-btn" data-a="contmeta"' + a + '>Fijar meta</button></div>';
    } else if (w.tipo === 'reg') {
      const e = w.e || [], ult = e[e.length - 1], prev = e.length > 1 ? e[e.length - 2] : null;
      h += '<div class="vd-big"><b>' + (ult ? fmtNum(ult.v) : '—') + ' <small class="vd-mini">' + esc(w.unidad || '') + '</small></b></div>';
      if (ult && prev) { const d = ult.v - prev.v; h += '<div class="vd-mini" style="text-align:center">' + (d > 0 ? '▲ +' : (d < 0 ? '▼ ' : '= ')) + fmtNum(d) + ' vs. registro anterior' + (w.meta ? ' · objetivo ' + fmtNum(w.meta) : '') + '</div>'; }
      if (e.length > 1) h += sparkSVG(e.slice(-14).map(x => x.v));
      h += '<div class="vd-inl"><input id="in-' + w.id + '" type="number" step="any" placeholder="Valor de hoy"><button class="vd-btn" data-a="regadd"' + a + '>Guardar</button>' + (ult ? '<button class="vd-btn" data-a="regdel"' + a + ' title="Borrar el último">↶</button>' : '') + '</div>';
    } else if (w.tipo === 'meta') {
      h += barraHTML(w.obj > 0 ? w.act / w.obj : 0, '#facc15') + '<div class="vd-inl"><input id="in-' + w.id + '" type="number" step="any" placeholder="Avance actual" value="' + (w.act || '') + '"><button class="vd-btn" data-a="metaact"' + a + '>Actualizar</button></div>' +
        '<div class="vd-inl"><input id="inO-' + w.id + '" type="number" step="any" placeholder="Objetivo" value="' + (w.obj || '') + '"><button class="vd-btn" data-a="metaobj"' + a + '>Fijar objetivo</button></div>' + (w.obj ? '' : '<div class="vd-warn">Define tu objetivo para ver el progreso.</div>');
    } else if (w.tipo === 'fin') {
      const mes = mesStr(hoy), E = (w.e || []).filter(x => x.f.slice(0, 7) === mes);
      const ing = E.filter(x => x.tipo === 'ing').reduce((s, x) => s + x.v, 0), gas = E.filter(x => x.tipo === 'gas').reduce((s, x) => s + x.v, 0);
      h += '<div class="vd-mini">Este mes · Ingresos <b style="color:#86efac">' + fmtNum(ing) + '</b> · Gastos <b style="color:#fca5a5">' + fmtNum(gas) + '</b> · Balance <b>' + fmtNum(ing - gas) + '</b></div>';
      if (w.presupuesto > 0) h += barraHTML(gas / w.presupuesto, gas > w.presupuesto ? '#ef4444' : '#38bdf8') + '<div class="vd-mini">Presupuesto de gasto: ' + fmtNum(gas) + ' de ' + fmtNum(w.presupuesto) + '</div>';
      else h += '<div class="vd-warn">Define un presupuesto mensual para ver el avance.</div>';
      const cats = {}; E.filter(x => x.tipo === 'gas').forEach(x => { cats[x.cat || 'Otros'] = (cats[x.cat || 'Otros'] || 0) + x.v; });
      const ck = Object.keys(cats).sort((p, q) => cats[q] - cats[p]).slice(0, 4);
      if (ck.length) h += '<div class="vd-mini">' + ck.map(k => esc(k) + ' ' + fmtNum(cats[k])).join(' · ') + '</div>';
      h += '<div class="vd-inl"><select id="inT-' + w.id + '"><option value="gas">Gasto</option><option value="ing">Ingreso</option></select><input id="in-' + w.id + '" type="number" step="any" min="0" placeholder="Monto"><select id="inC-' + w.id + '">' + CAT_GASTO.map(c => '<option>' + c + '</option>').join('') + '</select></div><div class="vd-inl"><input id="inN-' + w.id + '" maxlength="40" placeholder="Nota (opcional)"><button class="vd-btn" data-a="finadd"' + a + '>Registrar</button></div>';
      (w.e || []).slice(-5).reverse().forEach((x, k) => { const idx = (w.e.length - 1 - k); h += '<div class="vd-row"><div class="fl"><b style="color:' + (x.tipo === 'ing' ? '#86efac' : '#fca5a5') + '">' + (x.tipo === 'ing' ? '+' : '−') + fmtNum(x.v) + '</b> <small>' + x.f + ' · ' + esc(x.cat || '') + (x.n ? ' · ' + esc(x.n) : '') + '</small></div><button class="vd-btn" data-a="findel"' + a + ' data-i="' + idx + '" style="padding:1px 7px;opacity:.6">✕</button></div>'; });
      h += '<div class="vd-inl"><input id="inP-' + w.id + '" type="number" step="any" min="0" placeholder="Presupuesto mensual" value="' + (w.presupuesto || '') + '"><button class="vd-btn" data-a="finpres"' + a + '>Fijar</button></div>';
    } else if (w.tipo === 'cita') {
      const hoyS = hoy;
      (w.c || []).slice().map((c, i) => ({ c, i })).sort((p, q) => (p.c.f + (p.c.h || '')).localeCompare(q.c.f + (q.c.h || ''))).forEach(({ c, i }) => {
        const pasada = c.f < hoyS;
        h += '<div class="vd-row"><div class="fl"' + (pasada ? ' style="opacity:.5"' : '') + '><b>' + esc(c.t) + '</b><small>' + (c.f === hoyS ? 'Hoy' : c.f) + (c.h ? ' · ' + esc(c.h) : '') + (pasada ? ' · pasada' : '') + '</small></div><button class="vd-btn" data-a="citadel"' + a + ' data-i="' + i + '" style="padding:1px 7px;opacity:.6">✕</button></div>';
      });
      h += '<div class="vd-inl"><input id="inT-' + w.id + '" maxlength="50" placeholder="Qué (cita, pago, examen…)"></div><div class="vd-inl"><input id="inF-' + w.id + '" type="date" value="' + hoy + '"><input id="inH-' + w.id + '" type="time"><button class="vd-btn" data-a="citaadd"' + a + '>＋</button></div>';
    } else if (w.tipo === 'nota') {
      h += '<textarea id="in-' + w.id + '" rows="4" maxlength="2000" placeholder="Escribe aquí…" data-a="notasave"' + a + ' style="width:100%;min-height:80px">' + esc(w.texto || '') + '</textarea><div class="vd-mini">Se guarda al salir del cuadro de texto.</div>';
    }
    return h + '</div>';
  }

  function vistaYo() {
    const D = VIDA.datos;
    let h = '<div class="vd-sec">Perfil</div><div class="vd-chips">' + ['Joel', 'Dana'].concat(D.nombre !== 'Joel' && D.nombre !== 'Dana' ? [D.nombre] : []).map(n => '<button data-a="perfil" data-n="' + esc(n) + '" class="' + (D.nombre === n ? 'on' : '') + '">' + esc(n) + '</button>').join('') + '</div>';
    h += '<div class="vd-inl"><input id="vdPerfilNuevo" maxlength="20" placeholder="Otro perfil"><button class="vd-btn" data-a="perfilnuevo">Cambiar</button></div>';
    h += '<div class="vd-sec">Avatar</div><label class="vd-chk"><span>🎨 Color de mi avatar</span><input type="color" data-a="avcolor" value="' + esc(D.color || '#35d6ff') + '" style="width:54px;height:36px;flex:none"></label>';
    if (!MUNDO_ES_DUENO) h += '<div class="vd-warn">Modo visitante: puedes caminar y usar tu panel de vida, pero no editar el mundo.</div>';
    h += '<div class="vd-sec">Progreso</div><div class="vd-row"><div class="fl"><b>Nivel ' + nivelDeXP(D.xp) + '</b><small>' + D.xp + ' XP · racha ' + (D.racha || 0) + ' días · mejor racha ' + (D.mejorRacha || 0) + '</small></div></div>';
    h += '<div class="vd-mini">XP: completar tareas (+8), llegar a la meta de un contador (+20), registrar datos (+6), cumplir una meta (+15). La racha sube si cierras el día con 50 % o más.</div>';
    h += '<div class="vd-sec">Ajustes</div>';
    h += '<label class="vd-chk"><input type="checkbox" data-a="solover"' + (MUNDO.soloVer ? ' checked' : '') + '><span>🔒 Solo ver (bloquea edición del mundo y evita toques accidentales)</span></label>';
    h += '<label class="vd-chk"><input type="checkbox" data-a="notifsonido"' + (MUNDO.sonidos ? ' checked' : '') + '><span>🔔 Sonido en avisos</span></label>';
    h += '<label class="vd-chk"><input type="checkbox" data-a="notifvib"' + (MUNDO.vibracion ? ' checked' : '') + '><span>📳 Vibración en avisos (Android)</span></label>';
    h += '<div class="vd-sec">Datos</div><div class="vd-mini">' + (VIDA.uid ? 'Guardados en tu cuenta (privados) y en este dispositivo.' : 'Guardados solo en este dispositivo (sin sesión de cuenta).') + '</div>';
    h += '<div class="vd-inl"><button class="vd-btn" data-a="resetvida">' + (VIDAUI.confirm === 'reset' ? '¿Seguro? Borra todo mi progreso' : 'Reiniciar mi progreso') + '</button></div>';
    return h;
  }

  /* ---------- Acciones ---------- */
  function buscarWidget(lid, wid) { const L = VIDA.datos && VIDA.datos.lugares[lid]; return L ? (L.widgets || []).find(x => x.id === wid) : null; }
  function numDe(id) { const el = $(id); if (!el) return NaN; const v = parseFloat(String(el.value).replace(',', '.')); return isFinite(v) ? v : NaN; }
  function vidaClick(ev) {
    const el = ev.target.closest('[data-a]'); if (!el || !VIDA.datos && el.dataset.a !== 'perfil' && el.dataset.a !== 'perfilnuevo') return;
    const a = el.dataset.a;
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return;   // los cambios de casillas se atienden en 'change'
    const lid = el.dataset.l, wid = el.dataset.w, w = (lid && wid) ? buscarWidget(lid, wid) : null, hoy = hoyStr();
    let cambio = true;
    switch (a) {
      case 'tab': VIDAUI.tab = el.dataset.t; VIDAUI.confirm = null; cambio = false; break;
      case 'abrir': VIDAUI.tab = 'lugar'; VIDAUI.lugarId = el.dataset.id; cambio = false; break;
      case 'ir': mundoIrA(el.dataset.id, false); cambio = false; break;
      case 'entrar': mundoIrA(el.dataset.id, true); cambio = false; break;
      case 'constructor': if (puedeEditarMundo()) { if (modoMundo !== 'exterior') cambiarModoMundo('exterior'); cerrarPanelesDerechosExcepto('panelExteriorBuilder'); $('panelExteriorBuilder').style.display = 'block'; $('panelExteriorBuilder').classList.remove('colapsado'); } cambio = false; break;
      case 'perfil': vidaCargarPerfil(el.dataset.n); return;
      case 'perfilnuevo': { const v = ($('vdPerfilNuevo') || {}).value; if (v && v.trim()) vidaCargarPerfil(v.trim()); return; }
      case 'hostguardar': { const ed = (ESC.edificiosExterior || []).find(x => x.id === el.dataset.id); const v = ($('vdHostNombre') || {}).value; if (ed && v && puedeEditarMundo()) { ed.host = { nombre: v.trim().slice(0, 30), rol: (ed.host && ed.host.rol) || (infoLugar(ed).host.rol) }; guardarEscenaDB(); mundoReconstruirHosts(); aviso('Anfitrión actualizado'); } cambio = false; break; }
      case 'chkadd': { const v = ($('in-' + wid) || {}).value; if (w && v && v.trim()) { w.items.push({ t: v.trim().slice(0, 60), ult: null }); } break; }
      case 'chkdel': if (w) w.items.splice(+el.dataset.i, 1); break;
      case 'contmas': if (w) { const v = (Number((w.v || (w.v = {}))[hoy]) || 0) + (w.paso || 1); w.v[hoy] = Math.round(v * 100) / 100; if (w.meta > 0 && v >= w.meta) vidaXP(20, 'cont:' + w.id); else vidaXP(1, 'c1:' + w.id + ':' + Math.floor(v / (w.paso || 1))); } break;
      case 'contmenos': if (w) { w.v = w.v || {}; w.v[hoy] = Math.max(0, Math.round(((Number(w.v[hoy]) || 0) - (w.paso || 1)) * 100) / 100); } break;
      case 'contmeta': { const v = numDe('in-' + wid); if (w && !isNaN(v) && v >= 0) w.meta = v; break; }
      case 'regadd': { const v = numDe('in-' + wid); if (w && !isNaN(v)) { (w.e = w.e || []).push({ f: hoy, v }); vidaXP(6, 'reg:' + w.id); } break; }
      case 'regdel': if (w && w.e) w.e.pop(); break;
      case 'metaact': { const v = numDe('in-' + wid); if (w && !isNaN(v)) { w.act = v; if (w.obj > 0 && v >= w.obj) vidaXP(15, 'meta:' + w.id + ':' + w.obj); } break; }
      case 'metaobj': { const v = numDe('inO-' + wid); if (w && !isNaN(v) && v >= 0) w.obj = v; break; }
      case 'finadd': { const v = numDe('in-' + wid); if (w && !isNaN(v) && v > 0) { (w.e = w.e || []).push({ f: hoy, tipo: ($('inT-' + wid) || {}).value === 'ing' ? 'ing' : 'gas', v, cat: ($('inC-' + wid) || {}).value || 'Otros', n: (($('inN-' + wid) || {}).value || '').trim().slice(0, 40) }); vidaXP(6, 'fin:' + hoy); } break; }
      case 'findel': if (w && w.e) w.e.splice(+el.dataset.i, 1); break;
      case 'finpres': { const v = numDe('inP-' + wid); if (w && !isNaN(v) && v >= 0) w.presupuesto = v; break; }
      case 'citaadd': { const t = (($('inT-' + wid) || {}).value || '').trim(), f = ($('inF-' + wid) || {}).value, hh = ($('inH-' + wid) || {}).value; if (w && t && f) { (w.c = w.c || []).push({ t: t.slice(0, 50), f, h: hh || '', av: 0 }); } break; }
      case 'citadel': if (w && w.c) w.c.splice(+el.dataset.i, 1); break;
      case 'wdel': {
        if (VIDAUI.confirm !== wid) { VIDAUI.confirm = wid; cambio = false; break; }
        const L = VIDA.datos.lugares[lid]; if (L) L.widgets = L.widgets.filter(x => x.id !== wid); VIDAUI.confirm = null; break;
      }
      case 'wadd': {
        const tipo = ($('vdNuevoTipo') || {}).value, titulo = (($('vdNuevoTitulo') || {}).value || '').trim() || 'Nuevo bloque', un = (($('vdNuevoUnidad') || {}).value || '').trim(), meta = numDe('vdNuevoMeta'), nec = ($('vdNuevoNec') || {}).value || null;
        const L = datosLugar(lid); let nw = null;
        if (tipo === 'check') nw = WG.check(titulo, [], { nec }); else if (tipo === 'cont') nw = WG.cont(titulo, un, isNaN(meta) ? 0 : meta, 1, nec);
        else if (tipo === 'reg') nw = WG.reg(titulo, un, nec, isNaN(meta) ? 0 : meta); else if (tipo === 'meta') nw = WG.meta(titulo, isNaN(meta) ? 0 : meta, un, nec);
        else if (tipo === 'fin') { nw = WG.fin(isNaN(meta) ? 0 : meta); nw.titulo = titulo; } else if (tipo === 'cita') nw = WG.cita(titulo); else nw = WG.nota(titulo);
        if (L && nw) L.widgets.push(nw); break;
      }
      case 'resetvida': {
        if (VIDAUI.confirm !== 'reset') { VIDAUI.confirm = 'reset'; cambio = false; break; }
        VIDAUI.confirm = null; const n = VIDA.datos.nombre; VIDA.datos = perfilNuevo(n); VIDA.datos.mod = Date.now(); VIDA.sucio = true; vidaGuardar(); vidaCerrarDia(); break;
      }
      default: cambio = false;
    }
    if (cambio) { vidaMarcarCambio(); }
    vidaRefrescarUI();
  }
  function vidaChange(ev) {
    const el = ev.target; const a = el.dataset && el.dataset.a; if (!a || !VIDA.datos) return;
    const lid = el.dataset.l, wid = el.dataset.w, w = (lid && wid) ? buscarWidget(lid, wid) : null, hoy = hoyStr();
    if (a === 'chk' && w) {
      const it = w.items[+el.dataset.i]; if (!it) return;
      if (w.diario) { it.ult = el.checked ? hoy : null; } else { it.hecho = el.checked; }
      if (el.checked) { vidaXP(8, 'chk:' + w.id + ':' + el.dataset.i); mundoSonar('ok'); }
      vidaMarcarCambio(); vidaRefrescarUI();
    } else if (a === 'notasave' && w) { w.texto = el.value.slice(0, 2000); vidaMarcarCambio(); }
    else if (a === 'avcolor') { VIDA.datos.color = el.value; vidaMarcarCambio(); mundoColorear(AV.g, el.value); mundoPublicar(true); }
    else if (a === 'solover') { MUNDO.soloVer = el.checked; lsSet('cali_solover', el.checked ? '1' : '0'); mundoAplicarBloqueo(); }
    else if (a === 'notifsonido') { MUNDO.sonidos = el.checked; lsSet('cali_notif_sonido', el.checked ? '1' : '0'); }
    else if (a === 'notifvib') { MUNDO.vibracion = el.checked; lsSet('cali_notif_vib', el.checked ? '1' : '0'); if (el.checked) mundoVibrar(40); }
  }
