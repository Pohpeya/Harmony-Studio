/**
 * Four-Part Harmony Grader - Main Application Controller
 * เชื่อมโยงส่วนติดต่อผู้ใช้, เครื่องมือเขียนโน้ต, การตรวจข้อผิดพลาด และการสังเคราะห์เสียง
 */

class HarmonyApp {
  constructor() {
    this.currentKey = 'C_maj';
    this.chords = [];
    this.selectedChordIndex = 0;
    this.selectedVoice = 'soprano'; // 'soprano' | 'alto' | 'tenor' | 'bass'
    this.autoCheck = true;
    this.analysisResult = null;

    // ระบบเสียงและระบบวาดโน้ต
    this.audio = new HarmonyAudio();
    this.renderer = new StaffRenderer('staff-container', {
      colorCoded: true,
      showErrors: true,
      showSpacingBadges: true,
      showParallelLines: true,
      showCommonToneTies: true
    });

    this.init();
  }

  init() {
    // 1. โหลด Preset แรกเป็นค่าเริ่มต้น
    if (window.HarmonyPresets && window.HarmonyPresets.length > 0) {
      this.loadPreset(window.HarmonyPresets[0].id);
    }

    // 2. ผูก Event Listeners กับปุ่มต่างๆ
    this.bindEvents();

    // 3. วาดเปียโนคีย์บอร์ด (Interactive Piano Widget)
    this.renderPianoKeyboard();

    // 4. สั่งตรวจและเรนเดอร์ครั้งแรก
    this.checkHarmony();
  }

  /**
   * โหลดแบบฝึกหัด Preset
   */
  loadPreset(presetId) {
    const preset = window.HarmonyPresets.find(p => p.id === presetId);
    if (!preset) return;

    this.currentKey = preset.key;
    // Deep clone คอร์ด
    this.chords = JSON.parse(JSON.stringify(preset.chords));
    this.selectedChordIndex = 0;
    this.selectedVoice = 'soprano';

    // อัปเดต Dropdown คีย์เพลง
    const keySelect = document.getElementById('key-select');
    if (keySelect) keySelect.value = this.currentKey;

    // อัปเดตคำอธิบายแบบฝึกหัด
    const descText = document.getElementById('preset-desc-text');
    if (descText) {
      descText.innerHTML = `<strong>${preset.title}:</strong> ${preset.description || ''}`;
    }

    this.updateRomanNumeralDropdown();
    this.updateEditorUI();
    this.checkHarmony();
  }

