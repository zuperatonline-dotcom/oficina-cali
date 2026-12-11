// Bucle de render y arranque (se carga al final).
  function frame(now) {
    if (ES_MOVIL && MUNDO_LISTO && now - lastFrame < 30 && !(estadoColocacion3D && estadoColocacion3D.activo)) { requestAnimationFrame(frame); return; }   // celular: 30 cuadros/s para ahorrar batería
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    const time = now - t0;

    const instFps = 1 / dt;
    fpsSmooth = fpsSmooth * 0.95 + instFps * 0.05;
    if (ESC.efectos.calidadAuto) {
      if (fpsSmooth < 30 && !lowQuality) {
        lowQuality = true;
        renderer.setPixelRatio(1);
      } else if (fpsSmooth > 48 && lowQuality) {
        lowQuality = false;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratioPixelMax()));
      }
    }

    const moveSpd = 4.2 * dt;
    const caminando = MUNDO_LISTO && mundoAvatarCaminando();
    if (!caminando && (keysDown['w'] || keysDown['arrowup'])) {
      ESC.camara.seguirId = null;
      camGoalTarget.x -= Math.sin(camYaw) * moveSpd;
      camGoalTarget.z -= Math.cos(camYaw) * moveSpd;
    }
    if (!caminando && (keysDown['s'] || keysDown['arrowdown'])) {
      ESC.camara.seguirId = null;
      camGoalTarget.x += Math.sin(camYaw) * moveSpd;
      camGoalTarget.z += Math.cos(camYaw) * moveSpd;
    }
    if (!caminando && (keysDown['a'] || keysDown['arrowleft'])) {
      ESC.camara.seguirId = null;
      camGoalTarget.x -= Math.cos(camYaw) * moveSpd;
      camGoalTarget.z += Math.sin(camYaw) * moveSpd;
    }
    if (!caminando && (keysDown['d'] || keysDown['arrowright'])) {
      ESC.camara.seguirId = null;
      camGoalTarget.x += Math.cos(camYaw) * moveSpd;
      camGoalTarget.z -= Math.sin(camYaw) * moveSpd;
    }

    if (MUNDO_LISTO) mundoActualizar(reduceMotion ? 1.5 : now / 1000, dt);
    actualizarMovimientoAgentes3D(dt, time);
    aplicarFantasmaPlaneados();

    if (vistaCamara === 'cine_dinamico') {
      actualizarDirectorCinematografico(dt, time);
    } else if (ESC.camara.seguirId && modoMundo === 'interior') {
      const agSeg = AG.find(x => x.id === ESC.camara.seguirId);
      if (agSeg && !ESC.agentesOcultos[agSeg.id]) {
        camGoalTarget.set(agSeg.wx, 1.28, agSeg.wz);
      }
    }

    const lerpFactor = (vistaCamara === 'cine_dinamico') ? 0.045 : 0.14;
    camYaw   += (goalYaw - camYaw) * lerpFactor;
    camPitch += (goalPitch - camPitch) * lerpFactor;
    camDist  += (goalDist - camDist) * lerpFactor;
    camTarget.lerp(camGoalTarget, lerpFactor);

    let cx = camTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
    let cy = Math.max(0.35, camTarget.y + Math.sin(camPitch) * camDist);
    let cz = camTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;

    if (MUNDO_LISTO && modoMundo === 'exterior' && AV.activo) { const aj = mundoAjustarCamara(cx, cz); cx = aj.x; cz = aj.z; }
    if (modoMundo === 'interior') {
      const escSala = Number(ESC.tamanoSala) || 1.35;
      cx = Math.max(-8.82 * escSala, Math.min(8.82 * escSala, cx));
      cz = Math.max(-6.42 * escSala, Math.min(7.22 * escSala, cz));
      if (vistaCamara !== 'cenital') {
        cy = Math.min(5.25, cy);
      } else {
        cy = Math.min(12.5, cy);
      }
    }

    camera.position.set(cx, cy, cz);
    camera.lookAt(camTarget);
    actualizarVisibilidadParedesInterior();
    if (estadoColocacion3D.activo) actualizarPosicionWidgetColocacion3D();

    {
      const tLuz = reduceMotion ? 1.5 : now / 1000;
      for (let li = 0; li < luminariasLatiendo.length; li++) luminariasLatiendo[li](tLuz);
    }
    graficosProActualizar(reduceMotion ? 1.5 : now / 1000, dt);
    if (ESC.efectos.holoMesa && !reduceMotion) {
      holoRing.rotation.z = time * 0.0015;
      holoTerrain.rotation.y = -time * 0.0009;
      if (holoSecondaryGroup) {
        holoSecondaryGroup.rotation.y = time * 0.0018;
        holoSecondaryGroup.rotation.z = Math.sin(time * 0.0012) * 0.18;
      }
      if (holoScannerMesh) {
        if (ESC.estiloHolograma === 'ciudad_gta' || !ESC.estiloHolograma) {
          holoScannerMesh.position.y = 0.26 + Math.sin(time * 0.003) * 0.22;
        } else {
          holoScannerMesh.rotation.x = time * 0.0022;
          holoScannerMesh.rotation.y = -time * 0.0028;
        }
      }
    }
    if (!reduceMotion && Math.floor(time / 65) !== Math.floor((time - dt * 1000) / 65)) {
      actualizarVideoSmartTV(time);
    }
    if (!reduceMotion && Math.floor(time / 120) !== Math.floor((time - dt * 1000) / 120)) {
      actualizarPantallas3D(time);
      serverLeds.forEach((led, idx) => {
        led.visible = Math.sin(time * 0.005 + idx * 1.7) > -0.2;
      });
    }

    if (ESC.efectos.particulas && !reduceMotion) {
      dustPoints.rotation.y = time * 0.00008;
    }
    for (let i = confettiParticles3D.length - 1; i >= 0; i--) {
      const p = confettiParticles3D[i];
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.vy -= 5.8 * dt;
      p.mesh.rotation.x += 6 * dt;
      p.mesh.rotation.y += 5 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        scene.remove(p.mesh);
        confettiParticles3D.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
    dibujarHUDFlotante3D(time);
    dibujarMinimapa(time);
    requestAnimationFrame(frame);
  }

  (function () {
    const v = document.createElement('div');
    v.id = 'veloCarga';
    v.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#0b0e14;color:#8fa0b8;display:flex;align-items:center;justify-content:center;font:600 14px Inter,sans-serif;letter-spacing:.08em;transition:opacity .4s';
    v.textContent = 'CARGANDO OFICINA…';
    document.body.appendChild(v);
  })();
  construirAG();
  actualizarPantallas3D(0);
  actualizarHUD();
  iniciarDB();
  iniciarEstadoDrive();
  MUNDO_LISTO = true;
  mundoIniciar();
  requestAnimationFrame(frame);
