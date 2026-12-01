/**
 * Harmony Studio - Unified Single-Screen VexFlow 4.2.2 Quiz Engine
 * รองรับแบบฝึกหัดทุกบทเรียนในรูปแบบหน้าเดียวไม่เลื่อน (Mobile-First Split Staff + Thumb Dock)
 * - โหมดเขียนโน้ตบนบรรทัด 5 เส้น (chords, inversions, partwriting)
 * - โหมดวิเคราะห์บรรทัด 5 เส้น (modes, diatonicsub, cadence, dom7, basic4part, minorscale, melodicmodes, secdom, modulation)
 */

(function () {
  'use strict';

  const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const BASE_SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  const TOPIC_META = {
    modes:        { title: 'Major Mode',                 mode: 'mcq',   total: 5 },
    chords:       { title: 'Chordtone โน้ตในคอร์ด',       mode: 'write', total: 5 },
    inversions:   { title: 'Inversion การพลิกกลับ',       mode: 'write', total: 5 },
    diatonicsub:  { title: 'Diatonic Substitution',       mode: 'mcq',   total: 5 },
    cadence:      { title: 'Cadence',                     mode: 'mcq',   total: 5 },
    dom7:         { title: 'Dominant 7th (V⁷) & vii°',    mode: 'mcq',   total: 5 },
    basic4part:   { title: 'Basic Four-Part Writing',     mode: 'mcq',   total: 5 },
    partwriting:  { title: 'Root Position Part Writing',  mode: 'write', total: 5 },
    minorscale:   { title: 'Minor Scale',                 mode: 'mcq',   total: 5 },
    melodicmodes: { title: 'Mode in Melodic Minor',       mode: 'mcq',   total: 5 },
    secdom:       { title: 'Secondary Dominant',          mode: 'mcq',   total: 5 },
    modulation:   { title: 'Modulation',                  mode: 'mcq',   total: 5 }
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

  // ==================== WEB AUDIO FALLBACK ====================
  let localAudioCtx = null;
  function getCtx() {
    if (!localAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) localAudioCtx = new AC();
    }
    if (localAudioCtx && localAudioCtx.state === 'suspended') {
      localAudioCtx.resume();
    }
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
    notes.forEach((n, i) => {
      playNotesSimultaneous([n], 0.42, i * 0.26);
    });
  }

  function playChordProgression(chords) {
    if (!chords || !chords.length) return;
    chords.forEach((ch, i) => {
      const arr = [ch.bass, ch.tenor, ch.alto, ch.soprano].filter(Boolean);
      playNotesSimultaneous(arr, 1.05, i * 0.95);
    });
  }

  // ==================== QUESTION GENERATORS ====================

  const MAJOR_KEYS = [
    { keyKey: 'C_maj', label: 'C Major', root: 'C', alter: 0 },
    { keyKey: 'G_maj', label: 'G Major', root: 'G', alter: 0 },
    { keyKey: 'D_maj', label: 'D Major', root: 'D', alter: 0 },
    { keyKey: 'A_maj', label: 'A Major', root: 'A', alter: 0 },
    { keyKey: 'F_maj', label: 'F Major', root: 'F', alter: 0 },
    { keyKey: 'Bb_maj', label: 'B♭ Major', root: 'B', alter: -1 },
    { keyKey: 'Eb_maj', label: 'E♭ Major', root: 'E', alter: -1 }
  ];

  // 1. MAJOR MODES
  function genModesQuiz(count) {
    const modeDefs = [
      { name: 'Ionian',     iv: [0,2,4,5,7,9,11,12], half: [2,6], desc: 'โครงสร้างเดียวกับ Major Scale (ครึ่งเสียงที่ 3–4, 7–8)' },
      { name: 'Dorian',     iv: [0,2,3,5,7,9,10,12], half: [1,5], desc: 'Minor ที่มี ♮6 (Natural 6th) สดใสกว่า Natural Minor' },
      { name: 'Phrygian',   iv: [0,1,3,5,7,8,10,12], half: [0,4], desc: 'Minor ที่มี ♭2 เอกลักษณ์แบบสเปน/ฟลาเมงโก' },
      { name: 'Lydian',     iv: [0,2,4,6,7,9,11,12], half: [3,6], desc: 'Major ที่มี ♯4 ให้ความรู้สึกโปร่งฝัน' },
      { name: 'Mixolydian', iv: [0,2,4,5,7,9,10,12], half: [2,5], desc: 'Major ที่มี ♭7 เป็นเสียงของคอร์ด Dominant 7th' },
      { name: 'Aeolian',    iv: [0,2,3,5,7,8,10,12], half: [1,4], desc: 'โครงสร้างเดียวกับ Natural Minor (ครึ่งเสียงที่ 2–3, 5–6)' },
      { name: 'Locrian',    iv: [0,1,3,5,6,8,10,12], half: [0,3], desc: 'มี ♭2 และ ♭5 คอร์ดโทนิกเป็น Diminished' }
    ];
    const roots = [
      { step: 'C', alter: 0, oct: 4 }, { step: 'D', alter: 0, oct: 4 },
      { step: 'E', alter: 0, oct: 4 }, { step: 'F', alter: 0, oct: 4 },
      { step: 'G', alter: 0, oct: 4 }, { step: 'A', alter: 0, oct: 4 },
      { step: 'B', alter: -1, oct: 4 }
    ];
    const picked = shuffle(modeDefs).slice(0, count);
    return picked.map((m, idx) => {
      const r = pick(roots);
      const notes = spellFromRoot(r.step, r.alter, r.oct, m.iv, [0,1,2,3,4,5,6,7]);
      const distractors = shuffle(modeDefs.filter(x => x.name !== m.name)).slice(0, 3);
      const options = shuffle([m, ...distractors]).map(x => ({ key: x.name, label: `${x.name} Mode` }));
      const rootName = formatNote(r, false);
      return {
        kind: 'mcq',
        renderType: 'scale',
        keyLabel: `${rootName} Mode`,
        badge: 'Major Mode Analysis',
        title: `ข้อที่ ${idx + 1}: บันไดเสียงเริ่มต้นที่ ${rootName} นี้คือ Mode ใด?`,
        subMobile: `ฟังและดูโน้ตสเกลเริ่มต้นที่ ${rootName}`,
        desc: `สังเกตตำแหน่งครึ่งเสียงและโน้ตที่เปลี่ยนแปลงเทียบกับ Major/Minor Scale จากโน้ตเริ่มต้น ${rootName}`,
        notes,
        halfSteps: m.half,
        answer: m.name,
        options,
        explain: `คำตอบคือ ${rootName} ${m.name} — ${m.desc}`
      };
    });
  }

  // 2. CHORDTONE (Interactive Note-Writing)
  function genChordsQuiz(count) {
    const types = [
      { id: 'maj',  label: 'Major Triad',      iv: [0,4,7],    lo: [0,2,4], sym: '' },
      { id: 'min',  label: 'Minor Triad',      iv: [0,3,7],    lo: [0,2,4], sym: 'm' },
      { id: 'dim',  label: 'Diminished Triad', iv: [0,3,6],    lo: [0,2,4], sym: '°' },
      { id: 'aug',  label: 'Augmented Triad',  iv: [0,4,8],    lo: [0,2,4], sym: '+' },
      { id: 'maj7', label: 'Major 7th',        iv: [0,4,7,11], lo: [0,2,4,6], sym: 'maj7' },
      { id: 'dom7', label: 'Dominant 7th',     iv: [0,4,7,10], lo: [0,2,4,6], sym: '7' },
      { id: 'min7', label: 'Minor 7th',        iv: [0,3,7,10], lo: [0,2,4,6], sym: 'm7' },
      { id: 'hdim', label: 'Half-Dim 7th',     iv: [0,3,6,10], lo: [0,2,4,6], sym: 'ø7' }
    ];
    const roots = [
      { step: 'C', alter: 0, oct: 4 }, { step: 'D', alter: 0, oct: 4 },
      { step: 'E', alter: 0, oct: 4 }, { step: 'F', alter: 0, oct: 4 },
      { step: 'G', alter: 0, oct: 4 }, { step: 'A', alter: 0, oct: 4 },
      { step: 'B', alter: -1, oct: 4 }, { step: 'E', alter: -1, oct: 4 }
    ];
    const picked = shuffle(types).slice(0, count);
    return picked.map((t, idx) => {
      const r = pick(roots);
      const solNotes = spellFromRoot(r.step, r.alter, r.oct, t.iv, t.lo);
      const rootName = formatNote(r, false);
      const chordSym = `${rootName}${t.sym}`;
      const lockedNote = solNotes[0];
      // เริ่มต้นให้ผู้ใช้ปรับโน้ตบนให้ห่างจากเฉลยเล็กน้อย
      const initialEditable = solNotes.slice(1).map((sn, i) =>
        shiftNoteDiatonic({ step: sn.step, alter: 0, octave: sn.octave }, i % 2 === 0 ? 1 : -1, 55, 84)
      );
      const voiceLabels = solNotes.length === 4 ? ['3rd', '5th', '7th'] : ['3rd', '5th'];
      return {
        kind: 'write',
        writeMode: 'single-staff',
        clef: 'treble',
        keyLabel: chordSym,
        badge: t.label,
        title: `ข้อที่ ${idx + 1}: เขียนคอร์ด ${chordSym} (${t.label})`,
        subMobile: `Root ${formatNote(lockedNote)} ล็อกไว้ | ปรับโน้ตบน ${voiceLabels.join(', ')}`,
        desc: `โน้ตฐาน (Root) คือ ${formatNote(lockedNote)} ปรับโน้ตที่เหลือบนบรรทัด 5 เส้นให้ได้คอร์ด ${chordSym} (${t.label})`,
        lockedNote,
        solutionEditable: solNotes.slice(1),
        initialEditable,
        voiceLabels,
        solutionNames: solNotes.map(n => formatNote(n, false)).join(' – ')
      };
    });
  }

  // 3. INVERSIONS (Interactive Note-Writing)
  function genInversionsQuiz(count) {
    const invTemplates = [
      { label: 'Triad • 1st Inversion (6)',   iv: [0,4,7],    lo: [0,2,4], inv: 1, sym: '',  fig: '6' },
      { label: 'Triad • 2nd Inversion (6/4)', iv: [0,4,7],    lo: [0,2,4], inv: 2, sym: '',  fig: '6/4' },
      { label: 'Minor • 1st Inversion (6)',   iv: [0,3,7],    lo: [0,2,4], inv: 1, sym: 'm', fig: '6' },
      { label: 'Minor • 2nd Inversion (6/4)', iv: [0,3,7],    lo: [0,2,4], inv: 2, sym: 'm', fig: '6/4' },
      { label: 'Dom 7th • 1st Inv (6/5)',     iv: [0,4,7,10], lo: [0,2,4,6], inv: 1, sym: '7', fig: '6/5' },
      { label: 'Dom 7th • 2nd Inv (4/3)',     iv: [0,4,7,10], lo: [0,2,4,6], inv: 2, sym: '7', fig: '4/3' },
      { label: 'Dom 7th • 3rd Inv (4/2)',     iv: [0,4,7,10], lo: [0,2,4,6], inv: 3, sym: '7', fig: '4/2' }
    ];
    const roots = [
      { step: 'C', alter: 0, oct: 4 }, { step: 'F', alter: 0, oct: 4 },
      { step: 'G', alter: 0, oct: 4 }, { step: 'D', alter: 0, oct: 4 },
      { step: 'A', alter: 0, oct: 4 }, { step: 'B', alter: -1, oct: 3 }
    ];
    const picked = shuffle(invTemplates).slice(0, count);
    return picked.map((t, idx) => {
      const r = pick(roots);
      const rootPos = spellFromRoot(r.step, r.alter, r.oct, t.iv, t.lo);
      // พลิกกลับ: ย้ายโน้ตล่างขึ้นมา 1 Octave ตามจำนวน inv
      const inverted = [...rootPos];
      for (let k = 0; k < t.inv; k++) {
        const bottom = inverted.shift();
        inverted.push({ step: bottom.step, alter: bottom.alter, octave: bottom.octave + 1 });
      }
      // ถ้าสูงเกินไปให้ลดทั้งคอร์ดลง 1 Octave
      if (noteToMidi(inverted[0]) >= 67) {
        inverted.forEach(n => { n.octave -= 1; });
      }
      const rootName = formatNote(r, false);
      const bassNote = inverted[0];
      const chordSym = `${rootName}${t.sym}/${formatNote(bassNote, false)}`;
      const voiceLabels = inverted.length === 4 ? ['โน้ต 2', 'โน้ต 3', 'โน้ต 4 (บน)'] : ['โน้ต 2', 'โน้ต 3 (บน)'];
      const initialEditable = inverted.slice(1).map((sn, i) =>
        shiftNoteDiatonic({ step: sn.step, alter: 0, octave: sn.octave }, i % 2 === 0 ? 1 : -1, 52, 84)
      );
      return {
        kind: 'write',
        writeMode: 'single-staff',
        clef: 'treble',
        keyLabel: `${chordSym} (${t.fig})`,
        badge: t.label,
        title: `ข้อที่ ${idx + 1}: เขียนคอร์ด ${chordSym} (${t.fig})`,
        subMobile: `เบส ${formatNote(bassNote)} ล็อกไว้ | ปรับโน้ตด้านบนให้ครบคอร์ด`,
        desc: `โน้ตล่างสุด (Bass) คือ ${formatNote(bassNote)} ให้ปรับโน้ตด้านบนให้ได้คอร์ด ${rootName}${t.sym} ในตำแหน่งพลิกกลับ ${t.fig}`,
        lockedNote: bassNote,
        solutionEditable: inverted.slice(1),
        initialEditable,
        voiceLabels,
        solutionNames: inverted.map(n => formatNote(n, false)).join(' – ')
      };
    });
  }

  // 4. DIATONIC SUBSTITUTION & CHORD SPELLING (ไม่โชว์ชื่อคอร์ดในตัวเลือกตามที่ผู้ใช้กำหนด)
  function genDiatonicSubQuiz(count) {
    const bank = [
      {
        key: 'C Major', badge: 'Tonic Group (T)',
        title: 'คอร์ดใดสามารถแทนคอร์ด I (C) ในกลุ่ม Tonic ได้ดีที่สุด?',
        notes: [{step:'A',alter:0,octave:4},{step:'C',alter:0,octave:5},{step:'E',alter:0,octave:5}],
        answer: 'A – C – E',
        options: ['A – C – E', 'F – A – C', 'G – B – D', 'D – F – A'],
        explain: 'คอร์ดกลุ่ม Tonic ที่แทน I ได้คือ vi (A–C–E) เพราะมีโน้ตร่วมถึง 2 ตัวคือ C และ E'
      },
      {
        key: 'G Major', badge: 'Subdominant Group (SD)',
        title: 'คอร์ดใดสามารถแทนคอร์ด IV (C) ในกลุ่ม Subdominant ของคีย์ G Major?',
        notes: [{step:'A',alter:0,octave:4},{step:'C',alter:0,octave:5},{step:'E',alter:0,octave:5}],
        answer: 'A – C – E',
        options: ['A – C – E', 'D – F♯ – A', 'G – B – D', 'F♯ – A – C'],
        explain: 'ในคีย์ G Major คอร์ด ii (A–C–E) แทน IV (C–E–G) ได้อย่างสมบูรณ์เพราะร่วมโน้ต C และ E'
      },
      {
        key: 'F Major', badge: 'Dominant Group (D)',
        title: 'คอร์ดใดอยู่ในกลุ่ม Dominant แทนคอร์ด V (C) ในคีย์ F Major?',
        notes: [{step:'E',alter:0,octave:4},{step:'G',alter:0,octave:4},{step:'B',alter:-1,octave:4}],
        answer: 'E – G – B♭',
        options: ['E – G – B♭', 'G – B♭ – D', 'D – F – A', 'B♭ – D – F'],
        explain: 'คอร์ด vii° (E–G–B♭) มี Leading Tone (E) และโน้ตที่ 7 ของ V7 (B♭) จึงทำหน้าที่ Dominant แทน V ได้'
      },
      {
        key: 'D Major', badge: 'Chord Spelling',
        title: 'โน้ตในคอร์ด Bm7 (vi7 ในคีย์ D Major) ประกอบด้วยโน้ตใดบ้าง?',
        notes: [{step:'B',alter:0,octave:4},{step:'D',alter:0,octave:5},{step:'F',alter:1,octave:5},{step:'A',alter:0,octave:5}],
        answer: 'B – D – F♯ – A',
        options: ['B – D – F♯ – A', 'B – D♯ – F♯ – A', 'B – D – F – A', 'B – D – F♯ – A♯'],
        explain: 'Minor 7th สะกดด้วย 1 – ♭3 – 5 – ♭7 จึงได้ B – D – F♯ – A'
      },
      {
        key: 'B♭ Major', badge: 'Chord Spelling',
        title: 'โน้ตในคอร์ด F7 (V7 ในคีย์ B♭ Major) ประกอบด้วยโน้ตใดบ้าง?',
        notes: [{step:'F',alter:0,octave:4},{step:'A',alter:0,octave:4},{step:'C',alter:0,octave:5},{step:'E',alter:-1,octave:5}],
        answer: 'F – A – C – E♭',
        options: ['F – A – C – E♭', 'F – A♭ – C – E♭', 'F – A – C – E', 'F – A – C♯ – E♭'],
        explain: 'Dominant 7th สะกดด้วย 1 – 3 – 5 – ♭7 จึงได้ F – A – C – E♭'
      },
      {
        key: 'A Major', badge: 'Tonic Group (T)',
        title: 'คอร์ดใดสามารถแทนคอร์ด I (A) ในคีย์ A Major โดยมีโน้ตร่วม 2 ตัว?',
        notes: [{step:'F',alter:1,octave:4},{step:'A',alter:0,octave:4},{step:'C',alter:1,octave:5}],
        answer: 'F♯ – A – C♯',
        options: ['F♯ – A – C♯', 'E – G♯ – B', 'D – F♯ – A', 'B – D – F♯'],
        explain: 'ในคีย์ A Major คอร์ด vi (F♯–A–C♯) มีโน้ตร่วม A และ C♯ กับคอร์ด I'
      }
    ];
    return shuffle(bank).slice(0, count).map((q, idx) => ({
      kind: 'mcq',
      renderType: 'chord',
      keyLabel: q.key,
      badge: q.badge,
      title: `ข้อที่ ${idx + 1}: ${q.title}`,
      subMobile: `คีย์ ${q.key} | ดูโน้ตบนบรรทัด 5 เส้น`,
      desc: q.title,
      notes: q.notes,
      answer: q.answer,
      options: shuffle(q.options).map(o => ({ key: o, label: o })),
      explain: q.explain
    }));
  }

  // 5. CADENCE (4-Part Grand Staff)
  function genCadenceQuiz(count) {
    const bank = [
      {
        keyKey: 'C_maj', keyLabel: 'C Major', answer: 'PAC',
        chords: [
          { roman: 'V', bass:{step:'G',alter:0,octave:2}, tenor:{step:'D',alter:0,octave:4}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'B',alter:0,octave:4} },
          { roman: 'I', bass:{step:'C',alter:0,octave:3}, tenor:{step:'E',alter:0,octave:4}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} }
        ],
        explain: 'Perfect Authentic Cadence (PAC): V → I ทั้งสองคอร์ดเป็น Root Position และ Soprano จบที่ Tonic (C5)'
      },
      {
        keyKey: 'G_maj', keyLabel: 'G Major', answer: 'IAC',
        chords: [
          { roman: 'V⁶', bass:{step:'F',alter:1,octave:2}, tenor:{step:'D',alter:0,octave:4}, alto:{step:'A',alter:0,octave:4}, soprano:{step:'D',alter:0,octave:5} },
          { roman: 'I',  bass:{step:'G',alter:0,octave:2}, tenor:{step:'D',alter:0,octave:4}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'B',alter:0,octave:4} }
        ],
        explain: 'Imperfect Authentic Cadence (IAC): คอร์ด V พลิกกลับ (V⁶) และ Soprano ไม่ได้จบที่ Tonic'
      },
      {
        keyKey: 'F_maj', keyLabel: 'F Major', answer: 'Plagal',
        chords: [
          { roman: 'IV', bass:{step:'B',alter:-1,octave:2}, tenor:{step:'D',alter:0,octave:4}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'B',alter:-1,octave:4} },
          { roman: 'I',  bass:{step:'F',alter:0,octave:2},  tenor:{step:'C',alter:0,octave:4}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'A',alter:0,octave:4} }
        ],
        explain: 'Plagal Cadence (Amen Cadence): การเคลื่อนจาก IV → I'
      },
      {
        keyKey: 'D_maj', keyLabel: 'D Major', answer: 'Half',
        chords: [
          { roman: 'I', bass:{step:'D',alter:0,octave:3}, tenor:{step:'F',alter:1,octave:3}, alto:{step:'A',alter:0,octave:4}, soprano:{step:'D',alter:0,octave:5} },
          { roman: 'V', bass:{step:'A',alter:0,octave:2}, tenor:{step:'E',alter:0,octave:3}, alto:{step:'A',alter:0,octave:4}, soprano:{step:'C',alter:1,octave:5} }
        ],
        explain: 'Half Cadence (HC): หยุดพักที่คอร์ด V ให้ความรู้สึกค้างคาชั่วคราว'
      },
      {
        keyKey: 'C_maj', keyLabel: 'C Major', answer: 'Deceptive',
        chords: [
          { roman: 'V',  bass:{step:'G',alter:0,octave:2}, tenor:{step:'D',alter:0,octave:4}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'B',alter:0,octave:4} },
          { roman: 'vi', bass:{step:'A',alter:0,octave:2}, tenor:{step:'C',alter:0,octave:4}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} }
        ],
        explain: 'Deceptive Cadence (DC): คอร์ด V หักมุมไปจบที่ vi แทนที่จะเป็น I (และซ้ำตัวที่ 3 ใน vi)'
      }
    ];
    const allOpts = [
      { key: 'PAC', label: 'PAC (Perfect Authentic)' },
      { key: 'IAC', label: 'IAC (Imperfect Authentic)' },
      { key: 'Plagal', label: 'Plagal Cadence (IV–I)' },
      { key: 'Half', label: 'Half Cadence (–V)' },
      { key: 'Deceptive', label: 'Deceptive Cadence (V–vi)' }
    ];
    return shuffle(bank).slice(0, count).map((q, idx) => {
      const distractors = shuffle(allOpts.filter(o => o.key !== q.answer)).slice(0, 3);
      const correctOpt = allOpts.find(o => o.key === q.answer);
      return {
        kind: 'mcq',
        renderType: 'grand',
        keyKey: q.keyKey,
        keyLabel: q.keyLabel,
        badge: 'Cadence Analysis',
        title: `ข้อที่ ${idx + 1}: คู่คอร์ดนี้คือ Cadence ชนิดใด?`,
        subMobile: `คีย์ ${q.keyLabel} | ฟังและดูแนว SATB`,
        desc: `วิเคราะห์คู่คอร์ดในคีย์ ${q.keyLabel} บน Grand Staff แล้วเลือกรูปแบบ Cadence ที่ถูกต้อง`,
        chords: q.chords,
        answer: q.answer,
        options: shuffle([correctOpt, ...distractors]),
        explain: q.explain
      };
    });
  }

  // 6. DOMINANT 7TH (V7) & vii°
  function genDom7Quiz(count) {
    const bank = [
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'V⁷ Resolution',
        title: 'โน้ตที่ 7 ของคอร์ด G7 (F4) ต้องคลี่คลายไปที่โน้ตใดในคอร์ด C?',
        chords: [
          { roman: 'V⁷', bass:{step:'G',alter:0,octave:2}, tenor:{step:'B',alter:0,octave:3}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'D',alter:0,octave:5} },
          { roman: 'I',  bass:{step:'C',alter:0,octave:3}, tenor:{step:'C',alter:0,octave:4}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} }
        ],
        answer: 'ลงครึ่งเสียงไป E (3rd ของ I)',
        options: ['ลงครึ่งเสียงไป E (3rd ของ I)', 'ขึ้นไป G (5th ของ I)', 'ค้างไว้ที่ F', 'กระโดดลงไป C'],
        explain: 'Chordal 7th (ขั้นที่ 4 ของคีย์) เป็น Tendency Tone ที่ต้องคลี่คลายลงไปหาขั้นที่ 3 (F → E)'
      },
      {
        keyKey: 'G_maj', keyLabel: 'G Major', badge: 'V⁷ Inversion',
        title: 'คอร์ด D7 ที่มีโน้ต F♯ อยู่เบส มีสัญลักษณ์และแนวการคลี่คลายอย่างไร?',
        chords: [
          { roman: 'V⁶₅', bass:{step:'F',alter:1,octave:2}, tenor:{step:'C',alter:0,octave:4}, alto:{step:'D',alter:0,octave:4}, soprano:{step:'A',alter:0,octave:4} },
          { roman: 'I',   bass:{step:'G',alter:0,octave:2}, tenor:{step:'B',alter:0,octave:3}, alto:{step:'D',alter:0,octave:4}, soprano:{step:'G',alter:0,octave:4} }
        ],
        answer: 'V⁶₅ → I (เบสขึ้นครึ่งเสียง)',
        options: ['V⁶₅ → I (เบสขึ้นครึ่งเสียง)', 'V⁴₂ → I⁶ (เบสลง)', 'V⁴₃ → I⁶', 'V⁷ → vi'],
        explain: 'V⁶₅ มี Leading Tone (F♯) อยู่เบส จึงคลี่คลายขึ้นครึ่งเสียงไปที่ Root ของ I (G)'
      },
      {
        keyKey: 'F_maj', keyLabel: 'F Major', badge: 'V⁴₂ Resolution',
        title: 'คอร์ด C7 ที่มีโน้ต B♭ (ตัวที่ 7) อยู่เบส จะคลี่คลายไปคอร์ดใด?',
        chords: [
          { roman: 'V⁴₂', bass:{step:'B',alter:-1,octave:2}, tenor:{step:'E',alter:0,octave:3}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
          { roman: 'I⁶',  bass:{step:'A',alter:0,octave:2},  tenor:{step:'F',alter:0,octave:3}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} }
        ],
        answer: 'I⁶ (เบสลงไป A)',
        options: ['I⁶ (เบสลงไป A)', 'I Root Position (เบสไป F)', 'IV (เบสค้าง B♭)', 'vi (เบสไป D)'],
        explain: 'V⁴₂ มีตัวที่ 7 อยู่เบส จึงต้องคลี่คลายเบสลงครึ่งเสียง (B♭ → A) ส่งเข้าคอร์ด I⁶ เสมอ'
      },
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'vii°⁶ Dominant Family',
        title: 'คอร์ด vii° (B–D–F) นิยมใช้ในตำแหน่งพลิกกลับใดมากที่สุด และซ้ำเสียงใด?',
        chords: [
          { roman: 'vii°⁶', bass:{step:'D',alter:0,octave:3}, tenor:{step:'F',alter:0,octave:3}, alto:{step:'B',alter:0,octave:4}, soprano:{step:'D',alter:0,octave:5} },
          { roman: 'I⁶',    bass:{step:'E',alter:0,octave:3}, tenor:{step:'E',alter:0,octave:3}, alto:{step:'C',alter:0,octave:5}, soprano:{step:'G',alter:0,octave:4} }
        ],
        answer: 'vii°⁶ และซ้ำโน้ตเบส (3rd)',
        options: ['vii°⁶ และซ้ำโน้ตเบส (3rd)', 'vii° Root และซ้ำ Leading Tone', 'vii°⁶₄ และซ้ำ 5th', 'vii° Root และตัด 3rd ออก'],
        explain: 'vii° นิยมใช้เป็น vii°⁶ เพื่อหลีกเลี่ยง Tritone กับเบส และซ้ำตัวที่ 3 (เบส D) ห้ามซ้ำ Leading Tone (B)'
      },
      {
        keyKey: 'A_min', keyLabel: 'A Minor', badge: 'vii°⁷ in Minor',
        title: 'คอร์ด G♯°⁷ (vii°⁷ ในคีย์ A Minor) มีระยะระหว่าง G♯–F เป็นขั้นคู่ใด?',
        chords: [
          { roman: 'vii°⁷', bass:{step:'G',alter:1,octave:2}, tenor:{step:'D',alter:0,octave:4}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'B',alter:0,octave:4} },
          { roman: 'i',     bass:{step:'A',alter:0,octave:2}, tenor:{step:'C',alter:0,octave:4}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'A',alter:0,octave:4} }
        ],
        answer: 'Diminished 7th (d7)',
        options: ['Diminished 7th (d7)', 'Minor 7th (m7)', 'Major 7th (M7)', 'Augmented 6th (A6)'],
        explain: 'vii°⁷ ใน Harmonic Minor เกิดจากการซ้อน Minor 3rd 3 ชั้น ทำให้คู่ 7 เป็น Diminished 7th (G♯ → F)'
      }
    ];
    return shuffle(bank).slice(0, count).map((q, idx) => ({
      kind: 'mcq',
      renderType: 'grand',
      keyKey: q.keyKey,
      keyLabel: q.keyLabel,
      badge: q.badge,
      title: `ข้อที่ ${idx + 1}: ${q.title}`,
      subMobile: `คีย์ ${q.keyLabel} | ${q.badge}`,
      desc: q.title,
      chords: q.chords,
      answer: q.answer,
      options: shuffle(q.options).map(o => ({ key: o, label: o })),
      explain: q.explain
    }));
  }

  // 7. BASIC FOUR-PART WRITING
  function genBasic4PartQuiz(count) {
    const bank = [
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'Spacing Rule',
        title: 'คอร์ดนี้มีข้อผิดพลาดเรื่องระยะห่าง (Spacing) ระหว่างแนวเสียงคู่ใด?',
        chords: [
          { roman: 'I (✗)', bass:{step:'C',alter:0,octave:3}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'C',alter:0,octave:4}, soprano:{step:'E',alter:0,octave:5} }
        ],
        answer: 'S–A ห่างเกิน 1 คู่แปด',
        options: ['S–A ห่างเกิน 1 คู่แปด', 'A–T ห่างเกิน 1 คู่แปด', 'T–B ห่างเกิน 1 คู่แปด (ผิดกฎ)', 'ถูกต้องไม่มีข้อผิดพลาด'],
        explain: 'Soprano (E5) ห่างจาก Alto (C4) เกิน 1 Octave (คู่ 10) ผิดกฎ Spacing (S–A และ A–T ห้ามเกินคู่ 8)'
      },
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'Open vs Close Voicing',
        title: 'การจัดวางโน้ต 3 แนวบน (S–A–T) ของคอร์ดนี้เป็น Voicing แบบใด?',
        chords: [
          { roman: 'I', bass:{step:'C',alter:0,octave:3}, tenor:{step:'E',alter:0,octave:4}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} }
        ],
        answer: 'Close Voicing (S–T ≤ คู่ 8)',
        options: ['Close Voicing (S–T ≤ คู่ 8)', 'Open Voicing (S–T > คู่ 8)', 'Voice Crossing', 'Overlap'],
        explain: 'Soprano (C5) ถึง Tenor (E4) ห่างกันเพียงคู่ 6 (ไม่เกิน 1 คู่แปด) จึงเป็น Close Voicing'
      },
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'Voice Motion',
        title: 'การเคลื่อนที่ของคู่เสียง Soprano และ Bass ในตัวอย่างนี้เป็นแบบใด?',
        chords: [
          { roman: 'I', bass:{step:'C',alter:0,octave:3}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
          { roman: 'IV', bass:{step:'F',alter:0,octave:3}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'A',alter:0,octave:4} }
        ],
        answer: 'Contrary motion',
        options: ['Contrary motion', 'Parallel motion', 'Oblique motion', 'Static motion'],
        explain: 'Bass เคลื่อนขึ้น (C3 → F3) ขณะที่ Soprano เคลื่อนลง (C5 → A4) สวนทางกัน เรียกว่า Contrary motion'
      },
      {
        keyKey: 'G_maj', keyLabel: 'G Major', badge: 'Doubling Rule',
        title: 'ในคอร์ด Root Position Triad (เช่น G Major) ควรซ้ำเสียงโน้ตตัวใดเป็นอันดับแรก?',
        chords: [
          { roman: 'I', bass:{step:'G',alter:0,octave:2}, tenor:{step:'D',alter:0,octave:4}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'B',alter:0,octave:4} }
        ],
        answer: 'ซ้ำตัว Root (เบส)',
        options: ['ซ้ำตัว Root (เบส)', 'ซ้ำ Leading Tone', 'ซ้ำโน้ตที่ 7', 'ห้ามซ้ำโน้ตใดเลย'],
        explain: 'คอร์ด Root Position Triad นิยมซ้ำ Root (เบส) เป็นหลัก และห้ามซ้ำ Leading Tone เด็ดขาด'
      },
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'Voice Motion',
        title: 'หากแนวหนึ่งค้างโน้ตเดิม (Common Tone) และอีกแนวขยับขึ้น/ลง เรียกว่า Motion ใด?',
        chords: [
          { roman: 'I', bass:{step:'C',alter:0,octave:3}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
          { roman: 'IV', bass:{step:'F',alter:0,octave:2}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} }
        ],
        answer: 'Oblique motion',
        options: ['Oblique motion', 'Parallel motion', 'Contrary motion', 'Similar motion'],
        explain: 'Soprano ค้างที่ C5 ขณะที่ Bass เคลื่อนลง C3 → F2 เรียกว่า Oblique motion'
      }
    ];
    return shuffle(bank).slice(0, count).map((q, idx) => ({
      kind: 'mcq',
      renderType: 'grand',
      keyKey: q.keyKey,
      keyLabel: q.keyLabel,
      badge: q.badge,
      title: `ข้อที่ ${idx + 1}: ${q.title}`,
      subMobile: `คีย์ ${q.keyLabel} | ${q.badge}`,
      desc: q.title,
      chords: q.chords,
      answer: q.answer,
      options: shuffle(q.options).map(o => ({ key: o, label: o })),
      explain: q.explain
    }));
  }

  // 8. ROOT POSITION PART WRITING (Interactive 4-Part VexFlow Note-Writing + HarmonyRules Grading!)
  function genPartWritingQuiz(count) {
    const presets = [
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'Bass 4th/5th (1 Common Tone)',
        title: 'เชื่อมคอร์ด I → IV (เก็บ 1 Common Tone)',
        desc: 'เบสกระโดดคู่ 4 (C→F) เก็บโน้ต C ไว้ในแนวเดิม แล้วขยับอีก 2 แนวเป็นขั้นคู่ 2 โดยไม่ให้เกิด Parallel 5th/8ve',
        c1: { roman: 'I',  bass:{step:'C',alter:0,octave:3}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
        c2Sol: { roman: 'IV', bass:{step:'F',alter:0,octave:2}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
        c2Init: { roman: 'IV', bass:{step:'F',alter:0,octave:2}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'D',alter:0,octave:5} }
      },
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'Bass 4th/5th (1 Common Tone)',
        title: 'เชื่อมคอร์ด I → V (เก็บ 1 Common Tone)',
        desc: 'เบสเดิน C→G เก็บโน้ต G ไว้ในแนว Tenor แล้วขยับ Soprano และ Alto เป็นขั้นคู่ 2',
        c1: { roman: 'I', bass:{step:'C',alter:0,octave:3}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
        c2Sol: { roman: 'V', bass:{step:'G',alter:0,octave:2}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'D',alter:0,octave:4}, soprano:{step:'B',alter:0,octave:4} },
        c2Init: { roman: 'V', bass:{step:'G',alter:0,octave:2}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} }
      },
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'Bass 3rd/6th (2 Common Tones)',
        title: 'เชื่อมคอร์ด I → vi (เก็บ 2 Common Tones)',
        desc: 'เบสลงคู่ 3 (C→A) เก็บโน้ต C และ E ไว้ในแนวเดิม แล้วขยับแนวที่เหลือเพียง 1 ขั้น',
        c1: { roman: 'I',  bass:{step:'C',alter:0,octave:3}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
        c2Sol: { roman: 'vi', bass:{step:'A',alter:0,octave:2}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
        c2Init: { roman: 'vi', bass:{step:'A',alter:0,octave:2}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'D',alter:0,octave:5} }
      },
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'Bass 2nd (Contrary Motion)',
        title: 'เชื่อมคอร์ด IV → V (3 แนวบนสวนทางเบส)',
        desc: 'เบสขึ้นคู่ 2 (F→G) ไม่มี Common Tone ให้เคลื่อนทั้ง 3 แนวบนสวนทางลงเพื่อกัน Parallel 5th/8ve',
        c1: { roman: 'IV', bass:{step:'F',alter:0,octave:2}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
        c2Sol: { roman: 'V', bass:{step:'G',alter:0,octave:2}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'D',alter:0,octave:4}, soprano:{step:'B',alter:0,octave:4} },
        c2Init: { roman: 'V', bass:{step:'G',alter:0,octave:2}, tenor:{step:'B',alter:0,octave:3}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'D',alter:0,octave:5} }
      },
      {
        keyKey: 'G_maj', keyLabel: 'G Major', badge: 'Bass 4th/5th (Cadence)',
        title: 'เชื่อมคอร์ด V → I ในคีย์ G Major',
        desc: 'คลี่คลาย Leading Tone (F♯ → G) และเก็บ Common Tone (D) ให้ถูกต้องตามหลัก 4 แนว',
        c1: { roman: 'V', bass:{step:'D',alter:0,octave:3}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'D',alter:0,octave:4}, soprano:{step:'F',alter:1,octave:4} },
        c2Sol: { roman: 'I', bass:{step:'G',alter:0,octave:2}, tenor:{step:'B',alter:0,octave:3}, alto:{step:'D',alter:0,octave:4}, soprano:{step:'G',alter:0,octave:4} },
        c2Init: { roman: 'I', bass:{step:'G',alter:0,octave:2}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'F',alter:1,octave:4} }
      }
    ];
    return shuffle(presets).slice(0, count).map((p, idx) => ({
      kind: 'write',
      writeMode: 'partwriting',
      keyKey: p.keyKey,
      keyLabel: p.keyLabel,
      badge: p.badge,
      title: `ข้อที่ ${idx + 1}: ${p.title}`,
      subMobile: `คีย์ ${p.keyLabel} | ปรับ S, A, T ในคอร์ดที่ 2 (${p.c2Sol.roman})`,
      desc: p.desc,
      c1: JSON.parse(JSON.stringify(p.c1)),
      c2Sol: JSON.parse(JSON.stringify(p.c2Sol)),
      c2Init: JSON.parse(JSON.stringify(p.c2Init)),
      voiceLabels: ['Soprano', 'Alto', 'Tenor']
    }));
  }

  // 9. MINOR SCALE
  function genMinorScaleQuiz(count) {
    const types = [
      { id: 'Natural Minor',  iv: [0,2,3,5,7,8,10,12], half: [1,4], desc: 'ตรงตาม Key Signature ไม่มีโน้ตยกเสียง (ครึ่งเสียง 2–3, 5–6)' },
      { id: 'Harmonic Minor', iv: [0,2,3,5,7,8,11,12], half: [1,4,6], desc: 'ยกขั้นที่ 7 ขึ้นครึ่งเสียงเพื่อสร้าง Leading Tone (มีคู่ 2nd Augmented 6–7)' },
      { id: 'Melodic Minor',  iv: [0,2,3,5,7,9,11,12], half: [1,6], desc: 'ขาขึ้นยกทั้งขั้นที่ 6 และ 7 ขึ้นครึ่งเสียงเพื่อให้ทำนองลื่นไหล' }
    ];
    const roots = [
      { step: 'A', alter: 0, oct: 4 }, { step: 'D', alter: 0, oct: 4 },
      { step: 'E', alter: 0, oct: 4 }, { step: 'C', alter: 0, oct: 4 },
      { step: 'G', alter: 0, oct: 4 }, { step: 'B', alter: 0, oct: 3 }
    ];
    const out = [];
    for (let i = 0; i < count; i++) {
      const t = types[i % types.length];
      const r = pick(roots);
      const notes = spellFromRoot(r.step, r.alter, r.oct, t.iv, [0,1,2,3,4,5,6,7]);
      const rName = formatNote(r, false);
      const opts = shuffle([
        { key: 'Natural Minor', label: 'Natural Minor' },
        { key: 'Harmonic Minor', label: 'Harmonic Minor' },
        { key: 'Melodic Minor', label: 'Melodic Minor (ขาขึ้น)' },
        { key: 'Major Scale', label: 'Major Scale' }
      ]);
      out.push({
        kind: 'mcq',
        renderType: 'scale',
        keyLabel: `${rName} Minor`,
        badge: 'Minor Scale Type',
        title: `ข้อที่ ${i + 1}: บันไดเสียง ${rName} บนบรรทัดนี้คือ Minor ชนิดใด?`,
        subMobile: `สังเกตขั้นที่ 6 และ 7 ของสเกล ${rName}`,
        desc: `ตรวจสอบโน้ตขั้นที่ 6 และ 7 ของบันไดเสียงเริ่มต้นที่ ${rName} บนบรรทัด 5 เส้น`,
        notes,
        halfSteps: t.half,
        answer: t.id,
        options: opts,
        explain: `คำตอบคือ ${rName} ${t.id} — ${t.desc}`
      });
    }
    return shuffle(out);
  }

  // 10. MODE IN MELODIC MINOR
  function genMelodicModesQuiz(count) {
    const defs = [
      { name: 'Melodic Minor',    iv: [0,2,3,5,7,9,11,12], desc: 'โหมดที่ 1: 1 – 2 – ♭3 – 4 – 5 – 6 – 7 (ใช้กับ m(maj7))' },
      { name: 'Dorian ♭2',        iv: [0,1,3,5,7,9,10,12], desc: 'โหมดที่ 2: 1 – ♭2 – ♭3 – 4 – 5 – 6 – ♭7 (Phrygian ♮6)' },
      { name: 'Lydian Augmented', iv: [0,2,4,6,8,9,11,12], desc: 'โหมดที่ 3: 1 – 2 – 3 – ♯4 – ♯5 – 6 – 7 (ใช้กับ maj7♯5)' },
      { name: 'Lydian Dominant',  iv: [0,2,4,6,7,9,10,12], desc: 'โหมดที่ 4: 1 – 2 – 3 – ♯4 – 5 – 6 – ♭7 (ใช้กับ 7♯11)' },
      { name: 'Mixolydian ♭6',    iv: [0,2,4,5,7,8,10,12], desc: 'โหมดที่ 5: 1 – 2 – 3 – 4 – 5 – ♭6 – ♭7' },
      { name: 'Locrian ♮2',       iv: [0,2,3,5,6,8,10,12], desc: 'โหมดที่ 6: 1 – 2 – ♭3 – 4 – ♭5 – ♭6 – ♭7 (ใช้กับ m7♭5)' },
      { name: 'Altered Scale',    iv: [0,1,3,4,6,8,10,12], desc: 'โหมดที่ 7 (Super Locrian): 1 – ♭2 – ♯2 – 3 – ♭5 – ♭6 – ♭7' }
    ];
    const picked = shuffle(defs).slice(0, count);
    return picked.map((m, idx) => {
      const notes = spellFromRoot('C', 0, 4, m.iv, [0,1,2,3,4,5,6,7]);
      const distractors = shuffle(defs.filter(x => x.name !== m.name)).slice(0, 3);
      return {
        kind: 'mcq',
        renderType: 'scale',
        keyLabel: 'Melodic Minor',
        badge: 'Melodic Minor Mode',
        title: `ข้อที่ ${idx + 1}: โหมดใน Melodic Minor นี้มีชื่อว่าอะไร?`,
        subMobile: 'สังเกตโน้ตเปลี่ยนเสียงเทียบกับสเกล C',
        desc: 'ดูโครงสร้างโน้ตบนบรรทัด 5 เส้นและฟังเสียง แล้วเลือกชื่อโหมดใน Melodic Minor ให้ถูกต้อง',
        notes,
        halfSteps: [],
        answer: m.name,
        options: shuffle([m, ...distractors]).map(x => ({ key: x.name, label: x.name })),
        explain: `${m.name} — ${m.desc}`
      };
    });
  }

  // 11. SECONDARY DOMINANT
  function genSecDomQuiz(count) {
    const bank = [
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'V/V → V',
        title: 'คอร์ด D Major (ที่มีโน้ต F♯) ส่งเข้าคอร์ด G ในคีย์ C Major คือสัญลักษณ์ใด?',
        chords: [
          { roman: '?', bass:{step:'D',alter:0,octave:3}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'D',alter:0,octave:4}, soprano:{step:'F',alter:1,octave:4} },
          { roman: 'V', bass:{step:'G',alter:0,octave:2}, tenor:{step:'B',alter:0,octave:3}, alto:{step:'D',alter:0,octave:4}, soprano:{step:'G',alter:0,octave:4} }
        ],
        answer: 'V/V',
        options: ['V/V', 'V/ii', 'V/vi', 'V/IV'],
        explain: 'D Major เป็น Dominant ของคอร์ด G (V ในคีย์ C) จึงเขียนเป็น V/V (Five of Five)'
      },
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'V/ii → ii',
        title: 'คอร์ด A7 (มีโน้ต C♯) ส่งเข้าคอร์ด Dm ในคีย์ C Major คือสัญลักษณ์ใด?',
        chords: [
          { roman: '?',  bass:{step:'A',alter:0,octave:2}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'C',alter:1,octave:4}, soprano:{step:'E',alter:0,octave:4} },
          { roman: 'ii', bass:{step:'D',alter:0,octave:3}, tenor:{step:'F',alter:0,octave:3}, alto:{step:'D',alter:0,octave:4}, soprano:{step:'A',alter:0,octave:4} }
        ],
        answer: 'V⁷/ii',
        options: ['V⁷/ii', 'V⁷/V', 'V⁷/vi', 'V⁷/iii'],
        explain: 'A7 เป็น Dominant 7th ของ Dm (ii ในคีย์ C) โดยมี C♯ เป็น Secondary Leading Tone ส่งขึ้นไป D'
      },
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'V/vi → vi',
        title: 'คอร์ด E7 (มีโน้ต G♯) ส่งเข้าคอร์ด Am ในคีย์ C Major คือสัญลักษณ์ใด?',
        chords: [
          { roman: '?',  bass:{step:'E',alter:0,octave:3}, tenor:{step:'D',alter:0,octave:4}, alto:{step:'G',alter:1,octave:4}, soprano:{step:'B',alter:0,octave:4} },
          { roman: 'vi', bass:{step:'A',alter:0,octave:2}, tenor:{step:'C',alter:0,octave:4}, alto:{step:'A',alter:0,octave:4}, soprano:{step:'E',alter:0,octave:4} }
        ],
        answer: 'V⁷/vi',
        options: ['V⁷/vi', 'V⁷/V', 'V⁷/IV', 'V⁷/ii'],
        explain: 'E7 ส่งเข้าหาคอร์ด Am (vi ในคีย์ C) จึงเรียกว่า V⁷/vi'
      },
      {
        keyKey: 'C_maj', keyLabel: 'C Major', badge: 'V⁷/IV → IV',
        title: 'คอร์ด C7 (มีโน้ต B♭) ส่งเข้าคอร์ด F ในคีย์ C Major คือสัญลักษณ์ใด?',
        chords: [
          { roman: '?',  bass:{step:'C',alter:0,octave:3}, tenor:{step:'B',alter:-1,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'G',alter:0,octave:4} },
          { roman: 'IV', bass:{step:'F',alter:0,octave:2}, tenor:{step:'A',alter:0,octave:3},  alto:{step:'F',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} }
        ],
        answer: 'V⁷/IV',
        options: ['V⁷/IV', 'V⁷/V', 'V⁷/ii', 'V⁷/vi'],
        explain: 'C7 เติม ♭7 (B♭) เพื่อดึงเข้าหาคอร์ด IV (F Major) จึงเรียกว่า V⁷/IV'
      },
      {
        keyKey: 'G_maj', keyLabel: 'G Major', badge: 'V/V in G Major',
        title: 'คอร์ด A Major (มีโน้ต C♯) ส่งเข้าคอร์ด D ในคีย์ G Major คือสัญลักษณ์ใด?',
        chords: [
          { roman: '?', bass:{step:'A',alter:0,octave:2}, tenor:{step:'E',alter:0,octave:3}, alto:{step:'A',alter:0,octave:4}, soprano:{step:'C',alter:1,octave:5} },
          { roman: 'V', bass:{step:'D',alter:0,octave:3}, tenor:{step:'F',alter:1,octave:3}, alto:{step:'A',alter:0,octave:4}, soprano:{step:'D',alter:0,octave:5} }
        ],
        answer: 'V/V',
        options: ['V/V', 'V/IV', 'V/ii', 'V/vi'],
        explain: 'ในคีย์ G Major คอร์ด V คือ D ดังนั้น A Major ที่ส่งเข้าหา D จึงเป็น V/V'
      }
    ];
    return shuffle(bank).slice(0, count).map((q, idx) => ({
      kind: 'mcq',
      renderType: 'grand',
      keyKey: q.keyKey,
      keyLabel: q.keyLabel,
      badge: q.badge,
      title: `ข้อที่ ${idx + 1}: ${q.title}`,
      subMobile: `คีย์ ${q.keyLabel} | ดูโน้ตแปลงเสียงบน Grand Staff`,
      desc: q.title,
      chords: q.chords,
      answer: q.answer,
      options: shuffle(q.options).map(o => ({ key: o, label: o })),
      explain: q.explain
    }));
  }

  // 12. MODULATION
  function genModulationQuiz(count) {
    const bank = [
      {
        keyKey: 'C_maj', keyLabel: 'C → G Major', badge: 'Pivot Chord Modulation',
        title: 'การเปลี่ยนคีย์ C Major → G Major คอร์ด Am ทำหน้าที่ Pivot Chord อย่างไร?',
        chords: [
          { roman: 'I',      bass:{step:'C',alter:0,octave:3}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
          { roman: 'vi = ii',bass:{step:'A',alter:0,octave:2}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
          { roman: 'V (G)',  bass:{step:'D',alter:0,octave:3}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'F',alter:1,octave:4}, soprano:{step:'D',alter:0,octave:5} },
          { roman: 'I (G)',  bass:{step:'G',alter:0,octave:2}, tenor:{step:'B',alter:0,octave:3}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'D',alter:0,octave:5} }
        ],
        answer: 'vi ใน C = ii ใน G',
        options: ['vi ใน C = ii ใน G', 'ii ใน C = vi ใน G', 'IV ใน C = V ใน G', 'iii ใน C = I ใน G'],
        explain: 'Am เป็นคอร์ด vi ในคีย์ C และเป็น ii ในคีย์ G จากนั้นส่งเข้า V (D) → I (G) ยืนยันคีย์ใหม่'
      },
      {
        keyKey: 'C_maj', keyLabel: 'C → F Major', badge: 'Pivot Chord Modulation',
        title: 'การเปลี่ยนคีย์ C Major → F Major คอร์ด Dm ทำหน้าที่ Pivot Chord อย่างไร?',
        chords: [
          { roman: 'I',      bass:{step:'C',alter:0,octave:3}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
          { roman: 'ii = vi',bass:{step:'D',alter:0,octave:3}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'D',alter:0,octave:5} },
          { roman: 'V⁷ (F)', bass:{step:'C',alter:0,octave:3}, tenor:{step:'B',alter:-1,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
          { roman: 'I (F)',  bass:{step:'F',alter:0,octave:2}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} }
        ],
        answer: 'ii ใน C = vi ใน F',
        options: ['ii ใน C = vi ใน F', 'vi ใน C = ii ใน F', 'V ใน C = IV ใน F', 'I ใน C = ii ใน F'],
        explain: 'Dm เป็น ii ในคีย์ C และเป็น vi ในคีย์ F แล้วตามด้วย C7 (มี B♭) → F ยืนยันคีย์ F Major'
      },
      {
        keyKey: 'C_maj', keyLabel: 'C → A Minor', badge: 'Relative Minor Modulation',
        title: 'การเปลี่ยนคีย์ C Major → A Minor โน้ตใดที่ปรากฏขึ้นเพื่อยืนยันคีย์ A Minor?',
        chords: [
          { roman: 'I',     bass:{step:'C',alter:0,octave:3}, tenor:{step:'G',alter:0,octave:3}, alto:{step:'E',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} },
          { roman: 'ii = iv',bass:{step:'D',alter:0,octave:3}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'D',alter:0,octave:5} },
          { roman: 'V (Am)',bass:{step:'E',alter:0,octave:3}, tenor:{step:'B',alter:0,octave:3}, alto:{step:'G',alter:1,octave:4}, soprano:{step:'E',alter:0,octave:5} },
          { roman: 'i (Am)',bass:{step:'A',alter:0,octave:2}, tenor:{step:'C',alter:0,octave:4}, alto:{step:'A',alter:0,octave:4}, soprano:{step:'E',alter:0,octave:5} }
        ],
        answer: 'G♯ (Leading Tone ของ A Minor)',
        options: ['G♯ (Leading Tone ของ A Minor)', 'F♯ (Leading Tone ของ G)', 'B♭ (ขั้นที่ 4 ของ F)', 'C♯ (Leading Tone ของ D)'],
        explain: 'G♯ เป็น Leading Tone ของคีย์ A Minor ในคอร์ด E (V) → Am (i)'
      },
      {
        keyKey: 'G_maj', keyLabel: 'Closely Related Keys', badge: 'Closely Related Keys',
        title: 'คีย์ใดต่อไปนี้ถือเป็น Closely Related Key ของ G Major (ต่างกันไม่เกิน 1 เครื่องหมาย)?',
        chords: [
          { roman: 'G (1♯)', bass:{step:'G',alter:0,octave:2}, tenor:{step:'D',alter:0,octave:4}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'B',alter:0,octave:4} },
          { roman: 'D (2♯)', bass:{step:'D',alter:0,octave:3}, tenor:{step:'A',alter:0,octave:3}, alto:{step:'F',alter:1,octave:4}, soprano:{step:'D',alter:0,octave:5} }
        ],
        answer: 'D Major (2♯)',
        options: ['D Major (2♯)', 'A♭ Major (4♭)', 'E Major (4♯)', 'B♭ Major (2♭)'],
        explain: 'G Major (1♯) มี Closely Related Keys คือ C(0♯), D(2♯), Em(1♯), Am(0♯), Bm(2♯)'
      },
      {
        keyKey: 'F_maj', keyLabel: 'F → C Major', badge: 'Dominant Modulation',
        title: 'การเปลี่ยนคีย์ F Major (1♭) → C Major (0♯/♭) ต้องใช้เครื่องหมายใดยกเลิก B♭?',
        chords: [
          { roman: 'I (F)', bass:{step:'F',alter:0,octave:2}, tenor:{step:'C',alter:0,octave:4}, alto:{step:'F',alter:0,octave:4}, soprano:{step:'A',alter:0,octave:4} },
          { roman: 'V (C)', bass:{step:'G',alter:0,octave:2}, tenor:{step:'D',alter:0,octave:4}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'B',alter:0,octave:4} },
          { roman: 'I (C)', bass:{step:'C',alter:0,octave:3}, tenor:{step:'E',alter:0,octave:4}, alto:{step:'G',alter:0,octave:4}, soprano:{step:'C',alter:0,octave:5} }
        ],
        answer: 'B♮ (Leading Tone ของ C)',
        options: ['B♮ (Leading Tone ของ C)', 'E♭', 'F♯', 'C♯'],
        explain: 'การเปลี่ยนจาก F Major ไป C Major ต้องใช้ B♮ เพื่อสร้าง Leading Tone ในคอร์ด G (V) → C (I)'
      }
    ];
    return shuffle(bank).slice(0, count).map((q, idx) => ({
      kind: 'mcq',
      renderType: 'grand',
      keyKey: q.keyKey,
      keyLabel: q.keyLabel,
      badge: q.badge,
      title: `ข้อที่ ${idx + 1}: ${q.title}`,
      subMobile: `${q.keyLabel} | ${q.badge}`,
      desc: q.title,
      chords: q.chords,
      answer: q.answer,
      options: shuffle(q.options).map(o => ({ key: o, label: o })),
      explain: q.explain
    }));
  }

  function generateQuestionsForTopic(topic, count = 5) {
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
  let isSubmitted = false;
  let isViewingSolution = false;

  // State สำหรับโหมดเขียนโน้ต (chords, inversions, partwriting)
  let editableNotes = []; // array of note objects
  let selectedVoiceIdx = 0;

  // ==================== RENDER STAFF (VEXFLOW 4.2.2) ====================
  function renderCurrentStaff() {
    const q = questions[currentIndex];
    const container = document.getElementById('staff-container');
    if (!q || !container) return;

    if (q.kind === 'mcq') {
      if (q.renderType === 'scale') {
        const halfs = isSubmitted ? (q.halfSteps || []) : [];
        container.innerHTML = StaffRenderer.renderScaleSvg(q.notes, halfs);
      } else if (q.renderType === 'chord') {
        StaffRenderer.renderLessonExamples(container, [{ notes: q.notes, label: '', sublabel: '' }], '', 'treble');
      } else if (q.renderType === 'grand') {
        const r = new StaffRenderer(container, { chordWidth: q.chords.length > 2 ? 96 : 120, colorCoded: true, showErrors: false });
        r.render(q.chords, q.keyKey || 'C_maj', null);
      }
      return;
    }

    // WRITE MODE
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
      // จัดเรียงตาม midi เพื่อไม่ให้ VexFlow crash แต่จำ index เดิมไว้ลงสี
      const indexed = all.map((n, i) => ({ note: n, origIdx: i, midi: noteToMidi(n) }))
        .sort((a, b) => a.midi - b.midi);

      const specs = indexed.map(item => StaffRenderer.noteToVexSpec(item.note, null));
      const sn = new VF.StaveNote({
        clef: q.clef || 'treble',
        keys: specs.map(s => s.vexKey),
        duration: 'w'
      });

      indexed.forEach((item, idx) => {
        if (specs[idx].explicitAcc) sn.addModifier(new VF.Accidental(specs[idx].explicitAcc), idx);
        let color = '#1e293b';
        if (isViewingSolution) {
          color = item.origIdx === 0 ? '#0f172a' : '#059669';
        } else if (item.origIdx === 0) {
          color = '#0f172a';
        } else if (!isSubmitted && (item.origIdx - 1) === selectedVoiceIdx) {
          color = '#4f46e5';
        }
        sn.setKeyStyle(idx, { fillStyle: color, strokeStyle: color });
      });

      const voice = new VF.Voice({ num_beats: 4, beat_value: 4 }).setStrict(false).addTickables([sn]);
      new VF.Formatter().joinVoices([voice]).format([voice], 220);
      voice.draw(context, stave);

      const svg = container.querySelector('svg');
      if (svg) {
        svg.setAttribute('viewBox', `0 0 ${svgWidth} ${svgHeight}`);
      }
    } else if (q.writeMode === 'partwriting') {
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
      const analysis = (isSubmitted && !isViewingSolution && typeof HarmonyRules !== 'undefined')
        ? HarmonyRules.analyze([q.c1, c2], q.keyKey)
        : null;
      r.render([q.c1, c2], q.keyKey, analysis);
    }
  }

  // ==================== AUDIO ====================
  function playCurrentAudio() {
    const q = questions[currentIndex];
    if (!q) return;
    if (q.kind === 'mcq') {
      if (q.renderType === 'scale') playScaleSequence(q.notes);
      else if (q.renderType === 'chord') playNotesSimultaneous(q.notes, 1.4);
      else if (q.renderType === 'grand') playChordProgression(q.chords);
    } else if (q.writeMode === 'single-staff') {
      const upper = isViewingSolution ? q.solutionEditable : editableNotes;
      playNotesSimultaneous([q.lockedNote, ...upper], 1.4);
    } else if (q.writeMode === 'partwriting') {
      const c2 = isViewingSolution
        ? q.c2Sol
        : { bass: q.c2Sol.bass, soprano: editableNotes[0], alto: editableNotes[1], tenor: editableNotes[2] };
      playChordProgression([q.c1, c2]);
    }
  }

  // ==================== UI UPDATES ====================
  function updateWriteDockUI() {
    const q = questions[currentIndex];
    const grid = document.getElementById('voice-buttons-grid');
    const hint = document.getElementById('write-target-hint');
    const activeNotes = isViewingSolution ? (q.writeMode === 'partwriting' ? [q.c2Sol.soprano, q.c2Sol.alto, q.c2Sol.tenor] : q.solutionEditable) : editableNotes;

    grid.className = `grid gap-1.5 ${activeNotes.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`;
    grid.innerHTML = '';
    activeNotes.forEach((n, idx) => {
      const isSelected = !isSubmitted && idx === selectedVoiceIdx;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `py-2 px-2 rounded-xl border text-xs lg:text-sm font-bold flex flex-col items-center justify-center transition ${
        isSelected
          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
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
          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 disabled:opacity-50'
      }`;
    });

    document.getElementById('btn-pitch-up').disabled = isSubmitted;
    document.getElementById('btn-pitch-down').disabled = isSubmitted;
    document.getElementById('write-pre-submit').classList.toggle('hidden', isSubmitted);
    document.getElementById('write-post-submit').classList.toggle('hidden', !isSubmitted);
    document.getElementById('btn-show-solution').textContent = isViewingSolution ? 'กลับไปดูคำตอบของคุณ' : 'ดูเฉลยบนบรรทัด';
  }

  function showFeedback(isCorrect, title, detail) {
    const box = document.getElementById('feedback-box');
    const icon = document.getElementById('feedback-icon');
    const tEl = document.getElementById('feedback-title');
    const dEl = document.getElementById('feedback-detail');
    box.classList.remove('hidden', 'bg-emerald-50/95', 'border-emerald-300', 'text-emerald-900', 'bg-rose-50/95', 'border-rose-300', 'text-rose-900');
    if (isCorrect) {
      box.classList.add('bg-emerald-50/95', 'border-emerald-300', 'text-emerald-900');
      icon.textContent = '✅';
    } else {
      box.classList.add('bg-rose-50/95', 'border-rose-300', 'text-rose-900');
      icon.textContent = '❌';
    }
    tEl.textContent = title;
    dEl.textContent = detail;
  }

  function hideFeedback() {
    document.getElementById('feedback-box').classList.add('hidden');
  }

  function loadQuestion(index) {
    currentIndex = index;
    isSubmitted = false;
    isViewingSolution = false;
    selectedVoiceIdx = 0;

    const q = questions[currentIndex];
    document.getElementById('q-current').textContent = String(currentIndex + 1);
    document.getElementById('q-total').textContent = String(questions.length);
    document.getElementById('q-key-pill').textContent = q.keyLabel;
    document.getElementById('q-badge').textContent = q.badge;
    document.getElementById('q-title').textContent = q.title;
    document.getElementById('q-sub-mobile').textContent = q.subMobile;
    document.getElementById('q-desc').textContent = q.desc;
    hideFeedback();

    const dockWrite = document.getElementById('dock-write');
    const dockMcq = document.getElementById('dock-mcq');
    const legend = document.getElementById('staff-legend');

    if (q.kind === 'write') {
      dockWrite.classList.remove('hidden');
      dockWrite.classList.add('flex');
      dockMcq.classList.add('hidden');
      dockMcq.classList.remove('flex');
      if (legend) legend.classList.remove('lg:hidden');

      if (q.writeMode === 'single-staff') {
        editableNotes = q.initialEditable.map(n => ({ ...n }));
      } else {
        editableNotes = [
          { ...q.c2Init.soprano },
          { ...q.c2Init.alto },
          { ...q.c2Init.tenor }
        ];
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
      q.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.val = opt.key;
        btn.className = 'choice-btn py-3 px-2.5 lg:py-4 lg:px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-300 text-slate-800 font-bold text-xs lg:text-sm text-center';
        btn.textContent = opt.label;
        btn.addEventListener('click', () => handleMcqAnswer(opt.key));
        optGrid.appendChild(btn);
      });
      renderCurrentStaff();
    }
  }

  function handleMcqAnswer(val) {
    if (isSubmitted) return;
    isSubmitted = true;
    const q = questions[currentIndex];
    const isCorrect = val === q.answer;
    if (isCorrect) {
      score++;
      document.getElementById('score-display').textContent = String(score);
    }

    document.querySelectorAll('#mcq-options-grid .choice-btn').forEach(btn => {
      btn.disabled = true;
      const v = btn.dataset.val;
      btn.classList.remove('bg-slate-50', 'hover:bg-indigo-50', 'border-slate-200', 'text-slate-800');
      if (v === q.answer) {
        btn.classList.add('bg-emerald-600', 'border-emerald-600', 'text-white', 'shadow-sm');
      } else if (v === val && !isCorrect) {
        btn.classList.add('bg-rose-500', 'border-rose-500', 'text-white');
      } else {
        btn.classList.add('bg-slate-100', 'border-slate-200', 'text-slate-400');
      }
    });

    document.getElementById('mcq-status-hint').textContent = isCorrect ? 'ตอบถูกต้อง!' : 'ลองดูเฉลยด้านบน';
    document.getElementById('btn-next-mcq').disabled = false;
    showFeedback(isCorrect, isCorrect ? 'ถูกต้อง! เยี่ยมมาก' : 'ยังไม่ถูกต้อง', q.explain);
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
      // ตรวจสอบว่าโน้ตล่างสุดยังคงเป็น lockedNote (สำคัญสำหรับ Inversion)
      const bassLowest = editableNotes.every(n => noteToMidi(n) > noteToMidi(q.lockedNote));
      isCorrect = sameSet && bassLowest;
      detail = isCorrect
        ? `โน้ตครบสมบูรณ์: ${q.solutionNames}`
        : `เฉลยที่ถูกต้องคือ ${q.solutionNames} (กด "ดูเฉลยบนบรรทัด" เพื่อเปรียบเทียบ)`;
    } else if (q.writeMode === 'partwriting') {
      const c2 = {
        roman: q.c2Sol.roman,
        bass: q.c2Sol.bass,
        soprano: editableNotes[0],
        alto: editableNotes[1],
        tenor: editableNotes[2]
      };
      if (typeof HarmonyRules !== 'undefined' && HarmonyRules.analyze) {
        const res = HarmonyRules.analyze([q.c1, c2], q.keyKey);
        const errs = (res && res.errors) ? res.errors : [];
        isCorrect = errs.length === 0;
        detail = isCorrect
          ? 'ผ่านกฎการประสานเสียง 4 แนวครบทุกข้อ (ไม่เกิด Parallel 5th/8ve, Spacing และ Chord Tones ถูกต้อง)'
          : `พบข้อควรแก้ไข: ${errs.slice(0, 2).map(e => e.title || e.message).join(' • ')}`;
      } else {
        isCorrect = true;
        detail = 'บันทึกคำตอบเรียบร้อยแล้ว';
      }
    }

    if (isCorrect) {
      score++;
      document.getElementById('score-display').textContent = String(score);
    }

    document.getElementById('btn-next-write').textContent = currentIndex < questions.length - 1 ? 'ข้อถัดไป ➔' : 'ดูสรุปคะแนน 🎓';
    showFeedback(isCorrect, isCorrect ? 'ถูกต้อง! ยอดเยี่ยมมาก' : 'ยังไม่ผ่านเกณฑ์ ลองดูเฉลย', detail);
    updateWriteDockUI();
    renderCurrentStaff();
    playCurrentAudio();
  }

  function showFinalSummary() {
    const total = questions.length;
    document.getElementById('final-score').textContent = String(score);
    document.getElementById('final-total').textContent = String(total);
    document.getElementById('summary-subtitle').textContent = `คุณทำแบบฝึกหัด ${topicMeta.title} ครบทั้ง ${total} ข้อเรียบร้อยแล้ว`;
    const ratio = score / total;
    document.getElementById('final-message').textContent =
      ratio === 1 ? 'สมบูรณ์แบบ! คุณเข้าใจบทเรียนนี้ได้อย่างแม่นยำ 100%'
      : ratio >= 0.6 ? 'ทำได้ดีมาก! ฝึกเพิ่มอีกนิดจะยิ่งคล่องแคล่วขึ้น'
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
    if (currentIndex < questions.length - 1) {
      loadQuestion(currentIndex + 1);
    } else {
      showFinalSummary();
    }
  }

  // ==================== INIT ====================
  window.addEventListener('DOMContentLoaded', () => {
    document.title = `แบบฝึกหัด: ${topicMeta.title} • Harmony Studio`;
    document.getElementById('header-topic-title').textContent = topicMeta.title;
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

    document.getElementById('btn-restart').addEventListener('click', () => {
      score = 0;
      document.getElementById('score-display').textContent = '0';
      questions = generateQuestionsForTopic(topicId, topicMeta.total);
      const modal = document.getElementById('summary-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      loadQuestion(0);
    });

    window.addEventListener('keydown', (e) => {
      if (isSubmitted || !questions[currentIndex] || questions[currentIndex].kind !== 'write') return;
      if (e.key === 'ArrowUp') { e.preventDefault(); movePitch(1); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); movePitch(-1); }
    });

    questions = generateQuestionsForTopic(topicId, topicMeta.total);
    loadQuestion(0);
  });
})();
