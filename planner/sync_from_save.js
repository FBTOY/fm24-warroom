#!/usr/bin/env node
// Pure local sync & snapshot archive engine for FM24 Planner (0 LLM token cost).
//
// - Updates numeric stats & growth deltas in planner/data.js (preserving notes/tags).
// - Saves lightweight per-date JSON snapshots into planner/snapshots/ so growth tracking
//   works across months/seasons even after FM overwrites rolling .fm saves.
// - Generates planner/profiles.js with full attributes, hidden traits, role fits,
//   growth leaderboard and contract/loan radar.
//
// Usage:
//   node planner/sync_from_save.js
//   node planner/sync_from_save.js --prev-snapshot 2025-09-13
//   node planner/sync_from_save.js --prev-save "older-save"
//   node planner/sync_from_save.js --import-saves

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'data.js');
const PROFILES_FILE = path.join(__dirname, 'profiles.js');
const SNAPSHOTS_DIR = path.join(__dirname, 'snapshots');
const MCP_CONFIG = path.join(ROOT, '.cursor', 'mcp.json');

// Inherit FM_SAVE_DIRS from .cursor/mcp.json when not set in the shell.
if (!process.env.FM_SAVE_DIRS && fs.existsSync(MCP_CONFIG)) {
  try {
    const cfg = JSON.parse(fs.readFileSync(MCP_CONFIG, 'utf8'));
    const envDirs = cfg?.mcpServers?.['fm-open-scout']?.env?.FM_SAVE_DIRS;
    if (envDirs) process.env.FM_SAVE_DIRS = envDirs;
  } catch { /* ignore */ }
}

const scout = require(path.join(ROOT, 'fm-open-scout', 'mcp', 'scout.js'));
const { listSaves, loadSave } = require(path.join(ROOT, 'fm-open-scout', 'mcp', 'saves.js'));

function parseArgs(argv) {
  const opts = { rate: 1.17, dryRun: false, save: null, prevSave: null, prevSnapshot: null, club: null, importSaves: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--import-saves') opts.importSaves = true;
    else if (a === '--save' && argv[i + 1]) opts.save = argv[++i];
    else if (a === '--prev-save' && argv[i + 1]) opts.prevSave = argv[++i];
    else if (a === '--prev-snapshot' && argv[i + 1]) opts.prevSnapshot = argv[++i];
    else if (a === '--club' && argv[i + 1]) opts.club = argv[++i];
    else if (a === '--rate' && argv[i + 1]) opts.rate = Number(argv[++i]) || 1.17;
  }
  return opts;
}

const fmtEurMoney = (gbp, rate) => {
  if (gbp == null) return null;
  const eur = gbp * rate;
  return eur >= 1e6 ? `€${(eur / 1e6).toFixed(1)}m` : `€${Math.round(eur / 1e3)}k`;
};

const fmtEurWage = (gbp, rate) => {
  if (gbp == null) return null;
  const eur = Math.round(gbp * rate);
  return eur < 1000 ? `€${eur}/周` : `€${(eur / 1000).toFixed(eur < 10000 ? 1 : 0)}k/周`;
};

const cleanName = (s) => String(s || '').replace(/[（(].*?[）)]/g, '').trim();

const TRAIT_MAP = {
  职业: 'professionalism',
  意志: 'determination',
  意志力: 'determination',
  野心: 'ambition',
  抗压: 'pressure',
  情绪: 'temperament',
  体育: 'sportsmanship',
  体育精神: 'sportsmanship',
  争议: 'controversy',
  忠诚: 'loyalty',
  领导力: 'leadership',
  稳定: 'consistency',
  大赛: 'important_matches',
  伤病: 'injury_proneness',
  伤病倾向: 'injury_proneness',
};

function inferRole(slot) {
  const text = `${slot.role || ''} ${slot.roleShort || ''}`;
  if (/清道夫/.test(text)) return 'SK';
  if (/出球/.test(text)) return 'BPD';
  if (/内收/.test(text)) return 'IWB';
  if (/进攻型边|翼卫/.test(text)) return 'WB';
  if (/拖后组织|节拍器/.test(text)) return 'DLP';
  if (/抢球/.test(text)) return 'BWM';
  if (/锚人/.test(text)) return 'A';
  if (/全能后腰/.test(text)) return 'SV';
  if (/全能中场/.test(text)) return 'BBM';
  if (/伪边锋/.test(text)) return 'MEZ';
  if (/前场组织/.test(text)) return 'AP';
  if (/影锋/.test(text)) return 'SS';
  if (/内锋/.test(text)) return 'IF';
  if (/内切/.test(text)) return 'IW';
  if (/突前/.test(text)) return 'AF';
  if (/紧逼/.test(text)) return 'PF';
  if (/拖后前锋/.test(text)) return 'DLF';
  if (/站桩/.test(text)) return 'TF';
  const posMap = { GK: 'GK', DC: 'CB', DL: 'FB', DR: 'FB', WBL: 'FB', WBR: 'FB', DM: 'DM', MC: 'CM', AMC: 'AM', AML: 'W', AMR: 'W', ML: 'W', MR: 'W', ST: 'ST' };
  return posMap[slot.pos] || 'CM';
}

