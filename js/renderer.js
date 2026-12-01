/**
 * Harmony Studio - VexFlow 4.2.2 Music Notation Renderer
 * เรนเดอร์บรรทัด 5 เส้นมาตรฐานสากลด้วย VexFlow 4.2.2 ทั้ง Grand Staff (SATB),
 * บรรทัดเดี่ยว (Treble/Bass), สเกล และตัวอย่างคอร์ดในบทเรียน
 */

class StaffRenderer {
  constructor(containerId, options = {}) {
    this.container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
    this.options = Object.assign({
      chordWidth: 105,
      colorCoded: true,
      showErrors: true,
      showSpacingBadges: true,
      showParallelLines: true,
      showCommonToneTies: true
    }, options);

    this.selectedChordIndex = -1;
    this.selectedVoice = 'soprano';
    this.onSelectCallback = null;
    this.lastChords = [];
    this.lastKey = 'C_maj';
    this.lastAnalysis = null;

    this.VOICE_COLORS = {
      soprano: '#2563eb',
      alto:    '#059669',
      tenor:   '#d97706',
      bass:    '#7c3aed'
    };

    this.VOICE_COLORS_MONO = {
      soprano: '#0f172a',
      alto:    '#0f172a',
      tenor:   '#0f172a',
      bass:    '#0f172a'
    };
  }

  setOnSelect(callback) {
    this.onSelectCallback = callback;
  }

  setSelected(chordIndex, voice) {
    this.selectedChordIndex = chordIndex;
    if (voice) this.selectedVoice = voice;
    if (this.lastChords && this.lastChords.length) {
      this.render(this.lastChords, this.lastKey, this.lastAnalysis);
    }
  }

  static mapKeyToVex(keyKey) {
    if (!keyKey) return 'C';
    const map = {
      'C_maj': 'C', 'G_maj': 'G', 'D_maj': 'D', 'A_maj': 'A', 'E_maj': 'E',
      'B_maj': 'B', 'Fs_maj': 'F#', 'F#_maj': 'F#', 'Gb_maj': 'Gb',
      'Db_maj': 'Db', 'Ab_maj': 'Ab', 'Eb_maj': 'Eb', 'Bb_maj': 'Bb', 'F_maj': 'F',
      'A_min': 'Am', 'E_min': 'Em', 'B_min': 'Bm', 'Fs_min': 'F#m', 'F#_min': 'F#m',
      'Cs_min': 'C#m', 'C#_min': 'C#m', 'D_min': 'Dm', 'G_min': 'Gm', 'C_min': 'Cm', 'F_min': 'Fm'
    };
    if (map[keyKey]) return map[keyKey];
    const valid = ['C','G','D','A','E','B','F#','C#','F','Bb','Eb','Ab','Db','Gb','Cb',
                   'Am','Em','Bm','F#m','C#m','G#m','D#m','A#m','Dm','Gm','Cm','Fm','Bbm','Ebm','Abm'];
    if (valid.includes(keyKey)) return keyKey;
    return 'C';
  }

  static getKeySigMap(keyKey) {
    const vexKey = StaffRenderer.mapKeyToVex(keyKey);
    const sigs = {
      'C': {}, 'Am': {},
      'G': { F: 1 }, 'Em': { F: 1 },
      'D': { F: 1, C: 1 }, 'Bm': { F: 1, C: 1 },
      'A': { F: 1, C: 1, G: 1 }, 'F#m': { F: 1, C: 1, G: 1 },
      'E': { F: 1, C: 1, G: 1, D: 1 }, 'C#m': { F: 1, C: 1, G: 1, D: 1 },
      'B': { F: 1, C: 1, G: 1, D: 1, A: 1 }, 'G#m': { F: 1, C: 1, G: 1, D: 1, A: 1 },
      'F#': { F: 1, C: 1, G: 1, D: 1, A: 1, E: 1 },
      'F': { B: -1 }, 'Dm': { B: -1 },
      'Bb': { B: -1, E: -1 }, 'Gm': { B: -1, E: -1 },
      'Eb': { B: -1, E: -1, A: -1 }, 'Cm': { B: -1, E: -1, A: -1 },
      'Ab': { B: -1, E: -1, A: -1, D: -1 }, 'Fm': { B: -1, E: -1, A: -1, D: -1 },
      'Db': { B: -1, E: -1, A: -1, D: -1, G: -1 }, 'Bbm': { B: -1, E: -1, A: -1, D: -1, G: -1 },
      'Gb': { B: -1, E: -1, A: -1, D: -1, G: -1, C: -1 }
    };
    return sigs[vexKey] || {};
  }

