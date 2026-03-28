import { NOTES, ni, noteAt, NOTE_NICE, CTYPES, INTERVAL_NAMES, SHARP_TO_FLAT_NICE, VOICINGS } from '../data/constants.js';
import { parseChord, formatCh, getDegreeLabel, isDom, tritoneSub, getBackCycle, getBackCycle2 } from '../theory/music-theory.js';

export function renderSongList(id, songs, loadSongFn) {
    const el = document.getElementById(id);
    songs.forEach(s => {
        const d = document.createElement('div');
        d.className = 'song-item';
        d.innerHTML = `<span class="song-title">${s.title}</span>
      <div class="song-meta">
        <span>♩${s.bpm}</span>
        <span>${s.desc}</span>
      </div>`;
        d.onclick = () => loadSongFn(s);
        el.appendChild(d);
    });
}

export function renderProgression(state, showChordFn) {
    const strip = document.getElementById('progStrip');
    if (!state.progression || !state.progression.length) {
        strip.innerHTML = '<span class="empty-msg">← 選一首曲目開始</span>';
        return;
    }
    strip.innerHTML = '';
    state.progression.forEach((ch, i) => {
        const btn = document.createElement('button');
        btn.className = 'prog-chord-btn' + (i === state.currentIdx ? ' current' : '');
        let inner = formatCh(ch);

        // Tritone sub hint
        if (state.reharmMode === 'tritone') {
            const ts = tritoneSub(ch);
            if (ts && isDom(ch)) inner += `<span class="tritone-hint">→${ts}</span>`;
        }

        btn.innerHTML = inner;
        btn.title = 'Click: 跳至 | Shift+Click: 移除';
        btn.onclick = (e) => {
            if (e.shiftKey) { 
                state.progression.splice(i, 1); 
                if (state.currentIdx >= state.progression.length) state.currentIdx = Math.max(0, state.progression.length - 1); 
                renderProgression(state, showChordFn); 
                if (state.progression.length) showChordFn(state.currentIdx); 
            }
            else showChordFn(i);
        };
        strip.appendChild(btn);

        // Bar separator every 4 chords
        if ((i + 1) % 4 === 0 && i < state.progression.length - 1) {
            const sep = document.createElement('div');
            sep.className = 'bar-sep';
            strip.appendChild(sep);
        }
    });

    document.getElementById('chordCounterDisplay').textContent = `${state.currentIdx + 1} / ${state.progression.length}`;
}

export function formatTypeHTML(type) {
    const map = {
        'maj7': 'maj7', 'm7': 'm7', '7': '7', 'm7b5': 'm7♭5', 'dim7': 'dim7',
        'maj7#11': 'maj7♯11', 'm9': 'm9', '9': '9', '7b9': '7♭9', '7#9': '7♯9',
        '13': '13', 'mMaj7': 'mMaj7'
    };
    return map[type] || type;
}

export function renderScale(p, ct) {
    const scaleIntervals = {
        'Ionian': [0, 2, 4, 5, 7, 9, 11],
        'Dorian': [0, 2, 3, 5, 7, 9, 10],
        'Mixolydian': [0, 2, 4, 5, 7, 9, 10],
        'Locrian ♮2': [0, 2, 3, 5, 6, 8, 10],
        'Lydian': [0, 2, 4, 6, 7, 9, 11],
        'HW Diminished': [0, 1, 3, 4, 6, 7, 9, 10],
        'Whole-Half Dim': [0, 2, 3, 5, 6, 8, 9, 11],
        'Mel. Minor': [0, 2, 3, 5, 7, 9, 11],
        'Altered Scale': [0, 1, 3, 4, 6, 8, 10],
    };

    const ivs = scaleIntervals[ct.scale] || [0, 2, 4, 5, 7, 9, 10];
    const el = document.getElementById('scaleDisplay');

    let html = `<div style="font-size:11px;color:var(--text-mid);margin-bottom:6px;letter-spacing:1px;display:flex;justify-content:space-between;align-items:center;">
        <span>${ct.scale}</span>
        ${ct.scale === 'Altered Scale' ? '<span class="badge-tag">SUPER LOCRIAN</span>' : ''}
    </div>`;
    html += '<div class="avoid-note-row">';
    ivs.forEach(i => {
        const noteName = noteAt(p.root, i);
        let cls = 'avoid-note avoid-normal';
        let title = '';
        if (ct.color && ct.color.includes(i)) { cls = 'avoid-note avoid-color'; title = ' ★'; }
        if (ct.avoid && ct.avoid.includes(i)) { cls = 'avoid-note avoid-avoid'; title = ' ✗'; }
        html += `<span class="${cls}" title="${INTERVAL_NAMES[i] || ''}${ct.avoid && ct.avoid.includes(i) ? ' (Avoid)' : ''}">${noteName}${title}</span>`;
    });
    html += '</div>';

    html += '<div style="font-size:9px;color:var(--text-dim);line-height:1.8;margin-top:4px;">';
    if (ct.scale === 'Altered Scale') {
        html += '含有 ♭9, ♯9, ♯11(♭5), ♭13。所有延伸音都是「變格」的，張力最強。<br>';
    }
    if (ct.color && ct.color.length) {
        html += `<span style="color:var(--gold)">★ 色彩音</span>：${ct.color.map(i => noteAt(p.root, i)).join(', ')}<br>`;
    }
    el.innerHTML = html;
}

