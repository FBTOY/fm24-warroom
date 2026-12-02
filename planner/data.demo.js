// FM24 War Room 示例数据文件（完全虚构的演示俱乐部与球员，不含任何真实个人存档信息）
// 运行 `node planner/sync_from_save.js` 或在页面点击「同步存档」后，将在本地生成 planner/data.js 自动覆盖此演示数据。
window.FM_PLANNER_DATA = {
  "meta": {
    "clubName": "北港竞技俱乐部（Demo 示例）",
    "shortCode": "NPA",
    "inGameDate": "2025-11-15",
    "bestXiAvgCa": "124.5",
    "reputation": "6450",
    "updatedAt": "Demo 演示数据 · 点击右上角「⚡ 同步存档」切换为你的真实存档",
    "prevDate": "2025-09-01"
  },
  "tactics": {
    "formation": "4-2-3-1 DM 高位控球",
    "style": "演示模板 · 含阵容深度、引援名单、辅导小组与跨月成长追踪",
    "notes": [
      "【演示模式】当前展示的是完全虚构的演示俱乐部数据（Northport Athletic）。配置好本地 FM24 存档目录后，点击右上角「⚡ 同步存档」即可一键切换为你自己的真实存档（0 LLM Token）。",
      "【阵容短板提醒】右后卫与替补门将厚度偏薄，冬窗优先关注「候选球员名单」中的 S 级免签与性价比目标。",
      "【青训与辅导】已按隐藏性格（职业/意志/野心/抗压）配置 2 组核心辅导小组，重点拉高 19 岁中锋 Liam Mercer 的意志力。"
    ],
    "slots": [
      {
        "id": "st",
        "pos": "ST",
        "label": "中锋 (ST)",
        "role": "突前前锋 (进攻)",
        "roleShort": "突前前锋",
        "x": 50,
        "y": 13,
        "status": "good",
        "summary": "主力中锋 Viktor Lindholm 状态火热，19 岁高潜小妖 Liam Mercer 作为轮换重点培养。",
        "players": [
          {
            "name": "Viktor Lindholm",
            "age": 24,
            "ca": 131,
            "pa": 140,
            "natPos": "ST (20) / AMR",
            "wage": "€12.5k/周",
            "contract": "2028",
            "roleFit": "13.4",
            "tags": ["主力"],
            "note": "双速 15/15、射门 15、无球跑动 14，反击与阵地战兼备。",
            "uid": 900001
          },
          {
            "name": "Liam Mercer",
            "age": 19,
            "ca": 112,
            "pa": 158,
            "natPos": "ST (20)",
            "wage": "€3.2k/周",
            "contract": "2029",
            "roleFit": "12.1",
            "tags": ["潜力", "轮换"],
            "note": "青训瑰宝，已编入前场辅导组重点提升意志力与职业素养。",
            "uid": 900002
          }
        ]
      },
      {
        "id": "aml",
        "pos": "AML",
        "label": "左边锋 (AML)",
        "role": "内锋 (进攻)",
        "roleShort": "左内锋(攻)",
        "x": 18,
        "y": 28,
        "status": "good",
        "summary": "队长 Mateo Alvarez 坐镇左路兼任前场总导师，年轻边锋轮换衔接顺畅。",
        "players": [
          {
            "name": "Mateo Alvarez",
            "age": 29,
            "ca": 128,
            "pa": 132,
            "natPos": "AML (20) / AMC",
            "wage": "€14.0k/周",
            "contract": "2027",
            "roleFit": "13.1",
            "tags": ["主力", "导师"],
            "note": "职业 16 / 意志 15 / 抗压 15，完美前场导师模板。",
            "uid": 900003
          }
        ]
      },
      {
        "id": "amc",
        "pos": "AMC",
        "label": "前腰 (AMC)",
        "role": "影锋 / 前场组织核心",
        "roleShort": "影锋(攻)",
        "x": 50,
        "y": 31,
        "status": "good",
        "summary": "创意与后插上火力充足，中路渗透核心。",
        "players": [
          {
            "name": "Kenji Takahashi",
            "age": 22,
            "ca": 127,
            "pa": 146,
            "natPos": "AMC (20) / MC",
            "wage": "€9.8k/周",
            "contract": "2029",
            "roleFit": "13.3",
            "tags": ["主力", "核心"],
            "note": "视野 16、传球 15、灵活 15，近两个月 CA 暴涨 +3。",
            "uid": 900004
          }
        ]
      },
      {
        "id": "amr",
        "pos": "AMR",
        "label": "右边锋 (AMR)",
        "role": "内切边锋 (策应)",
        "roleShort": "右内切(策)",
        "x": 82,
        "y": 28,
        "status": "warn",
        "summary": "主力实力在线，但缺少专职左脚替补，建议冬窗补一名高潜轮换。",
        "players": [
          {
            "name": "Samuel Osei",
            "age": 23,
            "ca": 125,
            "pa": 136,
            "natPos": "AMR (20) / AML",
            "wage": "€8.6k/周",
            "contract": "2028",
            "roleFit": "12.9",
            "tags": ["主力"],
            "note": "爆发 16、盘带 15，边路爆破点。",
            "uid": 900005
          }
        ]
      },
      {
        "id": "dml",
        "pos": "DM",
        "label": "左后腰 (DML)",
        "role": "拖后组织核心 (策应)",
        "roleShort": "拖后组织(策)",
        "x": 36,
        "y": 52,
        "status": "good",
        "summary": "节拍器与出球点稳健，控球转换枢纽。",
        "players": [
          {
            "name": "Lucas Morel",
            "age": 25,
            "ca": 126,
            "pa": 132,
            "natPos": "DM (20) / MC",
            "wage": "€10.2k/周",
            "contract": "2028",
            "roleFit": "13.0",
            "tags": ["主力"],
            "note": "传球 15、镇定 15、预判 14，中场节拍器。",
            "uid": 900006
          }
        ]
      },
      {
        "id": "dmr",
        "pos": "DM",
        "label": "右后腰 (DMR)",
        "role": "全能后腰 / 抢球机器",
        "roleShort": "防守后腰",
        "x": 64,
        "y": 52,
        "status": "good",
        "summary": "拦截覆盖面积大，与左后腰形成攻守互补。",
        "players": [
          {
            "name": "Tomasz Kowalski",
            "age": 27,
            "ca": 124,
            "pa": 126,
            "natPos": "DM (20) / DC",
            "wage": "€9.0k/周",
            "contract": "2027",
            "roleFit": "12.8",
            "tags": ["主力", "导师"],
            "note": "抢断 15、工作投入 16、耐力 16，中后场铁闸。",
            "uid": 900007
          }
        ]
      },
      {
        "id": "dl",
        "pos": "DL",
        "label": "左后卫 (DL)",
        "role": "进攻型边后卫 (策应)",
        "roleShort": "左翼卫(策)",
        "x": 16,
        "y": 72,
        "status": "good",
        "summary": "攻防均衡，插上传中威胁稳定。",
        "players": [
          {
            "name": "Noah Bakker",
            "age": 22,
            "ca": 122,
            "pa": 135,
            "natPos": "DL (20) / WBL",
            "wage": "€6.5k/周",
            "contract": "2028",
            "roleFit": "12.6",
            "tags": ["主力"],
            "note": "传中 14、双速 14/14，仍有成长空间。",
            "uid": 900008
          }
        ]
      },
      {
        "id": "dcl",
        "pos": "DC",
        "label": "左中卫 (DCL)",
        "role": "出球中卫 (防守)",
        "roleShort": "出球中卫",
        "x": 38,
        "y": 75,
        "status": "good",
        "summary": "防空与出球俱佳，防线定海神针。",
        "players": [
          {
            "name": "Marco Bellini",
            "age": 26,
            "ca": 127,
            "pa": 131,
            "natPos": "DC (20)",
            "wage": "€11.0k/周",
            "contract": "2028",
            "roleFit": "13.2",
            "tags": ["主力", "导师"],
            "note": "盯人 15、弹跳 15、位置感 15，后防领袖。",
            "uid": 900009
          }
        ]
      },
      {
        "id": "dcr",
        "pos": "DC",
        "label": "右中卫 (DCR)",
        "role": "中后卫 (防守)",
        "roleShort": "中后卫",
        "x": 62,
        "y": 75,
        "status": "good",
        "summary": "回追速度快，负责兜底高位防线身后空间。",
        "players": [
          {
            "name": "Ibrahima Diallo",
            "age": 21,
            "ca": 121,
            "pa": 144,
            "natPos": "DC (20) / DR",
            "wage": "€5.8k/周",
            "contract": "2029",
            "roleFit": "12.5",
            "tags": ["主力", "潜力"],
            "note": "速度 15、强壮 15、弹跳 14，极具潜力的现代中卫。",
            "uid": 900010
          }
        ]
      },
      {
        "id": "dr",
        "pos": "DR",
        "label": "右后卫 (DR)",
        "role": "边后卫 (策应)",
        "roleShort": "右边卫(策)",
        "x": 84,
        "y": 72,
        "status": "weak",
        "summary": "主力为租借球员且合同即将到期，冬窗/夏窗急需引进永久主力右后卫。",
        "players": [
          {
            "name": "Callum Reid",
            "age": 23,
            "ca": 116,
            "pa": 126,
            "natPos": "DR (20) / WBR",
            "wage": "€4.2k/周",
            "contract": "2026(租)",
            "roleFit": "12.0",
            "tags": ["主力", "租借"],
            "note": "租借自英超球队，母队合同明夏到期，可尝试 1 月免签预签。",
            "uid": 900011
          }
        ]
      },
      {
        "id": "gk",
        "pos": "GK",
        "label": "门将 (GK)",
        "role": "清道夫门将 (策应)",
        "roleShort": "清道夫门将",
        "x": 50,
        "y": 90,
        "status": "warn",
        "summary": "一门稳健但合同仅剩 1 年，需尽快续约并物色年轻二门。",
        "players": [
          {
            "name": "Janis Berzins",
            "age": 28,
            "ca": 123,
            "pa": 128,
            "natPos": "GK (20)",
            "wage": "€8.5k/周",
            "contract": "2026",
            "roleFit": "12.7",
            "tags": ["主力"],
            "note": "反应 15、一对一 14、制空 14，性价比极高的一门。",
            "uid": 900012
          }
        ]
      }
    ]
  },
  "targets": [
    {
      "id": "demo-target-1",
      "name": "Callum Reid（冬窗免签预签）",
      "priority": "S",
      "primaryPos": "DR",
      "targetSlots": ["DR"],
      "positions": "DR (20) / WBR",
      "age": 23,
      "club": "北港竞技（租借，母队合同 2026-06 到期）",
      "ca": 116,
      "pa": 126,
      "marketValue": "€4.8m",
      "currentWage": "€4.2k/周",
      "contractEnd": "2026-06-30",
      "recommendedFee": "€0（2026年1月免签预签）",
      "recommendedWage": "€6.0k - €7.5k/周 · 定位：常规主力",
      "foot": "右脚",
      "height": "180 cm",
      "hiddenNote": "职业 14 / 稳定 14 / 伤病倾向 6，零转会费直接锁定主力右后卫。",
      "keyAttributes": [
        { "name": "CA", "value": 116 },
        { "name": "PA", "value": 126 },
        { "name": "边卫评分", "value": 12.0 }
      ],
      "comment": "【演示引援案例】利用合同到期窗口免签预签，零转会费补齐右后卫短板。",
      "uid": 900011
    },
    {
      "id": "demo-target-2",
      "name": "Emil Lindqvist",
      "priority": "A",
      "primaryPos": "AMR",
      "targetSlots": ["AMR", "AML"],
      "positions": "AMR (20) / AML (16)",
      "age": 20,
      "club": "马尔默竞技（虚构）",
      "ca": 115,
      "pa": 148,
      "marketValue": "€3.2m",
      "currentWage": "€2.4k/周",
      "contractEnd": "2027-12-31",
      "recommendedFee": "€2.8m - €3.5m",
      "recommendedWage": "€4.5k - €6.0k/周 · 定位：轮换球员",
      "foot": "左脚",
      "height": "178 cm",
      "hiddenNote": "高职业 15、大赛 14、左脚逆足右边锋，成长空间巨大。",
      "keyAttributes": [
        { "name": "CA", "value": 115 },
        { "name": "PA", "value": 148 },
        { "name": "内锋评分", "value": 12.4 }
      ],
      "comment": "【高性价比小妖】完美契合右路内切边锋定位，买来轮换 1 赛季即可接班主力。",
      "uid": 900101
    }
  ],
  "mentoring": {
    "rules": [
      "【建组门槛】FM24 每个辅导小组至少需要 3 名一线队球员，导师声望/更衣室影响力需高于学员。",
      "【青训协同】将 16~18 岁重点青训提入一线队并勾选「可参加 U19 比赛 → 90 分钟」，兼顾顶级辅导与实战。",
      "【严防负向传染】避免将低职业/低意志力的高影响力老将放入辅导组。"
    ],
    "groups": [
      {
        "id": "demo-group-1",
        "name": "第 1 组：前场攻击手组",
        "unit": "进攻组 · 3人",
        "goal": "将 19 岁神锋 Liam Mercer 的意志力从 8 拉升至 13+，同步稳固 Kenji Takahashi 的职业素养。",
        "tip": "队长 Mateo Alvarez 性格极佳（职业 16 / 意志 15 / 争议 3），是完美的前场导师。",
        "members": [
          {
            "name": "Mateo Alvarez",
            "role": "主导师",
            "meta": "29岁 · AML · 128/132",
            "traits": [
              { "name": "职业", "value": 16 },
              { "name": "意志", "value": 15 },
              { "name": "抗压", "value": 15 },
              { "name": "争议", "value": 3, "inverse": true }
            ],
            "note": "更衣室领袖，无任何负面性格。",
            "uid": 900003
          },
          {
            "name": "Liam Mercer",
            "role": "核心学员",
            "meta": "19岁 · ST · 112/158",
            "traits": [
              { "name": "意志", "value": 8 },
              { "name": "职业", "value": 12 },
              { "name": "野心", "value": 14 }
            ],
            "note": "重点改造意志力，拉起来后 CA 成长速度将明显加快。",
            "uid": 900002
          },
          {
            "name": "Kenji Takahashi",
            "role": "核心学员",
            "meta": "22岁 · AMC · 127/146",
            "traits": [
              { "name": "职业", "value": 13 },
              { "name": "意志", "value": 12 },
              { "name": "抗压", "value": 11 }
            ],
            "note": "补强抗压与意志力，向 146 潜力上限冲刺。",
            "uid": 900004
          }
        ]
      },
      {
        "id": "demo-group-2",
        "name": "第 2 组：中后场防线组",
        "unit": "防守组 · 3人",
        "goal": "用 Marco Bellini + Tomasz Kowalski 双导师带飞 21 岁中卫 Ibrahima Diallo。",
        "tip": "双导师性格高度一致，传授稳定且高效。",
        "members": [
          {
            "name": "Marco Bellini",
            "role": "主导师",
            "meta": "26岁 · DC · 127/131",
            "traits": [
              { "name": "职业", "value": 15 },
              { "name": "意志", "value": 15 },
              { "name": "抗压", "value": 14 }
            ],
            "note": "后防绝对核心与模范职业性格。",
            "uid": 900009
          },
          {
            "name": "Tomasz Kowalski",
            "role": "副导师",
            "meta": "27岁 · DM · 124/126",
            "traits": [
              { "name": "职业", "value": 15 },
              { "name": "意志", "value": 16 },
              { "name": "忠诚", "value": 15 }
            ],
            "note": "超高意志力与职业素养辅助强化防线心态。",
            "uid": 900007
          },
          {
            "name": "Ibrahima Diallo",
            "role": "核心学员",
            "meta": "21岁 · DC · 121/144",
            "traits": [
              { "name": "职业", "value": 11 },
              { "name": "意志", "value": 10 },
              { "name": "抗压", "value": 10 }
            ],
            "note": "身体素质顶级，补齐职业与意志力即可成为欧战级中卫。",
            "uid": 900010
          }
        ]
      }
    ],
    "avoid": [
      {
        "name": "示例避坑提醒（低意志/高争议老将）",
        "reason": "不要将意志力 < 10 或争议 > 13 的资深球员放进辅导小组，避免反向拉低年轻核心的隐藏属性。"
      }
    ]
  }
};
