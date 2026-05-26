import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from smarttax.main import app


def main() -> int:
    out_arg = sys.argv[1].strip() if len(sys.argv) >= 2 else ""
    if out_arg:
        out_path = Path(out_arg)
    else:
        out_path = Path(__file__).resolve().parents[1] / "openapi.json"

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(app.openapi(), indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote OpenAPI schema: {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
