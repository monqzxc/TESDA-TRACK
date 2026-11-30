"""Fetch pinned, PSGC-aligned city and municipality outlines, one file for the country; keep source attribution."""
import hashlib
import json
from pathlib import Path
import urllib.request

COMMIT = "680e32e62baeccbcd8845d3b1387bc67c1baf78a"
ROOT = Path(__file__).resolve().parents[1]
DESTINATION = ROOT / "frontend/src/features/training/data"
BASE = f"https://raw.githubusercontent.com/faeldon/philippines-json-maps/{COMMIT}/"
TREE = f"https://api.github.com/repos/faeldon/philippines-json-maps/git/trees/{COMMIT}?recursive=1"
PREFIX = "latest/geojson/provdists/lowres/municities-provdist-"


def download(url):
    request = urllib.request.Request(url, headers={"User-Agent": "TESDA-TRACK-boundary-import"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def rounded(value):
    # About 11 m: plenty for an outline drawn around a town.
    return [rounded(item) for item in value] if isinstance(value, list) else round(value, 4)


def main():
    paths = sorted(item["path"] for item in json.loads(download(TREE))["tree"] if item["path"].startswith(PREFIX))
    features, digest = [], hashlib.sha256()
    for path in paths:
        raw = download(BASE + path)
        digest.update(raw)
        for feature in json.loads(raw)["features"]:
            props = feature["properties"]
            features.append({
                "type": "Feature", "id": props["adm3_psgc"],
                "properties": {"name": props["adm3_en"], "psgc": props["adm3_psgc"]},
                "geometry": {"type": feature["geometry"]["type"], "coordinates": rounded(feature["geometry"]["coordinates"])},
            })
    output = (json.dumps({"type": "FeatureCollection", "features": features}, separators=(",", ":")) + "\n").encode()
    (DESTINATION / "philippines-cities.json").write_bytes(output)
    manifest = {
        "source_files": [BASE + path for path in paths], "commit": COMMIT,
        "sources_sha256": digest.hexdigest(), "output_sha256": hashlib.sha256(output).hexdigest(),
        "changes": "Province files joined; properties reduced to name and PSGC; coordinates rounded to 4 decimals.",
        "attribution": "PSA / NAMRIA via OCHA HDX COD-AB (CC BY-IGO); PSGC alignment and simplification by James Faeldon (MIT).",
        "original_source": "https://data.humdata.org/dataset/cod-ab-phl",
        "boundary_license": "https://creativecommons.org/licenses/by/3.0/igo/",
    }
    (DESTINATION / "cities-source.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"cities": len(features), "files": len(paths), "bytes": len(output)}))


if __name__ == "__main__":
    main()
