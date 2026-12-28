"""无线小区休眠练习。用 Python 3 运行，无需安装第三方库。

1. 运行 python sleep_experiment.py --reserve 0 --priority light
2. 只改 decide 中的规则，在普通夜间验证自己的判断。
3. 冻结规则与参数，给同一命令加 --transfer 检查体育场场景。
"""

import argparse


def decide(a, b, c, reserve, priority):
    """只用预测需求 a、b 和 C 的余量 c 选休眠小区，禁止看回放值。"""
    # 可以改这里。返回 "AB" 表示同时休眠，"none" 表示都不休眠。
    limit = c - reserve
    if a + b <= limit:
        return "AB"
    if a <= limit and b <= limit:
        if priority == "light":
            return "A" if a <= b else "B"
        return priority
    if a <= limit:
        return "A"
    if b <= limit:
        return "B"
    return "none"


# 教学模拟，每行是独立的一小时，不考虑跨时段启停代价。
# 顺序为时刻、A 与 B 的预测需求、C 的剩余容量、A 与 B 的回放需求。
DEVELOPMENT = [
    ("01:00", 20, 25, 50, 32, 28),
    ("02:00", 16, 18, 43, 16, 22),
    ("03:00", 24, 15, 47, 33, 23),
    ("04:00", 11, 24, 50, 12, 29),
    ("05:00", 18, 14, 48, 20, 17),
]
TRANSFER = [
    ("17:00", 14, 17, 50, 15, 21),
    ("18:00", 25, 20, 55, 30, 33),
    ("19:00", 23, 18, 53, 29, 37),
    ("20:00", 18, 20, 51, 20, 26),
    ("21:00", 22, 21, 55, 28, 35),
]


def evaluate(samples, reserve, priority):
    # 先确定整组计划，再用回放值检查。每个休眠小区只能把业务交给 C。
    plans = [decide(a, b, c, reserve, priority) for _, a, b, c, _, _ in samples]
    rows = []
    violations = shortage = total = 0
    for plan, (label, a, b, c, real_a, real_b) in zip(plans, samples):
        if plan not in ("A", "B", "AB", "none"):
            raise ValueError("休眠计划须为 A、B、AB 或 none")
        count = int("A" in plan) + int("B" in plan)
        load = (real_a if "A" in plan else 0) + (real_b if "B" in plan else 0)
        spare = c - load
        # 单位为 0.01 kWh。每休眠一个小区省 2.40，C 每承接一单位增加 0.02。
        if spare < 0:
            violations += 1
            shortage += -spare
            gain = None
        else:
            saved = 240 * count - 2 * load
            total += saved
            gain = saved / 100
        rows.append(dict(label=label, a=a, b=b, c=c, realA=real_a, realB=real_b,
                         plan=plan, load=load, spare=spare, gain=gain, ok=spare >= 0))
    return dict(rows=rows, violations=violations, shortage=shortage,
                gain=None if violations else total / 100)


def show(name, result):
    print(f"\n{name}　每行一小时，none 表示都开，余量为负表示超载。")
    print("时刻    预测A/B  C容量  休眠   回放A/B  转入C  余量  净节电(kWh)")
    for r in result["rows"]:
        gain = "超载" if not r["ok"] else f"{r['gain']:.2f}"
        print(f"{r['label']}   {r['a']:2}/{r['b']:2}    {r['c']:3}    {r['plan']:4}   "
              f"{r['realA']:2}/{r['realB']:2}    {r['load']:3}  {r['spare']:4}   {gain}")
    print(f"违规 {result['violations']} 次，总缺口 {result['shortage']} 单位。")
    if result["gain"] is None:
        print("有业务无法承接，整组不计节电收益。")
    else:
        print(f"相对全部开启，整组净节电 {result['gain']:.2f} kWh。")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--reserve", type=int, default=0, help="预留容量，0 至 20 的整数")
    parser.add_argument("--priority", choices=("A", "B", "light"), default="light",
                        help="单独休眠时优先 A、B 或预测需求较小者")
    parser.add_argument("--transfer", action="store_true", help="用相同规则检查迁移组")
    args = parser.parse_args()
    if not 0 <= args.reserve <= 20:
        parser.error("预留量须为 0 至 20 的整数")
    print(f"教学模拟　预留 {args.reserve}　优先 {args.priority}。决策不得使用回放值。")
    show("普通夜间", evaluate(DEVELOPMENT, args.reserve, args.priority))
    if args.transfer:
        show("体育场迁移", evaluate(TRANSFER, args.reserve, args.priority))
    else:
        print("请先写下判断并冻结规则，再加 --transfer 回放另一组。")


if __name__ == "__main__":
    main()
