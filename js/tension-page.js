/**
 * Harmony Studio - Tension Chords Lesson Controller (Semester 2)
 * เรนเดอร์บรรทัด 5 เส้น VexFlow 4.2.2 สำหรับคอร์ด Major/Minor Tension (9, 11, 13),
 * การตัดโน้ต (Omissions / no) และระบบเสียง Rolled Arpeggio
 */

const TensionPage = {
  audioCtx: null,

  CHORD_MIDI_MAP: {
    maj7:         [60, 64, 67, 71],
    maj9:         [60, 64, 67, 71, 74],
    maj11:        [60, 64, 67, 71, 74, 77],
    maj13:        [60, 64, 67, 71, 74, 77, 81],
    add9:         [60, 64, 67, 74],
    maj9_no5:     [60, 64, 71, 74],
    maj11_no37:   [60, 67, 74, 77],
    maj13_no3711: [60, 67, 74, 81],
    min7:         [60, 63, 67, 70],
    min9:         [60, 63, 67, 70, 74],
    min11:        [60, 63, 67, 70, 74, 77],
    min13:        [60, 63, 67, 70, 74, 77, 81],
    min9_no3:     [60, 67, 70, 74],
    min11_no59:   [60, 63, 70, 77],
    min13_no57:   [60, 63, 74, 77, 81]
  },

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

  playChord(chordKey, baseDelay = 0) {
    const notes = this.CHORD_MIDI_MAP[chordKey];
    if (!notes) return;
    notes.forEach((midi, idx) => {
      this.playSingleTone(midi, baseDelay + idx * 0.065, 1.5);
    });
  },

  playMajorProgression() {
    this.playChord('maj7', 0.0);
    this.playChord('maj9', 1.15);
    this.playChord('maj11', 2.35);
    this.playChord('maj13', 3.65);
  },

  playMinorProgression() {
    this.playChord('min7', 0.0);
    this.playChord('min9', 1.15);
    this.playChord('min11', 2.35);
    this.playChord('min13', 3.65);
  },

  drawGalleryStaff(containerId, chordSpecs, accentColor) {
    const container = document.getElementById(containerId);
    if (!container || typeof Vex === 'undefined' || !Vex.Flow) return;

    container.innerHTML = '';
    const VF = Vex.Flow;
    const W = 640;
    const H = 215;

    const renderer = new VF.Renderer(container, VF.Renderer.Backends.SVG);
    renderer.resize(W, H);
    const ctx = renderer.getContext();

    const stave = new VF.Stave(15, 52, 610);
    stave.addClef('treble');
    stave.setEndBarType(VF.Barline.type.END);
    stave.setContext(ctx).draw();

    const staveNotes = chordSpecs.map(spec => {
      const sn = new VF.StaveNote({
        clef: 'treble',
        keys: spec.keys,
        duration: 'w'
      });
      if (spec.accidentals) {
        spec.accidentals.forEach(acc => {
          sn.addModifier(new VF.Accidental(acc.type), acc.index);
        });
      }
      return sn;
    });

    const voice = new VF.Voice({ num_beats: chordSpecs.length * 4, beat_value: 4 }).setStrict(false).addTickables(staveNotes);
    new VF.Formatter().joinVoices([voice]).format([voice], 530);
    voice.draw(ctx, stave);

    const svg = container.querySelector('svg');
    if (svg) {
      let lowestY = 152;
      staveNotes.forEach(sn => {
        try {
          const bb = sn.getBoundingBox();
          if (bb) lowestY = Math.max(lowestY, bb.getY() + bb.getH());
        } catch (e) {}
      });
      const subY = Math.ceil(lowestY + 22);
      const finalH = subY + 14;

      staveNotes.forEach((sn, idx) => {
        const x = sn.getAbsoluteX() + 10;
        const spec = chordSpecs[idx];
        const g = StaffRenderer.createSvgEl('g', { style: 'cursor:pointer;' });
        g.addEventListener('click', () => this.playChord(spec.audioKey));
        g.appendChild(StaffRenderer.createSvgEl('rect', {
          x: x - 55, y: 4, width: 110, height: finalH - 8, rx: 8, fill: 'transparent'
        }));
        g.appendChild(StaffRenderer.createSvgEl('text', {
          x, y: 24,
          'text-anchor': 'middle',
          'font-family': "'Plus Jakarta Sans', 'Inter', sans-serif",
          'font-size': '13',
          'font-weight': '700',
          fill: accentColor
        }, spec.label));
        g.appendChild(StaffRenderer.createSvgEl('text', {
          x, y: subY,
          'text-anchor': 'middle',
          'font-family': "'Prompt', 'Inter', sans-serif",
          'font-size': '11',
          'font-weight': '600',
          fill: '#475569'
        }, spec.subLabel));
        svg.appendChild(g);
      });

      svg.setAttribute('height', String(finalH));
      svg.setAttribute('viewBox', `0 0 ${W} ${finalH}`);
      svg.style.width = '100%';
      svg.style.maxWidth = `${W}px`;
      svg.style.height = 'auto';
      svg.style.display = 'block';
      svg.style.margin = '0 auto';
    }
  },

  renderAllStaves() {
    this.drawGalleryStaff('ten-staff-major-full', [
      { label: 'Major7',  subLabel: '1 - 3 - 5 - 7',          audioKey: 'maj7',  keys: ['c/4', 'e/4', 'g/4', 'b/4'] },
      { label: 'Major9',  subLabel: '1 - 3 - 5 - 7 - 9',      audioKey: 'maj9',  keys: ['c/4', 'e/4', 'g/4', 'b/4', 'd/5'] },
      { label: 'Major11', subLabel: '1 - 3 - 5 - 7 - 9 - 11', audioKey: 'maj11', keys: ['c/4', 'e/4', 'g/4', 'b/4', 'd/5', 'f/5'] },
      { label: 'Major13', subLabel: '1-3-5-7-9-11-13',        audioKey: 'maj13', keys: ['c/4', 'e/4', 'g/4', 'b/4', 'd/5', 'f/5', 'a/5'] }
    ], '#3730a3');

    this.drawGalleryStaff('ten-staff-minor-full', [
      { label: 'Minor7',  subLabel: '1 - ♭3 - 5 - ♭7',          audioKey: 'min7',  keys: ['c/4', 'eb/4', 'g/4', 'bb/4'], accidentals: [{ index: 1, type: 'b' }, { index: 3, type: 'b' }] },
      { label: 'Minor9',  subLabel: '1 - ♭3 - 5 - ♭7 - 9',      audioKey: 'min9',  keys: ['c/4', 'eb/4', 'g/4', 'bb/4', 'd/5'], accidentals: [{ index: 1, type: 'b' }, { index: 3, type: 'b' }] },
      { label: 'Minor11', subLabel: '1 - ♭3 - 5 - ♭7 - 9 - 11', audioKey: 'min11', keys: ['c/4', 'eb/4', 'g/4', 'bb/4', 'd/5', 'f/5'], accidentals: [{ index: 1, type: 'b' }, { index: 3, type: 'b' }] },
      { label: 'Minor13', subLabel: '1-♭3-5-♭7-9-11-13',        audioKey: 'min13', keys: ['c/4', 'eb/4', 'g/4', 'bb/4', 'd/5', 'f/5', 'a/5'], accidentals: [{ index: 1, type: 'b' }, { index: 3, type: 'b' }] }
    ], '#6b21a8');

    this.drawGalleryStaff('ten-staff-major-omit', [
      { label: 'Major9 (no5)',         subLabel: 'C - E - B - D', audioKey: 'maj9_no5',     keys: ['c/4', 'e/4', 'b/4', 'd/5'] },
      { label: 'Major11 (no3, 7)',     subLabel: 'C - G - D - F', audioKey: 'maj11_no37',   keys: ['c/4', 'g/4', 'd/5', 'f/5'] },
      { label: 'Major13 (no3, 7, 11)', subLabel: 'C - G - D - A', audioKey: 'maj13_no3711', keys: ['c/4', 'g/4', 'd/5', 'a/5'] }
    ], '#047857');

    this.drawGalleryStaff('ten-staff-minor-omit', [
      { label: 'Minor9 (no3)',      subLabel: 'C - G - B♭ - D',     audioKey: 'min9_no3',   keys: ['c/4', 'g/4', 'bb/4', 'd/5'], accidentals: [{ index: 2, type: 'b' }] },
      { label: 'Minor11 (no5, 9)',  subLabel: 'C - E♭ - B♭ - F',    audioKey: 'min11_no59', keys: ['c/4', 'eb/4', 'bb/4', 'f/5'], accidentals: [{ index: 1, type: 'b' }, { index: 2, type: 'b' }] },
      { label: 'Minor13 (no5, 7)',  subLabel: 'C - E♭ - D - F - A', audioKey: 'min13_no57', keys: ['c/4', 'eb/4', 'd/5', 'f/5', 'a/5'], accidentals: [{ index: 1, type: 'b' }] }
    ], '#7e22ce');
  }
};

if (typeof window !== 'undefined') {
  window.TensionPage = TensionPage;
}