function matchPlayer(saveData, rawName, preferredClub) {
  const q = cleanName(rawName);
  if (!q) return null;
  const hits = scout.findPlayers(saveData, q);
  if (!hits.length) return null;
  if (preferredClub) {
    const inClub = hits.find((p) => p.club === preferredClub || (p.loanFrom && p.loanFrom.club === preferredClub));
    if (inClub) return inClub;
  }
  return hits[0];
}

function inferClubFromPlanner(saveData, planner) {
  const counts = new Map();
  for (const slot of planner?.tactics?.slots || []) {
    for (const p of (slot.players || []).slice(0, 2)) {
      const hit = matchPlayer(saveData, p.name, null);
      if (hit?.club) counts.set(hit.club, (counts.get(hit.club) || 0) + 1);
    }
  }
  let best = null;
  let max = 0;
  for (const [club, n] of counts) {
    if (n > max) { best = club; max = n; }
  }
  return best;
}

function loadJsGlobal(file, globalKey) {
  if (!fs.existsSync(file)) return null;
  const code = fs.readFileSync(file, 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { filename: file });
  return sandbox.window[globalKey] || null;
}

function resolveTargetSave(saveArg, saves) {
  if (saveArg) {
    const q = scout.fold(saveArg);
    const hit = saves.find((s) => s.path === saveArg)
      || saves.find((s) => scout.fold(s.name) === q)
      || saves.find((s) => scout.fold(s.path).includes(q));
    if (hit) return hit;
    if (fs.existsSync(saveArg)) return { path: saveArg, name: path.basename(saveArg, '.fm') };
    throw new Error(`No save matching "${saveArg}".`);
  }
  if (!saves.length) throw new Error('No .fm saves found. Check FM_SAVE_DIRS.');
  return saves[0];
}

// ===== LOCAL SNAPSHOT ARCHIVE =====

function snapshotIdForDate(dateStr) {
  return String(dateStr || '').replace(/[^0-9-]/g, '') || 'unknown';
}

function collectTrackedPlayers(saveData, planner, clubName) {
  const byUid = new Map();
  const add = (p) => { if (p && !byUid.has(p.uid)) byUid.set(p.uid, p); };
  if (clubName) {
    for (const p of saveData.players) {
      if (p.club === clubName || (p.loanFrom && p.loanFrom.club === clubName)) add(p);
    }
  }
  if (planner) {
    for (const slot of planner?.tactics?.slots || []) {
      for (const item of slot.players || []) add(matchPlayer(saveData, item.name, clubName));
    }
    for (const t of planner?.targets || []) add(matchPlayer(saveData, t.name, null));
    for (const g of planner?.mentoring?.groups || []) {
      for (const m of g.members || []) add(matchPlayer(saveData, m.name, clubName));
    }
  }
  return [...byUid.values()];
}