  /**
   * ผูก Event Listeners
   */
  bindEvents() {
    // Key selector
    const keySelect = document.getElementById('key-select');
    if (keySelect) {
      keySelect.addEventListener('change', (e) => {
        this.currentKey = e.target.value;
        this.updateRomanNumeralDropdown();
        this.checkHarmony();
      });
    }

    // Preset selector
    const presetSelect = document.getElementById('preset-select');
    if (presetSelect) {
      presetSelect.addEventListener('change', (e) => {
        this.loadPreset(e.target.value);
      });
    }

    // Chord Roman Numeral selector
    const chordSelect = document.getElementById('chord-numeral-select');
    if (chordSelect) {
      chordSelect.addEventListener('change', (e) => {
        if (this.chords[this.selectedChordIndex]) {
          this.chords[this.selectedChordIndex].romanNumeral = e.target.value;
          this.checkHarmony();
        }
      });
    }

    // Voice tabs
    document.querySelectorAll('.voice-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const voice = e.currentTarget.dataset.voice;
        this.selectVoice(voice);
      });
    });

    // Pitch Step Buttons (C, D, E, F, G, A, B)
    document.querySelectorAll('.pitch-step-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const step = e.currentTarget.dataset.step;
        this.setNoteStep(step);
      });
    });

    // Octave Buttons (2, 3, 4, 5)
    document.querySelectorAll('.octave-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const oct = parseInt(e.currentTarget.dataset.octave, 10);
        this.setNoteOctave(oct);
      });
    });

    // Accidental Buttons (b, nat, #)
    document.querySelectorAll('.accidental-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const alter = parseInt(e.currentTarget.dataset.alter, 10);
        this.setNoteAlter(alter);
      });
    });

    // Transpose Buttons
    document.getElementById('btn-transpose-up')?.addEventListener('click', () => this.transposeSelectedNote(1));
    document.getElementById('btn-transpose-down')?.addEventListener('click', () => this.transposeSelectedNote(-1));

    // Chord Management Buttons
    document.getElementById('btn-add-chord')?.addEventListener('click', () => this.addChord());
    document.getElementById('btn-delete-chord')?.addEventListener('click', () => this.deleteChord());
    document.getElementById('btn-duplicate-chord')?.addEventListener('click', () => this.duplicateChord());

    // Playback Buttons & Instrument Selector
    document.getElementById('sound-preset-select')?.addEventListener('change', (e) => {
      this.audio.setInstrument(e.target.value);
      this.playCurrentChord();
    });
    document.getElementById('btn-play-all')?.addEventListener('click', () => this.playAll());
    document.getElementById('btn-play-chord')?.addEventListener('click', () => this.playCurrentChord());
    document.getElementById('btn-stop-audio')?.addEventListener('click', () => this.stopAudio());

    // Check button
    document.getElementById('btn-check-harmony')?.addEventListener('click', () => this.checkHarmony(true));

    // Display toggles
    document.getElementById('toggle-color-coded')?.addEventListener('change', (e) => {
      this.renderer.options.colorCoded = e.target.checked;
      this.renderer.render(this.chords, this.currentKey, this.analysisResult);
    });

    document.getElementById('toggle-parallel-lines')?.addEventListener('change', (e) => {
      this.renderer.options.showParallelLines = e.target.checked;
      this.renderer.render(this.chords, this.currentKey, this.analysisResult);
    });

    document.getElementById('toggle-spacing-badges')?.addEventListener('change', (e) => {
      this.renderer.options.showSpacingBadges = e.target.checked;
      this.renderer.render(this.chords, this.currentKey, this.analysisResult);
    });

    document.getElementById('toggle-common-ties')?.addEventListener('change', (e) => {
      this.renderer.options.showCommonToneTies = e.target.checked;
      this.renderer.render(this.chords, this.currentKey, this.analysisResult);
    });

    // Toggle Piano Keyboard Visibility
    document.getElementById('btn-toggle-piano')?.addEventListener('click', () => {
      const pianoWrap = document.getElementById('piano-wrapper');
      if (pianoWrap) {
        const isHidden = window.getComputedStyle(pianoWrap).display === 'none';
        pianoWrap.style.display = isHidden ? 'block' : 'none';
        document.getElementById('btn-toggle-piano')?.classList.toggle('active', isHidden);
      }
    });

    // Print Button
    document.getElementById('btn-print-report')?.addEventListener('click', () => window.print());
  }

  /**
   * อัปเดตตัวเลือก Roman Numerals ตามคีย์ปัจจุบัน
   */
  updateRomanNumeralDropdown() {
    const chordSelect = document.getElementById('chord-numeral-select');
    if (!chordSelect) return;

    const numerals = Theory.getAvailableNumerals(this.currentKey);
    chordSelect.innerHTML = numerals.map(num => {
      const def = Theory.getChordDefinition(this.currentKey, num);
      const label = def ? def.label : num;
      return `<option value="${num}">${label}</option>`;
    }).join('');

    const currentChord = this.chords[this.selectedChordIndex];
    if (currentChord && currentChord.romanNumeral) {
      chordSelect.value = currentChord.romanNumeral;
    }
  }

  /**
   * เลือกคอร์ด
   */
  selectChord(idx) {
    if (idx >= 0 && idx < this.chords.length) {
      this.selectedChordIndex = idx;
      this.updateEditorUI();
      this.renderer.setSelected(this.selectedChordIndex, this.selectedVoice);
      this.playCurrentChord();
    }
  }

  /**
   * เลือกแนวเสียง (S, A, T, B)
   */
  selectVoice(voice) {
    this.selectedVoice = voice;
    this.updateEditorUI();
    this.renderer.setSelected(this.selectedChordIndex, this.selectedVoice);
    
    // เล่นเสียงโน้ตของแนวที่เลือกทันที
    const currentNote = this.getCurrentNote();
    if (currentNote) {
      this.audio.playNote(currentNote);
    }
  }

  /**
   * เลือกโน้ตจากบนบรรทัด 5 เส้นโดยตรง
   */
  selectNote(chordIdx, voice) {
    this.selectedChordIndex = chordIdx;
    this.selectedVoice = voice;
    this.updateEditorUI();
    this.renderer.setSelected(this.selectedChordIndex, this.selectedVoice);

    const currentNote = this.getCurrentNote();
    if (currentNote) {
      this.audio.playNote(currentNote);
    }
  }

  /**
   * ดึง Note Object ปัจจุบัน
   */
  getCurrentNote() {
    const chord = this.chords[this.selectedChordIndex];
    if (!chord) return null;
    return chord[this.selectedVoice];
  }

  /**
   * ตั้งค่า Step (C, D, E, ...)
   */
  setNoteStep(step) {
    const chord = this.chords[this.selectedChordIndex];
    if (!chord) return;
    if (!chord[this.selectedVoice]) {
      chord[this.selectedVoice] = { step: 'C', alter: 0, octave: 4 };
    }
    chord[this.selectedVoice].step = step;
    this.onNoteModified();
  }

  /**
   * ตั้งค่า Octave (2, 3, 4, 5)
   */
  setNoteOctave(octave) {
    const chord = this.chords[this.selectedChordIndex];
    if (!chord || !chord[this.selectedVoice]) return;
    chord[this.selectedVoice].octave = octave;
    this.onNoteModified();
  }

  /**
   * ตั้งค่า Accidental (-1: flat, 0: natural, 1: sharp)
   */
  setNoteAlter(alter) {
    const chord = this.chords[this.selectedChordIndex];
    if (!chord || !chord[this.selectedVoice]) return;
    chord[this.selectedVoice].alter = alter;
    this.onNoteModified();
  }

  /**
   * เลื่อนระดับเสียงขึ้น-ลงทีละ semitone
   */
  transposeSelectedNote(semitones) {
    const note = this.getCurrentNote();
    if (!note) return;

    let midi = Theory.noteToMidi(note) + semitones;
    // แปลงกลับเป็น Note representation
    const stepNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const oct = Math.floor(midi / 12) - 1;
    const pitchClass = (midi % 12 + 12) % 12;

    const baseSteps = { 0: 'C', 1: 'C', 2: 'D', 3: 'D', 4: 'E', 5: 'F', 6: 'F', 7: 'G', 8: 'G', 9: 'A', 10: 'A', 11: 'B' };
    const alters =    { 0: 0,   1: 1,   2: 0,   3: 1,   4: 0,   5: 0,   6: 1,   7: 0,   8: 1,   9: 0,  10: 1,   11: 0 };

    note.step = baseSteps[pitchClass];
    note.alter = alters[pitchClass];
    note.octave = oct;

    this.onNoteModified();
  }

  /**
   * ตั้งค่าโน้ตโดยตรงจาก MIDI Number (เช่นคลิกที่คีย์เปียโน)
   */
  setNoteFromMidi(midi) {
    const note = this.getCurrentNote();
    if (!note) return;

    const oct = Math.floor(midi / 12) - 1;
    const pitchClass = (midi % 12 + 12) % 12;

    const baseSteps = { 0: 'C', 1: 'C', 2: 'D', 3: 'D', 4: 'E', 5: 'F', 6: 'F', 7: 'G', 8: 'G', 9: 'A', 10: 'A', 11: 'B' };
    const alters =    { 0: 0,   1: 1,   2: 0,   3: 1,   4: 0,   5: 0,   6: 1,   7: 0,   8: 1,   9: 0,  10: 1,   11: 0 };

    note.step = baseSteps[pitchClass];
    note.alter = alters[pitchClass];
    note.octave = oct;

    this.onNoteModified();
  }

  /**
   * เมื่อโน้ตถูกแก้ไข
   */
  onNoteModified() {
    this.updateEditorUI();
    const currentNote = this.getCurrentNote();
    if (currentNote) {
      this.audio.playNote(currentNote, 0.4);
    }
    if (this.autoCheck) {
      this.checkHarmony();
    } else {
      this.renderer.render(this.chords, this.currentKey, this.analysisResult);
    }
  }

  /**
   * อัปเดต UI ของแถบควบคุมการแก้ไขโน้ต (Active states)
   */
  updateEditorUI() {
    const currentChord = this.chords[this.selectedChordIndex];
    if (!currentChord) return;

    // อัปเดต Voice Tabs
    document.querySelectorAll('.voice-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.voice === this.selectedVoice);
    });

    // อัปเดต Badge แนวเสียง
    const badge = document.getElementById('active-voice-label');
    if (badge) {
      const labels = HarmonyRules.VOICE_LABELS_TH;
      badge.textContent = `กำลังแก้ไข: ${labels[this.selectedVoice]} (คอร์ดที่ ${this.selectedChordIndex + 1})`;
      badge.style.backgroundColor = this.renderer.VOICE_COLORS[this.selectedVoice];
    }

    // อัปเดต Dropdown คอร์ด
    const chordSelect = document.getElementById('chord-numeral-select');
    if (chordSelect && currentChord.romanNumeral) {
      chordSelect.value = currentChord.romanNumeral;
    }

    // อัปเดตสถานะปุ่มโน้ต (Step, Octave, Alter)
    const note = currentChord[this.selectedVoice];
    if (note) {
      // Step buttons
      document.querySelectorAll('.pitch-step-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.step === note.step);
      });
      // Octave buttons
      document.querySelectorAll('.octave-btn').forEach(b => {
        b.classList.toggle('active', parseInt(b.dataset.octave, 10) === note.octave);
      });
      // Accidental buttons
      document.querySelectorAll('.accidental-btn').forEach(b => {
        b.classList.toggle('active', parseInt(b.dataset.alter, 10) === (note.alter || 0));
      });

      // ไฮไลต์บนเปียโน
      const currentMidi = Theory.noteToMidi(note);
      document.querySelectorAll('.piano-key').forEach(k => {
        const kMidi = parseInt(k.dataset.midi, 10);
        k.classList.toggle('active-pitch', kMidi === currentMidi);
      });
    }
  }

  /**
   * วาด Interactive Piano Keyboard Widget
   */
  renderPianoKeyboard() {
    const wrap = document.getElementById('piano-container');
    if (!wrap) return;

    // ช่วงคีย์ C2 (MIDI 36) ถึง G5 (MIDI 79)
    const startMidi = 36;
    const endMidi = 79;
    const whiteKeys = [0, 2, 4, 5, 7, 9, 11]; // C, D, E, F, G, A, B

    let html = `<div class="piano-keyboard">`;
    let whiteIndex = 0;

    for (let midi = startMidi; midi <= endMidi; midi++) {
      const pc = midi % 12;
      const isWhite = whiteKeys.includes(pc);
      const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
      const oct = Math.floor(midi / 12) - 1;
      const label = `${noteNames[pc]}${oct}`;

      if (isWhite) {
        html += `<div class="piano-key white-key" data-midi="${midi}" title="${label}" style="flex-shrink: 0;" onclick="window.harmonyApp.setNoteFromMidi(${midi})">${pc === 0 ? label : ''}</div>`;
        whiteIndex++;
      } else {
        // Black key คำนวณ offset จาก white key ก่อนหน้า (ความกว้างคีย์ขาว = 25px, คีย์ดำ = 16px)
        const leftOffset = (whiteIndex * 25) - 8;
        html += `<div class="piano-key black-key" data-midi="${midi}" title="${label}" style="left: ${leftOffset}px;" onclick="window.harmonyApp.setNoteFromMidi(${midi})"></div>`;
      }
    }

    html += `</div>`;
    wrap.innerHTML = html;
  }

  /**
   * เพิ่มคอร์ดใหม่
   */
  addChord() {
    if (this.chords.length >= 8) {
      alert('จำนวนคอร์ดสูงสุดคือ 8 คอร์ดสำหรับการฝึกฝนในหน้านี้');
      return;
    }
    // คัดลอกคอร์ดสุดท้าย หรือสร้างคอร์ด Tonic
    const lastChord = this.chords[this.chords.length - 1];
    const newChord = lastChord 
      ? JSON.parse(JSON.stringify(lastChord))
      : {
          romanNumeral: 'I',
          soprano: { step: 'C', alter: 0, octave: 5 },
          alto: { step: 'E', alter: 0, octave: 4 },
          tenor: { step: 'G', alter: 0, octave: 3 },
          bass: { step: 'C', alter: 0, octave: 3 }
        };
    this.chords.push(newChord);
    this.selectedChordIndex = this.chords.length - 1;
    this.updateEditorUI();
    this.checkHarmony();
  }

  /**
   * ลบคอร์ดปัจจุบัน
   */
  deleteChord() {
    if (this.chords.length <= 2) {
      alert('บทเพลงต้องมีอย่างน้อย 2 คอร์ดเพื่อตรวจการเคลื่อนที่ของเสียงประสาน');
      return;
    }
    this.chords.splice(this.selectedChordIndex, 1);
    if (this.selectedChordIndex >= this.chords.length) {
      this.selectedChordIndex = this.chords.length - 1;
    }
    this.updateEditorUI();
    this.checkHarmony();
  }

  /**
   * ทำซ้ำคอร์ดปัจจุบัน (Duplicate)
   */
  duplicateChord() {
    if (this.chords.length >= 8) return;
    const cur = this.chords[this.selectedChordIndex];
    if (!cur) return;
    const clone = JSON.parse(JSON.stringify(cur));
    this.chords.splice(this.selectedChordIndex + 1, 0, clone);
    this.selectedChordIndex++;
    this.updateEditorUI();
    this.checkHarmony();
  }

  /**
   * ตรวจสอบความถูกต้องตามกฎ Four-Part Harmony และแสดงผล
   */
  checkHarmony(showPopup = false) {
    this.analysisResult = HarmonyRules.checkProgression(this.chords, this.currentKey);
    this.renderer.render(this.chords, this.currentKey, this.analysisResult);
    this.renderReport(this.analysisResult);

    if (showPopup && this.analysisResult) {
      const isMobile = window.innerWidth <= 768;
      if (isMobile || this.analysisResult.allIssues.length > 0) {
        this.showAssessmentPopup();
      }
    }
  }

  /**
   * แสดง Pop-up ผลการประเมินแบบละเอียด (ใช้บนมือถือ หรือเมื่อกดตรวจแล้วพบข้อผิดพลาด)
   */
  showAssessmentPopup() {
    if (!this.analysisResult || typeof window.showErrorPopup !== 'function') return;
    const result = this.analysisResult;
    const isPass = result.isValid && result.allIssues.length === 0;
    const score = result.totalScore;
    let grade = 'A';
    if (score < 60) grade = 'F';
    else if (score < 70) grade = 'D';
    else if (score < 80) grade = 'C';
    else if (score < 90) grade = 'B';

    if (isPass) {
      window.showErrorPopup({
        isPass: true,
        title: `ผ่านเกณฑ์! คะแนน ${score}/100 (เกรด ${grade})`,
        subtitle: 'Root Position Part Writing • ถูกต้องตามหลักประสานเสียงครบถ้วน',
        reasons: [
          `<strong>สรุปผล:</strong> ${result.summary}`,
          'ไม่มีคู่ขนาน 5/8, ระยะห่างแนวเสียง (Spacing) ถูกต้อง, ไม่มี Voice Crossing และคลี่คลายคอร์ดเรียบร้อย'
        ],
        tip: 'สามารถกดปุ่ม <strong>▶ เล่นทั้งหมด</strong> เพื่อฟังเสียงประสาน 4 แนว หรือลองเลือกข้อถัดไปเพื่อฝึกต่อได้เลยครับ'
      });
      return;
    }

    const reasons = result.allIssues.map(issue => {
      const badge = issue.severity === 'error' ? '❌ Error' : '⚠️ Warning';
      return `<strong>[${badge}] ${issue.title}</strong><br>${issue.detail}<br><span style="color:#1d4ed8;">💡 วิธีแก้: ${issue.advice}</span>`;
    });

    window.showErrorPopup({
      isPass: false,
      title: `ผลการประเมิน: ${score}/100 (เกรด ${grade}) • พบ ${result.errors.length} จุดผิด`,
      subtitle: `Root Position Part Writing (ข้อพึงระวัง ${result.warnings.length} จุด)`,
      reasons,
      tip: '<strong>วิธีแก้ไข:</strong> แตะที่ตัวโน้ตบนบรรทัด 5 เส้น แล้วปรับระดับเสียงตามคำแนะนำด้านบน จากนั้นกดตรวจอีกครั้งครับ'
    });
  }

  /**
   * เรนเดอร์แดชบอร์ดสรุปผลการตรวจและรายการข้อผิดพลาด
   */
  renderReport(result) {
    const bannerContainer = document.getElementById('score-banner-container');
    const issuesContainer = document.getElementById('issues-list-container');
    const summaryBadge = document.getElementById('summary-badge');

    if (!bannerContainer || !issuesContainer) return;

    const isPass = result.isValid;
    const score = result.totalScore;

    // 1. Score Banner
    let grade = 'A';
    if (score < 60) grade = 'F';
    else if (score < 70) grade = 'D';
    else if (score < 80) grade = 'C';
    else if (score < 90) grade = 'B';

    bannerContainer.innerHTML = `
      <div class="score-banner ${isPass ? 'pass' : 'fail'}">
        <div class="score-circle ${isPass ? 'pass' : 'fail'}">
          <span>${score}</span>
          <span style="font-size: 0.65rem; font-weight: normal; margin-top: -4px;">เกรด ${grade}</span>
        </div>
        <div class="score-text">
          <h3 style="color: ${isPass ? '#059669' : '#dc2626'};">${isPass ? 'ผ่านเกณฑ์ (Passed)' : 'พบจุดที่ต้องแก้ไข (Needs Revision)'}</h3>
          <p>${result.summary}</p>
          <div style="font-size: 0.8rem; margin-top: 4px; color: #475569;">
            ❌ ข้อผิดพลาด: <strong>${result.errors.length}</strong> จุด &nbsp;|&nbsp; 
            ⚠️ ข้อพึงระวัง: <strong>${result.warnings.length}</strong> จุด
          </div>
        </div>
      </div>
    `;

    if (summaryBadge) {
      summaryBadge.textContent = isPass ? '✅ ถูกต้อง' : `❌ ผิด ${result.errors.length} จุด`;
      summaryBadge.style.backgroundColor = isPass ? '#10b981' : '#ef4444';
      summaryBadge.style.color = '#ffffff';
    }

    const mobileAssessBtn = document.getElementById('btn-mobile-assessment');
    if (mobileAssessBtn) {
      mobileAssessBtn.innerHTML = isPass
        ? `📊 ผลการประเมิน (${score}/100 ✅)`
        : `📊 ผลการประเมิน (${score}/100 • ผิด ${result.errors.length})`;
      mobileAssessBtn.style.borderColor = isPass ? '#10b981' : '#ef4444';
      mobileAssessBtn.style.color = isPass ? '#047857' : '#b91c1c';
      mobileAssessBtn.style.backgroundColor = isPass ? '#ecfdf5' : '#fef2f2';
    }

    // 2. รายการข้อผิดพลาดและคำแนะนำ (Issues List)
    if (result.allIssues.length === 0) {
      issuesContainer.innerHTML = `
        <div style="text-align: center; padding: 24px 12px; color: #059669;">
          <div style="font-size: 2.2rem; margin-bottom: 6px;">🎉</div>
          <strong>ยอดเยี่ยมมาก! ไม่มีข้อผิดพลาดใดๆ</strong>
          <p style="font-size: 0.84rem; color: #64748b; margin-top: 4px;">การเชื่อมโยงแนวเสียง (Voice Leading), ระยะห่าง (Spacing) และตัวโน้ตในคอร์ดถูกต้องตามหลักทฤษฎีครบถ้วน</p>
        </div>
      `;
      return;
    }

    let issuesHtml = '';
    result.allIssues.forEach((issue, idx) => {
      const isErr = issue.severity === 'error';
      const targetChord = issue.chordIndex !== undefined ? issue.chordIndex : issue.chordIndex1;

      issuesHtml += `
        <div class="issue-card ${issue.severity}" onclick="window.harmonyApp.selectChord(${targetChord})">
          <div class="issue-title ${issue.severity}">
            <span>${issue.title}</span>
            <span style="font-size: 0.72rem; padding: 2px 6px; border-radius: 4px; background: ${isErr ? '#fee2e2' : '#fef3c7'}; color: ${isErr ? '#b91c1c' : '#b45309'};">
              ${isErr ? 'Error' : 'Warning'}
            </span>
          </div>
          <div class="issue-detail">${issue.detail}</div>
          <div class="issue-advice">💡 <strong>คำแนะนำ:</strong> ${issue.advice}</div>
        </div>
      `;
    });

    issuesContainer.innerHTML = issuesHtml;
  }

  /**
   * เล่นเสียงคอร์ดปัจจุบัน
   */
  playCurrentChord() {
    const cur = this.chords[this.selectedChordIndex];
    if (cur) {
      this.audio.playChord(cur, 1.2);
    }
  }

  /**
   * เล่นเพลงทั้งหมดทีละคอร์ด
   */
  playAll() {
    const btnPlay = document.getElementById('btn-play-all');
    if (btnPlay) {
      btnPlay.innerHTML = '🔊 กำลังเล่น...';
      btnPlay.disabled = true;
    }

    this.audio.playProgression(this.chords, 54, (currentIdx) => {
      this.selectedChordIndex = currentIdx;
      this.renderer.setSelected(currentIdx, this.selectedVoice);
      this.updateEditorUI();
    }, () => {
      if (btnPlay) {
        btnPlay.innerHTML = '▶ เล่นทั้งหมด (Play All)';
        btnPlay.disabled = false;
      }
    });
  }

  /**
   * หยุดเสียง
   */
  stopAudio() {
    this.audio.stop();
    const btnPlay = document.getElementById('btn-play-all');
    if (btnPlay) {
      btnPlay.innerHTML = '▶ เล่นทั้งหมด (Play All)';
      btnPlay.disabled = false;
    }
  }
}