  static alterToAccStr(alter) {
    if (alter === 1) return '#';
    if (alter === -1) return 'b';
    if (alter === 2) return '##';
    if (alter === -2) return 'bb';
    return '';
  }

  static noteToVexSpec(note, keySigMap = null) {
    const step = (note.step || 'C').toUpperCase();
    const alter = note.alter || 0;
    const octave = (typeof note.octave === 'number') ? note.octave : 4;
    const accStr = StaffRenderer.alterToAccStr(alter);
    const vexKey = `${step.toLowerCase()}${accStr}/${octave}`;

    let explicitAcc = null;
    if (keySigMap) {
      const sigAlter = keySigMap[step] || 0;
      if (alter !== sigAlter) {
        explicitAcc = alter === 0 ? 'n' : accStr;
      }
    } else if (alter !== 0) {
      explicitAcc = accStr;
    }
    return { vexKey, explicitAcc };
  }

  static createSvgEl(tag, attrs = {}, textContent = null) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    if (textContent !== null) el.textContent = textContent;
    return el;
  }

  render(chords = this.lastChords, keyKey = this.lastKey, analysis = this.lastAnalysis) {
    this.lastChords = chords || [];
    this.lastKey = keyKey || 'C_maj';
    this.lastAnalysis = analysis || null;
    if (!this.container) return;

    if (typeof Vex === 'undefined' || !Vex.Flow) {
      this.container.innerHTML = '<div style="padding:14px;color:#64748b;font-size:0.85rem;text-align:center;">กำลังโหลดบรรทัด 5 เส้น...</div>';
      return;
    }

    const VF = Vex.Flow;
    const nChords = this.lastChords.length;
    if (nChords === 0) {
      this.container.innerHTML = '';
      return;
    }

    const vexKey = StaffRenderer.mapKeyToVex(this.lastKey);
    const keySigMap = StaffRenderer.getKeySigMap(this.lastKey);
    const keySigAccCount = Object.keys(keySigMap).length;
    const leftPad = 24;
    const clefKeyExtra = 62 + keySigAccCount * 12;
    const chordCol = Math.max(82, this.options.chordWidth || 105);
    const staveWidth = Math.max(240, clefKeyExtra + nChords * chordCol + 28);
    const svgWidth = staveWidth + leftPad + 16;
    const svgHeight = 258;

    this.container.innerHTML = '';
    const renderer = new VF.Renderer(this.container, VF.Renderer.Backends.SVG);
    renderer.resize(svgWidth, svgHeight);
    const context = renderer.getContext();

    const trebleStave = new VF.Stave(leftPad, 22, staveWidth);
    trebleStave.addClef('treble');
    if (vexKey !== 'C' && vexKey !== 'Am') trebleStave.addKeySignature(vexKey);
    trebleStave.setContext(context).draw();

    const bassStave = new VF.Stave(leftPad, 128, staveWidth);
    bassStave.addClef('bass');
    if (vexKey !== 'C' && vexKey !== 'Am') bassStave.addKeySignature(vexKey);
    bassStave.setContext(context).draw();

    new VF.StaveConnector(trebleStave, bassStave).setType(VF.StaveConnector.type.BRACE).setContext(context).draw();
    new VF.StaveConnector(trebleStave, bassStave).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(context).draw();
    new VF.StaveConnector(trebleStave, bassStave).setType(VF.StaveConnector.type.SINGLE_RIGHT).setContext(context).draw();

    const palette = this.options.colorCoded ? this.VOICE_COLORS : this.VOICE_COLORS_MONO;

    // ตรวจสอบว่ามีข้อผิดพลาดในคอร์ดไหนบ้าง
    const errorChordSet = new Set();
    if (this.options.showErrors && analysis && Array.isArray(analysis.errors)) {
      analysis.errors.forEach(e => {
        if (typeof e.chordIndex === 'number') errorChordSet.add(e.chordIndex);
        if (typeof e.chordIndex1 === 'number') errorChordSet.add(e.chordIndex1);
        if (typeof e.chordIndex2 === 'number') errorChordSet.add(e.chordIndex2);
      });
    }

    const buildVoiceNote = (noteObj, clef, stemDir, voiceName, chordIdx) => {
      if (!noteObj) {
        const restKey = clef === 'treble' ? 'b/4' : 'd/3';
        const r = new VF.StaveNote({ clef, keys: [restKey], duration: 'hr' });
        r.setStyle({ fillStyle: 'transparent', strokeStyle: 'transparent' });
        return r;
      }
      const spec = StaffRenderer.noteToVexSpec(noteObj, keySigMap);
      const sn = new VF.StaveNote({
        clef,
        keys: [spec.vexKey],
        duration: 'h',
        stem_direction: stemDir
      });
      if (spec.explicitAcc) {
        sn.addModifier(new VF.Accidental(spec.explicitAcc), 0);
      }
      const isSelected = chordIdx === this.selectedChordIndex && voiceName === this.selectedVoice;
      let color = palette[voiceName] || '#0f172a';
      if (isSelected) color = '#4f46e5';
      else if (errorChordSet.has(chordIdx) && this.options.showErrors) color = '#dc2626';
      sn.setStyle({ fillStyle: color, strokeStyle: color });
      return sn;
    };

    const sNotes = [];
    const aNotes = [];
    const tNotes = [];
    const bNotes = [];

    this.lastChords.forEach((ch, idx) => {
      sNotes.push(buildVoiceNote(ch.soprano, 'treble', VF.Stem.UP, 'soprano', idx));
      aNotes.push(buildVoiceNote(ch.alto, 'treble', VF.Stem.DOWN, 'alto', idx));
      tNotes.push(buildVoiceNote(ch.tenor, 'bass', VF.Stem.UP, 'tenor', idx));
      bNotes.push(buildVoiceNote(ch.bass, 'bass', VF.Stem.DOWN, 'bass', idx));
    });

    const numBeats = nChords * 2;
    const makeVoice = (notes) => {
      const v = new VF.Voice({ num_beats: numBeats, beat_value: 4 }).setStrict(false);
      v.addTickables(notes);
      return v;
    };

    const vS = makeVoice(sNotes);
    const vA = makeVoice(aNotes);
    const vT = makeVoice(tNotes);
    const vB = makeVoice(bNotes);

    const startX = Math.max(trebleStave.getNoteStartX(), bassStave.getNoteStartX());
    trebleStave.setNoteStartX(startX);
    bassStave.setNoteStartX(startX);
    const formatWidth = Math.max(120, staveWidth - (startX - leftPad) - 34);

    new VF.Formatter()
      .joinVoices([vS, vA])
      .joinVoices([vT, vB])
      .format([vS, vA, vT, vB], formatWidth);

    vS.draw(context, trebleStave);
    vA.draw(context, trebleStave);
    vT.draw(context, bassStave);
    vB.draw(context, bassStave);

    const svg = this.container.querySelector('svg');
    if (svg) {
      // คำนวณขอบล่างสุดของโน้ตและก้านโน้ตฝั่ง Bass จริงๆ เพื่อวางเลขโรมัน/ชื่อคอร์ดให้สวยงามไม่ทับบรรทัด 5 เส้น
      let lowestY = 226;
      [...bNotes, ...tNotes].forEach(sn => {
        try {
          const bb = sn.getBoundingBox();
          if (bb && typeof bb.getY === 'function' && typeof bb.getH === 'function') {
            lowestY = Math.max(lowestY, bb.getY() + bb.getH());
          }
        } catch (e) {}
      });
      const labelY = Math.ceil(lowestY + 30);
      const finalSvgH = labelY + 22;
      svg.setAttribute('height', String(finalSvgH));
      svg.setAttribute('viewBox', `0 0 ${svgWidth} ${finalSvgH}`);
      svg.setAttribute('class', 'grand-staff-svg vexflow-staff-svg');
      svg.style.width = '100%';
      svg.style.maxWidth = `${svgWidth}px`;
      svg.style.height = 'auto';
      svg.style.display = 'block';
      svg.style.margin = '0 auto';

      // วาดเลขโรมัน/ชื่อคอร์ดใต้บรรทัด Bass ด้วยฟอนต์ Serif สวยงามและไม่ชนโน้ต
      this.lastChords.forEach((ch, idx) => {
        const refNote = ch.bass ? bNotes[idx] : (ch.soprano ? sNotes[idx] : tNotes[idx]);
        const x = refNote ? (refNote.getAbsoluteX() + 5) : (startX + idx * chordCol + 20);
        const label = ch.roman || ch.label || '';
        if (label) {
          const isBad = label.includes('✗') || errorChordSet.has(idx);
          const isGood = label.includes('✓');
          const fill = isBad ? '#dc2626' : (isGood ? '#059669' : '#1e1b4b');
          svg.appendChild(StaffRenderer.createSvgEl('text', {
            x,
            y: labelY,
            'text-anchor': 'middle',
            'font-family': "Georgia, 'Times New Roman', 'Noto Sans Thai', serif",
            'font-size': label.length > 10 ? '12' : '15',
            'font-weight': '700',
            fill
          }, label));
        }

        // รองรับคลิกเลือกคอร์ดถ้ามี callback
        if (this.onSelectCallback) {
          const hit = StaffRenderer.createSvgEl('rect', {
            x: x - 26,
            y: 16,
            width: 52,
            height: finalSvgH - 24,
            rx: 8,
            fill: idx === this.selectedChordIndex ? 'rgba(79, 70, 229, 0.08)' : 'transparent',
            stroke: idx === this.selectedChordIndex ? 'rgba(79, 70, 229, 0.35)' : 'none',
            style: 'cursor:pointer;'
          });
          hit.addEventListener('click', () => this.onSelectCallback(idx, this.selectedVoice));
          svg.insertBefore(hit, svg.firstChild);
        }
      });
    }
  }
}

