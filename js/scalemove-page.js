/**
 * Harmony Studio - Scale Movement & Chords Lesson Controller (Semester 2)
 * เรนเดอร์ตัวอย่าง Grand Staff 4 แนว สำหรับการใส่คอร์ดให้บันไดเสียง Major และ Minor
 * (Piae Cantiones D Major, Ascending Melodic Minor, Bach R228 IV7d, Descending Melodic Minor)
 */

const ScaleMovePage = {
  audioCtx: null,

  init() {
    this.renderAllStaves();
  },

  playSingleTone(midi, startOffset, duration) {
    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      const now = this.audioCtx.currentTime + startOffset;
      const freq = 440 * Math.pow(2, (midi - 69) / 12);
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.13, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch (e) {}
  },

  playDemo(type) {
    const sequences = {
      majorScale: [
        { notes: [50, 57, 62, 66], time: 0.0,  dur: 0.52 },
        { notes: [45, 61, 64, 67], time: 0.55, dur: 0.52 },
        { notes: [50, 62, 66, 69], time: 1.10, dur: 0.52 },
        { notes: [47, 62, 67, 71], time: 1.65, dur: 0.55 },
        { notes: [45, 62, 66, 69], time: 2.25, dur: 0.52 },
        { notes: [45, 61, 64, 67], time: 2.80, dur: 0.52 },
        { notes: [50, 57, 62, 66], time: 3.35, dur: 1.15 }
      ],
      minorAsc: [
        { notes: [46, 55, 62, 70], time: 0.0,  dur: 0.72 },
        { notes: [48, 55, 64, 72], time: 0.78, dur: 0.78 },
        { notes: [50, 57, 66, 72], time: 1.62, dur: 0.78 },
        { notes: [43, 55, 67, 70], time: 2.46, dur: 1.35 }
      ],
      minorIv7d: [
        { notes: [48, 57, 64, 76], time: 0.0,  dur: 0.65 },
        { notes: [48, 57, 66, 74], time: 0.70, dur: 0.75 },
        { notes: [47, 59, 68, 74], time: 1.50, dur: 0.65 },
        { notes: [45, 60, 64, 72], time: 2.20, dur: 0.70 },
        { notes: [40, 59, 64, 68], time: 2.95, dur: 1.25 }
      ],
      minorDesc: [
        { notes: [43, 55, 62, 70], time: 0.0,  dur: 0.72 },
        { notes: [46, 53, 62, 65], time: 0.78, dur: 0.78 },
        { notes: [48, 51, 60, 63], time: 1.62, dur: 0.78 },
        { notes: [50, 54, 57, 62], time: 2.46, dur: 1.35 }
      ]
    };
    const steps = sequences[type];
    if (!steps) return;
    steps.forEach(step => {
      step.notes.forEach(midi => this.playSingleTone(midi, step.time, step.dur));
    });
  },

  finalizeSvg(container, width, bassNotesList, labelsList, highlightIdx = -1, highlightColor = '#7e22ce') {
    const svg = container.querySelector('svg');
    if (!svg) return;
    let lowestY = 228;
    bassNotesList.forEach(sn => {
      try {
        const bb = sn.getBoundingBox();
        if (bb) lowestY = Math.max(lowestY, bb.getY() + bb.getH());
      } catch (e) {}
    });
    const labelY = Math.ceil(lowestY + 30);
    const finalH = labelY + 20;

    bassNotesList.forEach((sn, idx) => {
      const x = sn.getAbsoluteX() + 8;
      const isHi = idx === highlightIdx;
      svg.appendChild(StaffRenderer.createSvgEl('text', {
        x, y: labelY,
        'text-anchor': 'middle',
        'font-family': "Georgia, 'Times New Roman', 'Noto Sans Thai', serif",
        'font-size': isHi ? '15' : '14',
        'font-weight': '700',
        fill: isHi ? highlightColor : '#1e1b4b'
      }, labelsList[idx] || ''));
    });

    svg.setAttribute('height', String(finalH));
    svg.setAttribute('viewBox', `0 0 ${width} ${finalH}`);
    svg.style.width = '100%';
    svg.style.maxWidth = `${width}px`;
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '0 auto';
  },

  renderAllStaves() {
    if (typeof Vex === 'undefined' || !Vex.Flow) return;
    const VF = Vex.Flow;

    // 1) Piae Cantiones (1582) in D Major: I - V - I - IVb | Ic - V - I
    const c1 = document.getElementById('sm-staff-major');
    if (c1) {
      c1.innerHTML = '';
      const W = 640, H = 260;
      const renderer = new VF.Renderer(c1, VF.Renderer.Backends.SVG);
      renderer.resize(W, H);
      const ctx = renderer.getContext();

      const t1 = new VF.Stave(30, 22, 325);
      t1.addClef('treble').addKeySignature('D').addTimeSignature('4/4').setContext(ctx).draw();
      const b1 = new VF.Stave(30, 122, 325);
      b1.addClef('bass').addKeySignature('D').addTimeSignature('4/4').setContext(ctx).draw();
      const t2 = new VF.Stave(355, 22, 260);
      t2.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();
      const b2 = new VF.Stave(355, 122, 260);
      b2.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

      new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.BRACE).setContext(ctx).draw();
      new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(ctx).draw();
      new VF.StaveConnector(t2, b2).setType(VF.StaveConnector.type.BOLD_DOUBLE_RIGHT).setContext(ctx).draw();

      const t1Notes = [
        new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'f#/4'], duration: 'q' }),
        new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'q' }),
        new VF.StaveNote({ clef: 'treble', keys: ['f#/4', 'a/4'], duration: 'q' }),
        new VF.StaveNote({ clef: 'treble', keys: ['g/4', 'b/4'], duration: 'q' })
      ];
      const b1Notes = [
        new VF.StaveNote({ clef: 'bass', keys: ['d/3', 'a/3'], duration: 'q' }),
        new VF.StaveNote({ clef: 'bass', keys: ['a/2', 'c#/4'], duration: 'q' }),
        new VF.StaveNote({ clef: 'bass', keys: ['d/3', 'd/4'], duration: 'q' }),
        new VF.StaveNote({ clef: 'bass', keys: ['b/2', 'd/4'], duration: 'q' })
      ];
      const t2Notes = [
        new VF.StaveNote({ clef: 'treble', keys: ['f#/4', 'a/4'], duration: 'q' }),
        new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'q' }),
        new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'f#/4'], duration: 'h' })
      ];
      const b2Notes = [
        new VF.StaveNote({ clef: 'bass', keys: ['a/2', 'd/4'], duration: 'q' }),
        new VF.StaveNote({ clef: 'bass', keys: ['a/2', 'c#/4'], duration: 'q' }),
        new VF.StaveNote({ clef: 'bass', keys: ['d/3', 'a/3'], duration: 'h' })
      ];

      const vT1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t1Notes);
      const vB1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b1Notes);
      new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], 220);
      vT1.draw(ctx, t1);
      vB1.draw(ctx, b1);

      const vT2 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t2Notes);
      const vB2 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b2Notes);
      new VF.Formatter().joinVoices([vT2]).joinVoices([vB2]).format([vT2, vB2], 195);
      vT2.draw(ctx, t2);
      vB2.draw(ctx, b2);

      this.finalizeSvg(c1, W, [...b1Notes, ...b2Notes], ['D: I', 'V', 'I', 'IVb', 'Ic', 'V', 'I'], 3, '#3730a3');
    }

    // 2) Ascending Melodic Minor in g minor: g: ib - IV - V7 - i
    const c2 = document.getElementById('sm-staff-minor-asc');
    if (c2) {
      c2.innerHTML = '';
      const W = 640, H = 260;
      const renderer = new VF.Renderer(c2, VF.Renderer.Backends.SVG);
      renderer.resize(W, H);
      const ctx = renderer.getContext();

      const t1 = new VF.Stave(30, 22, 345);
      t1.addClef('treble').addKeySignature('Gm').addTimeSignature('3/4').setContext(ctx).draw();
      const b1 = new VF.Stave(30, 122, 345);
      b1.addClef('bass').addKeySignature('Gm').addTimeSignature('3/4').setContext(ctx).draw();
      const t2 = new VF.Stave(375, 22, 240);
      t2.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();
      const b2 = new VF.Stave(375, 122, 240);
      b2.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

      new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.BRACE).setContext(ctx).draw();
      new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(ctx).draw();
      new VF.StaveConnector(t2, b2).setType(VF.StaveConnector.type.BOLD_DOUBLE_RIGHT).setContext(ctx).draw();

      const tChordIV = new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'c/5'], duration: 'q' }).addModifier(new VF.Accidental('n'), 0);
      tChordIV.setStyle({ fillStyle: '#7e22ce', strokeStyle: '#7e22ce' });
      const bChordIV = new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'q' });
      bChordIV.setStyle({ fillStyle: '#7e22ce', strokeStyle: '#7e22ce' });
      const tChordV7 = new VF.StaveNote({ clef: 'treble', keys: ['f#/4', 'c/5'], duration: 'q' }).addModifier(new VF.Accidental('#'), 0);

      const t1Notes = [new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'bb/4'], duration: 'q' }), tChordIV, tChordV7];
      const b1Notes = [new VF.StaveNote({ clef: 'bass', keys: ['bb/2', 'g/3'], duration: 'q' }), bChordIV, new VF.StaveNote({ clef: 'bass', keys: ['d/3', 'a/3'], duration: 'q' })];

      const t2Note = new VF.StaveNote({ clef: 'treble', keys: ['g/4', 'bb/4'], duration: 'hd' }).addModifier(new VF.Dot(), 0).addModifier(new VF.Dot(), 1);
      const b2Note = new VF.StaveNote({ clef: 'bass', keys: ['g/2', 'g/3'], duration: 'hd' }).addModifier(new VF.Dot(), 0).addModifier(new VF.Dot(), 1);

      const vT1 = new VF.Voice({ num_beats: 3, beat_value: 4 }).addTickables(t1Notes);
      const vB1 = new VF.Voice({ num_beats: 3, beat_value: 4 }).addTickables(b1Notes);
      new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], 235);
      vT1.draw(ctx, t1);
      vB1.draw(ctx, b1);

      const vT2 = new VF.Voice({ num_beats: 3, beat_value: 4 }).addTickables([t2Note]);
      const vB2 = new VF.Voice({ num_beats: 3, beat_value: 4 }).addTickables([b2Note]);
      new VF.Formatter().joinVoices([vT2]).joinVoices([vB2]).format([vT2, vB2], 175);
      vT2.draw(ctx, t2);
      vB2.draw(ctx, b2);

      this.finalizeSvg(c2, W, [...b1Notes, b2Note], ['g: ib', 'IV (E♮)', 'V⁷ (F♯)', 'i'], 1, '#7e22ce');
    }

    // 3) Bach Chorale R228 in a minor: a: ib - IV7d - vii°b - i | V
    const c3 = document.getElementById('sm-staff-minor-iv7d');
    if (c3) {
      c3.innerHTML = '';
      const W = 640, H = 260;
      const renderer = new VF.Renderer(c3, VF.Renderer.Backends.SVG);
      renderer.resize(W, H);
      const ctx = renderer.getContext();

      const t1 = new VF.Stave(30, 22, 375);
      t1.addClef('treble').addKeySignature('Am').addTimeSignature('4/4').setContext(ctx).draw();
      const b1 = new VF.Stave(30, 122, 375);
      b1.addClef('bass').addKeySignature('Am').addTimeSignature('4/4').setContext(ctx).draw();
      const t2 = new VF.Stave(405, 22, 210);
      t2.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();
      const b2 = new VF.Stave(405, 122, 210);
      b2.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

      new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.BRACE).setContext(ctx).draw();
      new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(ctx).draw();
      new VF.StaveConnector(t2, b2).setType(VF.StaveConnector.type.BOLD_DOUBLE_RIGHT).setContext(ctx).draw();

      const tIv7d = new VF.StaveNote({ clef: 'treble', keys: ['f#/4', 'd/5'], duration: 'q' }).addModifier(new VF.Accidental('#'), 0);
      tIv7d.setStyle({ fillStyle: '#047857', strokeStyle: '#047857' });
      const bIv7d = new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'a/3'], duration: 'q' });
      bIv7d.setStyle({ fillStyle: '#047857', strokeStyle: '#047857' });
      const tVii = new VF.StaveNote({ clef: 'treble', keys: ['g#/4', 'd/5'], duration: 'q' }).addModifier(new VF.Accidental('#'), 0);

      const t1Notes = [
        new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'e/5'], duration: 'q' }),
        tIv7d,
        tVii,
        new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'c/5'], duration: 'q' })
      ];
      const b1Notes = [
        new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'a/3'], duration: 'q' }),
        bIv7d,
        new VF.StaveNote({ clef: 'bass', keys: ['b/2', 'b/3'], duration: 'q' }),
        new VF.StaveNote({ clef: 'bass', keys: ['a/2', 'c/4'], duration: 'q' })
      ];
      const t2Note = new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g#/4'], duration: 'w' }).addModifier(new VF.Accidental('#'), 1);
      const b2Note = new VF.StaveNote({ clef: 'bass', keys: ['e/2', 'b/3'], duration: 'w' });

      const vT1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t1Notes);
      const vB1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b1Notes);
      new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], 285);
      vT1.draw(ctx, t1);
      vB1.draw(ctx, b1);

      const vT2 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables([t2Note]);
      const vB2 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables([b2Note]);
      new VF.Formatter().joinVoices([vT2]).joinVoices([vB2]).format([vT2, vB2], 150);
      vT2.draw(ctx, t2);
      vB2.draw(ctx, b2);

      this.finalizeSvg(c3, W, [...b1Notes, b2Note], ['a: ib', 'IV⁷d (C เบส)', 'vii°b', 'i', 'V'], 1, '#047857');
    }

    // 4) Descending Melodic Minor in g minor: g: i - III - iv | V
    const c4 = document.getElementById('sm-staff-minor-desc');
    if (c4) {
      c4.innerHTML = '';
      const W = 640, H = 260;
      const renderer = new VF.Renderer(c4, VF.Renderer.Backends.SVG);
      renderer.resize(W, H);
      const ctx = renderer.getContext();

      const t1 = new VF.Stave(30, 22, 345);
      t1.addClef('treble').addKeySignature('Gm').addTimeSignature('3/4').setContext(ctx).draw();
      const b1 = new VF.Stave(30, 122, 345);
      b1.addClef('bass').addKeySignature('Gm').addTimeSignature('3/4').setContext(ctx).draw();
      const t2 = new VF.Stave(375, 22, 240);
      t2.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();
      const b2 = new VF.Stave(375, 122, 240);
      b2.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

      new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.BRACE).setContext(ctx).draw();
      new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(ctx).draw();
      new VF.StaveConnector(t2, b2).setType(VF.StaveConnector.type.BOLD_DOUBLE_RIGHT).setContext(ctx).draw();

      const tChordIII = new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'f/4'], duration: 'q' });
      tChordIII.setStyle({ fillStyle: '#d97706', strokeStyle: '#d97706' });

      const t1Notes = [
        new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'bb/4'], duration: 'q' }),
        tChordIII,
        new VF.StaveNote({ clef: 'treble', keys: ['c/4', 'eb/4'], duration: 'q' })
      ];
      const b1Notes = [
        new VF.StaveNote({ clef: 'bass', keys: ['g/2', 'g/3'], duration: 'q' }),
        new VF.StaveNote({ clef: 'bass', keys: ['bb/2', 'f/3'], duration: 'q' }),
        new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'eb/3'], duration: 'q' })
      ];

      const t2Note = new VF.StaveNote({ clef: 'treble', keys: ['a/3', 'd/4'], duration: 'hd' }).addModifier(new VF.Dot(), 0).addModifier(new VF.Dot(), 1);
      const b2Note = new VF.StaveNote({ clef: 'bass', keys: ['d/3', 'f#/3'], duration: 'hd' }).addModifier(new VF.Accidental('#'), 1).addModifier(new VF.Dot(), 0).addModifier(new VF.Dot(), 1);
      b2Note.setStyle({ fillStyle: '#e11d48', strokeStyle: '#e11d48' });

      const vT1 = new VF.Voice({ num_beats: 3, beat_value: 4 }).addTickables(t1Notes);
      const vB1 = new VF.Voice({ num_beats: 3, beat_value: 4 }).addTickables(b1Notes);
      new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], 235);
      vT1.draw(ctx, t1);
      vB1.draw(ctx, b1);

      const vT2 = new VF.Voice({ num_beats: 3, beat_value: 4 }).addTickables([t2Note]);
      const vB2 = new VF.Voice({ num_beats: 3, beat_value: 4 }).addTickables([b2Note]);
      new VF.Formatter().joinVoices([vT2]).joinVoices([vB2]).format([vT2, vB2], 175);
      vT2.draw(ctx, t2);
      vB2.draw(ctx, b2);

      this.finalizeSvg(c4, W, [...b1Notes, b2Note], ['g: i', 'III (F♮)', 'iv', 'V (คืนเสียง F♯)'], 3, '#e11d48');
    }
  }
};

if (typeof window !== 'undefined') {
  window.ScaleMovePage = ScaleMovePage;
}