// ระบบสลับหน้า (Multi-View Router: home | chords | inversions | modes | figuredbass | diatonicsub | cadence | partwriting)
window.TOPIC_PAGES = [
  // Semester 1
  { id: 'modes', label: '🎭 Major mode' },
  { id: 'chords', label: '🎹 Chordtone โน้ตในคอร์ด' },
  { id: 'inversions', label: '🔄 inversion การพลิกกลับของคอร์ด' },
  { id: 'diatonicsub', label: '🔁 Diatonic substitution' },
  { id: 'figuredbass', label: '🔢 Figured bass' },
  { id: 'cadence', label: '🎯 Cadence' },
  { id: 'dom7', label: '👑 Dominant 7th (V⁷ & vii°)' },
  { id: 'basic4part', label: '📝 Basic four part writing' },
  { id: 'partwriting', label: '🎼 Rootposition Part Writing' },
  // Semester 2
  { id: 'minorscale', label: '🌙 Minor Scale and Chord' },
  { id: 'melodicmodes', label: '🎼 Mode in Melodic minor' },
  { id: 'secdom', label: '⚡ Secondary Dominant' },
  { id: 'modulation', label: '🔀 Modulation' },
  { id: 'tension', label: '✨ Tension Chords' },
  { id: 'scalemove', label: '📈 Scale Movement & Chords' },
  { id: 'nct', label: '🎵 Non-Chord Tones (N.C.T.)' },
  { id: 'predom', label: '🌉 Pre-dominant' },
  { id: 'aug6', label: '💎 Augmented 6th Chords' },
  { id: 'neap', label: '🎭 Neapolitan 6th (N⁶)' }
];