export function renderReharm(state, ch, p, ct) {
    const el = document.getElementById('reharmDisplay');
    if (!state.reharmMode) { el.innerHTML = '<div class="empty-msg">選一種代理來看如何替換</div>'; return; }

    let html = '<div class="reharm-box">';

    if (state.reharmMode === 'tritone') {
        if (isDom(ch)) {
            const ts = tritoneSub(ch);
            const ri = ni(p.root);
            const tsi = (ri + 6) % 12;
            html += `
        <div class="reharm-row">
          <span class="reharm-label">原和弦</span>
          <span class="reharm-orig">${formatCh(ch)}</span>
        </div>
        <div class="reharm-row">
          <span class="reharm-label">三全音代理</span>
          <span class="reharm-arrow">→</span>
          <span class="reharm-new">${ts}</span>
        </div>
        <div class="tritone-shared-viz">
          <div style="font-size:10px;color:var(--text-dim);margin-bottom:8px;">核心指引：<strong>共享的三全音 (Tritone)</strong></div>
          <div class="tritone-diagram">
             <div class="t-node">${noteAt(p.root, 4)} <small>3rd</small></div>
             <div class="t-link">══</div>
             <div class="t-node">${noteAt(p.root, 10)} <small>7th</small></div>
          </div>
          <div class="tritone-diagram reverse">
             <div class="t-node">${noteAt(NOTES[tsi], 4)} <small>3rd</small></div>
             <div class="t-link">══</div>
             <div class="t-node">${noteAt(NOTES[tsi], 10)} <small>7th</small></div>
          </div>
        </div>
        <div class="reharm-why">
          兩者共享同樣的 3rd 與 7th（角色互換），這讓它們具有相同的解決功能。三全音代理讓根音以半音下行導向目標和弦。
        </div>
      `;
        } else {
            html += '<div style="font-size:10px;color:var(--text-dim);">三全音代理只適用於 Dominant 7th 和弦。</div>';
        }
    }

    if (state.reharmMode === 'relminor') {
        if (ct.fn === 'tonic' && !p.type.includes('m')) {
            const relRoot = noteAt(p.root, 9);
            html += `
        <div class="reharm-row">
          <span class="reharm-label">原和弦</span>
          <span class="reharm-orig">${formatCh(ch)}</span>
        </div>
        <div class="reharm-row">
          <span class="reharm-label">關係小調</span>
          <span class="reharm-arrow">→</span>
          <span class="reharm-new">${relRoot}m7</span>
        </div>
        <div class="reharm-why">
          替換後製造更多小調色彩，讓進行更有變化感。
        </div>
      `;
        } else {
            html += '<div style="font-size:10px;color:var(--text-dim);">關係小調代理適用於大調 Tonic 和弦。</div>';
        }
    }

    if (state.reharmMode === 'backcycle') {
        html += `
      <div style="font-size:10px;color:var(--text-mid);line-height:1.8;">
        <strong style="color:var(--red)">Back Cycling</strong>：在目標和弦前，插入 ii-V。<br><br>
        到 <strong>${formatCh(ch)}</strong> 之前：<br>
        → 插入 <strong>${getBackCycle(p.root)}</strong>
      </div>
    `;
    }

    html += '</div>';
    el.innerHTML = html;
}

