# 週次報告の JSON（_board_db の reports/<日付> の B列）を、タスク管理表「週次報告」シートの行に変える。
# 使い方：python3 _build/weekly/report_rows.py <報告JSONのファイル> [<報告JSONのファイル> ...]
#   → [[日付, スライド, 項目, 値, キー], ...] を JSON で出す。そのまま '週次報告'!A:E に append_values する
#     （「+」「=」で始まる値には ' が付いている。文字のまま入れるためなので消さない）。
# ボードはこのシートの行を _board_db の報告に上書きして表示する（シートが優先）。
# キー列は機械用。リストは「キー[]」で、値は1行に1項目（セル内改行）。
import json, sys

TYPE = {"title-slide": "表紙", "kpi-slide": "KPI", "integrated-sales-slide": "売上サマリー",
        "pipeline-slide": "継続状況", "action-plan-slide": "アクションプラン"}
WORD = {"title": "タイトル", "subtitle": "サブタイトル", "date": "日付", "type": "スライドの種類（変更しない）",
        "section": "セクション（変更しない）", "calls": "架電数", "appts": "アポ数", "rate": "アポ率",
        "prev": "前回", "current": "現状", "diff": "差分", "tiers": "ランク", "name": "名前",
        "overall": "全体", "target": "目標", "expected": "見込み", "decrease": "月額減少",
        "monthly": "月額", "arr": "ARR", "categories": "区分", "confirmedItems": "確定", "yomiItems": "ヨミ",
        "overview": "継続対象", "month": "月", "targetCount": "社数", "targetAmount": "金額",
        "confirmed": "継続確定", "churn": "解約確定", "proposing": "提案中", "postponed": "後ろ倒し",
        "others": "その他月額減少", "count": "件数", "amount": "金額", "high": "高", "low": "低",
        "items": "項目", "pauseCount": "休会", "subtitle_item": "見出し", "desc": "内容",
        "orderRatePack": "受注率向上パック", "overbookingAlert": "取りすぎアラート",
        "partnerStrategy": "パートナー戦略", "revivalTasks": "復活案件"}
SKIP = {"auto"}  # kpi.py の計算の控え。画面では使わないのでシートには出さない


def label(path, slide):
    out = []
    i = 0
    while i < len(path):
        p = path[i]
        nxt = path[i + 1] if i + 1 < len(path) else None
        if isinstance(nxt, int):
            arr = slide
            for q in path[:i + 1]:
                arr = arr[q]
            el = arr[nxt]
            if p == "tiers" and isinstance(el, dict):
                out.append("ランク" + str(el.get("name", nxt + 1)))
            elif p == "categories" and isinstance(el, dict):
                out.append(str(el.get("name", "区分" + str(nxt + 1))))
            else:
                out.append(WORD.get(p, p) + str(nxt + 1))
            i += 2
            continue
        if p == "subtitle" and "items" in path:
            out.append("見出し")
        elif p == "items":
            out.append("社名・内訳")
        elif p == "rate" and path[:1] == ["appts"]:
            out = ["アポ率"]
        elif p == "current" and "kpi" in str(slide.get("type")):
            out.append("今回")
        else:
            out.append(WORD.get(p, p))
        i += 1
    return " ".join(out)


def slide_name(s, n):
    t = s.get("type", "")
    if t == "free-text-slide":
        return str(s.get("title") or "自由記入")
    return TYPE.get(t, t or "スライド" + str(n + 1))


def cell(v):
    # append_values は「+」「=」で始まる値を数式にしてしまうので、先頭に ' を付けて文字のまま入れる
    v = "" if v is None else str(v)
    return "'" + v if v[:1] in ("+", "=") or (v[:1] == "-" and v[1:2].isdigit()) else v


def rows(report):
    date = report["date"]
    res = []
    for n, s in enumerate(report.get("slides", [])):
        name = slide_name(s, n)

        def walk(v, path):
            if path and path[-1] in SKIP:
                return
            if isinstance(v, dict):
                for k, x in v.items():
                    walk(x, path + [k])
            elif isinstance(v, list) and all(isinstance(x, dict) for x in v) and v:
                for j, x in enumerate(v):
                    walk(x, path + [j])
            elif isinstance(v, list):
                key = ".".join(["slides", str(n)] + [str(p) for p in path]) + "[]"
                res.append([date, name, label(path, s), cell("\n".join(str(x) for x in v)), key])
            else:
                key = ".".join(["slides", str(n)] + [str(p) for p in path])
                res.append([date, name, label(path, s), cell(v), key])
        walk(s, [])
    return res


if __name__ == "__main__":
    out = []
    for f in sys.argv[1:]:
        out += rows(json.load(open(f, encoding="utf-8")))
    print(json.dumps(out, ensure_ascii=False))