function writeSnapshot(saveData, planner, clubName, saveName) {
  const inGameDate = saveData.version?.current_date;
  if (!inGameDate) return null;
  fs.mkdirSync(SNAPSHOTS_DIR, { recursive: true });
  const id = snapshotIdForDate(inGameDate);
  const players = collectTrackedPlayers(saveData, planner, clubName).map((p) => ({
    uid: p.uid,
    name: p.name,
    age: p.age,
    dob: p.dob || null,
    best: p.best,
    club: p.club || null,
    clubShort: p.clubShort || null,
    loanFrom: p.loanFrom || null,
    ca: p.ca,
    pa: p.pa,
    value: p.value ?? null,
    notForSale: Boolean(p.notForSale),
    wage: p.wage ?? null,
    contractEnd: p.contractEnd || null,
    attributes: p.attributes,
    personality: p.personality || null,
  }));
  const payload = {
    id,
    inGameDate,
    clubName: clubName || null,
    saveName: saveName || saveData.title || null,
    savedAt: new Date().toISOString(),
    version: { current_date: inGameDate },
    playerCount: players.length,
    players,
  };
  const filePath = path.join(SNAPSHOTS_DIR, `${id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(payload), 'utf8');
  return payload;
}

function listSnapshots(clubName = null) {
  if (!fs.existsSync(SNAPSHOTS_DIR)) return [];
  const items = [];
  for (const f of fs.readdirSync(SNAPSHOTS_DIR)) {
    if (!f.endsWith('.json')) continue;
    const fp = path.join(SNAPSHOTS_DIR, f);
    try {
      const raw = JSON.parse(fs.readFileSync(fp, 'utf8'));
      if (clubName && raw.clubName && scout.fold(raw.clubName) !== scout.fold(clubName)) continue;
      items.push({
        id: raw.id || f.replace(/\.json$/, ''),
        inGameDate: raw.inGameDate || raw.version?.current_date || '',
        clubName: raw.clubName || null,
        saveName: raw.saveName || null,
        savedAt: raw.savedAt || null,
        playerCount: raw.playerCount ?? (raw.players ? raw.players.length : 0),
        path: fp,
      });
    } catch { /* ignore broken file */ }
  }
  return items.sort((a, b) => b.inGameDate.localeCompare(a.inGameDate));
}

function loadSnapshot(id) {
  if (!id) return null;
  const safe = snapshotIdForDate(id);
  const fp = path.join(SNAPSHOTS_DIR, `${safe}.json`);
  if (!fs.existsSync(fp)) return null;
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
}

// Imports all local .fm saves belonging to the same club into planner/snapshots/
async function importAllSavesToSnapshots(opts = {}) {
  const saves = listSaves();
  const planner = loadJsGlobal(DATA_FILE, 'FM_PLANNER_DATA');
  if (!saves.length) return { imported: [], skipped: 0 };

  // Infer club from newest save if not provided
  const newestData = await loadSave(saves[0].path);
  const clubName = opts.club
    ? scout.findClubName(newestData, opts.club)
    : inferClubFromPlanner(newestData, planner);

  const imported = [];
  let skipped = 0;
  for (const s of saves) {
    try {
      const d = s.path === saves[0].path ? newestData : await loadSave(s.path);
      const dt = d.version?.current_date;
      if (!dt) { skipped += 1; continue; }
      // Only archive saves that actually contain our club
      if (clubName && !scout.findClubName(d, clubName)) { skipped += 1; continue; }
      const snap = writeSnapshot(d, planner, clubName, s.name);
      if (snap) imported.push({ id: snap.id, inGameDate: snap.inGameDate, saveName: s.name, playerCount: snap.playerCount });
    } catch {
      skipped += 1;
    }
  }
  return { clubName, imported, skipped, snapshots: listSnapshots(clubName) };
}

function buildProfile(p, rate) {
  const roleScores = {};
  for (const r of Object.keys(scout.ALL_ROLES)) {
    if (scout.roleRating(p, r) >= 13) {
      roleScores[r] = Number(scout.roleScore(p, r).toFixed(1));
    }
  }
  const topRoles = Object.entries(roleScores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([role, score]) => ({ role, score }));

  const positions = Object.entries(p.positions || {})
    .filter(([, v]) => v >= 10)
    .sort((a, b) => b[1] - a[1])
    .reduce((acc, [k, v]) => { acc[k] = v; return acc; }, {});

  return {
    uid: p.uid,
    name: p.name,
    age: p.age != null ? Math.floor(p.age) : null,
    dob: p.dob || null,
    nation: p.nation || null,
    club: p.club || (scout.isFreeAgent(p) ? '自由球员' : null),
    loanFrom: p.loanFrom || null,
    ca: p.ca,
    pa: p.pa,
    valueEur: p.notForSale ? '非卖品(£300m cap)' : (fmtEurMoney(p.value, rate) || '未知'),
    wageEur: fmtEurWage(p.wage, rate) || '未知',
    wageWeeklyEur: p.wage != null ? Math.round(p.wage * rate) : null,
    contractEnd: p.contractEnd || null,
    height: p.height || null,
    foot: p.foot || null,
    best: p.best,
    reputation: p.reputation ? p.reputation.current : null,
    positions,
    topRoles,
    roleScores,
    attributes: p.attributes,
    personality: p.personality || null,
  };
}

function buildContractAlerts(saveData, clubName, rate) {
  if (!clubName) return { expiringSoon: [], loansEnding: [], totalWeeklyWageEur: 0, squadSize: 0 };
  const curDate = saveData.version?.current_date || '';
  const curTime = curDate ? new Date(curDate).getTime() : Date.now();
  const oneYearMs = 370 * 24 * 3600 * 1000;

  const squadPlayers = saveData.players.filter((p) => p.club === clubName || (p.loanFrom && p.loanFrom.club === clubName));
  const expiringSoon = [];
  const loansEnding = [];
  let totalWeeklyWageEur = 0;
  let squadSize = 0;

  for (const p of squadPlayers) {
    const isLoanedOut = Boolean(p.loanFrom && p.loanFrom.club === clubName && p.club !== clubName);
    const isLoanedIn = Boolean(p.loanFrom && p.club === clubName && p.loanFrom.club !== clubName);

    if (!isLoanedOut) {
      squadSize += 1;
      const effWage = isLoanedIn ? (p.loanFrom.loanWage ?? 0) : (p.wage ?? 0);
      totalWeeklyWageEur += Math.round(effWage * rate);
    }

    if (isLoanedIn && p.loanFrom.until) {
      const endMs = new Date(p.loanFrom.until).getTime();
      if (!Number.isNaN(endMs) && endMs - curTime <= oneYearMs) {
        loansEnding.push({
          uid: p.uid, name: p.name, age: p.age != null ? Math.floor(p.age) : null,
          best: p.best, ca: p.ca, pa: p.pa, type: '租借加盟',
          club: p.loanFrom.club || '母队', until: p.loanFrom.until,
          parentContractEnd: p.contractEnd || null,
          wageEur: fmtEurWage(p.loanFrom.loanWage, rate) || '未知',
        });
      }
    } else if (isLoanedOut && p.loanFrom.until) {
      loansEnding.push({
        uid: p.uid, name: p.name, age: p.age != null ? Math.floor(p.age) : null,
        best: p.best, ca: p.ca, pa: p.pa, type: '外租练级',
        club: p.club || '租借球队', until: p.loanFrom.until,
        parentContractEnd: p.contractEnd || null,
        wageEur: fmtEurWage(p.wage, rate) || '未知',
      });
    }

    if (!isLoanedIn && p.contractEnd) {
      const endMs = new Date(p.contractEnd).getTime();
      if (!Number.isNaN(endMs) && endMs - curTime <= oneYearMs) {
        expiringSoon.push({
          uid: p.uid, name: p.name, age: p.age != null ? Math.floor(p.age) : null,
          best: p.best, ca: p.ca, pa: p.pa, loanedOut: isLoanedOut,
          contractEnd: p.contractEnd, wageEur: fmtEurWage(p.wage, rate) || '未知',
        });
      }
    }
  }

  expiringSoon.sort((a, b) => a.contractEnd.localeCompare(b.contractEnd) || b.ca - a.ca);
  loansEnding.sort((a, b) => a.until.localeCompare(b.until) || b.ca - a.ca);
  return { expiringSoon, loansEnding, totalWeeklyWageEur, squadSize };
}

// Resolves comparison baseline: prefers local snapshot archive (instant), falls back to .fm save.
async function resolveBaseline({ prevSnapshot, prevSave, targetSave, saveData, clubName, planner, saves, dryRun }) {
  const curDate = saveData.version?.current_date || '';

  // 1. Explicit local snapshot ID
  if (prevSnapshot) {
    const snap = loadSnapshot(prevSnapshot);
    if (!snap) throw new Error(`本地快照不存在: ${prevSnapshot}`);
    return { source: 'snapshot', id: snap.id, label: `快照 ${snap.inGameDate}`, date: snap.inGameDate, data: snap };
  }

  // 2. Explicit .fm save
  if (prevSave) {
    const hit = resolveTargetSave(prevSave, saves);
    if (hit.path === targetSave.path) return null;
    const oldData = await loadSave(hit.path);
    // Also archive this .fm save into local snapshots for instant reuse later!
    if (!dryRun && oldData.version?.current_date) {
      writeSnapshot(oldData, planner, clubName, hit.name);
    }
    return { source: 'save_diff', id: hit.name, label: `存档 ${hit.name}`, date: oldData.version?.current_date || null, data: oldData };
  }

  // 3. Auto: pick the most recent earlier local snapshot for this club
  const earlierSnaps = listSnapshots(clubName).filter((s) => s.inGameDate && curDate && s.inGameDate < curDate);
  if (earlierSnaps.length) {
    // Prefer a snapshot ~30+ days earlier if available for meaningful progress; otherwise the latest earlier one.
    const curMs = new Date(curDate).getTime();
    const meaningful = earlierSnaps.find((s) => curMs - new Date(s.inGameDate).getTime() >= 25 * 24 * 3600 * 1000);
    const chosen = meaningful || earlierSnaps[0];
    const snap = loadSnapshot(chosen.id);
    if (snap) {
      return { source: 'snapshot', id: snap.id, label: `快照 ${snap.inGameDate}`, date: snap.inGameDate, data: snap };
    }
  }

  // 4. Fallback: scan older .fm saves and archive the matched one into snapshots/
  const baseName = targetSave.name.replace(/\s*\(v\d+\).*$/i, '').replace(/\s*-\s*backup.*$/i, '').trim();
  const candidates = saves.filter((s) => s.path !== targetSave.path);
  candidates.sort((a, b) => {
    const aSim = a.name.includes(baseName) || baseName.includes(a.name.replace(/\s*\(v\d+\).*$/i, '').trim()) ? 1 : 0;
    const bSim = b.name.includes(baseName) || baseName.includes(b.name.replace(/\s*\(v\d+\).*$/i, '').trim()) ? 1 : 0;
    return bSim - aSim || b.modified - a.modified;
  });
  for (const c of candidates.slice(0, 4)) {
    try {
      const oldData = await loadSave(c.path);
      const oldDate = oldData.version?.current_date || '';
      if (oldDate && curDate && oldDate < curDate) {
        if (!dryRun) writeSnapshot(oldData, planner, clubName, c.name);
        return { source: 'snapshot', id: snapshotIdForDate(oldDate), label: `快照 ${oldDate}`, date: oldDate, data: oldData };
      }
    } catch { /* ignore */ }
  }
  return null;
}

function applyDeltasToPlanner(planner, newByUid, oldByUid, isNewDate) {
  for (const slot of planner?.tactics?.slots || []) {
    for (const item of slot.players || []) {
      const uid = item.uid != null ? String(item.uid) : null;
      const np = uid ? newByUid.get(uid) : null;
      const op = uid ? oldByUid.get(uid) : null;
      if (np && op) {
        const d = np.ca - op.ca;
        if (d !== 0) item.caDelta = d;
        else delete item.caDelta;
      } else if (isNewDate) {
        delete item.caDelta;
      }
    }
  }
  for (const t of planner?.targets || []) {
    const uid = t.uid != null ? String(t.uid) : null;
    const np = uid ? newByUid.get(uid) : null;
    const op = uid ? oldByUid.get(uid) : null;
    if (np && op) {
      const d = np.ca - op.ca;
      if (d !== 0) t.caDelta = d;
      else delete t.caDelta;
    } else if (isNewDate) {
      delete t.caDelta;
    }
  }
  for (const g of planner?.mentoring?.groups || []) {
    for (const m of g.members || []) {
      const uid = m.uid != null ? String(m.uid) : null;
      const np = uid ? newByUid.get(uid) : null;
      const op = uid ? oldByUid.get(uid) : null;
      for (const tr of m.traits || []) {
        const key = TRAIT_MAP[tr.name];
        if (!key) continue;
        if (np && op) {
          const nv = scout.getAttr(np, key);
          const ov = scout.getAttr(op, key);
          if (nv != null && ov != null && nv !== ov) tr.delta = nv - ov;
          else delete tr.delta;
        } else if (isNewDate) {
          delete tr.delta;
        }
      }
    }
  }
}

function buildGrowthObject(baseline, newData, clubName, fallbackRows, prevSnapshotDate, saveName) {
  const newDate = newData.version?.current_date || null;
  if (baseline?.data && clubName) {
    const diff = scout.diffSaves(baseline.data, newData, { club: clubName, limit: 100 });
    return {
      source: baseline.source,
      baselineId: baseline.id,
      oldSaveName: baseline.label,
      oldDate: baseline.date,
      newSaveName: saveName,
      newDate,
      rows: diff.rows.map((r) => ({
        uid: r.uid, name: r.name, age: r.age != null ? Math.floor(r.age) : null,
        best: r.best, club: r.club, loanedOut: r.loanedOut,
        oldCa: r.oldCa, newCa: r.newCa, pa: r.pa, caDiff: r.caDiff,
        changes: r.changes.slice(0, 8),
      })),
    };
  }
  if (fallbackRows && fallbackRows.length) {
    return {
      source: 'session_diff',
      baselineId: null,
      oldSaveName: '上次同步快照',
      oldDate: prevSnapshotDate,
      newSaveName: saveName,
      newDate,
      rows: fallbackRows,
    };
  }
  return {
    source: 'none',
    baselineId: null,
    oldSaveName: null,
    oldDate: prevSnapshotDate,
    newSaveName: saveName,
    newDate,
    rows: [],
  };
}

function writePlannerFiles(planner, profilesPayload) {
  const dataHeader = [
    '// FM24 助教看板数据文件（全部金额已统一换算为欧元 €）',
    '// 数值可通过页面「同步存档」按钮或 `node planner/sync_from_save.js` 零 token 自动同步，保留全部中文点评与分组。',
  ].join('\n');
  fs.writeFileSync(DATA_FILE, `${dataHeader}\nwindow.FM_PLANNER_DATA = ${JSON.stringify(planner, null, 2)};\n`, 'utf8');

  const profHeader = '// 自动生成的本地球员完整属性、成长榜与合同雷达数据（0 token，勿需手动编辑）';
  fs.writeFileSync(PROFILES_FILE, `${profHeader}\nwindow.FM_PROFILES_DATA = ${JSON.stringify(profilesPayload)};\n`, 'utf8');
}

// Fast local-only comparison between the current snapshot and a chosen historical snapshot (no .fm parsing).
function compareSnapshotsFast({ prevSnapshotId }) {
  const planner = loadJsGlobal(DATA_FILE, 'FM_PLANNER_DATA');
  const profilesPayload = loadJsGlobal(PROFILES_FILE, 'FM_PROFILES_DATA');
  if (!planner || !profilesPayload) throw new Error('请先执行一次「同步存档」生成当前快照');

  const curDate = profilesPayload.inGameDate || planner.meta?.inGameDate;
  const curSnap = loadSnapshot(curDate);
  if (!curSnap) throw new Error(`未找到当前日期快照 (${curDate})，请先点击「同步存档」`);

  const oldSnap = loadSnapshot(prevSnapshotId);
  if (!oldSnap) throw new Error(`未找到历史快照: ${prevSnapshotId}`);

  const clubName = profilesPayload.clubName || curSnap.clubName;
  const newByUid = new Map(curSnap.players.map((p) => [String(p.uid), p]));
  const oldByUid = new Map(oldSnap.players.map((p) => [String(p.uid), p]));

  applyDeltasToPlanner(planner, newByUid, oldByUid, true);
  const baseline = { source: 'snapshot', id: oldSnap.id, label: `快照 ${oldSnap.inGameDate}`, date: oldSnap.inGameDate, data: oldSnap };
  profilesPayload.growth = buildGrowthObject(baseline, curSnap, clubName, [], oldSnap.inGameDate, profilesPayload.saveName);
  profilesPayload.snapshots = listSnapshots(clubName).map(({ path: _p, ...rest }) => rest);

  writePlannerFiles(planner, profilesPayload);
  return {
    oldDate: oldSnap.inGameDate,
    newDate: curSnap.inGameDate,
    growthCount: profilesPayload.growth.rows.length,
    baselineLabel: baseline.label,
  };
}

async function syncFromSave(opts = {}) {
  const rate = opts.rate || 1.17;
  const dryRun = Boolean(opts.dryRun);
  const saves = listSaves();
  const targetSave = resolveTargetSave(opts.save, saves);
  const saveData = await loadSave(targetSave.path);
  const planner = loadJsGlobal(DATA_FILE, 'FM_PLANNER_DATA');
  if (!planner) throw new Error('window.FM_PLANNER_DATA not found in planner/data.js');

  const clubName = opts.club
    ? scout.findClubName(saveData, opts.club)
    : inferClubFromPlanner(saveData, planner);

  const prevSnapshotDate = planner.meta?.inGameDate || null;
  const newDate = saveData.version?.current_date || null;
  const isNewDate = Boolean(newDate && prevSnapshotDate && newDate !== prevSnapshotDate);

  // Save current state into local snapshot archive first
  if (!dryRun) {
    writeSnapshot(saveData, planner, clubName, targetSave.name);
  }

  const baseline = await resolveBaseline({
    prevSnapshot: opts.prevSnapshot,
    prevSave: opts.prevSave,
    targetSave,
    saveData,
    clubName,
    planner,
    saves,
    dryRun,
  });

  const prevByUid = new Map();
  if (baseline?.data) {
    for (const p of baseline.data.players) prevByUid.set(String(p.uid), p);
  }

  const changes = [];
  const sessionGrowthByUid = new Map();

  // 1. Update meta
  if (planner.meta) {
    if (isNewDate) planner.meta.prevDate = prevSnapshotDate;
    if (newDate && planner.meta.inGameDate !== newDate) {
      changes.push(`日期: ${planner.meta.inGameDate} -> ${newDate}`);
      planner.meta.inGameDate = newDate;
    }
    if (clubName) {
      const xi = scout.bestXI(saveData, clubName);
      const rep = scout.clubReputation(saveData, clubName);
      const avgStr = xi.average.toFixed(1);
      if (planner.meta.bestXiAvgCa !== avgStr) {
        changes.push(`最佳11人均值CA: ${planner.meta.bestXiAvgCa} -> ${avgStr}`);
        planner.meta.bestXiAvgCa = avgStr;
      }
      if (rep != null && String(planner.meta.reputation) !== String(rep)) {
        changes.push(`俱乐部声望: ${planner.meta.reputation} -> ${rep}`);
        planner.meta.reputation = String(rep);
      }
    }
  }

  // 2. Update tactics slots players
  const seenSlot = new Set();
  for (const slot of planner?.tactics?.slots || []) {
    const role = inferRole(slot);
    for (const item of slot.players || []) {
      const p = matchPlayer(saveData, item.name, clubName);
      if (!p) continue;
      const oldCa = item.ca;
      const newAge = p.age != null ? Math.floor(p.age) : item.age;
      const newFit = scout.roleScore(p, role).toFixed(1);
      const newWage = p.wage != null ? fmtEurWage(p.wage, rate) : item.wage;
      const newContract = p.contractEnd ? p.contractEnd.slice(0, 4) : item.contract;

      const prevPlayer = prevByUid.get(String(p.uid));
      let caDelta = item.caDelta || 0;
      if (prevPlayer) caDelta = p.ca - prevPlayer.ca;
      else if (oldCa != null && oldCa !== p.ca) caDelta = p.ca - oldCa;
      else if (isNewDate) caDelta = 0;

      if (oldCa !== p.ca && !seenSlot.has(p.uid)) {
        changes.push(`${p.name}: CA ${oldCa} -> ${p.ca} (PA ${p.pa})`);
      }
      if (!seenSlot.has(p.uid) && oldCa != null && oldCa !== p.ca) {
        sessionGrowthByUid.set(p.uid, {
          uid: p.uid, name: p.name, age: newAge, best: p.best, club: p.club,
          loanedOut: false, oldCa, newCa: p.ca, pa: p.pa, caDiff: p.ca - oldCa, changes: [],
        });
      }
      seenSlot.add(p.uid);

      item.uid = p.uid;
      item.age = newAge;
      item.ca = p.ca;
      item.pa = p.pa;
      if (caDelta !== 0) item.caDelta = caDelta;
      else delete item.caDelta;
      if (newWage) item.wage = newWage;
      if (newContract) item.contract = newContract;
      item.roleFit = newFit;
    }
  }

  // 3. Update transfer targets
  for (const t of planner?.targets || []) {
    const p = matchPlayer(saveData, t.name, null);
    if (!p) continue;
    const oldCa = t.ca;
    if (oldCa !== p.ca) changes.push(`候选 ${cleanName(t.name)}: CA ${oldCa} -> ${p.ca}`);
    const prevPlayer = prevByUid.get(String(p.uid));
    let caDelta = t.caDelta || 0;
    if (prevPlayer) caDelta = p.ca - prevPlayer.ca;
    else if (oldCa != null && oldCa !== p.ca) caDelta = p.ca - oldCa;
    else if (isNewDate) caDelta = 0;

    t.uid = p.uid;
    if (p.age != null) t.age = Math.floor(p.age);
    t.ca = p.ca;
    t.pa = p.pa;
    if (caDelta !== 0) t.caDelta = caDelta;
    else delete t.caDelta;
    const mv = p.notForSale ? '非卖品(£300m cap)' : fmtEurMoney(p.value, rate);
    if (mv) t.marketValue = mv;
    const wg = fmtEurWage(p.wage, rate);
    if (wg) t.currentWage = wg;
    if (p.contractEnd) t.contractEnd = p.contractEnd;
    for (const ka of t.keyAttributes || []) {
      if (ka.name === 'CA') ka.value = p.ca;
      else if (ka.name === 'PA') ka.value = p.pa;
    }
  }

  // 4. Update mentoring groups
  for (const g of planner?.mentoring?.groups || []) {
    for (const m of g.members || []) {
      const p = matchPlayer(saveData, m.name, clubName);
      if (!p) continue;
      m.uid = p.uid;
      if (typeof m.meta === 'string') {
        if (p.age != null) m.meta = m.meta.replace(/\d+岁/, `${Math.floor(p.age)}岁`);
        m.meta = m.meta.replace(/\d+\/\d+/, `${p.ca}/${p.pa}`);
      }
      const prevPlayer = prevByUid.get(String(p.uid));
      for (const tr of m.traits || []) {
        const key = TRAIT_MAP[tr.name];
        if (!key) continue;
        const val = scout.getAttr(p, key);
        if (val == null) continue;
        const prevVal = prevPlayer ? scout.getAttr(prevPlayer, key) : null;
        let delta = tr.delta || 0;
        if (prevVal != null) delta = val - prevVal;
        else if (tr.value !== val) delta = val - Number(tr.value);
        else if (isNewDate) delta = 0;

        if (tr.value !== val) {
          changes.push(`辅导 ${p.name} ${tr.name}: ${tr.value} -> ${val}`);
          tr.value = val;
        }
        if (delta !== 0) tr.delta = delta;
        else delete tr.delta;
      }
    }
  }

  // 5. Build profiles.js
  const tracked = collectTrackedPlayers(saveData, planner, clubName);
  const profilesByUid = {};
  const nameToUid = {};
  for (const p of tracked) {
    profilesByUid[String(p.uid)] = buildProfile(p, rate);
    nameToUid[scout.fold(p.name)] = String(p.uid);
  }

  // 6. Growth diff
  const fallbackRows = [...sessionGrowthByUid.values()].sort((a, b) => b.caDiff - a.caDiff);
  let growth = buildGrowthObject(baseline, saveData, clubName, fallbackRows, prevSnapshotDate, targetSave.name);
  if (!growth.rows.length && !baseline) {
    const existingProfiles = loadJsGlobal(PROFILES_FILE, 'FM_PROFILES_DATA');
    if (existingProfiles?.growth?.rows?.length) growth = existingProfiles.growth;
  }

  const snapshotsList = listSnapshots(clubName).map(({ path: _p, ...rest }) => rest);
  const squadAlerts = buildContractAlerts(saveData, clubName, rate);
  const profilesPayload = {
    generatedAt: new Date().toISOString(),
    saveName: targetSave.name,
    inGameDate: newDate,
    clubName,
    rate,
    snapshots: snapshotsList,
    availableSaves: saves.slice(0, 12).map((s) => ({
      name: s.name,
      game: s.game,
      modified: s.modified instanceof Date ? s.modified.toISOString() : s.modified,
      sizeMb: Math.round(s.size / 1e6),
    })),
    growth,
    squadAlerts,
    nameToUid,
    profiles: profilesByUid,
  };

  if (!dryRun) {
    writePlannerFiles(planner, profilesPayload);
  }

  return {
    saveName: targetSave.name,
    baselineLabel: baseline?.label || null,
    clubName,
    inGameDate: newDate,
    changesCount: changes.length,
    changes,
    profilesCount: Object.keys(profilesByUid).length,
    growthCount: growth.rows.length,
    snapshotsCount: snapshotsList.length,
    dryRun,
  };
}

if (require.main === module) {
  const opts = parseArgs(process.argv.slice(2));
  (async () => {
    if (opts.importSaves) {
      const imp = await importAllSavesToSnapshots(opts);
      console.log(`Archived ${imp.imported.length} save(s) into planner/snapshots/ (skipped ${imp.skipped}):`);
      for (const x of imp.imported) console.log(`  - ${x.inGameDate} (${x.saveName}, ${x.playerCount} players)`);
      if (!opts.dryRun) {
        const res = await syncFromSave(opts);
        console.log(`Synced latest (${res.inGameDate}), total snapshots: ${res.snapshotsCount}`);
      }
      return;
    }
    const res = await syncFromSave(opts);
    console.log(`Save: ${res.saveName} | Club: ${res.clubName || '(auto not found)'} | Date: ${res.inGameDate || '?'}`);
    if (res.baselineLabel) console.log(`Baseline: ${res.baselineLabel} (${res.growthCount} changed players)`);
    console.log(`Snapshots archived: ${res.snapshotsCount} | Profiles exported: ${res.profilesCount}`);
    if (!res.changes.length) {
      console.log('No numeric changes detected in planner/data.js.');
    } else {
      console.log(`Detected ${res.changes.length} change(s):`);
      for (const c of res.changes) console.log(`  - ${c}`);
    }
    if (res.dryRun) console.log('[dry-run] No files were modified.');
    else console.log(`Updated ${DATA_FILE} and ${PROFILES_FILE}`);
  })().catch((err) => {
    console.error(`Sync failed: ${err.message}`);
    process.exit(1);
  });
}

module.exports = { syncFromSave, compareSnapshotsFast, importAllSavesToSnapshots, listSnapshots, listSaves };
