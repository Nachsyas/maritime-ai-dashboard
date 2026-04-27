import os

import pandas as pd
from app.core.news_scraper import get_live_news  # 🎯 IMPORT SCRAPER BARU

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "..", "data")
CSV_PATH = os.path.join(DATA_DIR, "Maritime Historical Events.csv")


def get_market_events():
    all_events = []

    # 1. FASE PERTAMA: Tarik Berita Live dari Internet Hari Ini
    live_news = get_live_news()
    all_events.extend(live_news)  # Masukkan berita baru ke urutan paling atas

    # 2. FASE KEDUA: Tarik Berita Historis dari CSV Masa Lalu
    if not os.path.exists(CSV_PATH):
        print(f"⚠️ Peringatan: File {CSV_PATH} tidak ditemukan.")
    else:
        try:
            df = pd.read_csv(CSV_PATH, dtype=str)
            df = df.sort_values(by="date", ascending=False)

            for idx, row in df.iterrows():
                try:
                    sentiment_val = float(row["sentiment"])
                except ValueError:
                    sentiment_val = 0.0

                impact = "HIGH" if abs(sentiment_val) >= 0.5 else "LOW"

                all_events.append(
                    {
                        "id": f"csv_{idx}",
                        "date": str(row["date"]),
                        "category": str(row["category"]),
                        "title": str(row["title"]),
                        "description": str(row["description"]),
                        "sentiment": sentiment_val,
                        "impact": impact,
                        "impact_target": str(row["impact_target"]),
                        "url": "#",
                    }
                )
        except Exception as e:
            print(f"❌ Error membaca event CSV: {e}")

    # Mengembalikan gabungan data Internet & CSV ke Frontend React
    return all_events
