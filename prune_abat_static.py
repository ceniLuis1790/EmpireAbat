from pathlib import Path
from urllib.parse import unquote

base = Path("/var/www/elpash/app/static/abat")
used_list = Path("/tmp/abat_used_files.txt")

raw = [line.strip() for line in used_list.read_text(errors="ignore").splitlines() if line.strip()]
keep = set()

for url_path in raw:
    # /static/abat/... -> relative path under base
    if not url_path.startswith("/static/abat/"):
        continue
    rel = unquote(url_path[len("/static/abat/"):])
    keep.add(rel)

removed = []
total_files = 0

for fp in base.rglob("*"):
    if not fp.is_file():
        continue
    total_files += 1
    rel = fp.relative_to(base).as_posix()
    if rel not in keep:
        removed.append(rel)
        fp.unlink()

print(f"total_files_before_scan={total_files}")
print(f"keep_count={len(keep)}")
print(f"removed_count={len(removed)}")
for item in removed[:200]:
    print(item)
