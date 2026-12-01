/**
 * Harmony Studio - Non-Chord Tones (N.C.T.) Lesson Controller (Semester 2)
 * เรนเดอร์ตัวอย่าง Grand Staff ครบทั้ง 8 ประเภท (รวม Suspension ครบ 4 รูปแบบ: 4-3, 7-6, 9-8, 2-3)
 * พร้อมวางเลขโรมันแบบ Serif สวยงามใต้บรรทัด 5 เส้นไม่ทับโน้ต และระบบเสียงตัวอย่าง
 */

const NctPage = {
  audioCtx: null,

  init() {
    this.renderAllStaves();
  },

  playSingleTone(midi, startOffset, duration) {
    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      const now = this.audioCtx.currentTime + startOffset;
      const freq = 440 * Math.pow(2, (midi - 69) / 12);
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.13, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch (e) {}
  },

  playDemo(type) {
    const map = {
      pt: [
        { notes: [48, 55, 64, 67], time: 0.0,  dur: 0.55 },
        { notes: [50],             time: 0.58, dur: 0.52 },
        { notes: [52, 55, 62, 67], time: 1.15, dur: 1.05 },
        { notes: [48, 55, 64, 67], time: 2.25, dur: 1.25 }
      ],
      nt: [
        { notes: [48, 55, 64, 67], time: 0.0,  dur: 0.55 },
        { notes: [62],             time: 0.58, dur: 0.52 },
        { notes: [52, 55, 64, 67], time: 1.15, dur: 0.55 },
        { notes: [57],             time: 1.73, dur: 0.52 },
        { notes: [48, 55, 64, 67], time: 2.30, dur: 1.25 }
      ],
      et: [
        { notes: [48, 60, 64, 67], time: 0.0,  dur: 0.55 },
        { notes: [59],             time: 0.58, dur: 0.52 },
        { notes: [52, 55, 62, 67], time: 1.15, dur: 0.55 },
        { notes: [64],             time: 1.73, dur: 0.52 },
        { notes: [48, 55, 60, 64], time: 2.30, dur: 1.25 }
      ],
      ant: [
        { notes: [48, 55, 64, 72], time: 0.0,  dur: 0.55 },
        { notes: [71],             time: 0.58, dur: 0.52 },
        { notes: [52, 55, 62, 71], time: 1.15, dur: 1.05 },
        { notes: [48, 55, 64, 72], time: 2.25, dur: 1.25 }
      ],
      sus43: [
        { notes: [48, 55, 64, 72], time: 0.0,  dur: 1.05 },
        { notes: [43, 55, 62, 72], time: 1.10, dur: 0.65 },
        { notes: [71],             time: 1.78, dur: 0.55 },
        { notes: [48, 55, 64, 72], time: 2.38, dur: 1.25 }
      ],
      sus76: [
        { notes: [53, 57, 62, 74], time: 0.0,  dur: 1.05 },
        { notes: [52, 55, 67, 74], time: 1.10, dur: 0.65 },
        { notes: [72],             time: 1.78, dur: 0.55 },
        { notes: [48, 55, 64, 72], time: 2.38, dur: 1.25 }
      ],
      sus98: [
        { notes: [43, 59, 67, 74], time: 0.0,  dur: 1.05 },
        { notes: [48, 55, 64, 74], time: 1.10, dur: 0.65 },
        { notes: [72],             time: 1.78, dur: 0.55 },
        { notes: [48, 55, 64, 72], time: 2.38, dur: 1.25 }
      ],
      sus23: [
        { notes: [48, 55, 64, 67], time: 0.0,  dur: 1.05 },
        { notes: [48, 55, 62, 71], time: 1.10, dur: 0.65 },
        { notes: [47],             time: 1.78, dur: 0.55 },
        { notes: [48, 55, 64, 72], time: 2.38, dur: 1.25 }
      ],
      ret: [
        { notes: [43, 55, 62, 71], time: 0.0,  dur: 1.05 },
        { notes: [48, 55, 64, 71], time: 1.10, dur: 0.65 },
        { notes: [72],             time: 1.78, dur: 0.55 },
        { notes: [48, 55, 64, 72], time: 2.38, dur: 1.25 }
      ],
      app: [
        { notes: [48, 55, 60, 64], time: 0.0,  dur: 1.05 },
        { notes: [45, 55, 62, 69], time: 1.10, dur: 0.65 },
        { notes: [47, 67],         time: 1.78, dur: 0.55 },
        { notes: [48, 55, 64, 72], time: 2.38, dur: 1.25 }
      ],
      ped: [
        { notes: [48, 60, 64, 67], time: 0.0,  dur: 1.05 },
        { notes: [48, 59, 62, 67], time: 1.10, dur: 1.05 },
        { notes: [48, 60, 64, 67], time: 2.20, dur: 1.35 }
      ]
    };
    const steps = map[type === 'sus' ? 'sus43' : type];
    if (!steps) return;
    steps.forEach(s => s.notes.forEach(m => this.playSingleTone(m, s.time, s.dur)));
  },

  setupStaff(containerId, W = 620) {
    const container = document.getElementById(containerId);
    if (!container || typeof Vex === 'undefined' || !Vex.Flow) return null;
    container.innerHTML = '';
    const VF = Vex.Flow;
    const H = 265;
    const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
    renderer.resize(W, H);
    const ctx = renderer.getContext();

    const m1W = W - 255;
    const t1 = new VF.Stave(28, 28, m1W);
    t1.addClef('treble').addTimeSignature('4/4').setContext(ctx).draw();
    const b1 = new VF.Stave(28, 124, m1W);
    b1.addClef('bass').addTimeSignature('4/4').setContext(ctx).draw();
    const t2 = new VF.Stave(28 + m1W, 28, 200);
    t2.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();
    const b2 = new VF.Stave(28 + m1W, 124, 200);
    b2.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

    new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.BRACE).setContext(ctx).draw();
    new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(ctx).draw();
    new VF.StaveConnector(t2, b2).setType(VF.StaveConnector.type.BOLD_DOUBLE_RIGHT).setContext(ctx).draw();

    return { VF, ctx, container, t1, b1, t2, b2, W, formatW: m1W - 95 };
  },

  finalizeStaff(container, W, bassNotes, topTags = [], bottomTags = [], romans = []) {
    const svg = container.querySelector('svg');
    if (!svg) return;

    let lowestY = 224;
    bassNotes.forEach(sn => {
      try {
        const bb = sn.getBoundingBox();
        if (bb) lowestY = Math.max(lowestY, bb.getY() + bb.getH());
      } catch (e) {}
    });

    const hasBottomTag = bottomTags.length > 0;
    const tagY = Math.ceil(lowestY + 20);
    const romanY = hasBottomTag ? (tagY + 22) : Math.ceil(lowestY + 28);
    const finalH = romanY + 18;

    topTags.forEach(t => {
      svg.appendChild(StaffRenderer.createSvgEl('text', {
        x: t.x, y: 20, 'text-anchor': 'middle',
        'font-family': "'Plus Jakarta Sans', 'Prompt', sans-serif",
        'font-size': '11.5', 'font-weight': '700', fill: t.color || '#0284c7'
      }, t.text));
    });

    bottomTags.forEach(t => {
      svg.appendChild(StaffRenderer.createSvgEl('text', {
        x: t.x, y: tagY, 'text-anchor': 'middle',
        'font-family': "'Plus Jakarta Sans', 'Prompt', sans-serif",
        'font-size': '11.5', 'font-weight': '700', fill: t.color || '#0284c7'
      }, t.text));
    });

    romans.forEach(r => {
      svg.appendChild(StaffRenderer.createSvgEl('text', {
        x: r.x, y: romanY, 'text-anchor': 'middle',
        'font-family': "Georgia, 'Times New Roman', 'Noto Sans Thai', serif",
        'font-size': '14.5', 'font-weight': '700', fill: r.color || '#1e1b4b'
      }, r.text));
    });

    svg.setAttribute('height', String(finalH));
    svg.setAttribute('viewBox', `0 0 ${W} ${finalH}`);
    svg.style.width = '100%';
    svg.style.maxWidth = `${W}px`;
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '0 auto';
  },

  renderAllStaves() {
    if (typeof Vex === 'undefined' || !Vex.Flow) return;

    // 1. Passing Tone (PT)
    {
      const s = this.setupStaff('nct-staff-pt');
      if (s) {
        const { VF, ctx, container, t1, b1, t2, b2, W, formatW } = s;
        const t1Notes = [
          new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'h' }),
          new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'g/4'], duration: 'h' })
        ];
        const nPt = new VF.StaveNote({ clef: 'bass', keys: ['d/3'], duration: 'q' });
        nPt.setKeyStyle(0, { fillStyle: '#0284c7', strokeStyle: '#0284c7' });
        const b1Notes = [
          new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'q' }),
          nPt,
          new VF.StaveNote({ clef: 'bass', keys: ['e/3', 'g/3'], duration: 'h' })
        ];
        const t2Notes = [new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'w' })];
        const b2Notes = [new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'w' })];

        const vT1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t1Notes);
        const vB1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b1Notes);
        new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], formatW);
        vT1.draw(ctx, t1); vB1.draw(ctx, b1);
        VF.Formatter.FormatAndDraw(ctx, t2, t2Notes);
        VF.Formatter.FormatAndDraw(ctx, b2, b2Notes);

        this.finalizeStaff(container, W, [...b1Notes, ...b2Notes], [],
          [{ x: nPt.getAbsoluteX() + 6, text: 'pt (step)', color: '#0284c7' }],
          [
            { x: b1Notes[0].getAbsoluteX() + 6, text: 'I' },
            { x: b1Notes[2].getAbsoluteX() + 6, text: 'V⁶' },
            { x: b2Notes[0].getAbsoluteX() + 8, text: 'I' }
          ]
        );
      }
    }

    // 2. Neighbor Tone (N)
    {
      const s = this.setupStaff('nct-staff-nt');
      if (s) {
        const { VF, ctx, container, t1, b1, t2, b2, W, formatW } = s;
        const nLower = new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'g/4'], duration: 'q' });
        nLower.setKeyStyle(0, { fillStyle: '#0284c7', strokeStyle: '#0284c7' });
        const t1Notes = [
          new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'q' }),
          nLower,
          new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'h' })
        ];
        const nUpper = new VF.StaveNote({ clef: 'bass', keys: ['e/3', 'a/3'], duration: 'q' });
        nUpper.setKeyStyle(1, { fillStyle: '#0284c7', strokeStyle: '#0284c7' });
        const b1Notes = [
          new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'h' }),
          new VF.StaveNote({ clef: 'bass', keys: ['e/3', 'g/3'], duration: 'q' }),
          nUpper
        ];
        const t2Notes = [new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'w' })];
        const b2Notes = [new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'w' })];

        const vT1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t1Notes);
        const vB1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b1Notes);
        new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], formatW);
        vT1.draw(ctx, t1); vB1.draw(ctx, b1);
        VF.Formatter.FormatAndDraw(ctx, t2, t2Notes);
        VF.Formatter.FormatAndDraw(ctx, b2, b2Notes);

        this.finalizeStaff(container, W, [...b1Notes, ...b2Notes],
          [{ x: nLower.getAbsoluteX() + 6, text: 'n (lower)', color: '#0284c7' }],
          [{ x: nUpper.getAbsoluteX() + 6, text: 'n (upper)', color: '#0284c7' }],
          [
            { x: b1Notes[0].getAbsoluteX() + 6, text: 'I' },
            { x: b1Notes[1].getAbsoluteX() + 6, text: 'V⁶' },
            { x: b2Notes[0].getAbsoluteX() + 8, text: 'I' }
          ]
        );
      }
    }

    // 3. Escape Tone (E)
    {
      const s = this.setupStaff('nct-staff-et');
      if (s) {
        const { VF, ctx, container, t1, b1, t2, b2, W, formatW } = s;
        const nEtTop = new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'q' });
        nEtTop.setKeyStyle(0, { fillStyle: '#0284c7', strokeStyle: '#0284c7' });
        const t1Notes = [
          new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'h' }),
          new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'g/4'], duration: 'q' }),
          nEtTop
        ];
        const nEtBass = new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'b/3'], duration: 'q' });
        nEtBass.setKeyStyle(1, { fillStyle: '#0284c7', strokeStyle: '#0284c7' });
        const b1Notes = [
          new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'c/4'], duration: 'q' }),
          nEtBass,
          new VF.StaveNote({ clef: 'bass', keys: ['e/3', 'd/4'], duration: 'h' })
        ];
        const t2Notes = [new VF.StaveNote({ clef: 'treble', keys: ['c/4', 'e/4'], duration: 'w' })];
        const b2Notes = [new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'w' })];

        const vT1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t1Notes);
        const vB1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b1Notes);
        new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], formatW);
        vT1.draw(ctx, t1); vB1.draw(ctx, b1);
        VF.Formatter.FormatAndDraw(ctx, t2, t2Notes);
        VF.Formatter.FormatAndDraw(ctx, b2, b2Notes);

        this.finalizeStaff(container, W, [...b1Notes, ...b2Notes],
          [{ x: nEtTop.getAbsoluteX() + 6, text: 'e (step➔leap)', color: '#0284c7' }],
          [{ x: nEtBass.getAbsoluteX() + 6, text: 'e', color: '#0284c7' }],
          [
            { x: b1Notes[0].getAbsoluteX() + 6, text: 'I' },
            { x: b1Notes[2].getAbsoluteX() + 6, text: 'V⁶' },
            { x: b2Notes[0].getAbsoluteX() + 8, text: 'I' }
          ]
        );
      }
    }

    // 4. Anticipation (Ant)
    {
      const s = this.setupStaff('nct-staff-ant');
      if (s) {
        const { VF, ctx, container, t1, b1, t2, b2, W, formatW } = s;
        const nAnt = new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'b/4'], duration: 'q' });
        nAnt.setKeyStyle(1, { fillStyle: '#0284c7', strokeStyle: '#0284c7' });
        const nHold = new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'b/4'], duration: 'h' });
        nHold.setKeyStyle(1, { fillStyle: '#059669', strokeStyle: '#059669' });
        const t1Notes = [new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'c/5'], duration: 'q' }), nAnt, nHold];
        const b1Notes = [
          new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'h' }),
          new VF.StaveNote({ clef: 'bass', keys: ['e/3', 'g/3'], duration: 'h' })
        ];
        const t2Notes = [new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'c/5'], duration: 'w' })];
        const b2Notes = [new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'w' })];

        const vT1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t1Notes);
        const vB1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b1Notes);
        new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], formatW);
        vT1.draw(ctx, t1); vB1.draw(ctx, b1);
        new VF.StaveTie({ first_note: nAnt, last_note: nHold, first_indices: [1], last_indices: [1] }).setContext(ctx).draw();
        VF.Formatter.FormatAndDraw(ctx, t2, t2Notes);
        VF.Formatter.FormatAndDraw(ctx, b2, b2Notes);

        this.finalizeStaff(container, W, [...b1Notes, ...b2Notes],
          [
            { x: nAnt.getAbsoluteX() + 6, text: 'ant (มาก่อน)', color: '#0284c7' },
            { x: nHold.getAbsoluteX() + 6, text: 'ct', color: '#059669' }
          ], [],
          [
            { x: b1Notes[0].getAbsoluteX() + 6, text: 'I' },
            { x: b1Notes[1].getAbsoluteX() + 6, text: 'V⁶' },
            { x: b2Notes[0].getAbsoluteX() + 8, text: 'I' }
          ]
        );
      }
    }

    // 5. Suspensions (4-3, 7-6, 9-8)
    const renderUpperSus = (id, cfg) => {
      const s = this.setupStaff(id, 540);
      if (!s) return;
      const { VF, ctx, container, t1, b1, t2, b2, W, formatW } = s;
      const nPrep = new VF.StaveNote({ clef: 'treble', keys: cfg.prep, duration: 'h' });
      const nSus = new VF.StaveNote({ clef: 'treble', keys: cfg.sus, duration: 'q' });
      nSus.setKeyStyle(1, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
      const nRes = new VF.StaveNote({ clef: 'treble', keys: cfg.res, duration: 'q' });
      nRes.setKeyStyle(1, { fillStyle: '#059669', strokeStyle: '#059669' });
      const t1Notes = [nPrep, nSus, nRes];
      const b1Notes = [
        new VF.StaveNote({ clef: 'bass', keys: cfg.b1, duration: 'h' }),
        new VF.StaveNote({ clef: 'bass', keys: cfg.b2, duration: 'h' })
      ];
      const t2Notes = [new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'c/5'], duration: 'w' })];
      const b2Notes = [new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'w' })];

      const vT1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t1Notes);
      const vB1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b1Notes);
      new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], formatW);
      vT1.draw(ctx, t1); vB1.draw(ctx, b1);
      new VF.StaveTie({ first_note: nPrep, last_note: nSus, first_indices: [1], last_indices: [1] }).setContext(ctx).draw();
      VF.Formatter.FormatAndDraw(ctx, t2, t2Notes);
      VF.Formatter.FormatAndDraw(ctx, b2, b2Notes);

      this.finalizeStaff(container, W, [...b1Notes, ...b2Notes],
        [
          { x: nPrep.getAbsoluteX() + 6, text: 'prep', color: '#64748b' },
          { x: nSus.getAbsoluteX() + 6, text: cfg.sTag, color: '#e11d48' },
          { x: nRes.getAbsoluteX() + 6, text: cfg.rTag, color: '#059669' }
        ], [],
        [
          { x: b1Notes[0].getAbsoluteX() + 6, text: cfg.c1 },
          { x: b1Notes[1].getAbsoluteX() + 6, text: cfg.c2 },
          { x: b2Notes[0].getAbsoluteX() + 8, text: 'I' }
        ]
      );
    };

    renderUpperSus('nct-staff-sus-43', { prep: ['e/4','c/5'], sus: ['d/4','c/5'], res: ['d/4','b/4'], b1: ['c/3','g/3'], b2: ['g/2','g/3'], sTag: 's (4)', rTag: 'ct (3)', c1: 'I', c2: 'V (4–3)' });
    renderUpperSus('nct-staff-sus-76', { prep: ['d/4','d/5'], sus: ['g/4','d/5'], res: ['g/4','c/5'], b1: ['f/3','a/3'], b2: ['e/3','g/3'], sTag: 's (7)', rTag: 'ct (6)', c1: 'ii⁶', c2: 'I⁶ (7–6)' });
    renderUpperSus('nct-staff-sus-98', { prep: ['g/4','d/5'], sus: ['e/4','d/5'], res: ['e/4','c/5'], b1: ['g/2','b/3'], b2: ['c/3','g/3'], sTag: 's (9)', rTag: 'ct (8)', c1: 'V', c2: 'I (9–8)' });

    // 5.4 2-3 Bass Suspension
    {
      const s = this.setupStaff('nct-staff-sus-23', 540);
      if (s) {
        const { VF, ctx, container, t1, b1, t2, b2, W, formatW } = s;
        const t1Notes = [
          new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'h' }),
          new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'b/4'], duration: 'h' })
        ];
        const nBP = new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'h' });
        const nBS = new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'q' });
        nBS.setKeyStyle(0, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        const nBR = new VF.StaveNote({ clef: 'bass', keys: ['b/2', 'g/3'], duration: 'q' });
        nBR.setKeyStyle(0, { fillStyle: '#059669', strokeStyle: '#059669' });
        const b1Notes = [nBP, nBS, nBR];
        const t2Notes = [new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'c/5'], duration: 'w' })];
        const b2Notes = [new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'w' })];

        const vT1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t1Notes);
        const vB1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b1Notes);
        new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], formatW);
        vT1.draw(ctx, t1); vB1.draw(ctx, b1);
        new VF.StaveTie({ first_note: nBP, last_note: nBS, first_indices: [0], last_indices: [0] }).setContext(ctx).draw();
        VF.Formatter.FormatAndDraw(ctx, t2, t2Notes);
        VF.Formatter.FormatAndDraw(ctx, b2, b2Notes);

        this.finalizeStaff(container, W, [...b1Notes, ...b2Notes], [],
          [
            { x: nBP.getAbsoluteX() + 6, text: 'prep', color: '#64748b' },
            { x: nBS.getAbsoluteX() + 6, text: 's (2)', color: '#e11d48' },
            { x: nBR.getAbsoluteX() + 6, text: 'ct (3)', color: '#059669' }
          ],
          [
            { x: nBP.getAbsoluteX() + 6, text: 'I' },
            { x: nBS.getAbsoluteX() + 14, text: 'V⁴₂ ➔ V⁶' },
            { x: b2Notes[0].getAbsoluteX() + 8, text: 'I' }
          ]
        );
      }
    }

    // 6. Retardation (R)
    {
      const s = this.setupStaff('nct-staff-ret');
      if (s) {
        const { VF, ctx, container, t1, b1, t2, b2, W, formatW } = s;
        const nPrep = new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'b/4'], duration: 'h' });
        const nRet = new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'b/4'], duration: 'q' });
        nRet.setKeyStyle(1, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        const nRes = new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'c/5'], duration: 'q' });
        nRes.setKeyStyle(1, { fillStyle: '#059669', strokeStyle: '#059669' });
        const t1Notes = [nPrep, nRet, nRes];
        const b1Notes = [
          new VF.StaveNote({ clef: 'bass', keys: ['g/2', 'g/3'], duration: 'h' }),
          new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'h' })
        ];
        const t2Notes = [new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'c/5'], duration: 'w' })];
        const b2Notes = [new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'w' })];

        const vT1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t1Notes);
        const vB1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b1Notes);
        new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], formatW);
        vT1.draw(ctx, t1); vB1.draw(ctx, b1);
        new VF.StaveTie({ first_note: nPrep, last_note: nRet, first_indices: [1], last_indices: [1] }).setContext(ctx).draw();
        VF.Formatter.FormatAndDraw(ctx, t2, t2Notes);
        VF.Formatter.FormatAndDraw(ctx, b2, b2Notes);

        this.finalizeStaff(container, W, [...b1Notes, ...b2Notes],
          [
            { x: nPrep.getAbsoluteX() + 6, text: 'prep', color: '#64748b' },
            { x: nRet.getAbsoluteX() + 6, text: 'r (7)', color: '#e11d48' },
            { x: nRes.getAbsoluteX() + 6, text: 'ct (8)', color: '#059669' }
          ], [],
          [
            { x: b1Notes[0].getAbsoluteX() + 6, text: 'V' },
            { x: b1Notes[1].getAbsoluteX() + 6, text: 'I (7–8)' },
            { x: b2Notes[0].getAbsoluteX() + 8, text: 'I' }
          ]
        );
      }
    }

    // 7. Appoggiatura (App)
    {
      const s = this.setupStaff('nct-staff-app');
      if (s) {
        const { VF, ctx, container, t1, b1, t2, b2, W, formatW } = s;
        const nAppT = new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'a/4'], duration: 'q' });
        nAppT.setKeyStyle(1, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        const nCtT = new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'g/4'], duration: 'q' });
        nCtT.setKeyStyle(1, { fillStyle: '#059669', strokeStyle: '#059669' });
        const t1Notes = [new VF.StaveNote({ clef: 'treble', keys: ['c/4', 'e/4'], duration: 'h' }), nAppT, nCtT];

        const nAppB = new VF.StaveNote({ clef: 'bass', keys: ['a/2', 'g/3'], duration: 'q' });
        nAppB.setKeyStyle(0, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        const nCtB = new VF.StaveNote({ clef: 'bass', keys: ['b/2', 'g/3'], duration: 'q' });
        nCtB.setKeyStyle(0, { fillStyle: '#059669', strokeStyle: '#059669' });
        const b1Notes = [new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'h' }), nAppB, nCtB];

        const t2Notes = [new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'c/5'], duration: 'w' })];
        const b2Notes = [new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'g/3'], duration: 'w' })];

        const vT1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t1Notes);
        const vB1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b1Notes);
        new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], formatW);
        vT1.draw(ctx, t1); vB1.draw(ctx, b1);
        VF.Formatter.FormatAndDraw(ctx, t2, t2Notes);
        VF.Formatter.FormatAndDraw(ctx, b2, b2Notes);

        this.finalizeStaff(container, W, [...b1Notes, ...b2Notes],
          [
            { x: nAppT.getAbsoluteX() + 6, text: 'app (leap)', color: '#e11d48' },
            { x: nCtT.getAbsoluteX() + 6, text: 'ct (step)', color: '#059669' }
          ],
          [
            { x: nAppB.getAbsoluteX() + 6, text: 'app', color: '#e11d48' },
            { x: nCtB.getAbsoluteX() + 6, text: 'ct', color: '#059669' }
          ],
          [
            { x: b1Notes[0].getAbsoluteX() + 6, text: 'I' },
            { x: nAppB.getAbsoluteX() + 6, text: 'V⁶' },
            { x: b2Notes[0].getAbsoluteX() + 8, text: 'I' }
          ]
        );
      }
    }

    // 8. Pedal Point (P)
    {
      const s = this.setupStaff('nct-staff-ped');
      if (s) {
        const { VF, ctx, container, t1, b1, t2, b2, W, formatW } = s;
        const t1Notes = [
          new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'h' }),
          new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'g/4'], duration: 'h' })
        ];
        const nPed = new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'b/3'], duration: 'h' });
        nPed.setKeyStyle(0, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        const b1Notes = [new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'c/4'], duration: 'h' }), nPed];
        const t2Notes = [new VF.StaveNote({ clef: 'treble', keys: ['e/4', 'g/4'], duration: 'w' })];
        const b2Notes = [new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'c/4'], duration: 'w' })];

        const vT1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(t1Notes);
        const vB1 = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(b1Notes);
        new VF.Formatter().joinVoices([vT1]).joinVoices([vB1]).format([vT1, vB1], formatW);
        vT1.draw(ctx, t1); vB1.draw(ctx, b1);
        VF.Formatter.FormatAndDraw(ctx, t2, t2Notes);
        VF.Formatter.FormatAndDraw(ctx, b2, b2Notes);

        this.finalizeStaff(container, W, [...b1Notes, ...b2Notes], [],
          [{ x: nPed.getAbsoluteX() + 6, text: 'ped (C3 ยืนเสียงเดิม)', color: '#e11d48' }],
          [
            { x: b1Notes[0].getAbsoluteX() + 6, text: 'I' },
            { x: nPed.getAbsoluteX() + 6, text: 'V⁶' },
            { x: b2Notes[0].getAbsoluteX() + 8, text: 'I' }
          ]
        );
      }
    }
  }
};

if (typeof window !== 'undefined') {
  window.NctPage = NctPage;
}
