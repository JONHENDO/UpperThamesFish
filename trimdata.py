import csv, json

with open("data/FW_Fish_Counts.csv", encoding="utf-8-sig") as f:
    rows = [
        {
            "site_name": r["SITE_NAME"],
            "year": int(r["EVENT_DATE_YEAR"] or 0),
            "species": r["SPECIES_NAME"],
            "count": int(float(r["ALL_RUNS"] or 0)),
            "easting": int(float(r["SURVEY_RANKED_EASTING"] or 0)),
            "northing": int(float(r["SURVEY_RANKED_NORTHING"] or 0)),
        }
        for r in csv.DictReader(f)
        if r["ABC_SITE"].startswith("THAMES/UPPER THAMES")
    ]

with open("data/upper_thames_fish.json", "w", encoding="utf-8") as out:
    json.dump(rows, out, indent=2)