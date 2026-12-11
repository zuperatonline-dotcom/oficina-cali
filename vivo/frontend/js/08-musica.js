// Motor de música procedural.
  /* =========================================================================
     MOTOR DE AUDIO PROCEDURAL DE ~3 MINUTOS POR PISTA (180s = 768 PASOS)
     CON 8 SECCIONES MUSICALES Y 10 CADENAS DE SÍNTESIS EXCLUSIVAS POR GÉNERO:
     1. Ambient Focus: Karplus-Strong Plucked Harp + FM Shimmer Pad + Sub Drone
     2. Deep Work Flow: Progressive House Dual-Saw Pluck + 4x4 Punchy Kick + Sub
     3. Lo-Fi Chillhop: FM Fender Rhodes (14:1 Tine) + Vinyl Crackle + J-Dilla Boom-Bap
     4. Midnight Pop: Nu-Disco Slap Funk Bass + Juno-106 Brassy Poly-Chords + Arp
     5. 808 Trap Empire: Distorted 808 Sub with Pitch Glide + Dark FM Koto/Bell + Rolls
     6. Millionaire Rap: Luxury 3-Osc Orchestral Brass Swell + Grand Piano Stabs
     7. Cali Reggaetón VIP: Latin Dembow Timbale/Rimshot + Nylon Kalimba Pluck
     8. Cyber Synthwave: Analog PWM Retro Lead + Resonant Sawtooth Arpeggiator
     9. Executive Lounge: Neo-Soul Vibraphone with Vibrato + Walking Jazz Upright Bass
     10. High ROAS Electro: 5-Voice Detuned Supersaw with Sidechain Pumping + Club Lead
     ========================================================================= */
  const CANCIONES_STOCK_10 = [
    {
      nombre: '1. Ambient Focus (Karplus Harp & FM Shimmer · 3:00)',
      bpm: 80, synthId: 'ambient_karplus', swing: 0.01, totalSteps: 768,
      chords: [[57, 60, 64, 67, 71], [53, 57, 60, 64, 69], [48, 55, 60, 64, 67], [55, 59, 62, 67, 69], [50, 57, 62, 65, 69], [52, 56, 59, 64, 68], [45, 52, 57, 60, 64], [53, 57, 60, 67, 72]],
      bass:   [45, 45, 41, 41, 36, 36, 43, 43, 38, 38, 40, 40, 33, 33, 41, 41],
      melody: [76, null, 74, 72, 69, null, 71, 72, 76, null, 79, 76, 74, null, 72, 69],
      melodyB:[81, null, 79, 76, 74, 72, 69, null, 72, 74, 76, 81, 79, null, 76, 72]
    },
    {
      nombre: '2. Deep Work Flow (Progressive Pluck & Sub · 3:00)',
      bpm: 112, synthId: 'prog_house_pluck', swing: 0.02, totalSteps: 768,
      chords: [[50, 57, 60, 64, 69], [46, 53, 58, 62, 65], [53, 57, 60, 64, 67], [55, 59, 62, 65, 69], [50, 53, 57, 62, 65], [48, 55, 60, 64, 67], [46, 53, 58, 62, 69], [52, 57, 61, 64, 69]],
      bass:   [38, 38, 34, 34, 41, 41, 43, 43, 38, 38, 36, 36, 34, 34, 40, 40],
      melody: [69, 72, 74, 76, 74, 72, 69, 65, 67, 69, 72, 74, 76, 79, 76, 74],
      melodyB:[77, 76, 74, 72, 69, 72, 74, 77, 79, 77, 76, 72, 74, 69, 67, 69]
    },
    {
      nombre: '3. Lo-Fi Chillhop (FM Rhodes & Vinyl Dust · 3:00)',
      bpm: 86, synthId: 'lofi_fm_rhodes', swing: 0.065, totalSteps: 768,
      chords: [[53, 56, 60, 63, 67], [51, 55, 58, 62, 65], [49, 53, 56, 60, 63], [48, 55, 58, 62, 67], [53, 58, 61, 65, 68], [51, 56, 60, 63, 68], [46, 53, 56, 60, 65], [48, 52, 55, 60, 64]],
      bass:   [41, 41, 39, 39, 37, 37, 36, 36, 41, 41, 44, 44, 34, 34, 36, 36],
      melody: [72, null, 70, 68, 67, null, 65, 63, 65, 68, 72, null, 75, 72, 70, null],
      melodyB:[75, 72, 68, null, 70, 67, 63, null, 65, 68, 70, 72, 75, 77, 72, null]
    },
    {
      nombre: '4. Midnight Pop (Nu-Disco Slap Bass & Juno · 3:00)',
      bpm: 116, synthId: 'nudisco_slap_juno', swing: 0.025, totalSteps: 768,
      chords: [[58, 61, 65, 68, 72], [54, 58, 61, 65, 68], [56, 60, 63, 68, 72], [53, 56, 60, 65, 68], [51, 54, 58, 61, 65], [56, 60, 63, 66, 70], [49, 53, 56, 61, 65], [53, 57, 60, 63, 69]],
      bass:   [46, 58, 42, 54, 44, 56, 41, 53, 39, 51, 44, 56, 37, 49, 41, 53],
      melody: [73, 72, 68, 70, 73, null, 77, 75, 73, 72, 68, 65, 68, 70, 72, null],
      melodyB:[77, 75, 73, 72, 70, 72, 73, 77, 80, 77, 75, 73, 72, 70, 68, 70]
    },
    {
      nombre: '5. 808 Trap Empire (808 Glide & Dark FM Koto · 3:00)',
      bpm: 138, synthId: 'trap_808_koto', swing: 0.01, totalSteps: 768,
      chords: [[52, 55, 59, 64], [52, 56, 60, 64], [48, 52, 55, 60], [47, 51, 54, 59], [52, 55, 60, 64], [50, 54, 57, 62], [48, 52, 55, 59], [47, 52, 55, 59]],
      bass:   [40, 40, 47, 39, 36, 36, 43, 35, 40, 40, 38, 38, 36, 36, 35, 35],
      melody: [76, 75, 71, 64, 76, 75, 71, 64, 72, 71, 67, 64, 71, 66, 63, 59],
      melodyB:[79, 76, 71, 67, 78, 75, 71, 66, 76, 72, 67, 64, 71, 67, 64, 59]
    },
    {
      nombre: '6. Millionaire Rap (Orchestral Brass & Piano · 3:00)',
      bpm: 94, synthId: 'rap_brass_piano', swing: 0.045, totalSteps: 768,
      chords: [[55, 58, 62, 65, 69], [51, 55, 58, 62, 67], [48, 51, 55, 58, 62], [50, 54, 57, 60, 66], [55, 58, 63, 67, 70], [53, 57, 60, 65, 69], [48, 51, 55, 60, 63], [50, 54, 57, 62, 66]],
      bass:   [43, 43, 39, 39, 36, 36, 38, 38, 43, 43, 41, 41, 36, 36, 38, 38],
      melody: [74, null, 70, 67, 75, 74, 70, null, 72, 67, 63, 67, 69, 66, 62, null],
      melodyB:[79, 75, 74, 70, 77, 74, 70, 67, 75, 72, 67, 63, 69, 74, 70, null]
    },
    {
      nombre: '7. Cali Reggaetón VIP (Dembow & Kalimba Pluck · 3:00)',
      bpm: 96, synthId: 'reggaeton_kalimba', swing: 0.02, totalSteps: 768,
      chords: [[54, 57, 61, 64], [50, 54, 57, 62], [47, 50, 54, 59], [49, 53, 56, 61], [54, 57, 62, 66], [52, 56, 59, 64], [47, 50, 54, 59], [49, 53, 57, 61]],
      bass:   [42, 42, 38, 38, 35, 35, 37, 37, 42, 42, 40, 40, 35, 35, 37, 37],
      melody: [73, null, 69, 73, 74, 73, 69, 66, 71, null, 66, 71, 68, 69, 66, null],
      melodyB:[78, 76, 73, 69, 74, 73, 69, 66, 74, 71, 66, 71, 73, 68, 65, null]
    },
    {
      nombre: '8. Cyber Synthwave (Analog PWM Arp & Gated Snare · 3:00)',
      bpm: 108, synthId: 'synthwave_pwm', swing: 0.01, totalSteps: 768,
      chords: [[57, 60, 64, 69], [53, 57, 60, 65], [50, 53, 57, 62], [52, 56, 59, 64], [57, 60, 64, 71], [55, 59, 62, 67], [53, 57, 60, 64], [52, 56, 59, 64]],
      bass:   [33, 45, 29, 41, 26, 38, 28, 40, 33, 45, 31, 43, 29, 41, 28, 40],
      melody: [69, 72, 76, 81, 76, 72, 69, 72, 65, 69, 74, 77, 76, 71, 68, 64],
      melodyB:[81, 79, 76, 72, 77, 76, 72, 69, 74, 72, 69, 65, 71, 68, 64, 69]
    },
    {
      nombre: '9. Executive Lounge (Neo-Soul Vibraphone & Jazz Bass · 3:00)',
      bpm: 90, synthId: 'lounge_vibraphone', swing: 0.055, totalSteps: 768,
      chords: [[51, 55, 58, 62, 65], [49, 53, 56, 60, 63], [46, 50, 53, 56, 60], [48, 52, 55, 58, 64], [51, 55, 58, 63, 67], [48, 51, 55, 60, 63], [44, 48, 51, 55, 60], [46, 50, 53, 58, 62]],
      bass:   [39, 43, 37, 41, 34, 38, 36, 40, 39, 46, 36, 43, 32, 39, 34, 41],
      melody: [70, 74, 77, 75, 72, 68, 65, null, 68, 70, 72, 75, 76, 72, 67, null],
      melodyB:[79, 75, 72, 70, 75, 72, 68, 65, 67, 70, 74, 77, 76, 72, 67, null]
    },
    {
      nombre: '10. High ROAS Electro (Sidechained Supersaw Club · 3:00)',
      bpm: 124, synthId: 'electro_supersaw', swing: 0.015, totalSteps: 768,
      chords: [[52, 55, 59, 62, 66], [48, 52, 55, 59, 64], [55, 59, 62, 66, 69], [50, 54, 57, 62, 66], [52, 57, 59, 64, 67], [48, 55, 59, 62, 67], [50, 55, 59, 62, 67], [54, 57, 61, 64, 69]],
      bass:   [40, 40, 36, 36, 43, 43, 38, 38, 40, 40, 36, 36, 38, 38, 42, 42],
      melody: [71, 74, 78, 79, 78, 74, 71, 67, 74, 78, 81, 83, 81, 78, 74, 69],
      melodyB:[83, 79, 78, 74, 79, 76, 72, 67, 81, 78, 74, 71, 78, 74, 69, 66]
    }
  ];

  let musicaActiva = false;
  let musicaBucleUna = false;
  let cancionActualIdx = 0;
  let pasoSecuenciador = 0;
  let timerMusica = null;
  let dawBus = null;
  let prevBassFreq = 55;

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function inicializarMotorEstudioDAW() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (dawBus) return dawBus;

    const comp = audioCtx.createDynamicsCompressor();
    comp.threshold.value = -15;
    comp.knee.value = 12;
    comp.ratio.value = 4.0;
    comp.attack.value = 0.004;
    comp.release.value = 0.16;

    const masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.62;
    comp.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    const sr = audioCtx.sampleRate;
    const lenIR = Math.floor(sr * 2.2);
    const irBuf = audioCtx.createBuffer(2, lenIR, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = irBuf.getChannelData(ch);
      for (let i = 0; i < lenIR; i++) {
        const dec = Math.exp(-i / (sr * 0.52));
        d[i] = (Math.random() * 2 - 1) * dec * (1 - 0.32 * (i / lenIR));
      }
    }
    const reverb = audioCtx.createConvolver();
    reverb.buffer = irBuf;
    const revGain = audioCtx.createGain();
    revGain.gain.value = 0.34;
    reverb.connect(revGain);
    revGain.connect(comp);

    const delay = audioCtx.createDelay(1.0);
    delay.delayTime.value = 0.27;
    const fb = audioCtx.createGain();
    fb.gain.value = 0.30;
    const dFilter = audioCtx.createBiquadFilter();
    dFilter.type = 'lowpass';
    dFilter.frequency.value = 1750;
    const dSend = audioCtx.createGain();
    dSend.gain.value = 0.25;
    delay.connect(dFilter);
    dFilter.connect(fb);
    fb.connect(delay);
    dFilter.connect(dSend);
    dSend.connect(comp);

    const nLen = sr * 1;
    const noiseBuf = audioCtx.createBuffer(1, nLen, sr);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;

    dawBus = { comp, reverb, delay, noiseBuf };
    return dawBus;
  }

  // Síntesis de Cuerda Pulsada Karplus-Strong auténtica (para Ambient Focus y Cali Reggaetón Kalimba/Nylon)
  function playKarplusStrongPluck(now, freq, durSec, brightness, gainPeak) {
    const bus = inicializarMotorEstudioDAW();
    if (!bus) return;
    const sr = audioCtx.sampleRate;
    const len = Math.max(256, Math.floor(sr * Math.min(1.2, durSec)));
    const buf = audioCtx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);
    const N = Math.max(8, Math.round(sr / freq));
    for (let i = 0; i < N; i++) out[i] = (Math.random() * 2 - 1);
    const damp = brightness || 0.496;
    for (let i = N; i < len; i++) {
      out[i] = (out[i - N] + out[i - N + 1]) * damp;
    }
    const srcNode = audioCtx.createBufferSource();
    srcNode.buffer = buf;
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(gainPeak || 0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + durSec);
    srcNode.connect(g);
    g.connect(bus.comp);
    g.connect(bus.reverb);
    g.connect(bus.delay);
    srcNode.start(now);
  }

  // Síntesis FM (Fender Rhodes / Vibráfono Neo-Soul / Campana Koto Trap / Cristal Ambiental)
  function playFMSynthVoice(now, freq, durSec, ratio, modIndex, peakGain, conTremolo) {
    const bus = inicializarMotorEstudioDAW();
    if (!bus) return;
    const carrier = audioCtx.createOscillator();
    const mod = audioCtx.createOscillator();
    const modGain = audioCtx.createGain();
    const outGain = audioCtx.createGain();

    carrier.type = 'sine';
    mod.type = 'sine';
    carrier.frequency.setValueAtTime(freq, now);
    mod.frequency.setValueAtTime(freq * (ratio || 2.0), now);

    modGain.gain.setValueAtTime(freq * (modIndex || 2.5), now);
    modGain.gain.exponentialRampToValueAtTime(0.1, now + durSec * 0.75);

    outGain.gain.setValueAtTime(0.001, now);
    outGain.gain.linearRampToValueAtTime(peakGain || 0.06, now + 0.012);
    outGain.gain.exponentialRampToValueAtTime(0.0008, now + durSec);

    if (conTremolo) {
      const lfo = audioCtx.createOscillator();
      const lfoG = audioCtx.createGain();
      lfo.frequency.value = 5.2;
      lfoG.gain.value = (peakGain || 0.06) * 0.25;
      lfo.connect(lfoG);
      lfoG.connect(outGain.gain);
      lfo.start(now);
      lfo.stop(now + durSec + 0.02);
    }

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(outGain);
    outGain.connect(bus.comp);
    outGain.connect(bus.reverb);
    carrier.start(now); mod.start(now);
    carrier.stop(now + durSec + 0.03); mod.stop(now + durSec + 0.03);
  }

  // Batería exclusiva por estilo (House, Boom-Bap, Trap, Reggaetón Dembow, 80s Gated Linndrum, Jazz Brushes)
  function dispararBateriaPorGenero(now, synthId, step16, seccionIdx, stepDur) {
    const bus = inicializarMotorEstudioDAW();
    if (!bus || synthId === 'ambient_karplus') return;
    // En Intro (sec 0) y Breakdown (sec 5) reducir batería para contraste dinámico de 3 minutos
    const enBreakdown = (seccionIdx === 0 || seccionIdx === 5);

    // 1. Kick / 808
    let hitKick = false;
    if (synthId === 'prog_house_pluck' || synthId === 'electro_supersaw' || synthId === 'nudisco_slap_juno') {
      hitKick = !enBreakdown && (step16 % 4 === 0);
    } else if (synthId === 'reggaeton_kalimba') {
      hitKick = !enBreakdown && (step16 % 4 === 0);
    } else if (synthId === 'trap_808_koto') {
      hitKick = (step16 === 0 || step16 === 7 || step16 === 10 || (seccionIdx === 3 && step16 === 14));
    } else {
      hitKick = (step16 === 0 || step16 === 8 || ( step16 === 11 && !enBreakdown ));
    }
    if (hitKick) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      const is808 = (synthId === 'trap_808_koto' || synthId === 'rap_brass_piano');
      osc.type = 'sine';
      osc.frequency.setValueAtTime(is808 ? 130 : 155, now);
      osc.frequency.exponentialRampToValueAtTime(is808 ? 36 : 48, now + 0.06);
      osc.frequency.exponentialRampToValueAtTime(is808 ? 32 : 42, now + (is808 ? 0.38 : 0.22));
      g.gain.setValueAtTime(0.40, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (is808 ? 0.40 : 0.23));
      osc.connect(g); g.connect(bus.comp);
      osc.start(now); osc.stop(now + (is808 ? 0.42 : 0.25));
    }

    // 2. Snare / Rimshot Dembow / 80s Gated Snare / Jazz Brush
    const hitSnare = (synthId === 'reggaeton_kalimba')
      ? (!enBreakdown && (step16 === 3 || step16 === 6 || step16 === 11 || step16 === 14))
      : (synthId === 'trap_808_koto' ? (step16 === 8) : (step16 === 4 || step16 === 12));
    if (hitSnare && seccionIdx !== 0) {
      const osc = audioCtx.createOscillator();
      const og = audioCtx.createGain();
      osc.type = 'triangle';
      const fSn = (synthId === 'reggaeton_kalimba') ? 265 : (synthId === 'synthwave_pwm' ? 165 : 195);
      osc.frequency.setValueAtTime(fSn, now);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.09);
      og.gain.setValueAtTime(0.16, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(og); og.connect(bus.comp);
      osc.start(now); osc.stop(now + 0.12);

      const nSrc = audioCtx.createBufferSource();
      nSrc.buffer = bus.noiseBuf;
      const flt = audioCtx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = (synthId === 'lounge_vibraphone') ? 3200 : 2100;
      const ng = audioCtx.createGain();
      const sDur = (synthId === 'synthwave_pwm') ? 0.26 : 0.14;
      ng.gain.setValueAtTime(synthId === 'lounge_vibraphone' ? 0.09 : 0.19, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + sDur);
      nSrc.connect(flt); flt.connect(ng);
      ng.connect(bus.comp); ng.connect(bus.reverb);
      nSrc.start(now); nSrc.stop(now + sDur + 0.02);
    }

    // 3. Hi-Hats & Vinyl Crackle
    if (synthId === 'lofi_fm_rhodes' && step16 % 4 === 0) {
      // Textura suave de vinilo analógico para Lo-Fi Chillhop
      const vSrc = audioCtx.createBufferSource();
      vSrc.buffer = bus.noiseBuf;
      const vFlt = audioCtx.createBiquadFilter();
      vFlt.type = 'bandpass';
      vFlt.frequency.value = 4200;
      const vG = audioCtx.createGain();
      vG.gain.setValueAtTime(0.012, now);
      vG.gain.exponentialRampToValueAtTime(0.004, now + stepDur * 3.8);
      vSrc.connect(vFlt); vFlt.connect(vG); vG.connect(bus.comp);
      vSrc.start(now); vSrc.stop(now + stepDur * 4);
    }
    if (synthId === 'trap_808_koto') {
      const nSrc = audioCtx.createBufferSource();
      nSrc.buffer = bus.noiseBuf;
      const flt = audioCtx.createBiquadFilter();
      flt.type = 'highpass'; flt.frequency.value = 8200;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(step16 % 2 === 0 ? 0.08 : 0.045, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      nSrc.connect(flt); flt.connect(g); g.connect(bus.comp);
      nSrc.start(now); nSrc.stop(now + 0.045);
    } else if (step16 % 2 === 0) {
      const nSrc = audioCtx.createBufferSource();
      nSrc.buffer = bus.noiseBuf;
      const flt = audioCtx.createBiquadFilter();
      flt.type = 'highpass'; flt.frequency.value = 7600;
      const g = audioCtx.createGain();
      const openH = (synthId === 'prog_house_pluck' || synthId === 'electro_supersaw') && (step16 % 4 === 2);
      g.gain.setValueAtTime(openH ? 0.085 : 0.055, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (openH ? 0.16 : 0.045));
      nSrc.connect(flt); flt.connect(g); g.connect(bus.comp);
      nSrc.start(now); nSrc.stop(now + (openH ? 0.18 : 0.05));
    }
  }

  // Acordes exclusivos por género (Supersaw con Sidechain, Brass Ensemble, FM Rhodes, Vibráfono, Juno Pad, etc.)
  function dispararAcordesPorGenero(now, synthId, chordNotes, durSec) {
    const bus = inicializarMotorEstudioDAW();
    if (!bus || !chordNotes) return;

    if (synthId === 'lofi_fm_rhodes') {
      chordNotes.forEach(m => playFMSynthVoice(now, midiToFreq(m), durSec, 14.0, 0.85, 0.032, true));
      return;
    }
    if (synthId === 'lounge_vibraphone') {
      chordNotes.forEach((m, i) => playFMSynthVoice(now + i * 0.018, midiToFreq(m), durSec * 1.1, 4.0, 1.4, 0.034, true));
      return;
    }
    if (synthId === 'ambient_karplus') {
      chordNotes.forEach((m, i) => playFMSynthVoice(now + i * 0.04, midiToFreq(m), durSec * 1.35, 2.0, 0.6, 0.030, false));
      return;
    }

    // Síntesis sustractiva / Brass / Supersaw según el género
    chordNotes.forEach(m => {
      const freq = midiToFreq(m);
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const flt = audioCtx.createBiquadFilter();
      const g = audioCtx.createGain();

      if (synthId === 'rap_brass_piano') {
        // Brass orquestal con ataque hinchado (swell)
        osc1.type = 'sawtooth'; osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq * 0.997, now);
        osc2.frequency.setValueAtTime(freq * 1.003, now);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(450, now);
        flt.frequency.linearRampToValueAtTime(2400, now + 0.16);
        flt.frequency.exponentialRampToValueAtTime(800, now + durSec);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.038, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.001, now + durSec);
      } else if (synthId === 'electro_supersaw' || synthId === 'prog_house_pluck') {
        // Supersaw / Pluck con envolvente percusiva
        osc1.type = 'sawtooth'; osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq * 0.994, now);
        osc2.frequency.setValueAtTime(freq * 1.006, now);
        flt.type = 'lowpass';
        const isPluck = (synthId === 'prog_house_pluck');
        flt.frequency.setValueAtTime(isPluck ? 3200 : 2800, now);
        flt.frequency.exponentialRampToValueAtTime(isPluck ? 380 : 950, now + (isPluck ? 0.28 : durSec));
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.036, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + (isPluck ? 0.34 : durSec));
      } else {
        osc1.type = 'sawtooth'; osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, now);
        osc2.frequency.setValueAtTime(freq * 1.004, now);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(1950, now);
        flt.frequency.exponentialRampToValueAtTime(750, now + durSec);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.032, now + 0.025);
        g.gain.exponentialRampToValueAtTime(0.001, now + durSec);
      }

      osc1.connect(flt); osc2.connect(flt);
      flt.connect(g); g.connect(bus.comp); g.connect(bus.reverb);
      osc1.start(now); osc2.start(now);
      osc1.stop(now + durSec + 0.04); osc2.stop(now + durSec + 0.04);
    });
  }

  // Bajo exclusivo por género (808 con Glide, Slap Funk Bass, Walking Upright Jazz Bass, Synthwave Sub)
  function dispararBajoPorGenero(now, synthId, midiNote, durSec) {
    const bus = inicializarMotorEstudioDAW();
    if (!bus || !midiNote) return;
    const freq = midiToFreq(midiNote);
    const osc = audioCtx.createOscillator();
    const flt = audioCtx.createBiquadFilter();
    const g = audioCtx.createGain();

    if (synthId === 'trap_808_koto') {
      // Bajo 808 con Glide (portamento desde la nota anterior)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(prevBassFreq || freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.055);
      flt.type = 'lowpass'; flt.frequency.value = 240;
    } else if (synthId === 'nudisco_slap_juno') {
      // Slap Funk Bass con resonancia percusiva
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      flt.type = 'lowpass';
      flt.Q.value = 5.5;
      flt.frequency.setValueAtTime(1650, now);
      flt.frequency.exponentialRampToValueAtTime(180, now + 0.16);
    } else if (synthId === 'lounge_vibraphone' || synthId === 'lofi_fm_rhodes') {
      // Contrabajo acústico cálido (Walking Jazz Upright Bass)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(380, now);
      flt.frequency.exponentialRampToValueAtTime(130, now + durSec);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      flt.type = 'lowpass';
      flt.Q.value = 2.2;
      flt.frequency.setValueAtTime(620, now);
      flt.frequency.exponentialRampToValueAtTime(145, now + durSec * 0.85);
    }
    prevBassFreq = freq;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.014);
    g.gain.exponentialRampToValueAtTime(0.001, now + durSec);
    osc.connect(flt); flt.connect(g); g.connect(bus.comp);
    osc.start(now); osc.stop(now + durSec + 0.02);
  }

  // Melodía exclusiva por género (Karplus Harp, Kalimba, Koto FM, Synthwave Lead, Brass/Piano Lead)
  function dispararMelodiaPorGenero(now, synthId, midiNote, durSec) {
    if (!midiNote) return;
    const freq = midiToFreq(midiNote);
    if (synthId === 'ambient_karplus' || synthId === 'reggaeton_kalimba') {
      playKarplusStrongPluck(now, freq, durSec * 1.4, synthId === 'reggaeton_kalimba' ? 0.492 : 0.497, 0.095);
      return;
    }
    if (synthId === 'trap_808_koto') {
      playFMSynthVoice(now, freq, durSec * 0.9, 3.5, 3.2, 0.055, false);
      return;
    }
    if (synthId === 'lofi_fm_rhodes' || synthId === 'lounge_vibraphone') {
      playFMSynthVoice(now, freq, durSec * 1.1, 2.0, 1.2, 0.052, true);
      return;
    }

    const bus = inicializarMotorEstudioDAW();
    if (!bus) return;
    const osc = audioCtx.createOscillator();
    const flt = audioCtx.createBiquadFilter();
    const g = audioCtx.createGain();
    osc.type = (synthId === 'synthwave_pwm' || synthId === 'electro_supersaw') ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq * 0.996, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.022);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(3100, now);
    flt.frequency.exponentialRampToValueAtTime(980, now + durSec);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.068, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + durSec);
    osc.connect(flt); flt.connect(g);
    g.connect(bus.comp); g.connect(bus.delay); g.connect(bus.reverb);
    osc.start(now); osc.stop(now + durSec + 0.03);
  }

  function tocarPasoCancionStock() {
    if (!musicaActiva || !ESC.efectos.sonido) return;
    try {
      const bus = inicializarMotorEstudioDAW();
      if (!bus) return;
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const trk = CANCIONES_STOCK_10[cancionActualIdx] || CANCIONES_STOCK_10[0];
      const totalSteps = trk.totalSteps || 768; // ~180 segundos (~3 minutos por canción)
      const stepGlobal = pasoSecuenciador % totalSteps;
      const step16 = stepGlobal % 16;
      const barIdx = Math.floor(stepGlobal / 16);
      // 8 secciones diferenciadas a lo largo de los 3 minutos (0:Intro, 1:Verso A, 2:Pre-Coro, 3:Coro/Drop, 4:Verso B, 5:Breakdown, 6:Clímax, 7:Outro)
      const seccionIdx = Math.min(7, Math.floor((stepGlobal / totalSteps) * 8));

      const stepDur = (60 / (trk.bpm || 100)) * 0.25;
      const swingOff = (step16 % 2 === 1) ? (trk.swing || 0.02) : 0;
      const now = audioCtx.currentTime + swingOff;

      // 1. Acordes (con progresión extendida de 8 compases y variación de ritmo en Coro/Clímax)
      const chordNotes = trk.chords[barIdx % trk.chords.length];
      if (trk.synthId === 'prog_house_pluck') {
        if (step16 % 2 === 0) dispararAcordesPorGenero(now, trk.synthId, chordNotes, stepDur * 1.8);
      } else if (step16 === 0 || ((seccionIdx === 3 || seccionIdx === 6) && step16 === 8) || (trk.synthId === 'reggaeton_kalimba' && step16 === 10)) {
        dispararAcordesPorGenero(now, trk.synthId, chordNotes, stepDur * 8.5);
      }

      // 2. Bajo (activo en todas las secciones excepto la primera mitad de la Intro y el Breakdown ambiental)
      if (seccionIdx !== 5 && !(seccionIdx === 0 && barIdx < 2)) {
        if (step16 === 0 || step16 === 6 || step16 === 10 || ((trk.synthId === 'synthwave_pwm' || trk.synthId === 'nudisco_slap_juno' || trk.synthId === 'lounge_vibraphone') && step16 % 2 === 0)) {
          const bNote = trk.bass[(barIdx * 2 + (step16 >= 8 ? 1 : 0)) % trk.bass.length];
          dispararBajoPorGenero(now, trk.synthId, bNote, stepDur * 2.6);
        }
      }

      // 3. Batería específica del género
      dispararBateriaPorGenero(now, trk.synthId, step16, seccionIdx, stepDur);

      // 4. Melodía principal (alterna entre Verso A y variación melódica B en Verso B / Coro / Clímax, con octava brillante en el Clímax)
      const usarMelodiaB = (seccionIdx === 3 || seccionIdx === 4 || seccionIdx === 6);
      const melArr = (usarMelodiaB && trk.melodyB) ? trk.melodyB : trk.melody;
      const baseNote = melArr[step16 % melArr.length];
      if (baseNote && seccionIdx !== 7) {
        const octShift = (seccionIdx === 6 && step16 % 4 === 0) ? 12 : 0;
        dispararMelodiaPorGenero(now, trk.synthId, baseNote + octShift, stepDur * 2.3);
      }

      pasoSecuenciador++;
      if (pasoSecuenciador >= totalSteps) {
        pasoSecuenciador = 0;
        if (!musicaBucleUna) {
          seleccionarCancionEstudio((cancionActualIdx + 1) % CANCIONES_STOCK_10.length, true);
        }
      }
    } catch (e) {}
  }

  function seleccionarCancionEstudio(idx, silencioso) {
    cancionActualIdx = Number(idx) || 0;
    pasoSecuenciador = 0;
    if ($('selCancionTop')) $('selCancionTop').value = String(cancionActualIdx);
    if ($('menuCancionesTop')) {
      $('menuCancionesTop').querySelectorAll('.v-item').forEach(b => {
        b.classList.toggle('act', Number(b.dataset.trackIdx) === cancionActualIdx);
      });
    }
    if (!musicaActiva) {
      musicaActiva = true;
      if ($('btnToggleMusica')) $('btnToggleMusica').classList.add('act-mode');
    }
    reiniciarTimerMusicaStock();
    const trk = CANCIONES_STOCK_10[cancionActualIdx] || CANCIONES_STOCK_10[0];
    if (!silencioso) aviso('🎵 Reproduciendo: ' + trk.nombre);
  }

  function reiniciarTimerMusicaStock() {
    if (timerMusica) clearInterval(timerMusica);
    timerMusica = null;
    if (!musicaActiva) return;
    const trk = CANCIONES_STOCK_10[cancionActualIdx] || CANCIONES_STOCK_10[0];
    const stepMs = Math.round((60 / (trk.bpm || 100)) * 250);
    timerMusica = setInterval(tocarPasoCancionStock, stepMs);
  }