/**
 * Static Helper Methods (VexFlow 4.2.2) สำหรับบทเรียนสเกล, ตัวอย่างคอร์ด และทำนอง
 */
StaffRenderer.NOTE_COLORS = ['#2563eb', '#059669', '#d97706', '#7c3aed', '#dc2626'];

/**
 * วาดแถวคอร์ดตัวอย่างบนบรรทัด 5 เส้นเดี่ยว (Treble หรือ Bass) ด้วย VexFlow 4.2.2
 */
StaffRenderer.renderLessonExamples = function(containerId, examples, playFnName, clef = 'treble') {
  const container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
  if (!container || !Array.isArray(examples) || examples.length === 0) return;

  if (typeof Vex === 'undefined' || !Vex.Flow) {
    container.innerHTML = '<div style="padding:12px;color:#64748b;font-size:0.85rem;">กำลังโหลดบรรทัด 5 เส้น...</div>';
    return;
  }

  const VF = Vex.Flow;
  const colWidth = Math.max(92, Math.min(120, Math.floor(540 / Math.max(1, examples.length))));
  const staveWidth = Math.max(220, 68 + examples.length * colWidth + 24);
  const svgWidth = staveWidth + 28;
  const svgHeight = 164;

  container.innerHTML = '';
  const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
  renderer.resize(svgWidth, svgHeight);
  const context = renderer.getContext();

  const stave = new VF.Stave(14, 18, staveWidth);
  stave.addClef(clef === 'bass' ? 'bass' : 'treble');
  stave.setContext(context).draw();

  const staveNotes = examples.map((ex) => {
    const sorted = [...ex.notes].sort((a, b) => {
      const ma = typeof Theory !== 'undefined' ? Theory.noteToMidi(a) : (a.octave * 12);
      const mb = typeof Theory !== 'undefined' ? Theory.noteToMidi(b) : (b.octave * 12);
      return ma - mb;
    });
    const specs = sorted.map(n => StaffRenderer.noteToVexSpec(n, null));
    const sn = new VF.StaveNote({
      clef: clef === 'bass' ? 'bass' : 'treble',
      keys: specs.map(s => s.vexKey),
      duration: 'w'
    });
    specs.forEach((s, idx) => {
      if (s.explicitAcc) sn.addModifier(new VF.Accidental(s.explicitAcc), idx);
      const color = StaffRenderer.NOTE_COLORS[idx % StaffRenderer.NOTE_COLORS.length];
      sn.setKeyStyle(idx, { fillStyle: color, strokeStyle: color });
    });
    return sn;
  });

  const voice = new VF.Voice({ num_beats: examples.length * 4, beat_value: 4 }).setStrict(false);
  voice.addTickables(staveNotes);
  const startX = stave.getNoteStartX();
  new VF.Formatter().joinVoices([voice]).format([voice], Math.max(100, staveWidth - (startX - 14) - 26));
  voice.draw(context, stave);

  const svg = container.querySelector('svg');
  if (svg) {
    let lowestY = 122;
    staveNotes.forEach(sn => {
      try {
        const bb = sn.getBoundingBox();
        if (bb) lowestY = Math.max(lowestY, bb.getY() + bb.getH());
      } catch (e) {}
    });
    const labelY = Math.ceil(lowestY + 28);
    const sublabelY = labelY + 19;
    const hasSub = examples.some(ex => !!ex.sublabel);
    const hasLab = examples.some(ex => !!ex.label);
    const finalH = hasSub ? (sublabelY + 16) : (hasLab ? (labelY + 18) : Math.ceil(lowestY + 20));

    svg.setAttribute('height', String(finalH));
    svg.setAttribute('viewBox', `0 0 ${svgWidth} ${finalH}`);
    svg.setAttribute('class', 'grand-staff-svg vexflow-staff-svg');
    svg.style.width = '100%';
    svg.style.maxWidth = `${svgWidth}px`;
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '0 auto';

    examples.forEach((ex, exIdx) => {
      const x = staveNotes[exIdx].getAbsoluteX() + 6;
      const g = StaffRenderer.createSvgEl('g', { style: playFnName ? 'cursor:pointer;' : '' });
      if (playFnName) {
        g.setAttribute('onclick', `${playFnName}(${exIdx})`);
      }
      g.appendChild(StaffRenderer.createSvgEl('rect', {
        x: x - 40,
        y: 8,
        width: 80,
        height: finalH - 12,
        rx: 8,
        fill: 'transparent'
      }));
      if (ex.label) {
        g.appendChild(StaffRenderer.createSvgEl('text', {
          x,
          y: labelY,
          'text-anchor': 'middle',
          'font-family': "'Plus Jakarta Sans', 'Prompt', sans-serif",
          'font-size': ex.label.length > 10 ? '11.5' : '13',
          'font-weight': '700',
          fill: '#0f172a'
        }, ex.label));
      }
      if (ex.sublabel) {
        g.appendChild(StaffRenderer.createSvgEl('text', {
          x,
          y: sublabelY,
          'text-anchor': 'middle',
          'font-family': "'Prompt', sans-serif",
          'font-size': '10.5',
          fill: '#475569'
        }, ex.sublabel));
      }
      svg.appendChild(g);
    });
  }
};