window.activeHomeSemester = 'all';

window.filterHomeCurriculum = function(sem) {
  if (typeof sem === 'string') {
    window.activeHomeSemester = sem;
    document.querySelectorAll('.home-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sem === sem);
    });
  }
  const query = (document.getElementById('home-search-input')?.value || '').trim().toLowerCase();
  document.querySelectorAll('#view-home .semester-section').forEach(sec => {
    const secSem = sec.getAttribute('data-semester');
    const semMatch = window.activeHomeSemester === 'all' || window.activeHomeSemester === secSem;
    let visibleCards = 0;
    sec.querySelectorAll('.menu-card').forEach(card => {
      const text = (card.textContent || '').toLowerCase();
      const show = semMatch && (!query || text.includes(query));
      card.style.display = show ? '' : 'none';
      if (show) visibleCards++;
    });
    sec.style.display = visibleCards > 0 ? '' : 'none';
  });
};

window.renderTopicBottomNav = function(viewName) {
  const nav = document.getElementById('topic-bottom-nav');
  if (!nav) return;
  if (viewName === 'home') {
    nav.innerHTML = '';
    return;
  }

  const topics = window.TOPIC_PAGES;
  const idx = topics.findIndex(t => t.id === viewName);
  const prevTopic = idx > 0 ? topics[idx - 1] : null;
  const nextTopic = (idx >= 0 && idx < topics.length - 1) ? topics[idx + 1] : null;

  const prevBtn = prevTopic
    ? `<button type="button" class="btn btn-outline tbn-prev" onclick="window.switchAppView('${prevTopic.id}')">← ${prevTopic.label}</button>`
    : `<span></span>`;
  const nextBtn = nextTopic
    ? `<button type="button" class="btn btn-outline tbn-next" onclick="window.switchAppView('${nextTopic.id}')">${nextTopic.label} →</button>`
    : `<span></span>`;
  const homeBtn = `<button type="button" class="btn btn-primary tbn-home" onclick="window.switchAppView('home')">🏠 กลับหน้าแรก</button>`;

  const pillsHtml = topics.map(t => `
    <button type="button" class="tbn-pill ${t.id === viewName ? 'active' : ''}" onclick="window.switchAppView('${t.id}')">${t.label}</button>
  `).join('');

  nav.innerHTML = `
    <div class="topic-bottom-card">
      <div class="topic-bottom-actions">
        ${prevBtn}
        ${homeBtn}
        ${nextBtn}
      </div>
      <div class="topic-bottom-pills">
        <span class="topic-bottom-label">เลือกบทเรียนอื่น:</span>
        ${pillsHtml}
      </div>
    </div>
  `;
};

