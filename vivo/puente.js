/* Puente de solo lectura para ver la oficina fuera de claude.ai (GitHub Pages, sin VPN). Reemplaza window.claude.use:
   - 'db'  → foto fija de la base (bd.json: agentes, diseño y escena); las escrituras no hacen nada.
   - 'mcp' → imita el conector de Google Drive con estado.json, que Jarvis sube cada minuto a la rama `datos`
             (los mismos estado-*.json de recursos/). Así el panel 3D, 🎯 y «Claude en vivo» funcionan igual que en el artifact. */
(function () {
  const URL_ESTADO = 'https://raw.githubusercontent.com/zuperatonline-dotcom/oficina-cali/datos/estado.json';
  const ID_EDITOR = '1W4IJv-72HBN-53Uq7rNPgpHXoXwSx-Ly';
  let bdP = null, cache = null, horaCache = 0;
  const bd = () => bdP || (bdP = fetch('bd.json', { cache: 'no-store' }).then(r => r.json()).catch(() => ({ agentes: [], docs: {} })));
  async function estado() {
    if (cache && Date.now() - horaCache < 10000) return cache;
    const r = await fetch(URL_ESTADO + '?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw { code: 'http_' + r.status };
    cache = await r.json(); horaCache = Date.now(); window.OFICINA_DATOS_GENERADO = cache.generado; return cache;
  }
  const b64 = s => { const u = new TextEncoder().encode(s); let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(t); };
  const nada = () => Promise.resolve();
  function doc(path) {
    return {
      onSnapshot(cb) { bd().then(d => { const v = d.docs && d.docs[path]; try { cb({ exists: !!v, id: path.split('/').pop(), data: () => v }); } catch (e) {} }); return () => {}; },
      get() { return bd().then(d => { const v = d.docs && d.docs[path]; return { exists: !!v, data: () => v }; }); },
      set: nada, update: nada, delete: nada
    };
  }
  function collection(nombre) {
    return {
      onSnapshot(cb) { bd().then(d => { const l = nombre === 'agentes' ? (d.agentes || []) : []; try { cb({ empty: !l.length, docs: l.map(x => ({ id: x.id, data: () => Object.assign({}, x) })) }); } catch (e) {} }); return () => {}; },
      doc: id => doc(nombre + '/' + id)
    };
  }
  const db = { doc, collection };
  const mcp = {
    async listTools() { return { servers: [{ server: 'Google Drive', tools: [{ name: 'search_files' }, { name: 'download_file_content' }] }] }; },
    async callTool(servidor, nombre, args) {
      const d = await estado();
      const items = d.items || [];
      if (nombre === 'search_files') return { payload: { files: items.map(x => ({ id: 'gh-' + x.agente, title: 'estado-' + x.agente + '.json', modifiedTime: x.actualizado })) } };
      if (nombre === 'download_file_content') {
        const id = args && args.fileId === ID_EDITOR ? 'editor' : String(args && args.fileId || '').replace(/^gh-/, '');
        const x = items.find(i => i.agente === id);
        if (!x) throw { code: 'sin_contenido' };
        return { payload: { content: b64(JSON.stringify(x)) } };
      }
      throw { code: 'no_disponible' };
    }
  };
  window.claude = { use: async c => { if (c === 'db') return db; if (c === 'mcp') return mcp; throw new Error('no disponible fuera de claude.ai'); } };
  window.OFICINA_SOLO_LECTURA = true;
})();
