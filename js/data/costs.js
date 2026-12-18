/* =========================================================
   行动页 · 救助成本估算器的单价表
   ---------------------------------------------------------
   改价格只改这个文件，页面与交互代码都不用动。

   两套渠道差价很大（流浪猫绝育公益价与门市价能差五到十倍），
   所以每个项目都写两组数：public = 公益渠道，clinic = 普通宠物医院。
   数组是 [下限, 上限]，单位是元；按次计价的项目直接给一次的钱，
   按天/按针/按罐的项目由页面上的数量框乘上去。

   数据口径：2026 年 11—12 月公开报价与常见区间，实际以医院当日报价为准。
   ========================================================= */

window.CL_COSTS = {

  /* 顶部两个渠道开关 */
  channels: [
    {
      id: 'public',
      name: '公益渠道',
      hint: '动物保护组织合作的医院，流浪猫绝育按公益价'
    },
    {
      id: 'clinic',
      name: '普通宠物医院',
      hint: '就近就医、夜间急诊，按门市价'
    }
  ],

  /* 勾选项目。unit 是计价单位，qty 有值才出现数量框 */
  items: [
    {
      id: 'neuter',
      name: '绝育',
      unit: '一次',
      note: '公猫母猫差价大',
      price: { public: [58, 158], clinic: [400, 1200] }
    },
    {
      id: 'exam',
      name: '术前检查',
      unit: '一次',
      note: '血常规加生化，绝育前一般都要做',
      price: { public: [140, 350], clinic: [200, 500] }
    },
    {
      id: 'vaccine',
      name: '猫三联',
      unit: '每针',
      note: '未免疫的猫要打两到三针，间隔三到四周',
      qty: { min: 1, max: 3, def: 1 },
      price: { public: [60, 120], clinic: [80, 150] }
    },
    {
      id: 'rabies',
      name: '狂犬疫苗',
      unit: '一针',
      note: '满三月龄接种，和猫三联分开算',
      price: { public: [50, 100], clinic: [50, 120] }
    },
    {
      id: 'dewormIn',
      name: '体内驱虫',
      unit: '一次',
      note: '按体重给药，救助猫通常先做一轮',
      price: { public: [20, 60], clinic: [30, 60] }
    },
    {
      id: 'dewormOut',
      name: '体外驱虫',
      unit: '一次',
      note: '跳蚤、耳螨，滴剂为主',
      price: { public: [60, 120], clinic: [30, 150] }
    },
    {
      id: 'stay',
      name: '住院',
      unit: '每天',
      note: '术后观察或伤病治疗，按天累计',
      qty: { min: 1, max: 7, def: 1 },
      price: { public: [100, 250], clinic: [100, 300] }
    },
    {
      id: 'milk',
      name: '幼猫代乳',
      unit: '每罐',
      note: '三百克装，一只幼猫一个月约吃掉一罐',
      qty: { min: 1, max: 6, def: 2 },
      price: { public: [20, 40], clinic: [20, 130] }
    },
    {
      id: 'bottle',
      name: '奶瓶或针管',
      unit: '一套',
      note: '喂奶用，可反复清洗',
      price: { public: [10, 30], clinic: [10, 30] }
    },
    {
      id: 'heat',
      name: '加热垫',
      unit: '一个',
      note: '未断奶幼猫要保温',
      price: { public: [30, 80], clinic: [30, 80] }
    },
    {
      id: 'trap',
      name: '诱捕笼',
      unit: '借用',
      note: '公益渠道多为借笼，押金归还时退回',
      price: { public: [0, 0], clinic: [38, 300] },
      priceText: { public: '押金一百，归还退回' }
    },
    {
      id: 'carrier',
      name: '航空箱',
      unit: '一个',
      note: '运输必备，硬质带锁扣，可反复用',
      price: { public: [80, 200], clinic: [80, 200] }
    }
  ],

  /* 三个示例组合：点一下就勾好，用来看量级 */
  presets: [
    {
      id: 'tnr',
      name: '健康成年猫做 TNR',
      picks: [{ id: 'neuter', qty: 1 }, { id: 'dewormIn', qty: 1 }]
    },
    {
      id: 'sick',
      name: '伤病猫送医三天',
      picks: [
        { id: 'exam', qty: 1 },
        { id: 'stay', qty: 3 },
        { id: 'dewormIn', qty: 1 },
        { id: 'vaccine', qty: 2 }
      ]
    },
    {
      id: 'kitten',
      name: '落单幼猫养到断奶',
      picks: [
        { id: 'milk', qty: 3 },
        { id: 'bottle', qty: 1 },
        { id: 'heat', qty: 1 },
        { id: 'dewormIn', qty: 1 }
      ]
    }
  ]
};
