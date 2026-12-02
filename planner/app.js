(() => {
  const TRACK_STORAGE_KEY = 'fm_planner_target_tracks_v1';
  const THEME_STORAGE_KEY = 'fm_planner_theme';

  function applyTheme(theme) {
    const t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_STORAGE_KEY, t); } catch { /* ignore */ }
    const btn = document.getElementById('btn-theme');
    if (btn) btn.textContent = t === 'dark' ? '☀️ 浅色' : '🌙 深色';
  }

  function initTheme() {
    let saved = 'light';
    try { saved = localStorage.getItem(THEME_STORAGE_KEY) || 'light'; } catch { /* ignore */ }
    applyTheme(saved);
  }

  const state = {
    activeTab: 'planner',
    selectedSlotId: null,
    targetPosFilter: 'ALL',
    targetPriorityFilter: 'ALL',
    targetTrackFilter: 'ALL',
    targetSort: 'priority',
    targetSearch: '',
    highlightTargetId: null,
    growthFilter: 'all',
    drawerOpen: false,
    drawerMode: 'profile', // 'profile' | 'compare'
    activeProfileUid: null,
    compareUids: [], // max 2 uids
    serverMode: false,
    syncing: false,
    selectedPrevSave: '',
    tracks: loadTracks(),
  };

  function loadTracks() {
    try {
      return JSON.parse(localStorage.getItem(TRACK_STORAGE_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function saveTracks() {
    try {
      localStorage.setItem(TRACK_STORAGE_KEY, JSON.stringify(state.tracks));
    } catch { /* ignore */ }
  }

  const STATUS_META = {
    good: { label: '配置充裕', cls: 'status-good', dot: 'dot-good' },
    warn: { label: '深度偏薄', cls: 'status-warn', dot: 'dot-warn' },
    weak: { label: '急需补强', cls: 'status-weak', dot: 'dot-weak' },
  };

  const TAG_CLASS = {
    '主力': 'tag-starter',
    '轮换': 'tag-rotation',
    '替补': 'tag-rotation',
    '青训': 'tag-youth',
    '潜在引援': 'tag-target',
    '老将': 'tag-aging',
    '合同年': 'tag-aging',
  };

  const PRIORITY_META = {
    S: { label: '强烈推荐', cls: 'prio-s', rank: 1 },
    A: { label: '优先考虑', cls: 'prio-a', rank: 2 },
    FREE: { label: '免签 / 合同年', cls: 'prio-free', rank: 3 },
    B: { label: '备选观察', cls: 'prio-b', rank: 4 },
  };

  const TRACK_META = {
    watching: { label: '观察中', cls: 'track-watching' },
    bid: { label: '已报价', cls: 'track-bid' },
    signed: { label: '已签下', cls: 'track-signed' },
    dropped: { label: '已放弃', cls: 'track-dropped' },
  };

  const ATTR_CN = {
    // Technical
    corners: '角球', crossing: '传中', dribbling: '盘带', finishing: '射门', first_touch: '停球',
    free_kicks: '任意球', heading: '头球', long_shots: '远射', long_throws: '界外球', marking: '盯人',
    passing: '传球', penalty_taking: '点球', tackling: '抢断', technique: '技术',
    // Mental
    aggression: '侵略性', anticipation: '预判', bravery: '勇敢', composure: '镇定', concentration: '集中',
    decisions: '决断', determination: '意志力', flair: '才华', leadership: '领导力', off_the_ball: '无球跑动',
    positioning: '防守站位', teamwork: '团队合作', vision: '视野', work_rate: '工作投入',
    // Physical
    acceleration: '爆发力', agility: '灵活', balance: '平衡', jumping_reach: '弹跳',
    natural_fitness: '体质', pace: '速度', stamina: '耐力', strength: '强壮',
    // Goalkeeping
    aerial_reach: '制空能力', command_of_area: '拦截传中', communication: '指挥防守', eccentricity: '神经指数',
    handling: '手控球', kicking: '大脚开球', one_on_ones: '一对一', reflexes: '反应',
    rushing_out: '出击倾向', tendency_to_punch: '击球倾向', throwing: '手抛球',
    // Hidden & Personality
    consistency: '稳定性', dirtiness: '肮脏', important_matches: '大赛发挥', injury_proneness: '伤病倾向', versatility: '多面手',
    adaptability: '适应力', ambition: '野心', controversy: '争议', loyalty: '忠诚',
    pressure: '抗压', professionalism: '职业素养', sportsmanship: '体育精神', temperament: '情绪控制',
  };

  const INVERSE_ATTRS = new Set(['injury_proneness', 'dirtiness', 'controversy', 'eccentricity']);

  const ROLE_CN = {
    GK: '门将', SK: '清道夫门将', CB: '中卫', CD: '常规中卫', BPD: '出球后卫',
    FB: '边后卫', WB: '进攻边卫', IWB: '内收边卫', DM: '后腰', DLP: '拖后组织',
    BWM: '抢球机器', A: '锚人', SV: '全能后腰', CM: '中前卫', BBM: '全能中场',
    MEZ: '伪边锋', AM: '前腰', AP: '前场组织', SS: '影锋', W: '边锋',
    IF: '内锋', IW: '内切边锋', ST: '前锋', AF: '突前前锋', PF: '紧逼前锋',
    DLF: '拖后前锋', TF: '站桩中锋',
  };

  const ATTR_GROUPS = {
    technical: ['corners', 'crossing', 'dribbling', 'finishing', 'first_touch', 'free_kicks', 'heading', 'long_shots', 'long_throws', 'marking', 'passing', 'penalty_taking', 'tackling', 'technique'],
    mental: ['aggression', 'anticipation', 'bravery', 'composure', 'concentration', 'decisions', 'determination', 'flair', 'leadership', 'off_the_ball', 'positioning', 'teamwork', 'vision', 'work_rate'],
    physical: ['acceleration', 'agility', 'balance', 'jumping_reach', 'natural_fitness', 'pace', 'stamina', 'strength'],
    goalkeeping: ['aerial_reach', 'command_of_area', 'communication', 'eccentricity', 'handling', 'kicking', 'one_on_ones', 'reflexes', 'rushing_out', 'tendency_to_punch', 'throwing'],
    hidden: ['consistency', 'important_matches', 'injury_proneness', 'dirtiness', 'versatility'],
    personality: ['professionalism', 'ambition', 'pressure', 'temperament', 'sportsmanship', 'loyalty', 'controversy', 'adaptability'],
  };

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const cleanName = (s) => String(s || '').replace(/[（(].*?[）)]/g, '').trim();

  const getData = () => window.FM_PLANNER_DATA || { meta: {}, tactics: { slots: [], notes: [] }, targets: [], mentoring: { rules: [], groups: [], avoid: [] } };
  const getProfiles = () => window.FM_PROFILES_DATA || { profiles: {}, nameToUid: {}, growth: { rows: [] }, squadAlerts: {}, availableSaves: [] };

  function findProfile(ref) {
    const db = getProfiles();
    if (!ref) return null;
    if (typeof ref === 'object') {
      if (ref.uid != null && db.profiles[String(ref.uid)]) return db.profiles[String(ref.uid)];
      if (ref.name) return findProfile(ref.name);
      return null;
    }
    const str = String(ref);
    if (db.profiles[str]) return db.profiles[str];
    const key = fold(cleanName(str));
    const uid = db.nameToUid?.[key];
    if (uid && db.profiles[uid]) return db.profiles[uid];
    const partial = Object.keys(db.nameToUid || {}).find((k) => k.includes(key) || key.includes(k));
    return partial ? db.profiles[db.nameToUid[partial]] : null;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  async function copyPlayerName(rawName) {
    const name = cleanName(rawName);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(name);
      } else {
        throw new Error('fallback');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = name;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(`已复制球员名：${name}`);
  }

  function attrClass(val, inverse = false) {
    const n = Number(val);
    if (Number.isNaN(n)) return 'attr-avg';
    if (inverse) {
      if (n <= 5) return 'attr-elite';
      if (n <= 9) return 'attr-good';
      if (n <= 13) return 'attr-avg';
      return 'attr-low';
    }
    if (n >= 16) return 'attr-elite';
    if (n >= 13) return 'attr-good';
    if (n >= 10) return 'attr-avg';
    return 'attr-low';
  }

  function fmtDeltaChip(delta, compact = false) {
    const n = Number(delta);
    if (!n) return '';
    const cls = n > 0 ? 'delta-up' : 'delta-down';
    const sign = n > 0 ? `+${n}` : String(n);
    return compact
      ? `<span class="pos-delta ${cls}">${sign}</span>`
      : `<span class="delta-chip ${cls}">${sign}</span>`;
  }

  function getMultiSlotMap() {
    const { tactics } = getData();
    const map = new Map();
    for (const slot of tactics.slots || []) {
      for (const p of slot.players || []) {
        if (p.isTarget) continue;
        const k = fold(cleanName(p.name));
        if (!map.has(k)) map.set(k, []);
        map.get(k).push({ id: slot.id, pos: slot.pos });
      }
    }
    return map;
  }

  function isContractSoon(contractStr) {
    const yearMatch = String(contractStr || '').match(/\d{4}/);
    if (!yearMatch) return false;
    const endYear = Number(yearMatch[0]);
    const gameDate = getData().meta?.inGameDate || '';
    const curYear = gameDate ? Number(gameDate.slice(0, 4)) : 2025;
    return endYear <= curYear + 1;
  }

  function updateCompareBadge() {
    const btn = document.getElementById('btn-open-compare');
    const cnt = document.getElementById('compare-count');
    if (!btn || !cnt) return;
    cnt.textContent = String(state.compareUids.length);
    btn.classList.toggle('has-items', state.compareUids.length > 0);
  }

  function toggleCompareUid(uid) {
    if (!uid) {
      showToast('未找到该球员的完整属性数据，请先同步存档');
      return;
    }
    const id = String(uid);
    const idx = state.compareUids.indexOf(id);
    if (idx !== -1) {
      state.compareUids.splice(idx, 1);
      updateCompareBadge();
      renderAll();
      if (state.drawerOpen && state.drawerMode === 'compare') renderDrawer();
      return;
    }
    if (state.compareUids.length >= 2) state.compareUids.shift();
    state.compareUids.push(id);
    updateCompareBadge();
    renderAll();
    if (state.compareUids.length === 2) {
      openDrawer('compare');
    } else {
      const p = getProfiles().profiles[id];
      showToast(`已加入对比 (1/2)：${p ? p.name : id}，再选 1 人即刻对比`);
    }
  }

  function openProfileDrawer(ref) {
    const p = findProfile(ref);
    if (!p) {
      showToast('暂无该球员的详细属性，请先运行同步存档');
      return;
    }
    state.activeProfileUid = String(p.uid);
    openDrawer('profile');
  }

  function compareTargetWithStarter(target) {
    const tp = findProfile(target);
    if (!tp) {
      showToast('未找到该候选人的存档属性数据');
      return;
    }
    const { tactics } = getData();
    const targetSlots = target.targetSlots || [target.primaryPos];
    const matchedSlot = (tactics.slots || []).find((s) => targetSlots.includes(s.pos));
    const starter = matchedSlot ? (matchedSlot.players || []).find((p) => !p.isTarget) : null;
    const sp = starter ? findProfile(starter) : null;

    state.compareUids = sp ? [String(sp.uid), String(tp.uid)] : [String(tp.uid)];
    updateCompareBadge();
    openDrawer('compare');
  }

  function openDrawer(mode = 'profile') {
    state.drawerOpen = true;
    state.drawerMode = mode;
    document.getElementById('drawer-backdrop').classList.add('open');
    const drawer = document.getElementById('player-drawer');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.querySelectorAll('.drawer-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.dmode === mode);
    });
    renderDrawer();
  }

  function closeDrawer() {
    state.drawerOpen = false;
    document.getElementById('drawer-backdrop').classList.remove('open');
    const drawer = document.getElementById('player-drawer');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function renderHeader() {
    const { meta, tactics, targets, mentoring } = getData();
    const prof = getProfiles();
    document.getElementById('club-badge').textContent = meta.shortCode || 'FM';
    document.getElementById('club-name').textContent = meta.clubName || 'FM24 助教看板';
    document.getElementById('formation-pill').textContent = tactics.formation || '未设置阵型';
    document.getElementById('pitch-title').textContent = `${tactics.formation || ''} · ${tactics.style || '阵容规划'}`;
    document.getElementById('targets-count').textContent = String((targets || []).length);
    const mentoringCountEl = document.getElementById('mentoring-count');
    if (mentoringCountEl) mentoringCountEl.textContent = `${((mentoring && mentoring.groups) || []).length}组`;
    const growthCountEl = document.getElementById('growth-count');
    if (growthCountEl) growthCountEl.textContent = String((prof.growth?.rows || []).length);

    const metaItems = [
      meta.inGameDate ? `游戏日期：${meta.inGameDate}` : null,
      meta.bestXiAvgCa ? `最佳11人均值 CA：${meta.bestXiAvgCa}` : null,
      meta.reputation ? `声望：${meta.reputation}` : null,
      meta.updatedAt ? `规划更新：${meta.updatedAt}` : null,
    ].filter(Boolean);

    document.getElementById('club-meta').innerHTML = metaItems
      .map((item) => `<span>${esc(item)}</span>`)
      .join('');
    updateCompareBadge();
  }

  function renderPitch() {
    const { tactics } = getData();
    const slots = tactics.slots || [];
    if (!slots.length) return;

    if (!state.selectedSlotId || !slots.some((s) => s.id === state.selectedSlotId)) {
      state.selectedSlotId = slots[0].id;
    }

    const nodesEl = document.getElementById('pitch-nodes');
    nodesEl.innerHTML = slots
      .map((slot) => {
        const starter = (slot.players || []).find((p) => !p.isTarget) || (slot.players || [])[0];
        const status = STATUS_META[slot.status] || STATUS_META.warn;
        const selected = slot.id === state.selectedSlotId ? 'selected' : '';
        const deltaHtml = starter && starter.caDelta ? fmtDeltaChip(starter.caDelta, true) : '';
        return `
          <button
            type="button"
            class="pos-node ${selected}"
            data-slot-id="${esc(slot.id)}"
            style="left: ${slot.x}%; top: ${slot.y}%;"
            title="点击查看 ${esc(slot.label)} 顺位排序"
          >
            <div class="pos-node-top">
              <span class="pos-code">${esc(slot.pos)}</span>
              <span class="pos-node-top-right">
                ${deltaHtml}
                <span class="pos-status-dot ${status.dot}" title="${status.label}"></span>
              </span>
            </div>
            <div class="pos-player-name">${esc(starter ? starter.name : '空缺')}</div>
            <div class="pos-node-bottom">
              <span class="pos-role-short">${esc(slot.roleShort || slot.role)}</span>
              <span class="pos-ca">${starter ? `${starter.ca}/${starter.pa}` : '--'}</span>
            </div>
          </button>
        `;
      })
      .join('');

    nodesEl.querySelectorAll('.pos-node').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedSlotId = btn.dataset.slotId;
        renderPitch();
        renderDepthPanel();
      });
    });

    const notesEl = document.getElementById('tactics-notes');
    notesEl.innerHTML = (tactics.notes || [])
      .map((note) => `<li>${esc(note)}</li>`)
      .join('');
  }

  function highlightPitchSlots(slotIds) {
    const idSet = new Set(slotIds || []);
    document.querySelectorAll('#pitch-nodes .pos-node').forEach((el) => {
      el.classList.toggle('multi-highlight', idSet.has(el.dataset.slotId));
    });
  }

  function renderDepthPanel() {
    const { tactics } = getData();
    const slots = tactics.slots || [];
    const slot = slots.find((s) => s.id === state.selectedSlotId) || slots[0];
    if (!slot) return;

    const status = STATUS_META[slot.status] || STATUS_META.warn;
    const multiMap = getMultiSlotMap();

    document.getElementById('depth-header').innerHTML = `
      <div class="depth-title-row">
        <div class="depth-pos-name">
          <span>${esc(slot.label)}</span>
          <span class="pos-code">${esc(slot.pos)}</span>
        </div>
        <span class="status-badge ${status.cls}">
          <i class="dot ${status.dot}"></i>${status.label}
        </span>
      </div>
      <div class="depth-role-label">战术职责：${esc(slot.role)}</div>
      <div class="depth-summary">${esc(slot.summary || '')}</div>
    `;

    const listEl = document.getElementById('depth-list');
    let squadRank = 0;
    listEl.innerHTML = (slot.players || [])
      .map((p) => {
        const isTarget = Boolean(p.isTarget);
        if (!isTarget) squadRank += 1;
        const rankLabel = isTarget ? '引' : String(squadRank);
        const rankCls = isTarget ? 'rank-target' : squadRank === 1 ? 'rank-1' : '';
        const prof = findProfile(p);
        const uid = prof ? String(prof.uid) : (p.uid ? String(p.uid) : '');
        const inCompare = uid && state.compareUids.includes(uid);

        const coveredSlots = !isTarget ? (multiMap.get(fold(cleanName(p.name))) || []) : [];
        const isMulti = coveredSlots.length >= 2;
        const multiTag = isMulti
          ? `<span class="tag tag-multi" title="同时覆盖：${coveredSlots.map((s) => s.pos).join(' / ')}">兼任${coveredSlots.length}位</span>`
          : '';

        const tagsHtml = (p.tags || [])
          .map((t) => `<span class="tag ${TAG_CLASS[t] || ''}">${esc(t)}</span>`)
          .join('') + multiTag;

        const contractSoon = !isTarget && isContractSoon(p.contract);
        const contractHtml = p.contract
          ? `<span class="${contractSoon ? 'meta-warn' : ''}">合同至 ${esc(p.contract)}${contractSoon ? ' ⚠' : ''}</span>`
          : '';
        const metaParts = [
          p.age != null ? `<span>${p.age}岁</span>` : '',
          p.natPos ? `<span>擅长 ${esc(p.natPos)}</span>` : '',
          p.wage ? `<span>周薪 ${esc(p.wage)}</span>` : '',
          contractHtml,
        ].filter(Boolean);

        return `
          <div class="depth-row ${isTarget ? 'is-target' : ''}"
               ${isTarget && p.targetId ? `data-jump-target="${esc(p.targetId)}"` : ''}
               ${isMulti ? `data-multi-slots="${esc(coveredSlots.map((s) => s.id).join(','))}"` : ''}>
            <div class="rank-num ${rankCls}">${rankLabel}</div>
            <div>
              <div class="depth-player-head">
                <span class="depth-player-name clickable-name" data-open-profile="${esc(uid || p.name)}" title="点击查看完整属性">${esc(p.name)}</span>
                ${fmtDeltaChip(p.caDelta)}
                ${tagsHtml}
              </div>
              <div class="depth-player-meta">${metaParts.join('')}</div>
              ${p.note ? `<div class="depth-player-note">${esc(p.note)}</div>` : ''}
            </div>
            <div class="ca-pa-box">
              <div class="ca-pa-val">${esc(p.ca)} <span>/ ${esc(p.pa)}</span></div>
              <div class="ca-pa-sub">${isTarget ? '点击查看推荐 ↗' : (p.roleFit ? `职责评分 ${p.roleFit}` : 'CA / PA')}</div>
              <div class="row-actions">
                <button type="button" class="icon-btn" data-copy-name="${esc(p.name)}" title="复制球员名到游戏搜索框">复制</button>
                ${uid ? `<button type="button" class="icon-btn ${inCompare ? 'active' : ''}" data-toggle-compare="${esc(uid)}" title="加入双人对比">${inCompare ? '✓对比' : '+对比'}</button>` : ''}
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-multi-slots]').forEach((row) => {
      const ids = row.dataset.multiSlots.split(',').filter(Boolean);
      row.addEventListener('mouseenter', () => highlightPitchSlots(ids));
      row.addEventListener('mouseleave', () => highlightPitchSlots([]));
    });

    listEl.querySelectorAll('[data-jump-target]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('button') || e.target.closest('[data-open-profile]')) return;
        jumpToTarget(row.dataset.jumpTarget);
      });
    });

    const stripEl = document.getElementById('slot-strip');
    stripEl.innerHTML = slots
      .map((s) => {
        const st = STATUS_META[s.status] || STATUS_META.warn;
        const active = s.id === slot.id ? 'active' : '';
        return `
          <button type="button" class="slot-chip ${active}" data-slot-id="${esc(s.id)}">
            <i class="dot ${st.dot}"></i>${esc(s.pos)}
          </button>
        `;
      })
      .join('');

    stripEl.querySelectorAll('.slot-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedSlotId = btn.dataset.slotId;
        renderPitch();
        renderDepthPanel();
      });
    });
  }

  function renderPosFilters() {
    const { targets } = getData();
    const posSet = new Set();
    (targets || []).forEach((t) => {
      (t.targetSlots || [t.primaryPos]).forEach((pos) => {
        if (pos) posSet.add(pos);
      });
    });
    const positions = ['ALL', ...Array.from(posSet)];

    const container = document.getElementById('pos-filters');
    container.innerHTML = `<span class="filter-label">目标位置：</span>` + positions
      .map((pos) => `
        <button type="button" class="filter-pill ${state.targetPosFilter === pos ? 'active' : ''}" data-pos="${esc(pos)}">
          ${pos === 'ALL' ? '全部' : esc(pos)}
        </button>
      `)
      .join('');

    container.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.targetPosFilter = btn.dataset.pos;
        renderPosFilters();
        renderTargets();
      });
    });
  }

  function renderTargets() {
    const { targets } = getData();
    const q = state.targetSearch.trim().toLowerCase();

    let rows = (targets || []).filter((t) => {
      if (state.targetPosFilter !== 'ALL') {
        const slots = t.targetSlots || [t.primaryPos];
        if (!slots.includes(state.targetPosFilter)) return false;
      }
      if (state.targetPriorityFilter !== 'ALL' && t.priority !== state.targetPriorityFilter) return false;
      const trackStatus = state.tracks[t.id] || 'watching';
      if (state.targetTrackFilter !== 'ALL' && trackStatus !== state.targetTrackFilter) return false;
      if (q) {
        const hay = `${t.name} ${t.club} ${t.positions} ${t.comment} ${(t.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    rows = [...rows].sort((a, b) => {
      if (state.targetSort === 'ca') return (b.ca || 0) - (a.ca || 0);
      if (state.targetSort === 'pa') return (b.pa || 0) - (a.pa || 0);
      if (state.targetSort === 'age') return (a.age || 99) - (b.age || 99);
      const ra = (PRIORITY_META[a.priority] || { rank: 9 }).rank;
      const rb = (PRIORITY_META[b.priority] || { rank: 9 }).rank;
      return ra - rb || (b.ca || 0) - (a.ca || 0);
    });

    const grid = document.getElementById('targets-grid');
    if (!rows.length) {
      grid.innerHTML = `<div class="empty-state">当前筛选条件下没有候选球员，试试切换位置、跟进状态或清空搜索词。</div>`;
      return;
    }

    grid.innerHTML = rows
      .map((t) => {
        const prio = PRIORITY_META[t.priority] || PRIORITY_META.B;
        const track = state.tracks[t.id] || 'watching';
        const trackMeta = TRACK_META[track] || TRACK_META.watching;
        const prof = findProfile(t);
        const uid = prof ? String(prof.uid) : (t.uid ? String(t.uid) : '');
        const attrsHtml = (t.keyAttributes || [])
          .map((a) => `
            <span class="attr-pill">
              <span class="attr-label">${esc(a.name)}</span>
              <span class="attr-val ${attrClass(a.value, a.inverse)}">${esc(a.value)}</span>
            </span>
          `)
          .join('');

        const highlightCls = state.highlightTargetId === t.id ? 'highlight' : '';
        const stateCls = track === 'dropped' ? 'is-dropped' : track === 'signed' ? 'is-signed' : '';

        return `
          <article class="target-card ${highlightCls} ${stateCls}" id="target-${esc(t.id)}">
            <div class="target-head">
              <div>
                <div class="target-name-row">
                  <span class="target-name clickable-name" data-open-profile="${esc(uid || t.name)}" title="点击查看完整属性">${esc(t.name)}</span>
                  <span class="priority-badge ${prio.cls}">${prio.label}</span>
                  ${fmtDeltaChip(t.caDelta)}
                </div>
                <div class="target-sub">
                  <span>位置：<strong>${esc(t.positions)}</strong></span>
                  <span>年龄：<strong>${esc(t.age)}岁</strong></span>
                  <span>现效力：<strong>${esc(t.club)}</strong></span>
                </div>
              </div>
              <div class="target-capa">
                <div class="target-capa-num">${esc(t.ca)} / ${esc(t.pa)}</div>
                <div class="target-capa-label">CA / PA</div>
              </div>
            </div>

            <div class="target-actions-row">
              <select class="track-select ${trackMeta.cls}" data-track-id="${esc(t.id)}" aria-label="跟进状态">
                ${Object.entries(TRACK_META).map(([k, v]) => `<option value="${k}" ${track === k ? 'selected' : ''}>${v.label}</option>`).join('')}
              </select>
              <div class="target-action-btns">
                <button type="button" class="icon-btn" data-copy-name="${esc(t.name)}" title="复制纯净姓名到 FM 搜索框">📋 复制名</button>
                ${uid ? `<button type="button" class="icon-btn" data-open-profile="${esc(uid)}">完整属性</button>` : ''}
                ${uid ? `<button type="button" class="icon-btn" data-compare-starter="${esc(t.id)}">⇄ 对比现主力</button>` : ''}
              </div>
            </div>

            <div class="deal-box">
              <div>
                <div class="deal-item-label">建议转会费范围</div>
                <div class="deal-item-val fee">${esc(t.recommendedFee)}</div>
                <div class="deal-item-ref">存档估价：${esc(t.marketValue || '未知')}</div>
              </div>
              <div>
                <div class="deal-item-label">建议周薪范围</div>
                <div class="deal-item-val wage">${esc(t.recommendedWage)}</div>
                <div class="deal-item-ref">现周薪：${esc(t.currentWage || '未知')} · 合同：${esc(t.contractEnd || '未知')}</div>
              </div>
            </div>

            <div class="attrs-wrap">${attrsHtml}</div>
            <div class="target-comment">${esc(t.comment)}</div>

            <div class="target-footer">
              <span>${t.foot ? `惯用脚：${esc(t.foot)}` : ''}${t.height ? ` · 身高 ${esc(t.height)}` : ''}</span>
              <span>${t.hiddenNote ? esc(t.hiddenNote) : ''}</span>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-track-id]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        state.tracks[sel.dataset.trackId] = e.target.value;
        saveTracks();
        renderTargets();
      });
    });

    grid.querySelectorAll('[data-compare-starter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = (getData().targets || []).find((x) => x.id === btn.dataset.compareStarter);
        if (target) compareTargetWithStarter(target);
      });
    });
  }

  function renderMentoring() {
    const { mentoring } = getData();
    const bannerEl = document.getElementById('mentoring-banner');
    const gridEl = document.getElementById('mentoring-grid');
    const avoidEl = document.getElementById('mentoring-avoid');
    if (!bannerEl || !gridEl || !avoidEl) return;

    const rules = (mentoring && mentoring.rules) || [];
    const groups = (mentoring && mentoring.groups) || [];
    const avoid = (mentoring && mentoring.avoid) || [];

    bannerEl.innerHTML = `
      <div class="mentoring-banner-title">FM24 辅导小组（Mentoring）实操铁律</div>
      <ul class="mentoring-rules">
        ${rules.map((r) => `<li>${esc(r)}</li>`).join('')}
      </ul>
    `;

    if (!groups.length) {
      gridEl.innerHTML = `<div class="empty-state">暂未配置辅导小组方案。</div>`;
    } else {
      gridEl.innerHTML = groups
        .map((g) => {
          const membersHtml = (g.members || [])
            .map((m) => {
              const isMentor = m.role === '主导师';
              const badgeCls = isMentor
                ? 'role-badge-mentor'
                : m.role === '副导师'
                  ? 'role-badge-sub'
                  : 'role-badge-mentee';
              const prof = findProfile(m);
              const uid = prof ? String(prof.uid) : (m.uid ? String(m.uid) : '');
              const traitsHtml = (m.traits || [])
                .map((tr) => `
                  <span class="attr-pill">
                    <span class="attr-label">${esc(tr.name)}</span>
                    <span class="attr-val ${attrClass(tr.value, tr.inverse)}">${esc(tr.value)}</span>
                    ${tr.delta ? fmtDeltaChip(tr.delta) : ''}
                  </span>
                `)
                .join('');
              return `
                <div class="mentor-member ${isMentor ? 'is-mentor' : ''}">
                  <div class="mentor-member-top">
                    <div class="mentor-member-left">
                      <span class="mentor-member-name clickable-name" data-open-profile="${esc(uid || m.name)}">${esc(m.name)}</span>
                      <span class="${badgeCls}">${esc(m.role)}</span>
                      <button type="button" class="icon-btn" data-copy-name="${esc(m.name)}" title="复制球员名">复制</button>
                    </div>
                    <span class="mentor-member-meta">${esc(m.meta || '')}</span>
                  </div>
                  <div class="mentor-traits">${traitsHtml}</div>
                  ${m.note ? `<div class="mentor-member-note">${esc(m.note)}</div>` : ''}
                </div>
              `;
            })
            .join('');

          return `
            <article class="mentor-card">
              <div class="mentor-card-head">
                <div>
                  <div class="mentor-group-name">${esc(g.name)}</div>
                  <div class="mentor-group-goal">${esc(g.goal || '')}</div>
                </div>
                <span class="mentor-group-badge">${esc(g.unit || '')}</span>
              </div>
              <div class="mentor-members">${membersHtml}</div>
              ${g.tip ? `<div class="mentor-card-foot">💡 ${esc(g.tip)}</div>` : ''}
            </article>
          `;
        })
        .join('');
    }

    if (avoid.length) {
      avoidEl.style.display = 'block';
      avoidEl.innerHTML = `
        <div class="avoid-title">⚠ 辅导黑名单（绝对不要放进导师席，避免带坏小妖隐藏性格）</div>
        <div class="avoid-list">
          ${avoid.map((a) => `<div class="avoid-item"><strong>${esc(a.name)}</strong>：${esc(a.reason)}</div>`).join('')}
        </div>
      `;
    } else {
      avoidEl.style.display = 'none';
    }
  }

  function renderGrowthView() {
    const prof = getProfiles();
    const growth = prof.growth || { rows: [] };
    const alerts = prof.squadAlerts || { expiringSoon: [], loansEnding: [], totalWeeklyWageEur: 0, squadSize: 0 };
    const rows = growth.rows || [];

    const upCount = rows.filter((r) => r.caDiff > 0).length;
    const netCa = rows.reduce((s, r) => s + (r.caDiff || 0), 0);
    const loanCount = rows.filter((r) => r.loanedOut).length;

    const snapshots = (prof.snapshots || []).filter((s) => s.inGameDate && (!prof.inGameDate || s.inGameDate < prof.inGameDate));
    const saves = (prof.availableSaves || []).filter((s) => s.name !== prof.saveName);

    const curMs = prof.inGameDate ? new Date(prof.inGameDate).getTime() : Date.now();
    const daysAgo = (d) => Math.max(1, Math.round((curMs - new Date(d).getTime()) / (24 * 3600 * 1000)));
    const pickClosestDays = (targetDays) => {
      if (!snapshots.length) return null;
      return snapshots.reduce((best, s) => {
        const diff = Math.abs(daysAgo(s.inGameDate) - targetDays);
        const bestDiff = Math.abs(daysAgo(best.inGameDate) - targetDays);
        return diff < bestDiff ? s : best;
      }, snapshots[0]);
    };

    const currentBaselineVal = state.selectedPrevSave
      || (growth.source === 'snapshot' && growth.baselineId ? `snap:${growth.baselineId}` : '')
      || (growth.source === 'save_diff' && growth.baselineId ? `save:${growth.baselineId}` : '');

    const snapOptions = snapshots
      .map((s) => {
        const val = `snap:${s.id}`;
        return `<option value="${esc(val)}" ${currentBaselineVal === val ? 'selected' : ''}>${esc(s.inGameDate)}（${daysAgo(s.inGameDate)}天前 · ${s.playerCount}人）</option>`;
      })
      .join('');

    const saveOptions = saves
      .map((s) => {
        const val = `save:${s.name}`;
        return `<option value="${esc(val)}" ${currentBaselineVal === val ? 'selected' : ''}>${esc(s.name)} (${s.sizeMb}MB)</option>`;
      })
      .join('');

    const quickBtns = [];
    if (snapshots.length >= 1) {
      const latestSnap = snapshots[0];
      const oldestSnap = snapshots[snapshots.length - 1];
      const monthSnap = pickClosestDays(30);
      const quarterSnap = pickClosestDays(90);
      const added = new Set();
      const pushQuick = (label, snap) => {
        if (!snap || added.has(snap.id)) return;
        added.add(snap.id);
        const active = growth.source === 'snapshot' && growth.baselineId === snap.id ? 'active' : '';
        quickBtns.push(`<button type="button" class="filter-pill ${active}" data-quick-snap="${esc(snap.id)}" title="对比 ${esc(snap.inGameDate)}（${daysAgo(snap.inGameDate)}天前）">${label}</button>`);
      };
      pushQuick(`最近 (${daysAgo(latestSnap.inGameDate)}天)`, latestSnap);
      if (daysAgo(monthSnap.inGameDate) >= 20) pushQuick(`1月前 (${daysAgo(monthSnap.inGameDate)}天)`, monthSnap);
      if (daysAgo(quarterSnap.inGameDate) >= 60) pushQuick(`3月前 (${daysAgo(quarterSnap.inGameDate)}天)`, quarterSnap);
      if (oldestSnap.id !== latestSnap.id) pushQuick(`最早 (${oldestSnap.inGameDate.slice(5)})`, oldestSnap);
    }

    const barEl = document.getElementById('growth-summary-bar');
    barEl.innerHTML = `
      <div class="growth-kpi-group">
        <div class="growth-kpi">
          <span class="growth-kpi-label">本地历史快照</span>
          <span class="growth-kpi-val">${(prof.snapshots || []).length} 个节点</span>
        </div>
        <div class="growth-kpi">
          <span class="growth-kpi-label">成长变化人数</span>
          <span class="growth-kpi-val">${rows.length} 人（${upCount} 人上涨）</span>
        </div>
        <div class="growth-kpi">
          <span class="growth-kpi-label">全队 CA 净变化</span>
          <span class="growth-kpi-val ${netCa >= 0 ? 'up' : ''}">${netCa >= 0 ? '+' : ''}${netCa}</span>
        </div>
        <div class="growth-kpi">
          <span class="growth-kpi-label">12个月内合同/租借预警</span>
          <span class="growth-kpi-val warn">${(alerts.expiringSoon?.length || 0) + (alerts.loansEnding?.length || 0)} 项</span>
        </div>
      </div>
      <div class="save-diff-controls">
        ${quickBtns.length ? `<div class="filter-group">${quickBtns.join('')}</div>` : ''}
        <select class="sort-select" id="prev-baseline-select" aria-label="选择对比基准">
          <option value="">自动选择对比基准</option>
          ${snapOptions ? `<optgroup label="📦 本地历史快照（毫秒切换）">${snapOptions}</optgroup>` : ''}
          ${saveOptions ? `<optgroup label="💾 游戏 .fm 存档（对比并归档）">${saveOptions}</optgroup>` : ''}
        </select>
        <button type="button" class="btn-reload" id="btn-run-diff">对比</button>
        <button type="button" class="btn-compare" id="btn-import-saves" title="把电脑里现有的不同日期 .fm 存档全部抽成轻量快照存入 planner/snapshots/">📥 归档现有.fm</button>
      </div>
    `;

    const prevSel = document.getElementById('prev-baseline-select');
    if (prevSel) {
      prevSel.addEventListener('change', (e) => { state.selectedPrevSave = e.target.value; });
    }
    const diffBtn = document.getElementById('btn-run-diff');
    if (diffBtn) {
      diffBtn.addEventListener('click', () => runBaselineCompare(state.selectedPrevSave));
    }
    const importBtn = document.getElementById('btn-import-saves');
    if (importBtn) {
      importBtn.addEventListener('click', () => triggerImportSaves());
    }
    barEl.querySelectorAll('[data-quick-snap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = `snap:${btn.dataset.quickSnap}`;
        state.selectedPrevSave = val;
        runBaselineCompare(val);
      });
    });

    const rangeLabel = document.getElementById('growth-range-label');
    if (rangeLabel) {
      rangeLabel.textContent = growth.oldDate && growth.newDate
        ? `${growth.oldDate} → ${growth.newDate}`
        : (growth.oldSaveName ? `对比 ${growth.oldSaveName}` : '暂无对比记录');
    }

    const filtered = rows.filter((r) => {
      if (state.growthFilter === 'up') return r.caDiff > 0;
      if (state.growthFilter === 'down') return r.caDiff < 0;
      if (state.growthFilter === 'loan') return r.loanedOut;
      return true;
    });

    const listEl = document.getElementById('growth-list');
    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-state">当前条件下暂无成长变化记录。推进游戏并保存新存档后，点右上角「⚡ 同步存档」即可自动生成。</div>`;
    } else {
      listEl.innerHTML = filtered.map((r) => {
        const pct = r.pa > 0 ? Math.min(100, Math.round((r.newCa / r.pa) * 100)) : 100;
        const changesHtml = (r.changes || []).map((c) => {
          const isInv = INVERSE_ATTRS.has(c.key);
          const good = isInv ? c.diff < 0 : c.diff > 0;
          const sign = c.diff > 0 ? `+${c.diff}` : String(c.diff);
          return `
            <span class="attr-pill">
              <span class="attr-label">${esc(ATTR_CN[c.key] || c.key)}</span>
              <span class="attr-val ${good ? 'attr-elite' : 'attr-low'}">${c.to} (${sign})</span>
            </span>
          `;
        }).join('');
        return `
          <div class="growth-row">
            <div class="growth-row-top">
              <div class="growth-row-left">
                <span class="depth-player-name clickable-name" data-open-profile="${esc(r.uid)}">${esc(r.name)}</span>
                <span class="pos-code">${esc(r.best)}</span>
                <span class="sub-badge">${r.age != null ? `${r.age}岁` : '?'}</span>
                ${r.loanedOut ? `<span class="tag tag-youth">外租 · ${esc(r.club || '?')}</span>` : ''}
              </div>
              <div class="growth-ca-box">
                <span class="growth-ca-text">${r.oldCa} → ${r.newCa} / ${r.pa}</span>
                ${fmtDeltaChip(r.caDiff)}
                <button type="button" class="icon-btn" data-copy-name="${esc(r.name)}">复制</button>
              </div>
            </div>
            <div class="pa-bar-wrap">
              <span>潜力兑现 ${pct}%（距上限 ${Math.max(0, r.pa - r.newCa)} CA）</span>
              <div class="pa-bar-track"><div class="pa-bar-fill" style="width:${pct}%"></div></div>
            </div>
            ${changesHtml ? `<div class="growth-changes-wrap">${changesHtml}</div>` : ''}
          </div>
        `;
      }).join('');
    }

    const wageLabel = document.getElementById('wage-summary-label');
    if (wageLabel) {
      const weekly = alerts.totalWeeklyWageEur || 0;
      const wageText = weekly >= 1000 ? `€${(weekly / 1000).toFixed(1)}k/周` : `€${weekly}/周`;
      wageLabel.textContent = `${alerts.squadSize || 0} 人 · 估算周薪 ${wageText}`;
    }

    const alertsEl = document.getElementById('alerts-wrap');
    const exp = alerts.expiringSoon || [];
    const loans = alerts.loansEnding || [];
    alertsEl.innerHTML = `
      <div>
        <div class="alert-section-title">
          <span>🔴 12个月内合同到期（${exp.length} 人）</span>
        </div>
        ${exp.length ? exp.map((p) => `
          <div class="alert-item urgent">
            <div>
              <span class="depth-player-name clickable-name" data-open-profile="${esc(p.uid)}">${esc(p.name)}</span>
              <span class="pos-code">${esc(p.best)}</span>
              ${p.loanedOut ? '<span class="tag tag-youth">外租中</span>' : ''}
              <div class="alert-meta">${p.age ?? '?'}岁 · CA ${p.ca}/${p.pa} · 周薪 ${esc(p.wageEur)}</div>
            </div>
            <div style="text-align:right">
              <div class="meta-warn" style="font-size:12px">${esc(p.contractEnd)}</div>
              <button type="button" class="icon-btn" data-copy-name="${esc(p.name)}" style="margin-top:4px">复制</button>
            </div>
          </div>
        `).join('') : '<div class="sub-badge">暂无 12 个月内合同到期球员</div>'}
      </div>
      <div>
        <div class="alert-section-title">
          <span>🟡 租借加盟 / 外租练级到期（${loans.length} 人）</span>
        </div>
        ${loans.length ? loans.map((p) => `
          <div class="alert-item loan">
            <div>
              <span class="depth-player-name clickable-name" data-open-profile="${esc(p.uid)}">${esc(p.name)}</span>
              <span class="tag ${p.type === '租借加盟' ? 'tag-target' : 'tag-youth'}">${esc(p.type)}</span>
              <div class="alert-meta">${p.age ?? '?'}岁 · ${esc(p.best)} · CA ${p.ca}/${p.pa} · ${esc(p.club)}</div>
            </div>
            <div style="text-align:right">
              <div style="font-size:12px;color:var(--amber);font-weight:700">${esc(p.until)}</div>
              ${p.type === '租借加盟' && p.parentContractEnd ? `<div class="alert-meta">母队合同 ${esc(p.parentContractEnd.slice(0, 7))}</div>` : ''}
            </div>
          </div>
        `).join('') : '<div class="sub-badge">暂无近期到期的租借合同</div>'}
      </div>
    `;
  }

  function renderAttrColumn(title, keys, attrs) {
    return `
      <div class="attr-col">
        <div class="attr-col-title">${title}</div>
        ${keys.map((k) => {
          const val = attrs?.[k];
          return `
            <div class="attr-row">
              <span class="attr-row-name">${esc(ATTR_CN[k] || k)}</span>
              <span class="attr-val ${attrClass(val, INVERSE_ATTRS.has(k))}">${val ?? '-'}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderProfileDrawerBody() {
    const db = getProfiles();
    const p = db.profiles[state.activeProfileUid];
    if (!p) {
      return `<div class="empty-state">请点击任意球员查看完整属性详情。</div>`;
    }
    const inCompare = state.compareUids.includes(String(p.uid));
    const isGk = p.best === 'GK';
    const posPills = Object.entries(p.positions || {})
      .map(([pos, v]) => `<span class="attr-pill"><span class="attr-label">${esc(pos)}</span><span class="attr-val ${attrClass(v)}">${v}</span></span>`)
      .join('');
    const rolePills = (p.topRoles || [])
      .map((r) => `<span class="attr-pill"><span class="attr-label">${esc(ROLE_CN[r.role] || r.role)} (${esc(r.role)})</span><span class="attr-val ${attrClass(r.score)}">${r.score.toFixed(1)}</span></span>`)
      .join('');
    const hiddenPills = ATTR_GROUPS.hidden
      .map((k) => `<span class="attr-pill"><span class="attr-label">${esc(ATTR_CN[k])}</span><span class="attr-val ${attrClass(p.attributes?.[k], INVERSE_ATTRS.has(k))}">${p.attributes?.[k] ?? '-'}</span></span>`)
      .join('');
    const persPills = p.personality
      ? ATTR_GROUPS.personality
        .map((k) => `<span class="attr-pill"><span class="attr-label">${esc(ATTR_CN[k])}</span><span class="attr-val ${attrClass(p.personality?.[k], INVERSE_ATTRS.has(k))}">${p.personality?.[k] ?? '-'}</span></span>`)
        .join('')
      : '<span class="sub-badge">无隐藏性格数据</span>';

    return `
      <div class="profile-hero">
        <div class="profile-hero-top">
          <div>
            <div class="profile-name">
              <span>${esc(p.name)}</span>
              <span class="pos-code">${esc(p.best)}</span>
              <button type="button" class="icon-btn" data-copy-name="${esc(p.name)}">📋 复制名</button>
              <button type="button" class="icon-btn ${inCompare ? 'active' : ''}" data-toggle-compare="${esc(p.uid)}">${inCompare ? '✓ 已在对比' : '+ 加入对比'}</button>
            </div>
            <div class="profile-sub">
              <span>${p.age ?? '?'}岁${p.nation ? ` · ${esc(p.nation)}` : ''}${p.height ? ` · ${p.height}cm` : ''}${p.foot ? ` · ${esc(p.foot)}脚` : ''}</span>
              <span>俱乐部：<strong>${esc(p.club || '未知')}</strong>${p.loanFrom ? `（租借自 ${esc(p.loanFrom.club || '?')} 至 ${esc(p.loanFrom.until || '?')}）` : ''}</span>
            </div>
            <div class="profile-sub">
              <span>估价：<strong>${esc(p.valueEur)}</strong></span>
              <span>周薪：<strong>${esc(p.wageEur)}</strong></span>
              <span>合同至：<strong>${esc(p.contractEnd || '未知')}</strong></span>
              ${p.reputation ? `<span>声望：<strong>${p.reputation}</strong></span>` : ''}
            </div>
          </div>
          <div class="target-capa">
            <div class="target-capa-num">${p.ca} / ${p.pa}</div>
            <div class="target-capa-label">CA / PA</div>
          </div>
        </div>
      </div>

      <div class="profile-section">
        <div class="profile-section-title">最适配 FM 战术职责 Top 6</div>
        <div class="attrs-wrap">${rolePills || '<span class="sub-badge">暂无</span>'}</div>
      </div>

      <div class="profile-section">
        <div class="profile-section-title">位置熟练度</div>
        <div class="attrs-wrap">${posPills}</div>
      </div>

      <div class="profile-section">
        <div class="profile-section-title">隐藏属性（稳定 / 大赛 / 伤病倾向等）</div>
        <div class="attrs-wrap">${hiddenPills}</div>
      </div>

      <div class="profile-section">
        <div class="profile-section-title">隐藏性格（辅导关键参考）</div>
        <div class="attrs-wrap">${persPills}</div>
      </div>

      <div class="profile-section">
        <div class="profile-section-title">完整面板属性（1-20）</div>
        <div class="attr-matrix">
          ${isGk
            ? renderAttrColumn('门将技术', ATTR_GROUPS.goalkeeping, p.attributes)
            : renderAttrColumn('技术属性', ATTR_GROUPS.technical, p.attributes)}
          ${renderAttrColumn('精神属性', ATTR_GROUPS.mental, p.attributes)}
          ${renderAttrColumn('身体属性', ATTR_GROUPS.physical, p.attributes)}
        </div>
      </div>
    `;
  }

  function renderCompareSection(title, keys, getValA, getValB) {
    const rows = keys.map((k) => {
      const a = getValA(k);
      const b = getValB(k);
      const inv = INVERSE_ATTRS.has(k);
      const diff = (a != null && b != null) ? (b - a) : null;
      const aBetter = diff != null && diff !== 0 && (inv ? a < b : a > b);
      const bBetter = diff != null && diff !== 0 && (inv ? b < a : b > a);
      const diffGood = diff != null && diff !== 0 && (inv ? diff < 0 : diff > 0);
      const diffCls = diff == null || diff === 0 ? 'compare-diff-zero' : (diffGood ? 'compare-diff-pos' : 'compare-diff-neg');
      const diffStr = diff == null ? '-' : diff > 0 ? `+${diff}` : String(diff);
      return `
        <tr>
          <td>${esc(ATTR_CN[k] || ROLE_CN[k] || k)}</td>
          <td class="num ${aBetter ? 'compare-win' : bBetter ? 'compare-lose' : ''}">${a ?? '-'}</td>
          <td class="num ${bBetter ? 'compare-win' : aBetter ? 'compare-lose' : ''}">${b ?? '-'}</td>
          <td class="num ${diffCls}">${diffStr}</td>
        </tr>
      `;
    }).join('');
    return `
      <table class="compare-table">
        <thead>
          <tr><th>${esc(title)}</th><th class="num">球员 A</th><th class="num">球员 B</th><th class="num">B - A</th></tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function renderCompareDrawerBody() {
    const db = getProfiles();
    const all = Object.values(db.profiles || {}).sort((a, b) => b.ca - a.ca);
    if (!all.length) {
      return `<div class="empty-state">尚未生成本地球员属性数据，请先点击右上角「⚡ 同步存档」。</div>`;
    }

    const uidA = state.compareUids[0] || String(all[0].uid);
    const uidB = state.compareUids[1] || String((all[1] || all[0]).uid);
    const pA = db.profiles[uidA] || all[0];
    const pB = db.profiles[uidB] || all[1] || all[0];

    const optionsFor = (selectedUid) => all
      .map((p) => `<option value="${esc(p.uid)}" ${String(p.uid) === String(selectedUid) ? 'selected' : ''}>${esc(p.name)} (${esc(p.best)} · ${p.ca}/${p.pa})</option>`)
      .join('');

    const sharedRoles = [...new Set([...(pA.topRoles || []).map((r) => r.role), ...(pB.topRoles || []).map((r) => r.role)])].slice(0, 6);
    const isGk = pA.best === 'GK' || pB.best === 'GK';

    return `
      <div class="compare-pickers">
        <select class="compare-select" id="compare-select-a">${optionsFor(pA.uid)}</select>
        <div class="compare-vs">VS</div>
        <select class="compare-select" id="compare-select-b">${optionsFor(pB.uid)}</select>
      </div>

      <div class="compare-summary-grid">
        <div class="compare-player-card">
          <div class="depth-player-head">
            <span class="depth-player-name">A · ${esc(pA.name)}</span>
            <span class="pos-code">${esc(pA.best)}</span>
          </div>
          <div class="depth-player-meta">
            <span>CA ${pA.ca}/${pA.pa}</span>
            <span>${pA.age ?? '?'}岁</span>
            <span>${esc(pA.valueEur)}</span>
            <span>${esc(pA.wageEur)}</span>
          </div>
        </div>
        <div class="compare-player-card">
          <div class="depth-player-head">
            <span class="depth-player-name">B · ${esc(pB.name)}</span>
            <span class="pos-code">${esc(pB.best)}</span>
          </div>
          <div class="depth-player-meta">
            <span>CA ${pB.ca}/${pB.pa}</span>
            <span>${pB.age ?? '?'}岁</span>
            <span>${esc(pB.valueEur)}</span>
            <span>${esc(pB.wageEur)}</span>
          </div>
        </div>
      </div>

      ${sharedRoles.length ? renderCompareSection('FM 细分职责评分对比', sharedRoles, (r) => pA.roleScores?.[r] ?? null, (r) => pB.roleScores?.[r] ?? null) : ''}
      ${renderCompareSection('隐藏属性对比', ATTR_GROUPS.hidden, (k) => pA.attributes?.[k] ?? null, (k) => pB.attributes?.[k] ?? null)}
      ${renderCompareSection('隐藏性格对比', ATTR_GROUPS.personality, (k) => pA.personality?.[k] ?? null, (k) => pB.personality?.[k] ?? null)}
      ${isGk
        ? renderCompareSection('门将属性对比', ATTR_GROUPS.goalkeeping, (k) => pA.attributes?.[k] ?? null, (k) => pB.attributes?.[k] ?? null)
        : renderCompareSection('技术属性对比', ATTR_GROUPS.technical, (k) => pA.attributes?.[k] ?? null, (k) => pB.attributes?.[k] ?? null)}
      ${renderCompareSection('精神属性对比', ATTR_GROUPS.mental, (k) => pA.attributes?.[k] ?? null, (k) => pB.attributes?.[k] ?? null)}
      ${renderCompareSection('身体属性对比', ATTR_GROUPS.physical, (k) => pA.attributes?.[k] ?? null, (k) => pB.attributes?.[k] ?? null)}
    `;
  }

  function renderDrawer() {
    const body = document.getElementById('drawer-body');
    if (!body) return;
    body.innerHTML = state.drawerMode === 'compare'
      ? renderCompareDrawerBody()
      : renderProfileDrawerBody();

    const selA = document.getElementById('compare-select-a');
    const selB = document.getElementById('compare-select-b');
    if (selA && selB) {
      selA.addEventListener('change', () => {
        state.compareUids = [selA.value, selB.value];
        updateCompareBadge();
        renderDrawer();
      });
      selB.addEventListener('change', () => {
        state.compareUids = [selA.value, selB.value];
        updateCompareBadge();
        renderDrawer();
      });
    }
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${tabName}`);
    });
  }

  function jumpToTarget(targetId) {
    state.targetPosFilter = 'ALL';
    state.targetPriorityFilter = 'ALL';
    state.targetTrackFilter = 'ALL';
    state.targetSearch = '';
    document.getElementById('priority-filter').value = 'ALL';
    document.getElementById('track-filter').value = 'ALL';
    document.getElementById('search-input').value = '';
    state.highlightTargetId = targetId;
    switchTab('targets');
    renderPosFilters();
    renderTargets();
    const card = document.getElementById(`target-${targetId}`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        state.highlightTargetId = null;
        card.classList.remove('highlight');
      }, 2200);
    }
  }

  function renderAll() {
    renderHeader();
    renderPitch();
    renderDepthPanel();
    renderPosFilters();
    renderTargets();
    renderMentoring();
    renderGrowthView();
    if (state.drawerOpen) renderDrawer();
  }

  function loadScript(src) {
    return new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = `${src}?t=${Date.now()}`;
      s.onload = () => { s.remove(); resolve(true); };
      s.onerror = () => { s.remove(); resolve(false); };
      document.body.appendChild(s);
    });
  }

  async function reloadStaticScripts() {
    await Promise.all([loadScript('./data.js'), loadScript('./profiles.js')]);
    renderAll();
  }

  async function detectServerMode() {
    if (!location.protocol.startsWith('http')) return false;
    try {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (!res.ok) return false;
      const json = await res.json();
      state.serverMode = Boolean(json.ok);
      return state.serverMode;
    } catch {
      return false;
    }
  }

  async function triggerSync(opts = {}) {
    if (state.syncing) return;
    const btn = document.getElementById('btn-sync');
    state.syncing = true;
    btn.classList.add('syncing');
    btn.textContent = '⏳ 同步中...';

    try {
      if (state.serverMode || await detectServerMode()) {
        const res = await fetch('/api/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(opts),
        });
        const json = await res.json();
        if (!res.ok || !json.ok) throw new Error(json.error || '同步失败');
        await reloadStaticScripts();
        const r = json.result;
        showToast(`同步完成（${r.inGameDate || '?'}）：更新 ${r.changesCount} 项，导出 ${r.profilesCount} 名球员`);
      } else {
        await reloadStaticScripts();
        showToast('已重载本地数据（运行 node planner/server.js 可在页面内一键解析新存档）');
      }
    } catch (err) {
      showToast(`同步失败：${err.message}`);
    } finally {
      state.syncing = false;
      btn.classList.remove('syncing');
      btn.textContent = '⚡ 同步存档';
    }
  }

  async function runBaselineCompare(value) {
    if (!value) return triggerSync({});
    if (state.syncing) return;
    if (!(state.serverMode || await detectServerMode())) {
      showToast('请通过 node planner/server.js 打开看板以在页面内切换对比基准');
      return;
    }
    const isSnap = value.startsWith('snap:');
    const payload = isSnap ? { prevSnapshot: value.slice(5) } : { prevSave: value.slice(5) };
    const btn = document.getElementById('btn-run-diff');
    if (btn) btn.textContent = '对比中...';
    try {
      const res = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || '对比失败');
      await reloadStaticScripts();
      const r = json.result;
      showToast(`${json.fast ? '⚡ 毫秒切换' : '对比完成'}：${r.baselineLabel || r.oldDate}（${r.growthCount} 人有变化）`);
    } catch (err) {
      showToast(`对比失败：${err.message}`);
    } finally {
      if (btn) btn.textContent = '对比';
    }
  }

  async function triggerImportSaves() {
    if (state.syncing) return;
    if (!(state.serverMode || await detectServerMode())) {
      showToast('请运行 node planner/sync_from_save.js --import-saves 或启动 server.js');
      return;
    }
    const btn = document.getElementById('btn-import-saves');
    state.syncing = true;
    if (btn) btn.textContent = '⏳ 归档中...';
    try {
      const res = await fetch('/api/import-saves', { method: 'POST' });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || '归档失败');
      await reloadStaticScripts();
      showToast(`已归档 ${json.importedCount} 个游戏存档到本地快照库（共 ${json.result.snapshotsCount} 个节点）`);
    } catch (err) {
      showToast(`归档失败：${err.message}`);
    } finally {
      state.syncing = false;
      if (btn) btn.textContent = '📥 归档现有.fm';
    }
  }

  function bindEvents() {
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('btn-sync').addEventListener('click', () => triggerSync());
    const themeBtn = document.getElementById('btn-theme');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(cur === 'dark' ? 'light' : 'dark');
      });
    }
    document.getElementById('btn-open-compare').addEventListener('click', () => openDrawer('compare'));
    document.getElementById('drawer-close').addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);

    document.querySelectorAll('.drawer-tab').forEach((btn) => {
      btn.addEventListener('click', () => openDrawer(btn.dataset.dmode));
    });

    document.getElementById('track-filter').addEventListener('change', (e) => {
      state.targetTrackFilter = e.target.value;
      renderTargets();
    });

    document.getElementById('priority-filter').addEventListener('change', (e) => {
      state.targetPriorityFilter = e.target.value;
      renderTargets();
    });

    document.getElementById('sort-select').addEventListener('change', (e) => {
      state.targetSort = e.target.value;
      renderTargets();
    });

    document.getElementById('search-input').addEventListener('input', (e) => {
      state.targetSearch = e.target.value;
      renderTargets();
    });

    document.querySelectorAll('#growth-filters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.growthFilter = btn.dataset.gfilter;
        document.querySelectorAll('#growth-filters .filter-pill').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderGrowthView();
      });
    });

    // Global delegated clicks for copy / open-profile / toggle-compare
    document.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('[data-copy-name]');
      if (copyBtn) {
        e.stopPropagation();
        copyPlayerName(copyBtn.dataset.copyName);
        return;
      }
      const cmpBtn = e.target.closest('[data-toggle-compare]');
      if (cmpBtn) {
        e.stopPropagation();
        toggleCompareUid(cmpBtn.dataset.toggleCompare);
        return;
      }
      const profEl = e.target.closest('[data-open-profile]');
      if (profEl) {
        e.stopPropagation();
        openProfileDrawer(profEl.dataset.openProfile);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.drawerOpen) closeDrawer();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    bindEvents();
    detectServerMode();
    renderAll();
  });
})();