window.LESSON_HERO_META = {
  modes:        { eyebrow: 'Semester 1 · Lesson 01', title: 'Major Mode', sub: 'โหมดทั้ง 7 ในบันไดเสียง Major (Ionian – Locrian) พร้อมโครงสร้างขั้นคู่และเสียงตัวอย่าง' },
  chords:       { eyebrow: 'Semester 1 · Lesson 02', title: 'Chordtone โน้ตในคอร์ด', sub: 'การสะกดคอร์ด Triad และ 7th Chord ทั้ง 12 คีย์ พร้อมฝึกเขียนโน้ตบนบรรทัด 5 เส้น' },
  inversions:   { eyebrow: 'Semester 1 · Lesson 03', title: 'Inversion การพลิกกลับของคอร์ด', sub: 'การพลิกกลับคอร์ด Triad (6, 6/4) และ 7th Chord (6/5, 4/3, 4/2) พร้อมเลขโรมันกำกับ' },
  diatonicsub:  { eyebrow: 'Semester 1 · Lesson 04', title: 'Diatonic Substitution', sub: 'คอร์ดที่ทำหน้าที่แทนกันได้ในคีย์ (Tonic / Subdominant / Dominant) และคู่คอร์ดเสียงคล้าย' },
  figuredbass:  { eyebrow: 'Semester 1 · Lesson 05', title: 'Figured Bass', sub: 'การอ่านและเขียนโน้ตประสานเสียงจากเลขกำกับใต้แนวเบสบน Grand Staff' },
  cadence:      { eyebrow: 'Semester 1 · Lesson 06', title: 'Cadence', sub: 'รูปแบบการจบวลีดนตรีทั้ง 4 ชนิด (Authentic, Plagal, Half, Deceptive) ในระบบอเมริกันและอังกฤษ' },
  dom7:         { eyebrow: 'Semester 1 · Lesson 07', title: 'Dominant 7th (V⁷) & vii°', sub: 'โครงสร้างคอร์ดส่งความตึงเครียดและการคลี่คลายเสียง Leading Tone & 7th เข้าหาคอร์ด I' },
  basic4part:   { eyebrow: 'Semester 1 · Lesson 08', title: 'Basic Four-Part Writing', sub: 'ช่วงเสียง SATB การเว้นระยะห่าง (Open / Close Spacing) และทิศทางการเคลื่อนที่ของแนวเสียง' },
  partwriting:  { eyebrow: 'Semester 1 · Lesson 09', title: 'Root-Position Part Writing', sub: 'หลักการเขียนประสานเสียง 4 แนวสำหรับคอร์ดพื้นต้น (Root Position) และกฎหลีกเลี่ยงคู่ต้องห้าม' },
  minorscale:   { eyebrow: 'Semester 2 · Lesson 01', title: 'Minor Scale and Chord', sub: 'บันไดเสียง Natural, Harmonic และ Melodic Minor พร้อมคอร์ดประจำขั้นในทางไมเนอร์' },
  melodicmodes: { eyebrow: 'Semester 2 · Lesson 02', title: 'Mode in Melodic Minor', sub: 'โหมดทั้ง 7 ที่เกิดจากบันไดเสียง Jazz / Ascending Melodic Minor และการนำไปใช้' },
  secdom:       { eyebrow: 'Semester 2 · Lesson 03', title: 'Secondary Dominant', sub: 'คอร์ด V/x และ V⁷/x สำหรับเน้นคอร์ดเป้าหมายชั่วคราวโดยยังไม่เปลี่ยนคีย์ถาวร' },
  modulation:   { eyebrow: 'Semester 2 · Lesson 04', title: 'Modulation', sub: 'ความสัมพันธ์ของคีย์และการเปลี่ยนคีย์แบบ Pivot Chord, Direct และ Sequential' },
  tension:      { eyebrow: 'Semester 2 · Lesson 05', title: 'Tension Chords', sub: 'การเติมโน้ตส่วนขยาย 9, 11, 13 และหลักการละโน้ต (Omission) ในคอร์ดเทนชัน' },
  scalemove:    { eyebrow: 'Semester 2 · Lesson 06', title: 'Scale Movement & Chords', sub: 'การเลือกคอร์ดรองรับแนวทำนองและแนวเบสที่เคลื่อนที่เรียงขั้นบันไดเสียง' },
  nct:          { eyebrow: 'Semester 2 · Lesson 07', title: 'Non-Chord Tones (N.C.T.)', sub: 'โน้ตนอกคอร์ดทั้ง Passing, Neighbor, Suspension, Appoggiatura และ Anticipation' },
  predom:       { eyebrow: 'Semester 2 · Lesson 08', title: 'Pre-dominant', sub: 'กลุ่มคอร์ดปูทางก่อนเข้าสู่ Dominant (ii, ii⁶, IV, V/V) เพื่อสร้างแรงส่งที่ชัดเจน' },
  aug6:         { eyebrow: 'Semester 2 · Lesson 09', title: 'Augmented 6th Chords', sub: 'คอร์ด Italian, French และ German 6th กับขั้นคู่ Augmented 6th ที่คลี่คลายเข้าหาคอร์ด V' },
  neap:         { eyebrow: 'Semester 2 · Lesson 10', title: 'Neapolitan 6th (N⁶)', sub: 'คอร์ด ♭II⁶ สีสันเฉพาะตัวและการเชื่อมต่อไปยังคอร์ด V หรือ I⁶/₄ – V' }
};