/**
 * วาดสเกลบนบรรทัด 5 เส้นเดี่ยว (Treble Clef) ด้วย VexFlow 4.2.2 คืนค่าเป็น SVG HTML string
 */
StaffRenderer.renderScaleSvg = function(notes, halfStepIndices = []) {
  if (!Array.isArray(notes) || notes.length === 0) return '';
  if (typeof Vex === 'undefined' || !Vex.Flow) return '';

  const VF = Vex.Flow;
  const tmp = document.createElement('div');
  const svgWidth = 390;
  const svgHeight = 132;
  const staveWidth = svgWidth - 24;

  const renderer = new VF.Renderer(tmp, VF.Renderer.Backends.SVG);
  renderer.resize(svgWidth, svgHeight);
  const context = renderer.getContext();

  const stave = new VF.Stave(12, 10, staveWidth);
  stave.addClef('treble');
  stave.setContext(context).draw();

  const staveNotes = notes.map((n, idx) => {
    const spec = StaffRenderer.noteToVexSpec(n, null);
    const sn = new VF.StaveNote({
      clef: 'treble',
      keys: [spec.vexKey],
      duration: 'q',
      auto_stem: true
    });
    if (spec.explicitAcc) sn.addModifier(new VF.Accidental(spec.explicitAcc), 0);
    const isRoot = idx === 0 || idx === notes.length - 1;
    const color = isRoot ? '#2563eb' : '#0f172a';
    sn.setStyle({ fillStyle: color, strokeStyle: color });
    return sn;
  });

  const voice = new VF.Voice({ num_beats: notes.length, beat_value: 4 }).setStrict(false);
  voice.addTickables(staveNotes);
  const startX = stave.getNoteStartX();
  new VF.Formatter().joinVoices([voice]).format([voice], Math.max(120, staveWidth - (startX - 12) - 20));
  voice.draw(context, stave);

  const svg = tmp.querySelector('svg');
  if (svg) {
    let lowestY = 104;
    staveNotes.forEach(sn => {
      try {
        const bb = sn.getBoundingBox();
        if (bb) lowestY = Math.max(lowestY, bb.getY() + bb.getH());
      } catch (e) {}
    });
    const labelY = Math.ceil(lowestY + 20);
    const finalH = labelY + 14;
    svg.setAttribute('height', String(finalH));
    svg.setAttribute('viewBox', `0 0 ${svgWidth} ${finalH}`);
    svg.setAttribute('class', 'vexflow-staff-svg');
    svg.style.width = '100%';
    svg.style.maxWidth = `${svgWidth}px`;
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '0 auto';

    notes.forEach((n, idx) => {
      const x = staveNotes[idx].getAbsoluteX() + 5;
      const isRoot = idx === 0 || idx === notes.length - 1;
      const label = (typeof Theory !== 'undefined' && Theory.formatPitchClass)
        ? Theory.formatPitchClass(n)
        : `${n.step}${StaffRenderer.alterToAccStr(n.alter || 0)}`;
      svg.appendChild(StaffRenderer.createSvgEl('text', {
        x,
        y: labelY,
        'text-anchor': 'middle',
        'font-family': "'Plus Jakarta Sans', sans-serif",
        'font-size': '11.5',
        'font-weight': '700',
        fill: isRoot ? '#1d4ed8' : '#334155'
      }, label));

      if (halfStepIndices.includes(idx) && idx + 1 < staveNotes.length) {
        const nextX = staveNotes[idx + 1].getAbsoluteX() + 5;
        const midX = (x + nextX) / 2;
        svg.appendChild(StaffRenderer.createSvgEl('text', {
          x: midX,
          y: labelY,
          'text-anchor': 'middle',
          'font-family': 'sans-serif',
          'font-size': '12',
          'font-weight': '800',
          fill: '#dc2626'
        }, '^'));
      }
    });
  }
  return tmp.innerHTML;
};

