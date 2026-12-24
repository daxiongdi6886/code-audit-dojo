// 「学原理」模块：6 篇零基础代码写作逻辑与多场景实战拆解讲义
// 每篇均按「人脑手工 SOP ↔ Python 代码 ↔ 为什么这么写」详细说明

export const LESSONS = [
  {
    id: 1,
    tag: "基础心法",
    title: "读懂代码的万能钥匙：5 段式流水线",
    subtitle: "忘掉编程术语！写代码本质上是给一个极其死板、但手速极快的实习生写一份 SOP 操作说明书。",
    takeaway: "审任何 AI 脚本都别逐字死磕，先按「摆工具 → 摊账本 → 洗菜 → 算账 → 验平交卷」切成 5 块，逐块核对即可。",
    sections: [
      {
        heading: "1. 为什么代码总要写 import pandas as pd？",
        sop: "开工前先把 Excel 处理工具箱拿出来，顺手给它起个短外号叫 pd。",
        code: [
          "import pandas as pd",
          "from decimal import Decimal"
        ],
        why: "as 就是“简称”的意思，就像审计报告开头写“某某公司（以下简称‘该公司’）”。不起简称的话，后面每行都得写长长的 pandas.read_excel；起了简称写 pd.read_excel 更利索。同理，常见简称还有 pa（Pandera 安检校验）、np（NumPy 数学计算）。"
      },
      {
        heading: "2. 为什么到处都是等号 =？它不是“等于”！",
        sop: "把打开的整张 Excel 表装进一个带标签的文件夹里，后面随时按标签喊它。",
        code: [
          'pay = pd.read_excel("SAP付款表.xlsx")',
          'inv = pd.read_excel("已收发票表.xlsx")'
        ],
        why: "在代码里，单个等号 = 表示“装进盒子起外号”（赋值），真正判断左右相不相等用的是双等号 ==。这里把两张表分别起外号叫 pay 和 inv，后面就不用每次重复写完整文件名了。"
      },
      {
        heading: "3. 90% 的数据处理脚本，永远是这 5 段固定顺序",
        sop: "先拿工具 → 再摊开原表 → 再洗干净脏数据 → 再做筛选/关联/汇总 → 最后验平并另存交卷。",
        code: [
          "# 第1段：摆工具（import）",
          "# 第2段：摊账本（read_excel 读入原表）",
          "# 第3段：洗菜切菜（去空格、转日期、去重、查空值）",
          "# 第4段：真正算账（筛选、merge 关联、groupby 汇总）",
          "# 第5段：验平交卷（勾稽校验 + to_excel 另存新文件）"
        ],
        why: "为什么必须按这个顺序？因为电脑毫无常识：没读表算不了；没洗空格和日期，关联就会对不上；没验平就导出，错误就会溜进最终底稿。记住 5 句审代码口诀：读全了吗？洗坏了吗？连反了吗？算歪了吗？盖原表了吗？"
      }
    ]
  },
  {
    id: 2,
    tag: "核心结构",
    title: "看懂全部代码的 3 种积木：顺序、岔路口、重复机",
    subtitle: "零基础看代码最怕看到缩进就头晕。其实不管脚本写多长，控制逻辑永远只有这 3 种积木。",
    takeaway: "记住一条铁律：向右缩进 4 格，就代表“归上面那句话管”。凡是只需要做一次的动作（如总计归零），必须顶格放在循环外面！",
    sections: [
      {
        heading: "积木 ① 顺序执行（从上往下，一棒接一棒）",
        sop: "先按计算器归零，再把两笔钱加上去，最后看总数。顺序绝对不能颠倒。",
        code: [
          'total = Decimal("0")',
          'total += Decimal("1200.50")',
          'total += Decimal("800.00")'
        ],
        why: "电脑像车间流水线一样严格从第 1 行走到最后一行。+= 的意思是“在原来的基础上再累加”，就像计算器连续按 + 号。"
      },
      {
        heading: "积木 ② 岔路口（if / elif / else 条件分支）",
        sop: "按费用审批权限表自动分流：5 万元及以上报总裁，1 万到 5 万报总监，1 万以下报部门经理。",
        code: [
          "if amount >= 50000:",
          '    approver = "总裁审批"',
          "elif amount >= 10000:",
          '    approver = "财务总监审批"',
          "else:",
          '    approver = "部门经理审批"'
        ],
        why: "if 就是“如果”，elif 就是“否则如果”，else 就是“其余所有情况”。注意每段条件后面都有冒号 :，下面缩进 4 格的那行只有在条件成立时才会执行。审代码时重点盯紧 >= 和 > 有没有写错边界！"
      },
      {
        heading: "积木 ③ 重复机（for 循环 + 缩进管辖铁律）",
        sop: "把 500 张发票逐张拿出来累加总金额：先在循环外面把篮子归零一次，再逐张往里加。",
        code: [
          'total = Decimal("0")',
          "for idx, row in df.iterrows():",
          '    amount = Decimal(str(row["金额"]))',
          "    total += amount",
          'print(f"500张发票总金额：{total}")'
        ],
        why: "看缩进就能分清谁归谁管：第 1 行 total = Decimal(\"0\") 顶格写在循环外面，所以只归零一次；第 3–4 行向右缩进 4 格，归 for 管，所以 500 张发票每张都会重做一遍；第 5 行又回到顶格，表示等 500 张全加完后才打印一次最终结果。"
      }
    ]
  },
  {
    id: 3,
    tag: "实战案例 ①",
    title: "完整拆解：SAP 付款台账与收票清单核对",
    subtitle: "需求：查出“2025年单笔付款 5 万元及以上、但至今没收到发票”的挂账，按供应商汇总并另存底稿。",
    takeaway: "整段代码就像流水线接力：pay（原表）→ big_pay（大额）→ merged（关联）→ no_inv（未收票）→ summary（汇总表）。",
    sections: [
      {
        heading: "第 1–2 段：摆工具 + 摊开两张账本（保住前导零）",
        sop: "拿出 pandas 工具，打开付款表和发票表，强制把“凭证号”设为文本格式。",
        code: [
          "import pandas as pd",
          'pay = pd.read_excel("SAP付款表.xlsx", dtype={"凭证号": str})',
          'inv = pd.read_excel("已收发票表.xlsx", dtype={"凭证号": str})'
        ],
        why: "为什么必须加 dtype={\"凭证号\": str}？因为 SAP 凭证号常以 000 开头，不指定文本格式，pandas 会自动当成数字把前导零吃掉，后面两张表就彻底对不上了。"
      },
      {
        heading: "第 3 段：洗菜切菜（转真日期 + 去空格 + 右表去重）",
        sop: "把付款日期转成标准日期、两张表凭证号剪掉首尾隐形空格、发票表按凭证号去重。",
        code: [
          'pay["付款日期"] = pd.to_datetime(pay["付款日期"])',
          'pay["凭证号"] = pay["凭证号"].str.strip()',
          'inv["凭证号"] = inv["凭证号"].str.strip()',
          'inv = inv.drop_duplicates(subset=["凭证号"])'
        ],
        why: "三道防坑缺一不可：① 不转日期，文本比大小会把 10 月判成小于 2 月；② 不去空格，肉眼一样的凭证号会匹配失败；③ 右表不去重，一笔付款如果对应 2 条发票记录，后面关联会把付款金额翻倍！"
      },
      {
        heading: "第 4 段：真正算账（筛选 → 左连接 → 分组汇总）",
        sop: "先筛 2025 年且 >= 5 万付款 → 再左连接发票表挑出“仅左表有” → 最后按供应商求和（保留空供应商）。",
        code: [
          'big_pay = pay[(pay["付款日期"] >= "2025-01-01") & (pay["金额"] >= 50000)]',
          'merged = pd.merge(big_pay, inv, on="凭证号", how="left", indicator=True, validate="many_to_one")',
          'no_inv = merged[merged["_merge"] == "left_only"]',
          'summary = no_inv.groupby("供应商", dropna=False)["金额"].sum().reset_index()'
        ],
        why: "这 4 行就是核心审计口径：& 表示“并且”，>= 含 5 万本数；查缺失异常必须用 how=\"left\"（用 inner 会把未收票全删掉）；validate=\"many_to_one\" 锁死防翻倍；groupby 加 dropna=False 防止漏掉未填供应商的挂账。"
      },
      {
        heading: "第 5 段：试算勾稽 + 另存新文件交卷",
        sop: "核对汇总表合计数 == 未收票明细总额，不平立刻报错停下，平了才导出新底稿。",
        code: [
          'if summary["金额"].sum() != no_inv["金额"].sum():',
          '    raise ValueError("汇总总额与未收票明细不平，请检查！")',
          'summary.to_excel("未收票异常底稿_v1.xlsx", index=False)'
        ],
        why: "!= 表示“不等于”，raise 主动拉响警报中止运行；导出时用带版本号的新文件名，绝对不覆盖原始底稿。"
      }
    ]
  },
  {
    id: 4,
    tag: "实战案例 ②",
    title: "完整拆解：1–12 月多 Sheet 合并与大额抽凭",
    subtitle: "需求：财务发来一份包含「1月」到「12月」12 个工作表的差旅费台账，需合并全年数据并抽出 5 万元及以上大额凭证。",
    takeaway: "遇到多工作表 Excel，第一时间看 read_excel 有没有写 sheet_name=None；遇到“及以上”，盯紧 >= 有没有漏等号。",
    sections: [
      {
        heading: "第 1–2 段：一次性读入全部 12 个工作表并上下拼接",
        sop: "不是只打开第 1 页，而是把 12 个月标签页全读进来，像复制粘贴一样上下拼成一张年度总表。",
        code: [
          "import pandas as pd",
          'sheets = pd.read_excel("2025年差旅费.xlsx", sheet_name=None)',
          "all_df = pd.concat(sheets.values(), ignore_index=True)"
        ],
        why: "pd.read_excel 默认只读第 1 个工作表（1月）！只有加上 sheet_name=None 才会把全部工作表打包读进字典 sheets 里；随后用 pd.concat(sheets.values(), ignore_index=True) 把 12 张表上下首尾拼成一张连续编号的总表。"
      },
      {
        heading: "第 3–4 段：记录来源并按边界条件全量抽凭",
        sop: "核对全年总笔数与总金额，再按“5 万元及以上（含本数）”精准筛选出需要查原始附件的样本。",
        code: [
          'print(f"已合并 {len(sheets)} 个工作表，共 {len(all_df)} 笔记录")',
          'samples = all_df[all_df["报销金额"] >= 50000]',
          'dept_stat = all_df.groupby("部门", dropna=False)["报销金额"].sum().reset_index()'
        ],
        why: "先打印合并了几个工作表、共多少笔，相当于做底稿时的“完整性核对”；筛选写 >= 50000 才不会漏掉正好 5 万元整的高风险卡线报销单。"
      },
      {
        heading: "第 5 段：分工作表导出成一份标准化审计底稿",
        sop: "把“分部门汇总”和“大额抽凭明细”分别写进同一个新 Excel 的两个标签页里，干净交卷。",
        code: [
          'with pd.ExcelWriter("差旅费审计底稿_v1.xlsx") as writer:',
          '    dept_stat.to_excel(writer, sheet_name="分部门汇总", index=False)',
          '    samples.to_excel(writer, sheet_name="5万及以上抽凭", index=False)'
        ],
        why: "pd.ExcelWriter 就像新建一个空白多标签 Excel 工作簿，缩进在 with 下面的两行分别把两张表放进不同标签页，写完后自动安全保存关闭。"
      }
    ]
  },
  {
    id: 5,
    tag: "实战案例 ③",
    title: "完整拆解：银行流水 OCR 拼接与逐行余额防断档",
    subtitle: "需求：把多页扫描件 OCR 识别出的银行流水拼成总表，要求一旦有识别乱码、漏扫页面或串行，必须立刻报错定位。",
    takeaway: "涉及资金与 OCR 扫描件，绝不能只用 try...except 吞掉乱码，必须叠加“Decimal 精确转换 + 逐行余额连续性勾稽”双保险。",
    sections: [
      {
        heading: "第 1–2 段：循环读入多页流水并上下拼接",
        sop: "先在循环外面准备好空篮子 tables，逐页读取放进去，再拼成总流水表。",
        code: [
          "import pandas as pd",
          "from decimal import Decimal",
          'files = ["流水_P1.xlsx", "流水_P2.xlsx", "流水_P3.xlsx"]',
          "tables = []",
          "for f in files:",
          "    tables.append(pd.read_excel(f))",
          "flow = pd.concat(tables, ignore_index=True)"
        ],
        why: "注意 tables = [] 顶格写在 for 循环外面，确保每读一页只是往里追加（append），绝不会把前面几页清空覆盖。"
      },
      {
        heading: "第 3 段：逐笔用高精度 Decimal 校验金额（绝不静默吞错）",
        sop: "逐行把收入、支出、余额转成精确货币数字，遇到 OCR 乱码立刻报错停下并报出具体行号。",
        code: [
          'for col in ["收入", "支出", "余额"]:',
          "    for idx, val in enumerate(flow[col]):",
          "        try:",
          '            Decimal(str(val)) if pd.notna(val) else Decimal("0")',
          "        except Exception:",
          '            raise ValueError(f"第{idx+2}行「{col}」列存在OCR乱码：{val}")'
        ],
        why: "这里的 try...except 是正确示范：出错时不是悄悄填 0 或 pass，而是用 raise 立刻报警停下，并且精准报出 Excel 第几行（idx+2）、哪一列出了什么乱码。"
      },
      {
        heading: "第 4–5 段：逐行余额勾稽检验（防漏扫页/OCR 串行）",
        sop: "从第 2 行起逐行验算“上一行余额 + 本行收入 - 本行支出 == 本行余额”，发现断档立即拦截，全平才导出。",
        code: [
          'prev_bal = flow["余额"].shift(1)',
          'expected = prev_bal + flow["收入"].fillna(0) - flow["支出"].fillna(0)',
          'broken = flow.iloc[1:][expected.iloc[1:] != flow["余额"].iloc[1:]]',
          "if len(broken) > 0:",
          '    raise ValueError(f"发现 {len(broken)} 处银行流水余额断档，请核查漏扫页！")',
          'flow.to_excel("银行流水_已验平_v1.xlsx", index=False)'
        ],
        why: "shift(1) 能直接拿到上一行的余额；iloc[1:] 表示从第 2 行开始比对（因为第 1 行没有上一行）。只要中间少扫了半页，上下余额立刻对不上，程序第一时间帮你揪出来。"
      }
    ]
  },
  {
    id: 6,
    tag: "实战案例 ④",
    title: "完整拆解：销售净收入与加权采购均价（保留红字、不填 0）",
    subtitle: "需求：计算扣除退货红字后的真实净销售收入，并计算剔除空单价后的真实加权平均单价，把缺单价行单独留存核查。",
    takeaway: "财务数据两大禁区：① 绝不对金额用 .abs() 抹掉红字负号；② 算均价前绝不用 .fillna(0) 把空单价填成 0，且要按“总金额÷总数量”算加权均价。",
    sections: [
      {
        heading: "第 1–2 段：读入销售明细，原样保留红字负号算净收入",
        sop: "读表后绝不取绝对值，直接带正负号求净收入，同时单独把负数退货金额算出来披露。",
        code: [
          "import pandas as pd",
          'sales = pd.read_excel("SAP销售开票清单.xlsx")',
          'refund_amt = sales.loc[sales["含税金额"] < 0, "含税金额"].sum()',
          'net_sales = sales["含税金额"].sum()'
        ],
        why: "正常开票为正、退货折让红字为负，直接原样 .sum() 才能正负相抵算出真实净收入；如果误用 .abs()，50 万退货会变成 +50 万收入，虚增整整 100 万！"
      },
      {
        heading: "第 3–4 段：拆分空单价行，按加权口径算真实均价",
        sop: "把单价为空的赠品/漏录行单独挑出来，只对有有效单价和数量的正常行计算“总金额 ÷ 总数量”。",
        code: [
          'missing_price = sales[sales["单价"].isna()]',
          'valid_sales = sales[sales["单价"].notna() & (sales["数量"] > 0)]',
          'weighted_price = valid_sales["含税金额"].sum() / valid_sales["数量"].sum()'
        ],
        why: "这里避开了两个高频 AI 坑：① 用 isna() / notna() 拆分而不是 fillna(0)，既不把赠品当 0 元摊薄均价，又保留了缺价异常线索；② 用总金额除以总数量算加权均价，防止 1 公斤小样把 100 吨大单均价拉歪。"
      },
      {
        heading: "第 5 段：打印口径汇总并导出异常留痕",
        sop: "在屏幕清晰汇报净收入、红字金额、加权均价和缺单价条数，并把缺单价清单单独导出复核。",
        code: [
          'print(f"净销售收入：{net_sales:,.2f}，红字退货：{refund_amt:,.2f}，加权均价：{weighted_price:.2f}")',
          'missing_price.to_excel("单价缺失待核查清单_v1.xlsx", index=False)'
        ],
        why: "规范的审计脚本不仅算对最终数字，还会把所有清洗剔除出来的异常行单独落盘留痕，确保审计底稿 100% 可溯源。"
      }
    ]
  }
];
