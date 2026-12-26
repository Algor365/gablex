import os
import json
import logging
import time
from datetime import datetime, timedelta
from pathlib import Path
from urllib.request import urlopen
from zoneinfo import ZoneInfo

import recurring_ical_events
from icalendar import Calendar

ZONE = ZoneInfo("America/Sao_Paulo")
URL = os.getenv("CALENDAR_URL") or Path(__file__).with_name(".calendar-url").read_text().strip()
OUTPUT = Path(__file__).parent / "public" / "agenda.json"


def upcoming(data, now):
    calendar = Calendar.from_ical(data)
    events = recurring_ical_events.of(calendar).between(now, now + timedelta(days=60))
    rows = []
    for event in events:
        if event.get("STATUS") == "CANCELLED" or event.get("CLASS", "PUBLIC") != "PUBLIC":
            continue
        start = event.start
        if not isinstance(start, datetime):
            continue
        start = start.astimezone(ZONE)
        if start < now:
            continue
        title = str(event.get("SUMMARY", "")).strip()
        location = str(event.get("LOCATION", "")).lower()
        platforms = [name for name in ("TikTok", "YouTube") if name.lower() in location]
        rows.append(dict(start=start.isoformat(), title=title or "Jogo a definir",
                         platforms=" + ".join(platforms)))
    return sorted(rows, key=lambda row: row["start"])[:20]


def update():
    with urlopen(URL, timeout=15) as response:
        rows = upcoming(response.read(), datetime.now(ZONE))
    data = json.dumps(rows, ensure_ascii=False)
    if not OUTPUT.exists() or OUTPUT.read_text() != data:
        temp = OUTPUT.with_suffix(".tmp")
        temp.write_text(data)
        temp.replace(OUTPUT)


def sync():
    while True:
        try:
            update()
        except Exception:
            logging.exception("Falha na sincronização da agenda")
        time.sleep(900)


if __name__ == "__main__":
    update()
