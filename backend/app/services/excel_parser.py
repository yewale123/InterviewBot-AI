import io
import pandas as pd
from typing import List, Dict

REQUIRED_COLUMNS = {"name", "email"}


def parse_candidates_excel(file_bytes: bytes) -> List[Dict]:
    df = pd.read_excel(io.BytesIO(file_bytes))
    df.columns = df.columns.str.strip().str.lower()

    missing = REQUIRED_COLUMNS - set(df.columns)
    if missing:
        raise ValueError(f"Excel file is missing required columns: {missing}. Found: {list(df.columns)}")

    candidates = []
    for _, row in df.iterrows():
        name = str(row.get("name", "")).strip()
        email = str(row.get("email", "")).strip().lower()

        if not name or not email or "@" not in email:
            continue

        candidate: Dict = {"name": name, "email": email}

        if "phone" in df.columns and pd.notna(row.get("phone")):
            candidate["phone"] = str(row["phone"]).strip()
        if "position" in df.columns and pd.notna(row.get("position")):
            candidate["position"] = str(row["position"]).strip()

        candidates.append(candidate)

    return candidates
