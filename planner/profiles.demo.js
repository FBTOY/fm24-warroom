// FM24 War Room 示例属性与成长档案（完全虚构的演示数据）
// 运行 `node planner/sync_from_save.js` 或在页面点击「同步存档」后，将在本地生成 planner/profiles.js 自动覆盖此演示数据。
(function () {
  function makeAttrs(overrides) {
    return Object.assign({
      crossing: 10, dribbling: 11, finishing: 10, heading: 10, long_shots: 10,
      marking: 9, off_the_ball: 11, passing: 12, penalty_taking: 9, tackling: 10, vision: 11,
      handling: 3, aerial_reach: 3, command_of_area: 2, communication: 3, kicking: 3, throwing: 2,
      anticipation: 12, decisions: 12, one_on_ones: 2, positioning: 11, reflexes: 3,
      first_touch: 12, technique: 12, left_foot: 10, right_foot: 18, flair: 11, corners: 9,
      teamwork: 13, work_rate: 13, long_throws: 7, eccentricity: 3, rushing_out: 2, tendency_to_punch: 3,
      acceleration: 13, free_kicks: 9, strength: 12, stamina: 13, pace: 13, jumping_reach: 11,
      leadership: 11, dirtiness: 8, balance: 12, bravery: 12, consistency: 13, aggression: 11,
      agility: 12, important_matches: 12, injury_proneness: 7, versatility: 12, natural_fitness: 13,
      determination: 13, composure: 12, concentration: 12
    }, overrides);
  }

  function makePers(overrides) {
    return Object.assign({
      adaptability: 13, ambition: 13, loyalty: 12, pressure: 13,
      professionalism: 14, sportsmanship: 12, temperament: 13, controversy: 5
    }, overrides);
  }

  const players = [
    {
      uid: 900001, name: "Viktor Lindholm", age: 24, dob: "2001-04-12", nation: "Sweden",
      club: "北港竞技俱乐部", loanFrom: null, ca: 131, pa: 140,
      valueEur: "€11.5m", wageEur: "€12.5k/周", wageWeeklyEur: 12500, contractEnd: "2028-06-30",
      height: 183, foot: "right", best: "ST", reputation: 6420,
      positions: { ST: 20, AMR: 15 },
      topRoles: [{ role: "AF", score: 13.4 }, { role: "PF", score: 12.9 }, { role: "ST", score: 12.8 }],
      roleScores: { AF: 13.4, PF: 12.9, ST: 12.8, DLF: 12.1 },
      attributes: makeAttrs({ finishing: 15, off_the_ball: 14, acceleration: 15, pace: 15, composure: 14, dribbling: 13, first_touch: 14, determination: 14 }),
      personality: makePers({ professionalism: 14, ambition: 15, pressure: 13 })
    },
    {
      uid: 900002, name: "Liam Mercer", age: 19, dob: "2006-08-19", nation: "England",
      club: "北港竞技俱乐部", loanFrom: null, ca: 112, pa: 158,
      valueEur: "€6.2m", wageEur: "€3.2k/周", wageWeeklyEur: 3200, contractEnd: "2029-06-30",
      height: 181, foot: "right", best: "ST", reputation: 5300,
      positions: { ST: 20 },
      topRoles: [{ role: "AF", score: 12.1 }, { role: "ST", score: 11.7 }],
      roleScores: { AF: 12.1, ST: 11.7, PF: 11.3 },
      attributes: makeAttrs({ finishing: 13, acceleration: 15, pace: 14, off_the_ball: 13, determination: 8, composure: 11 }),
      personality: makePers({ professionalism: 12, ambition: 14, pressure: 10 })
    },
    {
      uid: 900003, name: "Mateo Alvarez", age: 29, dob: "1996-02-07", nation: "Spain",
      club: "北港竞技俱乐部", loanFrom: null, ca: 128, pa: 132,
      valueEur: "€7.8m", wageEur: "€14.0k/周", wageWeeklyEur: 14000, contractEnd: "2027-06-30",
      height: 176, foot: "right", best: "AML", reputation: 6500,
      positions: { AML: 20, AMC: 17, AMR: 14 },
      topRoles: [{ role: "IF", score: 13.1 }, { role: "IW", score: 13.0 }, { role: "AP", score: 12.8 }],
      roleScores: { IF: 13.1, IW: 13.0, AP: 12.8, W: 12.5 },
      attributes: makeAttrs({ dribbling: 14, passing: 14, vision: 14, technique: 15, leadership: 15, determination: 15, teamwork: 15 }),
      personality: makePers({ professionalism: 16, pressure: 15, sportsmanship: 15, controversy: 3 })
    },
    {
      uid: 900004, name: "Kenji Takahashi", age: 22, dob: "2003-06-21", nation: "Japan",
      club: "北港竞技俱乐部", loanFrom: null, ca: 127, pa: 146,
      valueEur: "€12.8m", wageEur: "€9.8k/周", wageWeeklyEur: 9800, contractEnd: "2029-06-30",
      height: 174, foot: "either", best: "AMC", reputation: 6350,
      positions: { AMC: 20, MC: 17, AML: 15 },
      topRoles: [{ role: "AP", score: 13.5 }, { role: "SS", score: 13.3 }, { role: "AM", score: 13.1 }],
      roleScores: { AP: 13.5, SS: 13.3, AM: 13.1, MEZ: 12.7 },
      attributes: makeAttrs({ vision: 16, passing: 15, first_touch: 15, technique: 15, agility: 15, flair: 15, decisions: 14, determination: 12 }),
      personality: makePers({ professionalism: 13, ambition: 14, pressure: 11 })
    },
    {
      uid: 900005, name: "Samuel Osei", age: 23, dob: "2002-09-14", nation: "Ghana",
      club: "北港竞技俱乐部", loanFrom: null, ca: 125, pa: 136,
      valueEur: "€8.9m", wageEur: "€8.6k/周", wageWeeklyEur: 8600, contractEnd: "2028-06-30",
      height: 177, foot: "left", best: "AMR", reputation: 6180,
      positions: { AMR: 20, AML: 16 },
      topRoles: [{ role: "IW", score: 12.9 }, { role: "IF", score: 12.8 }, { role: "W", score: 12.7 }],
      roleScores: { IW: 12.9, IF: 12.8, W: 12.7 },
      attributes: makeAttrs({ acceleration: 16, pace: 15, dribbling: 15, agility: 15, crossing: 13, left_foot: 20, right_foot: 9 }),
      personality: makePers({ professionalism: 13, ambition: 13 })
    },
    {
      uid: 900006, name: "Lucas Morel", age: 25, dob: "2000-03-28", nation: "France",
      club: "北港竞技俱乐部", loanFrom: null, ca: 126, pa: 132,
      valueEur: "€9.2m", wageEur: "€10.2k/周", wageWeeklyEur: 10200, contractEnd: "2028-06-30",
      height: 180, foot: "right", best: "DM", reputation: 6250,
      positions: { DM: 20, MC: 19 },
      topRoles: [{ role: "DLP", score: 13.3 }, { role: "DM", score: 13.0 }, { role: "CM", score: 12.8 }],
      roleScores: { DLP: 13.3, DM: 13.0, CM: 12.8, BBM: 12.4 },
      attributes: makeAttrs({ passing: 15, vision: 14, composure: 15, anticipation: 14, decisions: 14, positioning: 14, tackling: 13 }),
      personality: makePers({ professionalism: 14, pressure: 14 })
    },
    {
      uid: 900007, name: "Tomasz Kowalski", age: 27, dob: "1998-01-11", nation: "Poland",
      club: "北港竞技俱乐部", loanFrom: null, ca: 124, pa: 126,
      valueEur: "€6.9m", wageEur: "€9.0k/周", wageWeeklyEur: 9000, contractEnd: "2027-06-30",
      height: 185, foot: "right", best: "DM", reputation: 6100,
      positions: { DM: 20, DC: 16, MC: 15 },
      topRoles: [{ role: "BWM", score: 13.2 }, { role: "A", score: 12.9 }, { role: "DM", score: 12.8 }],
      roleScores: { BWM: 13.2, A: 12.9, DM: 12.8, SV: 12.5 },
      attributes: makeAttrs({ tackling: 15, marking: 14, positioning: 14, work_rate: 16, stamina: 16, strength: 15, bravery: 15, determination: 16 }),
      personality: makePers({ professionalism: 15, loyalty: 15, pressure: 14 })
    },
    {
      uid: 900008, name: "Noah Bakker", age: 22, dob: "2003-05-09", nation: "Netherlands",
      club: "北港竞技俱乐部", loanFrom: null, ca: 122, pa: 135,
      valueEur: "€7.4m", wageEur: "€6.5k/周", wageWeeklyEur: 6500, contractEnd: "2028-06-30",
      height: 179, foot: "left", best: "DL", reputation: 5980,
      positions: { DL: 20, WBL: 18 },
      topRoles: [{ role: "WB", score: 12.8 }, { role: "FB", score: 12.6 }],
      roleScores: { WB: 12.8, FB: 12.6, IWB: 12.0 },
      attributes: makeAttrs({ crossing: 14, acceleration: 14, pace: 14, stamina: 15, tackling: 13, positioning: 13, left_foot: 20, right_foot: 8 }),
      personality: makePers({ professionalism: 14, ambition: 13 })
    },
    {
      uid: 900009, name: "Marco Bellini", age: 26, dob: "1999-10-03", nation: "Italy",
      club: "北港竞技俱乐部", loanFrom: null, ca: 127, pa: 131,
      valueEur: "€9.8m", wageEur: "€11.0k/周", wageWeeklyEur: 11000, contractEnd: "2028-06-30",
      height: 188, foot: "right", best: "DC", reputation: 6400,
      positions: { DC: 20 },
      topRoles: [{ role: "BPD", score: 13.3 }, { role: "CD", score: 13.2 }, { role: "CB", score: 13.1 }],
      roleScores: { BPD: 13.3, CD: 13.2, CB: 13.1 },
      attributes: makeAttrs({ marking: 15, tackling: 15, heading: 14, positioning: 15, jumping_reach: 15, strength: 14, passing: 13, composure: 14, determination: 15 }),
      personality: makePers({ professionalism: 15, pressure: 14, controversy: 4 })
    },
    {
      uid: 900010, name: "Ibrahima Diallo", age: 21, dob: "2004-07-17", nation: "Senegal",
      club: "北港竞技俱乐部", loanFrom: null, ca: 121, pa: 144,
      valueEur: "€8.5m", wageEur: "€5.8k/周", wageWeeklyEur: 5800, contractEnd: "2029-06-30",
      height: 189, foot: "right", best: "DC", reputation: 5880,
      positions: { DC: 20, DR: 14 },
      topRoles: [{ role: "CD", score: 12.6 }, { role: "CB", score: 12.5 }],
      roleScores: { CD: 12.6, CB: 12.5, BPD: 12.0 },
      attributes: makeAttrs({ pace: 15, acceleration: 14, strength: 15, jumping_reach: 14, tackling: 14, marking: 13, determination: 10 }),
      personality: makePers({ professionalism: 11, pressure: 10, ambition: 14 })
    },
    {
      uid: 900011, name: "Callum Reid", age: 23, dob: "2002-02-22", nation: "Scotland",
      club: "北港竞技俱乐部", loanFrom: "西海岸联（虚构）", ca: 116, pa: 126,
      valueEur: "€4.8m", wageEur: "€4.2k/周", wageWeeklyEur: 4200, contractEnd: "2026-06-30",
      height: 180, foot: "right", best: "DR", reputation: 5720,
      positions: { DR: 20, WBR: 17 },
      topRoles: [{ role: "FB", score: 12.1 }, { role: "WB", score: 12.0 }],
      roleScores: { FB: 12.1, WB: 12.0, IWB: 11.4 },
      attributes: makeAttrs({ pace: 14, stamina: 14, tackling: 13, crossing: 13, positioning: 12, work_rate: 14 }),
      personality: makePers({ professionalism: 14, consistency: 14 })
    },
    {
      uid: 900012, name: "Janis Berzins", age: 28, dob: "1997-11-30", nation: "Latvia",
      club: "北港竞技俱乐部", loanFrom: null, ca: 123, pa: 128,
      valueEur: "€5.2m", wageEur: "€8.5k/周", wageWeeklyEur: 8500, contractEnd: "2026-06-30",
      height: 192, foot: "right", best: "GK", reputation: 6050,
      positions: { GK: 20 },
      topRoles: [{ role: "SK", score: 12.7 }, { role: "GK", score: 12.6 }],
      roleScores: { SK: 12.7, GK: 12.6 },
      attributes: makeAttrs({ reflexes: 15, handling: 14, one_on_ones: 14, aerial_reach: 14, command_of_area: 13, communication: 13, kicking: 13, rushing_out: 13, positioning: 14 }),
      personality: makePers({ professionalism: 15, pressure: 14 })
    },
    {
      uid: 900101, name: "Emil Lindqvist", age: 20, dob: "2005-04-05", nation: "Sweden",
      club: "马尔默竞技（虚构）", loanFrom: null, ca: 115, pa: 148,
      valueEur: "€3.2m", wageEur: "€2.4k/周", wageWeeklyEur: 2400, contractEnd: "2027-12-31",
      height: 178, foot: "left", best: "AMR", reputation: 5400,
      positions: { AMR: 20, AML: 16 },
      topRoles: [{ role: "IF", score: 12.4 }, { role: "IW", score: 12.3 }],
      roleScores: { IF: 12.4, IW: 12.3, W: 12.0 },
      attributes: makeAttrs({ dribbling: 14, acceleration: 15, pace: 14, finishing: 13, technique: 14, left_foot: 20, right_foot: 9 }),
      personality: makePers({ professionalism: 15, ambition: 14 })
    }
  ];

  const profiles = {};
  const nameToUid = {};
  for (const p of players) {
    profiles[p.uid] = p;
    nameToUid[p.name.toLowerCase()] = p.uid;
  }

  window.FM_PROFILES_DATA = {
    generatedAt: "2025-11-15T12:00:00.000Z",
    saveName: "Demo-Northport-Athletic",
    inGameDate: "2025-11-15",
    clubName: "北港竞技俱乐部（Demo 示例）",
    rate: 1.17,
    snapshots: [
      { id: "2025-09-01", inGameDate: "2025-09-01", saveName: "Demo-2025-09-01", clubName: "北港竞技俱乐部", playerCount: 12 },
      { id: "2025-11-15", inGameDate: "2025-11-15", saveName: "Demo-2025-11-15", clubName: "北港竞技俱乐部", playerCount: 12 }
    ],
    availableSaves: [],
    growth: {
      source: "snapshot",
      baselineId: "2025-09-01",
      oldSaveName: "快照 2025-09-01",
      oldDate: "2025-09-01",
      newSaveName: "Demo-Northport-Athletic",
      newDate: "2025-11-15",
      rows: [
        {
          uid: 900004, name: "Kenji Takahashi", age: 22, best: "AMC", club: "北港竞技俱乐部", loanedOut: false,
          oldCa: 124, newCa: 127, pa: 146, caDiff: 3,
          changes: [
            { key: "vision", from: 15, to: 16, diff: 1 },
            { key: "passing", from: 14, to: 15, diff: 1 },
            { key: "decisions", from: 13, to: 14, diff: 1 }
          ]
        },
        {
          uid: 900002, name: "Liam Mercer", age: 19, best: "ST", club: "北港竞技俱乐部", loanedOut: false,
          oldCa: 109, newCa: 112, pa: 158, caDiff: 3,
          changes: [
            { key: "finishing", from: 12, to: 13, diff: 1 },
            { key: "off_the_ball", from: 12, to: 13, diff: 1 },
            { key: "determination", from: 6, to: 8, diff: 2 }
          ]
        },
        {
          uid: 900010, name: "Ibrahima Diallo", age: 21, best: "DC", club: "北港竞技俱乐部", loanedOut: false,
          oldCa: 119, newCa: 121, pa: 144, caDiff: 2,
          changes: [
            { key: "tackling", from: 13, to: 14, diff: 1 },
            { key: "pace", from: 14, to: 15, diff: 1 }
          ]
        }
      ]
    },
    squadAlerts: {
      expiringSoon: [
        { uid: 900012, name: "Janis Berzins", age: 28, best: "GK", ca: 123, pa: 128, loanedOut: false, contractEnd: "2026-06-30", wageEur: "€8.5k/周" }
      ],
      loansEnding: [
        { uid: 900011, name: "Callum Reid", age: 23, best: "DR", ca: 116, pa: 126, type: "租借加盟", club: "西海岸联（虚构）", until: "2026-06-30", parentContractEnd: "2026-06-30", wageEur: "€4.2k/周" }
      ],
      totalWeeklyWageEur: 103300,
      squadSize: 12
    },
    nameToUid,
    profiles
  };
})();
