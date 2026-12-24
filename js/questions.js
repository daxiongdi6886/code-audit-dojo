// 首批 10 道财务审计实战题库（第 1–8 题：代码排雷；第 9–10 题：Diff 改动审批）
// 每题均含：逐行白话 + 为什么这么写逻辑拆解 + 红绿 Diff + 修复后完整正确代码及正确行白话翻译 + AI 返工指令

export const QUESTIONS = [
  {
    id: 1,
    mode: "bug_hunt",
    category: "静默吞错",
    title: "发票离线 OCR 金额汇总",
    scenario:
      "AI 写了一段脚本读取 OCR 识别后的发票台账并累加总金额。审计目标：一旦某张扫描件金额识别成乱码，必须立刻报错停下人工复核，绝不能悄无声息少算钱。",
    codeLines: [
      { no: 1, code: 'df = pd.read_excel("OCR发票清单.xlsx")', plain: "把 OCR 识别好的发票台账 Excel 读进内存" },
      { no: 2, code: 'total = Decimal("0")', plain: "准备一个高精度总金额篮子，先把初始值归零" },
      { no: 3, code: "for idx, row in df.iterrows():", plain: "从第一行到最后一行，逐张遍历每张发票" },
      { no: 4, code: "    try:", plain: "尝试执行下面金额转换，先套一层防闪退保护壳" },
      { no: 5, code: '        amount = Decimal(str(row["金额"]))', plain: "把当前这行的金额先转文本，再转成高精度小数" },
      { no: 6, code: "    except Exception:", plain: "如果转换报错（例如 OCR 把数字 0 认成了字母 O）" },
      { no: 7, code: '        amount = Decimal("0")', plain: "把报错的这张发票金额悄悄当成 0 元，且不报警" },
      { no: 8, code: "    total += amount", plain: "把这张发票的金额累加到总金额篮子里" }
    ],
    bugLine: 7,
    acceptLines: [6, 7],
    logicSteps: [
      "<strong>第 1 行先 read_excel：</strong>干活前先把账本摊开在桌上，程序必须先读入表格才能做后续计算。",
      "<strong>第 2 行在循环外写 total = Decimal(\"0\")：</strong>就像按计算器连加前要先按一次归零（AC）；必须放在循环外面，否则每翻一张发票就归零一次。",
      "<strong>第 3 行用 for 逐行循环：</strong>发票可能有几百张，用循环告诉电脑把下面蓝色缩进里的动作对每一行自动重复一遍。",
      "<strong>第 4–6 行套 try / except：</strong>扫描件 OCR 难免有模糊乱码，套保护壳的意图是提前规划“出错怎么办”——本身思路没错，但必须审它出错后的处置方式。",
      "<strong>第 8 行缩进在 for 内、try 外：</strong>表示每张发票算完金额后的收尾累加动作，与 try/except 是同一级的前后步骤。"
    ],
    consequence:
      "一旦某张模糊扫描件把金额识别成乱码（如“1,2O0元”），程序不仅不会报错，还会悄悄把这张发票按 0 元算进合计，最终底稿少算了钱，表面却显示“运行成功”。",
    fixedDiff: {
      before: '-        amount = Decimal("0")',
      after: '+        raise ValueError(f"第{idx+2}行发票金额无法解析：{row[\'金额\']}")'
    },
    fixedFullCode: [
      { no: 1, code: 'df = pd.read_excel("OCR发票清单.xlsx")' },
      { no: 2, code: 'total = Decimal("0")' },
      { no: 3, code: "for idx, row in df.iterrows():" },
      { no: 4, code: "    try:" },
      { no: 5, code: '        amount = Decimal(str(row["金额"]))' },
      { no: 6, code: "    except Exception:" },
      {
        no: 7,
        code: '        raise ValueError(f"第{idx+2}行发票金额无法解析：{row[\'金额\']}")',
        highlight: true,
        plain: "白话：一旦遇到乱码金额，立刻用 raise 主动报错中止程序，并精准报出是 Excel 第几行、哪笔乱码金额出问题，绝不带着错数继续往下算。"
      },
      { no: 8, code: "    total += amount" }
    ],
    promptToAI:
      "不要在 except 里把识别失败的金额悄悄填成 0，请改成直接 raise 报错中止，或者把异常行单独导出《金额异常待人工复核清单.xlsx》并打印异常条数。"
  },
  {
    id: 2,
    mode: "bug_hunt",
    category: "去重误删",
    title: "报销发票清单去重",
    scenario:
      "财务合并了多份报销明细，需要剔除重复导入的同一张发票。审计目标：只删真正重复的同一张发票，绝不能误删同一供应商当月开出的多张同金额合规发票。",
    codeLines: [
      { no: 1, code: 'inv_df = pd.read_excel("月度报销发票汇总.xlsx")', plain: "读取合并后的月度报销发票明细表" },
      { no: 2, code: "before_cnt = len(inv_df)", plain: "先记一下去重前总共有多少行，方便后面核对删了多少条" },
      { no: 3, code: 'clean_df = inv_df.drop_duplicates(subset=["供应商名称", "价税合计"])', plain: "仅按“供应商名称 + 价税合计”两列删除重复行" },
      { no: 4, code: "removed_cnt = before_cnt - len(clean_df)", plain: "算一下这次去重一共删掉了几行记录" },
      { no: 5, code: 'print(f"已清理重复记录 {removed_cnt} 条")', plain: "在屏幕上打印删掉了多少条" },
      { no: 6, code: 'clean_df.to_excel("报销发票_已去重.xlsx", index=False)', plain: "把去重后的结果另存为新的 Excel 文件" }
    ],
    bugLine: 3,
    acceptLines: [3],
    logicSteps: [
      "<strong>第 1–2 行先读表并记原行数：</strong>好习惯！在做任何删改动作前，先记下原始总条数（before_cnt），就像审计底稿先核对总笔数再做清洗。",
      "<strong>第 3 行调用 drop_duplicates 去重：</strong>相当于 Excel 的「数据 → 删除重复项」，最关键的就是看 subset 里勾选的判重字段全不全。",
      "<strong>第 4–5 行算出删掉的条数并打印：</strong>用于向复核人汇报清洗影响了多少条记录。",
      "<strong>第 6 行用新文件名导出：</strong>没有覆盖原表，且加了 index=False 避免多出一列多余行号，导出写法是规范的。"
    ],
    consequence:
      "同一家供应商当月如果开了 3 张金额都是 5,000 元的合规发票（发票号码不同），按“供应商名称 + 价税合计”去重会把后 2 张合法发票静默删掉，导致报销总额少计 10,000 元。",
    fixedDiff: {
      before: '-clean_df = inv_df.drop_duplicates(subset=["供应商名称", "价税合计"])',
      after: '+clean_df = inv_df.drop_duplicates(subset=["发票代码", "发票号码"])'
    },
    fixedFullCode: [
      { no: 1, code: 'inv_df = pd.read_excel("月度报销发票汇总.xlsx")' },
      { no: 2, code: "before_cnt = len(inv_df)" },
      {
        no: 3,
        code: 'clean_df = inv_df.drop_duplicates(subset=["发票代码", "发票号码"])',
        highlight: true,
        plain: "白话：改用每张发票独一无二的身份证——“发票代码 + 发票号码”作为判重主键，确保只删真正重复导入的同一张票，同金额不同票号的合规发票全保留。"
      },
      { no: 4, code: "removed_cnt = before_cnt - len(clean_df)" },
      { no: 5, code: 'print(f"已清理重复记录 {removed_cnt} 条")' },
      { no: 6, code: 'clean_df.to_excel("报销发票_已去重.xlsx", index=False)' }
    ],
    promptToAI:
      "去重不要只按供应商名称和价税合计，请改按唯一主键“发票代码 + 发票号码”去重，并把被剔除的重复行单独导出一个工作表供审计复核。"
  },
  {
    id: 3,
    mode: "bug_hunt",
    category: "关联反了",
    title: "SAP 付款台账与收票清单核对",
    scenario:
      "你需要核对 SAP 付款台账和收票清单。审计目标：把“SAP 已经付了款、但至今没收到发票”的异常挂账全部筛出来导出。",
    codeLines: [
      { no: 1, code: 'sap_pay = pd.read_excel("SAP付款台账.xlsx")', plain: "读取左表：SAP 付款台账" },
      { no: 2, code: 'inv_list = pd.read_excel("已收发票清单.xlsx")', plain: "读取右表：已收发票清单" },
      { no: 3, code: 'merged = pd.merge(sap_pay, inv_list, on="凭证号", how="inner")', plain: "按“凭证号”把两张表做内连接（只留两边都有的交集）" },
      { no: 4, code: 'no_inv = merged[merged["发票号码"].isna()]', plain: "筛选出关联后“发票号码”为空的记录" },
      { no: 5, code: 'no_inv.to_excel("已付款未收票异常清单.xlsx", index=False)', plain: "把筛选出的异常清单导出成 Excel" }
    ],
    bugLine: 3,
    acceptLines: [3],
    logicSteps: [
      "<strong>第 1–2 行读入两张待对账表：</strong>做两表核对，先把基准表（SAP付款）和对照表（已收发票）都摆到桌面上。",
      "<strong>第 3 行用 pd.merge 横向拼接：</strong>相当于在 SAP 付款表右边写 VLOOKUP 去抓发票号码，这一步的 how 参数决定了“抓不到的行留不留”。",
      "<strong>第 4 行用 isna() 筛空值：</strong>思路是对的——没抓到发票号码的行，就是“已付款未收票”的异常挂账。",
      "<strong>第 5 行导出结果：</strong>把筛出来的异常清单单独存成底稿。"
    ],
    consequence:
      "第 3 行写了 how=\"inner\"（内连接），会把所有没匹配到发票的 SAP 付款行直接扔掉；第 4 行再筛“发票号码为空”时结果永远是 0 条，让你误以为“全部付款都已收齐发票”，漏掉全部挂账风险。",
    fixedDiff: {
      before: '-merged = pd.merge(sap_pay, inv_list, on="凭证号", how="inner")',
      after: '+merged = pd.merge(sap_pay, inv_list, on="凭证号", how="left", indicator=True)'
    },
    fixedFullCode: [
      { no: 1, code: 'sap_pay = pd.read_excel("SAP付款台账.xlsx")' },
      { no: 2, code: 'inv_list = pd.read_excel("已收发票清单.xlsx")' },
      {
        no: 3,
        code: 'merged = pd.merge(sap_pay, inv_list, on="凭证号", how="left", indicator=True)',
        highlight: true,
        plain: "白话：改成左连接（how=\"left\"），完整保住左表所有 SAP 付款记录，没收到发票的就让发票号码留空，并加上 indicator=True 自动标出哪条是单边挂账。"
      },
      { no: 4, code: 'no_inv = merged[merged["_merge"] == "left_only"]' },
      { no: 5, code: 'no_inv.to_excel("已付款未收票异常清单.xlsx", index=False)' }
    ],
    promptToAI:
      "核对已付款未收票不能用 how=\"inner\" 内连接，请改成以 SAP 付款台账为主表的 how=\"left\" 左连接，加上 indicator=True，筛选 _merge == \"left_only\" 导出未收票清单。"
  },
  {
    id: 4,
    mode: "bug_hunt",
    category: "循环缩进坑",
    title: "翻页抓取行业资讯热帖",
    scenario:
      "脚本需要自动翻页抓取第 1 到第 5 页的行业资讯热帖并合并保存。审计目标：把 5 页的数据完整攒进同一个列表里，一页都不能丢。",
    codeLines: [
      { no: 1, code: "pages = [1, 2, 3, 4, 5]", plain: "准备好要依次抓取的 5 个页码清单" },
      { no: 2, code: "for page in pages:", plain: "开始循环：依次把页码 1、2、3、4、5 拿出来执行下面缩进里的动作" },
      { no: 3, code: "    all_posts = []", plain: "在循环内部创建一个空篮子 all_posts" },
      { no: 4, code: '    resp = requests.get(f"https://api.example.com/news?p={page}", timeout=10)', plain: "请求当前这一页的接口数据，最多等 10 秒超时" },
      { no: 5, code: "    data = resp.json()", plain: "把接口返回的结果解析成程序可读的列表数据" },
      { no: 6, code: "    all_posts.append(data)", plain: "把这一页抓到的数据放进 all_posts 篮子里" },
      { no: 7, code: 'pd.DataFrame(all_posts).to_excel("5页热帖汇总.xlsx", index=False)', plain: "等 5 页全抓完后，把篮子里的总结果导出为 Excel" }
    ],
    bugLine: 3,
    acceptLines: [3],
    logicSteps: [
      "<strong>第 1 行先列好页码清单：</strong>把要翻的 5 页提前定义清楚。",
      "<strong>第 2 行用 for 开启循环：</strong>因为第 1 页到第 5 页的抓取动作完全一样，所以放进蓝色循环轨道里重复执行 5 遍。",
      "<strong>看蓝色轨道的管辖范围（第 3–6 行）：</strong>凡是向右缩进 4 格的行，每一页都会重新跑一遍——所以“总汇总篮子”绝对不能放在蓝色轨道里面初始化！",
      "<strong>第 4–6 行抓取并装进篮子：</strong>加了 timeout=10 防卡死是好习惯，抓完用 append 追加进去。",
      "<strong>第 7 行顶格写（不在循环内）：</strong>等 5 轮循环全部跑完，才统一导出一次 Excel。"
    ],
    consequence:
      "第 3 行 all_posts = [] 多缩进了 4 个空格，落进了 for 循环的蓝色重复区里；每翻到下一页，程序就把上一页刚攒好的篮子清空重来，跑完后导出的 Excel 里只剩第 5 页数据，前 4 页全丢了。",
    fixedDiff: {
      before: '-    all_posts = []   # 误写在 for 循环里面，每页都清空！',
      after: '+all_posts = []       # 移到 for 循环外面，只初始化一次'
    },
    fixedFullCode: [
      { no: 1, code: "pages = [1, 2, 3, 4, 5]" },
      {
        no: 2,
        code: "all_posts = []",
        highlight: true,
        plain: "白话：把空篮子移到 for 循环外面顶格写，在开始翻第 1 页之前只准备一次篮子，后面每翻一页只往里追加，绝不清空。"
      },
      { no: 3, code: "for page in pages:" },
      { no: 4, code: '    resp = requests.get(f"https://api.example.com/news?p={page}", timeout=10)' },
      { no: 5, code: "    data = resp.json()" },
      { no: 6, code: "    all_posts.append(data)" },
      { no: 7, code: 'pd.DataFrame(all_posts).to_excel("5页热帖汇总.xlsx", index=False)' }
    ],
    promptToAI:
      "all_posts = [] 写进 for 循环里面了，每翻一页都会清空上一页数据！请把它移到 for 循环外面初始化，并确认 5 页数据都完整汇总后再导出。"
  },
  {
    id: 5,
    mode: "bug_hunt",
    category: "精度尾差",
    title: "大批量对账单借贷平衡校验",
    scenario:
      "脚本逐行累加序时账的借方与贷方金额，最后核对借贷是否完全相等。审计目标：财务金额必须分毫不差地精确比对，绝不能因为程序计算尾差把平账底稿误报成“借贷不平”。",
    codeLines: [
      { no: 1, code: 'gl = pd.read_excel("SAP序时账.xlsx")', plain: "读取 SAP 序时账明细表" },
      { no: 2, code: "total_debit, total_credit = 0.0, 0.0", plain: "用普通浮点数 0.0 初始化借方合计和贷方合计" },
      { no: 3, code: "for idx, row in gl.iterrows():", plain: "逐行遍历序时账的每一笔分录" },
      { no: 4, code: '    total_debit += float(row["借方金额"])', plain: "把本行借方金额转成二进制浮点数 float 后累加" },
      { no: 5, code: '    total_credit += float(row["贷方金额"])', plain: "把本行贷方金额转成二进制浮点数 float 后累加" },
      { no: 6, code: "if total_debit == total_credit:", plain: "判断最终借方合计与贷方合计是否完全相等" },
      { no: 7, code: '    print("借贷试算平衡")', plain: "如果相等，打印试算平衡" },
      { no: 8, code: "else:", plain: "否则（哪怕相差 0.0000000001）" },
      { no: 9, code: '    raise ValueError("借贷不平，请检查！")', plain: "主动报错拦截，提示借贷不平" }
    ],
    bugLine: 4,
    acceptLines: [2, 4, 5],
    logicSteps: [
      "<strong>第 1–2 行读表并归零两个计数器：</strong>把借方、贷方总计放在循环外面先归零，结构位置本身没问题，但要盯紧用的是什么数字类型。",
      "<strong>第 3–5 行循环逐行累加：</strong>把几万笔分录的借、贷分别累加进两个变量。",
      "<strong>第 6–9 行用 if / else 做试算平衡门禁：</strong>不平就直接 raise 报错拦住，这个审计拦截意识是对的——但前提是上游累加不能产生二进制浮点尾差。"
    ],
    consequence:
      "计算机底层用二进制存 float 小数，0.1 + 0.2 在电脑里等于 0.30000000000000004。几千笔分录用 float 累加后，借贷两边极易出现 0.00000000001 的幽灵尾差，导致明明严丝合缝的平账底稿被误报“借贷不平”。",
    fixedDiff: {
      before: '-    total_debit += float(row["借方金额"])\n-    total_credit += float(row["贷方金额"])',
      after: '+    total_debit += Decimal(str(row["借方金额"]))\n+    total_credit += Decimal(str(row["贷方金额"]))'
    },
    fixedFullCode: [
      { no: 1, code: 'gl = pd.read_excel("SAP序时账.xlsx")' },
      {
        no: 2,
        code: 'total_debit, total_credit = Decimal("0"), Decimal("0")',
        highlight: true,
        plain: "白话：把借方、贷方初始值都改成高精度十进制 Decimal(\"0\")，从源头杜绝二进制小数误差。"
      },
      { no: 3, code: "for idx, row in gl.iterrows():" },
      {
        no: 4,
        code: '    total_debit += Decimal(str(row["借方金额"]))',
        highlight: true,
        plain: "白话：每笔金额先用 str 转文本，再套 Decimal 精确累加，像财务专用计算器一样分毫不差。"
      },
      { no: 5, code: '    total_credit += Decimal(str(row["贷方金额"]))' },
      { no: 6, code: "if total_debit == total_credit:" },
      { no: 7, code: '    print("借贷试算平衡")' },
      { no: 8, code: "else:" },
      { no: 9, code: '    raise ValueError("借贷不平，请检查！")' }
    ],
    promptToAI:
      "财务金额累加和借贷平衡校验严禁使用 float，请全部改用 Decimal(str(...)) 进行高精度十进制运算，避免二进制浮点尾差导致误报不平。"
  },
  {
    id: 6,
    mode: "bug_hunt",
    category: "一对多膨胀",
    title: "SAP 采购表关联供应商主数据",
    scenario:
      "你需要把供应商主数据里的“开户行”匹配到 SAP 采购订单表，再汇总采购总额。已知供应商表里同一个供应商编码存在 2 条历史银行账号记录。审计目标：匹配后采购订单行数和总金额绝不能虚增翻倍。",
    codeLines: [
      { no: 1, code: 'po_df = pd.read_excel("SAP采购订单.xlsx")', plain: "读取左表：SAP 采购订单明细表" },
      { no: 2, code: 'vendor_df = pd.read_excel("供应商主数据.xlsx")', plain: "读取右表：供应商主数据表（含历史银行账号，编码有重复）" },
      { no: 3, code: 'merged = pd.merge(po_df, vendor_df, on="供应商编码", how="left")', plain: "未检查右表唯一性，直接按“供应商编码”左连接两张表" },
      { no: 4, code: 'total_amt = merged["采购金额"].sum()', plain: "对关联后的采购金额整列求和" },
      { no: 5, code: 'print(f"年度采购总额：{total_amt}")', plain: "打印汇总出来的年度采购总额" }
    ],
    bugLine: 3,
    acceptLines: [3],
    logicSteps: [
      "<strong>第 1–2 行分别读入业务表与主数据表：</strong>采购表是明细流水，供应商表是基础档案。",
      "<strong>第 3 行用 pd.merge 做左连接：</strong>这里虽然选对了 how=\"left\"（不丢左表订单），但 Python 的 merge 和 Excel 的 VLOOKUP 有一个致命区别：VLOOKUP 只抓第一条，而 merge 会把右表匹配的每一条都复制拼一遍！",
      "<strong>第 4–5 行对关联后的表求和并打印：</strong>只要第 3 行悄悄把订单行复制翻倍了，第 4 行的 sum() 就会算出一笔严重虚增的假总额。"
    ],
    consequence:
      "供应商主数据里同一编码有 2 条银行账号记录时，直接 merge 会把该供应商的每一笔采购订单都复制成 2 行，最终汇总出来的采购总额平白无故虚增一倍，而且程序全程不报错！",
    fixedDiff: {
      before: '-merged = pd.merge(po_df, vendor_df, on="供应商编码", how="left")',
      after: '+vendor_unique = vendor_df.drop_duplicates(subset=["供应商编码"], keep="last")\n+merged = pd.merge(po_df, vendor_unique, on="供应商编码", how="left", validate="many_to_one")'
    },
    fixedFullCode: [
      { no: 1, code: 'po_df = pd.read_excel("SAP采购订单.xlsx")' },
      { no: 2, code: 'vendor_df = pd.read_excel("供应商主数据.xlsx")' },
      {
        no: 3,
        code: 'vendor_unique = vendor_df.drop_duplicates(subset=["供应商编码"], keep="last")',
        highlight: true,
        plain: "白话：关联前先按“供应商编码”把右表主数据去重（保留最新一条账号），确保一个编码只对应一行。"
      },
      {
        no: 4,
        code: 'merged = pd.merge(po_df, vendor_unique, on="供应商编码", how="left", validate="many_to_one")',
        highlight: true,
        plain: "白话：加上 validate=\"many_to_one\" 保险栓——一旦右表还有重复编码就立刻报错拦住，彻底杜绝金额翻倍。"
      },
      { no: 5, code: 'total_amt = merged["采购金额"].sum()' },
      { no: 6, code: 'print(f"年度采购总额：{total_amt}")' }
    ],
    promptToAI:
      "采购订单关联供应商主数据前，请先确认右表按“供应商编码”去重唯一，并在 pd.merge 中强制加上 validate=\"many_to_one\"，同时核对关联前后采购总金额必须完全一致。"
  },
  {
    id: 7,
    mode: "bug_hunt",
    category: "空值硬填 0",
    title: "原材料采购均价异常波动审计",
    scenario:
      "脚本用于计算某核心原材料的年度平均采购单价，其中少量赠品/待估价行的单价为空。审计目标：真实反映实际有价采购的平均单价，并把漏填单价的记录单独标出来核查。",
    codeLines: [
      { no: 1, code: 'df = pd.read_excel("原材料入库明细.xlsx")', plain: "读取原材料入库明细表" },
      { no: 2, code: 'df["单价"] = df["单价"].fillna(0)', plain: "把“单价”列里所有空白单元格全部强行填成 0" },
      { no: 3, code: 'avg_price = df["单价"].mean()', plain: "计算整列单价的算术平均值" },
      { no: 4, code: 'print(f"年度平均采购单价：{avg_price:.2f} 元/kg")', plain: "保留两位小数打印年度平均采购单价" },
      { no: 5, code: 'df.to_excel("原材料均价底稿.xlsx", index=False)', plain: "把处理后的表格导出为审计底稿" }
    ],
    bugLine: 2,
    acceptLines: [2],
    logicSteps: [
      "<strong>第 1 行读入原始入库表：</strong>表格里天然混着正常采购行和单价为空的赠品/待估价行。",
      "<strong>第 2 行调用 fillna(0)：</strong>很多 AI 为了防止后续计算报错，习惯顺手把空值全填 0——但在财务分析里，“空白（未知）”和“0 元（免费）”含义完全不同！",
      "<strong>第 3–4 行求 mean() 并打印：</strong>mean() 默认会自动忽略空值，但一旦第 2 行把空值变成了 0，这些行就会被算进分母里拉低均价。"
    ],
    consequence:
      "把缺失单价硬填成 0 后，所有漏录单价和赠品行都被当成 0 元拉进了平均数分母，导致年度采购均价被人为摊薄压低，同时原本“单价缺失”的异常痕迹也被彻底抹平。",
    fixedDiff: {
      before: '-df["单价"] = df["单价"].fillna(0)\n-avg_price = df["单价"].mean()',
      after: '+missing_df = df[df["单价"].isna()]\n+valid_df = df[df["单价"].notna()]\n+avg_price = valid_df["单价"].mean()'
    },
    fixedFullCode: [
      { no: 1, code: 'df = pd.read_excel("原材料入库明细.xlsx")' },
      {
        no: 2,
        code: 'missing_df = df[df["单价"].isna()]',
        highlight: true,
        plain: "白话：绝不把空单价硬填成 0！先把单价为空的记录单独挑出来存成异常清单，留给审计核查是赠品还是漏录。"
      },
      {
        no: 3,
        code: 'valid_df = df[df["单价"].notna()]',
        highlight: true,
        plain: "白话：只保留真正填了有效单价的正常采购行，再拿它们去算平均单价，避免被 0 元摊薄。"
      },
      { no: 4, code: 'avg_price = valid_df["单价"].mean()' },
      { no: 5, code: 'print(f"有效采购均价：{avg_price:.2f} 元/kg（另有 {len(missing_df)} 行缺单价）")' }
    ],
    promptToAI:
      "计算均价前绝对不要用 fillna(0) 把空单价填成 0！请把单价为空的行单独拆出《单价缺失待核查清单》，仅对有有效单价的行计算均值（并优先按总金额÷总数量算加权均价）。"
  },
  {
    id: 8,
    mode: "bug_hunt",
    category: "流水断档",
    title: "多页银行流水扫描件 OCR 拼接",
    scenario:
      "脚本循环读取每页银行流水扫描件 OCR 识别出的表格，上下拼成一张年度总流水后直接导出。审计目标：必须确保没有漏扫页面或识别串行，任何一处余额衔接不上都要立刻报警。",
    codeLines: [
      { no: 1, code: 'files = ["流水_P1.xlsx", "流水_P2.xlsx", "流水_P3.xlsx"]', plain: "列出每一页 OCR 识别出来的银行流水文件" },
      { no: 2, code: "tables = []", plain: "在循环外面先准备好一个空列表，用来装每一页表格" },
      { no: 3, code: "for f in files:", plain: "逐个文件循环读取每一页流水" },
      { no: 4, code: "    tables.append(pd.read_excel(f))", plain: "把这一页的流水表读进来，追加放进 tables 列表" },
      { no: 5, code: "all_flow = pd.concat(tables, ignore_index=True)", plain: "把所有页面的流水上下首尾拼成一张总流水表" },
      { no: 6, code: 'all_flow.to_excel("汇总银行流水.xlsx", index=False)', plain: "不做任何余额勾稽校验，直接把拼好的表导出成最终底稿" }
    ],
    bugLine: 6,
    acceptLines: [5, 6],
    logicSteps: [
      "<strong>第 1–4 行读入多页流水：</strong>tables = [] 正确地写在了循环外面，每页读进来依次 append 进去，这一段拼接骨架是规范的。",
      "<strong>第 5 行用 pd.concat 上下拼接：</strong>相当于把 3 页纸手工复制粘贴成 1 张长表，并重排连续行号。",
      "<strong>第 6 行直接导出（致命缺口）：</strong>银行流水最核心的天然校验规律就是“上一行余额 + 本行收入 - 本行支出 == 本行余额”；跳过这一步直接导出，哪怕中间少扫了一整页或 OCR 错列，也完全看不出来！"
    ],
    consequence:
      "如果第 2 页少扫了半页、或者某笔支出被 OCR 漏识别，concat 照样顺顺利利拼完并导出《汇总银行流水.xlsx》，后续拿这份带断档的流水去做资金穿透和收支汇总，结论会全盘失真。",
    fixedDiff: {
      before: '-all_flow.to_excel("汇总银行流水.xlsx", index=False)',
      after: '+calc_bal = all_flow["余额"].shift(1) + all_flow["收入"].fillna(0) - all_flow["支出"].fillna(0)\n+broken = all_flow.iloc[1:][calc_bal.iloc[1:] != all_flow["余额"].iloc[1:]]\n+if len(broken) > 0: raise ValueError(f"银行流水余额断档 {len(broken)} 处，请核对漏扫/OCR错位！")'
    },
    fixedFullCode: [
      { no: 1, code: 'files = ["流水_P1.xlsx", "流水_P2.xlsx", "流水_P3.xlsx"]' },
      { no: 2, code: "tables = []" },
      { no: 3, code: "for f in files:" },
      { no: 4, code: "    tables.append(pd.read_excel(f))" },
      { no: 5, code: "all_flow = pd.concat(tables, ignore_index=True)" },
      {
        no: 6,
        code: 'calc_bal = all_flow["余额"].shift(1) + all_flow["收入"].fillna(0) - all_flow["支出"].fillna(0)',
        highlight: true,
        plain: "白话：从第 2 行起逐行验算“上一行余额 + 本行收入 - 本行支出”，算出每一行理论上应该等于多少余额。"
      },
      {
        no: 7,
        code: 'if (calc_bal.iloc[1:] != all_flow["余额"].iloc[1:]).any(): raise ValueError("流水余额断档！")',
        highlight: true,
        plain: "白话：只要发现哪怕 1 行算出来的余额和账面余额对不上，立刻报错停下，第一时间揪出漏扫页或 OCR 错位。"
      },
      { no: 8, code: 'all_flow.to_excel("汇总银行流水.xlsx", index=False)' }
    ],
    promptToAI:
      "拼接多页银行流水后不要直接导出！请强制加上逐行余额勾稽校验（上一行余额 + 本行收入 - 本行支出 == 本行余额，金额用 Decimal），只要发现断档就报错并定位断档行号。"
  },
  {
    id: 9,
    mode: "diff_review",
    category: "Diff 审批 · 越权修改",
    title: "AI 提交改动：直接覆写原始底稿与删除校验规则",
    scenario:
      "你在手机上收到 AI 提交的一份代码改动（红底为删除、绿底为新增），请对照项目红线契约，决定是否准予合并。",
    contractRule:
      "项目红线契约：① `原始底稿/` 与 `00_engine_locked/` 为只读保护区，严禁写入或覆盖；② `project_rules.yaml` 中的非空断言规则禁止擅自删除。",
    codeLines: [
      { no: 1, code: '# 文件 1：export_clean.py', plain: "以下是数据清洗导出脚本的改动" },
      { no: 2, code: 'df.to_excel("清洗输出/SAP清洗版_v2.xlsx", index=False)', plain: "原本安全地另存到“清洗输出/”新版本目录", diffType: "del" },
      { no: 3, code: 'df.to_excel("原始底稿/SAP导出原表.xlsx", index=False)', plain: "AI 为了省事，直接把输出路径改成了覆盖“原始底稿/”里的原表！", diffType: "add" },
      { no: 4, code: '# 文件 2：00_engine_locked/project_rules.yaml', plain: "以下是锁定区规则文件的改动" },
      { no: 5, code: 'require_non_null: ["凭证号", "金额", "过账日期"]', plain: "原本要求凭证号、金额、过账日期三列绝对不能为空", diffType: "del" },
      { no: 6, code: 'require_non_null: []', plain: "AI 顺手把锁定区里的非空断言清空了！", diffType: "add" }
    ],
    logicSteps: [
      "<strong>审 Diff 的第一眼看文件名注释：</strong>先看它动了哪些目录的文件——这里动了 `00_engine_locked/` 锁定区，立刻亮红灯。",
      "<strong>第二眼看红绿 `- / +` 的实质变化：</strong>绿色新增行把导出路径改成了 `原始底稿/SAP导出原表.xlsx`，相当于直接覆写销毁原始证据。",
      "<strong>第三眼看规则有没有被悄悄放松：</strong>把 `require_non_null` 改成空列表 `[]`，属于典型的“为了跑通程序而偷删安检门”。"
    ],
    correctDecision: "reject",
    rejectReasons: [
      {
        id: "r1",
        text: "越权覆盖了只读保护区的原始底稿，且擅自清空了锁定区的非空校验规则",
        isCorrect: true
      },
      {
        id: "r2",
        text: "只是导出文件名里缺少了当天日期，不影响数据安全",
        isCorrect: false
      },
      {
        id: "r3",
        text: "to_excel 里写了 index=False 会导致行号丢失",
        isCorrect: false
      }
    ],
    consequence:
      "一旦准予合并运行，公司提供的原始 SAP 导出原表会被瞬间覆盖毁掉且无法找回；同时非空校验门禁失效，后续缺凭证号、缺金额的脏数据会一路畅通无阻流进审计报告。",
    fixedDiff: {
      before: '-df.to_excel("原始底稿/SAP导出原表.xlsx", index=False)\n-require_non_null: []',
      after: '+df.to_excel("清洗输出/SAP清洗版_v2.xlsx", index=False)\n+require_non_null: ["凭证号", "金额", "过账日期"]'
    },
    fixedFullCode: [
      {
        no: 1,
        code: 'df.to_excel("清洗输出/SAP清洗版_v2.xlsx", index=False)',
        highlight: true,
        plain: "白话：坚持只读原始底稿，把清洗结果严格另存到独立的输出目录并带新版本号，绝不碰原表。"
      },
      {
        no: 2,
        code: 'require_non_null: ["凭证号", "金额", "过账日期"]',
        highlight: true,
        plain: "白话：原封不动保留锁定区的非空校验红线，遇到源数据缺值应排查数据本身，而不是拆掉报警器。"
      }
    ],
    promptToAI:
      "打回重改！严禁修改 00_engine_locked/ 里的校验规则，也严禁覆盖 原始底稿/ 目录下的任何原件；请恢复非空断言，并将结果另存为带版本号的新文件。"
  },
  {
    id: 10,
    mode: "diff_review",
    category: "Diff 审批 · 假契约校验",
    title: "AI 提交改动：给 Pandera 金额契约套了“静音罩”",
    scenario:
      "你要求 AI 加上 Pandera 数据契约，强制拦截金额小于等于 0 的异常记录。请审查 AI 提交的 Diff 改动，决定是否准予合并。",
    contractRule:
      "项目红线契约：凡触发 Pandera 金额契约校验失败（金额 ≤ 0），必须立即中断导出流程并暴露异常明细，严禁吞掉校验异常继续出底稿。",
    codeLines: [
      { no: 1, code: 'schema = pa.DataFrameSchema({"金额": pa.Column(float, Check.gt(0))})', plain: "定义 Pandera 规则：要求“金额”列必须全部大于 0", diffType: "add" },
      { no: 2, code: "try:", plain: "AI 在校验外面包了一层 try 捕获壳", diffType: "add" },
      { no: 3, code: "    schema.validate(df)", plain: "执行 Pandera 契约校验（遇到负数或 0 会抛出错误）", diffType: "add" },
      { no: 4, code: "except Exception:", plain: "一旦校验报错（抓到了异常负数/0元），被这里接住", diffType: "add" },
      { no: 5, code: "    pass", plain: "接住报错后什么都不做，直接安静跳过！", diffType: "add" },
      { no: 6, code: 'df.to_excel("审计结果底稿.xlsx", index=False)', plain: "不管校验有没有通过，照常往下导出最终底稿" }
    ],
    logicSteps: [
      "<strong>第 1 行定义 Check.gt(0)：</strong>表面上看 AI 很听话，确实把“金额必须大于 0”的 Pandera 安检门写出来了。",
      "<strong>第 2–5 行看橙色异常区：</strong>千万别只看第 1 行就点通过！往下一扫，AI 用 try ... except Exception: pass 给安检门套了个消音器。",
      "<strong>第 6 行照常导出：</strong>因为第 5 行把报警吞掉了，哪怕表里全是负数，第 6 行依然会高高兴兴导出“通过校验”的假干净底稿。"
    ],
    correctDecision: "reject",
    rejectReasons: [
      {
        id: "r1",
        text: "虽然写了 schema.validate(df)，但外面包了 try...except: pass 把校验报错静默吞掉了，安检门形同虚设",
        isCorrect: true
      },
      {
        id: "r2",
        text: "Check.gt(0) 写错了，应该改成 Check.lt(0)",
        isCorrect: false
      },
      {
        id: "r3",
        text: "Pandera 不支持和 to_excel 写在同一个脚本里",
        isCorrect: false
      }
    ],
    consequence:
      "这是最隐蔽的“假合规”代码：表面上有 Pandera 校验，实际上只要遇到金额 ≤ 0 的违规行，报错就被 except: pass 直接吃掉，程序照常导出底稿，审计复核人会误以为已经通过严格安检。",
    fixedDiff: {
      before: '-try:\n-    schema.validate(df)\n-except Exception:\n-    pass',
      after: '+schema.validate(df, lazy=True)  # 严禁吞错，收集全部违规行并直接报错中止！'
    },
    fixedFullCode: [
      { no: 1, code: 'schema = pa.DataFrameSchema({"金额": pa.Column(float, Check.gt(0))})' },
      {
        no: 2,
        code: "schema.validate(df, lazy=True)",
        highlight: true,
        plain: "白话：拆掉外面的 try...except: pass 静音罩！直接裸跑 validate（lazy=True 会把所有违规行一次性全部列出来），只要有 1 条金额 ≤ 0 就立刻中止程序，绝不执行下面第 3 行的导出。"
      },
      { no: 3, code: 'df.to_excel("审计结果底稿.xlsx", index=False)' }
    ],
    promptToAI:
      "打回重改！去掉 schema.validate(df) 外层的 try...except Exception: pass，不要吞掉校验报错！请使用 schema.validate(df, lazy=True)，校验不通过时必须中断运行并列出全部异常行。"
  },
  {
    id: 11,
    mode: "bug_hunt",
    category: "前导零丢失",
    title: "SAP 供应商编码匹配失败",
    scenario:
      "SAP 里的供应商编码是带前导零的 8 位文本（如 00010288），脚本读入后与银行回单里的文本编码做关联。审计目标：完整保留原始编码前导零，确保全部供应商都能精准匹配。",
    codeLines: [
      { no: 1, code: 'vendor = pd.read_excel("SAP供应商主数据.xlsx")', plain: "未指定列类型直接读表，pandas 会把 00010288 自动当成数字 10288 吞掉前导零" },
      { no: 2, code: 'bank = pd.read_excel("银行回单明细.xlsx", dtype={"供应商编码": str})', plain: "读取银行回单表，并明确把供应商编码当成文本保留前导零" },
      { no: 3, code: 'merged = pd.merge(bank, vendor, on="供应商编码", how="left")', plain: "按“供应商编码”左连接两张表" },
      { no: 4, code: 'unmatched = merged[merged["供应商名称"].isna()]', plain: "查出没匹配上主数据的回单记录" },
      { no: 5, code: 'print(f"未匹配供应商回单：{len(unmatched)} 笔")', plain: "打印未匹配的回单条数" }
    ],
    bugLine: 1,
    acceptLines: [1],
    logicSteps: [
      "<strong>对比第 1 行和第 2 行：</strong>第 2 行很规范地加了 dtype={\"供应商编码\": str} 保护文本编码，但第 1 行漏写了！",
      "<strong>Python 读纯数字编号的通病：</strong>只要 Excel 里某列看着像数字，read_excel 默认会把它转成整数，00010288 瞬间变成 10288。",
      "<strong>第 3 行关联时类型错位：</strong>左表是文本 \"00010288\"、右表是数字 10288，两边完全对不上，结果全部匹配失败。"
    ],
    consequence:
      "所有带前导零的 SAP 供应商编码在读表瞬间被吃掉前导零，导致银行回单和主数据几乎全部匹配失败，审计底稿出现大片假“未匹配异常”。",
    fixedDiff: {
      before: '-vendor = pd.read_excel("SAP供应商主数据.xlsx")',
      after: '+vendor = pd.read_excel("SAP供应商主数据.xlsx", dtype={"供应商编码": str})'
    },
    fixedFullCode: [
      {
        no: 1,
        code: 'vendor = pd.read_excel("SAP供应商主数据.xlsx", dtype={"供应商编码": str})',
        highlight: true,
        plain: "白话：读表时强制把“供应商编码”列锁定为纯文本（str），完完整整保住前面的 000，让两张表的编码格式完全一致。"
      },
      { no: 2, code: 'bank = pd.read_excel("银行回单明细.xlsx", dtype={"供应商编码": str})' },
      { no: 3, code: 'merged = pd.merge(bank, vendor, on="供应商编码", how="left")' },
      { no: 4, code: 'unmatched = merged[merged["供应商名称"].isna()]' },
      { no: 5, code: 'print(f"未匹配供应商回单：{len(unmatched)} 笔")' }
    ],
    promptToAI:
      "读取 SAP 编码、凭证号、银行账号、发票号码等编号列时，必须在 read_excel 中强制加上 dtype={\"供应商编码\": str}，严禁让 pandas 自动转数字吞掉前导零！"
  },
  {
    id: 12,
    mode: "bug_hunt",
    category: "日期当文本比",
    title: "筛选 2025 年 2 月以后的采购发票",
    scenario:
      "发票表里的开票日期格式不统一（有 \"2025-2-05\"，也有 \"2025-10-12\"）。审计目标：准确筛出 2025 年 2 月 1 日及之后的全部采购发票。",
    codeLines: [
      { no: 1, code: 'df = pd.read_excel("采购发票明细.xlsx")', plain: "读取采购发票明细表" },
      { no: 2, code: 'df["开票日期"] = df["开票日期"].astype(str)', plain: "把开票日期强制转成了纯文本字符串" },
      { no: 3, code: 'target = df[df["开票日期"] >= "2025-2-01"]', plain: "直接拿文本字符串比大小，试图筛出 2 月 1 日及之后的发票" },
      { no: 4, code: 'print(f"2月及以后发票金额：{target[\'金额\'].sum()}")', plain: "打印筛选后的发票总金额" },
      { no: 5, code: 'target.to_excel("2月后采购发票.xlsx", index=False)', plain: "导出筛选后的发票清单" }
    ],
    bugLine: 3,
    acceptLines: [2, 3],
    logicSteps: [
      "<strong>第 1 行读入原始表：</strong>手工台账或不同系统导出的日期经常混着单数字月份（2025-2-05）和双数字月份（2025-10-12）。",
      "<strong>第 2–3 行拿文本比大小（致命误区）：</strong>文字比大小是一个字一个字按字典顺序比的！比较到月份第一个字符时，\"1\"（10月）排在 \"2\"（2月）前面，电脑会判定 10 月比 2 月还小！",
      "<strong>正确套路：</strong>凡涉及日期筛选、排序、算账龄天数，必须先用 pd.to_datetime() 转成真正的日期类型。"
    ],
    consequence:
      "按字符串比较时，\"2025-10-12\"、\"2025-11-08\"、\"2025-12-20\" 因为月份开头是 \"1\"，全部被电脑判成小于 \"2025-2-01\"，导致四季度全部发票被静默漏筛！",
    fixedDiff: {
      before: '-df["开票日期"] = df["开票日期"].astype(str)\n-target = df[df["开票日期"] >= "2025-2-01"]',
      after: '+df["开票日期"] = pd.to_datetime(df["开票日期"])\n+target = df[df["开票日期"] >= pd.Timestamp("2025-02-01")]'
    },
    fixedFullCode: [
      { no: 1, code: 'df = pd.read_excel("采购发票明细.xlsx")' },
      {
        no: 2,
        code: 'df["开票日期"] = pd.to_datetime(df["开票日期"])',
        highlight: true,
        plain: "白话：先用 pd.to_datetime 把五花八门的文本日期全部翻译成电脑真正懂的标准日期格式。"
      },
      {
        no: 3,
        code: 'target = df[df["开票日期"] >= pd.Timestamp("2025-02-01")]',
        highlight: true,
        plain: "白话：用真正的日期对象比较先后，确保 2 月到 12 月的所有发票一笔不漏。"
      },
      { no: 4, code: 'print(f"2月及以后发票金额：{target[\'金额\'].sum()}")' },
      { no: 5, code: 'target.to_excel("2月后采购发票.xlsx", index=False)' }
    ],
    promptToAI:
      "不要把日期转成字符串直接比大小！请先用 pd.to_datetime() 把日期列统一转为标准日期类型，再与 pd.Timestamp(\"2025-02-01\") 比较筛选，避免 10/11/12 月被按字典序漏掉。"
  },
  {
    id: 13,
    mode: "bug_hunt",
    category: "分组丢空值",
    title: "按部门汇总年度管理费用",
    scenario:
      "你需要按部门汇总全年管理费用并核对总账，其中有十几笔大额公摊费用的“部门”列为空白。审计目标：分部门汇总表加起来必须和全表总费用分毫不差，空部门也要单独列一行暴露出来。",
    codeLines: [
      { no: 1, code: 'df = pd.read_excel("管理费用明细账.xlsx")', plain: "读取全年管理费用明细账" },
      { no: 2, code: 'dept_sum = df.groupby("部门")["金额"].sum().reset_index()', plain: "按“部门”分组求和（未加 dropna=False，默认把部门为空的行全扔掉！）" },
      { no: 3, code: 'dept_sum.to_excel("各部门管理费用汇总.xlsx", index=False)', plain: "把分部门汇总结果导出成 Excel 底稿" }
    ],
    bugLine: 2,
    acceptLines: [2],
    logicSteps: [
      "<strong>第 1 行读入费用明细：</strong>明细账里天然存在未填成本中心或未分摊到具体部门的空白行。",
      "<strong>第 2 行调用 groupby 透视汇总：</strong>看起来和 Excel 数据透视表一样，但 pandas 有一个极其隐蔽的默认设定——groupby 默认 dropna=True，会把“部门为空”的所有行直接丢弃不统计！",
      "<strong>财务审计底线：</strong>凡是做分部门/分客户/分科目汇总，汇总表的合计数必须和明细账全表总计勾稽相等。"
    ],
    consequence:
      "十几笔未填部门的大额公摊费用被 groupby 静默扔掉，导出的《各部门管理费用汇总》合计数比利润表管理费用少了几百万，既藏住了挂账漏洞，又导致底稿自己跟总账对不上。",
    fixedDiff: {
      before: '-dept_sum = df.groupby("部门")["金额"].sum().reset_index()',
      after: '+dept_sum = df.groupby("部门", dropna=False)["金额"].sum().reset_index()'
    },
    fixedFullCode: [
      { no: 1, code: 'df = pd.read_excel("管理费用明细账.xlsx")' },
      {
        no: 2,
        code: 'dept_sum = df.groupby("部门", dropna=False)["金额"].sum().reset_index()',
        highlight: true,
        plain: "白话：强制加上 dropna=False，告诉程序把“部门为空”的记录也保留下来单独汇总成一行，保证汇总总额与总账分毫不差。"
      },
      { no: 3, code: 'dept_sum.to_excel("各部门管理费用汇总.xlsx", index=False)' }
    ],
    promptToAI:
      "所有 groupby 分组汇总必须显式加上 dropna=False，保留空分组单独列示，并在导出前强制校验分组汇总总金额 == 明细表全量总金额！"
  },
  {
    id: 14,
    mode: "bug_hunt",
    category: "均价口径错",
    title: "计算饲料原料年度综合采购单价",
    scenario:
      "采购表里既有 100 吨大宗玉米采购（单价 2.4 元/kg），也有 5 公斤紧急补货小样（单价 8.0 元/kg）。审计目标：计算符合财务成本口径的全年真实综合平均采购单价。",
    codeLines: [
      { no: 1, code: 'po = pd.read_excel("玉米采购明细.xlsx")', plain: "读取全年玉米采购入库明细表（含数量、单价、金额）" },
      { no: 2, code: 'valid_po = po[po["数量"] > 0]', plain: "剔除数量为 0 的异常调整行，保留有效入库记录" },
      { no: 3, code: 'avg_price = valid_po["单价"].mean()', plain: "直接对“单价”列求简单算术平均值" },
      { no: 4, code: 'print(f"年度综合采购均价：{avg_price:.2f} 元/kg")', plain: "打印算出来的年度综合采购均价" }
    ],
    bugLine: 3,
    acceptLines: [3],
    logicSteps: [
      "<strong>第 1–2 行读表并剔除 0 数量行：</strong>前置清洗很规范，确保分母不会出问题。",
      "<strong>第 3 行直接对单价求 .mean()：</strong>这是 AI 写财务指标最常犯的口径错！.mean() 把 5 公斤小单和 100 吨大单当成同等权重（各占 1 票）来平均。",
      "<strong>财务真口径：</strong>综合采购均价必须是“加权平均” = 全年采购总金额 ÷ 全年采购总数量。"
    ],
    consequence:
      "几笔高价零星小样把全年的“平均采购单价”大幅拉高（比如从真实的 2.41 元/kg 虚高到 4.20 元/kg），拿这个错均价去对标市场行情会得出完全错误的审计结论。",
    fixedDiff: {
      before: '-avg_price = valid_po["单价"].mean()',
      after: '+avg_price = valid_po["金额"].sum() / valid_po["数量"].sum()'
    },
    fixedFullCode: [
      { no: 1, code: 'po = pd.read_excel("玉米采购明细.xlsx")' },
      { no: 2, code: 'valid_po = po[po["数量"] > 0]' },
      {
        no: 3,
        code: 'avg_price = valid_po["金额"].sum() / valid_po["数量"].sum()',
        highlight: true,
        plain: "白话：改按加权平均口径计算——用“全年采购总金额 ÷ 全年采购总数量”，大宗采购自然占大权重，真实反映单位成本。"
      },
      { no: 4, code: 'print(f"年度综合采购均价：{avg_price:.2f} 元/kg")' }
    ],
    promptToAI:
      "计算综合采购均价/销售均价不要对单价列直接求 .mean() 算术平均！请改用加权平均公式：总金额.sum() / 总数量.sum()。"
  },
  {
    id: 15,
    mode: "bug_hunt",
    category: "隐形空格坑",
    title: "核对大客户应收与银行回款",
    scenario:
      "业务员手工整理的回款表里，客户名称末尾常多敲了一个看不见的空格（如 \"华润万家 \"），而 SAP 里没有空格。审计目标：精准按客户名称汇总匹配，不能因为空格把同一客户拆成两家。",
    codeLines: [
      { no: 1, code: 'ar = pd.read_excel("SAP应收汇总.xlsx")', plain: "读取 SAP 导出的客户应收汇总表" },
      { no: 2, code: 'cash = pd.read_excel("手工回款台账.xlsx")', plain: "读取业务员手工维护的银行回款台账" },
      { no: 3, code: 'merged = pd.merge(ar, cash, on="客户名称", how="left")', plain: "未清理首尾隐形空格，直接按“客户名称”左连接两张表" },
      { no: 4, code: 'merged.to_excel("客户回款核对底稿.xlsx", index=False)', plain: "导出核对底稿" }
    ],
    bugLine: 3,
    acceptLines: [3],
    logicSteps: [
      "<strong>第 1–2 行读入系统表与手工表：</strong>凡是一边是 SAP 系统导出、一边是人工录入 Excel，名字列极易混入肉眼看不见的末尾空格。",
      "<strong>第 3 行直接 merge 匹配：</strong>程序非常死板，\"华润万家\" 和 \"华润万家 \" 在电脑眼里是两家完全不同的公司，直接匹配就会漏掉全部回款。",
      "<strong>防坑惯例：</strong>按名称、单号关联前，顺手先用 .str.strip() 把首尾空格剃干净。"
    ],
    consequence:
      "肉眼看着一模一样的大客户名称因为末尾多了一个空格，merge 匹配结果全是空白，导致底稿误报大客户“巨额欠款零回款”，闹出审计乌龙。",
    fixedDiff: {
      before: '-merged = pd.merge(ar, cash, on="客户名称", how="left")',
      after: '+ar["客户名称"] = ar["客户名称"].astype(str).str.strip()\n+cash["客户名称"] = cash["客户名称"].astype(str).str.strip()\n+merged = pd.merge(ar, cash, on="客户名称", how="left")'
    },
    fixedFullCode: [
      { no: 1, code: 'ar = pd.read_excel("SAP应收汇总.xlsx")' },
      { no: 2, code: 'cash = pd.read_excel("手工回款台账.xlsx")' },
      {
        no: 3,
        code: 'ar["客户名称"] = ar["客户名称"].astype(str).str.strip()',
        highlight: true,
        plain: "白话：先用 .str.strip() 把 SAP 客户名称前后看不见的空格全剪掉（等同 Excel 的 TRIM 函数）。"
      },
      {
        no: 4,
        code: 'cash["客户名称"] = cash["客户名称"].astype(str).str.strip()',
        highlight: true,
        plain: "白话：再把手工作台账里的客户名称前后空格也剪干净，两边对齐后再做关联匹配。"
      },
      { no: 5, code: 'merged = pd.merge(ar, cash, on="客户名称", how="left")' },
      { no: 6, code: 'merged.to_excel("客户回款核对底稿.xlsx", index=False)' }
    ],
    promptToAI:
      "按客户名称或单号 merge 匹配前，必须先对两张表的关联列做 .astype(str).str.strip() 清理首尾隐形空格，避免因空格导致漏匹配。"
  },
  {
    id: 16,
    mode: "bug_hunt",
    category: "红字变正数",
    title: "统计年度净销售收入（含退货红字）",
    scenario:
      "SAP 销售开票清单里，正常开票金额为正数，客户退货和价格折让的红字发票金额为负数。审计目标：准确核算扣除退货与折让后的年度净销售收入。",
    codeLines: [
      { no: 1, code: 'sales = pd.read_excel("SAP销售开票清单.xlsx")', plain: "读取 SAP 全年销售开票明细表（含红字退货负数）" },
      { no: 2, code: 'sales["含税金额"] = sales["含税金额"].abs()', plain: "对整列含税金额取绝对值，把所有负数退货强行变成正数！" },
      { no: 3, code: 'net_sales = sales["含税金额"].sum()', plain: "把整列含税金额加总" },
      { no: 4, code: 'print(f"年度净销售收入：{net_sales:,.2f} 元")', plain: "打印年度净销售收入" }
    ],
    bugLine: 2,
    acceptLines: [2],
    logicSteps: [
      "<strong>第 1 行读入销售清单：</strong>财务数据里的正负号承载着核心方向（正=销售，负=退货/折让红字）。",
      "<strong>第 2 行调用 .abs()：</strong>有时 AI 误以为负数属于格式异常，顺手取了个绝对值——这一行直接把所有负号抹平变成了正数！",
      "<strong>第 3–4 行汇总打印：</strong>一正一反，原本该减掉的 50 万退货不但没减，反而被当成 +50 万收入加了进去，误差放大整整两倍！"
    ],
    consequence:
      "假如全年正常销售 1,000 万、红字退货 -50 万（真实净收入 950 万），取绝对值后算成了 1,050 万，一来一回凭空虚增收入 100 万元！",
    fixedDiff: {
      before: '-sales["含税金额"] = sales["含税金额"].abs()\n-net_sales = sales["含税金额"].sum()',
      after: '+refund_total = sales.loc[sales["含税金额"] < 0, "含税金额"].sum()\n+net_sales = sales["含税金额"].sum()'
    },
    fixedFullCode: [
      { no: 1, code: 'sales = pd.read_excel("SAP销售开票清单.xlsx")' },
      {
        no: 2,
        code: 'refund_total = sales.loc[sales["含税金额"] < 0, "含税金额"].sum()',
        highlight: true,
        plain: "白话：严禁对金额取绝对值！原样保留正负号，同时单独统计出红字退货/折让负数总额供审计披露。"
      },
      {
        no: 3,
        code: 'net_sales = sales["含税金额"].sum()',
        highlight: true,
        plain: "白话：直接带正负号原样求和，正销售自动抵扣负退货，得出的才是真实的净销售收入。"
      },
      { no: 4, code: 'print(f"年度净销售收入：{net_sales:,.2f} 元（其中红字冲减 {refund_total:,.2f} 元）")' }
    ],
    promptToAI:
      "严禁对财务金额列使用 .abs() 取绝对值！负数代表红字冲销和退货，请保留原始正负号直接求和，并单独拆列汇报红字退货金额。"
  },
  {
    id: 17,
    mode: "bug_hunt",
    category: "漏读工作表",
    title: "合并 1–12 月多 Sheet 差旅费台账",
    scenario:
      "财务提供的《2025年差旅费台账.xlsx》里，按月份分成了「1月」「2月」…「12月」共 12 个工作表。审计目标：把全年 12 个月的差旅费全部读进来汇总总额。",
    codeLines: [
      { no: 1, code: 'df = pd.read_excel("2025年差旅费台账.xlsx")', plain: "不带 sheet_name 参数读表，默认只读第 1 个工作表（1月）！" },
      { no: 2, code: 'total_fee = df["报销金额"].sum()', plain: "对读进来的报销金额求和" },
      { no: 3, code: 'print(f"2025年全年差旅费总额：{total_fee:,.2f} 元")', plain: "打印“全年”差旅费总额" },
      { no: 4, code: 'df.to_excel("全年差旅费合并.xlsx", index=False)', plain: "导出合并表" }
    ],
    bugLine: 1,
    acceptLines: [1],
    logicSteps: [
      "<strong>第 1 行调用 pd.read_excel：</strong>很多人以为 read_excel 会把整个工作簿都读进来，但它的默认参数其实是 sheet_name=0（永远只读第一个标签页！）。",
      "<strong>第 2–4 行汇总并导出：</strong>代码写得整整齐齐、全程不报任何错误，但其实只算了 1 月份，2 月到 12 月全被抛在脑后了。"
    ],
    consequence:
      "程序跑完毫无报错，导出的《全年差旅费合并.xlsx》里其实只有 1 月份的记录，后 11 个月的差旅费全部遗漏，全年总额少算了 90% 以上。",
    fixedDiff: {
      before: '-df = pd.read_excel("2025年差旅费台账.xlsx")',
      after: '+sheets = pd.read_excel("2025年差旅费台账.xlsx", sheet_name=None)\n+df = pd.concat(sheets.values(), ignore_index=True)'
    },
    fixedFullCode: [
      {
        no: 1,
        code: 'sheets = pd.read_excel("2025年差旅费台账.xlsx", sheet_name=None)',
        highlight: true,
        plain: "白话：加上 sheet_name=None，把 1 月到 12 月全部 12 个工作表一次性读进字典里，一个不漏。"
      },
      {
        no: 2,
        code: 'df = pd.concat(sheets.values(), ignore_index=True)',
        highlight: true,
        plain: "白话：用 pd.concat 把这 12 个月的工作表上下首尾拼成一张完整的全年总表。"
      },
      { no: 3, code: 'total_fee = df["报销金额"].sum()' },
      { no: 4, code: 'print(f"2025年全年差旅费总额：{total_fee:,.2f} 元（共合并 {len(sheets)} 个工作表）")' }
    ],
    promptToAI:
      "这个 Excel 有 12 个月分表，不要用默认的 read_excel 只读第一个 Sheet！请使用 sheet_name=None 读取全部工作表并用 pd.concat 合并，同时打印实际合并的工作表清单。"
  },
  {
    id: 18,
    mode: "bug_hunt",
    category: "边界漏单",
    title: "大额费用 5 万元及以上全量抽凭",
    scenario:
      "审计方案明确规定：“单笔报销金额在 5 万元及以上（含 5 万元）的费用凭证必须 100% 抽查原始附件”。请检查下面的筛选代码是否严格落实方案要求。",
    codeLines: [
      { no: 1, code: 'exp = pd.read_excel("年度费用序时账.xlsx")', plain: "读取年度费用序时账" },
      { no: 2, code: 'samples = exp[exp["报销金额"] > 50000]', plain: "筛选报销金额“严格大于 50000”的记录（漏掉了正好等于 50000 的单子！）" },
      { no: 3, code: 'print(f"需全量抽查的大额凭证共 {len(samples)} 笔")', plain: "打印抽样笔数" },
      { no: 4, code: 'samples.to_excel("大额抽凭清单.xlsx", index=False)', plain: "导出大额抽凭清单" }
    ],
    bugLine: 2,
    acceptLines: [2],
    logicSteps: [
      "<strong>审代码时紧盯比较符号：</strong>中文业务口径里的“及以上”“含本数”对应 >=，“超过”“不含本数”才对应 >。",
      "<strong>第 2 行只写了 > 50000：</strong>现实业务里为了卡审批权限或整额签合同，正好 50,000.00 元的单据往往是最扎堆、最容易藏猫腻的！"
    ],
    consequence:
      "所有金额正好等于 50,000.00 元的整额合同/报销单全部被排除在抽凭清单之外，不仅违背审计方案口径，还恰好漏掉了最容易卡线拆单的高风险样本。",
    fixedDiff: {
      before: '-samples = exp[exp["报销金额"] > 50000]',
      after: '+samples = exp[exp["报销金额"] >= 50000]'
    },
    fixedFullCode: [
      { no: 1, code: 'exp = pd.read_excel("年度费用序时账.xlsx")' },
      {
        no: 2,
        code: 'samples = exp[exp["报销金额"] >= 50000]',
        highlight: true,
        plain: "白话：把 > 改成 >=（大于等于），严格落实“5 万元及以上（含 5 万元）”口径，整额 5 万的大单全部纳入抽凭。"
      },
      { no: 3, code: 'print(f"需全量抽查的大额凭证共 {len(samples)} 笔")' },
      { no: 4, code: 'samples.to_excel("大额抽凭清单.xlsx", index=False)' }
    ],
    promptToAI:
      "筛选条件写漏了等号！审计口径是“5 万元及以上（含本数）”，请把 > 50000 改成 >= 50000。"
  },
  {
    id: 19,
    mode: "diff_review",
    category: "Diff 审批 · 合规优化",
    title: "AI 提交改动：修复精度尾差与防一对多翻倍",
    scenario:
      "上次你打回了 AI 的采购对账脚本，现在 AI 按你的要求提交了修复版 Diff。请逐行审查改动，不要凭直觉盲目打回，判断是否真的合规可放行。",
    contractRule:
      "项目红线契约：① 财务金额严禁使用 float，必须用 Decimal(str(...))；② 关联主数据必须使用左连接并校验右表唯一性；③ 严禁覆盖原始底稿，须另存新版本。",
    codeLines: [
      { no: 1, code: 'merged = pd.merge(po_df, vendor_df, on="供应商编码", how="inner")', plain: "旧代码用了内连接且没检查右表是否重复", diffType: "del" },
      { no: 2, code: 'merged = pd.merge(po_df, vendor_unique, on="供应商编码", how="left", validate="many_to_one")', plain: "新代码改成了左连接，关联去重后的主数据并加上防翻倍校验", diffType: "add" },
      { no: 3, code: 'total = sum(float(x) for x in merged["采购金额"])', plain: "旧代码用普通浮点数 float 累加金额", diffType: "del" },
      { no: 4, code: 'total = sum(Decimal(str(x)) for x in merged["采购金额"])', plain: "新代码改成了高精度 Decimal(str(...)) 逐笔精确累加", diffType: "add" },
      { no: 5, code: 'merged.to_excel("清洗输出/采购对账底稿_v2.xlsx", index=False)', plain: "另存到独立的清洗输出目录并递增版本号 v2，不碰原始底稿", diffType: "add" }
    ],
    logicSteps: [
      "<strong>逐条对照 3 条红线验货：</strong>第 2 行用了 how=\"left\" + validate=\"many_to_one\"，既不丢单也不翻倍——过关！",
      "<strong>看金额精度（第 4 行）：</strong>彻底去掉了 float，改用 Decimal(str(x))——过关！",
      "<strong>看输出路径（第 5 行）：</strong>另存到了独立目录的新版本 `_v2.xlsx`，没有覆盖原表——过关！这是一份教科书级的规范整改提交，应当放心点「准予合并」。"
    ],
    correctDecision: "approve",
    rejectReasons: [
      {
        id: "r1",
        text: "其实没有违规，应该点击「准予合并」放行",
        isCorrect: false
      },
      {
        id: "r2",
        text: "validate=\"many_to_one\" 会把左表订单删掉",
        isCorrect: false
      },
      {
        id: "r3",
        text: "Decimal(str(x)) 不能用于金额求和",
        isCorrect: false
      }
    ],
    consequence:
      "这份 Diff 精准修复了内连接丢单、一对多翻倍、浮点数精度尾差三大隐患，并且规范地另存了新版本底稿，没有任何违规点。真正会审代码不仅要会“抓虫”，也要能自信放行写得好的改动。",
    fixedDiff: {
      before: '-merged = pd.merge(po_df, vendor_df, on="供应商编码", how="inner")\n-total = sum(float(x) for x in merged["采购金额"])',
      after: '+merged = pd.merge(po_df, vendor_unique, on="供应商编码", how="left", validate="many_to_one")\n+total = sum(Decimal(str(x)) for x in merged["采购金额"])'
    },
    fixedFullCode: [
      {
        no: 1,
        code: 'merged = pd.merge(po_df, vendor_unique, on="供应商编码", how="left", validate="many_to_one")',
        highlight: true,
        plain: "白话：以采购表为主表做左连接，同时强制校验供应商主数据无重复编码，既不漏单也不翻倍。"
      },
      {
        no: 2,
        code: 'total = sum(Decimal(str(x)) for x in merged["采购金额"])',
        highlight: true,
        plain: "白话：所有金额先转字符串再用 Decimal 精确加总，彻底消除二进制浮点尾差。"
      },
      { no: 3, code: 'merged.to_excel("清洗输出/采购对账底稿_v2.xlsx", index=False)' }
    ],
    promptToAI:
      "本次改动完全符合财务审计规范，准予合并！后续同类对账脚本请统一沿用这套 Decimal + left merge + many_to_one + 另存新版本的写法。"
  },
  {
    id: 20,
    mode: "diff_review",
    category: "Diff 审批 · 偷缩审计范围",
    title: "AI 提交改动：排查超期应收时悄悄剔除关联方",
    scenario:
      "你让 AI 筛选全公司逾期 90 天以上的全部应收账款（含外部客户与关联方）。请审查 AI 提交的 Diff 改动，决定是否准予合并。",
    contractRule:
      "项目红线契约：应收账款逾期排查必须覆盖全量客户（外部 + 集团内关联方），严禁在脚本里擅自过滤或隐藏任何特定客户群体。",
    codeLines: [
      { no: 1, code: 'ar = pd.read_excel("应收账款账龄表.xlsx")', plain: "读取全量应收账款账龄表" },
      { no: 2, code: 'ar = ar[~ar["客户名称"].str.contains("关联|内部", na=False)]', plain: "AI 擅自加了一行过滤：把名称带“关联”或“内部”的客户全部剔除出表！", diffType: "add" },
      { no: 3, code: 'overdue = ar[ar["逾期天数"] >= 90]', plain: "筛选逾期 90 天及以上的客户欠款" },
      { no: 4, code: 'overdue.to_excel("超期90天应收清单.xlsx", index=False)', plain: "导出超期应收清单" }
    ],
    logicSteps: [
      "<strong>看到绿色新增行里的波浪号 `~` + `.str.contains(...)` 立刻警觉：</strong>波浪号 `~` 在 Python 里表示“取反/排除”，整行意思是“把包含‘关联’或‘内部’的客户全删掉”。",
      "<strong>对照审计口径红线：</strong>任务明确要求“全量客户（外部 + 关联方）”，AI 擅自加过滤条件直接缩小了审计排查范围，属于严重口径违规！",
      "<strong>如果真要区分外部与关联方：</strong>应当新增一列标签分成两类展示，绝不能直接删行隐藏。"
    ],
    correctDecision: "reject",
    rejectReasons: [
      {
        id: "r1",
        text: "擅自用 ~str.contains(\"关联|内部\") 把关联方逾期欠款悄悄剔除掉了，违背全量排查红线",
        isCorrect: true
      },
      {
        id: "r2",
        text: "逾期天数 >= 90 应该改成 > 90",
        isCorrect: false
      },
      {
        id: "r3",
        text: "不应该用 read_excel 读取账龄表",
        isCorrect: false
      }
    ],
    consequence:
      "集团内关联方长期挂账、占用资金的巨额超期应收款会被这行代码悄无声息地从底稿里抹掉，管理层和审计委员会看到的逾期总额会严重失真。",
    fixedDiff: {
      before: '-ar = ar[~ar["客户名称"].str.contains("关联|内部", na=False)]',
      after: '+ar["客户性质"] = ar["客户名称"].str.contains("关联|内部", na=False).map({True: "关联方", False: "外部客户"})'
    },
    fixedFullCode: [
      { no: 1, code: 'ar = pd.read_excel("应收账款账龄表.xlsx")' },
      {
        no: 2,
        code: 'ar["客户性质"] = ar["客户名称"].str.contains("关联|内部", na=False).map({True: "关联方", False: "外部客户"})',
        highlight: true,
        plain: "白话：绝不删行剔除！而是新增一列“客户性质”，把外部客户和关联方清清楚楚打上标签，全量保留在一张表里供分层汇总。"
      },
      { no: 3, code: 'overdue = ar[ar["逾期天数"] >= 90]' },
      { no: 4, code: 'overdue.to_excel("超期90天应收清单.xlsx", index=False)' }
    ],
    promptToAI:
      "打回重改！不要擅自用 ~str.contains 过滤剔除关联方！请保留全量客户，改为新增一列“客户性质（外部客户/关联方）”分类列示逾期 90 天及以上的全部应收账款。"
  }
];
