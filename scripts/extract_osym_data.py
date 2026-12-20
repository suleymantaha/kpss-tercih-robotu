import json
import re
from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "raw_pdfs"
OUT = ROOT / "public" / "data"


def clean(val: str | None) -> str:
    return re.sub(r"\s+", " ", (val or "").replace("\n", " ")).strip()


def extract_table_rows(pdf_path: Path) -> list[list[str]]:
    doc = pymupdf.open(str(pdf_path))
    rows: list[list[str]] = []
    for page in doc:
        for table in page.find_tables():
            for row in table.extract():
                rows.append([clean(c) for c in row])
    return rows


def parse_positions(pdf_path: Path, level: str, has_birim: bool) -> list[dict]:
    rows = extract_table_rows(pdf_path)
    positions: list[dict] = []
    for r in rows:
        if not r or not re.fullmatch(r"[123]02\d{6}", r[0]):
            continue
        if has_birim:
            birim = r[7] if r[7] != "-" else ""
            teskilat, sinif, derece, adet_raw = r[8], r[9], r[10], r[11]
            nit_cells = r[12:]
        else:
            birim = ""
            teskilat, sinif, derece, adet_raw = r[7], r[8], r[9], r[10]
            nit_cells = r[11:]

        nitelikler: list[str] = []
        for cell in nit_cells:
            for token in re.findall(r"\b\d{4}\b", cell):
                if token not in nitelikler:
                    nitelikler.append(token)

        positions.append({
            "kod": r[0],
            "sbbNo": r[1],
            "level": level,
            "kurum": r[2],
            "istihdam": r[3],
            "unvan": r[4],
            "il": r[5] or "MERKEZ",
            "ilce": r[6] or "MERKEZ",
            "birim": birim,
            "teskilat": teskilat,
            "sinif": sinif,
            "derece": int(derece) if derece.isdigit() else None,
            "adet": int(adet_raw) if adet_raw.isdigit() else 1,
            "nitelikler": nitelikler,
        })
    return positions


def parse_degree_niteliks(pdf_path: Path) -> dict[str, dict]:
    rows = extract_table_rows(pdf_path)
    out: dict[str, dict] = {}
    last_code = ""
    for r in rows:
        if not r:
            continue
        code = r[0]
        if re.fullmatch(r"[34]\d{3}", code):
            last_code = code
            programs = [c for c in r[2:] if c.isdigit()]
            out[code] = {
                "kod": code,
                "aciklama": r[1],
                "programKodlari": programs,
            }
        elif not code and last_code:
            # Continuation row of program codes
            extra = [c for c in r[2:] if c.isdigit()]
            for p in extra:
                if p not in out[last_code]["programKodlari"]:
                    out[last_code]["programKodlari"].append(p)
            if r[1] and r[1] not in out[last_code]["aciklama"]:
                out[last_code]["aciklama"] = f"{out[last_code]['aciklama']} {r[1]}".strip()
    return out


def parse_ortaogretim_niteliks(pdf_path: Path) -> dict[str, dict]:
    rows = extract_table_rows(pdf_path)
    out: dict[str, dict] = {}
    for r in rows:
        if len(r) < 5 or not re.fullmatch(r"2\d{3}", r[0]):
            continue
        code, desc, alan_kodu, dal_no, alan_adi = r[0], r[1], r[2], r[3], r[4]
        if code not in out:
            out[code] = {
                "kod": code,
                "aciklama": desc,
                "programKodlari": [],
                "alanDalKurallari": [],
            }
        if alan_kodu and alan_kodu.isdigit():
            if alan_kodu not in out[code]["programKodlari"]:
                out[code]["programKodlari"].append(alan_kodu)
            out[code]["alanDalKurallari"].append({
                "alanKodu": alan_kodu,
                "dalKodu": dal_no or "*",
                "ad": alan_adi,
            })
    return out


def parse_programs(pdf_path: Path, is_ortaogretim: bool = False) -> list[dict]:
    rows = extract_table_rows(pdf_path)
    seen: dict[str, dict] = {}
    for r in rows:
        if not r or not r[0].isdigit():
            continue
        if is_ortaogretim:
            alan_kod, alan_ad = r[0], r[1]
            dal_kod = r[2] if len(r) > 2 else "-"
            dal_ad = r[3] if len(r) > 3 else ""
            if alan_kod not in seen:
                seen[alan_kod] = {"kod": alan_kod, "ad": alan_ad, "dallar": []}
            if dal_kod and dal_ad:
                seen[alan_kod]["dallar"].append({"kod": dal_kod, "ad": dal_ad})
        else:
            seen[r[0]] = {"kod": r[0], "ad": r[1]}
    return sorted(seen.values(), key=lambda x: x["ad"])


