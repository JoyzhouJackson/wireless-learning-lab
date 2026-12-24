window.ATLAS_DATA = [
  {
    "id": "root",
    "short": "时延归因",
    "x": 829,
    "y": 462,
    "group": "体验",
    "title": "同样是网络延迟，究竟哪一环出了问题？",
    "place": "华为 Experience Lab 署名 · 采集地未披露",
    "year": "2025",
    "level": "实网数据研究",
    "background": "手机响应慢，可能是信号弱、干扰强，也可能是网络太忙。工程师逐条判断很费时，按阈值自动标注又容易出错。",
    "goal": "用少量专家标注识别六类原因，包括上行或下行受干扰、覆盖弱，以及业务信道或控制信道过载。",
    "method": "DK-Root 用条件扩散模型生成同类指标序列，配合对比学习从 3,000 条规则标注样本中学习，再用专家标注微调。专家标注样本共 185 条。",
    "steps": [
      "每 5 秒采集多层网络指标",
      "拼成 200 秒的时序窗口",
      "按根因类别生成增强样本",
      "用规则标签做对比学习",
      "用专家标签微调并分类"
    ],
    "effect": "预印本表 II 中，六类根因的平均分类准确率为 68.30%，高于对照方法中表现最好的支持向量机（61.13%），相差 7.17 个百分点。",
    "limit": "用了真实网络数据做离线分类。论文未报告上线效果或投诉解决率。",
    "analogy": "像追查订单延期。完工晚了是现象，原因可能是缺料、机器故障或排队太久。原因不同，补救措施也不同。",
    "question": "如果只知道手机延迟变高，你会再看哪两项指标来区分覆盖弱和资源过载？",
    "answer": "可把接收信号强度和无线资源占用率对齐到同一时段。信号持续弱支持覆盖问题，信号尚好但资源饱和支持过载。两者可能同时出现，还需复核干扰等因素。",
    "sources": [
      {
        "name": "DK-Root 论文全文 · 首页署名、表 I、表 II 和实验数据说明",
        "url": "https://arxiv.org/pdf/2511.11737"
      }
    ],
    "papers": [
      {
        "title": "DK-Root: A Joint Data-and-Knowledge-Driven Framework for Root Cause Analysis of QoE Degradations in Mobile Networks",
        "year": 2025,
        "url": "https://arxiv.org/abs/2511.11737",
        "note": "直接证据。华为 Experience Lab 参与，论文以高时延为例，比较规则标签、专家标签与不同分类方法。这里的数值均按 2025 年预印本。"
      }
    ],
    "direct": true,
    "skill": "分辨覆盖不足和资源过载",
    "choices": [
      "信号强度与资源占用率",
      "最高速率与日均流量"
    ],
    "key": 0
  },
  {
    "id": "scheduler",
    "short": "用户调度",
    "x": 626,
    "y": 336,
    "group": "调度",
    "title": "每 10 毫秒把无线资源分给谁？",
    "place": "单基站外场原型 · 华为杭州与渥太华研究中心",
    "year": "2021",
    "level": "现场验证",
    "background": "每帧都要从多个终端中选出服务对象。若一直优先给信道好的人传数据，信道差的人可能长期等待，排队中的数据包也可能超时丢弃。",
    "goal": "相对比例公平调度（PF），提高系统总吞吐量、减少丢包，同时检查用户间的公平性。",
    "method": "采用优势演员–评论家算法（A2C），先在虚拟环境训练，再把可适应用户数变化的策略放入原型。根据终端信道和队列状态分配资源块组。",
    "steps": [
      "读取信道与排队状态",
      "离线训练深度强化学习策略",
      "每 10 毫秒作出调度决策",
      "与比例公平策略交替运行",
      "对比吞吐量、公平性和丢包数"
    ],
    "effect": "相对 PF，4 组试验吞吐量提高 9.4% 至 23.7%，丢包数减少 7.0% 至 19.3%。第 4 组公平指数从 0.758 降至 0.747。",
    "limit": "1 个基站、8 台固定位置终端，每组约 15 分钟。活跃数变化通过开关终端实现。吞吐量提高并不保证每组的公平性都改善。",
    "analogy": "像每个节拍都要决定下一批加工哪些订单。只追求总产出，处理慢的订单可能一直排队。",
    "question": "若客户要求公平指数不得降低，第 4 组吞吐量提高 9.7%，这组方案能验收吗？",
    "answer": "按这条硬约束不能通过。该组的 Jain 公平指数从 0.758 降至 0.747。可以调整策略后，在同样的到包条件下重新比较。",
    "sources": [
      {
        "name": "华为调度原型论文 · 第 28 页，表 V 外场实测",
        "url": "https://arxiv.org/pdf/2103.11542#page=28"
      }
    ],
    "papers": [
      {
        "title": "Smart Scheduling based on Deep Reinforcement Learning for Cellular Networks",
        "year": 2021,
        "url": "https://arxiv.org/abs/2103.11542",
        "note": "直接证据。Wang 等，arXiv 预印本。第 24 至 28 页交代原型、对照设计和结果。两种策略用相同的到包序列，分别维护各自队列。"
      }
    ],
    "direct": true,
    "skill": "吞吐量与公平性约束",
    "choices": [
      "吞吐量提高即可通过",
      "未达到公平性约束"
    ],
    "key": 1
  },
  {
    "id": "cluster",
    "short": "联合休眠",
    "x": 760,
    "y": 85,
    "group": "节能",
    "title": "一片城区里，哪些小区能同时休眠？",
    "place": "湖南移动与华为 · Power Turbo",
    "year": "原文未标年份",
    "level": "现场验证",
    "background": "多频网络中，两个小区各自休眠时，业务都能转给同一个邻区。同时休眠却可能挤满这个邻区。站点各自少用的电，也可能转化成别处新增的能耗。",
    "goal": "按站点和时段分流，比较同一范围内全网用电的变化。",
    "method": "先识别哪些小区覆盖同一批用户，再预测业务变化。按射频设备的耗电特性分流，选择负载允许的承接小区后才关容量小区。",
    "steps": [
      "找出共同覆盖区域",
      "预测各处业务量",
      "评估承接负载与用电",
      "迁移业务后再关断"
    ],
    "effect": "据华为披露，湖南移动现网测试中，部署该方案可额外节省约 10% 网络能耗，单站日均节电可达 3.5 千瓦时。",
    "limit": "原文未列出完整基线、测试时长和站点分布。共享邻区是对问题的教学解释，不能把单站数字直接外推到全网。",
    "analogy": "像两台设备同时停机，把工单都转给同一台备用机。排程需要合并检查备用机负荷，还要算转移成本。",
    "question": "两小区各需转移 30 单位，唯一共同邻区只有 50 单位余量。给出一个可行的启停策略。",
    "answer": "一次只关一个，转移后还剩 20。重新测量需求和余量后再决定是否轮换，同时核算唤醒和邻区增耗。",
    "sources": [
      {
        "name": "华为 · 湖南移动现网节能测试与业务分流",
        "url": "https://www.huawei.com/cn/sustainability/the-latest/stories/building-energy-efficient-5g-networks"
      },
      {
        "name": "华为 · 共覆盖与容量小区迁移机制",
        "url": "https://carrier.huawei.com/dam/asset/view/0e9a86118a41481786b66817c524a69f.pdf#page=39"
      }
    ],
    "papers": [
      {
        "title": "Deep Reinforcement Learning with Spatio-temporal Traffic Forecasting for Data-Driven Base Station Sleep Control",
        "year": 2021,
        "url": "https://arxiv.org/abs/2101.08391",
        "note": "DeepBSC 在真实数据集上评估时空预测和深度强化学习，考虑切换成本。湖南案例没有披露使用该算法。"
      },
      {
        "title": "Traffic Prediction Based Power Saving in Cellular Networks: A Machine Learning Method",
        "year": 2017,
        "url": "https://www.cse.cuhk.edu.hk/lyu/_media/conference/szhang_gis2017_traffic.pdf",
        "note": "华为诺亚方舟实验室等用真实流量验证预测模型，再仿真基站休眠。论文称较对照多节能约 10%，这一结果来自仿真。",
        "topic": "基站休眠",
        "affiliation": "华为参与"
      }
    ],
    "direct": false,
    "skill": "共享邻区容量",
    "choices": [
      "同时休眠两个小区",
      "先休眠其中一个"
    ],
    "key": 1
  },
  {
    "id": "sector",
    "short": "载频关断",
    "x": 330,
    "y": 214,
    "group": "节能",
    "title": "同一座基站，为什么不能一起关？",
    "place": "广西梧州 · 广西电信与华为",
    "year": "2021",
    "level": "现网应用",
    "background": "马梧高速旁的一个站点有两个频段覆盖同一片区域。一侧朝向居民区，另外两侧覆盖道路和山地。即使到了夜里，三个方向的需求也不一样。",
    "goal": "让空闲方向少耗电，同时守住居民区的上网速率。",
    "method": "分方向看无线资源占用和用户数，给各小区设关断时段与门限。保留可承接业务的覆盖，指标恶化时撤销节能设置。",
    "steps": [
      "按扇区看历史负载",
      "检查频段覆盖重叠",
      "设定关断条件",
      "跟踪速率与回退"
    ],
    "effect": "实施前，朝向道路和山地的两个扇区无线资源利用率低于 8%。载频关断后，该站吞吐率、用户数和用户体验速率基本持平。",
    "limit": "8% 是该站两个扇区的观测值，不能拿它作全网关断门限。关一个载频也不等于整座基站断电。",
    "analogy": "就像工件有可选机器集，用户能转到哪些小区取决于所在位置。产能有富余，也要看它能服务谁。",
    "question": "A 拟休眠。住宅的 45 单位业务只能给 B。B 还有 40，C 还有 60。单看总量会漏掉哪条约束？",
    "answer": "住宅业务的可选集合里只有 B，缺少 5 单位。C 的剩余资源不能弥补覆盖缺口。应保留 A 或先验证新的覆盖方案。",
    "sources": [
      {
        "name": "广西电信 · AI 赋能智慧运维，梧州案例及图 4",
        "url": "https://carrier.huawei.com/cn/industry-perspective/adn/success-stories/03"
      },
      {
        "name": "华为 · 自动驾驶网络解决方案概览，协同节能场景",
        "url": "https://carrier.huawei.com/dam/asset/view/0e9a86118a41481786b66817c524a69f.pdf#page=39"
      }
    ],
    "papers": [
      {
        "title": "Joint Traffic Prediction and Base Station Sleeping for Energy Saving in Cellular Networks",
        "year": 2021,
        "url": "https://ese.nju.edu.cn/_upload/tpl/08/8c/2188/template2188/pdf/icc21zyc.pdf",
        "note": "南京大学以 20 站场景评估 LSTM 预测结合休眠决策。可比较触发时机与切换开销，不据此认定梧州使用 LSTM。"
      }
    ],
    "direct": false,
    "skill": "可选小区与覆盖",
    "choices": [
      "住宅无法使用 C 的余量",
      "邻区总余量不够"
    ],
    "key": 0
  },
  {
    "id": "wake",
    "short": "深度休眠",
    "x": 148,
    "y": 86,
    "group": "节能",
    "title": "天线睡得越深，流量回来时怎么办？",
    "place": "宁波 · 浙江移动与华为",
    "year": "2023",
    "level": "现场验证",
    "background": "深夜业务很少时，天线和射频模块仍可能持续用电。若有人忽然开始上传视频，设备又得及时恢复服务。",
    "goal": "压低空闲功率，并让设备在业务负载上升时自动恢复。",
    "method": "让有源天线单元（AAU）在业务空闲时进入深度休眠，负载上升时自动唤醒。需要把模块功耗和恢复后的用户体验分开评价。",
    "steps": [
      "识别业务空闲",
      "AAU 进入深度休眠",
      "检测负载回升",
      "触发唤醒"
    ],
    "effect": "宁波验证报告称，AAU 模块休眠功率接近 5 W，负载升高可自动唤醒。",
    "limit": "5 W 是一个模块的休眠功率。文中未给出该验证的唤醒时延分布，不能推断零等待或整站只有 5 W。",
    "analogy": "机床待机和冷停的耗电、重启耗时不同。要比较节电量，还要核算从启动到恢复产出的等待。",
    "question": "深度休眠能省更多电。只要流量短暂跌到零就应触发吗？",
    "answer": "要估计空闲时长能否抵消状态切换成本，并检查唤醒前由谁接手业务以及对时延的影响。",
    "sources": [
      {
        "name": "中国移动与华为 · 宁波设备级节能验证",
        "url": "https://www.huawei.com/cn/news/2023/7/singleran-energy-saving-innovation"
      }
    ],
    "papers": [
      {
        "title": "面向“双碳”的5G网络节能技术",
        "year": 2022,
        "url": "https://www.telecomsci.com/zh/article/doi/10.11959/j.issn.1000-0801.2022054/",
        "note": "华为与中国移动研究院分析运营网络的负载与能耗，比较多档休眠及切换代价。文中模型不能替代宁波设备的唤醒实测。"
      }
    ],
    "direct": false,
    "skill": "切换代价与唤醒时延",
    "choices": [
      "只要空闲就进入深度休眠",
      "先估计空闲时长和唤醒代价"
    ],
    "key": 1
  },
  {
    "id": "power",
    "short": "功耗建模",
    "x": 215,
    "y": 393,
    "group": "节能",
    "title": "少开一个载波，能省多少电？",
    "place": "中国现网数据 · 华为巴黎研究中心",
    "year": "2022",
    "level": "实网数据研究",
    "background": "多个载波会共享功率放大器。即使有一条载波停用，其他载波仍需这台功放工作。某些硬件配置和休眠组合又很少在现网出现。",
    "goal": "对不同型号、不同负载下的天线模块，估计每小时的功率。",
    "method": "研究者采集中国现网 7,760 台、25 种型号的有源天线单元连续 12 天的小时数据，训练神经网络，辅助补足稀疏工况，建立可解释的功耗模型。",
    "steps": [
      "采集配置、负载和功率",
      "训练神经网络",
      "用测试数据核对误差",
      "拟合设备功耗模型"
    ],
    "effect": "测试期内，神经网络对单台设备逐小时功率的平均绝对误差为 12.21 W，平均绝对百分比误差为 6.55%。",
    "limit": "这是单一厂商设备的预测误差，不能当作节电率。论文只对选定型号详细验证了解析模型。",
    "analogy": "一台设备的多条产线共享冷却系统。停掉其中一条时，不能把整套冷却能耗按产线条数平分扣掉。",
    "question": "两条载波共享仍要运转的功放。关闭一条时，可否直接把原功率除以二？",
    "answer": "不能。应区分仍开启的共享部件、被关闭的部件和负载相关耗电，用同一工况下的功率差估计边际节电量。",
    "sources": [
      {
        "name": "华为研究人员 · IEEE Communications Magazine 论文，数据与测试结果",
        "url": "https://arxiv.org/pdf/2209.11600#page=3"
      }
    ],
    "papers": [
      {
        "title": "Machine Learning and Analytical Power Consumption Models for 5G Base Stations",
        "year": 2022,
        "url": "https://doi.org/10.1109/MCOM.001.2200023",
        "note": "本点位的直接证据。第 III 节记录数据采集、神经网络估计与测试，论文后半部分分析共享功放。"
      }
    ],
    "direct": true,
    "skill": "设备共享与边际功耗",
    "choices": [
      "要扣除仍在运行的共享部分再估算",
      "载波数量减半，功率也减半"
    ],
    "key": 0
  },
  {
    "id": "cool",
    "short": "供电制冷",
    "x": 187,
    "y": 836,
    "group": "节能",
    "title": "无线设备降功耗后，机房为何还费电？",
    "place": "中国移动与华为 · 31 省部署",
    "year": "2025",
    "level": "现网应用",
    "background": "业务量下降后，主设备发热可能减少。如果制冷和供电仍按原策略运行，节能收益就会打折。",
    "goal": "在不同业务体验要求下，降低包括供电和制冷在内的基站总能耗。",
    "method": "智能融合板按业务需要协调无线侧节能。智能配电单元把主设备的工作状态与配电、制冷联动，最后由平台统一管理。",
    "steps": [
      "识别业务需求",
      "编排主设备节能",
      "联动供电与制冷",
      "核算整站电耗"
    ],
    "effect": "华为与中国移动的公开项目报告称，相关技术在 31 省规模部署，与智能节电管理平台结合后，基站平均能耗下降 20%。",
    "limit": "这是组合方案的项目口径。报告未给出分站样本、季节校正和对照组，不能全部归因于制冷或某个模型。",
    "analogy": "生产线降低节拍时，冷水机和空压机也要协同调整。只读生产设备电表会漏掉公用系统。",
    "question": "改造后次月更凉爽，电费也降了。怎样判断降幅中有多少和新策略有关？",
    "answer": "用电量与电价分开算。匹配气温、业务量和设备配置相近的站点或时段，再比较整站及各分项电量和体验指标。",
    "sources": [
      {
        "name": "华为 · 中国移动精细化节能项目及部署范围",
        "url": "https://www.huawei.com/cn/news/2025/9/green-ai-award"
      }
    ],
    "papers": [
      {
        "title": "Monitoring and optimization of energy consumption of base transceiver stations",
        "year": 2015,
        "url": "https://arxiv.org/abs/1502.07655",
        "note": "独立对照。意大利中部六个站点的监测把环境、业务、空调和能耗联系起来，提供拆分原因的办法。"
      }
    ],
    "direct": false,
    "skill": "气温与用电的混杂",
    "choices": [
      "比较相近气温、业务量下的整站用电",
      "直接计算两个月的电费差"
    ],
    "key": 0
  },
  {
    "id": "bandit",
    "short": "全城调参",
    "x": 1045,
    "y": 68,
    "group": "调度",
    "title": "每天只调一次参数，怎样减少低速用户？",
    "place": "未具名城市网 · 华为诺亚方舟实验室等与加州大学戴维斯分校",
    "year": "2019",
    "level": "现场验证",
    "background": "城区有 1,755 个小区。功率控制和用户调度涉及 5 个参数，每个约有 10 个候选值。运营商限制现网试错，逐小区遍历组合代价过高。",
    "goal": "以小区为单位，降低体验吞吐量低于 5 Mbps 的用户占比，同时减少试错次数。",
    "method": "把候选配置视为可选动作，用上下文多臂老虎机权衡探索和利用。各小区共享学习到的共性，再保留每个小区自身的修正项。",
    "steps": [
      "以上一周状态近似当天情况",
      "每天早上为每个小区选一组参数",
      "日末汇总各小区的低速用户占比",
      "用全网反馈更新共享模型与个体差异"
    ],
    "effect": "2018 年 4 月 24 日至 5 月 7 日，作者在 1,755 个小区连续测试 14 天。各小区低速用户占比的平均值在优化期内相对下降约 20%。",
    "limit": "论文展示试验期间的变化，未报告同期随机对照。20% 是相对降幅，不能读成降低 20 个百分点。",
    "analogy": "像几百台同类机床每天只准试一套参数。共享相近机床的试验结果，同时保留每台机床的偏差。",
    "question": "假如第 7 天起全城客流突然下降，你会怎样判断低速用户占比下降有多少来自调参？",
    "answer": "选择负载和覆盖相似的区域分组，保留同期默认配置对照。比较两组在客流变化前后的差异，并检查邻区间是否相互影响。",
    "sources": [
      {
        "name": "INFOCOM 2019 · 第 8 页，表 II 与现网测试结果",
        "url": "https://xinliu.engineering.ucdavis.edu/sites/g/files/dgvnsk9831/files/media/documents/infocom2019.pdf#page=8"
      }
    ],
    "papers": [
      {
        "title": "A Collaborative Learning Based Approach for Parameter Configuration of Cellular Networks",
        "year": 2019,
        "url": "https://xinliu.engineering.ucdavis.edu/sites/g/files/dgvnsk9831/files/media/documents/infocom2019.pdf",
        "note": "直接证据。Chuai 等，IEEE INFOCOM 2019。第 6 页定义用户占比，第 8 页区分仿真与现网调参，第 9 页图 6 为现场结果。"
      },
      {
        "title": "Offline Contextual Bandits for Wireless Network Optimization",
        "year": 2021,
        "url": "https://arxiv.org/abs/2111.08587",
        "note": "华为爱尔兰研究中心等用 1,030 个 4G 基站、2,945 个小区的 9 天历史数据离线评估参数策略。历史策略选择过哪些动作会影响评估。",
        "topic": "离线调参",
        "affiliation": "华为参与"
      }
    ],
    "direct": true,
    "skill": "区分策略和客流的影响",
    "choices": [
      "只比较调参前后的全市均值",
      "保留负载相近的同期对照区"
    ],
    "key": 1
  },
  {
    "id": "balance",
    "short": "多频分流",
    "x": 904,
    "y": 617,
    "group": "调度",
    "title": "一个频段挤满，另一个空闲，怎样分流？",
    "place": "安徽 · 安徽移动与华为",
    "year": "2019",
    "level": "现场验证",
    "background": "多个频段共同服务一片区域。接入和切换参数会影响用户落在哪个小区，单独调一处可能把拥堵转给邻区。参数组合多，人工反复试很慢。",
    "goal": "协调多频小区的负载，提升用户下行速率，同时减少人工逐项调参。",
    "method": "在无线网络管理平台上跑通自动优化流程，把专家经验用于参数选择，并行迭代多项无线参数，结合网络表现评估下一轮调整。",
    "steps": [
      "打通平台与网络的调参流程",
      "结合专家经验选定参数",
      "并行迭代多频参数组合",
      "由专家核验下行速率变化"
    ],
    "effect": "双方联合发布的阶段性结果显示，专家验证的平均下行速率增益为 13.65%。",
    "limit": "报道没有公开具体城市、样本量、对照窗口或参数清单。这个均值不能代表全省每个小区或边缘用户的收益。",
    "analogy": "像把工件从拥堵机器移到空闲机器。不同机器加工同一件的耗时不同，追求利用率完全相等可能牺牲交付时间。",
    "question": "平均下行速率提高了，但最慢的一批用户体验更差。你会给调参目标加哪条约束？",
    "answer": "给低分位速率设下限，或给低速用户占比设上限。按同一地区、时段和业务类型核验，避免平均数掩盖退化。",
    "sources": [
      {
        "name": "安徽移动和华为联合发布无线网络自动化创新成果",
        "url": "https://www.huawei.com/cn/news/2019/2/news--chinamobile-huawei-wireless-network-automation-innovation"
      }
    ],
    "papers": [
      {
        "title": "A Collaborative Learning Based Approach for Parameter Configuration of Cellular Networks",
        "year": 2019,
        "url": "https://xinliu.engineering.ucdavis.edu/sites/g/files/dgvnsk9831/files/media/documents/infocom2019.pdf",
        "note": "华为与加州大学戴维斯分校在 1,755 个小区开展 14 天现网试验，联合调 5 项参数，低于 5 Mbps 的用户占比约降 20%。论文未指明是安徽项目。"
      },
      {
        "title": "A Data-Driven Traffic Steering Algorithm for Optimizing User Experience in Multi-Tier LTE Networks",
        "year": 2019,
        "url": "https://doi.org/10.1109/TVT.2019.2933068",
        "note": "方法对照。用连接轨迹评估异频切换对体验的影响，再调整切换门限。作者在模拟真实多载波场景的系统级仿真中验证。"
      }
    ],
    "direct": false,
    "skill": "保护低速用户",
    "choices": [
      "要求所有频段负载一样",
      "限制低速用户占比的上限"
    ],
    "key": 1
  },
  {
    "id": "tilt",
    "short": "天线下倾",
    "x": 1310,
    "y": 279,
    "group": "覆盖",
    "title": "天线往下调几度，怎样避免邻区受损？",
    "place": "4 张未具名商用网 · 华为与 Futurewei",
    "year": "2018",
    "level": "现场验证",
    "background": "调整一副天线的下倾角，会同时改变本小区覆盖和对邻区的干扰。建筑物、用户位置等信息并不完整，逐一到现场尝试组合成本高。",
    "goal": "协同选择多小区天线角度，兼顾全网表现和邻区影响，并验证仿真中学到的策略能否直接用于未见过的商用网络。",
    "method": "把小区邻接关系建成图，将局部子图转成卷积网络输入。通过环境随机化、多任务训练和多智能体自博弈（S2C）协调各小区动作。",
    "steps": [
      "将小区及邻接关系建图",
      "提取各小区周围的局部特征",
      "仿真中兼顾全局与邻区奖励",
      "跨仿真器检验泛化",
      "在未参与训练的商用网测试"
    ],
    "effect": "4 张商用网共做 6 次试验，4 次报告改善。第 6 次在 D 网 159 个小区，参考信号接收功率（RSRP）和质量（RSRQ）指标分别改善 9.55%、12.42%。",
    "limit": "第 3 次在已分区优化过的 A 网整体复调、第 5 次在 C 网均未见明显改善。作者认为 C 网可能优化空间小或仿真分布不符。功率和质量指标不能换算为网速增幅。",
    "analogy": "像多个工位共享物流通道。某一工位自行提速可能让邻站堵塞，局部决策还要核查整线和邻站结果。",
    "question": "若在新区域调完天线几乎没有收益，怎样区分原本就接近最优和策略无法迁移？",
    "answer": "用同等预算的专家或搜索方案估计可改善空间，再比较新区域与训练场景的频段、拓扑和用户分布。其他方法能改善而迁移策略失效，才更支持迁移困难的判断。",
    "sources": [
      {
        "name": "华为与 Futurewei 论文 · 第 4 页，六次商用网现场试验",
        "url": "https://arxiv.org/pdf/1802.06416#page=4"
      }
    ],
    "papers": [
      {
        "title": "Sim-to-Real Optimization of Complex Real World Mobile Network with Imperfect Information via Deep Reinforcement Learning from Self-play",
        "year": 2018,
        "url": "https://arxiv.org/abs/1802.06416",
        "note": "直接证据。Tan 等，arXiv 预印本。第 2 至 3 页解释图表示和多智能体协作，第 4 页区分仿真奖励与真实网络中的 RSRP、RSRQ 改善。"
      }
    ],
    "direct": true,
    "skill": "策略迁移与优化空间",
    "choices": [
      "用同等预算的其他方案做对照",
      "只对比新旧区域当前的信号强度"
    ],
    "key": 0
  },
  {
    "id": "beam",
    "short": "波束追焦",
    "x": 469,
    "y": 491,
    "group": "覆盖",
    "title": "人群换了位置，天线波束该往哪调？",
    "place": "深圳 · 中国移动与华为",
    "year": "2025",
    "level": "运营商试点",
    "background": "不同时段的人流和业务热点会移动。工程师得先弄清逻辑小区对应哪组天线、当前指向哪里，才知道该调谁。靠人工爬塔核对，很难跟上变化。",
    "goal": "让热点用户获得足够覆盖，同时守住邻站的接入、切换和用户体验指标。",
    "method": "智能追焦单元（BTU）自动核对小区与天线阵列的对应关系，采集工程参数，配合运维系统根据业务分布改变波束形态和指向。",
    "steps": [
      "核准小区与天线的对应关系",
      "采集天线参数与用户分布",
      "按小时联调片区波束",
      "复核本区及邻站指标"
    ],
    "effect": "试点区单站日均流量由 374.4 GB 增至 457.2 GB。华为报告，试点区及周边站点的接入、切换和体验指标保持稳定。",
    "limit": "单站流量增加不能直接换算成个人网速提升。报道未披露对照组或搜索算法，分钟级调节能力与本次小时级试点是两个口径。",
    "analogy": "像给多个车间重新分配共享设备。资源跟着订单走，但调给一个热点时还要看相邻车间的损失。",
    "question": "调完波束后，本站承接的流量涨了，邻站流量却降了。怎样判断整个片区真的受益？",
    "answer": "固定片区边界，比较相似时段和需求下的总承载、低速用户比例和切换失败率。检查新增流量有多少只是从邻站转来。",
    "sources": [
      {
        "name": "中国移动携手华为完成智能追焦单元全球首个试点部署",
        "url": "https://www.huawei.com/cn/news/2025/1/antenna-beam-tracking"
      }
    ],
    "papers": [
      {
        "title": "Field Trial Evaluation of 3D Beamforming in a Multicell Scenario",
        "year": 2013,
        "url": "https://www.vodafone-chair.org/pbls/legacy/j-holfeld/Field_Trial_Evaluation_of_3D_Beamforming_in_a_Multicell_Scenario.pdf",
        "note": "德累斯顿外场实测。改变天线下倾角，比较不同位置的接收功率和信干比。边缘测点的收益不能外推到整个小区。"
      },
      {
        "title": "A Graph Attention Learning Approach to Antenna Tilt Optimization",
        "year": 2021,
        "url": "https://arxiv.org/abs/2112.14843",
        "note": "方法对照。预印本用图注意力挑选邻区信息，再用深度 Q 网络调下倾角。实验采用模拟网络，深圳试点未披露是否采用该方法。"
      }
    ],
    "direct": false,
    "skill": "识别跨站流量转移",
    "choices": [
      "固定片区比较总承载和低速比例",
      "看本站流量增幅能否持续"
    ],
    "key": 0
  },
  {
    "id": "forecast",
    "short": "流量预测",
    "x": 959,
    "y": 272,
    "group": "调度",
    "title": "未来两周，哪些小区的流量会涨？",
    "place": "华为土耳其研发中心 · 多城市网络数据",
    "year": "2022",
    "level": "实网数据研究",
    "background": "住宅、大学和商圈的流量变化规律不同。运营商要提前规划资源，手里却只有短短 31 周记录，各小区采集日期还不一致。",
    "goal": "用最近 4 周的平均下行流量和用户数，预测未来 2 周的需求，找出哪些区域的预测最不可靠。",
    "method": "先按区域功能分组，再用 K-Means 聚类找相似的流量曲线。为每组训练多分支 N-BEATS 时间序列模型，同时估计下行流量和用户数。",
    "steps": [
      "汇总 23,127 个小区的周数据",
      "初筛保留 14,841 个完整小区",
      "按区域和时序模式聚类",
      "前 20 周训练，后 11 周测试",
      "按区域与简单基准对照"
    ],
    "effect": "论文表 2 中，整体平均绝对百分比误差从基准的 34.11% 降到 19.72%。企事业单位区域却从 28.75% 升到 34.23%。",
    "limit": "这是按周的离线预测。小区数不能当成站点数，预测误差不能直接换算成节电率，也没有验证未来 15 分钟能否休眠。",
    "analogy": "类似用各产品族的周订单安排下月产能。预测适合备料和排班，当下要停哪台机器还需要更细的现场状态。",
    "question": "一个模型全市平均误差更小，但在企业园区更差。你会把所有区域一起切换到新模型吗？",
    "answer": "先按区域比较同一测试期的误差，检查高峰低估的代价。可在稳定受益区试点，企业园区保留基准，等模型通过该区域的独立验证再切换。",
    "sources": [
      {
        "name": "5G 长期流量预测原文 · 第 3 至 5 节和表 2",
        "url": "https://arxiv.org/pdf/2212.10869#page=3"
      }
    ],
    "papers": [
      {
        "title": "5G Long-Term and Large-Scale Mobile Traffic Forecasting",
        "year": 2022,
        "url": "https://arxiv.org/abs/2212.10869",
        "note": "直接证据。华为土耳其研发中心以多个城市的 5G 小区数据预测需求，第 7 页列出不同功能区的误差。"
      },
      {
        "title": "Spatio-Temporal Hybrid Graph Convolutional Network for Traffic Forecasting in Telecommunication Networks",
        "year": 2020,
        "url": "https://arxiv.org/abs/2009.09849",
        "note": "华为诺亚方舟实验室与香港中文大学等用真实流量记录，比较地理邻近、区域功能和历史趋势三种关联。仅验证预测，未测试关站后流量如何迁移。",
        "topic": "空间负载预测",
        "affiliation": "华为参与"
      }
    ],
    "direct": true,
    "skill": "整体误差与分区误差",
    "choices": [
      "统一切换到全市平均更好的模型",
      "分区验证后再切换"
    ],
    "key": 1
  },
  {
    "id": "qoe",
    "short": "直播上行",
    "x": 1189,
    "y": 575,
    "group": "体验",
    "title": "主播画面卡顿，怎样保障持续上行？",
    "place": "广东 · 广东联通与华为",
    "year": "2024",
    "level": "现网应用",
    "background": "观众主要下载视频，户外主播却要连续上传高清画面。即使手机下载很快，直播时上行短暂不足，观众仍可能看到画面停顿。",
    "goal": "对有持续上行需求的直播用户提供差异化网络保障，保持画面清晰、连贯。",
    "method": "广东联通和华为将网络数据分析、网络切片和 SmartCare 视频体验保障结合起来，为直播套餐配置专门的服务等级。",
    "steps": [
      "分析直播业务的网络需求",
      "匹配套餐与服务等级",
      "利用网络切片提供保障",
      "跟踪视频业务体验"
    ],
    "effect": "广东联通已推出 5G 直播套餐。华为公布的上行服务速率为 150–200 Mbps，并提供 VVIP 服务等级。",
    "limit": "这是套餐服务口径。公开稿没有披露逐秒实测速率、卡顿率降幅或普通用户受影响程度，不能据此认定所有场景均达标。",
    "analogy": "像为连续生产线保障稳定供料。一天的总供料充足，仍可能在某一分钟断料停线。",
    "question": "两场直播平均上行速率一样，一场却频繁卡顿。排查时你会对齐哪两条时间曲线？",
    "answer": "把短时可用上行速率与推流所需码率对齐，标出丢帧、卡顿或缓冲耗尽的时刻，再核查切换和丢包。",
    "sources": [
      {
        "name": "中国联通携手华为在广东打造的 5G 直播套餐业务荣获 GSMA GLOMO 奖",
        "url": "https://www.huawei.com/cn/news/2024/3/glomo-5g-live-streaming-digital-intelligence-transformation"
      }
    ],
    "papers": [
      {
        "title": "Real-Time Uplink Video Streaming over 4G and 5G: QoE and Network Metrics Dataset",
        "year": 2024,
        "url": "https://doi.org/10.1109/AIEEE62837.2024.10586711",
        "note": "研究者在移动汽车上采集真实 4G、5G 上行视频、无线测量和包轨迹，对照视频质量损失，提供了一种检验直播体验的方法。"
      },
      {
        "title": "An Experimental Study of Low-Latency Video Streaming over 5G",
        "year": 2024,
        "url": "https://arxiv.org/abs/2403.00752",
        "note": "美国商业 5G 网络的静止和移动实测。把应用层体验同信号质量、切换记录关联，帮助排查卡顿。该研究没有评估广东套餐。"
      }
    ],
    "direct": false,
    "skill": "可用带宽与业务需求",
    "choices": [
      "下行峰值和总观看人数",
      "短时上行速率和推流码率"
    ],
    "key": 1
  },
  {
    "id": "indoor",
    "short": "商场干扰",
    "x": 1154,
    "y": 430,
    "group": "覆盖",
    "title": "走到商场门口，信号很强为何网速变慢？",
    "place": "南京中海环宇城 · 江苏移动与华为",
    "year": "2021",
    "level": "现场验证",
    "background": "商场内外使用相同频率。用户走到室内分布系统与室外宏站覆盖交叠的位置，两个小区可能相互干扰，降低下载速率。",
    "goal": "抑制交叠区域的同频干扰，同时改善室内、室外两侧边缘用户的下行速率。",
    "method": "商场内采用 LampSite 室内覆盖，通过多点协同技术（CoMP）让宏站和室内小区共同处理干扰，使终端更容易解出有效信号。",
    "steps": [
      "部署商场室内覆盖",
      "识别宏站与室内小区交叠区",
      "启用室内外多点协同",
      "分别测量两侧边缘用户速率"
    ],
    "effect": "华为披露，南京中海环宇城现场测试中，室外宏站与室内小区两侧边缘用户的下行体验速率均提升 20% 以上。",
    "limit": "报道未给出测试点分布和繁忙程度。商场门口是对交叠位置的教学示意，不能将增幅推广为全商场平均值。",
    "analogy": "像两台机器人共享作业区。只提高单机动作速度，可能加剧彼此干扰，联合安排更值得检验。",
    "question": "如果室内用户的下行速率提高了，能否仅凭这个指标宣布联合优化成功？",
    "answer": "还要对照相近负载下室外宏站边缘用户的表现，按位置比较低分位速率与干扰，检查是否将问题转移到另一侧。",
    "sources": [
      {
        "name": "江苏移动携手华为完成5G室内外干扰协同方案验证",
        "url": "https://www.huawei.com/cn/news/2021/5/jiangsu-china-mobile-5g-dis-coordination-2021"
      }
    ],
    "papers": [
      {
        "title": "Field Trials using Coordinated Multi-Point Transmission in the Downlink",
        "year": 2010,
        "url": "https://mediatum.ub.tum.de/doc/1183183/document.pdf",
        "note": "研究者与德国电信用两个交叠小区和两台终端，测试室内、室外及室外到室内场景，说明跨站同步与信道反馈为何重要。"
      },
      {
        "title": "Coordinated Multipoint: Concepts, Performance, and Field Trial Results",
        "year": 2011,
        "url": "https://doi.org/10.1109/MCOM.2011.5706317",
        "note": "论文综合多项协同传输外场实验，讨论回传、同步和反馈开销。早期 LTE 外场条件与南京 5G 试点不同。"
      }
    ],
    "direct": false,
    "skill": "两侧边缘体验",
    "choices": [
      "还要核对室外侧表现",
      "只检查室内用户即可"
    ],
    "key": 0
  },
  {
    "id": "arena",
    "short": "场馆拥塞",
    "x": 1361,
    "y": 93,
    "group": "体验",
    "title": "数万人同时发视频，上行容量怎么保证？",
    "place": "杭州奥体中心主体育场 · 浙江移动与华为",
    "year": "2021",
    "level": "现场验证",
    "background": "“大莲花”可容纳约 8 万人。观众集中上传视频时，多层看台既需要上行容量，又容易受到相邻小区的同频干扰。",
    "goal": "提高多用户同时上传时的小区上行容量，控制密集布站造成的干扰。",
    "method": "用 2.6 和 4.9 GHz 双频组网。在 4.9 GHz 容量层让分散的多天线协同收发，配合窄波束隔离不同看台的干扰。",
    "steps": [
      "勘察多层看台布局",
      "划分双频覆盖与容量资源",
      "配置分布式多天线及窄波束",
      "用逾 400 部终端对照组网方案",
      "核对上行容量与干扰"
    ],
    "effect": "华为报告，二、三层看台测试中，分布式大规模多天线方案较传统四发四收小区，上行容量提升约 50%。",
    "limit": "这是赛前场馆压力测试。8 万是场馆容量，测试终端为 400 多部，结果不能当作满场实况或每人上传速率增幅。",
    "analogy": "像同一工位突然收到大量急单。增加并行机台还要考虑它们是否竞争同一条上料通道。",
    "question": "如果总上传量提升了，但最慢的一批观众仍发不出视频，你会增加什么验收指标？",
    "answer": "可统计指定大小视频在规定秒数内成功上传的用户比例，按看台和时段分别比较。小区总量无法体现慢用户是否受益。",
    "sources": [
      {
        "name": "建5G精品网，助力智慧亚运",
        "url": "https://www.huawei.com/cn/news/2021/6/5g-best-network-hangzhou-massive-mimo-indoor"
      }
    ],
    "papers": [
      {
        "title": "ARENA: A Data-driven Radio Access Networks Analysis of Football Events",
        "year": 2020,
        "url": "https://arxiv.org/abs/2010.09467",
        "note": "利用欧洲运营商 16 个扇区的赛事数据，将历史负载与活动信息结合，用深度学习预测未来容量需求。杭州报道未披露使用该预测器。"
      },
      {
        "title": "Comprehensive Analysis of Cellular Uplink Performance in a Dense Stadium Deployment",
        "year": 2026,
        "url": "https://arxiv.org/abs/2604.04371",
        "note": "预印本比较美国圣母大学球场赛前空闲和比赛日拥塞时的实测数据，从终端功率、频谱和时隙解释上行瓶颈。"
      },
      {
        "title": "Cellular Network Radio Monitoring and Management through Virtual UE Probes: A Study Case Based on Crowded Events",
        "year": 2021,
        "url": "https://www.mdpi.com/1424-8220/21/10/3404",
        "note": "足球场长期部署终端探针，对比不同运营商和业务的实际表现，为多场次体验验收提供独立方法。"
      },
      {
        "title": "Characterizing and Optimizing Cellular Network Performance During Crowded Events",
        "year": 2016,
        "url": "https://web.cs.ucdavis.edu/~zubair/files/crowdedevents-ton2016.pdf",
        "note": "作者分析大型活动期间的运营数据，优化策略另用轨迹驱动仿真评估。可对照实际观测与方案推演的证据区别。"
      },
      {
        "title": "Field Trials on Spectral Efficiency Improvement in Massive MIMO Systems",
        "year": 2018,
        "url": "https://doi.org/10.1109/VTCSPRING.2018.8417817",
        "note": "华为与 NTT DOCOMO 在大规模多天线试验系统中对比多种编码与多址技术组合。结果针对试验配置，不能直接外推为全网用户速率提升。",
        "topic": "多天线外场试验",
        "affiliation": "华为参与"
      }
    ],
    "direct": false,
    "skill": "区分总容量和个体体验",
    "choices": [
      "增加全场总吞吐量指标",
      "增加限时上传成功的用户比例"
    ],
    "key": 1
  },
  {
    "id": "rail",
    "short": "高铁通话",
    "x": 564,
    "y": 190,
    "group": "体验",
    "title": "时速三百公里，怎么减少视频通话卡顿？",
    "place": "广深港高铁广深段 · 广东移动与华为",
    "year": "2025",
    "level": "运营商试点",
    "background": "列车沿线地形复杂，车厢里的手机频繁切换服务小区。旅客可能刚测速很快，下一段视频通话就出现延迟。",
    "goal": "及时识别正在变差的业务，在有限的无线资源下兼顾通话、游戏等对时延敏感的应用。",
    "method": "在核心网引入网络数据分析功能，识别 5 类共 26 款应用，判断体验是否变差，动态调整资源保障，并结合灵活频谱接入提高利用率。",
    "steps": [
      "识别乘客正在使用的业务",
      "判断业务体验是否变差",
      "动态调整资源与加速策略",
      "根据体验反馈再次调整"
    ],
    "effect": "华为报道，列车时速 300 公里时，下行最高达 3 Gbps。开通服务后，实测游戏时延降低，视频通话更流畅。",
    "limit": "3 Gbps 是最高速率。报道未给出整段通话卡顿率、改善幅度和对其他乘客的影响。",
    "analogy": "类似多台设备接力加工。每台机器都很快，转序等待仍可能让一件急单迟交。",
    "question": "如果要验证沿途视频通话有没有改善，除最高下行速率外，你最想补测哪一项？",
    "answer": "可记录每十分钟通话的累计卡顿秒数。对齐路线、车速、时段与客流，再对照开启和关闭保障时的分布，另看切换前后是否出现尖峰。",
    "sources": [
      {
        "name": "广东移动携手华为推出全国首个5G-A高铁专网加速服务",
        "url": "https://carrier.huawei.com/cn/News/guangdong-5g-a"
      }
    ],
    "papers": [
      {
        "title": "高铁专网网络问题优化举措及应用研究",
        "year": 2024,
        "url": "https://www.computertelecom.com.cn/CN/10.15966/j.cnki.dnydx.2024.06.005",
        "note": "作者将终端位置记录与铁路轨迹对齐，识别列车上用户频繁脱离专网的区段。可辅助排查覆盖，未证明广深段采用同一平台。"
      },
      {
        "title": "The First 5G-LTE Comparative Study in Extreme Mobility",
        "year": 2022,
        "url": "https://soar.group/pubs/HSRNet.SIGMETRICS22.pdf",
        "note": "北大研究团队在最高时速 350 公里的线路上测量三家运营商的网络，拆解切换时延和吞吐损失。可据此设计独立对照。"
      },
      {
        "title": "An Active-Passive Measurement Study of TCP Performance over LTE on High-speed Rails",
        "year": 2018,
        "url": "https://arxiv.org/abs/1812.04823",
        "note": "预印本结合主动测试与被动监测，覆盖逾 13 万公里的高铁行程。研究对象为 LTE，便于理解传输层问题，不能直接外推至 5G-A。"
      },
      {
        "title": "Neighbor Auto-Grouping Graph Neural Networks for Handover Parameter Configuration in Cellular Network",
        "year": 2023,
        "url": "https://arxiv.org/abs/2301.03412",
        "note": "华为蒙特利尔诺亚方舟实验室等用图神经网络自动分组邻区，调整切换参数。实验使用真实数据构建的模拟器，未报告商用网实测收益。",
        "topic": "移动切换",
        "affiliation": "华为参与"
      }
    ],
    "direct": false,
    "skill": "业务质量与峰值速率",
    "choices": [
      "通话期间累计卡顿时长",
      "沿线最高下行速率的均值"
    ],
    "key": 0
  },
  {
    "id": "metro",
    "short": "隧道覆盖",
    "x": 730,
    "y": 847,
    "group": "覆盖",
    "title": "从地铁站台进入隧道，怎样保持联网？",
    "place": "北京地铁 3 号线 · 北京联通与华为",
    "year": "2024",
    "level": "现网应用",
    "background": "上线时线路含 10 座车站、15.7 公里隧道。站台上乘客集中，列车驶入狭长隧道后，覆盖条件又发生变化。",
    "goal": "站台忙时容纳更多并发用户，同时让行进中的车厢保持连续高速接入。",
    "method": "聚合 300 MHz 带宽。站台用 LampSite X 和多处天线协同服务用户，隧道内以 3.5 GHz 室内分布式模块沿线覆盖。",
    "steps": [
      "区分站台与隧道两类环境",
      "站台聚合多频资源并协同发射",
      "隧道部署 3.5 GHz 室分模块",
      "忙时分别在站台和车厢测速"
    ],
    "effect": "北京联通和华为报告，忙时站台下行峰值 2.4 Gbps，隧道行车时车厢内下行峰值 1.7 Gbps，整体平均下行约 1.5 Gbps。",
    "limit": "两处峰值来自不同测试场景。不能把两数之差解释为同一乘客进隧道后的速率损失，也推不出断流时长。",
    "analogy": "站台像集中到单的工位，隧道像连续运输通道。检验接力过程时要沿着同一件在制品追踪。",
    "question": "如果只有站台和车厢的两次峰值测速，怎样补测才能发现出站瞬间的断流？",
    "answer": "跟随同一终端从站台进入隧道，连续记录时间、位置和收包间隔。在多班次中比较最长中断时间和低分位速率。",
    "sources": [
      {
        "name": "北京联通与华为在北京地铁3号线全线商用300MHz",
        "url": "https://www.huawei.com/cn/news/2024/12/unicom-300mhz-metro"
      }
    ],
    "papers": [
      {
        "title": "Channel Measurement for Multiple Frequency Bands in Subway Tunnel Scenario",
        "year": 2021,
        "url": "https://onlinelibrary.wiley.com/doi/10.1155/2021/9991758",
        "note": "上海大学与上海申通地铁等在上海隧道实测 2.6、3.5 GHz 等五个频段。实测用于理解信号传播，与北京线路的乘客测速口径不同。"
      },
      {
        "title": "Channel modeling based on multilayer artificial neural network in metro tunnel environments",
        "year": 2023,
        "url": "https://onlinelibrary.wiley.com/doi/full/10.4218/etrij.2022-0101",
        "note": "上海地铁隧道的测量数据与射线追踪仿真共同用于建模，研究多层神经网络如何估计路径损耗等参数。北京项目未披露采用这一模型。"
      },
      {
        "title": "低成本地铁隧道5G覆盖方案研究",
        "year": 2022,
        "url": "https://image.c114.com.cn/file/ys202202-13.pdf",
        "note": "《邮电设计技术》介绍广东地铁应用的两种泄漏电缆覆盖方案，可用于对照既有隧道改造中的成本与干扰约束。"
      }
    ],
    "direct": false,
    "skill": "连续测量与断流识别",
    "choices": [
      "站台峰值减去车厢峰值",
      "同一终端连续收包的最长间隔"
    ],
    "key": 1
  },
  {
    "id": "port",
    "short": "港口集卡",
    "x": 1321,
    "y": 817,
    "group": "调度",
    "title": "多辆港区集卡同时回传，网络够用吗？",
    "place": "宁波舟山港梅山港区 · 浙江移动宁波分公司、华为与港方",
    "year": "2021",
    "level": "现场验证",
    "background": "集装箱卡车在岸桥和堆场之间往返，需传输视频及车路协同信息。车辆集中到同一作业区时，上行需求叠加，控制信息还要及时到达。",
    "goal": "单台车需要 20–30 Mbps 上行带宽和低于 20 ms 的稳定网络时延。繁忙时 40 多台车并发，报道估计总上行需求可达 1,200 Mbps。",
    "method": "项目采用面向 5G R16 的行业网络方案。车载接入设备支持双发选收，让同一数据走两条链路，在接收侧选取有效副本，改善传输稳定性。",
    "steps": [
      "估算单车上行与时延需求",
      "按车辆并发评估总需求",
      "配置车载终端双发选收",
      "在泊位验证智能车与普通车混行"
    ],
    "effect": "梅山港区 8 号泊位展示了 13 台 5G 智能集卡与常规集卡混编作业。华为披露港区验证满足业务需求。",
    "limit": "13 台是现场展示规模。40 多台和 1,200 Mbps 是繁忙时的需求估算，报道没有给出该并发规模的实测吞吐量或时延分布。",
    "analogy": "像调度一批 AGV。车辆消耗道路通行能力，也消耗无线资源。把所有车集中到同一个作业点，会改变局部网络负载。",
    "question": "每辆车上行需要 25 Mbps，12 辆同时进入同一小区，余量 250 Mbps。忽略协议开销，最少要错开几辆？",
    "answer": "同一时刻最多容纳 10 辆，至少错开 2 辆。实际验证还要计入冗余传输开销，并检查控制信息的高分位时延。",
    "sources": [
      {
        "name": "宁波舟山港 5G+智能集卡规模作业，联合中国移动和华为打造世界一流强港",
        "url": "https://www.huawei.com/cn/news/2021/4/ningbo-5g-port-2021"
      }
    ],
    "papers": [
      {
        "title": "基于5G SA网络的智慧港口网络部署方案研究",
        "year": 2023,
        "url": "https://image.c114.com.cn/file/ys202309-1.pdf",
        "note": "在匿名码头多点用 4 台终端并发测试上行，另测得港区平均时延 26 ms。该文针对另一组远控要求，不能代替梅山集卡的达标证明。"
      },
      {
        "title": "面向工业互联网的5G空口双发选收技术应用研究",
        "year": 2025,
        "url": "https://www.telecomsci.com/zh/article/doi/10.11959/j.issn.1000-0801.2025149/",
        "note": "中国电信团队在斗轮机控制场景验证双发选收，丢包下降，时延和抖动未达预期改善。可用来区分可靠性和低时延两个目标。"
      }
    ],
    "direct": false,
    "skill": "并发与上行容量",
    "choices": [
      "错开 2 辆",
      "错开 1 辆"
    ],
    "key": 0
  },
  {
    "id": "alert",
    "short": "故障派单",
    "x": 422,
    "y": 725,
    "group": "运维",
    "title": "一条光缆断了，为何冒出上百条告警？",
    "place": "广东移动与华为 · 5G 承载网",
    "year": "2025",
    "level": "现网应用",
    "background": "多个基站通过同一段传输网络送出数据。上游光缆一断，下游设备可能同时报警。逐条派单会让不同班组重复排查。",
    "goal": "定位共同故障源，减少重复派单，缩短故障持续时间。",
    "method": "先分析光模块功率波形，识别断缆、掉电等事件。上层系统按根因合并跨设备告警，智能体结合实时状态和专家经验给出维修建议。",
    "steps": [
      "采集毫秒级光功率",
      "识别故障特征",
      "按根因归并派单",
      "现场核验与处置"
    ],
    "effect": "项目披露，广东移动部署了 120 个数字员工，切片分组网（SPN）故障平均历时下降超过 10%。",
    "limit": "指标覆盖承载网的组合运维流程。未公布每种故障的误判率，也不能把该降幅视为大模型单独带来的收益。",
    "analogy": "同一条输送线停机，多个工位同时报缺料。先检查共用上游，避免向每个工位派维修员。",
    "question": "两个站同时告警，就能合成一张工单吗？",
    "answer": "时间相近只是一条线索。还应查两个站是否共用链路、光功率下降时序是否吻合，并排除两处独立供电故障。",
    "sources": [
      {
        "name": "广东移动与华为 · SPN 网络运维故障智能体",
        "url": "https://carrier.huawei.com/cn/news/ai-wan-guangdong"
      }
    ],
    "papers": [
      {
        "title": "Discovering Alarm Correlation Rules for Network Fault Management",
        "year": 2021,
        "url": "https://www.philippe-fournier-viger.com/2020_AIOPS_Alarm_correlation_rules.pdf",
        "note": "华为诺亚方舟实验室参与。用印度尼西亚网络五天的六百多万条告警挖掘拓扑关联，工程地点与广东不同。"
      },
      {
        "title": "On Real-time Failure Localization via Instance Correlation in Optical Transport Networks",
        "year": 2023,
        "url": "https://dl.ifip.org/db/conf/networking/networking2023/1570888610.pdf",
        "note": "华为渥太华研究人员参与。利用告警与设备状态变化构建关联树，研究对象是光传送网，未证明该方法用于广东项目。"
      },
      {
        "title": "ICASSP-SPGC 2022: Root Cause Analysis for Wireless Network Fault Localization",
        "year": 2022,
        "url": "https://rc.signalprocessingsociety.org/conferences/icassp-2022/spsicassp22vid0040",
        "note": "华为、香港中文大学（深圳）等参与的无线网络故障定位竞赛。论文介绍真实场景数据集和基准方法，未给出运维上线后的维修时长变化。",
        "topic": "无线故障定位",
        "affiliation": "华为参与"
      }
    ],
    "direct": false,
    "skill": "告警合并与共因",
    "choices": [
      "还要查共用链路和故障时序",
      "时间相近即可合并"
    ],
    "key": 0
  },
  {
    "id": "drift",
    "short": "异常检测",
    "x": 465,
    "y": 946,
    "group": "运维",
    "title": "业务还没中断，哪些指标已经异常？",
    "place": "内蒙古联通与华为 · 核心网",
    "year": "2020",
    "level": "现网应用",
    "background": "多代移动网络共存。指标越来越多，固定门限要靠专家维护，同一数值在白天和深夜又可能含义不同。",
    "goal": "扩大监控范围，并尽早发现用户尚未明显感知的异常。",
    "method": "核心网管理系统学习关键性能指标的正常变化，动态设定门限。发现偏离后，由运维人员核查根因并修复。",
    "steps": [
      "采集多类网络指标",
      "学习动态门限",
      "识别偏离",
      "核查根因与修复"
    ],
    "effect": "披露的监控指标从 100 多项增加到 3,000 多项。一次严重异常提前约 5 小时被识别。",
    "limit": "5 小时是单次事件的提前量。报道没有给出长期误报率，潜在受影响用户也不能计为实际中断人数。",
    "analogy": "夜班产量低很正常，白班突然降到同一数值就值得排查。判断异常要同时看班次与设备组合。",
    "question": "大型活动让流量突然翻倍。怎样避免把正常客流当成设备故障？",
    "answer": "把活动时段和邻区当对照，再看接入成功率、用户速率等关联指标是否联动恶化。单靠流量突增不能确定故障。",
    "sources": [
      {
        "name": "内蒙古联通与华为 · 核心网动态门限实践",
        "url": "https://carrier.huawei.com/cn/News/core-network/imaster-mae-cn"
      }
    ],
    "papers": [
      {
        "title": "CellPAD: Detecting Performance Anomalies in Cellular Networks via Regression Analysis",
        "year": 2018,
        "url": "https://dl.ifip.org/db/conf/networking/networking2018/1A3-1570421755.pdf",
        "note": "华为诺亚方舟实验室参与。基于城市 LTE 数据分析指标突降和相关性变化。可用于理解异常检测，不能据此推断案例使用了 CellPAD。"
      }
    ],
    "direct": false,
    "skill": "区分客流变化与异常",
    "choices": [
      "按流量翻倍直接派单",
      "对照活动时段、邻区和接入质量"
    ],
    "key": 1
  },
  {
    "id": "sleep",
    "short": "大网分组",
    "x": 149,
    "y": 609,
    "group": "节能",
    "title": "城市规模太大，怎样分组决定哪些小区休眠？",
    "place": "其他团队研究 · 中国某运营商实测数据",
    "year": "2025",
    "level": "实网数据研究",
    "background": "每个小区都有开、关两种选择，72 个小区的组合就多达 2 的 72 次方。相邻组还可能把用户转给同一个小区，占用同一份余量。",
    "goal": "找出必须保留的覆盖小区，再联合选择其余小区的休眠组合，避免多次占用同一份邻区余量。",
    "method": "Wang 等先识别基本覆盖所需的小区，再分组，用图强化学习算法 GDDPG 联合决定休眠状态。华为公开方案另说明了如何检查同覆盖小区的承载能力并迁移流量。",
    "steps": [
      "找出维持基本覆盖的必要小区",
      "将大网中的小区分组",
      "用图强化学习联合选择休眠组合",
      "随流量变化定期微调模型"
    ],
    "effect": "论文使用中国一家运营商的实测数据和计算平台，实验中最多联合管理 72 个小区的休眠状态。这个数字表示决策规模，不能解读为同时关闭 72 座基站。",
    "limit": "仅核到这篇论文的公开摘要，无法确认全城上线、节电比例或华为参与。华为的资料独立说明流量迁移过程，不能证明该方案采用了这篇论文的算法。",
    "analogy": "像大规模车间排产，先按产线分组求解，但公用设备的时间仍要跨组核对。",
    "question": "一批小区休眠后，邻区用电增加。如何核算本轮策略的净节电？",
    "answer": "固定片区与比较时长，在相近业务量下比较全部站点电量。把承接和唤醒的增耗算进去，再验证用户体验有无恶化。",
    "sources": [
      {
        "name": "Wang 等 · IEEE Internet of Things Journal 论文出版页",
        "url": "https://doi.org/10.1109/JIOT.2025.3595126"
      },
      {
        "name": "Wang 等 · 论文摘要与实验规模（EurekaMag 收录）",
        "url": "https://eurekamag.com/research/099/717/099717931.php"
      },
      {
        "name": "华为《自动驾驶网络解决方案概览》· 同覆盖小区流量迁移，独立工程参照",
        "url": "https://carrier.huawei.com/dam/asset/view/0e9a86118a41481786b66817c524a69f.pdf#page=39"
      }
    ],
    "papers": [
      {
        "title": "Toward Green Network: An Expanding of Base Station Energy-Saving Algorithm in City-Scale Deployment",
        "year": 2025,
        "url": "https://doi.org/10.1109/JIOT.2025.3595126",
        "note": "直接证据。Wang 等用中国某运营商的小区实测数据验证分组和协同休眠。摘要披露了实验规模，未给出全网商用节电量。"
      }
    ],
    "direct": true,
    "skill": "核算全网净收益",
    "choices": [
      "只统计休眠站的节电",
      "合并计算承接区域的用电变化"
    ],
    "key": 1
  }
];
