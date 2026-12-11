// DISEÑO EDITABLE BASE
window.CONFIG = {
  tituloPizarra: "OPERACIONES CALI",
  subtituloPizarra: "CEREBRO DE VENTAS",
  colores: {
    cieloArriba: "#2b1b4a", cieloAbajo: "#f08a4b",
    ladrillo: "#4a2a22", piso: "#14161c", pared: "#1b1b22",
    neon1: "#ff3fa4", neon2: "#35d6ff", acento: "#d97757",
    ok: "#3ddc97", espera: "#f2b84b", bloqueo: "#ff6b5e", reposo: "#6fa8ff", planeado: "#59606d"
  },
  zonas: {
    edicion:  { nombre: "EDICIÓN",  x: 0.16, y: 0.68 },
    analisis: { nombre: "ANÁLISIS", x: 0.22, y: 0.56 },
    campanas: { nombre: "CAMPAÑAS", x: 0.50, y: 0.66 },
    sendy:    { nombre: "SENDY",    x: 0.82, y: 0.58 },
    soporte:  { nombre: "SOPORTE",  x: 0.86, y: 0.72 }
  },
  agentes: [
    { id: "editor",      orden: 1, nombre: "Editor de anuncios",       rol: "Original → anuncio final",          zona: "edicion",  tipo: "escritorio", x: 185,  y: 525, color: "#ff3fa4", skill: "editar-anuncio-video" },
    { id: "analista",    orden: 2, nombre: "Estratega",                rol: "Datos y crecimiento"            , zona: "analisis", tipo: "escritorio", x: 295,  y: 470, color: "#35d6ff", skill: "" },
    { id: "trafico",     orden: 4, nombre: "Trafficker",                 rol: "Arma y optimiza campañas en Meta",       zona: "campanas", tipo: "escritorio", x: 965,  y: 468, color: "#22c55e", skill: "" },
    { id: "soporte",     orden: 6, nombre: "Soporte al cliente",       rol: "Pagos, chats y entregas de Sendy",   zona: "soporte",  tipo: "escritorio", x: 1175, y: 575, color: "#14b8a6", skill: "" }
  ]
};

// CONFIGURACIÓN ESPACIAL NORMALIZADA (documento oficina/escena, < 200 KB)
window.ESCENA_DEFAULT = {
  modoFondo: "tiempo-real",
  estiloPared: "ladrillo",
  estiloPuerta: "madera_clasica",
  colorPuerta: "#7c4a2d",
  colorRodapie: "#151821",
  tamanoSala: 1.35,
  estiloHolograma: "ciudad_gta",
  disenoMesaCentral: "tactica_cali",
  colorLuzMesa: "#35d6ff",
  colorEscritorios: "#242936",
  colorAlfombraCentro: "#151821",
  colorAlfombraBorde: "#565d6b",
  estiloPiso: "porcelanato_oscuro",
  canalTV: "fogata",
  modoAnimTV: "dinamica",
  velocidadTVMinutos: 1,
  coloresObjetos: {},
  climaNubes: "variable",
  estiloRobot: "mecha_pesado",
  razaGato: "blanco_naranja",
  modoEtiquetaAgentes: "completo",
  estaciones: {
    editor:      { x: 0.120, y: 0.995, lado: "izq" },
    analista:    { x: 0.120, y: 0.705, lado: "izq" },
    optimizador: { x: 0.120, y: 0.415, lado: "izq" },
    trafico:     { x: 0.880, y: 0.705, lado: "der" },
    vigia:       { x: 0.880, y: 0.995, lado: "der" },
    soporte:     { x: 0.880, y: 0.415, lado: "der" }
  },
  esperaMesa: {
    editor:      { x: 0.372, y: 0.725, dir: 1 },
    analista:    { x: 0.372, y: 0.585, dir: 1 },
    optimizador: { x: 0.435, y: 0.435, dir: 1 },
    trafico:     { x: 0.565, y: 0.435, dir: -1 },
    vigia:       { x: 0.628, y: 0.585, dir: -1 },
    soporte:     { x: 0.628, y: 0.725, dir: -1 }
  },
  descanso: {
    editor:      { x: 0.172, y: 0.080, rotY: 0,            tipo: "sofa" },
    analista:    { x: 0.224, y: 0.080, rotY: 0,            tipo: "sofa" },
    optimizador: { x: 0.384, y: 0.110, rotY: 1.570796,     tipo: "sofa" },
    trafico:     { x: 0.616, y: 0.110, rotY: -1.570796,    tipo: "sofa" },
    vigia:       { x: 0.095, y: 0.180, rotY: 1.570796,     tipo: "sofa" },
    soporte:     { x: 0.780, y: 0.140, rotY: -2.356194,    tipo: "billar" }
  },
  rutas: [
    { id: "n0", x: 0.275, y: 0.740 },
    { id: "n1", x: 0.285, y: 0.560 },
    { id: "n2", x: 0.310, y: 0.370 },
    { id: "n3", x: 0.500, y: 0.360 },
    { id: "n4", x: 0.690, y: 0.370 },
    { id: "n5", x: 0.715, y: 0.560 },
    { id: "n6", x: 0.725, y: 0.740 },
    { id: "n7", x: 0.500, y: 0.845 }
  ],
  luces: [
    { id: "l_neon_izq1", nombre: "Neón Magenta Izq",     x: 0.06, y: 0.42, color: "#ff3fa4", radio: 0.22, intensidad: 1.35, activa: true },
    { id: "l_neon_izq2", nombre: "Neón Violeta Columna", x: 0.27, y: 0.32, color: "#b84dff", radio: 0.18, intensidad: 1.15, activa: true },
    { id: "l_mesa",      nombre: "Luz Holograma Mesa",   x: 0.50, y: 0.64, color: "#35d6ff", radio: 0.28, intensidad: 1.55, activa: true },
    { id: "l_serv",      nombre: "LEDs Servidores",      x: 0.72, y: 0.18, color: "#35d6ff", radio: 0.18, intensidad: 1.05, activa: true },
    { id: "l_neon_der",  nombre: "Neón Cian Der",        x: 0.94, y: 0.52, color: "#35d6ff", radio: 0.22, intensidad: 1.35, activa: true }
  ],
  efectos: {
    particulas: true,
    hacesLuz: true,
    holoMesa: true,
    pantallasVivas: true,
    globosSiempre: true,
    mostrarJefe: false,
    mostrarRodapie: true,
    sonido: true,
    calidadAuto: true,
    vidaAutonoma: true
  },
  camara: { zoom: 1, panX: 0, panY: 0, seguirId: null }
};

// ESTADO EN VIVO INICIAL (sin datos de clientes; caja_dia_usd = null hasta cierre real)
window.ESTADO = {
  actualizado: null,
  caja_dia_usd: null,
  nivel: 1,
  mision_actual: "Probar el Editor de anuncios con un original ya editado a mano",
  agentes: {
    editor:      { estado: "esperando", tarea: "v1 de video escrita; falta la prueba contra un final real", progreso: 40 },
    analista:    { estado: "planeado",  tarea: "Sin construir", progreso: 0 },
    trafico:    { estado: "planeado",  tarea: "Sin construir", progreso: 0 },
    soporte:     { estado: "planeado",  tarea: "Sin construir", progreso: 0 }
  },
  eventos: []
};
