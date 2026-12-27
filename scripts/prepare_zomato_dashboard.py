"""
Build a compact JSON extract for the portfolio dashboard.

The full Zomato file is not shipped with this website. When you have a cleaned
CSV, point this script at it. Expected columns (case-insensitive, extra columns
are ignored):

  name, rate or rating, votes, location, cuisines,
  approx_cost(for two people) or cost, online_order

Usage:
  python scripts/prepare_zomato_dashboard.py path/to/cleaned.csv
"""

from __future__ import annotations

import csv
import json
import sys
from pathlib import Path


def norm(name: str) -> str:
    return "".join(ch for ch in name.lower() if ch.isalnum())


def pick(row: dict[str, str], *candidates: str) -> str:
    folded = {norm(key): value for key, value in row.items()}
    for candidate in candidates:
        if norm(candidate) in folded:
            return (folded[norm(candidate)] or "").strip()
    return ""


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit("Pass the cleaned CSV path.")
    source = Path(sys.argv[1])
    rows = []
    with source.open(newline="", encoding="utf-8-sig") as handle:
        for index, raw in enumerate(csv.DictReader(handle), start=1):
            rating = pick(raw, "rating", "rate").split("/")[0].strip()
            try:
                rating_value = float(rating)
            except ValueError:
                continue
            votes = pick(raw, "votes") or "0"
            cost = pick(raw, "cost", "approx_cost(for two people)", "approx_cost")
            cost_digits = "".join(ch for ch in cost if ch.isdigit())
            online = pick(raw, "online_order", "online").lower()
            cuisines = [part.strip() for part in pick(raw, "cuisines").split(",") if part.strip()]
            rows.append(
                {
                    "id": index,
                    "name": pick(raw, "name") or f"Restaurant {index}",
                    "rating": rating_value,
                    "votes": int(votes or 0),
                    "location": pick(raw, "location") or "Unknown",
                    "cuisines": cuisines or ["Unspecified"],
                    "costForTwo": int(cost_digits or 0),
                    "onlineOrder": online == "yes",
                }
            )
    destination = Path("src/data/zomato.generated.json")
    destination.write_text(json.dumps(rows, indent=2), encoding="utf-8")
    print(f"Wrote {len(rows)} rows to {destination}")
    print("Replace the illustrative import in the dashboard only after you review the file.")


if __name__ == "__main__":
    main()
