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
  }
];
