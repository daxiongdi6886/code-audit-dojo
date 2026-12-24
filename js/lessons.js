// 「学原理」模块（零基础双语字幕版）：12 课由浅入深，每一行代码均配大白话逐行翻译与缩写解释

export const LESSONS = [
  {
    id: 1,
    tag: "入门① 认识缩写与骨架",
    title: "零基础第 1 课：先认清常见英文缩写，再看懂 5 段骨架",
    subtitle: "看不懂代码，80% 是因为被一堆英文缩写吓到了。其实它们只是程序员偷懒少打字的“外号”，认完这几个，代码瞬间变中文！",
    takeaway: "记住两件事：① pd/df/str/idx 这些全是图省事起的“外号”；② 任何数据处理脚本，永远是“拿工具 → 读表 → 清洗 → 算账 → 导出”这 5 步。",
    sections: [
      {
        heading: "1. 先认熟这 8 个最常见的英文缩写（以后见了不再发懵）",
        sop: "不用背，把它们当成财务里的简称（比如“应收”简写 AR、“采购订单”简写 PO）就行。",
        code: [
          { code: "# pd  = pandas（处理 Excel 表格的主力工具箱）", plain: "看到 pd.xxx，一律翻译成“用 Excel 工具箱去做……”" },
          { code: "# df  = DataFrame（读进电脑内存的“整张电子表格”）", plain: "看到 df，一律翻译成“这张表”" },
          { code: "# str = string（纯文本/文字格式）", plain: "看到 str，一律翻译成“当成文字（比如保住编号前面的 000）”" },
          { code: "# idx = index（行号，从 0 开始数）", plain: "看到 idx，一律翻译成“第几行”" },
          { code: "# pay / inv / ar / po = 付款表 / 发票表 / 应收表 / 采购表", plain: "这些都是作者自己起的英文短外号，方便少打字，换成中文意思完全一样" }
        ],
        why: "AI 写代码为了省事，几乎每份脚本都会用 pd、df、str、idx 这几个缩写。你只要在脑子里把它们自动替换成“工具箱、这张表、文字、行号”，阅读难度立刻减半！"
      },
      {
        heading: "2. 看懂开头最常见的两句话：as（简称）与 =（装进盒子）",
        sop: "开工前先搬出 Excel 工具箱起个简称叫 pd，再把两张表打开分别起外号叫 pay 和 inv。",
        code: [
          { code: "import pandas as pd", plain: "把 pandas（Excel 工具箱）搬出来，以下简称 pd（as = 简称）" },
          { code: 'pay = pd.read_excel("SAP付款表.xlsx")', plain: "用工具箱打开《SAP付款表.xlsx》，装进一个叫 pay（付款表）的盒子里" },
          { code: 'inv = pd.read_excel("已收发票表.xlsx")', plain: "用工具箱打开《已收发票表.xlsx》，装进一个叫 inv（发票表）的盒子里" }
        ],
        why: "两个最容易误解的点：① as 就是“以下简称”，跟审计报告里写“某某公司（以下简称‘该公司’）”一模一样；② 单个等号 = 不是数学里的“等于”，而是“起外号/装盒子”，把右边的整张表装进左边的名字里，后面只要喊 pay 就代表整张付款表。"
      },
      {
        heading: "3. 90% 的财务代码，永远是固定的“5 段流水线”",
        sop: "就像手工做审计底稿：拿工具 → 摊开原表 → 清洗脏数据 → 筛选/关联/汇总 → 验平交卷。",
        code: [
          { code: "# 第 1 段：摆工具（import 搬出工具箱）", plain: "审代码时扫一眼就行，顺手看算钱有没有拿高精度工具 Decimal" },
          { code: "# 第 2 段：摊账本（read_excel 读入原表）", plain: "重点盯：多页工作表读全了吗？编号前面的 000 保住了吗？" },
          { code: "# 第 3 段：洗菜切菜（去空格、转日期、去重）", plain: "重点盯：有没有把空单价错填成 0？有没有把红字负号去掉了？" },
          { code: "# 第 4 段：真正算账（筛选、关联、分组汇总）", plain: "重点盯：关联方向反没反？右表会不会把金额翻倍？汇总丢没丢空部门？" },
          { code: "# 第 5 段：验平交卷（核对总数 + to_excel 导出）", plain: "重点盯：导出文件名是不是新名字？有没有不小心覆盖原始底稿？" }
        ],
        why: "以后你打开 AI 写的任何长脚本，千万别从第一个字母死磕！先用眼睛把它切成这 5 块，逐块问上面那 5 句话，立刻就能抓住重点。"
      }
    ]
  },
  {
    id: 2,
    tag: "入门② 符号解码",
    title: "看懂代码里那些奇怪的符号：[]、()、{}、~、!=、&",
    subtitle: "零基础看代码眼花，往往是因为满屏括号和怪符号。其实高频符号总共就 8 个，对照下面的逐行白话 1 分钟全认全。",
    takeaway: "口诀：中括号 [] 取列或筛选，小括号 () 下指令干活，花括号 {} 配成对，& 并且 / | 或者 / ~ 排除。",
    sections: [
      {
        heading: "1. 三种括号各管一摊，绝不混用",
        sop: "小括号 () 表示执行一个动作；花括号 {} 写配对规则；中括号 [] 用来取出表格里的某一列或按条件筛选。",
        code: [
          { code: 'df = pd.read_excel("账表.xlsx", dtype={"凭证号": str})', plain: "小括号()里是读表指令；花括号{}里配对写明“凭证号这一列按文本(str)读”" },
          { code: 'big = df[df["金额"] >= 50000]', plain: "里面 df[\"金额\"] 用中括号取出“金额”列；外面 df[...] 只留 >= 5 万的行，起名叫 big（大额表）" }
        ],
        why: "看到带小括号的词（如 read_excel(...)），就知道它在“执行一个动作”；看到 表名[\"列名\"]，就知道它在“点名取出这一列”。"
      },
      {
        heading: "2. 条件组合三剑客：&（并且）、|（或者）、~（排除）",
        sop: "筛出“金额大于等于 5 万，并且客户名称不包含‘内部’”的外部大额单据。",
        code: [
          { code: 'cond1 = df["金额"] >= 50000', plain: "定好条件 1（cond = condition 条件）：金额大于等于 50000" },
          { code: 'cond2 = ~df["客户名称"].str.contains("内部", na=False)', plain: "定好条件 2：波浪号 ~ 表示“排除”，也就是客户名称里不包含“内部”" },
          { code: "result = df[cond1 & cond2]", plain: "用 & 把两个条件绑在一起（同时满足条件 1 并且满足条件 2），装进 result（结果表）" }
        ],
        why: "在审 AI 代码时，看到波浪号 ~ 要立刻警觉：它表示“排除/剔除”，一定要核对 AI 有没有在这里悄悄把不该剔除的关联方或异常行踢掉了！"
      },
      {
        heading: "3. 比较符号（== / !=）与 f\"...\" 自动填数模板",
        sop: "判断借方和贷方是不是不相等，如果不平，就把差额自动填进提示文字里打印出来。",
        code: [
          { code: "if total_debit != total_credit:", plain: "如果（if）借方总额 不等于（!=）贷方总额：" },
          { code: "    diff = total_debit - total_credit", plain: "算出两边的差额（diff = difference 差异）" },
          { code: '    print(f"借贷不平，差额为：{diff} 元")', plain: "在屏幕打印提醒；引号前加 f，意思是把 {diff} 自动替换成上面算出来的真实数字" }
        ],
        why: "记住区分三个等号家族：单个 = 是装盒子起外号，双等号 == 是判断是否相等，感叹号加等号 != 是判断是否不相等。"
      }
    ]
  },
  {
    id: 3,
    tag: "入门③ 3种容器",
    title: "装数据的 3 种容器：列表 []、字典 {}、表格 DataFrame",
    subtitle: "为什么代码一会儿用 []，一会儿用 {}，一会儿又是 df？把它们当成办公室里的 3 种收纳工具，一眼就分清。",
    takeaway: "列表 [] = 按顺序排队的一串清单；字典 {} = 带标签的对照表；DataFrame（简称 df）= 完整的 Excel 二维电子表格。",
    sections: [
      {
        heading: "容器 ① 列表 []（按顺序排队的一串清单）",
        sop: "把要处理的几个文件名，或者要核对的几个列名，按顺序排成一队装起来。",
        code: [
          { code: 'files = ["1月.xlsx", "2月.xlsx", "3月.xlsx"]', plain: "用中括号 [] 建一个文件清单（files），按顺序装着 1、2、3 月三个文件名" },
          { code: 'key_cols = ["供应商名称", "发票号码", "价税合计"]', plain: "建一个重点列清单（key_cols = 关键列），装了 3 个要核对的列名" },
          { code: 'files.append("4月.xlsx")', plain: "往 files 清单末尾追加（append）一个新的“4月.xlsx”" }
        ],
        why: "只要看到中括号里用逗号隔开的一串东西，就是列表。它就像一摞按顺序排好的纸质单据，最常配合 for 循环一张一张拿出来处理。"
      },
      {
        heading: "容器 ② 字典 {}（带标签的档案柜 / 对照表）",
        sop: "把“公司代码 → 公司名称”或“列名 → 格式要求”配成一对一对的映射关系。",
        code: [
          { code: 'col_types = {"凭证号": str, "供应商编码": str}', plain: "用花括号 {} 建一张格式对照表：凭证号当文本(str)，供应商编码也当文本(str)" },
          { code: 'company_map = {"2607": "湖北食品", "2608": "襄阳食品"}', plain: "建一张公司代码对照表：2607 对应湖北食品，2608 对应襄阳食品" },
          { code: 'name = company_map["2607"]', plain: "按标签“2607”去档案柜里查，瞬间取出对应的“湖北食品”装进 name" }
        ],
        why: "字典就像 Excel 里的 VLOOKUP 对照表，左边是标签（键），右边是内容（值），中间用冒号 : 连起来。"
      },
      {
        heading: "容器 ③ 表格 DataFrame（简称 df，内存里的完整 Excel 表）",
        sop: "用 pd.read_excel 读进来的就是一张完整的电子表格，可以数行数、整列求和、筛选和透视。",
        code: [
          { code: 'df = pd.read_excel("销售明细.xlsx")', plain: "把《销售明细.xlsx》整张读进内存，起名叫 df（整张表）" },
          { code: 'print(f"共有 {len(df)} 行数据")', plain: "用 len(df) 数一下这张表总共有多少行（len = length 长度/行数），并打印出来" },
          { code: 'total = df["含税金额"].sum()', plain: "取出“含税金额”整列做加总求和（sum），把结果装进 total（总计）" }
        ],
        why: "你可以把 df 脑补成一张“不显示界面、但算得比 Excel 快 100 倍的电子表格”，几乎所有审计脚本的主角都是它。"
      }
    ]
  },
  {
    id: 4,
    tag: "入门④ 3种积木",
    title: "看懂全部代码的 3 种积木：顺序、岔路口、重复机",
    subtitle: "零基础看代码最怕看到缩进就发懵。其实不管脚本多长，控制电脑干活的逻辑永远只有这 3 种积木。",
    takeaway: "缩进铁律：向右空 4 格，就代表“归上面带冒号那句话管”。只做一次的动作（如总计归零），必须顶格放在循环外面！",
    sections: [
      {
        heading: "积木 ① 顺序执行（从上往下，一棒接一棒）",
        sop: "先按计算器归零，再把两笔钱依次加上去。",
        code: [
          { code: 'total = Decimal("0")', plain: "先把高精度总计（total）归零（Decimal = 财务专用高精度小数，不会算错尾差）" },
          { code: 'total += Decimal("1200.50")', plain: "在原来 total 的基础上再加上 1200.50（+= 就是“累加”）" },
          { code: 'total += Decimal("800.00")', plain: "继续累加 800.00，现在 total 精确等于 2000.50" }
        ],
        why: "电脑像流水线一样严格从第 1 行走到最后一行，所以“归零”必须写在“开始加”上面。"
      },
      {
        heading: "积木 ② 岔路口（if / elif / else 条件分支）",
        sop: "按公司费用审批权限表自动分流：5 万及以上报总裁，1 万到 5 万报总监，1 万以下报部门经理。",
        code: [
          { code: "if amount >= 50000:", plain: "如果（if）这笔金额（amount）大于等于 50000：" },
          { code: '    approver = "总裁审批"', plain: "（缩进 4 格，满足上面条件才走这里）审批人定为“总裁审批”" },
          { code: "elif amount >= 10000:", plain: "否则如果（elif = else if）金额大于等于 10000：" },
          { code: '    approver = "财务总监审批"', plain: "审批人定为“财务总监审批”" },
          { code: "else:", plain: "否则（else，也就是剩下不到 10000 的情况）：" },
          { code: '    approver = "部门经理审批"', plain: "审批人定为“部门经理审批”" }
        ],
        why: "每句条件末尾都有冒号 :，下面向右缩进 4 格的那行只有在对应条件成立时才会执行。审代码时重点盯紧 >= 和 > 有没有写反！"
      },
      {
        heading: "积木 ③ 重复机（for 循环 + 缩进管辖铁律）",
        sop: "把 500 张发票逐张拿出来累加总金额：先在循环外面归零一次，再逐张往里加，全部加完最后打印一次总数。",
        code: [
          { code: 'total = Decimal("0")', plain: "【顶格在循环外】先准备一个总金额篮子并归零（只归零一次！）" },
          { code: "for idx, row in df.iterrows():", plain: "【循环开始】把整张表(df)一行一行拆开（iterrows），每轮取出行号(idx)和这一行数据(row)" },
          { code: '    amount = Decimal(str(row["金额"]))', plain: "【缩进在循环内】把当前这一行的“金额”先转文本(str)再转高精度小数(Decimal)" },
          { code: "    total += amount", plain: "【缩进在循环内】把这一行的金额累加进总篮子 total" },
          { code: 'print(f"500张发票总金额：{total}")', plain: "【回到顶格在循环外】等 500 行全部循环加完后，才在最后打印一次总金额" }
        ],
        why: "看齐左边就能秒懂谁归谁管：缩进进去的 2 行会重复跑 500 遍；顶格写的第 1 行和第 5 行只跑 1 遍。如果第 1 行不小心也缩进进去了，每翻一张发票就会把篮子清空一次！"
      }
    ]
  },
  {
    id: 5,
    tag: "入门⑤ 函数def",
    title: "看懂 def 与 return：AI 为什么喜欢把代码打包起名？",
    subtitle: "看到稍微长一点的 AI 脚本，开头经常冒出一堆 def xxx(): ... return ...。别慌，它只是在“造一个自定义快捷按钮”。",
    takeaway: "def 只是“画好流程图造按钮”，此时还没开始干活；往下拉找到真正喊它名字（调用）的那一行，才是程序真正动手的地方！",
    sections: [
      {
        heading: "1. 造按钮（def）：把常用的清洗步骤打包起名",
        sop: "财务表里金额常混着千分位逗号和“元”字（如 \"1,250.50元\"），先把清洗单笔金额的动作打包成一个叫 clean_money 的快捷按钮。",
        code: [
          { code: "def clean_money(raw_val):", plain: "定义（def = define）一个叫“清洗金额(clean_money)”的快捷按钮，括号里 raw_val 是丢进去的原始值" },
          { code: '    text = str(raw_val).replace(",", "").replace("元", "").strip()', plain: "先把原始值转成文本(str)，替换掉逗号和“元”字，再剪掉前后空格(strip)" },
          { code: "    return Decimal(text)", plain: "把洗干净的文字转成高精度小数，并用 return（交出结果）递出来" }
        ],
        why: "电脑读到 def 这 3 行时，只是把“清洗金额”按钮造好放在桌边，**并不会立刻执行**。只有下面真正调用它时，它才会干活。"
      },
      {
        heading: "2. 按按钮（apply）：对一整列几千行批量按下这个快捷按钮",
        sop: "读入报销表，对“报销金额”这一列的每一行都自动按一遍刚造好的 clean_money 按钮。",
        code: [
          { code: 'df = pd.read_excel("报销台账.xlsx")', plain: "读取《报销台账.xlsx》整张表，起名叫 df" },
          { code: 'df["标准金额"] = df["报销金额"].apply(clean_money)', plain: "对“报销金额”整列批量应用（apply）上面的 clean_money 按钮，算出的干净数字存进新列“标准金额”" },
          { code: 'total = df["标准金额"].sum()', plain: "对洗干净的“标准金额”列求和，得到准确总额" }
        ],
        why: "以后看 AI 写的 200 行长脚本，先别在开头的 def 里迷路——直接拉到最底下看主流程调用了哪些按钮，再按需往上翻对应 def 的具体口径，效率立刻翻倍！"
      }
    ]
  },
  {
    id: 6,
    tag: "实战① 多表抽凭",
    title: "完整拆解：1–12 月多 Sheet 合并与大额抽凭",
    subtitle: "需求：财务发来一份包含「1月」到「12月」12 个工作表的差旅费台账，需合并全年并抽出 5 万元及以上大额凭证。",
    takeaway: "遇到多工作表 Excel，第一时间盯 read_excel 有没有写 sheet_name=None；遇到“及以上”，盯紧 >= 有没有漏等号。",
    sections: [
      {
        heading: "第 1–2 段：把 12 个月工作表全读进来，上下拼成全年总表",
        sop: "不是只读第 1 页，而是把 12 个工作表一次性全读进来，再像复制粘贴一样上下拼成一张总表。",
        code: [
          { code: "import pandas as pd", plain: "搬出 Excel 工具箱，简称 pd" },
          { code: 'sheets = pd.read_excel("2025年差旅费.xlsx", sheet_name=None)', plain: "读取全部工作表（sheet_name=None 表示一个不漏全读，不写则默认只读 1 月！）" },
          { code: "all_df = pd.concat(sheets.values(), ignore_index=True)", plain: "用 concat 把 12 张表上下首尾拼成一张全年总表(all_df)，并重新排连续行号" }
        ],
        why: "read_excel 不写 sheet_name 时默认只读第一个工作表，非常容易漏掉后 11 个月！加上 sheet_name=None 再 concat 拼接才是完整全年数据。"
      },
      {
        heading: "第 3–4 段：核对总笔数，按“含 5 万”边界抽凭并按部门汇总",
        sop: "先打印合并了几个表、共多少笔，再筛出金额 >= 50000 的大额单据，顺手按部门透视求和。",
        code: [
          { code: 'print(f"已合并 {len(sheets)} 个工作表，共 {len(all_df)} 笔记录")', plain: "打印实际合并了几个工作表、总共有多少行，做完整性核对" },
          { code: 'samples = all_df[all_df["报销金额"] >= 50000]', plain: "筛出报销金额“大于等于 50000”的抽凭样本（samples），含 5 万元整！" },
          { code: 'dept_stat = all_df.groupby("部门", dropna=False)["报销金额"].sum().reset_index()', plain: "按“部门”分组求和（dropna=False 保证“未填部门”的费用绝不丢弃），再拉平成普通表格" }
        ],
        why: "两个审计重点：① “及以上”必须写 >= 50000，写成 > 会漏掉最扎堆的 5 万整额单；② groupby 必须带 dropna=False，否则空部门费用会被静默扔掉。"
      },
      {
        heading: "第 5 段：导出成带两个标签页的新底稿",
        sop: "把“分部门汇总”和“5万及以上抽凭”分别写进同一个新 Excel 的两个工作表里。",
        code: [
          { code: 'with pd.ExcelWriter("差旅费审计底稿_v1.xlsx") as writer:', plain: "新建一个多工作表 Excel 写入器（简称 writer），起新文件名不覆盖原表" },
          { code: '    dept_stat.to_excel(writer, sheet_name="分部门汇总", index=False)', plain: "把分部门汇总表写进第一个标签页“分部门汇总”（index=False 不导出多余序号列）" },
          { code: '    samples.to_excel(writer, sheet_name="5万及以上抽凭", index=False)', plain: "把大额抽凭清单写进第二个标签页“5万及以上抽凭”，写完自动保存关闭" }
        ],
        why: "with ... as writer 是一种安全写法，保证下面缩进里的工作表全写完后自动保存关闭文件，不会损坏表格。"
      }
    ]
  },
  {
    id: 7,
    tag: "实战② 红字均价",
    title: "完整拆解：销售净收入与加权均价（保留红字、不填 0）",
    subtitle: "需求：算扣除退货红字后的真实净销售收入，并算剔除空单价后的加权平均单价，把缺单价行单独留存核查。",
    takeaway: "财务口径两大红线：① 绝不对金额用 .abs() 抹掉红字负号；② 算均价绝不用 .fillna(0) 把空单价填 0，且要按“总金额÷总数量”算加权均价。",
    sections: [
      {
        heading: "第 1–2 段：读入销售表，原样保留红字负号算净收入",
        sop: "读表后绝不取绝对值，直接带正负号求和，同时单独把负数退货总额算出来披露。",
        code: [
          { code: "import pandas as pd", plain: "搬出 Excel 工具箱，简称 pd" },
          { code: 'sales = pd.read_excel("SAP销售开票清单.xlsx")', plain: "读取 SAP 销售开票明细表，起外号叫 sales（销售表）" },
          { code: 'refund_amt = sales.loc[sales["含税金额"] < 0, "含税金额"].sum()', plain: "用 loc 精准挑出“含税金额 < 0”的红字退货行并求和，装进 refund_amt（退货额）" },
          { code: 'net_sales = sales["含税金额"].sum()', plain: "直接带正负号对全表求和，正销售自动抵扣负退货，得出真实净收入（net_sales）" }
        ],
        why: "如果 AI 顺手写了 .abs() 把负数变正数，50 万退货就会被当成 +50 万收入加进去，一来一回虚增 100 万！"
      },
      {
        heading: "第 3–4 段：拆分空单价行，按加权口径算真实均价",
        sop: "把单价为空的赠品/漏录行单独挑出来，只对有有效单价和数量的正常行算“总金额 ÷ 总数量”。",
        code: [
          { code: 'missing_price = sales[sales["单价"].isna()]', plain: "挑出“单价”为空（isna）的异常/赠品行，单独存进 missing_price（缺价清单）" },
          { code: 'valid_sales = sales[sales["单价"].notna() & (sales["数量"] > 0)]', plain: "只保留单价非空（notna）并且（&）数量大于 0 的正常有价销售行（valid_sales）" },
          { code: 'weighted_price = valid_sales["含税金额"].sum() / valid_sales["数量"].sum()', plain: "按加权平均口径计算：总金额 ÷ 总数量，避免 1kg 小样拉歪 100 吨大单均价" }
        ],
        why: "既没有用 fillna(0) 把空行当 0 元摊薄均价，也没有用 .mean() 算简单算术平均，完全符合财务成本与收入核算口径。"
      },
      {
        heading: "第 5 段：打印口径汇总，并把缺单价异常行单独导出留痕",
        sop: "屏幕清晰汇报 3 个核心数字，同时把缺单价清单单独导出 Excel 留给审计追查。",
        code: [
          { code: 'print(f"净收入：{net_sales:,.2f}，红字：{refund_amt:,.2f}，加权均价：{weighted_price:.2f}")', plain: "格式化打印（,.2f 表示带千分位逗号且保留两位小数）" },
          { code: 'missing_price.to_excel("单价缺失待核查清单_v1.xlsx", index=False)', plain: "把缺单价行单独导出留痕，确保底稿 100% 可溯源" }
        ],
        why: "好脚本不仅算对汇总数，还会把所有异常剔除项单独落盘留证。"
      }
    ]
  },
  {
    id: 8,
    tag: "实战③ 付款核对",
    title: "完整拆解：SAP 付款台账与收票清单核对",
    subtitle: "需求：查出“2025年单笔付款 5 万元及以上、但至今没收到发票”的挂账，按供应商汇总并另存底稿。",
    takeaway: "整段代码像车间接力：pay（原表）→ big_pay（大额）→ merged（关联）→ no_inv（未收票）→ summary（汇总表）。",
    sections: [
      {
        heading: "第 1–2 段：读入两张表，强制保住凭证号前导零",
        sop: "打开付款表（pay）和发票表（inv），把“凭证号”强制按文本读，防止 000123 变成 123。",
        code: [
          { code: "import pandas as pd", plain: "搬出 Excel 工具箱，简称 pd" },
          { code: 'pay = pd.read_excel("SAP付款表.xlsx", dtype={"凭证号": str})', plain: "读入付款表(pay)，强制把“凭证号”设成文本格式(str)保住前导零" },
          { code: 'inv = pd.read_excel("已收发票表.xlsx", dtype={"凭证号": str})', plain: "读入发票表(inv)，同样把“凭证号”设成文本格式(str)保证两边格式一致" }
        ],
        why: "两张表做关联（VLOOKUP/merge）前，关联字段格式必须一模一样，一边是文本一边是数字会全部匹配失败。"
      },
      {
        heading: "第 3 段：洗菜切菜（转真日期 + 去空格 + 右表去重）",
        sop: "付款日期转标准日期，两张表凭证号剪掉隐形空格，发票表按凭证号去重防翻倍。",
        code: [
          { code: 'pay["付款日期"] = pd.to_datetime(pay["付款日期"])', plain: "把付款日期转成电脑认得的标准日期格式（防止文本比大小漏掉 10/11/12 月）" },
          { code: 'pay["凭证号"] = pay["凭证号"].str.strip()', plain: "剪掉付款表凭证号前后看不见的隐形空格（等同 Excel 的 TRIM 函数）" },
          { code: 'inv["凭证号"] = inv["凭证号"].str.strip()', plain: "剪掉发票表凭证号前后的隐形空格" },
          { code: 'inv = inv.drop_duplicates(subset=["凭证号"])', plain: "把右表发票按凭证号去重（防一对多关联把付款金额翻倍）" }
        ],
        why: "这 4 行清洗做完，后面关联才不会出现“肉眼看着一样却对不上”或“金额莫名其妙翻倍”的惨案。"
      },
      {
        heading: "第 4–5 段：筛选 → 左连接挑未收票 → 汇总验平交卷",
        sop: "筛出 2025 年且 >= 5 万付款 → 左连接发票表挑“仅左表有” → 按供应商汇总 → 验平总额后另存新表。",
        code: [
          { code: 'big_pay = pay[(pay["付款日期"] >= "2025-01-01") & (pay["金额"] >= 50000)]', plain: "筛出 2025 年且金额 >= 5 万的大额付款，起名叫 big_pay" },
          { code: 'merged = pd.merge(big_pay, inv, on="凭证号", how="left", indicator=True, validate="many_to_one")', plain: "以付款为主表做左连接(how=\"left\")，加匹配来源标记(indicator=True)和防翻倍保险栓(validate)" },
          { code: 'no_inv = merged[merged["_merge"] == "left_only"]', plain: "只挑出 _merge 等于 \"left_only\"（仅左表有 = 付了款但没收到发票）的异常行" },
          { code: 'summary = no_inv.groupby("供应商", dropna=False)["金额"].sum().reset_index()', plain: "按供应商汇总未收票总额（dropna=False 保留空供应商），装进 summary（汇总表）" },
          { code: 'if summary["金额"].sum() != no_inv["金额"].sum(): raise ValueError("汇总不平！")', plain: "导出前验平：若汇总表总额不等于明细总额，立刻报错(raise)停下！" },
          { code: 'summary.to_excel("未收票异常底稿_v1.xlsx", index=False)', plain: "验平通过，另存为带版本号的新 Excel 底稿" }
        ],
        why: "查单边缺失异常绝对不能用 how=\"inner\"（内连接会把未收票全扔掉）；用 how=\"left\" + indicator=True 才是标准审计写法。"
      }
    ]
  },
  {
    id: 9,
    tag: "实战④ 账龄分段",
    title: "完整拆解：往来账龄自动分段（30/90/180/365 天）",
    subtitle: "需求：以 2025-12-31 为审计基准日，自动算出每笔未清应收款的账龄天数，归入 5 个账龄档位并按档位汇总。",
    takeaway: "审账龄脚本盯三点：① 基准日有没有写错；② 有没有负数账龄（未来日期）；③ 阶梯边界 <= 30 / <= 90 是否无重无漏。",
    sections: [
      {
        heading: "第 1–2 段：读入未清应收表，统一日期并算出账龄天数",
        sop: "把过账日期转成真日期，用审计基准日减去过账日期，直接得到每笔欠款的天数。",
        code: [
          { code: "import pandas as pd", plain: "搬出 Excel 工具箱，简称 pd" },
          { code: 'ar = pd.read_excel("应收未清明细.xlsx")', plain: "读取应收未清明细，起外号叫 ar（Accounts Receivable 应收账款缩写）" },
          { code: 'ar["过账日期"] = pd.to_datetime(ar["过账日期"])', plain: "把“过账日期”统一转成标准日期格式" },
          { code: 'audit_date = pd.Timestamp("2025-12-31")', plain: "把审计基准日（audit_date）定死为 2025 年 12 月 31 日" },
          { code: 'ar["账龄天数"] = (audit_date - ar["过账日期"]).dt.days', plain: "基准日减去过账日期，再用 .dt.days 取出纯整数天数，存进新列“账龄天数”" }
        ],
        why: "两个标准日期相减后加上 .dt.days，就像 Excel 里两个日期单元格直接相减得出天数一样直观。"
      },
      {
        heading: "第 3 段：用 def + if/elif/else 造一个“账龄分档按钮”",
        sop: "把“天数 → 账龄区间”的阶梯判断打包成函数，同时把小于 0 天的未来日期单独标为异常。",
        code: [
          { code: "def get_aging_bucket(days):", plain: "造一个叫“获取账龄档位”的按钮，输入参数是天数（days）" },
          { code: '    if days < 0: return "异常(未来日期)"', plain: "如果天数小于 0（过账日比基准日还晚），直接标成异常暴露出来！" },
          { code: '    elif days <= 30: return "0-30天"', plain: "否则如果 <= 30 天，归入“0-30天”档" },
          { code: '    elif days <= 90: return "31-90天"', plain: "否则如果 <= 90 天，归入“31-90天”档" },
          { code: '    elif days <= 180: return "91-180天"', plain: "否则如果 <= 180 天，归入“91-180天”档" },
          { code: '    elif days <= 365: return "181-365天"', plain: "否则如果 <= 365 天，归入“181-365天”档" },
          { code: '    else: return "1年以上"', plain: "其余超过 365 天的，统一归入“1年以上”档" }
        ],
        why: "阶梯式从最小天数一路写到最大天数，并用 <= 封死边界，绝不会漏掉正好第 30 天或第 90 天的临界单据。"
      },
      {
        heading: "第 4–5 段：批量打标签、按档位汇总并验平导出",
        sop: "对整列账龄天数批量按下分档按钮，按区间汇总未清金额，核对总额平账后导出。",
        code: [
          { code: 'ar["账龄区间"] = ar["账龄天数"].apply(get_aging_bucket)', plain: "对“账龄天数”整列批量应用（apply）分档按钮，生成新列“账龄区间”" },
          { code: 'aging_sum = ar.groupby("账龄区间", dropna=False)["未清金额"].sum().reset_index()', plain: "按“账龄区间”分组求和（带 dropna=False 防丢数）" },
          { code: 'if aging_sum["未清金额"].sum() != ar["未清金额"].sum(): raise ValueError("账龄汇总不平！")', plain: "强制验平：账龄分布总额必须等于未清应收明细总额" },
          { code: 'aging_sum.to_excel("应收账龄分布底稿_v1.xlsx", index=False)', plain: "验平无误后另存新底稿" }
        ],
        why: "这一套把前面入门课的日期、def、if/elif/else、apply、groupby 和验平全部串联实战了一遍。"
      }
    ]
  },
  {
    id: 10,
    tag: "实战⑤ 返利净价",
    title: "完整拆解：大客户返利与折后净价倒挂穿透",
    subtitle: "需求：把销售开票表和同品返利表关联，算出“折后净价”，揪出折后净价低于公司通知底价的异常订单。",
    takeaway: "右表（返利表）同一“客户+物料”有多笔返利时，必须先按“客户+物料” groupby 压成一行，再左连接销售表防金额翻倍！",
    sections: [
      {
        heading: "第 1–2 段：读表，并先把多笔返利按“客户+物料”压成唯一汇总",
        sop: "同一客户买同一商品可能拿了 3 笔月度返利，先合并成 1 条总返利，再去关联销售表才不会把销售行翻 3 倍。",
        code: [
          { code: "import pandas as pd", plain: "搬出 Excel 工具箱，简称 pd" },
          { code: 'sales = pd.read_excel("销售开票汇总.xlsx")', plain: "读取销售开票汇总表（sales）" },
          { code: 'rebate = pd.read_excel("同品返利贷项表.xlsx")', plain: "读取同品返利贷项表（rebate = 返利）" },
          { code: 'rebate_agg = rebate.groupby(["客户编码", "物料编码"], dropna=False)["返利金额"].sum().reset_index()', plain: "把返利表按“客户编码+物料编码”先分组求和压成唯一一行（agg = 聚合汇总）" }
        ],
        why: "为什么不能直接 merge？因为直接关联会把一笔销售复制成 3 行！先按联合主键聚合压平，是处理一对多返利/搭赠表的黄金手法。"
      },
      {
        heading: "第 3–4 段：安全左连接，算折后净价并筛出倒挂异常",
        sop: "左连接汇总后的返利表（没拿返利的填 0），算出折后净价 = (销售额 - 返利) ÷ 数量，揪出低于通知底价的记录。",
        code: [
          { code: 'df = pd.merge(sales, rebate_agg, on=["客户编码", "物料编码"], how="left", validate="many_to_one")', plain: "按“客户+物料”左连接两张表，并加 validate=\"many_to_one\" 锁死防翻倍" },
          { code: 'df["返利金额"] = df["返利金额"].fillna(0)', plain: "没匹配上返利的客户说明没拿返利，这里把空返利填成 0 元是符合业务逻辑的！" },
          { code: 'df["折后净价"] = (df["销售额"] - df["返利金额"]) / df["数量"]', plain: "整列公式计算：（销售额 - 返利金额）÷ 数量 = 真实折后净价" },
          { code: 'abnormal = df[df["折后净价"] < df["公司通知底价"]]', plain: "筛出折后净价低于公司通知底价的倒挂异常（abnormal = 异常）" }
        ],
        why: "留意第 2 行的对比：单价缺失不能 fillna(0)，但“没享受返利”填 0 是完全合理的——审代码永远看“符不符合真实业务逻辑”，不是死背教条。"
      },
      {
        heading: "第 5 段：打印异常条数并导出延伸核查底稿",
        sop: "汇报发现多少项价格倒挂异常，导出新文件供逐笔核对审批签呈。",
        code: [
          { code: 'print(f"共发现折后净价低于底价异常 {len(abnormal)} 项")', plain: "打印一共抓出多少条异常记录" },
          { code: 'abnormal.to_excel("折后净价倒挂异常核查_v1.xlsx", index=False)', plain: "另存新底稿文件" }
        ],
        why: "打印条数 + 新版本文件名导出，干净利落。"
      }
    ]
  },
  {
    id: 11,
    tag: "实战⑥ 流水勾稽",
    title: "完整拆解：银行流水 OCR 拼接与逐行余额防断档",
    subtitle: "需求：把多页扫描件 OCR 识别出的银行流水拼成总表，要求一旦有识别乱码、漏扫页面或串行，必须立刻报错定位。",
    takeaway: "银行流水扫描件绝不能拼完直接导出！必须叠加“Decimal 校验乱码不吞错 + 上下行余额连续性勾稽”双保险。",
    sections: [
      {
        heading: "第 1–2 段：在循环外建空篮子，逐页读取并上下拼接",
        sop: "先在循环外面准备好空列表 tables，逐页读取放进去，再拼成完整流水表。",
        code: [
          { code: "import pandas as pd", plain: "搬出 Excel 工具箱，简称 pd" },
          { code: "from decimal import Decimal", plain: "搬出财务高精度小数计算器 Decimal" },
          { code: 'files = ["流水_P1.xlsx", "流水_P2.xlsx", "流水_P3.xlsx"]', plain: "列出 3 页 OCR 识别出来的银行流水文件名" },
          { code: "tables = []", plain: "【顶格在循环外】准备好一个空篮子 tables，用来装每一页表格" },
          { code: "for f in files:", plain: "逐个文件（f = file）循环读取每一页" },
          { code: "    tables.append(pd.read_excel(f))", plain: "读进这一页，追加（append）放进 tables 篮子里" },
          { code: "flow = pd.concat(tables, ignore_index=True)", plain: "等 3 页全读完，用 concat 上下拼成一张总流水表（flow）" }
        ],
        why: "tables = [] 写在循环外面是铁律，确保前面几页不会被下一页清空。"
      },
      {
        heading: "第 3 段：逐笔用高精度 Decimal 校验金额（绝不静默吞错）",
        sop: "逐行检验收入、支出、余额能不能正常转成高精度数字，一旦遇到 OCR 乱码立刻报错停下并报出行号。",
        code: [
          { code: 'for col in ["收入", "支出", "余额"]:', plain: "依次检查收入、支出、余额这三列（col = column 列）" },
          { code: "    for idx, val in enumerate(flow[col]):", plain: "逐行取出行号（idx）和单元格数值（val = value 值）" },
          { code: "        try:", plain: "尝试执行下面转换" },
          { code: '            Decimal(str(val)) if pd.notna(val) else Decimal("0")', plain: "如果单元格非空(notna)就转高精度 Decimal，为空则按 0 处理" },
          { code: "        except Exception:", plain: "一旦转换报错（说明 OCR 识别出了乱码文字，比如把 0 认成 O）" },
          { code: '            raise ValueError(f"第{idx+2}行「{col}」列存在OCR乱码：{val}")', plain: "绝不悄悄填 0！直接用 raise 拉响警报停下，并报出 Excel 第几行、哪一列出了什么乱码" }
        ],
        why: "这就是 try...except 的正确示范：发现乱码立刻用 raise 喊停并指明行号（idx+2 对应 Excel 真实行号），绝不捂盖子。"
      },
      {
        heading: "第 4–5 段：逐行余额勾稽（揪出漏扫页或 OCR 错位）",
        sop: "从第 2 行起逐行验算“上一行余额 + 本行收入 - 本行支出 == 本行余额”，发现断档立即拦截，全平才导出。",
        code: [
          { code: 'prev_bal = flow["余额"].shift(1)', plain: "用 shift(1) 把余额列往下错一行，直接拿到每一行对应的“上一行余额”（prev_bal）" },
          { code: 'expected = prev_bal + flow["收入"].fillna(0) - flow["支出"].fillna(0)', plain: "算出每一行理论上应该等于多少余额（expected = 理论余额）" },
          { code: 'broken = flow.iloc[1:][expected.iloc[1:] != flow["余额"].iloc[1:]]', plain: "跳过第 1 行（iloc[1:]），把理论余额不等于账面余额的断档行全部抓出来（broken）" },
          { code: "if len(broken) > 0:", plain: "只要发现断档行数大于 0：" },
          { code: '    raise ValueError(f"发现 {len(broken)} 处银行流水余额断档，请核查漏扫页！")', plain: "立刻报错拦住，防止拿带断档的假流水去出报告！" },
          { code: 'flow.to_excel("银行流水_已验平_v1.xlsx", index=False)', plain: "全部勾稽严丝合缝，才允许另存导出" }
        ],
        why: "银行流水自带最硬的数学勾稽关系，加上这 5 行，哪怕几百页扫描件中间漏扫了一页，1 秒就能精准定位！"
      }
    ]
  },
  {
    id: 12,
    tag: "实战⑦ 审计安检",
    title: "完整拆解：给 AI 脚本装上“审计安检门”",
    subtitle: "怎么判断 AI 写的脚本是不是“靠谱的工程级底稿代码”？看它有没有这 3 道护栏：入场安检、异常分流、出口防覆盖。",
    takeaway: "好脚本绝不会闷头跑完给你一个错数；它一定在入口拦脏数据、把异常行单独导出留痕、在出口物理锁死绝不覆盖原底稿。",
    sections: [
      {
        heading: "安检门 ① 入场契约校验（Pandera 拦住空主键与错类型）",
        sop: "正式计算前先做全表安检：要求“凭证号”绝不能为空、“数量”必须大于等于 0，不通过直接拦停。",
        code: [
          { code: "import pandera as pa", plain: "搬出表格安检工具 Pandera，简称 pa" },
          { code: "from pandera import Check", plain: "从工具里拿出单条红线检查器 Check" },
          { code: "schema = pa.DataFrameSchema({", plain: "制定一张安检清单（schema = 规则蓝图）：" },
          { code: '    "凭证号": pa.Column(str, nullable=False),', plain: "红线 1：凭证号必须是文本(str)，且绝不允许为空（nullable=False）" },
          { code: '    "数量": pa.Column(float, Check.ge(0))', plain: "红线 2：数量必须是数字，且必须大于等于 0（ge = greater or equal）" },
          { code: "})", plain: "安检清单制定完毕" },
          { code: "schema.validate(df, lazy=True)", plain: "直接执行安检（lazy=True 会把所有违规行一次性全列出来并强制报错停下，外面绝不包 try...except: pass！）" }
        ],
        why: "审带 Pandera 的代码时，一定要盯紧 validate 外面有没有被 AI 偷偷套一层 try...except: pass 静音罩！"
      },
      {
        heading: "安检门 ② 异常行分流留痕（好数继续算，坏数单独导）",
        sop: "遇到单价为空等需人工复核的记录，不删行也不盲填 0，拆成“正常表”和“异常表”两条线。",
        code: [
          { code: 'bad_rows = df[df["单价"].isna()]', plain: "把单价为空的异常行挑出来，装进 bad_rows（异常表）" },
          { code: 'good_rows = df[df["单价"].notna()]', plain: "把单价正常的有效行挑出来，装进 good_rows（正常表）" },
          { code: "if len(bad_rows) > 0:", plain: "如果发现异常表里有数据（行数 > 0）：" },
          { code: '    bad_rows.to_excel("异常_单价缺失待核查.xlsx", index=False)', plain: "立刻单独导出《异常_单价缺失待核查.xlsx》留痕供人工核实" }
        ],
        why: "审计讲究“凡剔除必留痕”，只要看到脚本自动把异常行单独导出一张表，说明这份脚本非常专业可靠。"
      },
      {
        heading: "安检门 ③ 出口防覆盖死锁（物理杜绝覆写原始底稿）",
        sop: "导出落盘前先检查电脑里是不是已经有同名文件，有就立刻报错停下，绝不静默覆盖。",
        code: [
          { code: "import os", plain: "搬出电脑文件管理工具（os = 操作系统）" },
          { code: 'dst = "分析结果_v2.xlsx"', plain: "设定好准备导出的目标文件名（dst = destination 目标路径）" },
          { code: "if os.path.exists(dst):", plain: "先检查电脑里这个目标文件是不是已经存在（exists = 存在）：" },
          { code: '    raise FileExistsError(f"目标文件已存在，禁止覆盖：{dst}")', plain: "如果已存在，立刻报错拦截，物理杜绝覆盖已有底稿！" },
          { code: "good_rows.to_excel(dst, index=False)", plain: "确认不会覆盖任何已有文件后，才安全导出保存" }
        ],
        why: "学完这 12 课，你已经把零基础审代码所需的全部缩写、符号、容器、结构、财务口径和工程安检门全打通了——现在切去「去练习」刷 20 道随机排雷题，你会发现自己一眼就能看穿 AI 的小心思！"
      }
    ]
  }
];
