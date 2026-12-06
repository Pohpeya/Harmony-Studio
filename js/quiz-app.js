/**
 * Harmony Studio - Unified Single-Screen VexFlow 4.2.2 Quiz Engine
 * - สุ่มโจทย์ครบ 12 คีย์ (Major & Minor) อย่างน้อย 10 ข้อทุกแบบฝึกหัด
 * - Inversion: แสดงเลขโรมันพร้อมเลขพลิกกลับใต้บรรทัด 5 เส้นแบบ Figured Bass ให้วิเคราะห์เอง
 * - Diatonic Sub: ตัวเลือก 4 ข้อแสดงชื่อคอร์ด + โน้ตในบรรทัด 5 เส้น VexFlow
 * - Pop-up สีสดใสเมื่อผ่าน / สีแดงเมื่อไม่ผ่าน ทุกข้อ
 */

(function () {
  'use strict';

  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const BASE_SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  // ฐานข้อมูล 12 คีย์ Major ครบสมบูรณ์ (รองรับ Key Signature VexFlow)
  const ALL_12_MAJOR_KEYS = [
    { keyKey: 'C_maj',  vexKey: 'C',  label: 'C Major',  root: 'C', alter: 0,  sig: {} },
    { keyKey: 'G_maj',  vexKey: 'G',  label: 'G Major',  root: 'G', alter: 0,  sig: { F: 1 } },
    { keyKey: 'D_maj',  vexKey: 'D',  label: 'D Major',  root: 'D', alter: 0,  sig: { F: 1, C: 1 } },
    { keyKey: 'A_maj',  vexKey: 'A',  label: 'A Major',  root: 'A', alter: 0,  sig: { F: 1, C: 1, G: 1 } },
    { keyKey: 'E_maj',  vexKey: 'E',  label: 'E Major',  root: 'E', alter: 0,  sig: { F: 1, C: 1, G: 1, D: 1 } },
    { keyKey: 'B_maj',  vexKey: 'B',  label: 'B Major',  root: 'B', alter: 0,  sig: { F: 1, C: 1, G: 1, D: 1, A: 1 } },
    { keyKey: 'Fs_maj', vexKey: 'F#', label: 'F♯ Major', root: 'F', alter: 1,  sig: { F: 1, C: 1, G: 1, D: 1, A: 1, E: 1 } },
    { keyKey: 'Db_maj', vexKey: 'Db', label: 'D♭ Major', root: 'D', alter: -1, sig: { B: -1, E: -1, A: -1, D: -1, G: -1 } },
    { keyKey: 'Ab_maj', vexKey: 'Ab', label: 'A♭ Major', root: 'A', alter: -1, sig: { B: -1, E: -1, A: -1, D: -1 } },
    { keyKey: 'Eb_maj', vexKey: 'Eb', label: 'E♭ Major', root: 'E', alter: -1, sig: { B: -1, E: -1, A: -1 } },
    { keyKey: 'Bb_maj', vexKey: 'Bb', label: 'B♭ Major', root: 'B', alter: -1, sig: { B: -1, E: -1 } },
    { keyKey: 'F_maj',  vexKey: 'F',  label: 'F Major',  root: 'F', alter: 0,  sig: { B: -1 } }
  ];

  // ฐานข้อมูล 12 คีย์ Minor ครบสมบูรณ์
  const ALL_12_MINOR_KEYS = [
    { keyKey: 'A_min',  vexKey: 'Am',  label: 'A Minor',  root: 'A', alter: 0,  sig: {} },
    { keyKey: 'E_min',  vexKey: 'Em',  label: 'E Minor',  root: 'E', alter: 0,  sig: { F: 1 } },
    { keyKey: 'B_min',  vexKey: 'Bm',  label: 'B Minor',  root: 'B', alter: 0,  sig: { F: 1, C: 1 } },
    { keyKey: 'Fs_min', vexKey: 'F#m', label: 'F♯ Minor', root: 'F', alter: 1,  sig: { F: 1, C: 1, G: 1 } },
    { keyKey: 'Cs_min', vexKey: 'C#m', label: 'C♯ Minor', root: 'C', alter: 1,  sig: { F: 1, C: 1, G: 1, D: 1 } },
    { keyKey: 'Gs_min', vexKey: 'G#m', label: 'G♯ Minor', root: 'G', alter: 1,  sig: { F: 1, C: 1, G: 1, D: 1, A: 1 } },
    { keyKey: 'Eb_min', vexKey: 'Ebm', label: 'E♭ Minor', root: 'E', alter: -1, sig: { B: -1, E: -1, A: -1, D: -1, G: -1, C: -1 } },
    { keyKey: 'Bb_min', vexKey: 'Bbm', label: 'B♭ Minor', root: 'B', alter: -1, sig: { B: -1, E: -1, A: -1, D: -1, G: -1 } },
    { keyKey: 'F_min',  vexKey: 'Fm',  label: 'F Minor',  root: 'F', alter: 0,  sig: { B: -1, E: -1, A: -1, D: -1 } },
    { keyKey: 'C_min',  vexKey: 'Cm',  label: 'C Minor',  root: 'C', alter: 0,  sig: { B: -1, E: -1, A: -1 } },
    { keyKey: 'G_min',  vexKey: 'Gm',  label: 'G Minor',  root: 'G', alter: 0,  sig: { B: -1, E: -1 } },
    { keyKey: 'D_min',  vexKey: 'Dm',  label: 'D Minor',  root: 'D', alter: 0,  sig: { B: -1 } }
  ];

  const TOPIC_META = {
    modes:        { title: 'Major Mode',                 mode: 'mcq',   total: 10 },
    chords:       { title: 'Chordtone โน้ตในคอร์ด',       mode: 'write', total: 10 },
    inversions:   { title: 'Inversion การพลิกกลับ',       mode: 'write', total: 10 },
    diatonicsub:  { title: 'Diatonic Substitution',       mode: 'mcq',   total: 10 },
    cadence:      { title: 'Cadence',                     mode: 'mcq',   total: 10 },
    dom7:         { title: 'Dominant 7th (V⁷) & vii°',    mode: 'mcq',   total: 10 },
    basic4part:   { title: 'Basic Four-Part Writing',     mode: 'mcq',   total: 10 },
    partwriting:  { title: 'Root Position Part Writing',  mode: 'write', total: 10 },
    minorscale:   { title: 'Minor Scale and Chord',       mode: 'mcq',   total: 30, hasStages: true },
    melodicmodes: { title: 'Mode in Melodic Minor',       mode: 'mcq',   total: 10 },
    secdom:       { title: 'Secondary Dominant',          mode: 'mcq',   total: 10 },
    modulation:   { title: 'Modulation',                  mode: 'mcq',   total: 10 },
    tension:      { title: 'Tension Chords',              mode: 'mcq',   total: 10 },
    scalemove:    { title: 'Scale Movement & Chords',     mode: 'mcq',   total: 10 },
    nct:          { title: 'Non-Chord Tones (N.C.T.)',    mode: 'mcq',   total: 10 },
    predom:       { title: 'Pre-dominant',                mode: 'mcq',   total: 10 },
    aug6:         { title: 'Augmented 6th Chords',        mode: 'mcq',   total: 10 },
    neap:         { title: 'Neapolitan 6th Chord (N⁶)',   mode: 'mcq',   total: 10 }
  };

  // ==================== HELPERS ====================
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function accToAlter(acc) {
    if (acc === '#') return 1;
    if (acc === 'b') return -1;
    if (acc === '##') return 2;
    if (acc === 'bb') return -2;
    return 0;
  }

  function alterToAcc(alter) {
    if (alter === 1) return '#';
    if (alter === -1) return 'b';
    if (alter === 2) return '##';
    if (alter === -2) return 'bb';
    return '';
  }

  function accToSym(acc) {
    if (acc === '#') return '♯';
    if (acc === 'b') return '♭';
    if (acc === '##') return '𝄪';
    if (acc === 'bb') return '𝄫';
    return '';
  }

  function noteToMidi(n) {
    return (n.octave + 1) * 12 + BASE_SEMI[n.step] + (n.alter || 0);
  }

  function noteToPc(n) {
    return ((BASE_SEMI[n.step] + (n.alter || 0)) % 12 + 12) % 12;
  }

  function formatNote(n, withOct = true) {
    return `${n.step}${accToSym(alterToAcc(n.alter || 0))}${withOct ? n.octave : ''}`;
  }

  function spellFromRoot(rootStep, rootAlter, rootOct, intervals, letterOffsets) {
    const rootMidi = (rootOct + 1) * 12 + BASE_SEMI[rootStep] + rootAlter;
    const rootIdx = LETTERS.indexOf(rootStep);
    return intervals.map((iv, i) => {
      const lOff = letterOffsets[i];
      const step = LETTERS[(rootIdx + lOff) % 7];
      const targetMidi = rootMidi + iv;
      let bestOct = Math.floor(targetMidi / 12) - 1;
      let bestAlter = targetMidi - ((bestOct + 1) * 12 + BASE_SEMI[step]);
      if (bestAlter > 2) { bestOct += 1; bestAlter -= 12; }
      if (bestAlter < -2) { bestOct -= 1; bestAlter += 12; }
      return { step, alter: bestAlter, octave: bestOct };
    });
  }

  function buildMajorScale(keyInfo, startOct = 4) {
    return spellFromRoot(keyInfo.root, keyInfo.alter, startOct, [0,2,4,5,7,9,11], [0,1,2,3,4,5,6]);
  }

  function buildMinorScale(keyInfo, startOct = 4, harmonic = false) {
    const iv = harmonic ? [0,2,3,5,7,8,11] : [0,2,3,5,7,8,10];
    return spellFromRoot(keyInfo.root, keyInfo.alter, startOct, iv, [0,1,2,3,4,5,6]);
  }

  function placeNearMidi(pcNote, targetMidi) {
    let best = { step: pcNote.step, alter: pcNote.alter || 0, octave: 4 };
    let bestDist = 999;
    for (let oct = 1; oct <= 6; oct++) {
      const cand = { step: pcNote.step, alter: pcNote.alter || 0, octave: oct };
      const dist = Math.abs(noteToMidi(cand) - targetMidi);
      if (dist < bestDist) { bestDist = dist; best = cand; }
    }
    return best;
  }

  // สร้างคอร์ด SATB 4 แนวที่ถูกต้องตามระยะเสียงในคีย์ใดก็ได้ (12 คีย์)
  function buildSATBChord(scale, degIdx, opts = {}) {
    const inv = opts.inv || 0;
    const is7th = !!opts.is7th;
    const raiseThird = !!opts.raiseThird;
    const nRoot = scale[degIdx % 7];
    let n3rd = scale[(degIdx + 2) % 7];
    if (raiseThird) n3rd = { step: n3rd.step, alter: (n3rd.alter || 0) + 1, octave: n3rd.octave };
    const n5th = scale[(degIdx + 4) % 7];
    const n7th = scale[(degIdx + 6) % 7];

    const chordTones = is7th ? [nRoot, n3rd, n5th, n7th] : [nRoot, n3rd, n5th];
    const bassTone = chordTones[inv % chordTones.length];
    const bass = placeNearMidi(bassTone, opts.bassTarget || 45); // A2

    // เลือก 3 แนวบนให้เรียง T < A < S และ spacing ถูกต้อง
    const upperPool = is7th
      ? chordTones.filter((_, i) => i !== (inv % 4))
      : [nRoot, n3rd, n5th]; // ซ้ำ Root ใน triad

    // วางโน้ต 3 แนวบนใกล้เป้าหมาย T~57 (A3), A~64 (E4), S~69 (A4)
    const tenor = placeNearMidi(upperPool[0], opts.tenorTarget || 57);
    let alto = placeNearMidi(upperPool[1], opts.altoTarget || 63);
    if (noteToMidi(alto) < noteToMidi(tenor)) alto = { ...alto, octave: alto.octave + 1 };
    let soprano = placeNearMidi(upperPool[2], opts.sopranoTarget || 69);
    if (noteToMidi(soprano) < noteToMidi(alto)) soprano = { ...soprano, octave: soprano.octave + 1 };
    if (noteToMidi(soprano) - noteToMidi(alto) > 12) soprano = { ...soprano, octave: soprano.octave - 1 };

    return {
      roman: opts.roman || '',
      bass,
      tenor,
      alto,
      soprano
    };
  }

  function shiftNoteDiatonic(n, delta, minMidi = 40, maxMidi = 84) {
    const idx = LETTERS.indexOf(n.step);
    const total = n.octave * 7 + idx + delta;
    const newOct = Math.floor(total / 7);
    const newStep = LETTERS[((total % 7) + 7) % 7];
    const cand = { step: newStep, alter: n.alter || 0, octave: newOct };
    const m = noteToMidi(cand);
    if (m < minMidi || m > maxMidi) return n;
    return cand;
  }

  // ==================== WEB AUDIO ====================
  let localAudioCtx = null;
  function getCtx() {
    if (!localAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) localAudioCtx = new AC();
    }
    if (localAudioCtx && localAudioCtx.state === 'suspended') localAudioCtx.resume();
    return localAudioCtx;
  }

  function playNotesSimultaneous(notes, duration = 1.35, startDelay = 0) {
    const ctx = getCtx();
    if (!ctx || !notes || !notes.length) return;
    const now = ctx.currentTime + startDelay;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.exponentialRampToValueAtTime(0.24 / Math.sqrt(notes.length), now + 0.03);
    master.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    master.connect(ctx.destination);

    notes.forEach(n => {
      if (!n) return;
      const freq = 440 * Math.pow(2, (noteToMidi(n) - 69) / 12);
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc2.frequency.setValueAtTime(freq * 2, now);
      const g2 = ctx.createGain();
      g2.gain.value = 0.12;
      osc.connect(master);
      osc2.connect(g2);
      g2.connect(master);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    });
  }

  function playScaleSequence(notes) {
    if (!notes || !notes.length) return;
    notes.forEach((n, i) => playNotesSimultaneous([n], 0.42, i * 0.24));
  }

  function playChordProgression(chords) {
    if (!chords || !chords.length) return;
    chords.forEach((ch, i) => {
      const arr = [ch.bass, ch.tenor, ch.alto, ch.soprano].filter(Boolean);
      playNotesSimultaneous(arr, 1.0, i * 0.9);
    });
  }

  // ==================== 12-KEY PROCEDURAL GENERATORS (10 Qs EACH) ====================

  // 1. MAJOR MODES (12 คีย์, 10 ข้อ)
  function genModesQuiz(count) {
    const modeDefs = [
      { name: 'Ionian',     iv: [0,2,4,5,7,9,11,12], half: [2,6], desc: 'โครงสร้างเดียวกับ Major Scale (ครึ่งเสียง 3–4, 7–8)' },
      { name: 'Dorian',     iv: [0,2,3,5,7,9,10,12], half: [1,5], desc: 'Minor ที่มี ♮6 (ครึ่งเสียง 2–3, 6–7)' },
      { name: 'Phrygian',   iv: [0,1,3,5,7,8,10,12], half: [0,4], desc: 'Minor ที่มี ♭2 (ครึ่งเสียง 1–2, 5–6)' },
      { name: 'Lydian',     iv: [0,2,4,6,7,9,11,12], half: [3,6], desc: 'Major ที่มี ♯4 (ครึ่งเสียง 4–5, 7–8)' },
      { name: 'Mixolydian', iv: [0,2,4,5,7,9,10,12], half: [2,5], desc: 'Major ที่มี ♭7 (ครึ่งเสียง 3–4, 6–7)' },
      { name: 'Aeolian',    iv: [0,2,3,5,7,8,10,12], half: [1,4], desc: 'Natural Minor (ครึ่งเสียง 2–3, 5–6)' },
      { name: 'Locrian',    iv: [0,1,3,5,6,8,10,12], half: [0,3], desc: 'มี ♭2 และ ♭5 (ครึ่งเสียง 1–2, 4–5)' }
    ];
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const m = modeDefs[(i + Math.floor(Math.random() * modeDefs.length)) % modeDefs.length];
      const oct = (k.root === 'A' || k.root === 'B') ? 3 : 4;
      const notes = spellFromRoot(k.root, k.alter, oct, m.iv, [0,1,2,3,4,5,6,7]);
      const rName = formatNote({ step: k.root, alter: k.alter, octave: oct }, false);
      const distractors = shuffle(modeDefs.filter(x => x.name !== m.name)).slice(0, 3);
      out.push({
        kind: 'mcq',
        renderType: 'scale',
        keyLabel: `${rName} Mode`,
        badge: 'Major Mode (12 คีย์)',
        title: `ข้อที่ ${i + 1}: บันไดเสียงเริ่มต้นที่ ${rName} บนบรรทัดนี้คือ Mode ใด?`,
        subMobile: `ฟังและดูโครงสร้างสเกลเริ่มต้นที่ ${rName}`,
        desc: `สังเกตตำแหน่งครึ่งเสียงและโน้ตที่เปลี่ยนแปลงเทียบกับ Major/Minor Scale จากโน้ต ${rName}`,
        notes,
        halfSteps: m.half,
        answer: m.name,
        options: shuffle([m, ...distractors]).map(x => ({ key: x.name, label: `${x.name} Mode` })),
        explain: `คำตอบคือ ${rName} ${m.name} — ${m.desc}`
      });
    }
    return out;
  }

  // 2. CHORDTONE (12 คีย์, 10 ข้อ, โหมดเขียนโน้ต VexFlow)
  function genChordsQuiz(count) {
    const types = [
      { label: 'Major Triad',      iv: [0,4,7],    lo: [0,2,4], sym: '' },
      { label: 'Minor Triad',      iv: [0,3,7],    lo: [0,2,4], sym: 'm' },
      { label: 'Diminished Triad', iv: [0,3,6],    lo: [0,2,4], sym: '°' },
      { label: 'Augmented Triad',  iv: [0,4,8],    lo: [0,2,4], sym: '+' },
      { label: 'Major 7th',        iv: [0,4,7,11], lo: [0,2,4,6], sym: 'maj7' },
      { label: 'Dominant 7th',     iv: [0,4,7,10], lo: [0,2,4,6], sym: '7' },
      { label: 'Minor 7th',        iv: [0,3,7,10], lo: [0,2,4,6], sym: 'm7' },
      { label: 'Half-Dim 7th',     iv: [0,3,6,10], lo: [0,2,4,6], sym: 'ø7' }
    ];
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const t = types[i % types.length];
      const oct = (k.root === 'A' || k.root === 'B') ? 3 : 4;
      const solNotes = spellFromRoot(k.root, k.alter, oct, t.iv, t.lo);
      const rootName = formatNote(solNotes[0], false);
      const chordSym = `${rootName}${t.sym}`;
      const lockedNote = solNotes[0];
      const initialEditable = solNotes.slice(1).map((sn, idx) =>
        shiftNoteDiatonic({ step: sn.step, alter: 0, octave: sn.octave }, idx % 2 === 0 ? 1 : -1, 52, 84)
      );
      const voiceLabels = solNotes.length === 4 ? ['3rd', '5th', '7th'] : ['3rd', '5th'];
      out.push({
        kind: 'write',
        writeMode: 'single-staff',
        clef: 'treble',
        keyLabel: chordSym,
        badge: t.label,
        title: `ข้อที่ ${i + 1}: เขียนคอร์ด ${chordSym} (${t.label})`,
        subMobile: `Root ${formatNote(lockedNote)} ล็อกไว้ | ปรับโน้ตบน ${voiceLabels.join(', ')}`,
        desc: `โน้ตฐาน (Root) คือ ${formatNote(lockedNote)} ปรับโน้ตที่เหลือบนบรรทัด 5 เส้นให้ได้คอร์ด ${chordSym} (${t.label})`,
        lockedNote,
        solutionEditable: solNotes.slice(1),
        initialEditable,
        voiceLabels,
        solutionNames: solNotes.map(n => formatNote(n, false)).join(' – ')
      });
    }
    return shuffle(out).map((q, idx) => ({ ...q, title: q.title.replace(/^ข้อที่ \d+:/, `ข้อที่ ${idx + 1}:`) }));
  }

  // 3. INVERSIONS (12 คีย์, 10 ข้อ — โจทย์เป็นเลขโรมัน + เลขพลิกกลับใต้บรรทัด 5 เส้นแบบ Figured Bass!)
  function genInversionsQuiz(count) {
    const templates = [
      { deg: 0, is7th: false, inv: 1, romanBase: 'I',  figures: ['6'],      badge: 'Triad • 1st Inversion (6)' },
      { deg: 0, is7th: false, inv: 2, romanBase: 'I',  figures: ['6', '4'], badge: 'Triad • 2nd Inversion (6/4)' },
      { deg: 3, is7th: false, inv: 1, romanBase: 'IV', figures: ['6'],      badge: 'Subdominant • 1st Inv (6)' },
      { deg: 3, is7th: false, inv: 2, romanBase: 'IV', figures: ['6', '4'], badge: 'Subdominant • 2nd Inv (6/4)' },
      { deg: 4, is7th: false, inv: 1, romanBase: 'V',  figures: ['6'],      badge: 'Dominant • 1st Inv (6)' },
      { deg: 1, is7th: false, inv: 1, romanBase: 'ii', figures: ['6'],      badge: 'Supertonic • 1st Inv (6)' },
      { deg: 4, is7th: true,  inv: 1, romanBase: 'V',  figures: ['6', '5'], badge: 'Dominant 7th • 1st Inv (6/5)' },
      { deg: 4, is7th: true,  inv: 2, romanBase: 'V',  figures: ['4', '3'], badge: 'Dominant 7th • 2nd Inv (4/3)' },
      { deg: 4, is7th: true,  inv: 3, romanBase: 'V',  figures: ['4', '2'], badge: 'Dominant 7th • 3rd Inv (4/2)' },
      { deg: 1, is7th: true,  inv: 1, romanBase: 'ii', figures: ['6', '5'], badge: 'Supertonic 7th • 1st Inv (6/5)' }
    ];
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const tList = shuffle(templates);
    const out = [];

    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const t = tList[i % tList.length];
      const scale = buildMajorScale(k, 4);
      const nRoot = scale[t.deg % 7];
      const n3rd = scale[(t.deg + 2) % 7];
      const n5th = scale[(t.deg + 4) % 7];
      const n7th = scale[(t.deg + 6) % 7];
      const chordTones = t.is7th ? [nRoot, n3rd, n5th, n7th] : [nRoot, n3rd, n5th];
      const bassTone = chordTones[t.inv % chordTones.length];
      const bassNote = placeNearMidi(bassTone, 48); // ใกล้ C3

      // สร้างเฉลย 3 แนวบนใน Treble Staff (เรียงจากต่ำไปสูง)
      const upperTones = t.is7th
        ? chordTones.filter((_, idx) => idx !== (t.inv % 4))
        : [nRoot, n3rd, n5th];
      const solUpper = [];
      let prevMidi = 59; // เริ่มแถวๆ C4
      upperTones.forEach(ut => {
        let best = { step: ut.step, alter: ut.alter || 0, octave: 4 };
        for (let oct = 3; oct <= 6; oct++) {
          const cand = { step: ut.step, alter: ut.alter || 0, octave: oct };
          if (noteToMidi(cand) > prevMidi) { best = cand; break; }
        }
        prevMidi = noteToMidi(best);
        solUpper.push(best);
      });

      const initialUpper = [
        { step: 'C', alter: k.sig['C'] || 0, octave: 4 },
        { step: 'E', alter: k.sig['E'] || 0, octave: 4 },
        { step: 'G', alter: k.sig['G'] || 0, octave: 4 }
      ];
      // ตั้งค่าเริ่มต้นให้ไม่บังเอิญตรงกับเฉลย
      const solPcs = new Set([bassNote, ...solUpper].map(noteToPc));
      const requiredPcs = [...solPcs];

      out.push({
        kind: 'write',
        writeMode: 'inversion-grand',
        keyKey: k.keyKey,
        vexKey: k.vexKey,
        keySig: k.sig,
        keyLabel: k.label,
        badge: 'Inversion Analysis',
        title: `ข้อที่ ${i + 1}: วิเคราะห์สัญลักษณ์ใต้บรรทัด 5 เส้นในคีย์ ${k.label} แล้วเขียนโน้ต 3 แนวบน`,
        subMobile: `คีย์ ${k.label} | วิเคราะห์เลขโรมัน + เลขพลิกกลับใต้เบสเอง`,
        desc: `ดูคีย์ซิกเนเจอร์ โน้ตเบส และเลขโรมันพร้อมเลขพลิกกลับใต้บรรทัด 5 เส้น แล้วสร้างโน้ต 3 แนวบนให้ครบคอร์ด`,
        bassNote,
        romanBase: t.romanBase,
        figures: t.figures,
        solutionUpper: solUpper,
        initialEditable: initialUpper,
        requiredPcs,
        voiceLabels: ['แนวล่าง (3)', 'แนวกลาง (2)', 'แนวบน (1)'],
        solutionNames: `${t.romanBase} (${t.figures.join('/')}) ในคีย์ ${k.label}: เบส ${formatNote(bassNote, false)} + บน ${solUpper.map(n => formatNote(n, false)).join(' – ')}`
      });
    }
    return out;
  }

  // 4. DIATONIC SUBSTITUTION (12 คีย์, 10 ข้อ — ตัวเลือก 4 ข้อแสดงชื่อคอร์ด + โน้ตในบรรทัด 5 เส้น VexFlow!)
  function genDiatonicSubQuiz(count) {
    const qualities = ['', 'm', 'm', '', '', 'm', '°'];
    const subPairs = [
      { origDeg: 0, subDeg: 5, group: 'Tonic (T)',        origRoman: 'I',  subRoman: 'vi',   wrongDegs: [3, 4, 1] },
      { origDeg: 0, subDeg: 2, group: 'Tonic (T)',        origRoman: 'I',  subRoman: 'iii',  wrongDegs: [3, 4, 1] },
      { origDeg: 3, subDeg: 1, group: 'Subdominant (SD)', origRoman: 'IV', subRoman: 'ii',   wrongDegs: [0, 4, 2] },
      { origDeg: 4, subDeg: 6, group: 'Dominant (D)',     origRoman: 'V',  subRoman: 'vii°', wrongDegs: [0, 3, 1] }
    ];

    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];

    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const sp = subPairs[i % subPairs.length];
      const scale = buildMajorScale(k, 4);

      const buildTriadInTreble = (deg) => {
        const r = scale[deg % 7];
        const t3 = scale[(deg + 2) % 7];
        const t5 = scale[(deg + 4) % 7];
        const n1 = placeNearMidi(r, 64); // ใกล้ E4
        let n2 = placeNearMidi(t3, noteToMidi(n1) + 4);
        if (noteToMidi(n2) <= noteToMidi(n1)) n2 = { ...n2, octave: n2.octave + 1 };
        let n3 = placeNearMidi(t5, noteToMidi(n2) + 4);
        if (noteToMidi(n3) <= noteToMidi(n2)) n3 = { ...n3, octave: n3.octave + 1 };
        if (noteToMidi(n3) > 81) { n1.octave--; n2.octave--; n3.octave--; }
        const name = `${formatNote(r, false)}${qualities[deg % 7]}`;
        return { name, notes: [n1, n2, n3] };
      };

      const origChord = buildTriadInTreble(sp.origDeg);
      const ansChord = buildTriadInTreble(sp.subDeg);
      const wrongChords = sp.wrongDegs.map(d => buildTriadInTreble(d));

      const opts = shuffle([ansChord, ...wrongChords]).map(c => ({
        key: c.name,
        label: c.name,
        notes: c.notes
      }));

      out.push({
        kind: 'mcq',
        renderType: 'chord',
        mcqStyle: 'vex-chord-cards',
        keyLabel: k.label,
        badge: `Diatonic Sub • ${sp.group}`,
        title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} คอร์ดใดสามารถแทนคอร์ด ${sp.origRoman} (${origChord.name}) ในกลุ่ม ${sp.group} ได้?`,
        subMobile: `คีย์ ${k.label} | เลือกคอร์ดแทน ${sp.origRoman} (${origChord.name})`,
        desc: `เปรียบเทียบโน้ตบนบรรทัด 5 เส้น แล้วเลือกคอร์ดที่อยู่ในกลุ่มหน้าที่ ${sp.group} เดียวกับ ${origChord.name}`,
        notes: origChord.notes,
        answer: ansChord.name,
        options: opts,
        explain: `ในคีย์ ${k.label} คอร์ด ${sp.subRoman} (${ansChord.name}) อยู่ในกลุ่ม ${sp.group} และมีโน้ตร่วมกับคอร์ด ${sp.origRoman} (${origChord.name}) ถึง 2 ตัว จึงแทนกันได้ดี`
      });
    }
    return out;
  }

  // 5. CADENCE (12 คีย์, 10 ข้อ)
  function genCadenceQuiz(count) {
    const cadTypes = [
      {
        key: 'PAC', label: 'PAC (Perfect Authentic)',
        build: (scale) => [
          buildSATBChord(scale, 4, { roman: 'V', bassTarget: 43, sopranoTarget: 71 }),
          buildSATBChord(scale, 0, { roman: 'I', bassTarget: 48, sopranoTarget: 72 })
        ],
        explain: (k) => `Perfect Authentic Cadence (PAC) ในคีย์ ${k.label}: V → I ทั้งคู่เป็น Root Position และ Soprano จบที่ Tonic`
      },
      {
        key: 'IAC', label: 'IAC (Imperfect Authentic)',
        build: (scale) => [
          buildSATBChord(scale, 4, { inv: 1, roman: 'V⁶', bassTarget: 46, sopranoTarget: 74 }),
          buildSATBChord(scale, 0, { inv: 0, roman: 'I',  bassTarget: 48, sopranoTarget: 64 })
        ],
        explain: (k) => `Imperfect Authentic Cadence (IAC) ในคีย์ ${k.label}: คอร์ด V พลิกกลับเป็น V⁶ หรือ Soprano ไม่ได้จบที่ Tonic`
      },
      {
        key: 'Plagal', label: 'Plagal Cadence (IV–I)',
        build: (scale) => [
          buildSATBChord(scale, 3, { roman: 'IV', bassTarget: 45 }),
          buildSATBChord(scale, 0, { roman: 'I',  bassTarget: 48 })
        ],
        explain: (k) => `Plagal Cadence (Amen Cadence) ในคีย์ ${k.label}: การเคลื่อนจาก IV → I`
      },
      {
        key: 'Half', label: 'Half Cadence (I–V)',
        build: (scale) => [
          buildSATBChord(scale, 0, { roman: 'I', bassTarget: 48 }),
          buildSATBChord(scale, 4, { roman: 'V', bassTarget: 43 })
        ],
        explain: (k) => `Half Cadence (HC) ในคีย์ ${k.label}: หยุดพักชั่วคราวที่คอร์ด V`
      },
      {
        key: 'Deceptive', label: 'Deceptive Cadence (V–vi)',
        build: (scale) => [
          buildSATBChord(scale, 4, { roman: 'V',  bassTarget: 43 }),
          buildSATBChord(scale, 5, { roman: 'vi', bassTarget: 45 })
        ],
        explain: (k) => `Deceptive Cadence (DC) ในคีย์ ${k.label}: คอร์ด V หักมุมไปจบที่ vi แทนที่จะเป็น I`
      }
    ];

    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const ct = cadTypes[i % cadTypes.length];
      const scale = buildMajorScale(k, 4);
      const chords = ct.build(scale);
      const distractors = shuffle(cadTypes.filter(x => x.key !== ct.key)).slice(0, 3);
      out.push({
        kind: 'mcq',
        renderType: 'grand',
        keyKey: k.keyKey,
        keyLabel: k.label,
        badge: 'Cadence (12 คีย์)',
        title: `ข้อที่ ${i + 1}: คู่คอร์ดในคีย์ ${k.label} บน Grand Staff นี้คือ Cadence ชนิดใด?`,
        subMobile: `คีย์ ${k.label} | วิเคราะห์คู่คอร์ด SATB`,
        desc: `ฟังเสียงและวิเคราะห์คู่คอร์ดในคีย์ ${k.label} บนบรรทัด 5 เส้นคู่ แล้วเลือกชนิดของ Cadence`,
        chords,
        answer: ct.key,
        options: shuffle([ct, ...distractors]).map(x => ({ key: x.key, label: x.label })),
        explain: ct.explain(k)
      });
    }
    return shuffle(out).map((q, idx) => ({ ...q, title: q.title.replace(/^ข้อที่ \d+:/, `ข้อที่ ${idx + 1}:`) }));
  }

  // 6. DOMINANT 7TH (V7) & vii° (12 คีย์, 10 ข้อ)
  function genDom7Quiz(count) {
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const scale = buildMajorScale(k, 4);
      const domName = `${formatNote(scale[4], false)}7`;
      const tonicName = formatNote(scale[0], false);
      const n4Name = formatNote(scale[3], false);
      const n3Name = formatNote(scale[2], false);
      const n7Name = formatNote(scale[6], false);
      const modeIdx = i % 4;

      if (modeIdx === 0) {
        const chords = [
          buildSATBChord(scale, 4, { is7th: true, inv: 0, roman: 'V⁷' }),
          buildSATBChord(scale, 0, { is7th: false, inv: 0, roman: 'I' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'V⁷ Resolution (12 คีย์)',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} โน้ตที่ 7 ของคอร์ด ${domName} (${n4Name}) ต้องคลี่คลายไปโน้ตใดในคอร์ด ${tonicName}?`,
          subMobile: `คีย์ ${k.label} | ${domName} → ${tonicName}`,
          desc: `วิเคราะห์การคลี่คลาย Chordal 7th ของ ${domName} ในคีย์ ${k.label}`,
          chords,
          answer: `ลงไป ${n3Name} (3rd ของ I)`,
          options: shuffle([
            { key: `ลงไป ${n3Name} (3rd ของ I)`, label: `ลงไป ${n3Name} (3rd ของ I)` },
            { key: `ขึ้นไป ${formatNote(scale[4], false)} (5th ของ I)`, label: `ขึ้นไป ${formatNote(scale[4], false)} (5th ของ I)` },
            { key: `ค้างไว้ที่ ${n4Name}`, label: `ค้างไว้ที่ ${n4Name}` },
            { key: `กระโดดลงไป ${tonicName}`, label: `กระโดดลงไป ${tonicName}` }
          ]),
          explain: `Chordal 7th (${n4Name}) เป็น Tendency Tone ขั้นที่ 4 ต้องคลี่คลายลงครึ่งเสียงไปหาขั้นที่ 3 (${n3Name})`
        });
      } else if (modeIdx === 1) {
        const chords = [
          buildSATBChord(scale, 4, { is7th: true, inv: 1, roman: 'V⁶₅' }),
          buildSATBChord(scale, 0, { is7th: false, inv: 0, roman: 'I' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'V⁶₅ Inversion (12 คีย์)',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} คอร์ด ${domName} ที่มีโน้ต ${n7Name} อยู่เบสคือสัญลักษณ์ใด และคลี่คลายไปคอร์ดใด?`,
          subMobile: `คีย์ ${k.label} | เบส ${n7Name} (Leading Tone)`,
          desc: `สังเกตโน้ตเบส (${n7Name}) ของคอร์ด ${domName} บน Grand Staff`,
          chords,
          answer: 'V⁶₅ → I (เบสขึ้นครึ่งเสียง)',
          options: shuffle([
            { key: 'V⁶₅ → I (เบสขึ้นครึ่งเสียง)', label: 'V⁶₅ → I (เบสขึ้นครึ่งเสียง)' },
            { key: 'V⁴₂ → I⁶ (เบสลง)', label: 'V⁴₂ → I⁶ (เบสลง)' },
            { key: 'V⁴₃ → IV', label: 'V⁴₃ → IV' },
            { key: 'V⁷ → vi', label: 'V⁷ → vi' }
          ]),
          explain: `V⁶₅ มี Leading Tone (${n7Name}) อยู่เบส จึงคลี่คลายเบสขึ้นครึ่งเสียงไปที่ Root ของ I (${tonicName})`
        });
      } else if (modeIdx === 2) {
        const chords = [
          buildSATBChord(scale, 4, { is7th: true, inv: 3, roman: 'V⁴₂' }),
          buildSATBChord(scale, 0, { is7th: false, inv: 1, roman: 'I⁶' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'V⁴₂ Resolution (12 คีย์)',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} คอร์ด ${domName} ที่มีโน้ตที่ 7 (${n4Name}) อยู่เบส (V⁴₂) จะคลี่คลายไปคอร์ดใด?`,
          subMobile: `คีย์ ${k.label} | เบส ${n4Name} (7th)`,
          desc: `โน้ตที่ 7 (${n4Name}) อยู่เบสในตำแหน่ง V⁴₂ ต้องคลี่คลายลงเสมอ`,
          chords,
          answer: `I⁶ (เบสลงไป ${n3Name})`,
          options: shuffle([
            { key: `I⁶ (เบสลงไป ${n3Name})`, label: `I⁶ (เบสลงไป ${n3Name})` },
            { key: `I Root Position (เบสไป ${tonicName})`, label: `I Root Position (เบสไป ${tonicName})` },
            { key: 'IV (เบสค้าง)', label: 'IV (เบสค้าง)' },
            { key: 'vi (เบสขึ้น)', label: 'vi (เบสขึ้น)' }
          ]),
          explain: `V⁴₂ มีตัวที่ 7 (${n4Name}) อยู่เบส จึงคลี่คลายเบสลงไป ${n3Name} ส่งเข้าคอร์ด I⁶ เสมอ`
        });
      } else {
        const chords = [
          buildSATBChord(scale, 6, { is7th: false, inv: 1, roman: 'vii°⁶' }),
          buildSATBChord(scale, 0, { is7th: false, inv: 1, roman: 'I⁶' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'vii° Dominant Family',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} คอร์ด vii° (${n7Name}°) นิยมพลิกกลับแบบใด และควรซ้ำเสียงใด?`,
          subMobile: `คีย์ ${k.label} | คอร์ด ${n7Name}°`,
          desc: `วิเคราะห์การใช้คอร์ด Diminished Triad ทำหน้าที่ Dominant ในคีย์ ${k.label}`,
          chords,
          answer: 'vii°⁶ และซ้ำโน้ตเบส (3rd)',
          options: shuffle([
            { key: 'vii°⁶ และซ้ำโน้ตเบส (3rd)', label: 'vii°⁶ และซ้ำโน้ตเบส (3rd)' },
            { key: 'vii° Root และซ้ำ Leading Tone', label: 'vii° Root และซ้ำ Leading Tone' },
            { key: 'vii°⁶₄ และซ้ำ 5th', label: 'vii°⁶₄ และซ้ำ 5th' },
            { key: 'vii° Root และตัด 3rd ออก', label: 'vii° Root และตัด 3rd ออก' }
          ]),
          explain: `คอร์ด vii° นิยมใช้ในตำแหน่ง vii°⁶ เพื่อหลีกเลี่ยง Tritone กับเบส และซ้ำตัวที่ 3 (ห้ามซ้ำ Leading Tone ${n7Name})`
        });
      }
    }
    return out;
  }

  // 7. BASIC FOUR-PART WRITING (12 คีย์, 10 ข้อ)
  function genBasic4PartQuiz(count) {
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const scale = buildMajorScale(k, 4);
      const qType = i % 5;

      if (qType === 0) {
        // Spacing error S-A > 8ve
        const ch = buildSATBChord(scale, 0, { roman: 'I (✗)', tenorTarget: 55, altoTarget: 60, sopranoTarget: 76 });
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'Spacing Rule (12 คีย์)',
          title: `ข้อที่ ${i + 1}: คอร์ด I ในคีย์ ${k.label} นี้มีข้อผิดพลาดเรื่อง Spacing ระหว่างแนวใด?`,
          subMobile: `คีย์ ${k.label} | ตรวจระยะห่าง S–A, A–T`,
          desc: 'ตรวจระยะห่างระหว่าง Soprano–Alto และ Alto–Tenor บน Grand Staff',
          chords: [ch],
          answer: 'S–A ห่างเกิน 1 คู่แปด',
          options: shuffle([
            { key: 'S–A ห่างเกิน 1 คู่แปด', label: 'S–A ห่างเกิน 1 คู่แปด' },
            { key: 'A–T ห่างเกิน 1 คู่แปด', label: 'A–T ห่างเกิน 1 คู่แปด' },
            { key: 'T–B ห่างเกิน 1 คู่แปด (ผิดกฎ)', label: 'T–B ห่างเกิน 1 คู่แปด (ผิดกฎ)' },
            { key: 'ถูกต้องไม่มีข้อผิดพลาด', label: 'ถูกต้องไม่มีข้อผิดพลาด' }
          ]),
          explain: 'ระยะห่างระหว่าง Soprano และ Alto เกิน 1 Octave (ผิดกฎ Spacing) ส่วน T–B สามารถห่างเกิน 1 คู่แปดได้'
        });
      } else if (qType === 1) {
        // Close Voicing
        const ch = buildSATBChord(scale, 0, { roman: 'I', tenorTarget: 62, altoTarget: 66, sopranoTarget: 70 });
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'Open vs Close Voicing',
          title: `ข้อที่ ${i + 1}: การวางโน้ต 3 แนวบน (S–A–T) ในคีย์ ${k.label} นี้เป็น Voicing แบบใด?`,
          subMobile: `คีย์ ${k.label} | ดูระยะห่าง S–T`,
          desc: 'สังเกตระยะห่างระหว่าง Soprano และ Tenor ว่าไม่เกิน 1 คู่แปดหรือไม่',
          chords: [ch],
          answer: 'Close Voicing (S–T ≤ คู่ 8)',
          options: shuffle([
            { key: 'Close Voicing (S–T ≤ คู่ 8)', label: 'Close Voicing (S–T ≤ คู่ 8)' },
            { key: 'Open Voicing (S–T > คู่ 8)', label: 'Open Voicing (S–T > คู่ 8)' },
            { key: 'Voice Crossing', label: 'Voice Crossing' },
            { key: 'Voice Overlap', label: 'Voice Overlap' }
          ]),
          explain: 'Soprano และ Tenor ห่างกันไม่เกิน 1 คู่แปด จึงเป็นการวางเสียงแบบ Close Voicing'
        });
      } else if (qType === 2) {
        // Contrary motion
        const c1 = buildSATBChord(scale, 0, { roman: 'I',  bassTarget: 45, sopranoTarget: 72 });
        const c2 = buildSATBChord(scale, 3, { roman: 'IV', bassTarget: 50, sopranoTarget: 67 });
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'Voice Motion',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} แนว Bass เคลื่อนขึ้นขณะที่ Soprano เคลื่อนลง เรียกว่า Motion ใด?`,
          subMobile: `คีย์ ${k.label} | ทิศทางสวนทางกัน`,
          desc: 'วิเคราะห์ทิศทางการเคลื่อนที่ของแนว Soprano เทียบกับแนว Bass',
          chords: [c1, c2],
          answer: 'Contrary motion',
          options: shuffle([
            { key: 'Contrary motion', label: 'Contrary motion' },
            { key: 'Parallel motion', label: 'Parallel motion' },
            { key: 'Oblique motion', label: 'Oblique motion' },
            { key: 'Static motion', label: 'Static motion' }
          ]),
          explain: 'แนวหนึ่งเคลื่อนขึ้นและอีกแนวเคลื่อนลงสวนทางกัน เรียกว่า Contrary motion'
        });
      } else if (qType === 3) {
        // Doubling
        const ch = buildSATBChord(scale, 0, { roman: 'I' });
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'Doubling Rule',
          title: `ข้อที่ ${i + 1}: ในคอร์ด Root Position Triad คีย์ ${k.label} ควรซ้ำเสียงโน้ตตัวใดเป็นอันดับแรก?`,
          subMobile: `คีย์ ${k.label} | หลักการ Doubling`,
          desc: 'เลือกโน้ตที่เหมาะสมที่สุดในการซ้ำเสียงสำหรับคอร์ด Root Position Triad',
          chords: [ch],
          answer: 'ซ้ำตัว Root (เบส)',
          options: shuffle([
            { key: 'ซ้ำตัว Root (เบส)', label: 'ซ้ำตัว Root (เบส)' },
            { key: 'ซ้ำ Leading Tone', label: 'ซ้ำ Leading Tone' },
            { key: 'ซ้ำโน้ตที่ 7', label: 'ซ้ำโน้ตที่ 7' },
            { key: 'ห้ามซ้ำโน้ตใดเลย', label: 'ห้ามซ้ำโน้ตใดเลย' }
          ]),
          explain: 'Root Position Triad นิยมซ้ำ Root (เบส) เพื่อความมั่นคงของเสียง และห้ามซ้ำ Leading Tone เด็ดขาด'
        });
      } else {
        // Tendency Tone
        const ch = buildSATBChord(scale, 4, { roman: 'V' });
        const n7 = formatNote(scale[6], false);
        const n1 = formatNote(scale[0], false);
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'Tendency Tone',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} โน้ต Leading Tone (${n7}) มีแนวโน้มคลี่คลายไปที่โน้ตใด?`,
          subMobile: `คีย์ ${k.label} | ขั้นที่ 7 → 1`,
          desc: 'หลักการเขียนทำนองและ Tendency Tone สำหรับขั้นที่ 7 ของสเกล',
          chords: [ch, buildSATBChord(scale, 0, { roman: 'I' })],
          answer: `ขึ้นครึ่งเสียงไป ${n1} (ขั้นที่ 1)`,
          options: shuffle([
            { key: `ขึ้นครึ่งเสียงไป ${n1} (ขั้นที่ 1)`, label: `ขึ้นครึ่งเสียงไป ${n1} (ขั้นที่ 1)` },
            { key: `ลงไป ${formatNote(scale[5], false)} (ขั้นที่ 6)`, label: `ลงไป ${formatNote(scale[5], false)} (ขั้นที่ 6)` },
            { key: `กระโดดไป ${formatNote(scale[3], false)} (ขั้นที่ 4)`, label: `กระโดดไป ${formatNote(scale[3], false)} (ขั้นที่ 4)` },
            { key: 'ค้างไว้ไม่เปลี่ยนเสียง', label: 'ค้างไว้ไม่เปลี่ยนเสียง' }
          ]),
          explain: `Leading Tone (${n7}) มีแรงดึงดูดสูงให้คลี่คลายขึ้นครึ่งเสียงเข้าหา Tonic (${n1})`
        });
      }
    }
    return out;
  }

  // 8. ROOT POSITION PART WRITING (12 คีย์, 10 ข้อ, โหมดเขียน 4 แนวบน VexFlow Grand Staff)
  function genPartWritingQuiz(count) {
    const progs = [
      { pwCase: 'repeat', d1: 0, r1: 'I',  d2: 0, r2: 'I',  badge: '1. Repeated Root (Triad)', hint: 'ซ้ำคอร์ดเดิม: ปรับเสียงบนเป็น Double Root หรือ (สำหรับคอร์ด I) 3rd + Triple Root (no 5)' },
      { pwCase: '4th5th', d1: 0, r1: 'I',  d2: 3, r2: 'IV', badge: '2. Bass 4th/5th Apart (3 วิธี)', hint: 'ทำได้ 3 แบบ: ① Common Tone+Stepwise ② Similar Motion ≤3rd ③ Tertian Leap+Common+Step' },
      { pwCase: '4th5th', d1: 0, r1: 'I',  d2: 4, r2: 'V',  badge: '2. Bass 4th/5th Apart (3 วิธี)', hint: 'ทำได้ 3 แบบ: ① Common Tone+Stepwise ② Similar Motion ≤3rd ③ Tertian Leap+Common+Step' },
      { pwCase: '4th5th', d1: 4, r1: 'V',  d2: 0, r2: 'I',  badge: '2. Bass 4th/5th Apart (3 วิธี)', hint: 'ทำได้ 3 แบบ: ① Common Tone+Stepwise ② Similar Motion ≤3rd ③ Tertian Leap+Common+Step' },
      { pwCase: '4th5th', d1: 1, r1: 'ii', d2: 4, r2: 'V',  badge: '2. Bass 4th/5th Apart (3 วิธี)', hint: 'ทำได้ 3 แบบ: ① Common Tone+Stepwise ② Similar Motion ≤3rd ③ Tertian Leap+Common+Step' },
      { pwCase: '3rd6th', d1: 0, r1: 'I',  d2: 5, r2: 'vi', badge: '3. Bass 3rd/6th Apart (2 Common)', hint: 'เก็บ Common Tones ทั้ง 2 ตัวไว้แนวเดิม แนวที่เหลือเดิน Stepwise (ขั้นคู่ 2)' },
      { pwCase: '3rd6th', d1: 0, r1: 'I',  d2: 2, r2: 'iii',badge: '3. Bass 3rd/6th Apart (2 Common)', hint: 'เก็บ Common Tones ทั้ง 2 ตัวไว้แนวเดิม แนวที่เหลือเดิน Stepwise (ขั้นคู่ 2)' },
      { pwCase: '2nd7th', d1: 3, r1: 'IV', d2: 4, r2: 'V',  badge: '4. Bass 2nd/7th Apart (Contrary)', hint: 'เบสขึ้น → ทั้ง 3 แนวบนเคลื่อนลงสวนทางเบสสู่ Chord Tone ที่ใกล้ที่สุด' },
      { pwCase: '2nd7th', d1: 5, r1: 'vi', d2: 4, r2: 'V',  badge: '4. Bass 2nd/7th Apart (Contrary)', hint: 'เบสลง → ทั้ง 3 แนวบนเคลื่อนขึ้นสวนทางเบสสู่ Chord Tone ที่ใกล้ที่สุด' }
    ];
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const p = progs[i % progs.length];
      const scale = buildMajorScale(k, 4);
      const c1 = buildSATBChord(scale, p.d1, { roman: p.r1, bassTarget: 46 });

      let c2Sol;
      if (p.pwCase === 'repeat') {
        // ตัวอย่างเฉลยแบบ Re-voicing / Double Root
        c2Sol = buildSATBChord(scale, p.d2, {
          roman: p.r2,
          bassTarget: noteToMidi(c1.bass),
          tenorTarget: noteToMidi(c1.tenor) + 2,
          altoTarget: noteToMidi(c1.alto) + 3,
          sopranoTarget: noteToMidi(c1.soprano) + 4
        });
      } else {
        c2Sol = buildSATBChord(scale, p.d2, {
          roman: p.r2,
          bassTarget: p.pwCase === '2nd7th'
            ? (p.d2 > p.d1 ? noteToMidi(c1.bass) + 2 : noteToMidi(c1.bass) - 2)
            : 45,
          tenorTarget: noteToMidi(c1.tenor),
          altoTarget: noteToMidi(c1.alto),
          sopranoTarget: noteToMidi(c1.soprano)
        });
      }

      const c2Init = {
        roman: p.r2,
        bass: { ...c2Sol.bass },
        soprano: shiftNoteDiatonic(c2Sol.soprano, 1, 60, 81),
        alto: shiftNoteDiatonic(c2Sol.alto, -1, 55, 74),
        tenor: shiftNoteDiatonic(c2Sol.tenor, 1, 48, 67)
      };
      out.push({
        kind: 'write',
        writeMode: 'partwriting',
        pwCase: p.pwCase,
        keyKey: k.keyKey,
        keyLabel: k.label,
        badge: p.badge,
        title: `ข้อที่ ${i + 1}: เชื่อมคอร์ด ${p.r1} → ${p.r2} ในคีย์ ${k.label}`,
        subMobile: `คีย์ ${k.label} | ปรับ S, A, T ในคอร์ด ${p.r2}`,
        desc: `${p.hint} (Triad ล้วน • คีย์ ${k.label})`,
        c1,
        c2Sol,
        c2Init,
        voiceLabels: ['Soprano', 'Alto', 'Tenor']
      });
    }
    return out;
  }

  // 9. MINOR SCALE AND CHORD (3 แบบ x 10 ข้อ = 30 ข้อ, สุ่ม 12 คีย์ Minor)
  function buildMinorChord7th(keyInfo, scaleType, degIdx) {
    const ivMap = {
      natural:  [0, 2, 3, 5, 7, 8, 10],
      harmonic: [0, 2, 3, 5, 7, 8, 11],
      melodic:  [0, 2, 3, 5, 7, 9, 11]
    };
    const scale = spellFromRoot(keyInfo.root, keyInfo.alter, 4, ivMap[scaleType], [0,1,2,3,4,5,6]);
    const n0 = scale[degIdx % 7];
    const n2 = scale[(degIdx + 2) % 7];
    const n4 = scale[(degIdx + 4) % 7];
    const n6 = scale[(degIdx + 6) % 7];
    const notes = [0, 2, 4, 6].map((offset, idx) => {
      const base = scale[(degIdx + offset) % 7];
      const oct = (idx > 0 && noteToMidi({ ...base, octave: 4 }) <= noteToMidi({ ...n0, octave: 4 })) ? 5 : 4;
      return { step: base.step, alter: base.alter || 0, octave: oct };
    });
    // Ensure strictly ascending order on staff
    for (let j = 1; j < notes.length; j++) {
      while (noteToMidi(notes[j]) <= noteToMidi(notes[j - 1])) {
        notes[j] = { ...notes[j], octave: notes[j].octave + 1 };
      }
    }
    const rName = formatNote(n0, false);
    const i3 = (noteToMidi(notes[1]) - noteToMidi(notes[0]) + 12) % 12;
    const i5 = (noteToMidi(notes[2]) - noteToMidi(notes[0]) + 12) % 12;
    const i7 = (noteToMidi(notes[3]) - noteToMidi(notes[0]) + 12) % 12;
    let suffix = '7';
    let shortSuffix = '7';
    if (i3 === 3 && i5 === 6 && i7 === 9) { suffix = 'dim7 (full dim)'; shortSuffix = 'dim7'; }
    else if (i3 === 3 && i5 === 6 && i7 === 10) { suffix = 'm7♭5 (half-dim)'; shortSuffix = 'm7♭5'; }
    else if (i3 === 3 && i5 === 7 && i7 === 10) { suffix = 'm7'; shortSuffix = 'm7'; }
    else if (i3 === 3 && i5 === 7 && i7 === 11) { suffix = 'm(maj7)'; shortSuffix = 'm(maj7)'; }
    else if (i3 === 4 && i5 === 7 && i7 === 11) { suffix = 'maj7'; shortSuffix = 'maj7'; }
    else if (i3 === 4 && i5 === 8 && i7 === 11) { suffix = 'maj7♯5'; shortSuffix = 'maj7♯5'; }
    else if (i3 === 4 && i5 === 7 && i7 === 10) { suffix = '7'; shortSuffix = '7'; }
    return { notes, symbol: `${rName}${suffix}`, shortSymbol: `${rName}${shortSuffix}`, rootName: rName };
  }

  function genMinorScaleQuiz(count) {
    const types = [
      { id: 'Natural Minor',  iv: [0,2,3,5,7,8,10,12], half: [1,4], desc: 'ตรงตาม Key Signature ไม่มีโน้ตยกเสียง (ครึ่งเสียง 2–3, 5–6)' },
      { id: 'Harmonic Minor', iv: [0,2,3,5,7,8,11,12], half: [1,4,6], desc: 'ยกขั้นที่ 7 ขึ้นครึ่งเสียงเพื่อสร้าง Leading Tone (มีคู่ 2nd Augmented 6–7)' },
      { id: 'Melodic Minor',  iv: [0,2,3,5,7,9,11,12], half: [1,6], desc: 'ขาขึ้นยกทั้งขั้นที่ 6 และ 7 ขึ้นครึ่งเสียงเพื่อให้ทำนองลื่นไหล' }
    ];

    // แบบที่ 1 (10 ข้อ): แยกชนิด Minor Scale
    const keys1 = shuffle(ALL_12_MINOR_KEYS);
    const stage1 = [];
    for (let i = 0; i < 10; i++) {
      const k = keys1[i % keys1.length];
      const t = types[i % types.length];
      const oct = (k.root === 'A' || k.root === 'B') ? 3 : 4;
      const notes = spellFromRoot(k.root, k.alter, oct, t.iv, [0,1,2,3,4,5,6,7]);
      const rName = formatNote({ step: k.root, alter: k.alter, octave: oct }, false);
      stage1.push({
        stage: 1, stageIndex: i + 1, stageTotal: 10,
        kind: 'mcq', renderType: 'scale',
        keyLabel: k.label,
        badge: 'แบบที่ 1/3 • Minor Scale (12 คีย์)',
        title: `ข้อที่ ${i + 1}: บันไดเสียง ${rName} บนบรรทัดนี้คือ Minor ชนิดใด?`,
        subMobile: `แบบที่ 1 • สังเกตขั้นที่ 6 และ 7 (${rName})`,
        desc: `ตรวจสอบโน้ตขั้นที่ 6 และ 7 ของบันไดเสียงเริ่มต้นที่ ${rName} บนบรรทัด 5 เส้น`,
        notes,
        halfSteps: t.half,
        answer: t.id,
        options: shuffle([
          { key: 'Natural Minor', label: 'Natural Minor' },
          { key: 'Harmonic Minor', label: 'Harmonic Minor' },
          { key: 'Melodic Minor', label: 'Melodic Minor (ขาขึ้น)' },
          { key: 'Major Scale', label: 'Major Scale' }
        ]),
        explain: `คำตอบคือ ${rName} ${t.id} — ${t.desc}`
      });
    }

    // แบบที่ 2 (10 ข้อ): คอร์ดเดี่ยว + ระบุลำดับขั้น (เช่น B half-dim เป็นคอร์ดที่ 2 ของสเกลใด)
    const stage2Defs = [
      { scale: 'natural',  deg: 1, ans: 'Natural & Harmonic Minor', note: 'ขั้นที่ 2 ของ Natural และ Harmonic Minor เป็น Half-Diminished (m7♭5) เหมือนกัน' },
      { scale: 'natural',  deg: 0, ans: 'Natural Minor',            note: 'i7 (m7) เกิดเฉพาะใน Natural Minor (Harmonic/Melodic เป็น m(maj7))' },
      { scale: 'natural',  deg: 2, ans: 'Natural Minor',            note: 'III7 (maj7) เกิดเฉพาะใน Natural Minor (Harmonic/Melodic เป็น maj7♯5)' },
      { scale: 'natural',  deg: 4, ans: 'Natural Minor',            note: 'v7 (m7) เกิดเฉพาะใน Natural Minor (Harmonic/Melodic เป็น Dominant 7)' },
      { scale: 'natural',  deg: 6, ans: 'Natural Minor',            note: 'VII7 (Dominant 7) เกิดเฉพาะใน Natural Minor' },
      { scale: 'harmonic', deg: 6, ans: 'Harmonic Minor',           note: 'vii°7 (Full Diminished 7th) เกิดเฉพาะใน Harmonic Minor เท่านั้น' },
      { scale: 'melodic',  deg: 1, ans: 'Melodic Minor',            note: 'ii7 (Minor 7th) เกิดเฉพาะใน Melodic Minor (Natural/Harmonic เป็น half-dim)' },
      { scale: 'melodic',  deg: 3, ans: 'Melodic Minor',            note: 'IV7 (Dominant 7th บนขั้นที่ 4) เกิดเฉพาะใน Melodic Minor' },
      { scale: 'melodic',  deg: 5, ans: 'Melodic Minor',            note: '♯viø7 (Half-Diminished บนขั้นที่ 6 ยก) เกิดเฉพาะใน Melodic Minor' },
      { scale: 'melodic',  deg: 6, ans: 'Melodic Minor',            note: 'viiø7 (Half-Diminished บนขั้นที่ 7 ยก) เกิดเฉพาะใน Melodic Minor' }
    ];
    const keys2 = shuffle(ALL_12_MINOR_KEYS);
    const defs2 = shuffle(stage2Defs);
    const stage2 = [];
    const allChordSuffixes = ['m7', 'm7♭5', 'maj7', 'dim7', 'm(maj7)', 'maj7♯5', '7'];
    for (let i = 0; i < 10; i++) {
      const k = keys2[i % keys2.length];
      const d = defs2[i % defs2.length];
      const ch = buildMinorChord7th(k, d.scale, d.deg);
      const degNum = d.deg + 1;
      const allChoices = ['Natural Minor', 'Harmonic Minor', 'Melodic Minor', 'Natural & Harmonic Minor'];
      const chordDistractors = shuffle(
        allChordSuffixes.map(s => `${ch.rootName}${s}`).filter(sym => sym !== ch.shortSymbol)
      ).slice(0, 3);
      const chordChoices = shuffle([ch.shortSymbol, ...chordDistractors]);
      stage2.push({
        stage: 2, stageIndex: i + 1, stageTotal: 10,
        kind: 'mcq', mcqStyle: 'dual-chord-scale', renderType: 'chord',
        keyLabel: k.label,
        badge: 'แบบที่ 2/3 • คอร์ดและลำดับขั้น (ข้อละ 2 คะแนน)',
        title: `ข้อที่ ${i + 1}: ระบุชื่อคอร์ดและสเกลของโน้ตขั้นที่ ${degNum} ในคีย์ ${k.label}`,
        subMobile: `แบบที่ 2 • คอร์ดขั้นที่ ${degNum} ในคีย์ ${k.label} (2 คะแนน)`,
        desc: `ส่วนที่ 1: เลือกชื่อคอร์ด (1 คะแนน) • ส่วนที่ 2: เลือกว่าเป็นคอร์ดขั้นที่ ${degNum} ของสเกลใด (1 คะแนน)`,
        notes: ch.notes,
        answerChord: ch.shortSymbol,
        answerScale: d.ans,
        chordOptions: chordChoices.map(c => ({ key: c, label: c })),
        scaleOptions: shuffle(allChoices.map(c => ({ key: c, label: c }))),
        explain: `ในคีย์ ${k.label} โน้ตคอร์ดนี้คือ ${ch.symbol} (ขั้นที่ ${degNum}) เกิดจาก ${d.ans} — ${d.note}`
      });
    }

    // แบบที่ 3 (10 ข้อ): เลือกโน้ตบนบรรทัด 5 เส้นให้ตรงกับคอร์ดที่โจทย์กำหนด (12 คีย์, 4 ตัวเลือกการ์ดโน้ต)
    const qualitySpecs = {
      'm7':      [0, 3, 7, 10],
      'm7♭5':    [0, 3, 6, 10],
      'dim7':    [0, 3, 6, 9],
      'm(maj7)': [0, 3, 7, 11],
      'maj7':    [0, 4, 7, 11],
      'maj7♯5':  [0, 4, 8, 11],
      '7':       [0, 4, 7, 10]
    };
    const buildQualityChord = (rootNote, qual) => {
      const ivs = qualitySpecs[qual] || [0, 3, 7, 10];
      const notes = spellFromRoot(rootNote.step, rootNote.alter || 0, rootNote.octave, ivs, [0, 2, 4, 6]);
      for (let j = 1; j < notes.length; j++) {
        while (noteToMidi(notes[j]) <= noteToMidi(notes[j - 1])) {
          notes[j] = { ...notes[j], octave: notes[j].octave + 1 };
        }
      }
      return notes;
    };
    const scaleNamesTh = {
      natural: 'Natural Minor',
      harmonic: 'Harmonic Minor',
      melodic: 'Melodic Minor'
    };
    const stage3Defs = [
      { scale: 'harmonic', deg: 0, note: 'คอร์ด i(maj7) เกิดใน Harmonic & Melodic Minor (3rd ต่ำ, 7th สูง)' },
      { scale: 'natural',  deg: 1, note: 'คอร์ด iiø7 (m7♭5) เกิดใน Natural & Harmonic Minor' },
      { scale: 'harmonic', deg: 2, note: 'คอร์ด III+7 (maj7♯5) มีคู่ 5 สูง (♯5) และคู่ 7 สูง' },
      { scale: 'natural',  deg: 3, note: 'คอร์ด iv7 (m7 บนขั้นที่ 4) เกิดใน Natural & Harmonic Minor' },
      { scale: 'natural',  deg: 6, note: 'คอร์ด VII7 (Dominant 7 บนขั้นที่ ♭7) เกิดเฉพาะ Natural Minor' },
      { scale: 'natural',  deg: 5, note: 'คอร์ด VImaj7 เกิดใน Natural & Harmonic Minor' },
      { scale: 'harmonic', deg: 6, note: 'คอร์ด vii°7 (dim7) มีคู่ 3, ♭5, 𝄫7 (9 ครึ่งเสียง) เกิดเฉพาะ Harmonic Minor' },
      { scale: 'melodic',  deg: 3, note: 'คอร์ด IV7 (Dominant 7 บนขั้นที่ 4) เกิดเฉพาะ Melodic Minor' },
      { scale: 'natural',  deg: 2, note: 'คอร์ด IIImaj7 เกิดเฉพาะ Natural Minor' },
      { scale: 'melodic',  deg: 1, note: 'คอร์ด ii7 (m7 บนขั้นที่ 2) เกิดเฉพาะ Melodic Minor' }
    ];
    const keys3 = shuffle(ALL_12_MINOR_KEYS);
    const defs3 = shuffle(stage3Defs);
    const stage3 = [];
    for (let i = 0; i < 10; i++) {
      const k = keys3[i % keys3.length];
      const d = defs3[i % defs3.length];
      const ch = buildMinorChord7th(k, d.scale, d.deg);
      const degNum = d.deg + 1;
      const scaleName = scaleNamesTh[d.scale];
      const distractorQuals = shuffle(
        Object.keys(qualitySpecs).filter(q => `${ch.rootName}${q}` !== ch.shortSymbol)
      ).slice(0, 3);
      const rawOpts = shuffle([
        { key: ch.shortSymbol, notes: ch.notes },
        ...distractorQuals.map(q => ({
          key: `${ch.rootName}${q}`,
          notes: buildQualityChord(ch.notes[0], q)
        }))
      ]);
      const letters = ['A', 'B', 'C', 'D'];
      const options = rawOpts.map((o, idx) => ({
        key: o.key,
        label: `ตัวเลือก ${letters[idx]}`,
        notes: o.notes
      }));
      const ansIdx = options.findIndex(o => o.key === ch.shortSymbol);
      const ansLetter = letters[ansIdx >= 0 ? ansIdx : 0];
      stage3.push({
        stage: 3, stageIndex: i + 1, stageTotal: 10,
        kind: 'mcq', mcqStyle: 'vex-chord-cards', renderType: 'chord-reveal',
        keyLabel: k.label,
        rootName: ch.rootName,
        chordSymbol: ch.shortSymbol,
        badge: 'แบบที่ 3/3 • อ่านโน้ตคอร์ดบนบรรทัด 5 เส้น',
        title: `ข้อที่ ${i + 1}: โน้ตบนบรรทัด 5 เส้นข้อใดคือคอร์ด ${ch.shortSymbol} (ขั้นที่ ${degNum} ของ ${k.label} ${scaleName})?`,
        subMobile: `แบบที่ 3 • เลือกโน้ตคอร์ด ${ch.shortSymbol} (${k.label})`,
        desc: `อ่านโน้ตบนบรรทัด 5 เส้นทั้ง 4 ตัวเลือก แล้วเลือกโน้ตที่สะกดเป็นคอร์ด ${ch.shortSymbol} ให้ถูกต้อง`,
        notes: ch.notes,
        answer: ch.shortSymbol,
        options,
        explain: `คำตอบที่ถูกต้องคือ ตัวเลือก ${ansLetter} (${ch.symbol}) — ${d.note}`
      });
    }

    return [...stage1, ...stage2, ...stage3];
  }

  // 10. MODE IN MELODIC MINOR (12 คีย์, 10 ข้อ)
  function genMelodicModesQuiz(count) {
    const defs = [
      { name: 'Melodic Minor',    iv: [0,2,3,5,7,9,11,12], desc: 'โหมดที่ 1: 1 – 2 – ♭3 – 4 – 5 – 6 – 7 (ใช้กับ m(maj7))' },
      { name: 'Dorian ♭2',        iv: [0,1,3,5,7,9,10,12], desc: 'โหมดที่ 2: 1 – ♭2 – ♭3 – 4 – 5 – 6 – ♭7' },
      { name: 'Lydian Augmented', iv: [0,2,4,6,8,9,11,12], desc: 'โหมดที่ 3: 1 – 2 – 3 – ♯4 – ♯5 – 6 – 7 (ใช้กับ maj7♯5)' },
      { name: 'Lydian Dominant',  iv: [0,2,4,6,7,9,10,12], desc: 'โหมดที่ 4: 1 – 2 – 3 – ♯4 – 5 – 6 – ♭7 (ใช้กับ 7♯11)' },
      { name: 'Mixolydian ♭6',    iv: [0,2,4,5,7,8,10,12], desc: 'โหมดที่ 5: 1 – 2 – 3 – 4 – 5 – ♭6 – ♭7' },
      { name: 'Locrian ♮2',       iv: [0,2,3,5,6,8,10,12], desc: 'โหมดที่ 6: 1 – 2 – ♭3 – 4 – ♭5 – ♭6 – ♭7 (ใช้กับ m7♭5)' },
      { name: 'Altered Scale',    iv: [0,1,3,4,6,8,10,12], desc: 'โหมดที่ 7 (Super Locrian): 1 – ♭2 – ♯2 – 3 – ♭5 – ♭6 – ♭7' }
    ];
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const m = defs[i % defs.length];
      const oct = (k.root === 'A' || k.root === 'B') ? 3 : 4;
      const notes = spellFromRoot(k.root, k.alter, oct, m.iv, [0,1,2,3,4,5,6,7]);
      const rName = formatNote({ step: k.root, alter: k.alter, octave: oct }, false);
      const distractors = shuffle(defs.filter(x => x.name !== m.name)).slice(0, 3);
      out.push({
        kind: 'mcq', renderType: 'scale',
        keyLabel: `${rName} Mode`,
        badge: 'Melodic Minor Mode (12 คีย์)',
        title: `ข้อที่ ${i + 1}: โหมดใน Melodic Minor เริ่มต้นที่ ${rName} นี้มีชื่อว่าอะไร?`,
        subMobile: `สังเกตโน้ตเปลี่ยนเสียงเริ่มต้นที่ ${rName}`,
        desc: `ดูโครงสร้างโน้ตบนบรรทัด 5 เส้นและฟังเสียง แล้วเลือกชื่อโหมดใน Melodic Minor ให้ถูกต้อง`,
        notes,
        halfSteps: [],
        answer: m.name,
        options: shuffle([m, ...distractors]).map(x => ({ key: x.name, label: x.name })),
        explain: `${rName} ${m.name} — ${m.desc}`
      });
    }
    return out;
  }

  // 11. SECONDARY DOMINANT (12 คีย์, 10 ข้อ)
  function genSecDomQuiz(count) {
    const targets = [
      { sym: 'V/V',   secDeg: 1, tgtDeg: 4, tgtRoman: 'V',  raiseThird: true,  is7th: false },
      { sym: 'V⁷/ii', secDeg: 5, tgtDeg: 1, tgtRoman: 'ii', raiseThird: true,  is7th: true  },
      { sym: 'V⁷/vi', secDeg: 2, tgtDeg: 5, tgtRoman: 'vi', raiseThird: true,  is7th: true  },
      { sym: 'V⁷/IV', secDeg: 0, tgtDeg: 3, tgtRoman: 'IV', raiseThird: false, is7th: true  },
      { sym: 'V/iii', secDeg: 6, tgtDeg: 2, tgtRoman: 'iii',raiseThird: true,  is7th: false }
    ];
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const t = targets[i % targets.length];
      const scale = buildMajorScale(k, 4);
      const c1 = buildSATBChord(scale, t.secDeg, { roman: '?', raiseThird: t.raiseThird, is7th: t.is7th });
      const c2 = buildSATBChord(scale, t.tgtDeg, { roman: t.tgtRoman });
      const secName = `${formatNote(scale[t.secDeg], false)}${t.is7th ? '7' : ''}`;
      const tgtName = formatNote(scale[t.tgtDeg], false);
      const distractors = shuffle(targets.filter(x => x.sym !== t.sym)).slice(0, 3);
      out.push({
        kind: 'mcq', renderType: 'grand',
        keyKey: k.keyKey,
        keyLabel: k.label,
        badge: 'Secondary Dominant (12 คีย์)',
        title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} คอร์ด ${secName} ที่ส่งเข้าคอร์ด ${t.tgtRoman} (${tgtName}) คือสัญลักษณ์ใด?`,
        subMobile: `คีย์ ${k.label} | ${secName} → ${t.tgtRoman}`,
        desc: `วิเคราะห์คู่คอร์ด Secondary Dominant ในคีย์ ${k.label} บน Grand Staff`,
        chords: [c1, c2],
        answer: t.sym,
        options: shuffle([t, ...distractors]).map(x => ({ key: x.sym, label: x.sym })),
        explain: `ในคีย์ ${k.label} คอร์ด ${secName} ทำหน้าที่เป็น Dominant ส่งเข้าหา ${t.tgtRoman} (${tgtName}) จึงเขียนเป็น ${t.sym}`
      });
    }
    return out;
  }

  // 12. MODULATION (12 คีย์, 10 ข้อ — ครอบคลุมครบทุกหมวดตามแนวทาง Modulation)
  function genModulationQuiz(count) {
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const scale = buildMajorScale(k, 4);
      const domKey = ALL_12_MAJOR_KEYS.find(x => x.root === scale[4].step && x.alter === (scale[4].alter || 0)) || ALL_12_MAJOR_KEYS[1];
      const subKey = ALL_12_MAJOR_KEYS.find(x => x.root === scale[3].step && x.alter === (scale[3].alter || 0)) || ALL_12_MAJOR_KEYS[11];
      const relMin = ALL_12_MINOR_KEYS.find(x => x.root === scale[5].step && x.alter === (scale[5].alter || 0)) || ALL_12_MINOR_KEYS[0];
      const qMode = i % 10;

      if (qMode === 0) {
        // หมวด 1: Closely Related Keys
        const chords = [buildSATBChord(scale, 0, { roman: k.label }), buildSATBChord(scale, 4, { roman: domKey.label })];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'หมวด 1: Closely Related Keys',
          title: `ข้อที่ ${i + 1}: ข้อใดคือคำนิยามของ Closely Related Keys ของคีย์ ${k.label}?`,
          subMobile: `หมวด 1 | ความสัมพันธ์ของคีย์ (${k.label})`,
          desc: 'ทบทวนหลักการนับ Key Signature ของ Closely Related Keys',
          chords,
          answer: 'Key Sig ต่างกันไม่เกิน 1 ตัว (มี 5 คีย์เสมอ)',
          options: shuffle([
            { key: 'Key Sig ต่างกันไม่เกิน 1 ตัว (มี 5 คีย์เสมอ)', label: 'Key Sig ต่างกันไม่เกิน 1 ตัว (มี 5 คีย์เสมอ)' },
            { key: 'Key Sig เหมือนกันทุกประการ (มี 2 คีย์)', label: 'Key Sig เหมือนกันทุกประการ (มี 2 คีย์)' },
            { key: 'Tonic เดียวกัน เปลี่ยน Major เป็น Minor', label: 'Tonic เดียวกัน เปลี่ยน Major เป็น Minor' },
            { key: 'Root ห่างกันคู่ 3 (มี 4 คีย์เสมอ)', label: 'Root ห่างกันคู่ 3 (มี 4 คีย์เสมอ)' }
          ]),
          explain: 'Closely Related Keys คือคีย์ที่มี Key Signature ต่างกันไม่เกิน 1 ตัว (เพิ่ม/ลด 1♯ หรือ 1♭) มีทั้งหมด 5 คีย์เสมอ'
        });
      } else if (qMode === 1) {
        // หมวด 1: Change of Mode (Parallel Keys)
        const parMin = `${formatNote(scale[0], false)} minor`;
        const chords = [
          buildSATBChord(scale, 0, { roman: k.label }),
          buildSATBChord(spellFromRoot(k.root, k.alter, 4, [0,2,3,5,7,8,10], [0,1,2,3,4,5,6]), 0, { roman: parMin })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: `${k.label} → ${parMin}`,
          badge: 'หมวด 1: Parallel Keys',
          title: `ข้อที่ ${i + 1}: การเปลี่ยนจาก ${k.label} ไปเป็น ${parMin} (Tonic เดียวกัน) เรียกว่าอะไร?`,
          subMobile: `${k.label} ➔ ${parMin} (Parallel Keys)`,
          desc: 'คีย์ที่มี Tonic ตัวเดียวกันแต่เปลี่ยนคุณภาพระหว่าง Major และ Minor',
          chords,
          answer: 'Change of Mode (Parallel Keys)',
          options: shuffle([
            { key: 'Change of Mode (Parallel Keys)', label: 'Change of Mode (Parallel Keys)' },
            { key: 'Enharmonic Modulation', label: 'Enharmonic Modulation' },
            { key: 'Chromatic Mediant Modulation', label: 'Chromatic Mediant Modulation' },
            { key: 'Sequential Modulation', label: 'Sequential Modulation' }
          ]),
          explain: `${k.label} และ ${parMin} เป็น Parallel Keys (Tonic ตัวเดียวกัน) การเปลี่ยนลักษณะนี้เรียกว่า Change of Mode`
        });
      } else if (qMode === 2) {
        // หมวด 1: Enharmonic Equivalent
        const chords = [buildSATBChord(scale, 0, { roman: 'C♯ = D♭' })];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: 'Enharmonic Keys',
          badge: 'หมวด 1: Enharmonic Keys',
          title: `ข้อที่ ${i + 1}: เหตุใดการเปลี่ยนจาก C♯ Major ไปเป็น D♭ Major จึง "ไม่ถือว่าเป็นการ Modulation"?`,
          subMobile: 'C♯ Major กับ D♭ Major',
          desc: 'วิเคราะห์ความหมายของคีย์ Enharmonically Equivalent',
          chords,
          answer: 'เสียงเหมือนกันเป๊ะ Keynote ไม่ได้เปลี่ยน',
          options: shuffle([
            { key: 'เสียงเหมือนกันเป๊ะ Keynote ไม่ได้เปลี่ยน', label: 'เสียงเหมือนกันเป๊ะ Keynote ไม่ได้เปลี่ยน' },
            { key: 'เป็น Foreign Keys ที่ห่างกันเกินไป', label: 'เป็น Foreign Keys ที่ห่างกันเกินไป' },
            { key: 'ไม่มีคอร์ดร่วม (Common Chord)', label: 'ไม่มีคอร์ดร่วม (Common Chord)' },
            { key: 'ไม่ได้เกิดตรงรอยต่อของวลี (Phrase)', label: 'ไม่ได้เกิดตรงรอยต่อของวลี (Phrase)' }
          ]),
          explain: 'C♯ Major และ D♭ Major เป็น Enharmonically Equivalent เสียงเหมือนกันทุกตัวและ Keynote ไม่ได้เปลี่ยน จึงไม่ใช่ Modulation'
        });
      } else if (qMode === 3) {
        // หมวด 2: Diatonic Common-Chord Pivot (I -> Dominant)
        const pivotName = `${formatNote(scale[5], false)}m`;
        const chords = [
          buildSATBChord(scale, 0, { roman: 'I' }),
          buildSATBChord(scale, 5, { roman: 'vi = ii' }),
          buildSATBChord(scale, 1, { roman: 'V (ใหม่)', raiseThird: true }),
          buildSATBChord(scale, 4, { roman: 'I (ใหม่)' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: `${k.label} → ${domKey.label}`,
          badge: 'หมวด 2: Diatonic Pivot',
          title: `ข้อที่ ${i + 1}: การเปลี่ยนคีย์ ${k.label} → ${domKey.label} คอร์ด ${pivotName} ทำหน้าที่ Pivot Chord อย่างไร?`,
          subMobile: `${k.label} → ${domKey.label} | Pivot ${pivotName}`,
          desc: `วิเคราะห์หน้าที่ของคอร์ด ${pivotName} ในคีย์เดิม (${k.label}) และคีย์ใหม่ (${domKey.label})`,
          chords,
          answer: `vi ใน ${k.label} = ii ใน ${domKey.label}`,
          options: shuffle([
            { key: `vi ใน ${k.label} = ii ใน ${domKey.label}`, label: `vi ใน ${k.label} = ii ใน ${domKey.label}` },
            { key: `ii ใน ${k.label} = vi ใน ${domKey.label}`, label: `ii ใน ${k.label} = vi ใน ${domKey.label}` },
            { key: `IV ใน ${k.label} = V ใน ${domKey.label}`, label: `IV ใน ${k.label} = V ใน ${domKey.label}` },
            { key: `iii ใน ${k.label} = I ใน ${domKey.label}`, label: `iii ใน ${k.label} = I ใน ${domKey.label}` }
          ]),
          explain: `${pivotName} เป็นคอร์ด vi ในคีย์ ${k.label} และเป็น ii ในคีย์ ${domKey.label} ส่งเข้า V → I เพื่อยืนยันคีย์ใหม่`
        });
      } else if (qMode === 4) {
        // หมวด 2: Altered Chords as Common Chords (V7/V -> V7)
        const altName = `${formatNote(scale[1], false)}7`;
        const chords = [
          buildSATBChord(scale, 0, { roman: 'I' }),
          buildSATBChord(scale, 1, { roman: 'V⁷/V = V⁷', raiseThird: true, is7th: true }),
          buildSATBChord(scale, 4, { roman: 'I (ใหม่)' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: `${k.label} → ${domKey.label}`,
          badge: 'หมวด 2: Altered Common Chord',
          title: `ข้อที่ ${i + 1}: การเปลี่ยนคีย์ ${k.label} → ${domKey.label} โดยใช้คอร์ด ${altName} เชื่อม คอร์ด ${altName} ทำหน้าที่อย่างไร?`,
          subMobile: `${k.label} → ${domKey.label} | คอร์ด ${altName}`,
          desc: `วิเคราะห์บทบาทของคอร์ดแปลงเสียง ${altName} ในทั้ง 2 คีย์`,
          chords,
          answer: `V⁷/V ใน ${k.label} = V⁷ ใน ${domKey.label}`,
          options: shuffle([
            { key: `V⁷/V ใน ${k.label} = V⁷ ใน ${domKey.label}`, label: `V⁷/V ใน ${k.label} = V⁷ ใน ${domKey.label}` },
            { key: `ii⁷ ใน ${k.label} = IV⁷ ใน ${domKey.label}`, label: `ii⁷ ใน ${k.label} = IV⁷ ใน ${domKey.label}` },
            { key: `V⁷ ใน ${k.label} = V⁷/V ใน ${domKey.label}`, label: `V⁷ ใน ${k.label} = V⁷/V ใน ${domKey.label}` },
            { key: 'Diminished 7th ในทั้งสองคีย์', label: 'Diminished 7th ในทั้งสองคีย์' }
          ]),
          explain: `${altName} เป็น Altered Chord ที่ทำหน้าที่เป็น V⁷/V (Secondary Dominant) ใน ${k.label} และเป็น V⁷ แท้ส่งเข้า I ใน ${domKey.label}`
        });
      } else if (qMode === 5) {
        // เจาะลึก: Chromatic Mediant (กฎ 2 ข้อ)
        const cm3 = spellFromRoot(k.root, k.alter, 4, [4], [2])[0];
        const cmScale = spellFromRoot(cm3.step, cm3.alter, 4, [0,2,4,5,7,9,11], [0,1,2,3,4,5,6]);
        const cmName = `${formatNote(cm3, false)} Major`;
        const chords = [
          buildSATBChord(scale, 0, { roman: k.label }),
          buildSATBChord(cmScale, 0, { roman: cmName })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: `${k.label} → ${cmName}`,
          badge: 'เจาะลึก: Chromatic Mediant',
          title: `ข้อที่ ${i + 1}: คู่คอร์ด ${k.label} ➔ ${cmName} เป็น Chromatic Mediant เพราะเข้ากฎ 2 ข้อใด?`,
          subMobile: `${k.label} ➔ ${cmName}`,
          desc: 'ทบทวนกฎ 2 ข้อของความสัมพันธ์แบบ Chromatic Mediant',
          chords,
          answer: 'Root ห่างคู่ 3 และคุณภาพคอร์ดเหมือนกัน',
          options: shuffle([
            { key: 'Root ห่างคู่ 3 และคุณภาพคอร์ดเหมือนกัน', label: 'Root ห่างคู่ 3 และคุณภาพคอร์ดเหมือนกัน' },
            { key: 'Root ห่างคู่ 5 และเปลี่ยนจาก Major เป็น Minor', label: 'Root ห่างคู่ 5 และเปลี่ยนจาก Major เป็น Minor' },
            { key: 'Root ห่างคู่ 2 และเชื่อมด้วย V⁷ เสมอ', label: 'Root ห่างคู่ 2 และเชื่อมด้วย V⁷ เสมอ' },
            { key: 'Key Signature ต่างกันไม่เกิน 1 ตัวเท่านั้น', label: 'Key Signature ต่างกันไม่เกิน 1 ตัวเท่านั้น' }
          ]),
          explain: 'กฎ 2 ข้อของ Chromatic Mediant คือ 1) Root ห่างกันเป็นคู่ 3 (M3/m3) และ 2) ประเภทคอร์ดเหมือนกัน (Major→Major หรือ Minor→Minor)'
        });
      } else if (qMode === 6) {
        // Common Tone Modulation (Brahms / Chromatic Mediant)
        const cm3 = spellFromRoot(k.root, k.alter, 4, [4], [2])[0];
        const cmScale = spellFromRoot(cm3.step, cm3.alter, 4, [0,2,4,5,7,9,11], [0,1,2,3,4,5,6]);
        const cmName = `${formatNote(cm3, false)} Major`;
        const commonNote = formatNote(scale[2], false);
        const chords = [
          buildSATBChord(scale, 0, { roman: k.label }),
          buildSATBChord(cmScale, 0, { roman: cmName })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: `${k.label} → ${cmName}`,
          badge: 'หมวด 2: Common Tone',
          title: `ข้อที่ ${i + 1}: การเปลี่ยนจาก ${k.label} ไป ${cmName} ด้วย Common Tone Modulation ใช้โน้ตใดเป็นสะพานเชื่อม?`,
          subMobile: `${k.label} ➔ ${cmName} (Common Tone)`,
          desc: `หาโน้ตร่วม 1 ตัวที่แยกออกมาลากยาวเชื่อมระหว่าง ${k.label} และ ${cmName}`,
          chords,
          answer: `โน้ต ${commonNote} (3rd ของ ${k.label} = Root ของ ${cmName})`,
          options: shuffle([
            { key: `โน้ต ${commonNote} (3rd ของ ${k.label} = Root ของ ${cmName})`, label: `โน้ต ${commonNote} (3rd ของ ${k.label} = Root ของ ${cmName})` },
            { key: `โน้ต ${formatNote(scale[0], false)}`, label: `โน้ต ${formatNote(scale[0], false)}` },
            { key: `โน้ต ${formatNote(scale[4], false)}`, label: `โน้ต ${formatNote(scale[4], false)}` },
            { key: `โน้ต ${formatNote(scale[3], false)}`, label: `โน้ต ${formatNote(scale[3], false)}` }
          ]),
          explain: `${k.label} และ ${cmName} มีโน้ต ${commonNote} ร่วมกัน จึงแยกโน้ต ${commonNote} ออกมาลากยาวแล้วเข้าสู่ ${cmName} ทันที (แบบ Brahms Sym. No. 4)`
        });
      } else if (qMode === 7) {
        // หมวด 3: Sequential Modulation
        const chords = [
          buildSATBChord(scale, 1, { roman: 'ii (V/V)', raiseThird: true, is7th: true }),
          buildSATBChord(scale, 4, { roman: 'V⁷', is7th: true }),
          buildSATBChord(scale, 0, { roman: 'I' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'หมวด 3: Sequential Modulation',
          title: `ข้อที่ ${i + 1}: การทำซ้ำรูปแบบคอร์ด/ทำนองในระดับเสียงที่เปลี่ยนไปเรื่อยๆ เช่น ไล่วงล้อคู่ 5 (Circle of Fifths) เรียกว่าอะไร?`,
          subMobile: 'หมวด 3.1 | Pattern & Sequence',
          desc: 'รูปแบบการเปลี่ยนคีย์โดยการก๊อปปี้แล้ววางรูปแบบเดิมในระดับเสียงใหม่',
          chords,
          answer: 'Sequential Modulation',
          options: shuffle([
            { key: 'Sequential Modulation', label: 'Sequential Modulation' },
            { key: 'Direct / Phrase Modulation', label: 'Direct / Phrase Modulation' },
            { key: 'Monophonic Modulation', label: 'Monophonic Modulation' },
            { key: 'Change of Mode', label: 'Change of Mode' }
          ]),
          explain: 'Sequential Modulation คือการทำซ้ำรูปแบบทำนองหรือคอร์ด (เช่น Circle of Fifths: B → E7 → A7 → D7 → G7 → C) เพื่อย้ายศูนย์กลางเสียง'
        });
      } else if (qMode === 8) {
        // หมวด 3: Monophonic Modulation
        const n4Raised = { step: scale[3].step, alter: (scale[3].alter || 0) + 1, octave: 5 };
        const notes = [
          { ...scale[0], octave: 5 }, { ...scale[2], octave: 5 }, { ...scale[4], octave: 5 },
          { ...scale[1], octave: 5 }, { ...scale[2], octave: 5 }, n4Raised, { ...scale[4], octave: 5 }
        ];
        out.push({
          kind: 'mcq', renderType: 'scale', keyLabel: `${k.label} → ${domKey.label}`,
          badge: 'หมวด 3: Monophonic Modulation',
          title: `ข้อที่ ${i + 1}: แนวทำนองเดี่ยวไม่มีคอร์ดรองรับในคีย์ ${k.label} เล่นโน้ต ${formatNote(n4Raised, false)} เพื่อดึงเข้าสู่ ${domKey.label} เรียกว่าอะไร?`,
          subMobile: `ทำนองเดี่ยวมีโน้ต ${formatNote(n4Raised, false)}`,
          desc: 'การเปลี่ยนคีย์เมื่อดนตรีเหลือแนวทำนองเพียงไลน์เดียว',
          notes,
          halfSteps: [],
          answer: 'Monophonic Modulation',
          options: shuffle([
            { key: 'Monophonic Modulation', label: 'Monophonic Modulation' },
            { key: 'Diatonic Common-Chord Modulation', label: 'Diatonic Common-Chord Modulation' },
            { key: 'Chromatic Mediant Modulation', label: 'Chromatic Mediant Modulation' },
            { key: 'Direct / Phrase Modulation', label: 'Direct / Phrase Modulation' }
          ]),
          explain: `Monophonic Modulation ใช้โน้ตเอกลักษณ์ของคีย์ใหม่ (${formatNote(n4Raised, false)}) ในแนวทำนองเดี่ยวเพื่อพาหูผู้ฟังเข้าสู่คีย์ ${domKey.label}`
        });
      } else {
        // หมวด 4 & ขั้นตอนการวิเคราะห์ 3 ขั้นตอน: Direct / Phrase Modulation
        const minScale = buildMinorScale(relMin, 4, true);
        const chords = [
          buildSATBChord(minScale, 4, { roman: 'V' }),
          buildSATBChord(minScale, 0, { roman: `i (${relMin.label})` }),
          buildSATBChord(scale, 0, { roman: `I (${k.label})` })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: `${relMin.label} ➔ ${k.label}`,
          badge: 'หมวด 4 & ขั้นตอนการวิเคราะห์',
          title: `ข้อที่ ${i + 1}: เมื่อหาคอร์ดแรกของคีย์ใหม่แล้วถอยหลัง 1 คอร์ด พบว่าไม่มีตัวเชื่อมและเกิดตรงรอยต่อวลี (Phrase) คือแบบใด?`,
          subMobile: `${relMin.label} จบวลี || ขึ้น ${k.label} ทันที`,
          desc: 'วิเคราะห์ตามขั้นตอนที่ 3 ของ Analysis Procedure',
          chords,
          answer: 'Direct / Phrase Modulation',
          options: shuffle([
            { key: 'Direct / Phrase Modulation', label: 'Direct / Phrase Modulation' },
            { key: 'Diatonic Common-Chord Modulation', label: 'Diatonic Common-Chord Modulation' },
            { key: 'Sequential Modulation', label: 'Sequential Modulation' },
            { key: 'Common Tone Modulation', label: 'Common Tone Modulation' }
          ]),
          explain: 'ตามขั้นตอนการวิเคราะห์ข้อที่ 3 หากจบประโยคหนึ่งแล้วขึ้นประโยคใหม่ในคีย์ใหม่ทันทีโดยไม่มีตัวเชื่อม คือ Direct / Phrase Modulation'
        });
      }
    }
    return shuffle(out).map((q, idx) => ({ ...q, title: q.title.replace(/^ข้อที่ \d+:/, `ข้อที่ ${idx + 1}:`) }));
  }

  // 13. TENSION CHORDS (12 คีย์, 10 ข้อ — 9/11/13, กฎ ADD, Major/Minor Tension, Omissions)
  function genTensionQuiz(count) {
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const oct = (k.root === 'A' || k.root === 'B') ? 3 : 4;
      const scale = spellFromRoot(k.root, k.alter, oct, [0,2,4,5,7,9,11,12,14,16,17,19,21], [0,1,2,3,4,5,6,7,8,9,10,11,12]);
      const minScale = spellFromRoot(k.root, k.alter, oct, [0,2,3,5,7,9,10,12,14,15,17,19,21], [0,1,2,3,4,5,6,7,8,9,10,11,12]);
      const rName = formatNote(scale[0], false);
      const n3 = formatNote(scale[2], false);
      const nb3 = formatNote(minScale[2], false);
      const n5 = formatNote(scale[4], false);
      const n7 = formatNote(scale[6], false);
      const nb7 = formatNote(minScale[6], false);
      const n9 = formatNote(scale[8], false);
      const n11 = formatNote(scale[10], false);
      const n13 = formatNote(scale[12], false);

      const qMode = i % 10;
      if (qMode === 0) {
        const notes = [scale[0], scale[2], scale[4], scale[6], scale[8]];
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${rName} Major`,
          badge: 'หมวด 1: พื้นฐาน Tension',
          title: `ข้อที่ ${i + 1}: โน้ต Tension ตัวที่ 9, 11 และ 13 เทียบเท่ากับขั้นคู่ใดในออกเตฟถัดไป?`,
          subMobile: '9th, 11th, 13th เทียบเท่าขั้นคู่ใด?',
          desc: 'การซ้อนคู่ 3 ขึ้นไปเหนือคอร์ด 7th',
          notes,
          answer: '2nd, 4th และ 6th ตามลำดับ',
          options: shuffle([
            { key: '2nd, 4th และ 6th ตามลำดับ', label: '2nd, 4th และ 6th ตามลำดับ' },
            { key: '3rd, 5th และ 7th ตามลำดับ', label: '3rd, 5th และ 7th ตามลำดับ' },
            { key: '2nd, 5th และ 7th ตามลำดับ', label: '2nd, 5th และ 7th ตามลำดับ' },
            { key: '4th, 6th และ 8th ตามลำดับ', label: '4th, 6th และ 8th ตามลำดับ' }
          ]),
          explain: '9th = 2nd สูงขึ้น 1 ออกเตฟ, 11th = 4th สูงขึ้น 1 ออกเตฟ และ 13th = 6th สูงขึ้น 1 ออกเตฟ'
        });
      } else if (qMode === 1) {
        const notes = [scale[0], scale[2], scale[4], scale[8]];
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${rName}add9`,
          badge: 'หมวด 1: กฎ ไม่มี 7 = ADD',
          title: `ข้อที่ ${i + 1}: ตามกฎ "ไม่มี 7 = ADD" คอร์ดที่ประกอบด้วย ${rName} – ${n3} – ${n5} – ${n9} (ไม่มี ${n7}) เรียกว่าอะไร?`,
          subMobile: `ไม่มีโน้ตตัวที่ 7 (${n7})`,
          desc: `มี Triad (1–3–5) และเพิ่มตัวที่ 9 (${n9}) โดยไม่มีตัวที่ 7 (${n7})`,
          notes,
          answer: `${rName}add9`,
          options: shuffle([
            { key: `${rName}add9`, label: `${rName}add9` },
            { key: `${rName}maj9`, label: `${rName}maj9` },
            { key: `${rName}maj9 (no5)`, label: `${rName}maj9 (no5)` },
            { key: `${rName}11`, label: `${rName}11` }
          ]),
          explain: `เพราะไม่มีโน้ตตัวที่ 7 (${n7}) อยู่ในโครงสร้าง มีเพียง Triad + 9th (${n9}) จึงเรียกว่า ${rName}add9`
        });
      } else if (qMode === 2) {
        const notes = [scale[0], scale[2], scale[4], scale[6], scale[8], scale[10], scale[12]];
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${rName} Major13`,
          badge: 'หมวด 2: Major Tension',
          title: `ข้อที่ ${i + 1}: คอร์ด ${rName} Major13 (ซ้อนครบทุกชั้น) มีโน้ตทั้งหมดกี่ตัวและเรียงอย่างไร?`,
          subMobile: `${rName} Major13 ครบทุกชั้น`,
          desc: `ซ้อนคู่ 3 ครบทุกชั้นบนรากเสียง ${rName}`,
          notes,
          answer: `7 ตัว: ${rName}–${n3}–${n5}–${n7}–${n9}–${n11}–${n13}`,
          options: shuffle([
            { key: `7 ตัว: ${rName}–${n3}–${n5}–${n7}–${n9}–${n11}–${n13}`, label: `7 ตัว: ${rName}–${n3}–${n5}–${n7}–${n9}–${n11}–${n13}` },
            { key: `5 ตัว: ${rName}–${n3}–${n5}–${n7}–${n13}`, label: `5 ตัว: ${rName}–${n3}–${n5}–${n7}–${n13}` },
            { key: `6 ตัว: ${rName}–${n3}–${n5}–${n7}–${n9}–${n13}`, label: `6 ตัว: ${rName}–${n3}–${n5}–${n7}–${n9}–${n13}` },
            { key: `7 ตัว: ${rName}–${nb3}–${n5}–${nb7}–${n9}–${n11}–${n13}`, label: `7 ตัว: ${rName}–${nb3}–${n5}–${nb7}–${n9}–${n11}–${n13}` }
          ]),
          explain: `${rName} Major13 ซ้อนคู่ 3 ครบทั้ง 7 โน้ตในสเกล: 1(${rName})–3(${n3})–5(${n5})–7(${n7})–9(${n9})–11(${n11})–13(${n13})`
        });
      } else if (qMode === 3) {
        const notes = [scale[0], scale[2], scale[4], scale[6], scale[8], scale[10]];
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${rName} Major11`,
          badge: 'หมวด 2: Avoid Note',
          title: `ข้อที่ ${i + 1}: เหตุใดคอร์ด ${rName} Major11 แบบครบทุกตัวจึงเกิดเสียงกระด้างจนนิยมตัดตัวที่ 3 ออก?`,
          subMobile: `Avoid Note ใน ${rName} Major11`,
          desc: `สังเกตความสัมพันธ์ระหว่างโน้ตตัวที่ 3 (${n3}) กับตัวที่ 11 (${n11})`,
          notes,
          answer: `3rd (${n3}) กับ 11th (${n11}) ห่างกัน Minor 9th`,
          options: shuffle([
            { key: `3rd (${n3}) กับ 11th (${n11}) ห่างกัน Minor 9th`, label: `3rd (${n3}) กับ 11th (${n11}) ห่างกัน Minor 9th` },
            { key: '1st กับ 5th ห่างกัน Tritone', label: '1st กับ 5th ห่างกัน Tritone' },
            { key: 'Major ห้ามมีโน้ตตัวที่ 9', label: 'Major ห้ามมีโน้ตตัวที่ 9' },
            { key: 'Major11 ไม่มีโน้ตตัวที่ 7', label: 'Major11 ไม่มีโน้ตตัวที่ 7' }
          ]),
          explain: `โน้ตตัวที่ 3 (${n3}) กับตัวที่ 11 (${n11}) ห่างกันเป็น Minor 9th (Avoid Note) จึงมักตัด 3rd ออกหรือใช้ ♯11 แทน`
        });
      } else if (qMode === 4) {
        const notes = [scale[0], scale[2], scale[6], scale[8]];
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${rName}maj9 (no5)`,
          badge: 'หมวด 4: Major Omissions',
          title: `ข้อที่ ${i + 1}: คอร์ด ${rName} Major9 (no5) ประกอบด้วยโน้ตใดบ้าง?`,
          subMobile: `ตัด 5th (${n5}) ออก`,
          desc: `โครงสร้างเต็ม ${rName}–${n3}–${n5}–${n7}–${n9} เมื่อตัดตัวที่ 5 (${n5}) ออก`,
          notes,
          answer: `${rName} – ${n3} – ${n7} – ${n9}`,
          options: shuffle([
            { key: `${rName} – ${n3} – ${n7} – ${n9}`, label: `${rName} – ${n3} – ${n7} – ${n9}` },
            { key: `${rName} – ${n3} – ${n5} – ${n9}`, label: `${rName} – ${n3} – ${n5} – ${n9}` },
            { key: `${rName} – ${n5} – ${n7} – ${n9}`, label: `${rName} – ${n5} – ${n7} – ${n9}` },
            { key: `${rName} – ${n3} – ${n5} – ${n7}`, label: `${rName} – ${n3} – ${n5} – ${n7}` }
          ]),
          explain: `${rName} Major9 (no5) ตัดโน้ตตัวที่ 5 (${n5}) ออก จึงเหลือ 1–3–7–9 คือ ${rName} – ${n3} – ${n7} – ${n9}`
        });
      } else if (qMode === 5) {
        const notes = [scale[0], scale[4], scale[8], scale[10]];
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${rName}maj11 (no3,7)`,
          badge: 'หมวด 4: Major Omissions',
          title: `ข้อที่ ${i + 1}: คอร์ด ${rName} Major11 (no3, 7) เหลือโน้ตโครงสร้าง 1–5–9–11 ตัวใดบ้าง?`,
          subMobile: `ตัด 3rd (${n3}) และ 7th (${n7})`,
          desc: 'ตัดตัวที่ 3 และ 7 ออกเพื่อให้เสียงโปร่งคล้าย sus4(add9)',
          notes,
          answer: `${rName} – ${n5} – ${n9} – ${n11}`,
          options: shuffle([
            { key: `${rName} – ${n5} – ${n9} – ${n11}`, label: `${rName} – ${n5} – ${n9} – ${n11}` },
            { key: `${rName} – ${n3} – ${n7} – ${n11}`, label: `${rName} – ${n3} – ${n7} – ${n11}` },
            { key: `${rName} – ${n7} – ${n9} – ${n11}`, label: `${rName} – ${n7} – ${n9} – ${n11}` },
            { key: `${rName} – ${n3} – ${n5} – ${n9}`, label: `${rName} – ${n3} – ${n5} – ${n9}` }
          ]),
          explain: `${rName} Major11 (no3, 7) ตัด ${n3} และ ${n7} ออก เหลือ 1–5–9–11 คือ ${rName} – ${n5} – ${n9} – ${n11}`
        });
      } else if (qMode === 6) {
        const notes = [scale[0], scale[4], scale[8], scale[12]];
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${rName}maj13 (no3,7,11)`,
          badge: 'หมวด 4: Major Omissions',
          title: `ข้อที่ ${i + 1}: กลุ่มโน้ต ${rName} – ${n5} – ${n9} – ${n13} (1–5–9–13) ตรงกับชื่อคอร์ดใด?`,
          subMobile: `โครงสร้าง 1–5–9–13 บนราก ${rName}`,
          desc: 'วิเคราะห์โน้ตบนบรรทัด 5 เส้นว่าตัดตัวใดออกจาก Major13',
          notes,
          answer: 'Major13 (no3, 7, 11)',
          options: shuffle([
            { key: 'Major13 (no3, 7, 11)', label: 'Major13 (no3, 7, 11)' },
            { key: 'Major9 (no5)', label: 'Major9 (no5)' },
            { key: 'Major11 (no3, 7)', label: 'Major11 (no3, 7)' },
            { key: 'Minor13 (no5, 7)', label: 'Minor13 (no5, 7)' }
          ]),
          explain: `${rName}–${n5}–${n9}–${n13} คือขั้นคู่ 1–5–9–13 ซึ่งตัด 3rd (${n3}), 7th (${n7}) และ 11th (${n11}) ออก`
        });
      } else if (qMode === 7) {
        const notes = [minScale[0], minScale[2], minScale[4], minScale[6], minScale[8]];
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${rName} Minor9`,
          badge: 'หมวด 3: Minor Tension',
          title: `ข้อที่ ${i + 1}: คอร์ด ${rName} Minor9 (1–♭3–5–♭7–9) ประกอบด้วยโน้ตใดบ้าง?`,
          subMobile: `${rName} Minor9 ครบ 5 โน้ต`,
          desc: `ตั้งต้นจาก ${rName} Minor7 แล้วเพิ่มตัวที่ 9 (${n9})`,
          notes,
          answer: `${rName} – ${nb3} – ${n5} – ${nb7} – ${n9}`,
          options: shuffle([
            { key: `${rName} – ${nb3} – ${n5} – ${nb7} – ${n9}`, label: `${rName} – ${nb3} – ${n5} – ${nb7} – ${n9}` },
            { key: `${rName} – ${nb3} – ${n5} – ${n7} – ${n9}`, label: `${rName} – ${nb3} – ${n5} – ${n7} – ${n9}` },
            { key: `${rName} – ${n3} – ${n5} – ${nb7} – ${n9}`, label: `${rName} – ${n3} – ${n5} – ${nb7} – ${n9}` },
            { key: `${rName} – ${nb3} – ${n5} – ${n9}`, label: `${rName} – ${nb3} – ${n5} – ${n9}` }
          ]),
          explain: `${rName} Minor9 มีโครงสร้าง 1–♭3–5–♭7–9 ได้แก่ ${rName} – ${nb3} – ${n5} – ${nb7} – ${n9}`
        });
      } else if (qMode === 8) {
        const notes = [minScale[0], minScale[2], minScale[6], minScale[10]];
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${rName}m11 (no5,9)`,
          badge: 'หมวด 4: Minor Omissions',
          title: `ข้อที่ ${i + 1}: ข้อใดคือโน้ตที่ถูกต้องของคอร์ด ${rName} Minor11 (no5, 9)?`,
          subMobile: `ตัด 5th (${n5}) และ 9th (${n9})`,
          desc: 'เหลือโครงสร้าง 1 – ♭3 – ♭7 – 11 ที่กระชับและชัดเจน',
          notes,
          answer: `${rName} – ${nb3} – ${nb7} – ${n11}`,
          options: shuffle([
            { key: `${rName} – ${nb3} – ${nb7} – ${n11}`, label: `${rName} – ${nb3} – ${nb7} – ${n11}` },
            { key: `${rName} – ${n5} – ${nb7} – ${n9}`, label: `${rName} – ${n5} – ${nb7} – ${n9}` },
            { key: `${rName} – ${nb3} – ${n5} – ${n11}`, label: `${rName} – ${nb3} – ${n5} – ${n11}` },
            { key: `${rName} – ${nb3} – ${n9} – ${n11} – ${n13}`, label: `${rName} – ${nb3} – ${n9} – ${n11} – ${n13}` }
          ]),
          explain: `${rName} Minor11 (no5, 9) ตัด ${n5} และ ${n9} ออก เหลือ 1–♭3–♭7–11 คือ ${rName} – ${nb3} – ${nb7} – ${n11}`
        });
      } else {
        const notes = [minScale[0], minScale[2], minScale[8], minScale[10], minScale[12]];
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${rName}m13 (no5,7)`,
          badge: 'หมวด 4: Minor Omissions',
          title: `ข้อที่ ${i + 1}: คอร์ด ${rName} Minor13 (no5, 7) ตัดโน้ตตัวใดออก และให้สีสันคล้ายคอร์ดใด?`,
          subMobile: `ตัด 5th (${n5}) และ ♭7th (${nb7})`,
          desc: 'วิเคราะห์โครงสร้าง 1 – ♭3 – 9 – 11 – 13 บนบรรทัด 5 เส้น',
          notes,
          answer: `ตัด ${n5} และ ${nb7} ออก คล้าย Minor 6/9`,
          options: shuffle([
            { key: `ตัด ${n5} และ ${nb7} ออก คล้าย Minor 6/9`, label: `ตัด ${n5} และ ${nb7} ออก คล้าย Minor 6/9` },
            { key: `ตัด ${nb3} และ ${n9} ออก คล้าย sus4`, label: `ตัด ${nb3} และ ${n9} ออก คล้าย sus4` },
            { key: `ตัด ${rName} และ ${nb3} ออก`, label: `ตัด ${rName} และ ${nb3} ออก` },
            { key: `ตัด ${n11} และ ${n13} ออก`, label: `ตัด ${n11} และ ${n13} ออก` }
          ]),
          explain: `${rName} Minor13 (no5, 7) ตัด 5th (${n5}) และ ♭7th (${nb7}) ออก เหลือ 1–♭3–9–11–13 ให้กลิ่นอายคล้าย Minor 6/9`
        });
      }
    }
    return shuffle(out).map((q, idx) => ({ ...q, title: q.title.replace(/^ข้อที่ \d+:/, `ข้อที่ ${idx + 1}:`) }));
  }

  // 14. SCALE MOVEMENT & CHORDS (12 คีย์, 10 ข้อ — Major/Minor ขาขึ้น-ขาลง, IV, IV7d, คืนเสียง Leading Note)
  function genScaleMoveQuiz(count) {
    const majKeys = shuffle(ALL_12_MAJOR_KEYS);
    const minKeys = shuffle(ALL_12_MINOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const kmaj = majKeys[i % majKeys.length];
      const kmin = minKeys[i % minKeys.length];
      const majScale = buildMajorScale(kmaj, 4);
      const minNat = buildMinorScale(kmin, 4, false);
      const minHarm = buildMinorScale(kmin, 4, true);
      const minMel = spellFromRoot(kmin.root, kmin.alter, 4, [0,2,3,5,7,9,11], [0,1,2,3,4,5,6]);
      const qMode = i % 10;

      if (qMode === 0) {
        const chords = [
          buildSATBChord(majScale, 0, { roman: 'I' }),
          buildSATBChord(majScale, 4, { roman: 'V' }),
          buildSATBChord(majScale, 0, { roman: 'I' }),
          buildSATBChord(majScale, 3, { inv: 1, roman: 'IVb' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: kmaj.keyKey, keyLabel: kmaj.label,
          badge: 'หมวด 1: Major Ascending',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${kmaj.label} เมื่อแนวทำนองเคลื่อนที่เป็นบันไดเสียงขาขึ้น คอร์ดประสานมักสลับระหว่างคอร์ดใด?`,
          subMobile: `${kmaj.label} | บันไดเสียงขาขึ้น`,
          desc: `สังเกตทางเดินคอร์ดรองรับบันไดเสียงขาขึ้นในคีย์ ${kmaj.label}`,
          chords,
          answer: 'I กับ V หรือ I กับ IV',
          options: shuffle([
            { key: 'I กับ V หรือ I กับ IV', label: 'I กับ V หรือ I กับ IV' },
            { key: 'iii กับ vi เท่านั้น', label: 'iii กับ vi เท่านั้น' },
            { key: 'ii° กับ vii° เท่านั้น', label: 'ii° กับ vii° เท่านั้น' },
            { key: 'III+ กับ VI', label: 'III+ กับ VI' }
          ]),
          explain: 'ในคีย์ Major บันไดเสียงขาขึ้นมักใช้คอร์ดสลับกันระหว่าง I กับ V หรือ I กับ IV (รวมถึงรูปพลิกกลับ เช่น IVb)'
        });
      } else if (qMode === 1) {
        const chords = [
          buildSATBChord(majScale, 0, { roman: 'I' }),
          buildSATBChord(majScale, 2, { roman: 'iii' }),
          buildSATBChord(majScale, 5, { roman: 'vi' }),
          buildSATBChord(majScale, 3, { roman: 'IV' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: kmaj.keyKey, keyLabel: kmaj.label,
          badge: 'หมวด 1: Major Descending',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${kmaj.label} เมื่อแนวทำนองเคลื่อนที่เป็นบันไดเสียงขาลง บางครั้งนิยมเลือกใช้คอร์ดใดเข้ามาประสาน?`,
          subMobile: `${kmaj.label} | บันไดเสียงขาลง`,
          desc: `ทางเดินคอร์ดรองรับบันไดเสียงขาลงในคีย์ ${kmaj.label}`,
          chords,
          answer: 'iii และ vi',
          options: shuffle([
            { key: 'iii และ vi', label: 'iii และ vi' },
            { key: 'IV⁷d และ III+', label: 'IV⁷d และ III+' },
            { key: 'vii°⁷ และ V⁷/V', label: 'vii°⁷ และ V⁷/V' },
            { key: 'iv และ VII', label: 'iv และ VII' }
          ]),
          explain: 'บันไดเสียงขาลงในคีย์ Major บางครั้งนิยมเลือกใช้คอร์ด iii และ vi เพื่อรองรับแนวโน้ตให้กลมกลืน'
        });
      } else if (qMode === 2) {
        const chords = [
          buildSATBChord(majScale, 1, { inv: 1, roman: 'iib' }),
          buildSATBChord(majScale, 0, { inv: 2, roman: 'Ic' }),
          buildSATBChord(majScale, 4, { roman: 'V' }),
          buildSATBChord(majScale, 0, { roman: 'I' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: kmaj.keyKey, keyLabel: kmaj.label,
          badge: 'หมวด 1: Major Cadence',
          title: `ข้อที่ ${i + 1}: รูปแบบ Cadence มาตรฐานในคีย์ ${kmaj.label} สำหรับแนวขาลง และแนวขาขึ้น ตามลำดับคือข้อใด?`,
          subMobile: `${kmaj.label} | Cadence ขาลง vs ขาขึ้น`,
          desc: 'สังเกตทางเดินคอร์ดจบประโยค iib – Ic – V – I บน Grand Staff',
          chords,
          answer: 'ขาลง: iib–Ic–V–I | ขาขึ้น: IV–V–I',
          options: shuffle([
            { key: 'ขาลง: iib–Ic–V–I | ขาขึ้น: IV–V–I', label: 'ขาลง: iib–Ic–V–I | ขาขึ้น: IV–V–I' },
            { key: 'ขาลง: IV–V–I | ขาขึ้น: iib–Ic–V–I', label: 'ขาลง: IV–V–I | ขาขึ้น: iib–Ic–V–I' },
            { key: 'ขาลง: V–vi | ขาขึ้น: IV–I', label: 'ขาลง: V–vi | ขาขึ้น: IV–I' },
            { key: 'ขาลง: iii–vi | ขาขึ้น: ii–IV', label: 'ขาลง: iii–vi | ขาขึ้น: ii–IV' }
          ]),
          explain: 'Cadence มาตรฐานในคีย์ Major ใช้ iib – Ic – V – I สำหรับแนวขาลง และ IV – V – I สำหรับแนวขาขึ้น'
        });
      } else if (qMode === 3) {
        const n6 = formatNote(minNat[5], false);
        const n7s = formatNote(minHarm[6], false);
        out.push({
          kind: 'mcq', renderType: 'scale', keyLabel: kmin.label,
          badge: 'หมวด 2: Minor Ascending',
          title: `ข้อที่ ${i + 1}: เหตุใดแนวทำนองในคีย์ ${kmin.label} จึงนิยมใช้ Melodic Minor แทน Harmonic Minor?`,
          subMobile: `หลีกเลี่ยงคู่เสียง ${n6} → ${n7s}`,
          desc: `สังเกตขั้นคู่ระหว่างขั้นที่ 6 (${n6}) กับขั้นที่ 7 (${n7s}) ใน Harmonic Minor`,
          notes: [...minHarm, { ...minHarm[0], octave: minHarm[0].octave + 1 }],
          halfSteps: [1, 4, 6],
          answer: 'หลีกเลี่ยง Augmented 2nd ระหว่างขั้นที่ 6–7',
          options: shuffle([
            { key: 'หลีกเลี่ยง Augmented 2nd ระหว่างขั้นที่ 6–7', label: 'หลีกเลี่ยง Augmented 2nd ระหว่างขั้นที่ 6–7' },
            { key: 'Harmonic Minor ไม่มี Leading Note', label: 'Harmonic Minor ไม่มี Leading Note' },
            { key: 'Harmonic Minor ใช้ได้เฉพาะแนวเบส', label: 'Harmonic Minor ใช้ได้เฉพาะแนวเบส' },
            { key: 'Melodic Minor ไม่มีเครื่องหมายแปลงเสียง', label: 'Melodic Minor ไม่มีเครื่องหมายแปลงเสียง' }
          ]),
          explain: `Harmonic Minor มีขั้นคู่ Augmented 2nd ระหว่างขั้นที่ 6 (${n6}) และ 7 (${n7s}) ซึ่งร้องและเล่นยาก จึงนิยมใช้ Melodic Minor แทน`
        });
      } else if (qMode === 4) {
        const cIvName = `${formatNote(minMel[3], false)} Major`;
        const chords = [
          buildSATBChord(minMel, 0, { inv: 1, roman: 'ib' }),
          buildSATBChord(minMel, 3, { roman: 'IV' }),
          buildSATBChord(minMel, 4, { is7th: true, roman: 'V⁷' }),
          buildSATBChord(minMel, 0, { roman: 'i' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: kmin.keyKey, keyLabel: kmin.label,
          badge: 'หมวด 2: iv ➔ IV (Major)',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${kmin.label} เมื่อแนวทำนองเคลื่อนที่ตาม Ascending Melodic Minor เรามักประสานโน้ตขั้นที่ 6 ด้วยคอร์ดใด?`,
          subMobile: `${kmin.label} | ib – IV – V⁷ – i`,
          desc: `ขั้นที่ 6 ถูกยกขึ้นครึ่งเสียง ทำให้คอร์ดขั้นที่ 4 เปลี่ยนเป็น ${cIvName}`,
          chords,
          answer: 'ปรับคอร์ด iv เป็น IV (Major)',
          options: shuffle([
            { key: 'ปรับคอร์ด iv เป็น IV (Major)', label: 'ปรับคอร์ด iv เป็น IV (Major)' },
            { key: 'ใช้คอร์ด VI (Major) เสมอ', label: 'ใช้คอร์ด VI (Major) เสมอ' },
            { key: 'ใช้คอร์ด III (Relative Major)', label: 'ใช้คอร์ด III (Relative Major)' },
            { key: 'ใช้คอร์ด v (Minor Dominant)', label: 'ใช้คอร์ด v (Minor Dominant)' }
          ]),
          explain: `เมื่อยกขั้นที่ 6 ขึ้นใน Ascending Melodic Minor ของคีย์ ${kmin.label} จึงนิยมปรับคอร์ด iv ให้เป็น IV (${cIvName})`
        });
      } else if (qMode === 5) {
        const ivRoot = formatNote(minMel[3], false);
        const iv7th = formatNote(minMel[2], false);
        const chords = [
          buildSATBChord(minMel, 0, { inv: 1, roman: 'ib' }),
          buildSATBChord(minMel, 3, { is7th: true, inv: 3, roman: 'IV⁷d' }),
          buildSATBChord(minMel, 6, { inv: 1, roman: 'vii°b' }),
          buildSATBChord(minMel, 0, { roman: 'i' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: kmin.keyKey, keyLabel: kmin.label,
          badge: 'หมวด 2: คอร์ด IV⁷d',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${kmin.label} คอร์ด IV⁷d (พลิกกลับครั้งที่ 3 ของ ${ivRoot}7) มีโน้ตตัวใดอยู่ที่แนวเบส?`,
          subMobile: `${kmin.label} | IV⁷d (พลิกกลับครั้งที่ 3)`,
          desc: `สัญลักษณ์ 'd' หมายถึงพลิกกลับครั้งที่ 3 (4/2) ของคอร์ด ${ivRoot}7`,
          chords,
          answer: `โน้ต ${iv7th} (ตัวที่ 7 ของคอร์ด IV⁷)`,
          options: shuffle([
            { key: `โน้ต ${iv7th} (ตัวที่ 7 ของคอร์ด IV⁷)`, label: `โน้ต ${iv7th} (ตัวที่ 7 ของคอร์ด IV⁷)` },
            { key: `โน้ต ${ivRoot} (Root ของคอร์ด IV⁷)`, label: `โน้ต ${ivRoot} (Root ของคอร์ด IV⁷)` },
            { key: `โน้ต ${formatNote(minMel[5], false)} (3rd ของคอร์ด IV⁷)`, label: `โน้ต ${formatNote(minMel[5], false)} (3rd ของคอร์ด IV⁷)` },
            { key: `โน้ต ${formatNote(minMel[0], false)} (5th ของคอร์ด IV⁷)`, label: `โน้ต ${formatNote(minMel[0], false)} (5th ของคอร์ด IV⁷)` }
          ]),
          explain: `สัญลักษณ์ 'd' คือพลิกกลับครั้งที่ 3 (4/2) จึงวางโน้ตตัวที่ 7 (${iv7th}) ไว้ที่แนวเบสต่อเนื่องจาก ib`
        });
      } else if (qMode === 6) {
        out.push({
          kind: 'mcq', renderType: 'scale', keyLabel: kmin.label,
          badge: 'หมวด 3: Minor Descending',
          title: `ข้อที่ ${i + 1}: เมื่อบันไดเสียง Melodic Minor ของคีย์ ${kmin.label} เคลื่อนที่ "ขาลง" โน้ตตัวที่ 7 และ 6 มีลักษณะอย่างไร?`,
          subMobile: `${kmin.label} | Descending Melodic Minor`,
          desc: 'สังเกตโน้ตขั้นที่ 7 และ 6 เมื่อไล่เสียงลง',
          notes: [...minNat, { ...minNat[0], octave: minNat[0].octave + 1 }],
          halfSteps: [1, 4],
          answer: 'Minor 7th และ Minor 6th (เหมือน Natural Minor)',
          options: shuffle([
            { key: 'Minor 7th และ Minor 6th (เหมือน Natural Minor)', label: 'Minor 7th และ Minor 6th (เหมือน Natural Minor)' },
            { key: 'Major 7th และ Major 6th (ยกเสียงทั้งคู่)', label: 'Major 7th และ Major 6th (ยกเสียงทั้งคู่)' },
            { key: 'Augmented 6th และ Diminished 7th', label: 'Augmented 6th และ Diminished 7th' },
            { key: 'Perfect 5th และ Augmented 4th', label: 'Perfect 5th และ Augmented 4th' }
          ]),
          explain: 'Melodic Minor ขาลงจะคืนค่าขั้นที่ 7 และ 6 ให้เป็น Minor 7th และ Minor 6th เหมือน Natural Minor'
        });
      } else if (qMode === 7) {
        const ltName = formatNote(minHarm[6], false);
        const chords = [
          buildSATBChord(minNat, 0, { roman: 'i' }),
          buildSATBChord(minNat, 2, { roman: 'III' }),
          buildSATBChord(minNat, 3, { roman: 'iv' }),
          buildSATBChord(minHarm, 4, { roman: `V (${ltName})` })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: kmin.keyKey, keyLabel: kmin.label,
          badge: 'หมวด 3: คืนเสียง Leading Note',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${kmin.label} หลังผ่านคอร์ด III ในบันไดเสียงขาลง ควรทำอย่างไรเพื่อตอกย้ำคีย์หลัก?`,
          subMobile: `${kmin.label} | i – III – iv – V`,
          desc: `สังเกตคอร์ด V ที่นำโน้ต ${ltName} กลับเข้ามา`,
          chords,
          answer: `นำ Leading Note (${ltName}) กลับมาให้เร็วที่สุด`,
          options: shuffle([
            { key: `นำ Leading Note (${ltName}) กลับมาให้เร็วที่สุด`, label: `นำ Leading Note (${ltName}) กลับมาให้เร็วที่สุด` },
            { key: 'คงโน้ตตัวที่ 7 แบบไมเนอร์ไว้จนจบเพลง', label: 'คงโน้ตตัวที่ 7 แบบไมเนอร์ไว้จนจบเพลง' },
            { key: 'เปลี่ยนคอร์ด V เป็นคอร์ด v เสมอ', label: 'เปลี่ยนคอร์ด V เป็นคอร์ด v เสมอ' },
            { key: 'จบเพลงด้วยคอร์ด III ทันที', label: 'จบเพลงด้วยคอร์ด III ทันที' }
          ]),
          explain: `หลังใช้โน้ตตัวที่ 7 แบบไมเนอร์ในคอร์ด III ควรนำ Leading Note (${ltName}) กลับมาในคอร์ด V ให้เร็วที่สุดเพื่อย้ำคีย์ ${kmin.label}`
        });
      } else if (qMode === 8) {
        const chords = [
          buildSATBChord(minMel, 3, { roman: 'IV' }),
          buildSATBChord(minMel, 5, { roman: 'vi°' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: kmin.keyKey, keyLabel: kmin.label,
          badge: 'หมวด 4: คอร์ดใน Melodic Minor',
          title: `ข้อที่ ${i + 1}: ใน Ascending Melodic Minor คอร์ด Triad บนขั้นที่ 4 และขั้นที่ 6 มีคุณภาพเป็นอย่างไร?`,
          subMobile: `${kmin.label} | ขั้นที่ 4 และขั้นที่ 6`,
          desc: 'ทบทวนตารางเปรียบเทียบคอร์ด Triad ในบันไดเสียง Minor ทั้ง 3 รูปแบบ',
          chords,
          answer: 'ขั้นที่ 4 = Major (IV), ขั้นที่ 6 = Diminished (vi°)',
          options: shuffle([
            { key: 'ขั้นที่ 4 = Major (IV), ขั้นที่ 6 = Diminished (vi°)', label: 'ขั้นที่ 4 = Major (IV), ขั้นที่ 6 = Diminished (vi°)' },
            { key: 'ขั้นที่ 4 = Minor (iv), ขั้นที่ 6 = Major (VI)', label: 'ขั้นที่ 4 = Minor (iv), ขั้นที่ 6 = Major (VI)' },
            { key: 'ขั้นที่ 4 = Augmented, ขั้นที่ 6 = Minor', label: 'ขั้นที่ 4 = Augmented, ขั้นที่ 6 = Minor' },
            { key: 'ขั้นที่ 4 = Diminished, ขั้นที่ 6 = Major', label: 'ขั้นที่ 4 = Diminished, ขั้นที่ 6 = Major' }
          ]),
          explain: 'การยกเสียงขั้นที่ 6 และ 7 ใน Ascending Melodic Minor ทำให้ขั้นที่ 4 เป็น Major (IV) และขั้นที่ 6 เป็น Diminished (vi°)'
        });
      } else {
        const chords = [
          buildSATBChord(minNat, 4, { roman: 'v (Nat)' }),
          buildSATBChord(minHarm, 4, { roman: 'V (Harm/Mel)' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: kmin.keyKey, keyLabel: kmin.label,
          badge: 'หมวด 4: เปรียบเทียบคอร์ดขั้นที่ 5',
          title: `ข้อที่ ${i + 1}: คอร์ดขั้นที่ 5 ในคีย์ ${kmin.label} ทั้ง 3 รูปแบบบันไดเสียง Minor ต่างกันอย่างไร?`,
          subMobile: `${kmin.label} | Natural vs Harmonic vs Melodic`,
          desc: 'เปรียบเทียบคอร์ด v และ V ในบันไดเสียง Minor ทั้ง 3 แบบ',
          chords,
          answer: 'Natural = v (Minor) | Harmonic & Melodic ขาขึ้น = V (Major)',
          options: shuffle([
            { key: 'Natural = v (Minor) | Harmonic & Melodic ขาขึ้น = V (Major)', label: 'Natural = v (Minor) | Harmonic & Melodic ขาขึ้น = V (Major)' },
            { key: 'ทั้ง 3 รูปแบบเป็น V (Major) เหมือนกันหมด', label: 'ทั้ง 3 รูปแบบเป็น V (Major) เหมือนกันหมด' },
            { key: 'Natural และ Harmonic เป็น v | Melodic เป็น V', label: 'Natural และ Harmonic เป็น v | Melodic เป็น V' },
            { key: 'Harmonic Minor เป็น v° (Diminished)', label: 'Harmonic Minor เป็น v° (Diminished)' }
          ]),
          explain: 'Natural Minor ไม่มี Leading Note ขั้นที่ 5 จึงเป็น v (Minor) ส่วน Harmonic และ Ascending Melodic Minor มี Leading Note ทำให้เป็น V (Major)'
        });
      }
    }
    return shuffle(out).map((q, idx) => ({ ...q, title: q.title.replace(/^ข้อที่ \d+:/, `ข้อที่ ${idx + 1}:`) }));
  }

  // 15. NON-CHORD TONES (12 คีย์, 10 ข้อ — ครบทั้ง 8 ประเภท + 4-3/7-6/9-8/2-3 Suspension + Cambiata)
  function genNctQuiz(count) {
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const scale = buildMajorScale(k, 4);
      const qMode = i % 10;
      const cI = buildSATBChord(scale, 0, { roman: 'I' });
      const cV6 = buildSATBChord(scale, 4, { inv: 1, roman: 'V⁶' });
      const cV = buildSATBChord(scale, 4, { roman: 'V' });

      if (qMode === 0) {
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'หมวด 1: พื้นฐาน N.C.T.',
          title: `ข้อที่ ${i + 1}: สัญลักษณ์ 'CT' และ 'N.C.T.' ในการวิเคราะห์ประสานเสียงหมายถึงอะไร?`,
          subMobile: 'ความหมายของ CT และ N.C.T.',
          desc: 'ทบทวนคำศัพท์พื้นฐานของการวิเคราะห์โน้ตนอกคอร์ด',
          chords: [cI, cV6, cI],
          answer: 'CT = โน้ตในคอร์ด | N.C.T. = โน้ตนอกคอร์ด',
          options: shuffle([
            { key: 'CT = โน้ตในคอร์ด | N.C.T. = โน้ตนอกคอร์ด', label: 'CT = โน้ตในคอร์ด | N.C.T. = โน้ตนอกคอร์ด' },
            { key: 'CT = โน้ตร่วม | N.C.T. = โน้ตคอร์ดใหม่', label: 'CT = โน้ตร่วม | N.C.T. = โน้ตคอร์ดใหม่' },
            { key: 'CT = โน้ตแปลงเสียง | N.C.T. = โน้ตปกติ', label: 'CT = โน้ตแปลงเสียง | N.C.T. = โน้ตปกติ' },
            { key: 'CT = โน้ตจุดพัก | N.C.T. = โน้ตข้างเคียง', label: 'CT = โน้ตจุดพัก | N.C.T. = โน้ตข้างเคียง' }
          ]),
          explain: 'CT ย่อมาจาก Chord Tone (โน้ตในคอร์ด) และ N.C.T. ย่อมาจาก Non-Chord Tone (โน้ตนอกคอร์ด)'
        });
      } else if (qMode === 1) {
        const notes = [scale[0], scale[1], scale[2]];
        out.push({
          kind: 'mcq', renderType: 'scale', keyLabel: k.label,
          badge: 'หมวด 2: Passing Tone (PT)',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} โน้ตนอกคอร์ดจังหวะเบาที่เดินเป็นขั้นในทิศทางเดียวกัน (${formatNote(scale[0], false)}➔${formatNote(scale[1], false)}➔${formatNote(scale[2], false)}) คืออะไร?`,
          subMobile: 'Weak Beat | Step ทิศทางเดียวกัน',
          desc: 'ลำดับการเกิด CT – PT – CT ระหว่างโน้ตในคอร์ด 2 ตัวที่ต่างกัน',
          notes,
          halfSteps: [],
          answer: 'Passing Tone (PT)',
          options: shuffle([
            { key: 'Passing Tone (PT)', label: 'Passing Tone (PT)' },
            { key: 'Neighbor Tone (N)', label: 'Neighbor Tone (N)' },
            { key: 'Appoggiatura (App)', label: 'Appoggiatura (App)' },
            { key: 'Escape Tone (E)', label: 'Escape Tone (E)' }
          ]),
          explain: 'Passing Tone (PT) เกิดในจังหวะเบา เคลื่อนที่เป็นขั้น (Step) ในทิศทางเดียวกันระหว่าง CT 2 ตัวที่ต่างกัน'
        });
      } else if (qMode === 2) {
        const notes = [scale[2], scale[1], scale[2]];
        out.push({
          kind: 'mcq', renderType: 'scale', keyLabel: k.label,
          badge: 'หมวด 2: Neighbor Tone (N)',
          title: `ข้อที่ ${i + 1}: โน้ตที่ก้าวเป็นขั้นออกจาก CT แล้วกลับมาหาโน้ตตัวเดิม (${formatNote(scale[2], false)}➔${formatNote(scale[1], false)}➔${formatNote(scale[2], false)}) เรียกว่าอะไร?`,
          subMobile: 'CT – N – CT (ตัวเดิม)',
          desc: 'มีทั้งแบบ Upper Neighbor (ก้าวขึ้น) และ Lower Neighbor (ก้าวลง)',
          notes,
          halfSteps: [],
          answer: 'Neighbor Tone (N)',
          options: shuffle([
            { key: 'Neighbor Tone (N)', label: 'Neighbor Tone (N)' },
            { key: 'Passing Tone (PT)', label: 'Passing Tone (PT)' },
            { key: 'Anticipation (Ant)', label: 'Anticipation (Ant)' },
            { key: 'Pedal Point (P)', label: 'Pedal Point (P)' }
          ]),
          explain: 'Neighbor Tone (N) อยู่ระหว่าง CT ตัวเดิม ก้าวขึ้นหรือลงเป็นขั้นแล้วกลับมาหาตัวเดิม'
        });
      } else if (qMode === 3) {
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'หมวด 3: Suspension vs Retardation',
          title: `ข้อที่ ${i + 1}: ข้อใดเปรียบเทียบความแตกต่างระหว่าง 'Suspension (S)' และ 'Retardation (R)' ได้ถูกต้อง?`,
          subMobile: 'Strong Beat | ทิศทางการเกลา',
          desc: 'ทั้งคู่เตรียมเสียงเดิมและตกในจังหวะหนัก ต่างกันที่ทิศทางการคลี่คลาย',
          chords: [cI, cV, cI],
          answer: 'Suspension เกลาลง | Retardation เกลาขึ้น',
          options: shuffle([
            { key: 'Suspension เกลาลง | Retardation เกลาขึ้น', label: 'Suspension เกลาลง | Retardation เกลาขึ้น' },
            { key: 'Suspension เกลาขึ้น | Retardation เกลาลง', label: 'Suspension เกลาขึ้น | Retardation เกลาลง' },
            { key: 'Suspension จังหวะเบา | Retardation จังหวะหนัก', label: 'Suspension จังหวะเบา | Retardation จังหวะหนัก' },
            { key: 'Suspension กระโดดเข้าหา | Retardation เดินเป็นขั้น', label: 'Suspension กระโดดเข้าหา | Retardation เดินเป็นขั้น' }
          ]),
          explain: 'ทั้ง Suspension และ Retardation เกิดในจังหวะหนักโดยค้างเสียงมาจากคอร์ดก่อน แต่ Suspension เกลาลง ส่วน Retardation เกลาขึ้น'
        });
      } else if (qMode === 4) {
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'หมวด 3: องค์ประกอบ Suspension',
          title: `ข้อที่ ${i + 1}: ในคอร์ด 4–3 Suspension ของคีย์ ${k.label} ขั้นตอนทั้ง 3 ส่วนเรียงลำดับอย่างไร?`,
          subMobile: 'Preparation ➔ Suspension ➔ Resolution',
          desc: 'โครงสร้างมาตรฐานของ Suspension (4–3, 7–6, 9–8, 2–3)',
          chords: [cI, cV, cI],
          answer: 'Preparation ➔ Suspension ➔ Resolution',
          options: shuffle([
            { key: 'Preparation ➔ Suspension ➔ Resolution', label: 'Preparation ➔ Suspension ➔ Resolution' },
            { key: 'Leap ➔ Appoggiatura ➔ Step', label: 'Leap ➔ Appoggiatura ➔ Step' },
            { key: 'Resolution ➔ Preparation ➔ Suspension', label: 'Resolution ➔ Preparation ➔ Suspension' },
            { key: 'Anticipation ➔ Pedal Point ➔ Cadence', label: 'Anticipation ➔ Pedal Point ➔ Cadence' }
          ]),
          explain: 'Suspension ประกอบด้วย 3 ขั้นเสมอ: 1) Preparation (เตรียมเสียงเดิม) ➔ 2) Suspension (ค้างเสียงกัดจังหวะหนัก) ➔ 3) Resolution (เกลาลงเป็นขั้น)'
        });
      } else if (qMode === 5) {
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'หมวด 3: 2–3 Bass Suspension',
          title: `ข้อที่ ${i + 1}: Suspension รูปแบบใดต่อไปนี้ที่เกิดขึ้นใน "แนวเบส (Bass Suspension)"?`,
          subMobile: '4–3, 7–6, 9–8 vs 2–3',
          desc: 'แยกประเภท Suspension ที่เกิดในแนวเสียงบนกับแนวเสียงล่างสุด',
          chords: [cI, cV6, cI],
          answer: '2–3 Suspension',
          options: shuffle([
            { key: '2–3 Suspension', label: '2–3 Suspension' },
            { key: '4–3 Suspension', label: '4–3 Suspension' },
            { key: '7–6 Suspension', label: '7–6 Suspension' },
            { key: '9–8 Suspension', label: '9–8 Suspension' }
          ]),
          explain: '2–3 Suspension เกิดในแนวเบส (เบสค้างเสียงเกิดคู่ 2 กับแนวบน แล้วเบสเกลาลงเป็นคู่ 3) ส่วน 4–3, 7–6, 9–8 เกิดในแนวเสียงบน'
        });
      } else if (qMode === 6) {
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'หมวด 3: Appoggiatura (App)',
          title: `ข้อที่ ${i + 1}: โน้ตนอกคอร์ดจังหวะหนักที่มาจากการ "กระโดด (Leap)" แล้วเกลาเป็น "ขั้น (Step)" ในทิศตรงกันข้ามคืออะไร?`,
          subMobile: 'Strong Beat | Leap ➔ Step',
          desc: 'รูปแบบการเคลื่อนโน้ต กระโดดเข้าหาแล้วก้าวออกตรงข้าม',
          chords: [cI, cV6, cI],
          answer: 'Appoggiatura (App)',
          options: shuffle([
            { key: 'Appoggiatura (App)', label: 'Appoggiatura (App)' },
            { key: 'Escape Tone (E)', label: 'Escape Tone (E)' },
            { key: 'Anticipation (Ant)', label: 'Anticipation (Ant)' },
            { key: 'Pedal Point (P)', label: 'Pedal Point (P)' }
          ]),
          explain: 'Appoggiatura (App) ตกจังหวะหนัก มีการเคลื่อนที่แบบ กระโดด (Leap) ➔ ขั้น (Step) ในทิศทางตรงกันข้าม'
        });
      } else if (qMode === 7) {
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'หมวด 2: Escape Tone (E)',
          title: `ข้อที่ ${i + 1}: โน้ตนอกคอร์ดจังหวะเบาที่เข้าหาด้วย "ขั้น (Step)" แล้ว "กระโดด (Leap)" ออกในทิศตรงกันข้ามคืออะไร?`,
          subMobile: 'Weak Beat | Step ➔ Leap',
          desc: 'ตรงกันข้ามกับ Appoggiatura ทุกประการ',
          chords: [cI, cV6, cI],
          answer: 'Escape Tone (E)',
          options: shuffle([
            { key: 'Escape Tone (E)', label: 'Escape Tone (E)' },
            { key: 'Appoggiatura (App)', label: 'Appoggiatura (App)' },
            { key: 'Retardation (R)', label: 'Retardation (R)' },
            { key: 'Pedal Point (P)', label: 'Pedal Point (P)' }
          ]),
          explain: 'Escape Tone (E) เกิดในจังหวะเบา เข้าหาด้วยขั้น (Step) แล้วกระโดด (Leap) ออกในทิศทางตรงกันข้าม'
        });
      } else if (qMode === 8) {
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'หมวด 2: Anticipation (Ant)',
          title: `ข้อที่ ${i + 1}: โน้ตที่ก้าวเป็นขั้นมาก่อนล่วงหน้าในจังหวะเบาเพื่อเป็นสมาชิกของคอร์ดถัดไปก่อนคอร์ดจะเปลี่ยนคืออะไร?`,
          subMobile: 'Weak Beat | CT มาก่อนล่วงหน้า',
          desc: 'ลำดับการเกิด CT – CT (มาก่อน)',
          chords: [cI, cV6, cI],
          answer: 'Anticipation (Ant)',
          options: shuffle([
            { key: 'Anticipation (Ant)', label: 'Anticipation (Ant)' },
            { key: 'Suspension (S)', label: 'Suspension (S)' },
            { key: 'Cambiata', label: 'Cambiata' },
            { key: 'Passing Tone (PT)', label: 'Passing Tone (PT)' }
          ]),
          explain: 'Anticipation (Ant) คือโน้ต CT ที่มาก่อนล่วงหน้าในจังหวะเบาก่อนคอร์ดถัดไปจะเปลี่ยนตามมา'
        });
      } else {
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'หมวด 3 & 4: Pedal Point & Cambiata',
          title: `ข้อที่ ${i + 1}: การไม่เปลี่ยนโน้ตในแนวเบส (ยืนเสียง Tonic/Dominant เดิม) แม้คอร์ดด้านบนจะเปลี่ยนไปแล้วเรียกว่าอะไร?`,
          subMobile: 'ยืนเสียงเดิมในแนวเบส',
          desc: 'ลำดับการเกิด CT – P – CT',
          chords: [cI, cV6, cI],
          answer: 'Pedal Point (P)',
          options: shuffle([
            { key: 'Pedal Point (P)', label: 'Pedal Point (P)' },
            { key: 'Cambiata (Changing Tones)', label: 'Cambiata (Changing Tones)' },
            { key: 'Escape Tone (E)', label: 'Escape Tone (E)' },
            { key: 'Neighbor Tone (N)', label: 'Neighbor Tone (N)' }
          ]),
          explain: 'Pedal Point (P) คือการยืนโน้ตเสียงเดิมซ้ำในแนวเบส (มักเป็น Tonic หรือ Dominant) แม้คอร์ดด้านบนจะเปลี่ยนไปแล้ว'
        });
      }
    }
    return shuffle(out).map((q, idx) => ({ ...q, title: q.title.replace(/^ข้อที่ \d+:/, `ข้อที่ ${idx + 1}:`) }));
  }

  // 16. PRE-DOMINANT (12 คีย์, 10 ข้อ)
  function genPredomQuiz(count) {
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const scale = buildMajorScale(k, 4);
      const iiName = `${formatNote(scale[1], false)}m7`;
      const ivName = `${formatNote(scale[3], false)}maj7`;
      const vName = `${formatNote(scale[4], false)}7`;
      const n3Name = formatNote(scale[2], false);
      const n2Name = formatNote(scale[1], false);
      const qMode = i % 5;

      if (qMode === 0) {
        const chords = [buildSATBChord(scale, 1, { is7th: true, roman: 'ii⁷' }), buildSATBChord(scale, 4, { is7th: true, roman: 'V⁷' }), buildSATBChord(scale, 0, { roman: 'I' })];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'Pre-dominant Function',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} คอร์ด Pre-dominant มีหน้าที่หลักทางเสียงประสานอย่างไร?`,
          subMobile: `${k.label} | หน้าที่ของ Pre-dominant`,
          desc: 'ทบทวนนิยามและตำแหน่งของคอร์ด Pre-dominant ในประโยคเพลง',
          chords,
          answer: 'วางอยู่ก่อนคอร์ด V (Dominant) เพื่อส่งเข้าจุดพัก',
          options: shuffle([
            { key: 'วางอยู่ก่อนคอร์ด V (Dominant) เพื่อส่งเข้าจุดพัก', label: 'วางอยู่ก่อนคอร์ด V (Dominant) เพื่อส่งเข้าจุดพัก' },
            { key: 'จบเพลงแทนคอร์ด Tonic (I)', label: 'จบเพลงแทนคอร์ด Tonic (I)' },
            { key: 'วางหลังคอร์ด V⁷ เพื่อยืดเวลาจบ', label: 'วางหลังคอร์ด V⁷ เพื่อยืดเวลาจบ' },
            { key: 'ใช้เฉพาะท่อนขึ้นต้นเท่านั้น', label: 'ใช้เฉพาะท่อนขึ้นต้นเท่านั้น' }
          ]),
          explain: 'Pre-dominant คือคอร์ดที่วางอยู่ก่อนคอร์ด V (Dominant) เพื่อสร้างแรงส่งจาก Tonic ไปสู่ Dominant'
        });
      } else if (qMode === 1) {
        const chords = [buildSATBChord(scale, 1, { is7th: true, roman: 'ii⁷' }), buildSATBChord(scale, 4, { is7th: true, inv: 2, roman: 'V⁴₃' })];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'Diatonic Pre-dominant',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} คอร์ด Pre-dominant หลักคือ ${iiName} (ii⁷) สามารถใช้คอร์ดใดแทนได้?`,
          subMobile: `${k.label} | ${iiName} ➔ ${vName}`,
          desc: `หาคอร์ด Diatonic ที่มีโน้ตร่วมกับ ${iiName} ถึง 3 ตัว`,
          chords,
          answer: `${ivName} (IVmaj7)`,
          options: shuffle([
            { key: `${ivName} (IVmaj7)`, label: `${ivName} (IVmaj7)` },
            { key: `${formatNote(scale[2], false)}m7 (iii7)`, label: `${formatNote(scale[2], false)}m7 (iii7)` },
            { key: `${vName} (V7)`, label: `${vName} (V7)` },
            { key: `${formatNote(scale[6], false)}ø7 (viiø7)`, label: `${formatNote(scale[6], false)}ø7 (viiø7)` }
          ]),
          explain: `ในคีย์ ${k.label} คอร์ด ${ivName} (IVmaj7) มีโน้ตร่วมกับ ${iiName} (ii⁷) ถึง 3 ตัว จึงแทนกันในตำแหน่ง Pre-dominant ได้ดี`
        });
      } else if (qMode === 2) {
        const chords = [buildSATBChord(scale, 3, { is7th: true, inv: 3, roman: 'IV⁴₂' }), buildSATBChord(scale, 4, { is7th: true, inv: 2, roman: 'V⁴₃' })];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'Bass Motion IV⁴₂ ➔ V⁴₃',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} เมื่อเคลื่อนจาก ${ivName} (IV⁴₂) ไปสู่ ${vName} (V⁴₃) แนวเบสเคลื่อนที่อย่างไร?`,
          subMobile: `${k.label} | เบส ${n3Name} ➔ ${n2Name}`,
          desc: 'สังเกตแนวเบสของ IV⁴₂ (โน้ตที่ 7 อยู่เบส) เคลื่อนเข้าสู่ V⁴₃',
          chords,
          answer: `เบสลงเป็นขั้นจาก ${n3Name} สู่ ${n2Name}`,
          options: shuffle([
            { key: `เบสลงเป็นขั้นจาก ${n3Name} สู่ ${n2Name}`, label: `เบสลงเป็นขั้นจาก ${n3Name} สู่ ${n2Name}` },
            { key: `เบสกระโดดขึ้นคู่ 5`, label: `เบสกระโดดขึ้นคู่ 5` },
            { key: `เบสค้างอยู่ที่ ${formatNote(scale[4], false)}`, label: `เบสค้างอยู่ที่ ${formatNote(scale[4], false)}` },
            { key: `เบสเคลื่อนขึ้นครึ่งเสียง`, label: `เบสเคลื่อนขึ้นครึ่งเสียง` }
          ]),
          explain: `IV⁴₂ มีตัวที่ 7 (${n3Name}) อยู่เบส จึงเคลื่อนลงเป็นขั้นสู่โน้ตที่ 5 ของ V⁷ (${n2Name}) ในคอร์ด V⁴₃ อย่างราบรื่น`
        });
      } else if (qMode === 3) {
        const chords = [buildSATBChord(scale, 1, { roman: 'ii' }), buildSATBChord(scale, 4, { roman: 'V' }), buildSATBChord(scale, 0, { roman: 'I' })];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'Harmonic Progression',
          title: `ข้อที่ ${i + 1}: ลำดับหน้าที่ทางเสียงประสาน (Harmonic Function) มาตรฐานก่อนจบประโยคเพลงคือข้อใด?`,
          subMobile: 'Tonic ➔ Pre-dominant ➔ Dominant ➔ Tonic',
          desc: 'โครงสร้างมาตรฐาน T – PD – D – T',
          chords,
          answer: 'Tonic ➔ Pre-dominant ➔ Dominant ➔ Tonic',
          options: shuffle([
            { key: 'Tonic ➔ Pre-dominant ➔ Dominant ➔ Tonic', label: 'Tonic ➔ Pre-dominant ➔ Dominant ➔ Tonic' },
            { key: 'Dominant ➔ Pre-dominant ➔ Tonic', label: 'Dominant ➔ Pre-dominant ➔ Tonic' },
            { key: 'Pre-dominant ➔ Tonic ➔ Dominant', label: 'Pre-dominant ➔ Tonic ➔ Dominant' },
            { key: 'Tonic ➔ Dominant ➔ Pre-dominant', label: 'Tonic ➔ Dominant ➔ Pre-dominant' }
          ]),
          explain: 'วงจรฮาร์โมนีมาตรฐานคือ Tonic (I) ➔ Pre-dominant (ii/IV) ➔ Dominant (V) ➔ Tonic (I)'
        });
      } else {
        const chords = [buildSATBChord(scale, 1, { is7th: true, roman: 'ii⁷' }), buildSATBChord(scale, 4, { is7th: true, roman: 'V⁷' })];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'Chromatic Pre-dominant',
          title: `ข้อที่ ${i + 1}: นอกจาก ii และ IV แล้ว คอร์ดนอกคีย์ (Chromatic Pre-dominant) 2 กลุ่มใหญ่ที่ส่งเข้า V คือข้อใด?`,
          subMobile: 'Chromatic Pre-dominant 2 กลุ่มใหญ่',
          desc: 'คอร์ดนอกคีย์ที่เพิ่มแรงดึงดูดก่อนเข้าสู่คอร์ด V',
          chords,
          answer: 'Augmented 6th และ Neapolitan 6th (N⁶)',
          options: shuffle([
            { key: 'Augmented 6th และ Neapolitan 6th (N⁶)', label: 'Augmented 6th และ Neapolitan 6th (N⁶)' },
            { key: 'Major7 และ Minor7', label: 'Major7 และ Minor7' },
            { key: 'Plagal และ Deceptive', label: 'Plagal และ Deceptive' },
            { key: 'Passing Tone และ Neighbor Tone', label: 'Passing Tone และ Neighbor Tone' }
          ]),
          explain: 'คอร์ด Chromatic Pre-dominant ที่สำคัญที่สุด 2 กลุ่มคือ Augmented 6th Chords (It⁶, Fr⁶, Ger⁶) และ Neapolitan 6th (N⁶)'
        });
      }
    }
    return shuffle(out).map((q, idx) => ({ ...q, title: q.title.replace(/^ข้อที่ \d+:/, `ข้อที่ ${idx + 1}:`) }));
  }

  // 17. AUGMENTED 6TH CHORDS (12 คีย์, 10 ข้อ)
  function genAug6Quiz(count) {
    const keys = shuffle(ALL_12_MAJOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const scale = buildMajorScale(k, 4);
      const b6 = { step: scale[5].step, alter: (scale[5].alter || 0) - 1, octave: 4 };
      const t1 = { step: scale[0].step, alter: scale[0].alter || 0, octave: 5 };
      const s4 = { step: scale[3].step, alter: (scale[3].alter || 0) + 1, octave: 5 };
      const n2 = { step: scale[1].step, alter: scale[1].alter || 0, octave: 5 };
      const b3 = { step: scale[2].step, alter: (scale[2].alter || 0) - 1, octave: 5 };
      const b6Name = formatNote(b6, false), t1Name = formatNote(t1, false), s4Name = formatNote(s4, false), n2Name = formatNote(n2, false), b3Name = formatNote(b3, false);
      const qMode = i % 5;

      if (qMode === 0) {
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: k.label,
          badge: 'Aug 6th Core Notes',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} โน้ตหลัก 3 ตัวของคอร์ด Augmented 6th ทุกชนิด (♭6 – 1 – ♯4) ได้แก่โน้ตใดบ้าง?`,
          subMobile: `${k.label} | 3 โน้ตหลัก (♭6 – 1 – ♯4)`,
          desc: '♭6 สูงกว่า V ครึ่งเสียง, Tonic (1) และ ♯4 ต่ำกว่า V ครึ่งเสียง',
          notes: [b6, t1, s4],
          answer: `${b6Name} – ${t1Name} – ${s4Name}`,
          options: shuffle([
            { key: `${b6Name} – ${t1Name} – ${s4Name}`, label: `${b6Name} – ${t1Name} – ${s4Name}` },
            { key: `${formatNote(scale[5], false)} – ${t1Name} – ${formatNote(scale[3], false)}`, label: `${formatNote(scale[5], false)} – ${t1Name} – ${formatNote(scale[3], false)}` },
            { key: `${t1Name} – ${formatNote(scale[2], false)} – ${formatNote(scale[4], false)}`, label: `${t1Name} – ${formatNote(scale[2], false)} – ${formatNote(scale[4], false)}` },
            { key: `${n2Name} – ${formatNote(scale[3], false)} – ${formatNote(scale[5], false)}`, label: `${n2Name} – ${formatNote(scale[3], false)} – ${formatNote(scale[5], false)}` }
          ]),
          explain: `ในคีย์ ${k.label} โน้ตหลัก 3 ตัวคือ ♭6 (${b6Name}), Tonic (${t1Name}) และ ♯4 (${s4Name})`
        });
      } else if (qMode === 1) {
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${k.label} • It⁶`,
          badge: 'Italian 6th (It⁶)',
          title: `ข้อที่ ${i + 1}: คอร์ด Italian 6th (It⁶) ในคีย์ ${k.label} เพิ่มโน้ตตัวใดจาก 3 โน้ตหลัก (${b6Name}–${t1Name}–${s4Name})?`,
          subMobile: `${k.label} | Italian 6th (It⁶)`,
          desc: 'จำลักษณะเด่นของ It⁶ เทียบกับ Fr⁶ และ Ger⁶',
          notes: [{ ...t1, octave: 4 }, b6, t1, s4],
          answer: `เพิ่ม Tonic (${t1Name}) — Double Tonic`,
          options: shuffle([
            { key: `เพิ่ม Tonic (${t1Name}) — Double Tonic`, label: `เพิ่ม Tonic (${t1Name}) — Double Tonic` },
            { key: `เพิ่ม Supertonic (${n2Name})`, label: `เพิ่ม Supertonic (${n2Name})` },
            { key: `เพิ่ม ♭3 (${b3Name})`, label: `เพิ่ม ♭3 (${b3Name})` },
            { key: `เพิ่ม 5th (${formatNote(scale[4], false)})`, label: `เพิ่ม 5th (${formatNote(scale[4], false)})` }
          ]),
          explain: `Italian 6th (It⁶) เพิ่มโน้ต Tonic (${t1Name}) เป็น Double Tonic ได้ ${b6Name} – ${t1Name} – ${t1Name} – ${s4Name}`
        });
      } else if (qMode === 2) {
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${k.label} • Fr⁶`,
          badge: 'French 6th (Fr⁶)',
          title: `ข้อที่ ${i + 1}: คอร์ด ${b6Name} – ${t1Name} – ${n2Name} – ${s4Name} ในคีย์ ${k.label} (เพิ่ม Supertonic ตัวที่ 2) คือชนิดใด?`,
          subMobile: `${k.label} | เพิ่มโน้ต ${n2Name} (2)`,
          desc: 'แยกชนิด Augmented 6th จากโน้ตตัวที่ 4',
          notes: [b6, t1, n2, s4],
          answer: 'French 6th (Fr⁶)',
          options: shuffle([
            { key: 'French 6th (Fr⁶)', label: 'French 6th (Fr⁶)' },
            { key: 'Italian 6th (It⁶)', label: 'Italian 6th (It⁶)' },
            { key: 'German 6th (Ger⁶)', label: 'German 6th (Ger⁶)' },
            { key: 'Neapolitan 6th (N⁶)', label: 'Neapolitan 6th (N⁶)' }
          ]),
          explain: `French 6th (Fr⁶) เพิ่มโน้ต Supertonic ตัวที่ 2 (${n2Name}) เข้าไปใน 3 โน้ตหลัก`
        });
      } else if (qMode === 3) {
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: `${k.label} • Ger⁶`,
          badge: 'German 6th (Ger⁶)',
          title: `ข้อที่ ${i + 1}: คอร์ด ${b6Name} – ${t1Name} – ${b3Name} – ${s4Name} ในคีย์ ${k.label} (เพิ่ม ♭3) คือชนิดใด?`,
          subMobile: `${k.label} | เพิ่มโน้ต ${b3Name} (♭3)`,
          desc: 'ให้เสียงเข้มข้นคล้าย Dominant 7th',
          notes: [b6, t1, b3, s4],
          answer: 'German 6th (Ger⁶)',
          options: shuffle([
            { key: 'German 6th (Ger⁶)', label: 'German 6th (Ger⁶)' },
            { key: 'French 6th (Fr⁶)', label: 'French 6th (Fr⁶)' },
            { key: 'Italian 6th (It⁶)', label: 'Italian 6th (It⁶)' },
            { key: 'ii⁴₃ (Minor 7th)', label: 'ii⁴₃ (Minor 7th)' }
          ]),
          explain: `German 6th (Ger⁶) เพิ่มโน้ต ♭3 (${b3Name}) เข้าไปใน 3 โน้ตหลัก`
        });
      } else {
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: k.label,
          badge: 'Half-step Voice Leading',
          title: `ข้อที่ ${i + 1}: เมื่อเคลื่อนเข้าสู่ V⁷ คอร์ดใดมีจำนวนโน้ตที่เคลื่อนที่ด้วยระยะครึ่งเสียงมากที่สุด (4 ตำแหน่ง)?`,
          subMobile: 'เปรียบเทียบ ii⁷, It⁶, Fr⁶, Ger⁶ ➔ V⁷',
          desc: 'ii⁷ = 1 ตำแหน่ง, It⁶/Fr⁶ = 3 ตำแหน่ง, Ger⁶ = 4 ตำแหน่ง',
          notes: [b6, t1, b3, s4],
          answer: 'German 6th (Ger⁶) — 4 ตำแหน่ง',
          options: shuffle([
            { key: 'German 6th (Ger⁶) — 4 ตำแหน่ง', label: 'German 6th (Ger⁶) — 4 ตำแหน่ง' },
            { key: 'Italian 6th (It⁶) — 3 ตำแหน่ง', label: 'Italian 6th (It⁶) — 3 ตำแหน่ง' },
            { key: 'French 6th (Fr⁶) — 3 ตำแหน่ง', label: 'French 6th (Fr⁶) — 3 ตำแหน่ง' },
            { key: 'ii⁷ (Pre-dominant ปกติ) — 1 ตำแหน่ง', label: 'ii⁷ (Pre-dominant ปกติ) — 1 ตำแหน่ง' }
          ]),
          explain: 'German 6th (Ger⁶) เคลื่อนด้วยระยะครึ่งเสียงเข้าสู่ V⁷ ครบทั้ง 4 แนว (♭6➔5, 1➔7, ♭3➔2, ♯4➔5)'
        });
      }
    }
    return shuffle(out).map((q, idx) => ({ ...q, title: q.title.replace(/^ข้อที่ \d+:/, `ข้อที่ ${idx + 1}:`) }));
  }

  // 18. NEAPOLITAN 6TH CHORD (12 คีย์ Minor, 10 ข้อ)
  function genNeapQuiz(count) {
    const keys = shuffle(ALL_12_MINOR_KEYS);
    const out = [];
    for (let i = 0; i < count; i++) {
      const k = keys[i % keys.length];
      const minNat = buildMinorScale(k, 4, false);
      const minHarm = buildMinorScale(k, 4, true);
      const b2 = { step: minNat[1].step, alter: (minNat[1].alter || 0) - 1, octave: 4 };
      const n4 = { step: minNat[3].step, alter: minNat[3].alter || 0, octave: 4 };
      const b6 = { step: minNat[5].step, alter: minNat[5].alter || 0, octave: 4 };
      const b2Name = formatNote(b2, false), n4Name = formatNote(n4, false), b6Name = formatNote(b6, false);
      const qMode = i % 5;

      if (qMode === 0) {
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: k.label,
          badge: 'Neapolitan 6th Structure',
          title: `ข้อที่ ${i + 1}: คอร์ด Neapolitan 6th (♭IIb หรือ N⁶) มีโครงสร้างทางทฤษฎีอย่างไร?`,
          subMobile: `${k.label} | โครงสร้าง ♭IIb / N⁶`,
          desc: 'ทบทวนคุณภาพและการพลิกกลับของคอร์ด Neapolitan 6th',
          notes: [n4, b6, { ...b2, octave: 5 }],
          answer: '♭II Major Triad พลิกกลับขั้นที่ 1 (First Inversion)',
          options: shuffle([
            { key: '♭II Major Triad พลิกกลับขั้นที่ 1 (First Inversion)', label: '♭II Major Triad พลิกกลับขั้นที่ 1 (First Inversion)' },
            { key: 'ii° Diminished Triad ในรูป Root Position', label: 'ii° Diminished Triad ในรูป Root Position' },
            { key: 'VI Minor Triad พลิกกลับขั้นที่ 2', label: 'VI Minor Triad พลิกกลับขั้นที่ 2' },
            { key: 'V⁷ ที่ตัด Root ออก', label: 'V⁷ ที่ตัด Root ออก' }
          ]),
          explain: 'Neapolitan 6th คือคอร์ด Major Triad บนขั้นที่ 2 ลดเสียง (♭II) ในรูปพลิกกลับขั้นที่ 1 เขียนเป็น ♭IIb หรือ N⁶'
        });
      } else if (qMode === 1) {
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: k.label,
          badge: 'Spell N⁶ in 12 Keys',
          title: `ข้อที่ ${i + 1}: ในคีย์ ${k.label} คอร์ด Neapolitan 6th (N⁶) คือคอร์ดใด และโน้ตตัวใดอยู่แนวเบส?`,
          subMobile: `${k.label} | สะกดคอร์ด N⁶`,
          desc: `ลดโน้ตขั้นที่ 2 ลงครึ่งเสียงเป็น ${b2Name} Major แล้วพลิกกลับขั้นที่ 1`,
          notes: [n4, b6, { ...b2, octave: 5 }],
          answer: `${b2Name} Major (${b2Name}–${n4Name}–${b6Name}) เบส ${n4Name}`,
          options: shuffle([
            { key: `${b2Name} Major (${b2Name}–${n4Name}–${b6Name}) เบส ${n4Name}`, label: `${b2Name} Major (${b2Name}–${n4Name}–${b6Name}) เบส ${n4Name}` },
            { key: `${formatNote(minNat[1], false)} Major เบส ${formatNote(minNat[1], false)}`, label: `${formatNote(minNat[1], false)} Major เบส ${formatNote(minNat[1], false)}` },
            { key: `${formatNote(minNat[4], false)} Major เบส ${formatNote(minNat[4], false)}`, label: `${formatNote(minNat[4], false)} Major เบส ${formatNote(minNat[4], false)}` },
            { key: `${b6Name} Major เบส ${b6Name}`, label: `${b6Name} Major เบส ${b6Name}` }
          ]),
          explain: `ในคีย์ ${k.label} ขั้นที่ 2 ลดเสียงคือ ${b2Name} ได้คอร์ด ${b2Name} Major (${b2Name}–${n4Name}–${b6Name}) พลิกกลับขั้นที่ 1 จึงมีเบสเป็น ${n4Name}`
        });
      } else if (qMode === 2) {
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: k.label,
          badge: 'Why Minor Key?',
          title: `ข้อที่ ${i + 1}: เหตุใดคอร์ด Neapolitan 6th (N⁶) จึงนิยมใช้ในคีย์ Minor มากกว่าคีย์ Major?`,
          subMobile: 'Minor ปรับเพียง 1 ตัว vs Major 2 ตัว',
          desc: 'เปรียบเทียบจำนวนโน้ตที่ต้องแปลงเสียงระหว่าง Minor และ Major',
          notes: [n4, b6, { ...b2, octave: 5 }],
          answer: 'Minor ลดเพียง Root (♭2) ตัวเดียวก็ได้ Major Triad แล้ว',
          options: shuffle([
            { key: 'Minor ลดเพียง Root (♭2) ตัวเดียวก็ได้ Major Triad แล้ว', label: 'Minor ลดเพียง Root (♭2) ตัวเดียวก็ได้ Major Triad แล้ว' },
            { key: 'Major ไม่มีโน้ตขั้นที่ 2', label: 'Major ไม่มีโน้ตขั้นที่ 2' },
            { key: 'N⁶ เป็นคอร์ด Minor Triad', label: 'N⁶ เป็นคอร์ด Minor Triad' },
            { key: 'คีย์ Minor ไม่มีคอร์ด ii°', label: 'คีย์ Minor ไม่มีคอร์ด ii°' }
          ]),
          explain: 'ในคีย์ Minor ลดเสียงเพียง Root (♭2) ตัวเดียวก็ได้ Major Triad ทันที ส่วนคีย์ Major ต้องลดทั้ง ♭2 และ ♭6 (2 ตัว)'
        });
      } else if (qMode === 3) {
        out.push({
          kind: 'mcq', renderType: 'chord', keyLabel: k.label,
          badge: '4-Part Writing Rules',
          title: `ข้อที่ ${i + 1}: ในการเขียน 4 แนวของ N⁶ คีย์ ${k.label} นิยม Double โน้ตตัวใด และโน้ต ♭2 (${b2Name}) เคลื่อนที่อย่างไร?`,
          subMobile: `Double เบส (${n4Name}) + ${b2Name} ลง`,
          desc: 'กฎ 2 ข้อของการเขียน 4 แนวสำหรับ Neapolitan 6th',
          notes: [n4, b6, { ...b2, octave: 5 }],
          answer: `Double ตัวที่ 3 (${n4Name} เบส) และ ${b2Name} เคลื่อนลงใกล้ๆ`,
          options: shuffle([
            { key: `Double ตัวที่ 3 (${n4Name} เบส) และ ${b2Name} เคลื่อนลงใกล้ๆ`, label: `Double ตัวที่ 3 (${n4Name} เบส) และ ${b2Name} เคลื่อนลงใกล้ๆ` },
            { key: `Double Root (${b2Name}) และกระโดดขึ้นคู่ 5`, label: `Double Root (${b2Name}) และกระโดดขึ้นคู่ 5` },
            { key: `Double ตัวที่ 5 (${b6Name}) และค้างไว้`, label: `Double ตัวที่ 5 (${b6Name}) และค้างไว้` },
            { key: 'ห้าม Double โน้ตตัวใดเลย', label: 'ห้าม Double โน้ตตัวใดเลย' }
          ]),
          explain: `N⁶ นิยม Double ตัวที่ 3 ของคอร์ด (${n4Name} ในแนวเบส) และให้โน้ต ♭2 (${b2Name}) เคลื่อนลงใกล้ๆ เข้าสู่ Leading Note (${formatNote(minHarm[6], false)}) ในคอร์ด V`
        });
      } else {
        const chords = [
          buildSATBChord(minHarm, 0, { roman: 'i' }),
          buildSATBChord(minHarm, 0, { inv: 2, roman: 'ic' }),
          buildSATBChord(minHarm, 4, { is7th: true, roman: 'V⁷' }),
          buildSATBChord(minHarm, 0, { roman: 'i' })
        ];
        out.push({
          kind: 'mcq', renderType: 'grand', keyKey: k.keyKey, keyLabel: k.label,
          badge: 'Cadence Area Usage',
          title: `ข้อที่ ${i + 1}: นอกจากวางหน้า V โดยตรงแล้ว N⁶ สามารถวางหน้าคอร์ดใดในบริเวณ Cadence ได้ (เช่น Mozart K488)?`,
          subMobile: `${k.label} | N⁶ – ic – V⁷ – i`,
          desc: 'รูปแบบการวาง N⁶ หน้า Cadential 6/4',
          chords,
          answer: 'Cadential 6/4 (ic) เช่น N⁶ – ic – V⁷ – i',
          options: shuffle([
            { key: 'Cadential 6/4 (ic) เช่น N⁶ – ic – V⁷ – i', label: 'Cadential 6/4 (ic) เช่น N⁶ – ic – V⁷ – i' },
            { key: 'คอร์ด I Root Position เพื่อจบเพลงทันที', label: 'คอร์ด I Root Position เพื่อจบเพลงทันที' },
            { key: 'คอร์ด v (Minor Dominant)', label: 'คอร์ด v (Minor Dominant)' },
            { key: 'คอร์ด iii ในคีย์ Major', label: 'คอร์ด iii ในคีย์ Major' }
          ]),
          explain: 'N⁶ สามารถวางหน้า Cadential 6/4 (ic) เป็น N⁶ – ic – V⁷ – i ได้อย่างนุ่มนวล (เช่น Mozart K488)'
        });
      }
    }
    return shuffle(out).map((q, idx) => ({ ...q, title: q.title.replace(/^ข้อที่ \d+:/, `ข้อที่ ${idx + 1}:`) }));
  }

  function generateQuestionsForTopic(topic, count = 10) {
    switch (topic) {
      case 'modes':        return genModesQuiz(count);
      case 'chords':       return genChordsQuiz(count);
      case 'inversions':   return genInversionsQuiz(count);
      case 'diatonicsub':  return genDiatonicSubQuiz(count);
      case 'cadence':      return genCadenceQuiz(count);
      case 'dom7':         return genDom7Quiz(count);
      case 'basic4part':   return genBasic4PartQuiz(count);
      case 'partwriting':  return genPartWritingQuiz(count);
      case 'minorscale':   return genMinorScaleQuiz(count);
      case 'melodicmodes': return genMelodicModesQuiz(count);
      case 'secdom':       return genSecDomQuiz(count);
      case 'modulation':   return genModulationQuiz(count);
      case 'tension':      return genTensionQuiz(count);
      case 'scalemove':    return genScaleMoveQuiz(count);
      case 'nct':          return genNctQuiz(count);
      case 'predom':       return genPredomQuiz(count);
      case 'aug6':         return genAug6Quiz(count);
      case 'neap':         return genNeapQuiz(count);
      default:             return genModesQuiz(count);
    }
  }

  // ==================== APP STATE ====================
  const params = new URLSearchParams(window.location.search);
  const topicId = TOPIC_META[params.get('topic')] ? params.get('topic') : 'modes';
  const topicMeta = TOPIC_META[topicId];

  let questions = [];
  let currentIndex = 0;
  let score = 0;
  let stageScores = { 1: 0, 2: 0, 3: 0 };
  let pendingStageAction = null;
  let isSubmitted = false;
  let isViewingSolution = false;

  let editableNotes = [];
  let selectedVoiceIdx = 0;

  // ==================== RENDER VEXFLOW STAFF ====================
  function renderCurrentStaff() {
    const q = questions[currentIndex];
    const container = document.getElementById('staff-container');
    if (!q || !container) return;

    if (q.kind === 'mcq') {
      if (container.parentElement) {
        container.parentElement.classList.toggle('hidden', q.renderType === 'chord-reveal' && !isSubmitted);
      }
      if (q.renderType === 'scale') {
        const halfs = isSubmitted ? (q.halfSteps || []) : [];
        container.innerHTML = StaffRenderer.renderScaleSvg(q.notes, halfs);
      } else if (q.renderType === 'chord') {
        StaffRenderer.renderLessonExamples(container, [{ notes: q.notes, label: '', sublabel: '' }], '', 'treble');
      } else if (q.renderType === 'chord-reveal') {
        if (isSubmitted) {
          StaffRenderer.renderLessonExamples(container, [{ notes: q.notes, label: q.chordSymbol, sublabel: 'เฉลยบนบรรทัด 5 เส้น' }], '', 'treble');
        } else {
          container.innerHTML = '';
        }
      } else if (q.renderType === 'grand') {
        const r = new StaffRenderer(container, { chordWidth: q.chords.length > 2 ? 92 : 120, colorCoded: true, showErrors: false });
        r.render(q.chords, q.keyKey || 'C_maj', null);
      }
      return;
    }

    // WRITE MODE 1: Single-Staff (Chords)
    if (q.writeMode === 'single-staff') {
      const VF = Vex.Flow;
      container.innerHTML = '';
      const svgWidth = 420;
      const svgHeight = 190;
      const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
      renderer.resize(svgWidth, svgHeight);
      const context = renderer.getContext();

      const stave = new VF.Stave(35, 35, 350);
      stave.addClef(q.clef || 'treble');
      stave.setContext(context).draw();

      const upper = isViewingSolution ? q.solutionEditable : editableNotes;
      const all = [q.lockedNote, ...upper];
      const indexed = all.map((n, i) => ({ note: n, origIdx: i, midi: noteToMidi(n) }))
        .sort((a, b) => a.midi - b.midi);

      const specs = indexed.map(item => StaffRenderer.noteToVexSpec(item.note, null));
      const sn = new VF.StaveNote({ clef: q.clef || 'treble', keys: specs.map(s => s.vexKey), duration: 'w' });

      indexed.forEach((item, idx) => {
        if (specs[idx].explicitAcc) sn.addModifier(new VF.Accidental(specs[idx].explicitAcc), idx);
        let color = '#1e293b';
        if (isViewingSolution) color = item.origIdx === 0 ? '#0f172a' : '#059669';
        else if (item.origIdx === 0) color = '#0f172a';
        else if (!isSubmitted && (item.origIdx - 1) === selectedVoiceIdx) color = '#4f46e5';
        sn.setKeyStyle(idx, { fillStyle: color, strokeStyle: color });
      });

      const voice = new VF.Voice({ num_beats: 4, beat_value: 4 }).setStrict(false).addTickables([sn]);
      new VF.Formatter().joinVoices([voice]).format([voice], 220);
      voice.draw(context, stave);

      const svg = container.querySelector('svg');
      if (svg) svg.setAttribute('viewBox', `0 0 ${svgWidth} ${svgHeight}`);
      return;
    }

    // WRITE MODE 2: Inversion Grand Staff (เลขโรมัน + เลขพลิกกลับใต้บรรทัด 5 เส้นแบบ Figured Bass!)
    if (q.writeMode === 'inversion-grand') {
      const VF = Vex.Flow;
      container.innerHTML = '';
      const svgWidth = 440;
      const svgHeight = 290;
      const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
      renderer.resize(svgWidth, svgHeight);
      const context = renderer.getContext();

      const trebleStave = new VF.Stave(36, 18, 370);
      trebleStave.addClef('treble');
      if (q.vexKey !== 'C' && q.vexKey !== 'Am') trebleStave.addKeySignature(q.vexKey);
      trebleStave.setContext(context).draw();

      const bassStave = new VF.Stave(36, 128, 370);
      bassStave.addClef('bass');
      if (q.vexKey !== 'C' && q.vexKey !== 'Am') bassStave.addKeySignature(q.vexKey);
      bassStave.setContext(context).draw();

      new VF.StaveConnector(trebleStave, bassStave).setType(VF.StaveConnector.type.BRACE).setContext(context).draw();
      new VF.StaveConnector(trebleStave, bassStave).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(context).draw();
      new VF.StaveConnector(trebleStave, bassStave).setType(VF.StaveConnector.type.SINGLE_RIGHT).setContext(context).draw();

      const upper = isViewingSolution ? q.solutionUpper : editableNotes;
      const indexedUpper = upper.map((n, i) => ({ note: n, origIdx: i, midi: noteToMidi(n) }))
        .sort((a, b) => a.midi - b.midi);

      const trebleSpecs = indexedUpper.map(item => StaffRenderer.noteToVexSpec(item.note, q.keySig));
      const trebleNote = new VF.StaveNote({
        clef: 'treble',
        keys: trebleSpecs.map(s => s.vexKey),
        duration: 'w'
      });
      indexedUpper.forEach((item, idx) => {
        if (trebleSpecs[idx].explicitAcc) trebleNote.addModifier(new VF.Accidental(trebleSpecs[idx].explicitAcc), idx);
        let color = '#1e293b';
        if (isViewingSolution) color = '#059669';
        else if (!isSubmitted && item.origIdx === selectedVoiceIdx) color = '#4f46e5';
        trebleNote.setKeyStyle(idx, { fillStyle: color, strokeStyle: color });
      });

      const bassSpec = StaffRenderer.noteToVexSpec(q.bassNote, q.keySig);
      const bassNote = new VF.StaveNote({ clef: 'bass', keys: [bassSpec.vexKey], duration: 'w' });
      if (bassSpec.explicitAcc) bassNote.addModifier(new VF.Accidental(bassSpec.explicitAcc), 0);
      bassNote.setStyle({ fillStyle: '#0f172a', strokeStyle: '#0f172a' });

      const vTreble = new VF.Voice({ num_beats: 4, beat_value: 4 }).setStrict(false).addTickables([trebleNote]);
      const vBass = new VF.Voice({ num_beats: 4, beat_value: 4 }).setStrict(false).addTickables([bassNote]);
      const startX = Math.max(trebleStave.getNoteStartX(), bassStave.getNoteStartX());
      trebleStave.setNoteStartX(startX);
      bassStave.setNoteStartX(startX);
      new VF.Formatter().joinVoices([vTreble]).joinVoices([vBass]).format([vTreble, vBass], 200);
      vTreble.draw(context, trebleStave);
      vBass.draw(context, bassStave);

      // วาดเลขโรมันพร้อมเลขพลิกกลับใต้บรรทัด Bass โดยคำนวณตำแหน่งไม่ให้ชนโน้ตเบสและบรรทัด 5 เส้น
      const svg = container.querySelector('svg');
      if (svg) {
        let bassBottomY = 226;
        try {
          const bb = bassNote.getBoundingBox();
          if (bb) bassBottomY = Math.max(bassBottomY, bb.getY() + bb.getH());
        } catch (e) {}

        const cx = bassNote.getAbsoluteX() + 7;
        const baseY = Math.ceil(bassBottomY + 32);

        // เลขโรมันอยู่ด้านซ้ายเล็กน้อย + เลขพลิกกลับซ้อนแนวตั้งด้านขวา (เหมือน Figured Bass + Roman Numeral)
        svg.appendChild(StaffRenderer.createSvgEl('text', {
          x: cx - 10,
          y: baseY + (q.figures.length > 1 ? 6 : 2),
          'text-anchor': 'end',
          'font-family': "Georgia, 'Times New Roman', serif",
          'font-size': '23',
          'font-weight': '700',
          fill: '#1e1b4b'
        }, q.romanBase));

        q.figures.forEach((fig, fIdx) => {
          svg.appendChild(StaffRenderer.createSvgEl('text', {
            x: cx + 2,
            y: baseY - (q.figures.length > 1 ? 6 : 0) + fIdx * 17,
            'text-anchor': 'start',
            'font-family': "'Inter', sans-serif",
            'font-size': '15',
            'font-weight': '800',
            fill: '#4f46e5'
          }, fig));
        });

        const finalH = baseY + (q.figures.length > 1 ? 30 : 20);
        svg.setAttribute('height', String(finalH));
        svg.setAttribute('viewBox', `0 0 ${svgWidth} ${finalH}`);
      }
      return;
    }

    // WRITE MODE 3: Root Position Part Writing (Grand Staff)
    if (q.writeMode === 'partwriting') {
      const c2 = isViewingSolution
        ? q.c2Sol
        : {
            roman: q.c2Sol.roman,
            bass: q.c2Sol.bass,
            soprano: editableNotes[0],
            alto: editableNotes[1],
            tenor: editableNotes[2]
          };
      const voiceNames = ['soprano', 'alto', 'tenor'];
      const r = new StaffRenderer(container, { chordWidth: 135, colorCoded: true, showErrors: isSubmitted && !isViewingSolution });
      r.selectedChordIndex = isSubmitted ? -1 : 1;
      r.selectedVoice = voiceNames[selectedVoiceIdx] || 'soprano';
      const c1A = { ...q.c1, romanNumeral: q.c1.roman };
      const c2A = { ...c2, romanNumeral: c2.roman };
      const analysis = (isSubmitted && !isViewingSolution && typeof HarmonyRules !== 'undefined' && HarmonyRules.checkProgression)
        ? HarmonyRules.checkProgression([c1A, c2A], q.keyKey)
        : null;
      r.render([c1A, c2A], q.keyKey, analysis);
    }
  }

  // ==================== AUDIO ====================
  function playCurrentAudio() {
    const q = questions[currentIndex];
    if (!q) return;
    if (q.kind === 'mcq') {
      if (q.renderType === 'scale') playScaleSequence(q.notes);
      else if (q.renderType === 'chord' || q.renderType === 'chord-reveal') playNotesSimultaneous(q.notes, 1.4);
      else if (q.renderType === 'grand') playChordProgression(q.chords);
    } else if (q.writeMode === 'single-staff') {
      const upper = isViewingSolution ? q.solutionEditable : editableNotes;
      playNotesSimultaneous([q.lockedNote, ...upper], 1.4);
    } else if (q.writeMode === 'inversion-grand') {
      const upper = isViewingSolution ? q.solutionUpper : editableNotes;
      playNotesSimultaneous([q.bassNote, ...upper], 1.4);
    } else if (q.writeMode === 'partwriting') {
      const c2 = isViewingSolution
        ? q.c2Sol
        : { bass: q.c2Sol.bass, soprano: editableNotes[0], alto: editableNotes[1], tenor: editableNotes[2] };
      playChordProgression([q.c1, c2]);
    }
  }

  // ==================== VIBRANT PASS / FAIL POP-UP ====================
  function showResultPopup(isCorrect, title, detail) {
    const popup = document.getElementById('result-popup');
    const card = document.getElementById('result-popup-card');
    const header = document.getElementById('result-popup-header');
    const emoji = document.getElementById('result-popup-emoji');
    const tEl = document.getElementById('result-popup-title');
    const dEl = document.getElementById('result-popup-detail');
    const nextBtn = document.getElementById('btn-popup-next');

    card.className = 'bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border-2 animate-pop text-center ' +
      (isCorrect ? 'border-emerald-300' : 'border-rose-300');
    header.className = 'px-5 py-5 text-white ' +
      (isCorrect
        ? 'bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500'
        : 'bg-gradient-to-r from-rose-500 via-red-500 to-red-600');
    nextBtn.className = 'w-full py-3 px-5 rounded-xl font-bold text-sm text-white shadow-md transition ' +
      (isCorrect
        ? 'bg-emerald-500 hover:bg-emerald-600'
        : 'bg-rose-600 hover:bg-rose-700');

    emoji.textContent = isCorrect ? pick(['🎉', '🌟', '🎵', '✨']) : '❌';
    tEl.textContent = title;
    dEl.textContent = detail;
    nextBtn.textContent = currentIndex < questions.length - 1 ? 'ข้อถัดไป ➔' : 'ดูสรุปคะแนน 🎓';

    popup.classList.remove('hidden');
    popup.classList.add('flex');
  }

  function hideResultPopup() {
    const popup = document.getElementById('result-popup');
    popup.classList.add('hidden');
    popup.classList.remove('flex');
  }

  function showInlineFeedback(isCorrect, title, detail) {
    const box = document.getElementById('feedback-box');
    const icon = document.getElementById('feedback-icon');
    const tEl = document.getElementById('feedback-title');
    const dEl = document.getElementById('feedback-detail');
    box.classList.remove('hidden', 'bg-emerald-50/95', 'border-emerald-300', 'text-emerald-900', 'bg-rose-50/95', 'border-rose-300', 'text-rose-900');
    if (isCorrect) {
      box.classList.add('bg-emerald-50/95', 'border-emerald-300', 'text-emerald-900');
      icon.textContent = '🎉';
    } else {
      box.classList.add('bg-rose-50/95', 'border-rose-300', 'text-rose-900');
      icon.textContent = '❌';
    }
    tEl.textContent = title;
    dEl.textContent = detail;
  }

  function hideInlineFeedback() {
    document.getElementById('feedback-box').classList.add('hidden');
  }

  // ==================== UI UPDATES ====================
  function updateWriteDockUI() {
    const q = questions[currentIndex];
    const grid = document.getElementById('voice-buttons-grid');
    const hint = document.getElementById('write-target-hint');

    let activeNotes = editableNotes;
    if (isViewingSolution) {
      if (q.writeMode === 'partwriting') activeNotes = [q.c2Sol.soprano, q.c2Sol.alto, q.c2Sol.tenor];
      else if (q.writeMode === 'inversion-grand') activeNotes = q.solutionUpper;
      else activeNotes = q.solutionEditable;
    }

    grid.className = `grid gap-1.5 ${activeNotes.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`;
    grid.innerHTML = '';
    activeNotes.forEach((n, idx) => {
      const isSelected = !isSubmitted && idx === selectedVoiceIdx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `py-2 px-2 rounded-xl border text-xs lg:text-sm font-bold flex flex-col items-center justify-center transition ${
        isSelected
          ? 'bg-zinc-950 text-white border-zinc-950 shadow-sm'
          : 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200'
      }`;
      btn.innerHTML = `<span class="text-[10px] opacity-80">${q.voiceLabels[idx] || `โน้ต ${idx + 2}`}</span><span>${formatNote(n)}</span>`;
      btn.disabled = isSubmitted;
      btn.addEventListener('click', () => {
        selectedVoiceIdx = idx;
        updateWriteDockUI();
        renderCurrentStaff();
        playNotesSimultaneous([editableNotes[idx]], 0.45);
      });
      grid.appendChild(btn);
    });

    const cur = activeNotes[selectedVoiceIdx];
    if (hint && cur) {
      hint.textContent = isViewingSolution ? 'กำลังดูเฉลย' : `กำลังปรับ: ${q.voiceLabels[selectedVoiceIdx]} (${formatNote(cur)})`;
    }

    const curAcc = cur ? alterToAcc(cur.alter || 0) : '';
    document.querySelectorAll('.acc-btn').forEach(btn => {
      const isAct = !isSubmitted && btn.getAttribute('data-acc') === curAcc;
      btn.disabled = isSubmitted;
      btn.className = `acc-btn py-2 rounded-xl border text-xs lg:text-sm font-bold transition ${
        isAct
          ? 'bg-zinc-950 text-white border-zinc-950 shadow-sm'
          : 'bg-white hover:bg-zinc-50 text-zinc-800 border-zinc-200 disabled:opacity-50'
      }`;
    });

    document.getElementById('btn-pitch-up').disabled = isSubmitted;
    document.getElementById('btn-pitch-down').disabled = isSubmitted;
    document.getElementById('write-pre-submit').classList.toggle('hidden', isSubmitted);
    document.getElementById('write-post-submit').classList.toggle('hidden', !isSubmitted);
    document.getElementById('btn-show-solution').textContent = isViewingSolution ? 'กลับไปดูคำตอบของคุณ' : 'ดูเฉลยบนบรรทัด';
  }

  function loadQuestion(index) {
    currentIndex = index;
    isSubmitted = false;
    isViewingSolution = false;
    selectedVoiceIdx = 0;
    hideResultPopup();
    hideInlineFeedback();

    const q = questions[currentIndex];
    document.getElementById('q-current').textContent = String(q.stageIndex || (currentIndex + 1));
    document.getElementById('q-total').textContent = String(q.stageTotal || questions.length);
    document.getElementById('q-key-pill').textContent = q.keyLabel;
    document.getElementById('q-badge').textContent = q.badge;
    document.getElementById('q-title').textContent = q.title;
    document.getElementById('q-sub-mobile').textContent = q.subMobile;
    document.getElementById('q-desc').textContent = q.desc;

    const dockWrite = document.getElementById('dock-write');
    const dockMcq = document.getElementById('dock-mcq');
    const legend = document.getElementById('staff-legend');

    if (q.kind === 'write') {
      dockWrite.classList.remove('hidden');
      dockWrite.classList.add('flex');
      dockMcq.classList.add('hidden');
      dockMcq.classList.remove('flex');
      if (legend) legend.classList.remove('lg:hidden');

      if (q.writeMode === 'partwriting') {
        editableNotes = [
          { ...q.c2Init.soprano },
          { ...q.c2Init.alto },
          { ...q.c2Init.tenor }
        ];
      } else {
        editableNotes = q.initialEditable.map(n => ({ ...n }));
      }
      updateWriteDockUI();
      renderCurrentStaff();
    } else {
      dockMcq.classList.remove('hidden');
      dockMcq.classList.add('flex');
      dockWrite.classList.add('hidden');
      dockWrite.classList.remove('flex');
      if (legend) legend.classList.add('lg:hidden');

      document.getElementById('mcq-status-hint').textContent = 'แตะเพื่อตอบ';
      const nextBtn = document.getElementById('btn-next-mcq');
      nextBtn.disabled = true;
      nextBtn.textContent = currentIndex < questions.length - 1 ? 'ข้อถัดไป ➔' : 'ดูสรุปคะแนน 🎓';

      const optGrid = document.getElementById('mcq-options-grid');
      optGrid.innerHTML = '';

      if (q.mcqStyle === 'dual-chord-scale') {
        optGrid.className = 'flex flex-col gap-2';
        let dualSel = { chord: null, scale: null };
        document.getElementById('mcq-status-hint').textContent = 'เลือกให้ครบทั้ง 2 ส่วน';

        const makeSection = (heading, opts, cls, onPick) => {
          const sec = document.createElement('div');
          sec.className = 'flex flex-col gap-1';
          const lbl = document.createElement('div');
          lbl.className = 'text-[11px] font-bold text-zinc-600 px-0.5';
          lbl.textContent = heading;
          const grid = document.createElement('div');
          grid.className = 'grid grid-cols-2 gap-1.5';
          opts.forEach(opt => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.dataset.val = opt.key;
            btn.className = `${cls} py-1.5 px-2 lg:py-2 lg:px-2.5 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-orange-50 hover:border-orange-300 text-zinc-900 font-bold text-xs lg:text-sm text-center leading-tight transition`;
            btn.textContent = opt.label;
            btn.addEventListener('click', () => onPick(opt.key, grid));
            grid.appendChild(btn);
          });
          sec.appendChild(lbl);
          sec.appendChild(grid);
          return sec;
        };

        const updateSelectionStyle = (grid, val) => {
          grid.querySelectorAll('button').forEach(b => {
            const active = b.dataset.val === val;
            b.classList.toggle('bg-zinc-950', active);
            b.classList.toggle('text-white', active);
            b.classList.toggle('border-zinc-950', active);
            b.classList.toggle('bg-zinc-50', !active);
            b.classList.toggle('text-zinc-900', !active);
            b.classList.toggle('border-zinc-200', !active);
          });
        };

        optGrid.appendChild(makeSection('① ชื่อคอร์ดบนบรรทัด 5 เส้น (1 คะแนน)', q.chordOptions, 'dual-chord-btn', (val, grid) => {
          if (isSubmitted) return;
          dualSel.chord = val;
          updateSelectionStyle(grid, val);
          if (dualSel.chord && dualSel.scale) {
            handleDualMcqAnswer(dualSel.chord, dualSel.scale);
          } else {
            document.getElementById('mcq-status-hint').textContent = 'เลือกส่วนที่ 2 ต่อ';
          }
        }));

        optGrid.appendChild(makeSection('② เกิดจากสเกลไมเนอร์ชนิดใด (1 คะแนน)', q.scaleOptions, 'dual-scale-btn', (val, grid) => {
          if (isSubmitted) return;
          dualSel.scale = val;
          updateSelectionStyle(grid, val);
          if (dualSel.chord && dualSel.scale) {
            handleDualMcqAnswer(dualSel.chord, dualSel.scale);
          } else {
            document.getElementById('mcq-status-hint').textContent = 'เลือกส่วนที่ 1 ต่อ';
          }
        }));
      } else {
        optGrid.className = 'grid grid-cols-2 gap-2 lg:gap-2.5';
        q.options.forEach(opt => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.dataset.val = opt.key;

          if (q.mcqStyle === 'vex-chord-cards' && opt.notes) {
            // ปุ่มตัวเลือก Diatonic Sub: ชื่อคอร์ด + บรรทัด 5 เส้นของคอร์ดนั้น!
            btn.className = 'choice-btn p-1.5 lg:p-2 rounded-xl border border-zinc-200 bg-white hover:bg-orange-50 hover:border-orange-300 text-zinc-900 flex flex-col items-center justify-center gap-0.5 shadow-xs';
            const titleSpan = document.createElement('span');
            titleSpan.className = 'text-xs lg:text-sm font-extrabold text-zinc-950';
            titleSpan.textContent = opt.label;
            const staffWrap = document.createElement('div');
            staffWrap.className = 'w-full flex items-center justify-center pointer-events-none';
            staffWrap.innerHTML = StaffRenderer.renderMiniChordSvg(opt.notes, 'treble');
            btn.appendChild(titleSpan);
            btn.appendChild(staffWrap);
          } else {
            btn.className = 'choice-btn py-2.5 px-2.5 lg:py-3.5 lg:px-3 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-orange-50 hover:border-orange-300 text-zinc-900 font-bold text-xs lg:text-sm text-center';
            btn.textContent = opt.label;
          }

          btn.addEventListener('click', () => handleMcqAnswer(opt.key));
          optGrid.appendChild(btn);
        });
      }
      renderCurrentStaff();
    }
  }

  function handleDualMcqAnswer(chordVal, scaleVal) {
    if (isSubmitted) return;
    isSubmitted = true;
    const q = questions[currentIndex];
    const chordOk = chordVal === q.answerChord;
    const scaleOk = scaleVal === q.answerScale;
    const pts = (chordOk ? 1 : 0) + (scaleOk ? 1 : 0);

    score += pts;
    if (q.stage) stageScores[q.stage] = (stageScores[q.stage] || 0) + pts;
    document.getElementById('score-display').textContent = String(score);

    const styleGroup = (selector, userVal, correctVal, isOk) => {
      document.querySelectorAll(selector).forEach(btn => {
        btn.disabled = true;
        const v = btn.dataset.val;
        btn.classList.remove('bg-zinc-50', 'bg-zinc-950', 'text-white', 'text-zinc-900', 'hover:bg-orange-50', 'hover:border-orange-300', 'border-zinc-200', 'border-zinc-950');
        if (v === correctVal) {
          btn.classList.add('bg-emerald-50', 'border-emerald-500', 'ring-2', 'ring-emerald-400', 'text-emerald-900');
        } else if (v === userVal && !isOk) {
          btn.classList.add('bg-rose-50', 'border-rose-500', 'ring-2', 'ring-rose-400', 'text-rose-900');
        } else {
          btn.classList.add('bg-slate-100', 'border-slate-200', 'opacity-55', 'text-zinc-700');
        }
      });
    };

    styleGroup('#mcq-options-grid .dual-chord-btn', chordVal, q.answerChord, chordOk);
    styleGroup('#mcq-options-grid .dual-scale-btn', scaleVal, q.answerScale, scaleOk);

    document.getElementById('mcq-status-hint').textContent =
      pts === 2 ? 'ถูกทั้ง 2 ส่วน (+2)' : pts === 1 ? 'ถูก 1/2 ส่วน (+1)' : 'ยังไม่ถูก (0)';
    document.getElementById('btn-next-mcq').disabled = false;

    const allOk = pts === 2;
    const title = pts === 2 ? 'ยอดเยี่ยม! ถูกทั้ง 2 ส่วน (+2 คะแนน)'
      : pts === 1 ? 'ได้ 1/2 คะแนน! ดูเฉลยส่วนที่เหลือนะ'
      : 'ยังไม่ผ่าน (0/2 คะแนน) ลองดูเฉลยนะ';
    const detail = `① ชื่อคอร์ด: ${chordOk ? '✓ ถูก' : '✗ ผิด'} (เฉลย ${q.answerChord}) • ② สเกล: ${scaleOk ? '✓ ถูก' : '✗ ผิด'} (เฉลย ${q.answerScale}) — ${q.explain}`;

    showInlineFeedback(allOk, title, detail);
    showResultPopup(allOk, title, detail);
    renderCurrentStaff();
    playCurrentAudio();
  }

  function handleMcqAnswer(val) {
    if (isSubmitted) return;
    isSubmitted = true;
    const q = questions[currentIndex];
    const isCorrect = val === q.answer;
    if (isCorrect) {
      score++;
      if (q.stage) stageScores[q.stage] = (stageScores[q.stage] || 0) + 1;
      document.getElementById('score-display').textContent = String(score);
    }

    document.querySelectorAll('#mcq-options-grid .choice-btn').forEach(btn => {
      btn.disabled = true;
      const v = btn.dataset.val;
      btn.classList.remove('bg-zinc-50', 'bg-white', 'hover:bg-orange-50', 'hover:border-orange-300', 'border-zinc-200', 'text-zinc-900');
      if (v === q.answer) {
        btn.classList.add('bg-emerald-50', 'border-emerald-500', 'ring-2', 'ring-emerald-400', 'text-emerald-900');
      } else if (v === val && !isCorrect) {
        btn.classList.add('bg-rose-50', 'border-rose-500', 'ring-2', 'ring-rose-400', 'text-rose-900');
      } else {
        btn.classList.add('bg-slate-100', 'border-slate-200', 'opacity-55');
      }
    });

    document.getElementById('mcq-status-hint').textContent = isCorrect ? 'ผ่านแล้ว!' : 'ยังไม่ผ่าน';
    document.getElementById('btn-next-mcq').disabled = false;

    const title = isCorrect ? 'ยอดเยี่ยม! ผ่านข้อนี้แล้ว!' : 'ยังไม่ผ่าน ลองดูเฉลยนะ';
    showInlineFeedback(isCorrect, title, q.explain);
    showResultPopup(isCorrect, title, q.explain);
    renderCurrentStaff();
    playCurrentAudio();
  }

  function handleWriteSubmit() {
    if (isSubmitted) return;
    isSubmitted = true;
    const q = questions[currentIndex];
    let isCorrect = false;
    let detail = '';

    if (q.writeMode === 'single-staff') {
      const targetSet = new Set([q.lockedNote, ...q.solutionEditable].map(noteToPc));
      const userAll = [q.lockedNote, ...editableNotes];
      const userSet = new Set(userAll.map(noteToPc));
      const sameSet = targetSet.size === userSet.size && [...targetSet].every(pc => userSet.has(pc));
      const bassLowest = editableNotes.every(n => noteToMidi(n) > noteToMidi(q.lockedNote));
      isCorrect = sameSet && bassLowest;
      detail = isCorrect
        ? `โน้ตครบสมบูรณ์: ${q.solutionNames}`
        : `เฉลยที่ถูกต้องคือ ${q.solutionNames} (กด "ดูบรรทัด 5 เส้น / เฉลย" เพื่อเปรียบเทียบ)`;
    } else if (q.writeMode === 'inversion-grand') {
      const userAll = [q.bassNote, ...editableNotes];
      const userSet = new Set(userAll.map(noteToPc));
      const reqSet = new Set(q.requiredPcs);
      const allValid = [...userSet].every(pc => reqSet.has(pc));
      const allPresent = [...reqSet].every(pc => userSet.has(pc));
      const bassLowest = editableNotes.every(n => noteToMidi(n) > noteToMidi(q.bassNote));
      isCorrect = allValid && allPresent && bassLowest;
      detail = isCorrect
        ? `วิเคราะห์และเขียนโน้ตถูกต้อง! ${q.solutionNames}`
        : `เฉลยที่ถูกต้อง: ${q.solutionNames}`;
    } else if (q.writeMode === 'partwriting') {
      const c1Full = { ...q.c1, romanNumeral: q.c1.roman };
      const c2Full = {
        roman: q.c2Sol.roman,
        romanNumeral: q.c2Sol.roman,
        bass: q.c2Sol.bass,
        soprano: editableNotes[0],
        alto: editableNotes[1],
        tenor: editableNotes[2]
      };

      const ruleErrs = [];
      if (typeof HarmonyRules !== 'undefined' && HarmonyRules.checkProgression) {
        const res = HarmonyRules.checkProgression([c1Full, c2Full], q.keyKey);
        if (res && res.errors) {
          res.errors.forEach(e => ruleErrs.push(e.title || e.message));
        }
      }

      // ตรวจกฎ Root Position Part Writing ตามประเภทการเคลื่อนที่ของเบส (อ้างอิงสไลด์ 9 หน้า)
      const dS = noteToMidi(c2Full.soprano) - noteToMidi(c1Full.soprano);
      const dA = noteToMidi(c2Full.alto) - noteToMidi(c1Full.alto);
      const dT = noteToMidi(c2Full.tenor) - noteToMidi(c1Full.tenor);
      const dB = noteToMidi(c2Full.bass) - noteToMidi(c1Full.bass);
      const upperMoves = [dS, dA, dT];
      const absMoves = upperMoves.map(Math.abs);

      let vlOk = true;
      let vlMethodText = '';
      let vlError = '';

      if (q.pwCase === 'repeat') {
        if (absMoves.some(d => d > 12)) {
          vlOk = false;
          vlError = 'แนวบนกระโดดเกิน 1 คู่แปดในการซ้ำคอร์ดเดิม';
        } else {
          vlMethodText = 'Repeated Root: จัดวางเสียง Triad (Double Root หรือ 3rd + Triple Root) ถูกต้อง';
        }
      } else if (q.pwCase === '4th5th') {
        const stays = absMoves.filter(d => d === 0).length;
        const steps = absMoves.filter(d => d >= 1 && d <= 2).length;
        const tertianLeaps = absMoves.filter(d => d >= 3 && d <= 4).length;

        const isMethod1 = (stays === 1 && steps === 2);
        const allSameDir = (dS > 0 && dA > 0 && dT > 0) || (dS < 0 && dA < 0 && dT < 0);
        const isMethod2 = allSameDir && absMoves.every(d => d <= 4);
        const isMethod3 = (stays === 1 && steps === 1 && tertianLeaps === 1);

        if (isMethod1) {
          vlMethodText = 'ผ่านด้วยวิธีที่ 1: Common Tone (1 แนวค้าง) + Stepwise (2 แนวเดินขั้นคู่ 2)';
        } else if (isMethod2) {
          vlMethodText = 'ผ่านด้วยวิธีที่ 2: Similar Motion (3 แนวบนไปทางเดียวกัน กระโดดไม่เกินคู่ 3)';
        } else if (isMethod3) {
          vlMethodText = 'ผ่านด้วยวิธีที่ 3: Tertian Leap (กระโดดคู่ 3) + Common Tone + Stepwise';
        } else {
          vlOk = false;
          vlError = 'เบสกระโดดคู่ 4/5 ต้องใช้ 1 ใน 3 วิธี: ① 1 Common Tone + 2 Stepwise ② ทั้ง 3 แนวบนไปทางเดียวกันไม่เกินคู่ 3 หรือ ③ Tertian Leap (คู่ 3) + Common Tone + Stepwise';
        }
      } else if (q.pwCase === '3rd6th') {
        const stays = absMoves.filter(d => d === 0).length;
        const steps = absMoves.filter(d => d >= 1 && d <= 2).length;
        if (stays === 2 && steps === 1) {
          vlMethodText = 'ผ่านกฎ Bass 3rd/6th Apart: เก็บ Common Tones 2 ตัว + อีก 1 แนวเดิน Stepwise';
        } else {
          vlOk = false;
          vlError = 'เบสกระโดดคู่ 3/6 ต้องเก็บ Common Tones ทั้ง 2 ตัวไว้ในแนวเดิม และขยับแนวที่เหลือเพียง 1 ขั้น (Stepwise)';
        }
      } else if (q.pwCase === '2nd7th') {
        const contrary = dB > 0
          ? (dS < 0 && dA < 0 && dT < 0)
          : (dS > 0 && dA > 0 && dT > 0);
        const nearest = absMoves.every(d => d >= 1 && d <= 4);
        if (contrary && nearest) {
          vlMethodText = 'ผ่านกฎ Bass 2nd/7th Apart: ทั้ง 3 แนวบนเคลื่อนสวนทางเบสสู่ Chord Tone ที่ใกล้ที่สุด';
        } else {
          vlOk = false;
          vlError = dB > 0
            ? 'เบสขึ้นคู่ 2 ต้องให้ทั้ง 3 แนวบนเคลื่อนลงสวนทางเบสสู่ Chord Tone ที่ใกล้ที่สุด (ไม่กระโดดไกล)'
            : 'เบสลงคู่ 2 ต้องให้ทั้ง 3 แนวบนเคลื่อนขึ้นสวนทางเบสสู่ Chord Tone ที่ใกล้ที่สุด (ไม่กระโดดไกล)';
        }
      }

      isCorrect = ruleErrs.length === 0 && vlOk;
      if (isCorrect) {
        detail = `${vlMethodText} • ไม่มี Parallel 5th/8ve และ Spacing ถูกต้อง`;
      } else {
        const allErrs = [...ruleErrs];
        if (!vlOk && vlError) allErrs.push(`❌ ${vlError}`);
        detail = allErrs.slice(0, 2).join(' • ');
      }
    }

    if (isCorrect) {
      score++;
      if (q.stage) stageScores[q.stage] = (stageScores[q.stage] || 0) + 1;
      document.getElementById('score-display').textContent = String(score);
    }

    document.getElementById('btn-next-write').textContent = currentIndex < questions.length - 1 ? 'ข้อถัดไป ➔' : 'ดูสรุปคะแนน 🎓';
    const title = isCorrect ? 'ยอดเยี่ยม! ผ่านข้อนี้แล้ว!' : 'ยังไม่ผ่าน ลองดูเฉลยนะ';
    showInlineFeedback(isCorrect, title, detail);
    showResultPopup(isCorrect, title, detail);
    updateWriteDockUI();
    renderCurrentStaff();
    playCurrentAudio();
  }

  function showStageSummary(stageNum) {
    hideResultPopup();
    const sScore = stageScores[stageNum] || 0;
    const names = {
      1: 'แบบที่ 1: แยกชนิด Minor Scale',
      2: 'แบบที่ 2: คอร์ดและลำดับขั้นในสเกล',
      3: 'แบบที่ 3: วิเคราะห์คอร์ดจากสเกลไมเนอร์'
    };
    const stageMax = stageNum === 2 ? 20 : 10;
    const stageMaxEl = document.getElementById('stage-max');
    if (stageMaxEl) stageMaxEl.textContent = String(stageMax);

    document.getElementById('stage-badge').textContent = `Part ${stageNum} / 3 Complete`;
    document.getElementById('stage-title').textContent = `สรุปคะแนน ${names[stageNum] || ''}`;
    document.getElementById('stage-subtitle').textContent = `คุณทำครบทั้ง 10 ข้อของแบบที่ ${stageNum} เรียบร้อยแล้ว`;
    document.getElementById('stage-score').textContent = String(sScore);
    const sRatio = sScore / stageMax;
    document.getElementById('stage-message').textContent =
      sRatio >= 0.8 ? 'ยอดเยี่ยมมาก! พร้อมลุยด่านถัดไปได้เลย'
      : sRatio >= 0.5 ? 'ทำได้ดี! ลุยต่อในส่วนถัดไปกันเลย'
      : 'สู้ๆ! ไปเก็บคะแนนเพิ่มในส่วนถัดไปกันต่อ';

    const btn = document.getElementById('btn-stage-continue');
    if (stageNum < 3) {
      btn.textContent = `ไปต่อแบบที่ ${stageNum + 1} ➔`;
      pendingStageAction = () => loadQuestion(currentIndex + 1);
    } else {
      btn.textContent = 'ดูสรุปคะแนนรวมทั้งหมด (40 คะแนน) 🏆';
      pendingStageAction = () => showGrandSummary();
    }

    const modal = document.getElementById('stage-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function showGrandSummary() {
    hideResultPopup();
    const total = questions.reduce((acc, q) => acc + (q.mcqStyle === 'dual-chord-scale' ? 2 : 1), 0);
    const pct = Math.round((score / total) * 100);
    const totalMaxEl = document.getElementById('grand-total-max');
    if (totalMaxEl) totalMaxEl.textContent = String(total);
    document.getElementById('grand-total-score').textContent = String(score);
    document.getElementById('grand-percent-pill').textContent = `${pct}% (${score} จาก ${total} คะแนน)`;
    document.getElementById('grand-p1').textContent = String(stageScores[1] || 0);
    document.getElementById('grand-p2').textContent = String(stageScores[2] || 0);
    document.getElementById('grand-p3').textContent = String(stageScores[3] || 0);

    let rank = 'ระดับ: ผู้เริ่มต้น (Keep Practicing)';
    let msg = 'ลองทบทวนโครงสร้างสเกลและตารางคอร์ดทั้ง 3 ชนิดในบทเรียน แล้วกลับมาท้าทายใหม่อีกครั้งนะครับ!';
    if (score >= 36) {
      rank = 'ระดับ: Grandmaster Minor Harmony 👑';
      msg = 'สุดยอด! คุณแม่นยำทั้ง Minor Scale ทั้ง 3 ชนิดและการวิเคราะห์คอร์ดทั้ง 12 คีย์ได้อย่างสมบูรณ์แบบ';
    } else if (score >= 28) {
      rank = 'ระดับ: Harmony Master ⭐';
      msg = 'ยอดเยี่ยมมาก! คุณเข้าใจความเชื่อมโยงระหว่างสเกลไมเนอร์และคอร์ดประจำขั้นได้เป็นอย่างดี';
    } else if (score >= 20) {
      rank = 'ระดับ: Rising Musician 🎵';
      msg = 'ทำได้ดีเลย! ทบทวนคอร์ดเฉพาะตัวของ Harmonic และ Melodic Minor อีกนิดจะทำคะแนนได้เต็มแน่นอน';
    }
    document.getElementById('grand-rank-label').textContent = rank;
    document.getElementById('grand-message').textContent = msg;

    const modal = document.getElementById('grand-summary-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function showFinalSummary() {
    if (topicMeta.hasStages) {
      showGrandSummary();
      return;
    }
    hideResultPopup();
    const total = questions.length;
    document.getElementById('final-score').textContent = String(score);
    document.getElementById('final-total').textContent = String(total);
    document.getElementById('summary-subtitle').textContent = `คุณทำแบบฝึกหัด ${topicMeta.title} ครบทั้ง ${total} ข้อเรียบร้อยแล้ว`;
    const ratio = score / total;
    document.getElementById('final-message').textContent =
      ratio === 1 ? 'สมบูรณ์แบบ! คุณเข้าใจบทเรียนนี้ได้อย่างแม่นยำ 100%'
      : ratio >= 0.7 ? 'ทำได้ดีมาก! ฝึกเพิ่มอีกนิดจะยิ่งคล่องแคล่วขึ้น'
      : 'ลองทบทวนบทเรียนแล้วกลับมาทำแบบฝึกหัดใหม่อีกครั้งนะครับ';

    const modal = document.getElementById('summary-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function movePitch(delta) {
    if (isSubmitted || !editableNotes[selectedVoiceIdx]) return;
    editableNotes[selectedVoiceIdx] = shiftNoteDiatonic(editableNotes[selectedVoiceIdx], delta, 45, 84);
    updateWriteDockUI();
    renderCurrentStaff();
    playNotesSimultaneous([editableNotes[selectedVoiceIdx]], 0.35);
  }

  function setAcc(accStr) {
    if (isSubmitted || !editableNotes[selectedVoiceIdx]) return;
    editableNotes[selectedVoiceIdx] = { ...editableNotes[selectedVoiceIdx], alter: accToAlter(accStr) };
    updateWriteDockUI();
    renderCurrentStaff();
    playNotesSimultaneous([editableNotes[selectedVoiceIdx]], 0.35);
  }

  function goNext() {
    hideResultPopup();
    const q = questions[currentIndex];
    if (topicMeta.hasStages && q && q.stageIndex === q.stageTotal) {
      showStageSummary(q.stage);
      return;
    }
    if (currentIndex < questions.length - 1) {
      loadQuestion(currentIndex + 1);
    } else {
      showFinalSummary();
    }
  }

  // ==================== INIT ====================
  window.addEventListener('DOMContentLoaded', () => {
    document.title = `แบบฝึกหัด: ${topicMeta.title} • Harmony Principle 101`;
    document.getElementById('header-topic-title').textContent = topicMeta.title;
    const quizHeroEl = document.getElementById('quiz-hero-title');
    if (quizHeroEl) quizHeroEl.textContent = topicMeta.title;
    document.getElementById('btn-back-lesson').href = `index.html#${topicId}`;
    document.getElementById('btn-summary-back').href = `index.html#${topicId}`;
    document.getElementById('btn-summary-back').textContent = `← กลับหน้าบทเรียน ${topicMeta.title}`;

    document.getElementById('btn-play-top').addEventListener('click', playCurrentAudio);
    document.getElementById('btn-play-desktop').addEventListener('click', playCurrentAudio);
    document.getElementById('btn-play-write').addEventListener('click', playCurrentAudio);
    document.getElementById('btn-play-mcq').addEventListener('click', playCurrentAudio);

    document.getElementById('btn-pitch-up').addEventListener('click', () => movePitch(1));
    document.getElementById('btn-pitch-down').addEventListener('click', () => movePitch(-1));
    document.querySelectorAll('.acc-btn').forEach(btn => {
      btn.addEventListener('click', () => setAcc(btn.getAttribute('data-acc')));
    });

    document.getElementById('btn-submit-write').addEventListener('click', handleWriteSubmit);
    document.getElementById('btn-show-solution').addEventListener('click', () => {
      isViewingSolution = !isViewingSolution;
      updateWriteDockUI();
      renderCurrentStaff();
      playCurrentAudio();
    });
    document.getElementById('btn-next-write').addEventListener('click', goNext);
    document.getElementById('btn-next-mcq').addEventListener('click', goNext);
    document.getElementById('btn-popup-next').addEventListener('click', goNext);
    document.getElementById('btn-popup-inspect').addEventListener('click', hideResultPopup);

    document.getElementById('btn-restart').addEventListener('click', () => {
      score = 0;
      stageScores = { 1: 0, 2: 0, 3: 0 };
      document.getElementById('score-display').textContent = '0';
      questions = generateQuestionsForTopic(topicId, topicMeta.total);
      const modal = document.getElementById('summary-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      loadQuestion(0);
    });

    const stageBtn = document.getElementById('btn-stage-continue');
    if (stageBtn) {
      stageBtn.addEventListener('click', () => {
        const sm = document.getElementById('stage-modal');
        sm.classList.add('hidden');
        sm.classList.remove('flex');
        if (typeof pendingStageAction === 'function') {
          const fn = pendingStageAction;
          pendingStageAction = null;
          fn();
        }
      });
    }

    const grandRestartBtn = document.getElementById('btn-grand-restart');
    if (grandRestartBtn) {
      grandRestartBtn.addEventListener('click', () => {
        score = 0;
        stageScores = { 1: 0, 2: 0, 3: 0 };
        document.getElementById('score-display').textContent = '0';
        questions = generateQuestionsForTopic(topicId, topicMeta.total);
        const gm = document.getElementById('grand-summary-modal');
        gm.classList.add('hidden');
        gm.classList.remove('flex');
        loadQuestion(0);
      });
    }

    window.addEventListener('keydown', (e) => {
      if (isSubmitted || !questions[currentIndex] || questions[currentIndex].kind !== 'write') return;
      if (e.key === 'ArrowUp') { e.preventDefault(); movePitch(1); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); movePitch(-1); }
    });

    questions = generateQuestionsForTopic(topicId, topicMeta.total);
    loadQuestion(0);
  });
})();
