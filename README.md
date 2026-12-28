# 无线优化实验室

[从第 0 课开始](https://joyzhoujackson.github.io/wireless-learning-lab/) · [工程地图](https://joyzhoujackson.github.io/wireless-learning-lab/#city) · [联合休眠演示](https://joyzhoujackson.github.io/wireless-learning-lab/#city/cluster/demo) · [第 01 课](https://joyzhoujackson.github.io/wireless-learning-lab/#lesson) · [研究课题](https://joyzhoujackson.github.io/wireless-learning-lab/#research/energy/1)

在一座虚构城市中探索 21 个有工程出处的无线网络问题。每个点位都提供背景、目标、方法、技术路线、效果和适用范围。地图地点是教学示意，案例的真实地点或研究单位以每一条的原文为准。

## 第 0 课

1. [业务背景](https://joyzhoujackson.github.io/wireless-learning-lab/#guide/0)　从早高峰卡顿和深夜用电出发，区分运营商的服务约束和节电目标。
2. [网络构成](https://joyzhoujackson.github.io/wireless-learning-lab/#guide/1)　跟随一次视频上传，点选手机、基站、承载网、核心网、应用服务。路径参考 [3GPP TS 23.501](https://www.etsi.org/deliver/etsi_TS/123500_123599/123501/18.12.00_60/ts_123501v181200p.pdf#page=45)，经过教学简化。
3. [城市运行](https://joyzhoujackson.github.io/wireless-learning-lab/#guide/2/1900)　拖动时间轴或播放一天。点选区域可以跟踪局部负载，做完练习会推荐对应的工程问题。

每一层先类比车间调度，再选一个判断并解释理由，最后核对选项、阅读图解反馈或换题复测。每层两道题。可直接切换层次，原有地图和课程链接仍然有效。

导览在 `day-model.js` 中定义一个有比赛的模拟日。1,000 人分布在六个区域，每区只用一个独立小区表示。需求超过容量时会出现缺口。满足率按全城承接量除以全城需求计算。功率采用基础功率加业务增量的简化公式，累计耗电量用每五分钟采样的功率按梯形法估算。数据及箭头均为教学假设，不能代替真实网络测量或节能效果评估。

## 从工程问题到独立实验

[南航公开的课题材料](https://aero.nuaa.edu.cn/_upload/article/files/6b/82/2c3f74d840349f5494e1a75e23a8/caa1e328-d543-48b4-a542-a06dda97a850.pdf)共列出五道难题。第 1 页由体验 Lab 出题，第 2、3 页来自 GTS 算法与技术开发部，第 4、5 页来自软件业务公共开发部。以各页署名为准。研究目标不能当作现网成绩。

在[节能主线](https://joyzhoujackson.github.io/wireless-learning-lab/#research/energy/1)里，先借用备用机的类比计算余量，再检查预测偏差，比较四种休眠方案。最后自己设一条规则，在普通夜间和体育场两组各五个模拟小时中检验。第一次迁移沿用前一步的参数，之后再改参数的结果标为复盘。直接进入迁移步骤时，若没有开发组记录，会明确采用示例规则。

网页和 [Python 练习](./sleep_experiment.py) 使用同一组教学数据。下载脚本后用 Python 3 运行，可修改 `decide` 函数。决策时只看预测需求和邻区可用容量。先比较开发组，记下预判后固定规则，再加 `--transfer` 检查另一批数据。

```sh
python sleep_experiment.py --reserve 0 --priority light
python sleep_experiment.py --reserve 0 --priority light --transfer
```

各窗口相互独立，覆盖合格且资源已折算到相同单位。只衡量是否全部承接与相对全开的模拟净节电，未模拟功率控制、网络干扰、切换开销或真实服务质量。这组参数实验不能替代原题的规模化求解与现场验证。

四个延伸方向分别是[多任务迁移](https://joyzhoujackson.github.io/wireless-learning-lab/#research/tasks/1)、[事实核查](https://joyzhoujackson.github.io/wireless-learning-lab/#research/facts/1)、[无效声拒识](https://joyzhoujackson.github.io/wireless-learning-lab/#research/voice/1)和[视频质检](https://joyzhoujackson.github.io/wireless-learning-lab/#research/video/1)。每个方向各有一次判断和一次变式，课件下方可展开方法与证据边界。

## 怎样读地图

1. 按节能、调度、覆盖、体验或运维选点。手机上可以放大地图，也可以从问题目录按名称查找。
2. 打开「证据与论文」核对项目报道或研究原文。华为 Experience Lab 的署名、其他研发单位的研究和独立论文分别标明。运营商试点、现场验证、现网应用和实网数据离线研究的结论适用范围不同。
3. 在「动手练习」中先把问题和生产调度联系起来，再做一道变式题。网页核对选项，文字理由可以发回对话讨论。

## 资料与筛选

对 Crossref、OpenAlex、Semantic Scholar 的 17 组检索共取得 8,138 条题录。以规范化 DOI 或题名匹配去重，余 7,463 条。标题同时命中无线网络语境和研究主题的有 3,258 条，其中 318 条还带有可能关联工程的词，例如 measurement、urban 或 deployment。网页的「候选题录」保留检索词、返回条数和这 318 条的题名与来源链接。标题筛选可能误收或遗漏，未经逐篇全文核验。

另按作者单位、工程地点和业务问题定向核对华为公开资料、运营商报道和学术论文。39 篇关联论文中既有工程证据，也有方法对照。地图的入选依据独立于自动筛选，仿真论文不能单独证明某项技术在对应网络上线。项目效果沿用各自的披露口径，无法直接跨项目比较。只列题录和原文链接，部分全文可能需要出版机构授权。

`cases.js` 存放教学内容、公开来源和交互点位。`candidates.js` 存放候选题录与检索信息。`city.webp` 是生成的教学插画，不含实际网络站址。

## 第 01 课

从生产调度的可选机器集出发，用交互图解练习无线网络节能决策。包含例题、一道试学题和四道复测题。学习路线的其他条目是课程规划。

1. 切换无线网络和车间调度，比较同一组可选关系。
2. 先独立判断并写下一句依据，再查看容量对照图。
3. 按需把判断和理由发回自己的学习对话，也可以单独提问。复测时换一组数据验证结论。

## 案例来源与模型边界

课程背景参考[广西电信在华为官网分享的案例](https://carrier.huawei.com/cn/industry-perspective/adn/success-stories/03)。小区业务迁移原理可参阅[华为《自动驾驶网络解决方案概览》协同节能场景](https://carrier.huawei.com/dam/asset/view/0e9a86118a41481786b66817c524a69f.pdf#page=39)。插图、地点分组、覆盖连线和数量均为教学假设。课程仅检验简化的覆盖与容量约束。

## 数据与设备

这是一个静态网站。导览、复测、地图和研究课题记录只保存在当前浏览器的站点存储中，各最多 150 条，可导出或清空。记录不跨设备自动同步。文字理由只在页面打开期间保留。主动下载的个人实验记录含本次文字预判，学习记录的批量导出不含理由。请勿在题目里填写个人敏感信息或内部数据。

网页不会向仓库提交答案。已单独配置 Windows 本机确认程序的用户可以在本机预览后将文字发送到预设对话。此程序及其配置不在仓库内。其他设备可使用复制功能。站点无法读取聊天历史或得知消息是否送达。

下载后可在项目目录执行 `python -m http.server 8000 --bind 127.0.0.1` 预览，无需构建。
