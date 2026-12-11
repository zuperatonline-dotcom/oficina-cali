// Estado global, audio, motor 3D, texturas base y color exacto.
  const cv = document.getElementById('c');
  const cvHud = document.getElementById('cHud');
  const ctx = cvHud.getContext('2d');
  const mc = document.getElementById('mc').getContext('2d');
  let W = 1280, H = 720;
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const $ = id => document.getElementById(id);

  let CFG = JSON.parse(JSON.stringify(window.CONFIG));
  let ESC = JSON.parse(JSON.stringify(window.ESCENA_DEFAULT));
  try {
    const sc = JSON.parse(localStorage.getItem('oficinaCfg3D') || 'null');
    if (sc) CFG = Object.assign(CFG, sc);
    const se = JSON.parse(localStorage.getItem('oficinaEscena3D') || 'null');
    if (se) {
      ESC = Object.assign(ESC, se);
      ESC.estaciones = Object.assign({}, window.ESCENA_DEFAULT.estaciones, se.estaciones || {});
      ESC.esperaMesa = Object.assign({}, window.ESCENA_DEFAULT.esperaMesa, se.esperaMesa || {});
      ESC.descanso   = Object.assign({}, window.ESCENA_DEFAULT.descanso,   se.descanso   || {});
      ESC.efectos    = Object.assign({}, window.ESCENA_DEFAULT.efectos,    se.efectos    || {});
      ESC.camara     = Object.assign({}, window.ESCENA_DEFAULT.camara,     se.camara     || {});
    }
  } catch (e) {}

  let ES = JSON.parse(JSON.stringify(window.ESTADO));
  let AG = [];
  let DB = null, dbConectada = false;
  let editMode = false, editTab = 'agentes';
  let sel = null, hover = null;
  let ruedaAbierta = false, ruedaHover = null;
  let t0 = performance.now(), lastFrame = t0, fpsSmooth = 60, lowQuality = false;

  const COL = () => CFG.colores;
  const ESTCOL = e => ({
    trabajando: COL().ok,
    esperando:  COL().espera,
    bloqueado:  COL().bloqueo,
    reposo:     COL().reposo,
    planeado:   COL().planeado
  }[e] || COL().planeado);
  const ESTTXT = {
    trabajando: 'TRABAJANDO',
    esperando:  'ESPERANDO',
    bloqueado:  'BLOQUEADO',
    reposo:     'DESCANSANDO',
    planeado:   'PLANEADO'
  };

  function normTo3D(nx, ny) {
    return {
      x: (nx - 0.5) * 17.2,
      z: -6.2 + ny * 11.2
    };
  }
  function threeDToNorm(x, z) {
    return {
      nx: Math.max(0.04, Math.min(0.96, x / 17.2 + 0.5)),
      ny: Math.max(0.08, Math.min(0.94, (z + 6.2) / 11.2))
    };
  }

  // Vestuario detallado 3D estilo GTA V para los 6 agentes + el Jefe + operadores técnicos de las estaciones
  const LOOKS = {
    editor:      { chaqueta: '#2c3527', camisa: '#17191c', pantalon: '#28384a', piel: '#d4a37f', pelo: '#1b1510', gorra: null,      calzado: '#1c1e22', barba: true },
    analista:    { chaqueta: '#2f3640', camisa: '#181a20', pantalon: '#1e2530', piel: '#8d5b3c', pelo: '#111111', gorra: '#202630', calzado: '#181a1f', barba: true },
    optimizador: { chaqueta: '#78593a', camisa: '#221f1d', pantalon: '#252c38', piel: '#ddb493', pelo: '#4e3826', gorra: null,      calzado: '#2b221b', barba: false },
    trafico:     { chaqueta: '#2a2e37', camisa: '#e4e6eb', pantalon: '#1b1e26', piel: '#cfa17d', pelo: '#191512', gorra: null,      calzado: '#141619', barba: true },
    vigia:       { chaqueta: '#181b20', camisa: '#dedede', pantalon: '#1e242e', piel: '#dab08e', pelo: '#151311', gorra: null,      calzado: '#16181c', barba: true },
    soporte:     { chaqueta: '#828790', camisa: '#24282e', pantalon: '#1b1d24', piel: '#9e6b49', pelo: '#141210', gorra: null,      calzado: '#d8dce3', barba: true },
    jefe:        { chaqueta: '#181616', camisa: '#24262b', pantalon: '#232d3b', piel: '#c59572', pelo: '#1e1813', gorra: null,      calzado: '#151517', barba: true }
  };

  /* ---------- Audio Web API Sintetizado ---------- */
  let audioCtx = null;
  function sonar(tipo) {
    if (!ESC.efectos.sonido || reduceMotion) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain); gain.connect(audioCtx.destination);
      if (tipo === 'ronroneo') {
        const osc2 = audioCtx.createOscillator();
        const lfo = audioCtx.createOscillator();
        const lfoGain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(190, now);
        osc.disconnect();
        osc.type = 'sawtooth';
        osc2.type = 'triangle';
        osc.frequency.setValueAtTime(28, now);
        osc2.frequency.setValueAtTime(56, now);
        lfo.frequency.setValueAtTime(24, now);
        lfoGain.gain.setValueAtTime(10, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
        osc.connect(filter); osc2.connect(filter);
        filter.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now); osc2.start(now); lfo.start(now);
        osc.stop(now + 1.3); osc2.stop(now + 1.3); lfo.stop(now + 1.3);
        return;
      }
      if (tipo === 'miau') {
        const osc2 = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1180, now);
        filter.Q.setValueAtTime(3.2, now);
        osc.disconnect();
        osc.type = 'sawtooth';
        osc2.type = 'triangle';
        osc.frequency.setValueAtTime(490, now);
        osc.frequency.exponentialRampToValueAtTime(790, now + 0.13);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.30);
        osc.frequency.exponentialRampToValueAtTime(380, now + 0.48);
        osc2.frequency.setValueAtTime(980, now);
        osc2.frequency.exponentialRampToValueAtTime(1580, now + 0.13);
        osc2.frequency.exponentialRampToValueAtTime(1280, now + 0.30);
        osc2.frequency.exponentialRampToValueAtTime(760, now + 0.48);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.30);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.50);
        osc.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now); osc2.start(now);
        osc.stop(now + 0.52); osc2.stop(now + 0.52);
        return;
      }
      if (tipo === 'mision') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.setValueAtTime(330, now + 0.14);
        osc.frequency.setValueAtTime(440, now + 0.28);
        osc.frequency.setValueAtTime(659.25, now + 0.45);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
        osc.start(now); osc.stop(now + 1.45);
      } else if (tipo === 'rueda') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(170, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.09);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now); osc.stop(now + 0.11);
      } else if (tipo === 'alerta') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.setValueAtTime(360, now + 0.12);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now); osc.stop(now + 0.3);
      } else if (tipo === 'nevera') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(310, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now); osc.stop(now + 0.24);
      } else if (tipo === 'basura') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.exponentialRampToValueAtTime(82, now + 0.13);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now); osc.stop(now + 0.18);
      }
    } catch (e) {}
  }

  /* =========================================================================
     MOTOR 3D EN TIEMPO REAL (THREE.JS r128) — SALA LOFT GTA V COMPLETA
     ========================================================================= */
  const scene = new THREE.Scene();
  const EXACTO_EMISIVO = 0.6, EXACTO_ALBEDO = 0.5; // reparto emisión/luz del color exacto (ver pintarExacto)
  let _texGlowSuave = null; // textura compartida de resplandor suave (ver texturaGlowSuave)
  let _texGlowRect = null;  // halo rectangular bajo la mesa (ver texturaGlowRect)
  let holoHaloSprite = null; // halo luminoso del holograma (módulo Gráficos Pro)
  const SIN_SENAL_MS = 5 * 60 * 1000;   // un agente "trabajando" que no actualiza su estado en 5 min se muestra sin señal (el Editor late cada 60 s)
  function fechaAgenteMs(t) {            // las fechas sin zona horaria se leen como UTC (los agentes escriben ISO en UTC)
    if (typeof t !== 'string' || !t) return NaN;
    return Date.parse(/(Z|[+-]\d\d:?\d\d)$/.test(t) ? t : t + 'Z');
  }
  function minutosSinSenal(a) {
    const t = fechaAgenteMs(a && a.actualizado);
    return isNaN(t) ? 0 : Math.max(0, Math.floor((Date.now() - t) / 60000));
  }
  function senalPerdida(a) {
    if (!a || a.estado !== 'trabajando') return false;
    const t = fechaAgenteMs(a.actualizado);
    return !isNaN(t) && (Date.now() - t) > SIN_SENAL_MS;
  }
  let estadoDriveInfo = { estado: 'iniciando', hora: 0 }; // estado de la lectura de estado-{agente}.json desde Drive (ver iniciarEstadoDrive)
  let exteriorProHooks = null; // funciones del módulo Exterior Pro (edificios, hierba) disponibles tras construirlo
  const dirSolExterior = new THREE.Vector3(0.45, 0.8, 0.35).normalize(); // dirección del sol en el exterior (la fija el ciclo solar)
  const arbolesAnimados = []; // árboles del exterior que se mecen con el viento
  const MUNDO_ZONAS = [];      // rectángulos (calles, parque) donde no crece hierba ni hay árboles sueltos
  let MUNDO_ES_DUENO = true;   // false = visitante: puede ver y caminar, no editar el mundo
  let MUNDO_PEERS_LISTA = [];  // otras personas con la oficina abierta
  let MUNDO_LISTO = false;     // true cuando el módulo del mundo ya está definido (antes, el código usa el comportamiento original)
  // Luces que laten despacio (sillas y mesa): se actualizan en cada frame con una onda lenta
  const luminariasLatiendo = [];
  scene.background = new THREE.Color(0x182844);
  scene.fog = new THREE.FogExp2(0x182844, 0.0042);
  let textoCicloSolarBadge = '00:00';

  const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 1200);
  // Celular/tablet táctil: sin antialias por hardware, resolución interna menor y calidad "normal" (ahorra GPU y batería)
  const ES_MOVIL = (() => { try { return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900; } catch (e) { return false; } })();
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !ES_MOVIL, powerPreference: ES_MOVIL ? 'default' : 'high-performance' });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ES_MOVIL ? 1.25 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.outputEncoding = THREE.sRGBEncoding;

  // Cámara 3D inicial calibrada exactamente con el ángulo de la imagen 2-referencia-loft.webp
  let camTarget = new THREE.Vector3(0, 1.32, -0.55);
  let camGoalTarget = camTarget.clone();
  let camYaw = 0, camPitch = 0.205, camDist = 7.45;
  let goalYaw = 0, goalPitch = 0.205, goalDist = 7.45;
  const keysDown = {};

  function resetCamera3D() {
    ESC.camara.seguirId = null;
    goalYaw = 0;
    goalPitch = 0.205;
    goalDist = 7.45;
    camGoalTarget.set(0, 1.32, -0.55);
  }

  /* ---------- Texturas PBR Procedurales y UV de Personajes ---------- */
  function hexToRgbObj(hex, fallback) {
    const s = String(hex || fallback || '#4a2a22').replace('#', '');
    const n = parseInt(s.length === 3 ? s.split('').map(c => c + c).join('') : s, 16);
    if (isNaN(n)) return { r: 74, g: 42, b: 34 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function crearTexturaParedEstilo(hexColor, estilo) {
    const base = hexToRgbObj(hexColor || (CFG.colores && CFG.colores.ladrillo) || '#4a2a22');
    const st = estilo || (ESC && ESC.estiloPared) || 'ladrillo';
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');

    if (st === 'lisa') {
      g.fillStyle = `rgb(${base.r},${base.g},${base.b})`;
      g.fillRect(0, 0, 512, 512);
    } else if (st === 'hormigon') {
      g.fillStyle = `rgb(${base.r},${base.g},${base.b})`;
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = `rgba(0,0,0,0.26)`;
      g.lineWidth = 3;
      for (let y = 0; y <= 512; y += 128) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
      }
      for (let x = 0; x <= 512; x += 256) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
      }
      for (let r = 64; r < 512; r += 128) {
        for (let k = 64; k < 512; k += 128) {
          g.fillStyle = 'rgba(0,0,0,0.32)';
          g.beginPath(); g.arc(k, r, 5, 0, Math.PI * 2); g.fill();
        }
      }
      for (let i = 0; i < 2400; i++) {
        const d = (i % 2 === 0) ? 14 : -14;
        g.fillStyle = `rgba(${Math.min(255,Math.max(0,base.r+d))},${Math.min(255,Math.max(0,base.g+d))},${Math.min(255,Math.max(0,base.b+d))},0.20)`;
        g.fillRect((i * 73) % 512, (i * 41) % 512, 3, 3);
      }
    } else if (st === 'marmol') {
      g.fillStyle = `rgb(${base.r},${base.g},${base.b})`;
      g.fillRect(0, 0, 512, 512);
      for (let v = 0; v < 18; v++) {
        g.strokeStyle = (v % 2 === 0)
          ? `rgba(255,255,255,0.22)`
          : `rgba(${Math.max(0,base.r-45)},${Math.max(0,base.g-45)},${Math.max(0,base.b-45)},0.30)`;
        g.lineWidth = 1.5 + (v % 3) * 1.2;
        g.beginPath();
        let py = (v * 32) % 512;
        g.moveTo(0, py);
        for (let x = 32; x <= 512; x += 32) {
          py += Math.sin(x * 0.03 + v * 1.4) * 18;
          g.lineTo(x, py);
        }
        g.stroke();
      }
    } else if (st === 'madera') {
      g.fillStyle = `rgb(${Math.max(8,Math.floor(base.r*0.35))},${Math.max(6,Math.floor(base.g*0.35))},${Math.max(6,Math.floor(base.b*0.35))})`;
      g.fillRect(0, 0, 512, 512);
      const slats = 16, sw = 512 / slats;
      for (let s = 0; s < slats; s++) {
        const tone = 0.85 + Math.sin(s * 3.7) * 0.14;
        const R = Math.min(255, Math.floor(base.r * tone));
        const G = Math.min(255, Math.floor(base.g * tone));
        const B = Math.min(255, Math.floor(base.b * tone));
        g.fillStyle = `rgb(${R},${G},${B})`;
        g.fillRect(s * sw + 4, 0, sw - 8, 512);
        g.fillStyle = 'rgba(255,255,255,0.08)';
        g.fillRect(s * sw + 5, 0, 3, 512);
      }
    } else if (st === 'tecnologico') {
      g.fillStyle = `rgb(${base.r},${base.g},${base.b})`;
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = 'rgba(255,255,255,0.22)';
      g.lineWidth = 2.2;
      const rad = 42;
      const dx = rad * 1.5;
      const dy = rad * Math.sqrt(3);
      for (let row = -1; row < 10; row++) {
        for (let col = -1; col < 10; col++) {
          const cx = col * dx;
          const cy = row * dy + (col % 2 ? dy * 0.5 : 0);
          g.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (k * Math.PI) / 3;
            const hx = cx + Math.cos(a) * (rad - 3);
            const hy = cy + Math.sin(a) * (rad - 3);
            if (k === 0) g.moveTo(hx, hy); else g.lineTo(hx, hy);
          }
          g.closePath();
          g.stroke();
        }
      }
    } else {
      g.fillStyle = `rgb(${Math.max(8, Math.floor(base.r * 0.42))},${Math.max(6, Math.floor(base.g * 0.42))},${Math.max(6, Math.floor(base.b * 0.42))})`;
      g.fillRect(0, 0, 512, 512);
      const filas = 16, cols = 8;
      const bh = 512 / filas, bw = 512 / cols;
      for (let r = 0; r < filas; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let k = -1; k <= cols; k++) {
          const v = Math.sin(r * 17.3 + k * 31.7) * 0.5 + 0.5;
          const R = Math.min(255, Math.max(0, Math.floor(base.r * 0.85 + v * 38)));
          const G = Math.min(255, Math.max(0, Math.floor(base.g * 0.85 + v * 28)));
          const B = Math.min(255, Math.max(0, Math.floor(base.b * 0.85 + v * 24)));
          g.fillStyle = `rgb(${R},${G},${B})`;
          g.fillRect(k * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
          g.fillStyle = 'rgba(0,0,0,0.24)';
          g.fillRect(k * bw + off + 2, r * bh + bh - 5, bw - 4, 3);
        }
      }
    }

    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 1);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function crearTexturaLadrillo(hexColor) {
    return crearTexturaParedEstilo(hexColor, (ESC && ESC.estiloPared) || 'ladrillo');
  }

  function crearTexturaHormigon() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#3d4048';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * 256, y = Math.random() * 256;
      const v = Math.floor(46 + Math.random() * 30);
      g.fillStyle = `rgba(${v},${v+2},${v+5},0.35)`;
      g.fillRect(x, y, 3, 3);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Textura de Piso Hiperrealista en 1024x1024 con 6 acabados arquitectónicos (Porcelanato, Mármol Imperial, Parquet de Roble, Hormigón Pulido, Epóxico Espejo, Hexagonal)
  function crearTexturaPiso(hexColor, estiloPiso) {
    const base = hexToRgbObj(hexColor || (CFG.colores && CFG.colores.piso) || '#14161c');
    const st = estiloPiso || (ESC && ESC.estiloPiso) || 'porcelanato_oscuro';
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');

    if (st === 'marmol_imperial') {
      g.fillStyle = `rgb(${base.r},${base.g},${base.b})`;
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i <= 512; i += 64) {
        for (let j = 0; j <= 512; j += 64) {
          const grd = g.createLinearGradient(i, j, i + 64, j + 64);
          grd.addColorStop(0, 'rgba(255,255,255,0.06)');
          grd.addColorStop(0.5, 'rgba(0,0,0,0.05)');
          grd.addColorStop(1, 'rgba(255,255,255,0.08)');
          g.fillStyle = grd;
          g.fillRect(i + 1, j + 1, 62, 62);
        }
      }
      for (let v = 0; v < 22; v++) {
        g.strokeStyle = v % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(212,175,55,0.18)';
        g.lineWidth = 1.2 + (v % 2);
        g.beginPath();
        let py = (v * 29) % 512;
        g.moveTo(0, py);
        for (let x = 16; x <= 512; x += 16) {
          py += Math.sin(x * 0.04 + v) * 9;
          g.lineTo(x, py);
        }
        g.stroke();
      }
    } else if (st === 'parquet_roble') {
      g.fillStyle = `rgb(${Math.max(18, base.r)},${Math.max(14, base.g)},${Math.max(10, base.b)})`;
      g.fillRect(0, 0, 512, 512);
      const plankH = 32, plankW = 128;
      for (let r = 0; r < 16; r++) {
        const off = (r % 2) * 64;
        for (let k = -1; k < 5; k++) {
          const tone = 0.86 + ((Math.sin(r * 13.7 + k * 29.1) + 1) * 0.5) * 0.28;
          const R = Math.min(255, Math.floor((base.r + 36) * tone));
          const G = Math.min(255, Math.floor((base.g + 22) * tone));
          const B = Math.min(255, Math.floor((base.b + 12) * tone));
          g.fillStyle = `rgb(${R},${G},${B})`;
          g.fillRect(k * plankW + off + 1, r * plankH + 1, plankW - 2, plankH - 2);
          g.strokeStyle = 'rgba(0,0,0,0.35)';
          g.lineWidth = 1.5;
          g.strokeRect(k * plankW + off + 1, r * plankH + 1, plankW - 2, plankH - 2);
        }
      }
    } else if (st === 'hormigon_pulido') {
      g.fillStyle = `rgb(${base.r},${base.g},${base.b})`;
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 3200; i++) {
        const d = (i % 2 === 0) ? 12 : -12;
        g.fillStyle = `rgba(${Math.min(255,Math.max(0,base.r+d))},${Math.min(255,Math.max(0,base.g+d))},${Math.min(255,Math.max(0,base.b+d))},0.22)`;
        g.fillRect((i * 97) % 512, (i * 53) % 512, 3, 3);
      }
    } else {
      // 'porcelanato_oscuro' hiperrealista con baldosas biseladas simétricas de 64px (exactamente alineadas con la cuadrícula de objetos)
      g.fillStyle = `rgb(${base.r},${base.g},${base.b})`;
      g.fillRect(0, 0, 512, 512);
      for (let gx = 0; gx < 512; gx += 64) {
        for (let gy = 0; gy < 512; gy += 64) {
          const v = (Math.sin(gx * 0.13 + gy * 0.19) + 1) * 0.5;
          const R = Math.min(255, Math.floor(base.r + v * 10));
          const G = Math.min(255, Math.floor(base.g + v * 10));
          const B = Math.min(255, Math.floor(base.b + v * 13));
          const grd = g.createLinearGradient(gx, gy, gx + 64, gy + 64);
          grd.addColorStop(0, `rgb(${Math.min(255, R + 7)},${Math.min(255, G + 7)},${Math.min(255, B + 9)})`);
          grd.addColorStop(1, `rgb(${Math.max(0, R - 5)},${Math.max(0, G - 5)},${Math.max(0, B - 5)})`);
          g.fillStyle = grd;
          g.fillRect(gx + 2, gy + 2, 60, 60);
          // Brillo especular diagonal en cada baldosa
          g.fillStyle = 'rgba(255,255,255,0.035)';
          g.fillRect(gx + 3, gy + 3, 58, 2);
        }
      }
    }

    // Juntas arquitectónicas simétricas cada 64px (8x8 por bloque -> 0.40m por cuadro en el mundo 3D)
    g.strokeStyle = `rgba(0,0,0,0.55)`;
    g.lineWidth = 2.2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }

    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6.25, 5.0);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Textura UV realista para el rostro y cabeza 3D de cada personaje
  function crearTexturaRostroGTA(look) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = look.piel;
    g.fillRect(0, 0, 256, 256);

    // Sombreado natural de pómulos, frente y mandíbula
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, 'rgba(255,220,190,0.12)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.22)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);

    // Barba / sombreado facial estilo GTA V en la mitad inferior frontal (u = 0.25..0.75, v = 0.58..0.92)
    if (look.barba) {
      g.fillStyle = 'rgba(20,16,14,0.34)';
      g.beginPath();
      g.ellipse(128, 178, 52, 38, 0, 0, Math.PI * 2);
      g.fill();
    }

    // Cejas, ojos con iris y brillo, sombra de nariz y labios en el centro UV (128, 125)
    g.fillStyle = look.pelo;
    g.fillRect(96, 102, 22, 5);
    g.fillRect(138, 102, 22, 5);

    // Esclerótica e iris
    g.fillStyle = '#f0f2f5';
    g.fillRect(100, 112, 16, 7);
    g.fillRect(140, 112, 16, 7);
    g.fillStyle = '#1b1612';
    g.fillRect(105, 112, 7, 7);
    g.fillRect(145, 112, 7, 7);
    g.fillStyle = '#ffffff';
    g.fillRect(107, 113, 2, 2);
    g.fillRect(147, 113, 2, 2);

    // Labios
    g.fillStyle = 'rgba(95,45,40,0.55)';
    g.fillRect(114, 158, 28, 6);

    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Textura UV de chaqueta abierta + camisa interior + pliegues de tela
  function crearTexturaChaquetaGTA(look, colorAcento) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = look.chaqueta;
    g.fillRect(0, 0, 256, 256);

    // Grano de cuero / tela y pliegues horizontales
    for (let i = 0; i < 900; i++) {
      g.fillStyle = (i % 2 === 0) ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
      g.fillRect(Math.random() * 256, Math.random() * 256, 6, 2);
    }
    // Apertura frontal de la chaqueta mostrando la camisa interior
    g.fillStyle = look.camisa;
    g.fillRect(104, 0, 48, 256);
    // Cremallera metálica y solapas con acento
    g.fillStyle = '#8a929e';
    g.fillRect(101, 0, 3, 256);
    g.fillRect(152, 0, 3, 256);
    g.fillStyle = colorAcento || '#35d6ff';
    g.fillRect(97, 18, 3, 90);
    g.fillRect(156, 18, 3, 90);

    // Cinturón oscuro inferior
    g.fillStyle = '#111317';
    g.fillRect(0, 236, 256, 20);
    g.fillStyle = '#b0b7c4';
    g.fillRect(118, 238, 20, 16);

    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Textura UV de pantalón vaquero / jeans con costuras y pliegues de rodilla
  function crearTexturaPantalonGTA(look) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = look.pantalon;
    g.fillRect(0, 0, 128, 256);
    g.fillStyle = 'rgba(255,255,255,0.04)';
    g.fillRect(28, 20, 26, 180);
    g.strokeStyle = 'rgba(0,0,0,0.28)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(64, 0); g.lineTo(64, 256);
    g.moveTo(15, 125); g.lineTo(110, 130);
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  // Textura dinámica para el encabezado de la Pizarra Central ("CALI / OPERACIONES CALI")
  const pizarraHeaderCanvas = document.createElement('canvas');
  pizarraHeaderCanvas.width = 512; pizarraHeaderCanvas.height = 170;
  const pizarraHeaderTex = new THREE.CanvasTexture(pizarraHeaderCanvas);
  pizarraHeaderTex.encoding = THREE.sRGBEncoding;

  function actualizarTexturaHeaderPizarra() {
    const g = pizarraHeaderCanvas.getContext('2d');
    g.fillStyle = '#14171d';
    g.fillRect(0, 0, 512, 170);
    g.save();
    g.strokeStyle = '#3b82c4';
    g.lineWidth = 7;
    g.beginPath(); g.arc(165, 62, 24, 0.5, 5.7); g.stroke();
    g.strokeStyle = '#62aef0';
    g.lineWidth = 4;
    g.beginPath(); g.arc(172, 62, 16, 0.7, 5.5); g.stroke();
    g.restore();

    g.fillStyle = '#e8ecf2';
    g.font = '800 54px Inter, Segoe UI, sans-serif';
    g.textAlign = 'left';
    g.fillText('CALI', 202, 81);

    g.fillStyle = '#1c2029';
    g.fillRect(24, 114, 464, 40);
    g.strokeStyle = '#2e3442';
    g.lineWidth = 2;
    g.strokeRect(24, 114, 464, 40);
    g.fillStyle = '#cfd6e3';
    g.font = '700 24px "Barlow Condensed", Inter, sans-serif';
    g.textAlign = 'center';
    g.fillText((CFG.tituloPizarra || 'OPERACIONES CALI').toUpperCase(), 256, 142);
    pizarraHeaderTex.needsUpdate = true;
  }

  function cargarTexturaBase64(b64) {
    const t = new THREE.Texture();
    const im = new Image();
    im.onload = () => {
      t.image = im;
      t.encoding = THREE.sRGBEncoding;
      t.needsUpdate = true;
    };
    im.src = b64;
    return t;
  }

  const texBrick = crearTexturaLadrillo();
  const texConc  = crearTexturaHormigon();
  const texFloor = crearTexturaPiso();
  const texPizarraBody = cargarTexturaBase64(window.TEXTURAS_3D.pizarra);
  const texMapaMesa    = cargarTexturaBase64(window.TEXTURAS_3D.mapa);
  const texCitySunset  = cargarTexturaBase64(window.TEXTURAS_3D.city);

  // --- Color exacto y brillos (aquí porque la sala los usa al cargar)
  // El renderer usa salida sRGB: un color elegido (hex sRGB) se convierte a lineal para que en pantalla salga el que se eligió
  // (sin esto, cualquier color elegido se ve más claro y lavado).
  function colorExacto(hex) {
    return new THREE.Color(hex).convertSRGBToLinear();
  }

  // Color base de la mesa central: el que el usuario le puso, o el de sus luces si no ha elegido uno
  function colorBaseMesaHex() {
    return (ESC && ESC.coloresObjetos && ESC.coloresObjetos['mesa_central']) || (ESC && ESC.colorLuzMesa) || '#35d6ff';
  }
  // Color opuesto al de la mesa: tono +180°, MISMA saturación (una mesa azul grisácea da un holograma naranja grisáceo) y claridad invertida
  // (mesa blanca → holograma negro, mesa negra → holograma blanco). Si el resultado casi no contrasta (grises medios), se aleja en claridad.
  // variante 0 = color principal, 1 = alterno (un poco más alejado en claridad, para los acentos).
  function colorOpuestoHex(hex, variante) {
    const c = new THREE.Color(hex);
    const hsl = {}; c.getHSL(hsl);
    const h = (hsl.h + 0.5) % 1;
    let l = 1 - hsl.l;
    const dist = (x, y) => Math.sqrt((x.r - y.r) ** 2 + (x.g - y.g) ** 2 + (x.b - y.b) ** 2) / Math.sqrt(3);
    const cand = new THREE.Color().setHSL(h, hsl.s, l);
    if (dist(cand, c) < 0.45) {
      l = hsl.l >= 0.5 ? Math.max(0.05, hsl.l - 0.45) : Math.min(0.95, hsl.l + 0.45);
      cand.setHSL(h, hsl.s, l);
    }
    if (variante === 1) {
      const sube = l >= hsl.l;
      cand.setHSL(h, hsl.s, sube ? Math.min(0.97, l + 0.14) : Math.max(0.03, l - 0.14));
    }
    return '#' + cand.getHexString();
  }

  // Halo rectangular difuso que rodea el contorno de la mesa (el rectángulo interior queda oculto bajo la tapa)
  function texturaGlowRect() {
    if (_texGlowRect) return _texGlowRect;
    const cvR = document.createElement('canvas');
    cvR.width = cvR.height = 256;
    const gr = cvR.getContext('2d');
    gr.fillStyle = '#fff';
    gr.shadowColor = '#fff';
    gr.shadowBlur = 38;
    for (let i = 0; i < 3; i++) gr.fillRect(52, 52, 152, 152);
    _texGlowRect = new THREE.CanvasTexture(cvR);
    return _texGlowRect;
  }

  // Textura de resplandor suave (centro brillante que se desvanece) para halos aditivos en el piso
  function texturaGlowSuave() {
    if (_texGlowSuave) return _texGlowSuave;
    const cvG = document.createElement('canvas');
    cvG.width = cvG.height = 128;
    const gg = cvG.getContext('2d');
    const gr = gg.createRadialGradient(64, 64, 2, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.45, 'rgba(255,255,255,0.45)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    gg.fillStyle = gr;
    gg.fillRect(0, 0, 128, 128);
    _texGlowSuave = new THREE.CanvasTexture(cvG);
    return _texGlowSuave;
  }

  // Pinta un material con un color ya convertido (colorExacto) para que en pantalla salga el elegido, igual que en la pared:
  // el color se muestra sobre todo por emisión (no depende del tinte azulado de la luz de la sala) y la iluminación solo aporta
  // volumen y sombras. Antes los objetos blancos salían azulados/grises y la pared blanca salía blanca.
  function pintarExacto(m, col, quitarMapa) {
    if (!m || !m.color) return;
    prepararMaterialColorExacto(m, quitarMapa);
    if (m.isMeshBasicMaterial || !m.emissive) {
      m.color.copy(col);                       // material sin luz: el color ya es el exacto
    } else {
      m.emissive.copy(col);
      m.emissiveIntensity = EXACTO_EMISIVO;
      m.color.copy(col).multiplyScalar(EXACTO_ALBEDO);
    }
    m.needsUpdate = true;
  }

  // Pone el material en modo "color exacto": con metalness alto el color casi no se ve (el metal solo refleja), así que se baja
  // el metal y se sube la rugosidad. Los valores originales se guardan una sola vez. Un material puede definir su propio recolorFisico.
  function prepararMaterialColorExacto(m, quitarMapa) {
    if (!m) return;
    if (!m.userData) m.userData = {};
    // Una textura multiplica el color elegido y lo ensucia: en las partes que se tiñen a propósito se deja el color liso
    if (quitarMapa && m.map) { m.userData._mapaOrig = m.map; m.map = null; }
    if (!m.userData._fisicaOrig) m.userData._fisicaOrig = { metalness: m.metalness, roughness: m.roughness, opacity: m.opacity };
    const rf = m.userData.recolorFisico;
    const o = m.userData._fisicaOrig;
    if (m.metalness !== undefined) m.metalness = rf && rf.metalness !== undefined ? rf.metalness : Math.min(o.metalness, 0.12);
    if (m.roughness !== undefined) m.roughness = rf && rf.roughness !== undefined ? rf.roughness : Math.max(o.roughness, 0.45);
    if (rf && rf.opacity !== undefined) m.opacity = rf.opacity;
    // Sin el tonemapping ACES de la escena (que aclara y desatura los colores) el color elegido se ve como es
    m.toneMapped = false;
    if (m.clearcoat !== undefined) m.clearcoat = Math.min(m.clearcoat, 0.2);
    if (m.envMapIntensity !== undefined) m.envMapIntensity = Math.min(m.envMapIntensity, 0.3);
  }

  // Si un material coloreable de un objeto también lo usan mallas de OTROS objetos (ventanas, estantes...), se clona solo para este
  // objeto antes de teñirlo. Se hace una vez por objeto; así ningún objeto, nuevo o existente, puede colorear a otro por accidente.
  function aislarMaterialesDeObjeto(obj) {
    if (!obj || obj.userData._materialesAislados) return;
    obj.userData._materialesAislados = true;
    const mats = obj.userData.customColorMats;
    if (!Array.isArray(mats) || mats.length === 0) return;
    const listaMats = m => Array.isArray(m.material) ? m.material : [m.material];
    const dentro = new Map();
    obj.traverse(m => { if (m.isMesh) listaMats(m).forEach(x => dentro.set(x, (dentro.get(x) || 0) + 1)); });
    const total = new Map();
    scene.traverse(m => { if (m.isMesh) listaMats(m).forEach(x => { if (dentro.has(x)) total.set(x, (total.get(x) || 0) + 1); }); });
    obj.userData.customColorMats = mats.map(mat => {
      if (!dentro.has(mat) || total.get(mat) === dentro.get(mat)) return mat;
      const clon = mat.clone();
      clon.userData = Object.assign({}, mat.userData);
      obj.traverse(m => {
        if (!m.isMesh) return;
        if (Array.isArray(m.material)) m.material = m.material.map(x => (x === mat ? clon : x));
        else if (m.material === mat) m.material = clon;
      });
      return clon;
    });
  }

  // Cambiar el color de cualquier objeto 3D de la oficina (y si es un escritorio, cambia el color de TODA la estructura de la mesa)
  function aplicarColorAObjeto3D(idObj, hexColor, silencioso) {
    if (!idObj || !hexColor) return;
    if (!ESC.coloresObjetos) ESC.coloresObjetos = {};
    ESC.coloresObjetos[idObj] = hexColor;

    // Si es una estación de trabajo principal, actualizar todo su escritorio + acento o todos los escritorios si aplica
    const entry = sceneObjectsRegistry[idObj];
    if (entry && entry.obj) {
      const col = colorExacto(hexColor);
      aislarMaterialesDeObjeto(entry.obj);
      if (entry.obj.userData && Array.isArray(entry.obj.userData.customColorMats)) {
        entry.obj.userData.customColorMats.forEach(m => {
          if (m && m.color) {
            // color EXACTO al elegido (sin factores de tono) y sin efecto espejo que lo oscurezca
            pintarExacto(m, col, true);
          }
        });
        if (typeof entry.obj.userData.alColorear === 'function') entry.obj.userData.alColorear(col);
      } else {
        entry.obj.traverse(ch => {
          if (ch.isMesh && ch.material && ch.material.color) {
            // Clonar material si era compartido para teñir este objeto limpiamente
            if (!ch.userData._matClonedForColor) {
              ch.material = ch.material.clone();
              ch.userData._matClonedForColor = true;
            }
            pintarExacto(ch.material, col, false);
          }
        });
      }
      if (!silencioso) guardarEscenaDB();
    }
  }

  // --- Escapar texto para HTML (aquí porque un temporizador de 07-agentes puede usarlo mientras carga)
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }
