/**
 * Harmony Studio - Pre-dominant, Augmented 6th & Neapolitan 6th Controller (Semester 2)
 * เรนเดอร์บรรทัด 5 เส้นทั้ง 10 ตัวอย่าง (Pre-dominant 2, Augmented 6th 5, Neapolitan 6th 3)
 * พร้อมเลขโรมันแบบ Serif สวยงามไม่ทับบรรทัด 5 เส้น และระบบเสียงตัวอย่าง
 */

const ChromPredomPage = {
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
      gain.gain.exponentialRampToValueAtTime(0.13, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch (e) {}
  },

  playDemo(type) {
    const map = {
      predom_ii: [
        { notes: [50, 57, 65, 72], time: 0.0,  dur: 0.85 },
        { notes: [50, 55, 65, 71], time: 0.90, dur: 0.85 },
        { notes: [48, 55, 64, 72], time: 1.80, dur: 1.25 }
      ],
      predom_iv: [
        { notes: [52, 57, 65, 72], time: 0.0,  dur: 0.85 },
        { notes: [50, 55, 65, 71], time: 0.90, dur: 0.85 },
        { notes: [48, 55, 64, 72], time: 1.80, dur: 1.25 }
      ],
      aug6_origin: [
        { notes: [68, 78], time: 0.0,  dur: 0.55 },
        { notes: [67, 79], time: 0.60, dur: 0.65 },
        { notes: [70, 80], time: 1.40, dur: 0.55 },
        { notes: [69, 81], time: 2.00, dur: 0.65 },
        { notes: [72, 82], time: 2.80, dur: 0.55 },
        { notes: [71, 83], time: 3.40, dur: 0.85 }
      ],
      aug6_step3: [
        { notes: [68, 78],     time: 0.0,  dur: 0.75 },
        { notes: [72],         time: 0.85, dur: 0.65 },
        { notes: [68, 72, 78], time: 1.60, dur: 1.35 }
      ],
      aug6_it: [
        { notes: [56, 60, 72, 78], time: 0.0,  dur: 0.95 },
        { notes: [55, 59, 74, 79], time: 1.05, dur: 1.25 }
      ],
      aug6_fr: [
        { notes: [56, 60, 62, 78], time: 0.0,  dur: 0.95 },
        { notes: [55, 59, 62, 79], time: 1.05, dur: 1.25 }
      ],
      aug6_ger: [
        { notes: [56, 60, 63, 78], time: 0.0,  dur: 0.95 },
        { notes: [55, 59, 62, 79], time: 1.05, dur: 1.25 }
      ],
      aug6_cmp_ii43: [
        { notes: [69, 72, 74, 77], time: 0.0,  dur: 0.85 },
        { notes: [68, 72, 74, 78], time: 0.95, dur: 0.85 },
        { notes: [68, 72, 75, 78], time: 1.90, dur: 1.20 }
      ],
      hs_ii7_v7: [
        { notes: [62, 65, 69, 72], time: 0.0,  dur: 0.85 },
        { notes: [62, 65, 67, 71], time: 0.90, dur: 1.15 }
      ],
      hs_it6_v7: [
        { notes: [68, 72, 78],     time: 0.0,  dur: 0.85 },
        { notes: [67, 71, 77, 79], time: 0.90, dur: 1.15 }
      ],
      hs_fr6_v7: [
        { notes: [68, 72, 74, 78], time: 0.0,  dur: 0.85 },
        { notes: [67, 71, 74, 79], time: 0.90, dur: 1.15 }
      ],
      hs_ger6_v7: [
        { notes: [68, 72, 75, 78], time: 0.0,  dur: 0.85 },
        { notes: [67, 71, 74, 79], time: 0.90, dur: 1.15 }
      ],
      neap_bach: [
        { notes: [43, 55, 62, 70], time: 0.0,  dur: 0.75 },
        { notes: [48, 60, 63, 68], time: 0.80, dur: 0.90 },
        { notes: [50, 57, 62, 66], time: 1.75, dur: 0.85 },
        { notes: [43, 58, 62, 67], time: 2.65, dur: 1.25 }
      ],
      neap_cad64: [
        { notes: [57, 62, 66], time: 0.0,  dur: 0.65 },
        { notes: [59, 62, 67], time: 0.70, dur: 0.75 },
        { notes: [61, 66, 69], time: 1.50, dur: 0.65 },
        { notes: [61, 65, 71], time: 2.20, dur: 0.65 },
        { notes: [57, 61, 66], time: 2.90, dur: 1.15 }
      ],
      neap_chopin: [
        { notes: [60, 63, 68], time: 0.0,  dur: 0.70 },
        { notes: [61, 65, 68], time: 0.75, dur: 0.80 },
        { notes: [59, 65, 76], time: 1.60, dur: 0.80 },
        { notes: [60, 63, 67], time: 2.45, dur: 1.25 }
      ]
    };
    const steps = map[type];
    if (!steps) return;
    steps.forEach(s => s.notes.forEach(m => this.playSingleTone(m, s.time, s.dur)));
  },

  addText(svg, text, x, y, color = '#1e1b4b', size = 14, serif = false) {
    svg.appendChild(StaffRenderer.createSvgEl('text', {
      x, y, 'text-anchor': 'middle',
      'font-family': serif ? "Georgia, 'Times New Roman', 'Noto Sans Thai', serif" : "'Plus Jakarta Sans', 'Prompt', sans-serif",
      'font-size': String(size),
      'font-weight': '700',
      fill: color
    }, text));
  },

  fitSvg(container, width, bottomY) {
    const svg = container.querySelector('svg');
    if (!svg) return null;
    const h = Math.ceil(bottomY);
    svg.setAttribute('height', String(h));
    svg.setAttribute('viewBox', `0 0 ${width} ${h}`);
    svg.style.width = '100%';
    svg.style.maxWidth = `${width}px`;
    svg.style.height = 'auto';
    svg.style.display = 'block';
    svg.style.margin = '0 auto';
    return svg;
  },

  getLowestY(notes, floorY) {
    let low = floorY;
    notes.forEach(sn => {
      try {
        const bb = sn.getBoundingBox();
        if (bb) low = Math.max(low, bb.getY() + bb.getH());
      } catch (e) {}
    });
    return low;
  },

  drawArrowSvg(svg, noteA, idxA, noteB, idxB, color = '#16a34a') {
    const headsA = noteA.noteHeads || noteA.note_heads;
    const headsB = noteB.noteHeads || noteB.note_heads;
    let x1, y1, x2, y2;
    if (headsA && headsA[idxA]) {
      const wA = typeof headsA[idxA].getWidth === 'function' ? headsA[idxA].getWidth() : 11;
      x1 = headsA[idxA].getAbsoluteX() + wA + 3;
      y1 = headsA[idxA].getY();
    } else {
      x1 = noteA.getNoteHeadEndX() + 3;
      y1 = noteA.getYs()[idxA];
    }
    if (headsB && headsB[idxB]) {
      x2 = headsB[idxB].getAbsoluteX() - 4;
      y2 = headsB[idxB].getY();
    } else {
      x2 = noteB.getNoteHeadBeginX() - 4;
      y2 = noteB.getYs()[idxB];
    }
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const hl = 6;
    svg.appendChild(StaffRenderer.createSvgEl('line', {
      x1, y1, x2, y2, stroke: color, 'stroke-width': '1.8', 'stroke-linecap': 'round'
    }));
    const p1x = x2 - hl * Math.cos(angle - Math.PI / 6);
    const p1y = y2 - hl * Math.sin(angle - Math.PI / 6);
    const p2x = x2 - hl * Math.cos(angle + Math.PI / 6);
    const p2y = y2 - hl * Math.sin(angle + Math.PI / 6);
    svg.appendChild(StaffRenderer.createSvgEl('polygon', {
      points: `${x2},${y2} ${p1x},${p1y} ${p2x},${p2y}`,
      fill: color
    }));
  },

  renderAllStaves() {
    if (typeof Vex === 'undefined' || !Vex.Flow) return;
    const VF = Vex.Flow;

    // 1 & 2) Pre-dominant: Dm7 (ii7) -> G7 (V4/3) & Fmaj7 (IV4/2) -> G7 (V4/3)
    const renderPredomPair = (id, bKeys1, chord1, roman1, color1) => {
      const container = document.getElementById(id);
      if (!container) return;
      container.innerHTML = '';
      const W = 440, H = 260;
      const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
      renderer.resize(W, H);
      const ctx = renderer.getContext();

      const tStave = new VF.Stave(25, 28, 390);
      tStave.addClef('treble').setEndBarType(VF.Barline.type.END).setContext(ctx).draw();
      const bStave = new VF.Stave(25, 120, 390);
      bStave.addClef('bass').setEndBarType(VF.Barline.type.END).setContext(ctx).draw();
      new VF.StaveConnector(tStave, bStave).setType(VF.StaveConnector.type.BRACE).setContext(ctx).draw();
      new VF.StaveConnector(tStave, bStave).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(ctx).draw();
      new VF.StaveConnector(tStave, bStave).setType(VF.StaveConnector.type.BOLD_DOUBLE_RIGHT).setContext(ctx).draw();

      const tNotes = [
        new VF.StaveNote({ clef: 'treble', keys: ['f/4', 'c/5'], duration: 'h' }),
        new VF.StaveNote({ clef: 'treble', keys: ['f/4', 'b/4'], duration: 'h' })
      ];
      const bNotes = [
        new VF.StaveNote({ clef: 'bass', keys: bKeys1, duration: 'h' }),
        new VF.StaveNote({ clef: 'bass', keys: ['d/3', 'g/3'], duration: 'h' })
      ];
      const vT = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(tNotes);
      const vB = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(bNotes);
      new VF.Formatter().joinVoices([vT]).joinVoices([vB]).format([vT, vB], 295);
      vT.draw(ctx, tStave);
      vB.draw(ctx, bStave);

      const lowY = this.getLowestY(bNotes, 220);
      const romanY = Math.ceil(lowY + 28);
      const svg = this.fitSvg(container, W, romanY + 18);
      if (svg) {
        this.addText(svg, chord1, tNotes[0].getAbsoluteX() + 10, 18, color1, 13, false);
        this.addText(svg, 'G7', tNotes[1].getAbsoluteX() + 10, 18, '#1e293b', 13, false);
        this.addText(svg, roman1, bNotes[0].getAbsoluteX() + 10, romanY, color1, 15, true);
        this.addText(svg, 'V⁴₃', bNotes[1].getAbsoluteX() + 10, romanY, '#1e1b4b', 15, true);
      }
    };
    renderPredomPair('pd-staff-ii', ['d/3', 'a/3'], 'Dm7', 'ii⁷', '#3730a3');
    renderPredomPair('pd-staff-iv', ['e/3', 'a/3'], 'Fmaj7', 'IV⁴₂', '#0284c7');

    // 3) Aug 6th Origin (C, D, E Major)
    {
      const container = document.getElementById('aug6-staff-origin');
      if (container) {
        container.innerHTML = '';
        const W = 640, H = 195;
        const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
        renderer.resize(W, H);
        const ctx = renderer.getContext();

        const s1 = new VF.Stave(15, 32, 210); s1.addClef('treble').setContext(ctx).draw();
        const s2 = new VF.Stave(225, 32, 195); s2.addKeySignature('D').setContext(ctx).draw();
        const s3 = new VF.Stave(420, 32, 205); s3.addKeySignature('E').setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

        const cA = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'f#/5'], duration: 'h' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('#'), 1);
        cA.setKeyStyle(0, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        cA.setKeyStyle(1, { fillStyle: '#059669', strokeStyle: '#059669' });
        const cB = new VF.StaveNote({ clef: 'treble', keys: ['g/4', 'g/5'], duration: 'h' });

        const dA = new VF.StaveNote({ clef: 'treble', keys: ['bb/4', 'g#/5'], duration: 'h' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('#'), 1);
        dA.setKeyStyle(0, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        dA.setKeyStyle(1, { fillStyle: '#059669', strokeStyle: '#059669' });
        const dB = new VF.StaveNote({ clef: 'treble', keys: ['a/4', 'a/5'], duration: 'h' });

        const eA = new VF.StaveNote({ clef: 'treble', keys: ['c/5', 'a#/5'], duration: 'h' }).addModifier(new VF.Accidental('n'), 0).addModifier(new VF.Accidental('#'), 1);
        eA.setKeyStyle(0, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        eA.setKeyStyle(1, { fillStyle: '#059669', strokeStyle: '#059669' });
        const eB = new VF.StaveNote({ clef: 'treble', keys: ['b/4', 'b/5'], duration: 'h' });

        VF.Formatter.FormatAndDraw(ctx, s1, [cA, cB]);
        VF.Formatter.FormatAndDraw(ctx, s2, [dA, dB]);
        VF.Formatter.FormatAndDraw(ctx, s3, [eA, eB]);

        const lowY = this.getLowestY([cA, cB, dA, dB, eA, eB], 136);
        const labelY = Math.ceil(lowY + 26);
        const svg = this.fitSvg(container, W, labelY + 16);
        if (svg) {
          this.addText(svg, 'G7', cB.getAbsoluteX() + 6, 20, '#1e293b', 13);
          this.addText(svg, 'A7', dB.getAbsoluteX() + 6, 20, '#1e293b', 13);
          this.addText(svg, 'B7', eB.getAbsoluteX() + 6, 20, '#1e293b', 13);
          this.addText(svg, 'Aug 6 ➔ in C major', 125, labelY, '#6b21a8', 12.5);
          this.addText(svg, 'Aug 6 ➔ in D major', 325, labelY, '#6b21a8', 12.5);
          this.addText(svg, 'Aug 6 ➔ in E major', 525, labelY, '#6b21a8', 12.5);
        }
      }
    }

    // 4) Aug 6th Step 3 Formula
    {
      const container = document.getElementById('aug6-staff-step3');
      if (container) {
        container.innerHTML = '';
        const W = 640, H = 195;
        const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
        renderer.resize(W, H);
        const ctx = renderer.getContext();

        const stave = new VF.Stave(15, 34, 610);
        stave.addClef('treble').setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

        const nShell = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'f#/5'], duration: 'w' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('#'), 1);
        nShell.setKeyStyle(0, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        nShell.setKeyStyle(1, { fillStyle: '#059669', strokeStyle: '#059669' });
        const nTonic = new VF.StaveNote({ clef: 'treble', keys: ['c/5'], duration: 'w' });
        const nCore3 = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'c/5', 'f#/5'], duration: 'w' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('#'), 2);
        nCore3.setKeyStyle(0, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        nCore3.setKeyStyle(2, { fillStyle: '#059669', strokeStyle: '#059669' });

        const notes = [nShell, nTonic, nCore3];
        const voice = new VF.Voice({ num_beats: 12, beat_value: 4 }).addTickables(notes);
        new VF.Formatter().joinVoices([voice]).format([voice], 500);
        voice.draw(ctx, stave);

        const lowY = this.getLowestY(notes, 138);
        const labelY = Math.ceil(lowY + 26);
        const svg = this.fitSvg(container, W, labelY + 16);
        if (svg) {
          const x1 = nShell.getAbsoluteX() + 10, x2 = nTonic.getAbsoluteX() + 10, x3 = nCore3.getAbsoluteX() + 10;
          this.addText(svg, '+', (x1 + x2) / 2, 84, '#65a30d', 22);
          this.addText(svg, '=', (x2 + x3) / 2, 84, '#65a30d', 22);
          this.addText(svg, '♭6 + ♯4 (คู่ Aug 6th)', x1, 22, '#7e22ce', 12);
          this.addText(svg, 'A♭ + F♯', x1, labelY, '#475569', 12);
          this.addText(svg, 'Tonic (1)', x2, 22, '#0f172a', 12);
          this.addText(svg, 'โน้ต C', x2, labelY, '#475569', 12);
          this.addText(svg, '3 โน้ตหลัก (in C Major)', x3, 22, '#4f46e5', 12);
          this.addText(svg, 'A♭ – C – F♯', x3, labelY, '#4f46e5', 12.5);
        }
      }
    }

    // 5) Aug 6th 3 Types Gallery
    {
      const container = document.getElementById('aug6-staff-types');
      if (container) {
        container.innerHTML = '';
        const W = 640, H = 200;
        const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
        renderer.resize(W, H);
        const ctx = renderer.getContext();

        const stave = new VF.Stave(15, 34, 610);
        stave.addClef('treble').setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

        const nCore = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'c/5', 'f#/5'], duration: 'w' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('#'), 2);
        const nIt = new VF.StaveNote({ clef: 'treble', keys: ['c/4', 'ab/4', 'c/5', 'f#/5'], duration: 'w' }).addModifier(new VF.Accidental('b'), 1).addModifier(new VF.Accidental('#'), 3);
        nIt.setKeyStyle(0, { fillStyle: '#4f46e5', strokeStyle: '#4f46e5' });
        const nFr = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'c/5', 'd/5', 'f#/5'], duration: 'w' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('#'), 3);
        nFr.setKeyStyle(2, { fillStyle: '#7e22ce', strokeStyle: '#7e22ce' });
        const nGer = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'c/5', 'eb/5', 'f#/5'], duration: 'w' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('b'), 2).addModifier(new VF.Accidental('#'), 3);
        nGer.setKeyStyle(2, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });

        const notes = [nCore, nIt, nFr, nGer];
        const voice = new VF.Voice({ num_beats: 16, beat_value: 4 }).addTickables(notes);
        new VF.Formatter().joinVoices([voice]).format([voice], 530);
        voice.draw(ctx, stave);

        const lowY = this.getLowestY(notes, 140);
        const labelY = Math.ceil(lowY + 26);
        const svg = this.fitSvg(container, W, labelY + 16);
        if (svg) {
          const titles = ['3 โน้ตหลัก', 'Italian 6th (It⁶)', 'French 6th (Fr⁶)', 'German 6th (Ger⁶)'];
          const subs = ['♭6 – 1 – ♯4', '+ Tonic (1)', '+ Supertonic (2)', '+ ♭3'];
          notes.forEach((sn, idx) => {
            const x = sn.getAbsoluteX() + 10;
            this.addText(svg, titles[idx], x, 22, '#1e293b', 12.5);
            this.addText(svg, subs[idx], x, labelY, '#6b21a8', 12);
          });
        }
      }
    }

    // 6) Aug 6th vs ii4/3
    {
      const container = document.getElementById('aug6-staff-cmp-ii43');
      if (container) {
        container.innerHTML = '';
        const W = 640, H = 195;
        const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
        renderer.resize(W, H);
        const ctx = renderer.getContext();

        const s1 = new VF.Stave(15, 28, 215); s1.addClef('treble').setContext(ctx).draw();
        const s2 = new VF.Stave(230, 28, 195); s2.setContext(ctx).draw();
        const s3 = new VF.Stave(425, 28, 200); s3.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

        const mk = () => new VF.StaveNote({ clef: 'treble', keys: ['a/4', 'c/5', 'd/5', 'f/5'], duration: 'h' }).addModifier(new VF.Accidental('n'), 0).addModifier(new VF.Accidental('n'), 2).addModifier(new VF.Accidental('n'), 3);
        const p1A = mk();
        const p1B = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'c/5', 'f#/5'], duration: 'h' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('#'), 2);
        p1B.setKeyStyle(0, { fillStyle: '#4f46e5', strokeStyle: '#4f46e5' }); p1B.setKeyStyle(2, { fillStyle: '#4f46e5', strokeStyle: '#4f46e5' });
        const p2A = mk();
        const p2B = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'c/5', 'd/5', 'f#/5'], duration: 'h' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('n'), 2).addModifier(new VF.Accidental('#'), 3);
        p2B.setKeyStyle(0, { fillStyle: '#7e22ce', strokeStyle: '#7e22ce' }); p2B.setKeyStyle(3, { fillStyle: '#7e22ce', strokeStyle: '#7e22ce' });
        const p3A = mk();
        const p3B = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'c/5', 'eb/5', 'f#/5'], duration: 'h' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('b'), 2).addModifier(new VF.Accidental('#'), 3);
        p3B.setKeyStyle(0, { fillStyle: '#e11d48', strokeStyle: '#e11d48' }); p3B.setKeyStyle(2, { fillStyle: '#e11d48', strokeStyle: '#e11d48' }); p3B.setKeyStyle(3, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });

        VF.Formatter.FormatAndDraw(ctx, s1, [p1A, p1B]);
        VF.Formatter.FormatAndDraw(ctx, s2, [p2A, p2B]);
        VF.Formatter.FormatAndDraw(ctx, s3, [p3A, p3B]);

        const lowY = this.getLowestY([p1A, p1B, p2A, p2B, p3A, p3B], 132);
        const romanY = Math.ceil(lowY + 28);
        const svg = this.fitSvg(container, W, romanY + 18);
        if (svg) {
          this.addText(svg, 'ii⁴₃', p1A.getAbsoluteX() + 6, romanY, '#1e1b4b', 14.5, true);
          this.addText(svg, 'It⁶', p1B.getAbsoluteX() + 6, romanY, '#4f46e5', 14.5, true);
          this.addText(svg, 'ii⁴₃', p2A.getAbsoluteX() + 6, romanY, '#1e1b4b', 14.5, true);
          this.addText(svg, 'Fr⁶', p2B.getAbsoluteX() + 6, romanY, '#7e22ce', 14.5, true);
          this.addText(svg, 'ii⁴₃', p3A.getAbsoluteX() + 6, romanY, '#1e1b4b', 14.5, true);
          this.addText(svg, 'Ger⁶', p3B.getAbsoluteX() + 6, romanY, '#e11d48', 14.5, true);
        }
      }
    }

    // 7) Aug 6th Half-step Voice Leading Count into V7
    {
      const container = document.getElementById('aug6-staff-halfsteps');
      if (container) {
        container.innerHTML = '';
        const W = 720, H = 205;
        const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
        renderer.resize(W, H);
        const ctx = renderer.getContext();

        const s1 = new VF.Stave(15, 28, 195); s1.addClef('treble').setContext(ctx).draw();
        const s2 = new VF.Stave(210, 28, 165); s2.setContext(ctx).draw();
        const s3 = new VF.Stave(375, 28, 165); s3.setContext(ctx).draw();
        const s4 = new VF.Stave(540, 28, 165); s4.setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

        const b1A = new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'f/4', 'a/4', 'c/5'], duration: 'h' });
        b1A.setKeyStyle(3, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        const b1B = new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'f/4', 'g/4', 'b/4'], duration: 'h' });
        b1B.setKeyStyle(3, { fillStyle: '#e11d48', strokeStyle: '#e11d48' });

        const b2A = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'c/5', 'f#/5'], duration: 'h' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('#'), 2);
        [0,1,2].forEach(i => b2A.setKeyStyle(i, { fillStyle: '#e11d48', strokeStyle: '#e11d48' }));
        const b2B = new VF.StaveNote({ clef: 'treble', keys: ['g/4', 'b/4', 'f/5', 'g/5'], duration: 'h' }).addModifier(new VF.Accidental('n'), 2).addModifier(new VF.Accidental('n'), 3);
        [0,1,3].forEach(i => b2B.setKeyStyle(i, { fillStyle: '#e11d48', strokeStyle: '#e11d48' }));

        const b3A = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'c/5', 'd/5', 'f#/5'], duration: 'h' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('#'), 3);
        [0,1,3].forEach(i => b3A.setKeyStyle(i, { fillStyle: '#e11d48', strokeStyle: '#e11d48' }));
        const b3B = new VF.StaveNote({ clef: 'treble', keys: ['g/4', 'b/4', 'd/5', 'g/5'], duration: 'h' }).addModifier(new VF.Accidental('n'), 3);
        [0,1,3].forEach(i => b3B.setKeyStyle(i, { fillStyle: '#e11d48', strokeStyle: '#e11d48' }));

        const b4A = new VF.StaveNote({ clef: 'treble', keys: ['ab/4', 'c/5', 'eb/5', 'f#/5'], duration: 'h' }).addModifier(new VF.Accidental('b'), 0).addModifier(new VF.Accidental('b'), 2).addModifier(new VF.Accidental('#'), 3);
        [0,1,2,3].forEach(i => b4A.setKeyStyle(i, { fillStyle: '#e11d48', strokeStyle: '#e11d48' }));
        const b4B = new VF.StaveNote({ clef: 'treble', keys: ['g/4', 'b/4', 'd/5', 'g/5'], duration: 'h' }).addModifier(new VF.Accidental('n'), 2).addModifier(new VF.Accidental('n'), 3);
        [0,1,2,3].forEach(i => b4B.setKeyStyle(i, { fillStyle: '#e11d48', strokeStyle: '#e11d48' }));

        VF.Formatter.FormatAndDraw(ctx, s1, [b1A, b1B]);
        VF.Formatter.FormatAndDraw(ctx, s2, [b2A, b2B]);
        VF.Formatter.FormatAndDraw(ctx, s3, [b3A, b3B]);
        VF.Formatter.FormatAndDraw(ctx, s4, [b4A, b4B]);

        const lowY = this.getLowestY([b1A,b1B,b2A,b2B,b3A,b3B,b4A,b4B], 132);
        const romanY = Math.ceil(lowY + 26);
        const subY = romanY + 20;
        const svg = this.fitSvg(container, W, subY + 14);
        if (svg) {
          this.drawArrowSvg(svg, b1A, 3, b1B, 3);
          this.drawArrowSvg(svg, b2A, 0, b2B, 0); this.drawArrowSvg(svg, b2A, 1, b2B, 1); this.drawArrowSvg(svg, b2A, 2, b2B, 3);
          this.drawArrowSvg(svg, b3A, 0, b3B, 0); this.drawArrowSvg(svg, b3A, 1, b3B, 1); this.drawArrowSvg(svg, b3A, 3, b3B, 3);
          this.drawArrowSvg(svg, b4A, 0, b4B, 0); this.drawArrowSvg(svg, b4A, 1, b4B, 1); this.drawArrowSvg(svg, b4A, 2, b4B, 2); this.drawArrowSvg(svg, b4A, 3, b4B, 3);

          this.addText(svg, 'ii⁷', b1A.getAbsoluteX() + 5, romanY, '#1e1b4b', 14, true);
          this.addText(svg, 'V⁷', b1B.getAbsoluteX() + 5, romanY, '#1e1b4b', 14, true);
          this.addText(svg, '1 ตำแหน่ง', 118, subY, '#475569', 11);

          this.addText(svg, 'It⁶', b2A.getAbsoluteX() + 5, romanY, '#4f46e5', 14, true);
          this.addText(svg, 'V⁷', b2B.getAbsoluteX() + 5, romanY, '#1e1b4b', 14, true);
          this.addText(svg, '3 ตำแหน่ง', 292, subY, '#4f46e5', 11);

          this.addText(svg, 'Fr⁶', b3A.getAbsoluteX() + 5, romanY, '#7e22ce', 14, true);
          this.addText(svg, 'V⁷', b3B.getAbsoluteX() + 5, romanY, '#1e1b4b', 14, true);
          this.addText(svg, '3 ตำแหน่ง', 457, subY, '#7e22ce', 11);

          this.addText(svg, 'Ger⁶', b4A.getAbsoluteX() + 5, romanY, '#e11d48', 14, true);
          this.addText(svg, 'V⁷', b4B.getAbsoluteX() + 5, romanY, '#1e1b4b', 14, true);
          this.addText(svg, '4 ตำแหน่ง', 622, subY, '#e11d48', 11);
        }
      }
    }

    // 8) Neapolitan 6th: Bach Agnus Dei (g: i - bIIb - V - i)
    {
      const container = document.getElementById('neap-staff-bach');
      if (container) {
        container.innerHTML = '';
        const W = 640, H = 265;
        const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
        renderer.resize(W, H);
        const ctx = renderer.getContext();

        const t1 = new VF.Stave(30, 28, 585);
        t1.addClef('treble').addKeySignature('Gm').addTimeSignature('4/4').setEndBarType(VF.Barline.type.END).setContext(ctx).draw();
        const b1 = new VF.Stave(30, 124, 585);
        b1.addClef('bass').addKeySignature('Gm').addTimeSignature('4/4').setEndBarType(VF.Barline.type.END).setContext(ctx).draw();
        new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.BRACE).setContext(ctx).draw();
        new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(ctx).draw();
        new VF.StaveConnector(t1, b1).setType(VF.StaveConnector.type.BOLD_DOUBLE_RIGHT).setContext(ctx).draw();

        const tNeap = new VF.StaveNote({ clef: 'treble', keys: ['eb/4', 'ab/4'], duration: 'q' }).addModifier(new VF.Accidental('b'), 1);
        tNeap.setStyle({ fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        const bNeap = new VF.StaveNote({ clef: 'bass', keys: ['c/3', 'c/4'], duration: 'q' });
        bNeap.setStyle({ fillStyle: '#e11d48', strokeStyle: '#e11d48' });
        const tDom = new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'f#/4'], duration: 'q' }).addModifier(new VF.Accidental('#'), 1);

        const tNotes = [
          new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'bb/4'], duration: 'q' }),
          tNeap, tDom,
          new VF.StaveNote({ clef: 'treble', keys: ['d/4', 'g/4'], duration: 'q' })
        ];
        const bNotes = [
          new VF.StaveNote({ clef: 'bass', keys: ['g/2', 'g/3'], duration: 'q' }),
          bNeap,
          new VF.StaveNote({ clef: 'bass', keys: ['d/3', 'a/3'], duration: 'q' }),
          new VF.StaveNote({ clef: 'bass', keys: ['g/2', 'bb/3'], duration: 'q' })
        ];
        const vT = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(tNotes);
        const vB = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(bNotes);
        new VF.Formatter().joinVoices([vT]).joinVoices([vB]).format([vT, vB], 470);
        vT.draw(ctx, t1); vB.draw(ctx, b1);

        const lowY = this.getLowestY(bNotes, 226);
        const romanY = Math.ceil(lowY + 28);
        const svg = this.fitSvg(container, W, romanY + 18);
        if (svg) {
          this.addText(svg, 'A♭ (♭2)', tNeap.getAbsoluteX() + 8, 20, '#e11d48', 12);
          this.addText(svg, 'F♯ (Leading)', tDom.getAbsoluteX() + 8, 20, '#059669', 12);
          this.addText(svg, 'g: i', bNotes[0].getAbsoluteX() + 8, romanY, '#1e1b4b', 14.5, true);
          this.addText(svg, '♭IIb (N⁶)', bNeap.getAbsoluteX() + 8, romanY, '#e11d48', 14.5, true);
          this.addText(svg, 'V', bNotes[2].getAbsoluteX() + 8, romanY, '#1e1b4b', 14.5, true);
          this.addText(svg, 'i', bNotes[3].getAbsoluteX() + 8, romanY, '#1e1b4b', 14.5, true);
        }
      }
    }

    // 9) Neapolitan 6th before Cadential 6/4 (f#: VI - N6 - ic - V7 - i)
    {
      const container = document.getElementById('neap-staff-cad64');
      if (container) {
        container.innerHTML = '';
        const W = 450, H = 185;
        const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
        renderer.resize(W, H);
        const ctx = renderer.getContext();

        const stave = new VF.Stave(15, 24, 420);
        stave.addClef('treble').addKeySignature('F#m').setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

        const nN6 = new VF.StaveNote({ clef: 'treble', keys: ['b/3', 'd/4', 'g/4'], duration: 'q' }).addModifier(new VF.Accidental('n'), 2);
        nN6.setStyle({ fillStyle: '#4f46e5', strokeStyle: '#4f46e5' });
        const nV7 = new VF.StaveNote({ clef: 'treble', keys: ['c#/4', 'e#/4', 'b/4'], duration: 'q' }).addModifier(new VF.Accidental('#'), 1);
        const notes = [
          new VF.StaveNote({ clef: 'treble', keys: ['a/3', 'd/4', 'f#/4'], duration: 'q' }),
          nN6,
          new VF.StaveNote({ clef: 'treble', keys: ['c#/4', 'f#/4', 'a/4'], duration: 'q' }),
          nV7,
          new VF.StaveNote({ clef: 'treble', keys: ['a/3', 'c#/4', 'f#/4'], duration: 'q' })
        ];
        const voice = new VF.Voice({ num_beats: 5, beat_value: 4 }).addTickables(notes);
        new VF.Formatter().joinVoices([voice]).format([voice], 335);
        voice.draw(ctx, stave);

        const lowY = this.getLowestY(notes, 130);
        const romanY = Math.ceil(lowY + 26);
        const svg = this.fitSvg(container, W, romanY + 16);
        if (svg) {
          const labels = ['f♯: VI', 'N⁶', 'ic', 'V⁷', 'i'];
          notes.forEach((sn, idx) => this.addText(svg, labels[idx], sn.getAbsoluteX() + 8, romanY, idx === 1 ? '#4f46e5' : '#1e1b4b', 14, true));
        }
      }
    }

    // 10) Chopin Prelude Root Position bII (c: VI - bII - V13 - i)
    {
      const container = document.getElementById('neap-staff-chopin');
      if (container) {
        container.innerHTML = '';
        const W = 450, H = 185;
        const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
        renderer.resize(W, H);
        const ctx = renderer.getContext();

        const stave = new VF.Stave(15, 24, 420);
        stave.addClef('treble').addKeySignature('Cm').setEndBarType(VF.Barline.type.END).setContext(ctx).draw();

        const nB2 = new VF.StaveNote({ clef: 'treble', keys: ['db/4', 'f/4', 'ab/4'], duration: 'q' }).addModifier(new VF.Accidental('b'), 0);
        nB2.setStyle({ fillStyle: '#d97706', strokeStyle: '#d97706' });
        const nV13 = new VF.StaveNote({ clef: 'treble', keys: ['b/3', 'f/4', 'e/5'], duration: 'q' }).addModifier(new VF.Accidental('n'), 0).addModifier(new VF.Accidental('n'), 2);
        const notes = [
          new VF.StaveNote({ clef: 'treble', keys: ['c/4', 'eb/4', 'ab/4'], duration: 'q' }),
          nB2, nV13,
          new VF.StaveNote({ clef: 'treble', keys: ['c/4', 'eb/4', 'g/4'], duration: 'q' })
        ];
        const voice = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(notes);
        new VF.Formatter().joinVoices([voice]).format([voice], 335);
        voice.draw(ctx, stave);

        const lowY = this.getLowestY(notes, 130);
        const romanY = Math.ceil(lowY + 26);
        const svg = this.fitSvg(container, W, romanY + 16);
        if (svg) {
          const labels = ['c: VI', '♭II (Root)', 'V¹³', 'i'];
          notes.forEach((sn, idx) => this.addText(svg, labels[idx], sn.getAbsoluteX() + 8, romanY, idx === 1 ? '#d97706' : '#1e1b4b', 14, true));
        }
      }
    }
  }
};

if (typeof window !== 'undefined') {
  window.ChromPredomPage = ChromPredomPage;
}