/**
 * วาดคอร์ดเดี่ยวขนาดกะทัดรัดบนบรรทัด 5 เส้น VexFlow (สำหรับปุ่มตัวเลือก Diatonic Sub 4 ข้อ)
 */
StaffRenderer.renderMiniChordSvg = function(notes, clef = 'treble') {
  if (!Array.isArray(notes) || notes.length === 0 || typeof Vex === 'undefined' || !Vex.Flow) return '';
  const VF = Vex.Flow;
  const tmp = document.createElement('div');
  const svgWidth = 148;
  const svgHeight = 96;

  const renderer = new VF.Renderer(tmp, VF.Renderer.Backends.SVG);
  renderer.resize(svgWidth, svgHeight);
  const context = renderer.getContext();

  const stave = new VF.Stave(6, -6, svgWidth - 12);
  stave.addClef(clef);
  stave.setContext(context).draw();

  const sorted = [...notes].sort((a, b) => {
    const ma = (a.octave + 1) * 12 + ({ C:0,D:2,E:4,F:5,G:7,A:9,B:11 }[a.step] || 0) + (a.alter || 0);
    const mb = (b.octave + 1) * 12 + ({ C:0,D:2,E:4,F:5,G:7,A:9,B:11 }[b.step] || 0) + (b.alter || 0);
    return ma - mb;
  });
  const specs = sorted.map(n => StaffRenderer.noteToVexSpec(n, null));
  const sn = new VF.StaveNote({
    clef,
    keys: specs.map(s => s.vexKey),
    duration: 'w'
  });
  specs.forEach((s, idx) => {
    if (s.explicitAcc) sn.addModifier(new VF.Accidental(s.explicitAcc), idx);
  });

  const voice = new VF.Voice({ num_beats: 4, beat_value: 4 }).setStrict(false).addTickables([sn]);
  new VF.Formatter().joinVoices([voice]).format([voice], 72);
  voice.draw(context, stave);

  const svg = tmp.querySelector('svg');
  if (svg) {
    svg.setAttribute('viewBox', `0 0 ${svgWidth} ${svgHeight}`);
    svg.style.width = '100%';
    svg.style.maxWidth = '136px';
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '0 auto';
  }
  return tmp.innerHTML;
};

