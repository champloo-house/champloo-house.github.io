"""ルマの申し込み状況（募集中・残りわずか・満員）を調べて status.json に書く。

使い方:  python3 tools/update_status.py
GitHub Actions（.github/workflows/status.yml）が30分ごとにこれを動かす。
index.html の EVENTS にある luma.com のリンクを自動で拾うので、ここは書きかえ不要。
"""
import json
import pathlib
import re
import urllib.request
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parent.parent
FEW = 3  # 残り席がこの数以下なら「残りわずか」


def fetch(slug: str) -> dict:
    req = urllib.request.Request(
        f"https://api.lu.ma/url?url={slug}",
        headers={"User-Agent": "Mozilla/5.0 (status checker)"},
    )
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.load(r)["data"]


def judge(d: dict) -> dict:
    t = d.get("ticket_info") or {}
    ev = d.get("event") or {}
    rem = t.get("spots_remaining")
    reg = d.get("registration_availability") or ev.get("registration_availability")
    if t.get("is_sold_out") or d.get("sold_out") or rem == 0:
        st = "full"
    elif reg and reg != "open":
        # 締め切り・終了は「受付終了」、まだ受付前などは「準備中」
        st = "closed" if any(w in reg for w in ("close", "past", "end")) else "soon"
    elif t.get("is_near_capacity") or (isinstance(rem, int) and rem <= FEW):
        st = "few"
    else:
        st = "open"
    return {"status": st, "remaining": rem}


def main() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    slugs = sorted(set(re.findall(r"https://luma\.com/([A-Za-z0-9_-]+)", html)))
    out = {"updated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "events": {}}
    old = {}
    p = ROOT / "status.json"
    if p.exists():
        try:
            old = json.loads(p.read_text(encoding="utf-8")).get("events", {})
        except Exception:
            old = {}
    for s in slugs:
        try:
            out["events"][s] = judge(fetch(s))
        except Exception as e:  # 取れなかった回は前回の結果を残す
            print("skip", s, e)
            if s in old:
                out["events"][s] = old[s]
    if out["events"] == old:  # 変わっていなければ書きかえない（むだなコミットを出さない）
        print("no change")
        return
    p.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for s, v in out["events"].items():
        print(s, v)


if __name__ == "__main__":
    main()