window.ensureLessonHero = function(viewName) {
  if (!viewName || viewName === 'home') return;
  const meta = window.LESSON_HERO_META[viewName];
  const sec = document.getElementById(`view-${viewName}`);
  if (!meta || !sec) return;
  const container = sec.querySelector('.lab-container') || sec;
  if (container.querySelector('.lesson-hero')) return;

  const hero = document.createElement('div');
  hero.className = 'lesson-hero';
  hero.innerHTML = `
    <div class="lesson-hero-top">
      <span class="lesson-hero-eyebrow">${meta.eyebrow}</span>
      <span class="lesson-hero-brand">Harmony Principle 101</span>
    </div>
    <h2>${meta.title}</h2>
    <p class="lesson-hero-sub">${meta.sub}</p>
  `;
  container.insertBefore(hero, container.firstChild);
};

window.switchAppView = function(viewName) {
  document.body.classList.toggle('is-home', viewName === 'home');

  document.querySelectorAll('.view-section').forEach(sec => {
    sec.classList.toggle('active', sec.id === `view-${viewName}`);
  });
  document.querySelectorAll('.nav-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });

  window.ensureLessonHero(viewName);
  window.renderTopicBottomNav(viewName);

  if (viewName === 'partwriting') {
    if (window.partWritingLesson) window.partWritingLesson.renderAll();
    if (window.harmonyApp) window.harmonyApp.checkHarmony(false);
  } else if (viewName === 'chords' && window.chordLabChords) {
    window.chordLabChords.renderAll();
  } else if (viewName === 'inversions' && window.chordLabInversions) {
    window.chordLabInversions.renderAll();
  } else if (viewName === 'cadence' && window.cadenceLab) {
    window.cadenceLab.renderExampleStaves();
  } else if (viewName === 'modes' && window.theoryPages) {
    window.theoryPages.renderModePage();
  } else if (viewName === 'figuredbass' && window.theoryPages) {
    window.theoryPages.renderFiguredBassPage();
  } else if (viewName === 'diatonicsub' && window.theoryPages) {
    window.theoryPages.renderDiatonicSubPage();
  } else if (viewName === 'minorscale' && window.advancedTheoryPages) {
    window.advancedTheoryPages.renderMinorScalePage();
  } else if (viewName === 'melodicmodes' && window.advancedTheoryPages) {
    window.advancedTheoryPages.renderMelodicModesPage();
  } else if (viewName === 'dom7' && window.dom7Page) {
    window.dom7Page.renderLesson();
  } else if (viewName === 'basic4part' && window.basic4PartPage) {
    window.basic4PartPage.renderAll();
  } else if (viewName === 'secdom' && window.advancedTheoryPages) {
    window.advancedTheoryPages.renderSecDomPage();
  } else if (viewName === 'modulation' && window.advancedTheoryPages) {
    window.advancedTheoryPages.renderModulationPage();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Pop-up อธิบายข้อผิดพลาด / ผลการประเมิน (ใช้ร่วมกันทุกหน้า)
window.showErrorPopup = function({ title, subtitle, reasons, tip, isPass = false }) {
  const backdrop = document.getElementById('feedback-modal-backdrop');
  const modalBox = backdrop ? backdrop.querySelector('.feedback-modal') : null;
  const titleEl = document.getElementById('feedback-modal-title');
  const subEl = document.getElementById('feedback-modal-subtitle');
  const listEl = document.getElementById('feedback-modal-list');
  const tipEl = document.getElementById('feedback-modal-tip');
  if (!backdrop) return;

  if (modalBox) {
    modalBox.classList.toggle('is-pass', !!isPass);
  }
  if (titleEl) titleEl.innerHTML = `${isPass ? '✅' : '❌'} ${title || 'คำตอบยังไม่ถูกต้อง'}`;
  if (subEl) subEl.textContent = subtitle || '';
  if (listEl) {
    const items = Array.isArray(reasons) ? reasons : (reasons ? [reasons] : []);
    listEl.innerHTML = items.map(r => `<div class="feedback-modal-item${isPass ? ' is-pass' : ''}">${r}</div>`).join('');
  }
  if (tipEl) {
    if (tip) {
      tipEl.style.display = 'block';
      tipEl.innerHTML = tip;
    } else {
      tipEl.style.display = 'none';
      tipEl.innerHTML = '';
    }
  }

  backdrop.classList.add('open');
};

window.closeErrorPopup = function() {
  const backdrop = document.getElementById('feedback-modal-backdrop');
  if (backdrop) backdrop.classList.remove('open');
};

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') window.closeErrorPopup();
});

// เริ่มต้นระบบเมื่อโหลดหน้าเว็บเสร็จสมบูรณ์
window.addEventListener('DOMContentLoaded', () => {
  window.harmonyApp = new HarmonyApp();

  if (typeof ChordLabController !== 'undefined') {
    window.chordLabChords = new ChordLabController('chords');
    window.chordLabChords.init();

    window.chordLabInversions = new ChordLabController('inversions');
    window.chordLabInversions.init();
  }

  if (typeof CadenceLabController !== 'undefined') {
    window.cadenceLab = new CadenceLabController();
    window.cadenceLab.init();
  }

  if (typeof TheoryPages !== 'undefined') {
    window.theoryPages = window.TheoryPages;
    window.theoryPages.init();
  }

  if (typeof AdvancedTheoryPages !== 'undefined') {
    window.advancedTheoryPages = window.AdvancedTheoryPages;
    window.advancedTheoryPages.init();
  }

  if (typeof Basic4PartPage !== 'undefined') {
    window.basic4PartPage = window.Basic4PartPage;
    window.basic4PartPage.init();
  }

  if (typeof Dom7Page !== 'undefined') {
    window.dom7Page = window.Dom7Page;
    window.dom7Page.init();
  }

  if (typeof TensionPage !== 'undefined') {
    window.tensionPage = window.TensionPage;
    window.tensionPage.init();
  }

  if (typeof ScaleMovePage !== 'undefined') {
    window.scaleMovePage = window.ScaleMovePage;
    window.scaleMovePage.init();
  }

  if (typeof NctPage !== 'undefined') {
    window.nctPage = window.NctPage;
    window.nctPage.init();
  }

  if (typeof ChromPredomPage !== 'undefined') {
    window.chromPredomPage = window.ChromPredomPage;
    window.chromPredomPage.init();
  }

  const hashView = (window.location.hash || '').replace(/^#/, '').trim();
  const initialView = (hashView && document.getElementById(`view-${hashView}`)) ? hashView : 'home';
  window.switchAppView(initialView);
});

/* ============================================================================
 * Root Position Part Writing — VexFlow Grand Staff Examples & Audio Demos
 * ============================================================================ */
window.partWritingLesson = {
  demos: {
    repeat: {
      containerId: 'pw-ex-repeat',
      measures: [
        {
          pairs: [
            { t: ['e/4', 'c/5'], b: ['c/3', 'g/3'], roman: 'I', top: 'Double Root' },
            { t: ['g/4', 'e/5'], b: ['c/3', 'c/4'], roman: 'I', top: 'Re-voiced' }
          ]
        },
        {
          pairs: [
            { t: ['e/4', 'c/5'], b: ['c/3', 'g/3'], roman: 'I', top: 'Complete' },
            { t: ['e/4', 'c/5'], b: ['c/3', 'c/4'], roman: 'I', top: 'Triple Root (no 5)' }
          ]
        }
      ],
      midiSeq: [
        { notes: [48, 55, 64, 72], dur: 0.7 },
        { notes: [48, 60, 67, 76], dur: 0.85 },
        { notes: [48, 55, 64, 72], dur: 0.7 },
        { notes: [48, 60, 64, 72], dur: 0.95 }
      ]
    },
    m1: {
      containerId: 'pw-ex-45-m1',
      measures: [
        {
          pairs: [
            { t: ['c/5', 'e/5'], b: ['c/3', 'g/3'], roman: 'I', top: '5th up' },
            { t: ['b/4', 'd/5'], b: ['g/3', 'g/3'], roman: 'V', top: 'Common G' }
          ]
        },
        {
          pairs: [
            { t: ['g/4', 'd/5'], b: ['g/3', 'b/3'], roman: 'V', top: '5th down' },
            { t: ['g/4', 'e/5'], b: ['c/3', 'c/4'], roman: 'I', top: 'Common G' }
          ]
        }
      ],
      midiSeq: [
        { notes: [48, 55, 72, 76], dur: 0.75 },
        { notes: [55, 55, 71, 74], dur: 0.9 },
        { notes: [55, 59, 67, 74], dur: 0.75 },
        { notes: [48, 60, 67, 76], dur: 0.95 }
      ]
    },
    m2: {
      containerId: 'pw-ex-45-m2',
      measures: [
        {
          pairs: [
            { t: ['e/4', 'g/4'], b: ['c/3', 'c/4'], roman: 'I', top: '4 up' },
            { t: ['c/4', 'f/4'], b: ['f/3', 'a/3'], roman: 'IV', top: 'All down ≤3rd' }
          ]
        },
        {
          pairs: [
            { t: ['e/4', 'g/4'], b: ['c/3', 'c/4'], roman: 'I', top: '4 down' },
            { t: ['g/4', 'b/4'], b: ['g/2', 'd/4'], roman: 'V', top: 'All up ≤3rd' }
          ]
        },
        {
          pairs: [
            { t: ['d/4', 'g/4'], b: ['g/2', 'b/3'], roman: 'V', top: '4 up' },
            { t: ['c/4', 'e/4'], b: ['c/3', 'g/3'], roman: 'I', top: 'B→G (inner)' }
          ]
        }
      ],
      midiSeq: [
        { notes: [48, 60, 64, 67], dur: 0.65 },
        { notes: [53, 57, 60, 65], dur: 0.75 },
        { notes: [48, 60, 64, 67], dur: 0.65 },
        { notes: [43, 62, 67, 71], dur: 0.75 },
        { notes: [43, 59, 62, 67], dur: 0.65 },
        { notes: [48, 55, 60, 64], dur: 0.9 }
      ]
    },
    m3: {
      containerId: 'pw-ex-45-m3',
      measures: [
        {
          pairs: [
            { t: ['e/4', 'g/4'], b: ['c/3', 'c/4'], roman: 'I', top: 'Close' },
            { t: ['f/4', 'a/4'], b: ['f/3', 'c/4'], roman: 'IV (no 5)', top: 'Open • Leap' }
          ]
        },
        {
          pairs: [
            { t: ['e/4', 'c/5'], b: ['c/3', 'g/3'], roman: 'I', top: 'Close' },
            { t: ['d/4', 'b/4'], b: ['g/3', 'g/3'], roman: 'V', top: 'Open • Leap' }
          ]
        },
        {
          pairs: [
            { t: ['d/4', 'b/4'], b: ['g/2', 'g/3'], roman: 'V', top: 'Close' },
            { t: ['e/4', 'c/5'], b: ['c/3', 'g/3'], roman: 'I', top: 'Open • Leap' }
          ]
        }
      ],
      midiSeq: [
        { notes: [48, 60, 64, 67], dur: 0.65 },
        { notes: [53, 60, 65, 69], dur: 0.75 },
        { notes: [48, 55, 64, 72], dur: 0.65 },
        { notes: [55, 55, 62, 71], dur: 0.75 },
        { notes: [43, 55, 62, 71], dur: 0.65 },
        { notes: [48, 55, 64, 72], dur: 0.9 }
      ]
    },
    '3rd6th': {
      containerId: 'pw-ex-36',
      measures: [
        {
          pairs: [
            { t: ['e/4', 'c/5'], b: ['c/3', 'g/3'], roman: 'I', top: '2 Common' },
            { t: ['e/4', 'c/5'], b: ['a/2', 'a/3'], roman: 'vi', top: 'G→A (step)' }
          ]
        },
        {
          pairs: [
            { t: ['e/4', 'g/4'], b: ['c/3', 'c/4'], roman: 'I', top: '2 Common' },
            { t: ['e/4', 'g/4'], b: ['e/3', 'b/3'], roman: 'iii', top: 'C→B (step)' }
          ]
        }
      ],
      midiSeq: [
        { notes: [48, 55, 64, 72], dur: 0.75 },
        { notes: [45, 57, 64, 72], dur: 0.9 },
        { notes: [48, 60, 64, 67], dur: 0.75 },
        { notes: [52, 59, 64, 67], dur: 0.95 }
      ]
    },
    '2nd7th': {
      containerId: 'pw-ex-27',
      measures: [
        {
          pairs: [
            { t: ['f/4', 'a/4'], b: ['f/3', 'c/4'], roman: 'IV', top: '2 up' },
            { t: ['d/4', 'g/4'], b: ['g/3', 'b/3'], roman: 'V', top: 'Upper down' }
          ]
        },
        {
          pairs: [
            { t: ['e/4', 'a/4'], b: ['a/2', 'c/4'], roman: 'vi', top: '2 down' },
            { t: ['g/4', 'b/4'], b: ['g/2', 'd/4'], roman: 'V', top: 'Upper up' }
          ]
        }
      ],
      midiSeq: [
        { notes: [53, 60, 65, 69], dur: 0.75 },
        { notes: [55, 59, 62, 67], dur: 0.9 },
        { notes: [45, 60, 64, 69], dur: 0.75 },
        { notes: [43, 62, 67, 71], dur: 0.95 }
      ]
    }
  },

  renderAll() {
    if (typeof Vex === 'undefined') return;
    const VF = Vex.Flow;
    Object.values(this.demos).forEach(demo => {
      const el = document.getElementById(demo.containerId);
      if (!el) return;
      el.innerHTML = '';

      const mCount = demo.measures.length;
      const mW = mCount === 3 ? 210 : 265;
      const W = 45 + mCount * mW + 15;
      const H = 260;

      const renderer = new VF.Renderer(el, VF.Renderer.Backends.SVG);
      renderer.resize(W, H);
      const ctx = renderer.getContext();

      demo.measures.forEach((m, idx) => {
        const x = 28 + idx * mW;
        const w = mW;
        const tStave = new VF.Stave(x, 26, w);
        const bStave = new VF.Stave(x, 148, w);
        if (idx === 0) {
          tStave.addClef('treble');
          bStave.addClef('bass');
        }
        if (idx === mCount - 1) {
          tStave.setEndBarType(VF.Barline.type.END);
          bStave.setEndBarType(VF.Barline.type.END);
        }
        tStave.setContext(ctx).draw();
        bStave.setContext(ctx).draw();

        if (idx === 0) {
          new VF.StaveConnector(tStave, bStave).setType(VF.StaveConnector.type.BRACE).setContext(ctx).draw();
          new VF.StaveConnector(tStave, bStave).setType(VF.StaveConnector.type.SINGLE_LEFT).setContext(ctx).draw();
        }
        if (idx === mCount - 1) {
          new VF.StaveConnector(tStave, bStave).setType(VF.StaveConnector.type.BOLD_DOUBLE_RIGHT).setContext(ctx).draw();
        }

        const sNotes = m.pairs.map(p => new VF.StaveNote({ clef: 'treble', keys: [p.t[1]], duration: 'h', stem_direction: 1 }));
        const aNotes = m.pairs.map(p => new VF.StaveNote({ clef: 'treble', keys: [p.t[0]], duration: 'h', stem_direction: -1 }));
        const tNotes = m.pairs.map(p => new VF.StaveNote({ clef: 'bass', keys: [p.b[1]], duration: 'h', stem_direction: 1 }));
        const bNotes = m.pairs.map(p => new VF.StaveNote({ clef: 'bass', keys: [p.b[0]], duration: 'h', stem_direction: -1 }));

        const vS = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(sNotes);
        const vA = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(aNotes);
        const vT = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(tNotes);
        const vB = new VF.Voice({ num_beats: 4, beat_value: 4 }).addTickables(bNotes);
        new VF.Formatter()
          .joinVoices([vS, vA])
          .joinVoices([vT, vB])
          .format([vS, vA, vT, vB], w - (idx === 0 ? 58 : 30));
        vS.draw(ctx, tStave);
        vA.draw(ctx, tStave);
        vT.draw(ctx, bStave);
        vB.draw(ctx, bStave);

        m.pairs.forEach((p, pi) => {
          const nx = sNotes[pi].getAbsoluteX() + 7;
          ctx.save();
          ctx.textAlign = 'center';
          if (p.top) {
            ctx.font = 'bold 11px "Plus Jakarta Sans", "Prompt", sans-serif';
            ctx.fillStyle = '#ea580c';
            ctx.fillText(p.top, nx, 16);
          }
          ctx.font = 'bold 14px Georgia, "Times New Roman", serif';
          ctx.fillStyle = '#0a0a0a';
          ctx.fillText(p.roman, nx, 244);
          ctx.restore();
        });
      });

      const svg = el.querySelector('svg');
      if (svg) {
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        svg.style.width = '100%';
        svg.style.height = 'auto';
        svg.style.maxWidth = `${W}px`;
        svg.style.display = 'block';
        svg.style.margin = '0 auto';
      }
    });
  },

  playDemo(key) {
    const demo = this.demos[key];
    if (!demo || !demo.midiSeq) return;
    const audio = window.harmonyApp && window.harmonyApp.audio;
    if (audio && typeof audio.initContext === 'function' && typeof audio.synthVoice === 'function') {
      audio.initContext();
      const baseTime = audio.ctx.currentTime + 0.04;
      let t = 0;
      demo.midiSeq.forEach(step => {
        step.notes.forEach((m, idx) => {
          const gain = idx === 3 ? 0.24 : idx === 0 ? 0.24 : 0.18;
          audio.synthVoice(audio.midiToFreq(m), baseTime + t + idx * 0.004, step.dur, gain);
        });
        t += step.dur + 0.06;
      });
    } else if (window.chromPredomPage) {
      let t = 0;
      demo.midiSeq.forEach(step => {
        step.notes.forEach(m => window.chromPredomPage.playSingleTone(m, t, step.dur));
        t += step.dur + 0.06;
      });
    }
  }
};