/**
 * วาดบรรทัด 2 ห้องสำหรับ Tendency Tone (4 -> 3 | 7 -> 1) ด้วย VexFlow 4.2.2
 */
StaffRenderer.renderTwoMeasureMelody = function(containerId, keyKey, m1Notes, m2Notes, m1Labels, m2Labels) {
  const container = typeof containerId === 'string' ? document.getElementById(containerId) : containerId;
  if (!container || typeof Vex === 'undefined' || !Vex.Flow) return;

  const VF = Vex.Flow;
  const vexKey = StaffRenderer.mapKeyToVex(keyKey);
  const keySigMap = StaffRenderer.getKeySigMap(keyKey);
  const svgWidth = 460;
  const svgHeight = 148;
  const m1W = 240;
  const m2W = 190;

  container.innerHTML = '';
  const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
  renderer.resize(svgWidth, svgHeight);
  const context = renderer.getContext();

  const stave1 = new VF.Stave(14, 16, m1W);
  stave1.addClef('treble');
  if (vexKey !== 'C' && vexKey !== 'Am') stave1.addKeySignature(vexKey);
  stave1.setContext(context).draw();

  const stave2 = new VF.Stave(14 + m1W, 16, m2W);
  stave2.setEndBarType(VF.Barline.type.END);
  stave2.setContext(context).draw();

  const buildNotes = (arr, colors) => arr.map((n, i) => {
    const spec = StaffRenderer.noteToVexSpec(n, keySigMap);
    const sn = new VF.StaveNote({ clef: 'treble', keys: [spec.vexKey], duration: 'h', auto_stem: true });
    if (spec.explicitAcc) sn.addModifier(new VF.Accidental(spec.explicitAcc), 0);
    sn.setStyle({ fillStyle: colors[i], strokeStyle: colors[i] });
    return sn;
  });

  const n1 = buildNotes(m1Notes, ['#dc2626', '#059669']);
  const n2 = buildNotes(m2Notes, ['#d97706', '#2563eb']);

  const v1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).setStrict(false).addTickables(n1);
  const v2 = new VF.Voice({ num_beats: 4, beat_value: 4 }).setStrict(false).addTickables(n2);

  new VF.Formatter().joinVoices([v1]).format([v1], m1W - (stave1.getNoteStartX() - 14) - 24);
  new VF.Formatter().joinVoices([v2]).format([v2], m2W - 36);

  v1.draw(context, stave1);
  v2.draw(context, stave2);

  const svg = container.querySelector('svg');
  if (svg) {
    svg.setAttribute('viewBox', `0 0 ${svgWidth} ${svgHeight}`);
    svg.setAttribute('class', 'vexflow-staff-svg');
    svg.style.width = '100%';
    svg.style.maxWidth = `${svgWidth}px`;
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '0 auto';

    const drawLabels = (staveNotes, labels, title, midX) => {
      staveNotes.forEach((sn, i) => {
        if (!labels[i]) return;
        svg.appendChild(StaffRenderer.createSvgEl('text', {
          x: sn.getAbsoluteX() + 5,
          y: 120,
          'text-anchor': 'middle',
          'font-family': "'Plus Jakarta Sans', 'Prompt', sans-serif",
          'font-size': '11.5',
          'font-weight': '700',
          fill: '#0f172a'
        }, labels[i]));
      });
      svg.appendChild(StaffRenderer.createSvgEl('text', {
        x: midX,
        y: 140,
        'text-anchor': 'middle',
        'font-family': "'Prompt', sans-serif",
        'font-size': '11',
        'font-weight': '700',
        fill: '#475569'
      }, title));
    };

    drawLabels(n1, m1Labels || [], 'ห้องที่ 1: 4 → 3 (ลงครึ่งเสียง)', 14 + m1W / 2 + 24);
    drawLabels(n2, m2Labels || [], 'ห้องที่ 2: 7 → 1 (ขึ้นครึ่งเสียง)', 14 + m1W + m2W / 2);
  }
};

/**
 * Backwards-compatible wrapper (used only if any legacy caller invokes renderExerciseStaff)
 */
StaffRenderer.renderExerciseStaff = function(containerId, notes, selectedIndex = 0, clickHandlerName = '', clef = 'treble') {
  StaffRenderer.renderLessonExamples(containerId, [{ notes, label: '', sublabel: '' }], '', clef);
};

if (typeof window !== 'undefined') {
  window.StaffRenderer = StaffRenderer;
  window.ChordLabRenderer = StaffRenderer;
}
