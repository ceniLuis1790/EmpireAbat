from pathlib import Path

log_path = Path("/var/log/nginx/access.log")
out_path = Path("/tmp/abat_used_files.txt")

lines = log_path.read_text(errors="ignore").splitlines()[-2000:]
used = sorted(
    {
        parts[6]
        for line in lines
        if "/static/abat/" in line and " 200 " in line
        for parts in [line.split()]
        if len(parts) > 6
    }
)

out_path.write_text("\n".join(used) + ("\n" if used else ""))
print(len(used))
for path in used[:300]:
    print(path)