def parse_special_conditions(ozel_pdf: Path, genel_pdf: Path) -> dict[str, dict]:
    rows = extract_table_rows(ozel_pdf)
    out: dict[str, dict] = {}
    for r in rows:
        if len(r) >= 2 and re.fullmatch(r"\d{4}", r[0]):
            out[r[0]] = {"kod": r[0], "ad": r[1], "detay": ""}

    # Extract detailed sections from genel_bilgiler.pdf where codes like (7303), (7348) appear
    doc = pymupdf.open(str(genel_pdf))
    full_text = "\n".join(p.get_text() for p in doc)
    # Split headings like "2.4. DESTEK PERSONELİ (7348)" or "3.X. ... (7374)"
    pattern = re.compile(r"(\d+\.\d+\.[^\n]*?\((?:\d{4}[^\)]*)\))")
    parts = pattern.split(full_text)
    for i in range(1, len(parts) - 1, 2):
        heading = clean(parts[i])
        body = clean(parts[i + 1])[:1400]
        for code in re.findall(r"\b\d{4}\b", heading):
            if code in out:
                out[code]["detay"] = f"{heading}: {body}"
    return out


def parse_min_max_scores(pdf_paths: list[tuple[Path, str]]) -> dict[str, dict]:
    # Index historical 2026/1 min scores by "LEVEL|KURUM|UNVAN" and "LEVEL|UNVAN"
    by_kurum_unvan: dict[str, list[float]] = {}
    by_unvan: dict[str, list[float]] = {}
    for path, level in pdf_paths:
        if not path.exists():
            continue
        for r in extract_table_rows(path):
            if len(r) < 8 or not re.fullmatch(r"[123]01\d{6}", r[0]):
                continue
            kurum = clean(r[1].split("/")[0])
            unvan = clean(r[2])
            min_str = r[6].replace(",", ".")
            try:
                score = float(min_str)
            except ValueError:
                continue
            k1 = f"{level}|{kurum}|{unvan}"
            k2 = f"{level}|{unvan}"
            by_kurum_unvan.setdefault(k1, []).append(score)
            by_unvan.setdefault(k2, []).append(score)

    summary: dict[str, dict] = {}
    for k, vals in by_kurum_unvan.items():
        summary[k] = {"min": round(min(vals), 3), "max": round(max(vals), 3), "count": len(vals)}
    for k, vals in by_unvan.items():
        summary[f"UNVAN:{k}"] = {"min": round(min(vals), 3), "max": round(max(vals), 3), "count": len(vals)}
    return summary


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    p1 = parse_positions(RAW / "tablo1.pdf", "ortaogretim", has_birim=False)
    p2 = parse_positions(RAW / "tablo2.pdf", "onlisans", has_birim=True)
    p3 = parse_positions(RAW / "tablo3.pdf", "lisans", has_birim=True)
    all_positions = p1 + p2 + p3

    nit_orta = parse_ortaogretim_niteliks(RAW / "ortaogretim_nitelik.pdf")
    nit_onlisans = parse_degree_niteliks(RAW / "onlisans_nitelik.pdf")
    nit_lisans = parse_degree_niteliks(RAW / "lisans_nitelik.pdf")

    prog_orta = parse_programs(RAW / "mezun_ortaogretim.pdf", is_ortaogretim=True)
    prog_onlisans = parse_programs(RAW / "mezun_onlisans.pdf")
    prog_lisans = parse_programs(RAW / "mezun_lisans.pdf")

    specials = parse_special_conditions(RAW / "ozel_kosullar.pdf", RAW / "genel_bilgiler.pdf")
    scores_2026_1 = parse_min_max_scores([
        (RAW / "puan_2026_1_ortaogretim.pdf", "ortaogretim"),
        (RAW / "puan_2026_1_onlisans.pdf", "onlisans"),
        (RAW / "puan_2026_1_lisans.pdf", "lisans"),
    ])

    dataset = {
        "meta": {
            "kilavuz": "KPSS-2026/2",
            "tercihTarihleri": "17 - 24 Aralık 2026",
            "aisUrl": "https://ais.osym.gov.tr/KPSSTERCIH/2026/2/BasvuruKayit",
            "counts": {
                "ortaogretim": len(p1),
                "onlisans": len(p2),
                "lisans": len(p3),
                "toplam": len(all_positions),
            },
        },
        "positions": all_positions,
        "nitelikler": {
            "ortaogretim": nit_orta,
            "onlisans": nit_onlisans,
            "lisans": nit_lisans,
        },
        "programs": {
            "ortaogretim": prog_orta,
            "onlisans": prog_onlisans,
            "lisans": prog_lisans,
        },
        "ozelKosullar": specials,
        "tabanPuanlar2026_1": scores_2026_1,
    }

    out_file = OUT / "kpss_2026_2.json"
    out_file.write_text(json.dumps(dataset, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("DONE! Counts:", dataset["meta"]["counts"])
    print("Programs:", {k: len(v) for k, v in dataset["programs"].items()})
    print("Niteliks:", {k: len(v) for k, v in dataset["nitelikler"].items()})
    print("Specials:", len(specials), "Scores keys:", len(scores_2026_1))
    print("JSON size KB:", round(out_file.stat().st_size / 1024, 1))


if __name__ == "__main__":
    main()