export function renderTheoryInsight(p, ct) {
    const el = document.getElementById('theoryInsight');
    if (!el) return;
    
    if (isDom(p.type)) {
        const altCh = (SHARP_TO_FLAT_NICE[p.root] || p.root) + '7b9';
        const tsCh = tritoneSub(p.root + p.type);
        
        el.innerHTML = `
            <div class="theory-card">
                <div class="theory-card-title">💡 進階應用洞察</div>
                <div class="theory-card-body">
                    <p>當前是 <strong>Dominant 7th</strong>，你有以下進階選擇：</p>
                    <div class="insight-options">
                        <div class="insight-opt">
                            <strong>使用 Altered：</strong> 嘗試將 ${formatCh(p.root + p.type)} 換成 <span class="gold-link">${altCh}</span>，增加「酸度」。
                        </div>
                        <div class="insight-opt">
                            <strong>使用三全音代理：</strong> 嘗試換成 <span class="red-link">${tsCh}</span>，創造半音下行的低音線感。
                        </div>
                    </div>
                </div>
            </div>
        `;
    } else {
        el.innerHTML = '';
    }
}

export function renderVoicings(state, ch, p, ct, setSelectedVoicingFn) {
    const area = document.getElementById('voicingsArea');
    const applicable = VOICINGS.filter(v => v.types.includes(p.type) || v.types.some(t => p.type.startsWith(t)));

    if (!applicable.length) {
        area.innerHTML = '<div class="empty-msg">此和弦類型暫無 Voicing 定義</div>';
        return;
    }

    area.innerHTML = '';
    applicable.forEach((v, idx) => {
        const built = v.build(p.root, ct);
        if (!built) return;

        const card = document.createElement('div');
        card.className = 'voicing-card' + (v.recommended ? ' recommended' : '') + (idx === state.selectedVoicingIdx ? ' selected' : '');

        // Piano diagram
        const pianoHTML = buildPiano(p.root, built);

        // Notes list
        let notesHTML = built.notes.map((n, ni_) => {
            const noteName = noteAt(p.root, n.semi);
            const isBass = ni_ === built.bassIdx;
            const is3th = n.role === '3th';
            const is7th = n.role === '7th';
            return `
        <div class="note-row ${isBass ? 'is-bass' : ''} ${is3th ? 'is-3th' : ''} ${is7th ? 'is-7th' : ''}">
          <div class="note-name-big">${noteName}</div>
          <div class="note-role">${n.role}</div>
          <div class="note-finger">${n.finger}</div>
        </div>
      `;
        }).join('');

        card.innerHTML = `
      <div class="voicing-header">
        <span class="voicing-name">${v.name}</span>
        <span class="voicing-level">${v.level}</span>
      </div>
      <div class="piano-wrap">
        ${pianoHTML}
        <div class="voicing-notes-list">${notesHTML}</div>
      </div>
      <div class="voicing-tip">${built.tip}</div>
    `;

        card.onclick = () => {
            document.querySelectorAll('.voicing-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            setSelectedVoicingFn(idx);
        };

        area.appendChild(card);
    });
}

export function buildPiano(root, built) {
    const wkPositions = [
        { note: 'C', semi: 0, left: 0 },
        { note: 'D', semi: 2, left: 28 },
        { note: 'E', semi: 4, left: 56 },
        { note: 'F', semi: 5, left: 84 },
        { note: 'G', semi: 7, left: 112 },
        { note: 'A', semi: 9, left: 140 },
        { note: 'B', semi: 11, left: 168 },
    ];
    const bkPositions = [
        { note: 'C#', semi: 1, left: 19 },
        { note: 'D#', semi: 3, left: 47 },
        { note: 'F#', semi: 6, left: 103 },
        { note: 'G#', semi: 8, left: 131 },
        { note: 'A#', semi: 10, left: 159 },
    ];

    const ri = ni(root);
    const highlightedSemis = new Set(built.notes.map(n => (ri + n.semi) % 12));
    const bassRootSemi = (ri + built.notes[built.bassIdx].semi) % 12;

    let keysHTML = '';
    let labelsHTML = '';

    const allPos = [...wkPositions.map(p => ({ ...p, type: 'wk' })), ...bkPositions.map(p => ({ ...p, type: 'bk' }))];

    allPos.forEach(p => {
        const actualSemi = p.semi;
        const isLit = highlightedSemis.has(actualSemi);
        const isBass = bassRootSemi === actualSemi;
        const noteObj = built.notes.find(n => (ri + n.semi) % 12 === actualSemi);
        const role = noteObj ? noteObj.role : null;

        let cls = p.type;
        if (isLit) cls += ' lit';
        if (isBass) cls += ' bass'; // We keep the class for potential border styles, but bg is removed in CSS
        if (role === '3th') cls += ' is-3th';
        if (role === '7th') cls += ' is-7th';

        keysHTML += `<div class="${cls}" style="left:${p.left}px;"></div>`;

        if (isLit) {
            const labelText = (role === '3th' || role === '7th') ? role : NOTE_NICE(NOTES[actualSemi]);
            const labelClass = 'key-label' + (role.includes('3') ? ' is-3th' : (role.includes('7') ? ' is-7th' : '')) + ' type-' + p.type;
            const keyWidth = p.type === 'wk' ? 28 : 16;
            const displayWidth = 60; // 增加寬度以確保文字完整顯示
            const xPos = p.left - (displayWidth - keyWidth) / 2;
            
            labelsHTML += `<div class="${labelClass}" style="left:${xPos}px; width:${displayWidth}px; z-index:10; text-align:center;">${labelText}</div>`;
        }
    });

    return `
    <div class="piano-diagram" style="width:196px;height:80px;position:relative;flex-shrink:0;user-select:none;">
      ${keysHTML}
      <div class="piano-labels-layer" style="position:absolute; inset:0; pointer-events:none;">
        ${labelsHTML}
      </div>
    </div>`;
}

const RHYTHM_PATTERNS = {
    swing: {
        display: `
      <div style="margin-bottom:4px;color:var(--text-dim);font-size:9px;letter-spacing:1px;">4/4 SWING — 左手 Comping</div>
      拍: &nbsp;<span class="beat-strong">1</span>&nbsp;&nbsp;&nbsp;<span class="beat-off">+</span>&nbsp;&nbsp;&nbsp;<span class="beat-strong">2</span>&nbsp;&nbsp;&nbsp;<span class="beat-off">+</span>&nbsp;&nbsp;&nbsp;<span class="beat-strong">3</span>&nbsp;&nbsp;&nbsp;<span class="beat-off">+</span>&nbsp;&nbsp;&nbsp;<span class="beat-strong">4</span>&nbsp;&nbsp;&nbsp;<span class="beat-off">+</span><br>
      左手: <span class="beat-off">　</span>&nbsp;&nbsp;&nbsp;<span class="beat-strong">◆</span>&nbsp;&nbsp;&nbsp;<span class="beat-off">　</span>&nbsp;&nbsp;&nbsp;<span class="beat-off">　</span>&nbsp;&nbsp;&nbsp;<span class="beat-off">　</span>&nbsp;&nbsp;&nbsp;<span class="beat-strong">◆</span>&nbsp;&nbsp;&nbsp;<span class="beat-off">　</span>&nbsp;&nbsp;&nbsp;<span class="beat-off">　</span><br>
      <div style="font-size:9px;color:var(--text-dim);margin-top:6px;line-height:1.7;">
      ► 左手主要在 <strong>2拍和4拍</strong>（弱拍）彈和弦<br>
      ► 節奏要「搖」：強拍輕，弱拍重，這就是 Swing feel<br>
      ► 右手旋律可以加很多 8分音符的 swing 律動
      </div>
    `
    },
    bossa: {
        display: `
      <div style="margin-bottom:4px;color:var(--text-dim);font-size:9px;letter-spacing:1px;">BOSSA NOVA — 左手 Comping</div>
      拍: &nbsp;<span class="beat-strong">1</span><span class="beat-off">+</span><span class="beat-off">a</span>&nbsp;<span class="beat-strong">2</span><span class="beat-off">+</span>&nbsp;<span class="beat-strong">3</span><span class="beat-off">+</span><span class="beat-off">a</span>&nbsp;<span class="beat-strong">4</span><span class="beat-off">+</span><br>
      左手: <span class="beat-strong">◆</span>&nbsp;&nbsp;<span class="beat-off">◇</span>&nbsp;&nbsp;&nbsp;<span class="beat-off">　</span>&nbsp;&nbsp;&nbsp;<span class="beat-strong">◆</span>&nbsp;&nbsp;<span class="beat-off">◇</span>&nbsp;&nbsp;&nbsp;<span class="beat-off">　</span><br>
      <div style="font-size:9px;color:var(--text-dim);margin-top:6px;line-height:1.7;">
      ► Bossa Nova 節奏源自 Samba，3+3+2 循環<br>
      ► 左手輕柔、持續，右手旋律平靜地浮在上面<br>
      ► 根音通常用 <strong>低八度單音</strong>，和弦用 <strong>Rootless voicing</strong><br>
      ► 速度不要太快，感覺要像海浪一樣
      </div>
    `
    },
    ballad: {
        display: `
      <div style="margin-bottom:4px;color:var(--text-dim);font-size:9px;letter-spacing:1px;">BALLAD — 左手 Comping</div>
      拍: <span class="beat-strong">1</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="beat-strong">2</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="beat-strong">3</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="beat-strong">4</span><br>
      左手: <span class="beat-strong">◆——</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="beat-off">　</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="beat-strong">◆——</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="beat-off">　</span><br>
      <div style="font-size:9px;color:var(--text-dim);margin-top:6px;line-height:1.7;">
      ► Ballad 速度慢（♩=60-80），每個和弦都要充分呼吸<br>
      ► 左手可以用更豐富的 voicing，包含 9th、13th<br>
      ► <strong>踩 Sustain pedal</strong>，讓和聲更連綿<br>
      ► 右手旋律裝飾音（grace notes）特別重要
      </div>
    `
    }
};

export function setRhythm(style) {
    document.querySelectorAll('[id^="r-"]').forEach(b => b.classList.remove('on'));
    const btn = document.getElementById('r-' + style);
    if (btn) btn.classList.add('on');
    document.getElementById('rhythmBox').innerHTML = RHYTHM_PATTERNS[style].display;
}

const TIPS = [
    '練 <strong>Rootless Voicing</strong> 時先把「3rd 在哪裡」背清楚。3rd 決定大小調；7th 決定張力——這兩個音就是和弦靈魂。',
    '<strong>ii-V-I</strong> 時試著讓 Voicing 做 <strong>Voice Leading</strong>：前一個和弦的 7th 移動到下一個和弦的 3rd，聲部行進超順暢。',
    '練 <strong>Autumn Leaves</strong> 時，注意 Am7♭5 → D7♭9 → Gm7 這個小調 ii-V-i。D7♭9 的 ♭9 音（E♭）給它超大的張力感。',
    '三全音代理的祕密：<strong>G7 → D♭7</strong> 的根音差 6 半音，但 3rd 和 7th 是一樣的（只是互換）。試著在 ii-V-I 的 V7 用 tritone sub，聽聽看差別。',
    'Bossa Nova 左手要 <strong>非常輕</strong>！重點是節奏的律動感，而不是音量。試著閉上眼睛感受節奏，讓手指「漂浮」在琴鍵上。',
    '當你覺得 voicing「沒感覺」時，試試在 Dominant chord 上加 ♭9 或 ♯9——這是讓 V7 「更酸」最直接的方法。',
];

export function showPracticeTip() {
    const tip = TIPS[Math.floor(Math.random() * TIPS.length)];
    document.getElementById('practiceTip').innerHTML = tip;
}

export function renderAlteredSuggestion(p, ct) {
    const tipArea = document.getElementById('chordTip');
    if (!tipArea) return;
    
    // Clear existing
    tipArea.innerHTML = '';
    
    // Only show if it's a standard Dominant 7th
    if (isDom(p.root + p.type) && !p.type.includes('b9') && !p.type.includes('alt')) {
        const altCh = (SHARP_TO_FLAT_NICE[p.root] || p.root) + '7b9';
        const tipEl = document.createElement('div');
        tipEl.className = 'advanced-tip';
        tipEl.innerHTML = `<span class="badge-adv">進階建議</span> 試試看將此和弦替換為 <strong>${altCh}</strong> 以增加爵士「酸味」。`;
        tipArea.appendChild(tipEl);
    }
}
