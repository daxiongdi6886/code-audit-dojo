// 高频 Python / 数据处理词典：大白话 + Excel 类比 + 审计盯防雷点
// 覆盖 36 个核心词条（完整包含全部 30 个必含词条）

export const DICTIONARY = {
  read_excel: {
    term: "read_excel",
    risk: false,
    plain: "把一份 Excel 文件读进电脑内存，变成程序能批量加工的电子表格（DataFrame）。",
    excel: "相当于在 Excel 里点「文件 → 打开」。",
    auditTip: "盯防三点：是否漏写 sheet_name（默认只读第一个工作表）、长单号/身份证列是否被自动转成科学计数法、前导零（如 0012）有没有丢。"
  },
  to_excel: {
    term: "to_excel",
    risk: true,
    plain: "把程序算好的表格结果，导出保存成一个新的 Excel 文件。",
    excel: "相当于在 Excel 里点「文件 → 另存为」。",
    auditTip: "高危盯防导出路径和文件名！如果和输入的原始底稿同名同路径，会直接把原表覆盖毁掉；另外留意是否漏加 index=False 导致多出一列无意义序号。"
  },
  Decimal: {
    term: "Decimal",
    risk: false,
    plain: "高精度十进制小数工具，专门用来做财务金额的精确加减乘除，杜绝二进制浮点尾差。",
    excel: "相当于严格锁定小数精度的财务货币计算，绝不出现 0.1 + 0.2 = 0.30000000000000004。",
    auditTip: "正确写法必须是 Decimal(str(值))，先转文本再进 Decimal；如果先用 float 再套 Decimal，尾差依然会带进来。"
  },
  float: {
    term: "float",
    risk: true,
    plain: "普通的二进制近似小数，计算机用来算物理或统计近似值。",
    excel: "类似于存在极微小舍入尾差的近似小数运算。",
    auditTip: "高危！大批量财务金额累加或判断“借方 == 贷方”时严禁用 float，极易因 0.0000000001 的二进制尾差导致明明平账的底稿误报不平。"
  },
  drop_duplicates: {
    term: "drop_duplicates",
    risk: true,
    plain: "按照指定列删掉表格里重复出现的行，只留一条。",
    excel: "完全等同于 Excel 菜单「数据 → 删除重复项」。",
    auditTip: "高危！第一时间核对括号里的 subset 列清单有没有漏掉唯一主键（如发票号码、SAP凭证号）；漏了主键会把同供应商同金额的合规多笔单据悄悄删掉。"
  },
  subset: {
    term: "subset",
    risk: false,
    plain: "用来指定“按哪几列来判断是否重复或为空”的参数清单。",
    excel: "相当于点「删除重复项」弹窗里勾选的那几个字段复选框。",
    auditTip: "核对勾选的字段组合在业务上是否真的能唯一确定一笔单据，切忌只按“客户+金额”或“供应商+日期”粗暴判重。"
  },
  merge: {
    term: "merge",
    risk: true,
    plain: "按共同的关联字段（如凭证号、供应商编码），把两张表横向拼接在一起。",
    excel: "相当于批量加强版的 VLOOKUP / XLOOKUP。",
    auditTip: "高危双检：① 检查 how 方向（inner 会丢未匹配行）；② 检查右表关联键是否唯一，若右表一对多重复，左表订单行数和金额会瞬间翻倍膨胀！"
  },
  'how="inner"': {
    term: 'how="inner"',
    risk: true,
    plain: "内连接：只保留左右两张表“都有”的交集记录，任何一边缺的行全部扔掉。",
    excel: "相当于 VLOOKUP 匹配完之后，把所有 #N/A 没匹配上的行直接全部删除。",
    auditTip: "审计查“已付款未收票”“账实不符”“挂账异常”时绝不能用 inner！一用就把你最想查的缺失异常行全删没了。"
  },
  'how="left"': {
    term: 'how="left"',
    risk: false,
    plain: "左连接：完整保留左表所有行，把右表能匹配上的信息拼过来，匹配不上的位置留空（NaN）。",
    excel: "完全等同于在左表右侧写 VLOOKUP 去拉右表数据，拉不到的显示 #N/A。",
    auditTip: "即使写了 how=\"left\"，也要警惕右表存在重复主键导致行数膨胀，稳妥做法是顺手加上 validate=\"many_to_one\" 防翻倍。"
  },
  indicator: {
    term: "indicator",
    risk: false,
    plain: "两表关联时自动加一列 _merge 标记，标明每行是“两边都有”“仅左表有”还是“仅右表有”。",
    excel: "相当于 VLOOKUP 之后顺手加一列公式：=IF(ISNA(...), \"仅左表有\", \"两边匹配\")。",
    auditTip: "做两表核对（如 SAP 付款 vs 收票清单）时非常好用，配合筛 _merge == \"left_only\" 就能精准揪出所有单边异常。"
  },
  isna: {
    term: "isna",
    risk: false,
    plain: "检查单元格是不是空的（缺失值 / NaN），空的返回 True，有值的返回 False。",
    excel: "等同于 Excel 里的 ISBLANK() 或 ISNA() 函数。",
    auditTip: "筛查未匹配记录或缺失单价时非常有用，但注意空格字符串 \"\" 有时不算 isna，需要提前清理空白字符。"
  },
  fillna: {
    term: "fillna",
    risk: true,
    plain: "把表格里的空白单元格，批量替换成指定的默认内容（比如 0 或 \"无\"）。",
    excel: "相当于 Excel「定位条件 → 空值 → 批量填入 0」。",
    auditTip: "高危！在计算平均单价、均值、账龄之前把空值硬填成 0，会把漏录/赠品行当成 0 元拉低整体均值，同时掩盖原始数据缺失。"
  },
  sum: {
    term: "sum",
    risk: false,
    plain: "把一整列或一组数字加总求和。",
    excel: "完全等同于 Excel 的 SUM() 函数。",
    auditTip: "核对求和前该列有没有混入文本数字（会导致漏加），以及上游 merge 有没有把行数翻倍导致汇总虚增。"
  },
  mean: {
    term: "mean",
    risk: false,
    plain: "计算一整列数字的算术平均值。",
    excel: "完全等同于 Excel 的 AVERAGE() 函数。",
    auditTip: "算均价时务必核对两点：① 业务上要的是算术平均还是“总金额÷总数量”的加权平均；② 前面有没有用 fillna(0) 把空行硬填成 0 摊薄了分母。"
  },
  for: {
    term: "for",
    risk: false,
    plain: "循环开头词：把一份清单里的每一项依次拿出来，重复执行下面缩进里的动作。",
    excel: "相当于把一套公式或操作从第 2 行一路向下填充执行到最后一行。",
    auditTip: "盯紧蓝色缩进轨道范围！千万别把“初始化总计=0”或“创建空列表=[]”误写到 for 循环的肚子里，否则每轮都会把前面算的全清空。"
  },
  in: {
    term: "in",
    risk: false,
    plain: "搭配 for 表示“从这个清单里逐个取”，或搭配 if 表示“是否包含在某个范围里”。",
    excel: "类似下拉遍历某个区域，或者判断某个值是否在白名单里（COUNTIF > 0）。",
    auditTip: "看清 in 后面的数据源对不对，是不是漏了页码、漏了工作表或写死了固定的列表。"
  },
  append: {
    term: "append",
    risk: false,
    plain: "往一个列表（篮子）末尾追加放进一条新数据。",
    excel: "相当于在汇总表的最下面新增一行把结果粘贴进去。",
    auditTip: "往前追查这个列表是在循环外面初始化的，还是误写在了循环里面（写里面就会每轮被清空）。"
  },
  try: {
    term: "try",
    risk: false,
    plain: "试着执行下面橙色缩进里的代码；如果运行报错，不要立刻闪退，而是转去执行 except。",
    excel: "相当于 Excel 里的 IFERROR(正常公式, 出错后的处理)。",
    auditTip: "try 本身是合理的防崩溃结构，但看到它必须第一时间往下看配对的 except——看它有没有把异常悄悄吞掉。"
  },
  except: {
    term: "except",
    risk: true,
    plain: "接住 try 区域里发生的报错，规定出错以后程序该怎么办。",
    excel: "相当于 IFERROR(..., 备选值) 里逗号后面的那半截。",
    auditTip: "头号高危审计点！如果 except 下面写的是 pass 或直接赋值为 0，所有乱码/缺列/校验失败都会被静默吞掉，跑完还显示“成功”。"
  },
  Exception: {
    term: "Exception",
    risk: true,
    plain: "兜底捕获几乎所有类型的程序报错（不管什么原因出错全接住）。",
    excel: "相当于 IFERROR 一把兜住 #N/A、#DIV/0!、#VALUE! 等所有错误类型。",
    auditTip: "范围极大！若与 pass 或填 0 搭配，会把字段名拼错、文件损坏等严重事故也一起捂盖子藏起来。"
  },
  pass: {
    term: "pass",
    risk: true,
    plain: "占位词：什么都不做，直接安静跳过。",
    excel: "相当于遇到报错时闭上眼睛装没看见，继续算下一行。",
    auditTip: "高危！出现在 except 下面就是典型的“静默吞错”，必须要求 AI 改成 raise 报错中止，或记录到单独的异常明细表。"
  },
  raise: {
    term: "raise",
    risk: false,
    plain: "主动拉响警报并立刻中止程序运行，把具体出错原因和行号打印出来。",
    excel: "相当于数据校验不通过时弹窗报警并强制拦住不让保存。",
    auditTip: "审计友好型好词！遇到金额乱码、勾稽不平、越权覆盖时，就应该用 raise 立刻停下来让人工复核。"
  },
  if: {
    term: "if",
    risk: false,
    plain: "条件判断：如果满足某个条件，就执行下面青色缩进里的动作。",
    excel: "完全等同于 Excel 的 IF(条件, 成立时怎么做, ...)。",
    auditTip: "重点核对比较符号（> 还是 >=、== 还是 !=）有没有写反，以及比较金额时有没有误用 float 导致精度尾差判错。"
  },
  else: {
    term: "else",
    risk: false,
    plain: "否则：当上面 if 条件不成立时，统一走这里面的分支。",
    excel: "相当于 IF(条件, 成立, 不成立) 的第三段。",
    auditTip: "核对“否则”分支有没有把本该单独报警的异常情况一锅端吞进去。"
  },
  open: {
    term: "open",
    risk: false,
    plain: "打开电脑上的一个本地文件，准备读取内容或往里写东西。",
    excel: "相当于双击打开本地文件准备读写。",
    auditTip: "盯紧后面的打开模式参数：\"r\" 是安全只读，\"w\" 会直接清空覆盖原文件！"
  },
  'mode="w"': {
    term: 'mode="w"',
    risk: true,
    plain: "以“覆盖写入”模式打开文件——如果该文件原本已存在，会瞬间把原内容全部清空重写。",
    excel: "相当于直接另存覆盖原底稿且点“是”替换原文件。",
    auditTip: "高危！确认路径绝对不能指向“原始底稿/”或锁定文件目录，防止原始证据被覆盖销毁。"
  },
  Pandera: {
    term: "Pandera",
    risk: false,
    plain: "专门给表格做“入场安检”的数据契约校验库，能提前拦住空值、负数、错类型。",
    excel: "相当于给整张表批量加上严格的「数据验证 + 强制拦截规则」。",
    auditTip: "看到 Pandera 是好事，但一定要核对 schema.validate(df) 外面有没有被 AI 偷偷包一层 try...except: pass 把安检变成摆设！"
  },
  Check: {
    term: "Check",
    risk: false,
    plain: "Pandera 里用来定义单条校验红线的规则器（比如 Check.gt(0) 要求金额必须大于 0）。",
    excel: "相当于 Excel「数据验证」里设置的“必须大于 0”或“不允许为空”。",
    auditTip: "核对校验条件是否和审计口径一致（如大于 0 是 gt(0)，大于等于 0 是 ge(0)，别把红字冲销的合法负数误杀或把异常负数放过）。"
  },
  "requests.get": {
    term: "requests.get",
    risk: false,
    plain: "向某个网址发送请求，把网页或接口返回的数据抓回来。",
    excel: "类似 Excel「数据 → 自网站」抓取外部接口数据。",
    auditTip: "核对是否设置了 timeout 超时限制（否则网络卡死会一直挂起），以及是否检查了返回状态码是否为 200。"
  },
  timeout: {
    term: "timeout",
    risk: false,
    plain: "设置网络请求最多等几秒（如 timeout=10），超时就放弃报错，防止脚本无限死等。",
    excel: "类似给外部数据刷新设一个“最多等 10 秒”的闹钟。",
    auditTip: "爬虫或调接口没设 timeout 容易永久卡死；设置了 timeout 后也要看超时报错有没有被 except 静默吞掉。"
  },
  validate: {
    term: "validate",
    risk: false,
    plain: "pd.merge 的防翻倍保险栓，例如 validate=\"many_to_one\" 会强制要求右表关联键必须唯一。",
    excel: "相当于 VLOOKUP 之前先自动帮你检查右表有没有重复编码，有重复就立刻报错拦住。",
    auditTip: "财务表关联主数据（供应商、物料、客户）时的黄金护栏，能彻底杜绝“一对多膨胀”导致金额翻倍。"
  },
  iterrows: {
    term: "iterrows",
    risk: false,
    plain: "把表格拆成一行一行，配合 for 循环逐行读取行号和每一列的值。",
    excel: "相当于从第 2 行开始，用手指一行一行往下核对明细表。",
    auditTip: "注意 idx 通常从 0 开始，换算成 Excel 里的真实行号时一般要加 2（表头占 1 行 + 0 起始差 1）。"
  },
  concat: {
    term: "concat",
    risk: false,
    plain: "把多张结构相同的表格上下首尾拼接成一张总表。",
    excel: "相当于把 1 月、2 月、3 月的分表复制粘贴汇总到一张总表里。",
    auditTip: "拼接银行流水或分月明细后，必须核对总行数、总金额及跨页余额衔接是否断档，不能拼完就直接导出。"
  },
  while: {
    term: "while",
    risk: false,
    plain: "条件循环：只要条件一直成立，就不断重复执行下面蓝色缩进里的动作。",
    excel: "类似不断重复某个动作，直到满足停止条件为止。",
    auditTip: "盯紧循环体内有没有推进翻页或改变条件的语句，否则会陷入死循环。"
  },
  elif: {
    term: "elif",
    risk: false,
    plain: "“否则如果”：前面 if 不成立时，再接着判断第二个条件。",
    excel: "相当于 Excel 里多层嵌套的 IF(..., ..., IF(...))。",
    auditTip: "核对多段条件之间的先后顺序和边界值，防止某类记录落进错误档位。"
  },
  str: {
    term: "str",
    risk: false,
    plain: "把一个值强制转成纯文本字符串。",
    excel: "相当于把单元格格式改成「文本」或使用 TEXT() 函数。",
    auditTip: "财务金额进 Decimal 之前用 str(...) 包一层，可以防止 float 精度误差混入。"
  }
};

// 按词条长度从长到短排序，确保分词时优先匹配复合词（如 how="inner" 优先于 in）
export const DICT_KEYS_SORTED = Object.keys(DICTIONARY).sort((a, b) => b.length - a.length);
