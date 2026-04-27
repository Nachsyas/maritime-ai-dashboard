import time
from datetime import datetime

import feedparser
from bs4 import BeautifulSoup

RSS_FEEDS = [
    {
        "url": "https://news.google.com/rss/search?q=crude+oil+price+OPEC+OR+Houthi&hl=en-US&gl=US&ceid=US:en",
        "category": "Geopolitik",
        "target": "VLSFO",
    },
    {
        "url": "https://news.google.com/rss/search?q=baltic+dry+index+shipping+cargo&hl=en-US&gl=US&ceid=US:en",
        "category": "Global",
        "target": "BDI",
    },
    {
        "url": "https://news.google.com/rss/search?q=rupiah+bank+indonesia+suku+bunga&hl=id&gl=ID&ceid=ID:id",
        "category": "Fiskal",
        "target": "IDR",
    },
]


def analyze_sentiment(title):
    title_lower = title.lower()
    negative_words = [
        "turun",
        "anjlok",
        "krisis",
        "perang",
        "ancaman",
        "lemah",
        "drop",
        "fall",
        "crisis",
        "war",
        "attack",
        "tension",
        "cut",
        "plunge",
        "chokes",
    ]
    positive_words = [
        "naik",
        "meroket",
        "stimulus",
        "surplus",
        "stabil",
        "kuat",
        "rise",
        "surge",
        "growth",
        "recovery",
        "profit",
        "jump",
        "gains",
    ]

    score = 0.0
    for word in negative_words:
        if word in title_lower:
            score -= 0.6
    for word in positive_words:
        if word in title_lower:
            score += 0.6

    return max(-1.0, min(1.0, score))


def fetch_live_news():
    print(
        "📡 [NEWS ENGINE] Memindai berita dari 3 Sektor Utama (Minyak, Kargo, Fiskal)..."
    )
    live_events = []

    try:
        for feed in RSS_FEEDS:
            parsed_feed = feedparser.parse(feed["url"])

            for entry in parsed_feed.entries[:3]:
                sentiment_score = analyze_sentiment(entry.title)
                impact = "HIGH" if abs(sentiment_score) >= 0.5 else "LOW"

                # 🎯 PERBAIKAN: Pembaca Waktu Cerdas (Dynamic Time Parser)
                try:
                    dt = datetime.fromtimestamp(time.mktime(entry.parsed_date))
                    now = datetime.now()

                    # Hitung selisih hari
                    if dt.date() == now.date():
                        display_date = f"Hari Ini, {dt.strftime('%H:%M')}"
                    elif (now.date() - dt.date()).days == 1:
                        display_date = f"Kemarin, {dt.strftime('%H:%M')}"
                    else:
                        # Jika lebih dari 1 hari yang lalu, cetak tanggal aslinya (Contoh: 01 Apr 2026)
                        display_date = dt.strftime("%d %b %Y")
                except:
                    # Fallback jika metadata tanggal dari Google rusak
                    pub_str = getattr(entry, "published", "")
                    display_date = pub_str[5:16] if len(pub_str) > 16 else "Terbaru"

                # Pembersihan Deskripsi HTML
                raw_desc = getattr(entry, "summary", getattr(entry, "description", ""))
                clean_desc = BeautifulSoup(raw_desc, "html.parser").get_text().strip()

                if not clean_desc or len(clean_desc) < 20:
                    clean_desc = entry.title

                if len(clean_desc) > 200:
                    clean_desc = clean_desc[:197] + "..."

                article_url = getattr(entry, "link", "#")

                live_events.append(
                    {
                        "id": f"live_{hash(entry.title)}",
                        "date": display_date,  # 👈 Waktu yang dikirim sekarang 100% akurat!
                        "category": feed["category"],
                        "title": entry.title,
                        "description": clean_desc,
                        "sentiment": sentiment_score,
                        "impact": impact,
                        "url": article_url,
                    }
                )

        print(
            f"✅ [NEWS ENGINE] Berhasil mendapatkan total {len(live_events)} berita riil."
        )
        return live_events

    except Exception as e:
        print(f"❌ [NEWS ENGINE] Error menarik berita: {e}")
        return []


if __name__ == "__main__":
    news = fetch_live_news()
    for n in news:
        print(f"[{n['date']}] {n['title']}")
