import time
from datetime import datetime

import feedparser
import torch
from bs4 import BeautifulSoup
from transformers import AutoModelForSequenceClassification, AutoTokenizer

print("⏳ [FINBERT] Memuat model AI Bahasa Finansial ke dalam memori...")
print("   (Catatan: Tarikan pertama akan men-download file ~430MB dari HuggingFace)")

# Menggunakan model FinBERT dari ProsusAI yang spesifik dilatih dengan korpus ekonomi
MODEL_NAME = "ProsusAI/finbert"
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME)
print("✅ [FINBERT] Model Transformer berhasil dimuat!")

RSS_FEEDS = [
    {
        # Sektor 1: Energi & Geopolitik Makro (Menangkap krisis dari berbagai belahan dunia)
        "url": 'https://news.google.com/rss/search?q=("crude oil" OR "bunker fuel" OR VLSFO) AND (OPEC OR "Middle East" OR sanctions OR war OR embargo)&hl=en-US&gl=US&ceid=US:en',
        "category": "Geopolitik",
    },
    {
        # Sektor 2: Logistik Maritim & Hub Asia (Menangkap kemacetan pelabuhan & tarif sewa kapal)
        "url": 'https://news.google.com/rss/search?q=("freight rates" OR "baltic dry index" OR VLCC) AND (shipping OR "port congestion" OR Singapore)&hl=en-US&gl=US&ceid=US:en',
        "category": "Global",
    },
    {
        # Sektor 3: Moneter (Dolar vs Rupiah) - Minyak dibeli pakai Dolar, jadi The Fed wajib masuk
        "url": 'https://news.google.com/rss/search?q=(Rupiah OR IDR OR "Bank Indonesia") AND ("The Fed" OR "suku bunga" OR "interest rate" OR inflasi)&hl=id&gl=ID&ceid=ID:id',
        "category": "Fiskal",
    },
]


def analyze_sentiment_finbert(text):
    """
    Menggunakan arsitektur Transformer untuk membaca konteks kalimat.
    Mengembalikan probabilitas sentimen: Skor Positif dikurangi Skor Negatif.
    """
    # Tokenisasi: Ubah teks jadi angka (Maksimal 512 token agar tidak overload)
    inputs = tokenizer(text, return_tensors="pt", truncation=True, max_length=512)

    # Inferensi Model (Matikan gradient karena kita hanya menebak, bukan melatih ulang)
    with torch.no_grad():
        outputs = model(**inputs)

    # FinBERT ProsusAI memiliki urutan output kelas: [Positif, Negatif, Netral]
    # Kita gunakan Softmax untuk mengubah nilai mentah (logits) menjadi persentase probabilitas
    probabilities = torch.nn.functional.softmax(outputs.logits, dim=-1)

    prob_pos = probabilities[0][0].item()
    prob_neg = probabilities[0][1].item()
    prob_neu = probabilities[0][
        2
    ].item()  # Disimpan jika butuh data netral di kemudian hari

    # Kalkulasi Skor Akhir: (Peluang Positif) - (Peluang Negatif)
    # Hasilnya merentang dari -1.0 (Sangat Buruk) hingga 1.0 (Sangat Bagus)
    final_score = prob_pos - prob_neg

    return round(final_score, 4)


def fetch_live_news_with_ai():
    print("📡 [NEWS ENGINE] Memindai berita & menganalisis sentimen dengan FinBERT...")
    live_events = []

    try:
        for feed in RSS_FEEDS:
            parsed_feed = feedparser.parse(feed["url"])

            for entry in parsed_feed.entries[
                :3
            ]:  # Ambil 3 berita teratas tiap kategori
                # Ekstraksi Teks Bersih
                raw_desc = getattr(entry, "summary", getattr(entry, "description", ""))
                clean_desc = BeautifulSoup(raw_desc, "html.parser").get_text().strip()

                if not clean_desc or len(clean_desc) < 20:
                    clean_desc = entry.title

                # AI MEMBACA TEKS: Gabungkan judul + deskripsi agar konteksnya utuh
                full_text_to_read = f"{entry.title}. {clean_desc}"

                # Eksekusi AI FinBERT
                sentiment_score = analyze_sentiment_finbert(full_text_to_read)

                # Standar sensitivitas (Bisa diatur ulang nanti)
                impact = "HIGH" if abs(sentiment_score) >= 0.4 else "LOW"

                # Penyesuaian Format Waktu
                try:
                    dt = datetime.fromtimestamp(time.mktime(entry.parsed_date))
                    now = datetime.now()
                    if dt.date() == now.date():
                        display_date = f"Hari Ini, {dt.strftime('%H:%M')}"
                    elif (now.date() - dt.date()).days == 1:
                        display_date = f"Kemarin, {dt.strftime('%H:%M')}"
                    else:
                        display_date = dt.strftime("%d %b %Y")
                except:
                    pub_str = getattr(entry, "published", "")
                    display_date = pub_str[5:16] if len(pub_str) > 16 else "Terbaru"

                article_url = getattr(entry, "link", "#")

                live_events.append(
                    {
                        "id": f"live_{hash(entry.title)}",
                        "date": display_date,
                        "category": feed["category"],
                        "title": entry.title,
                        "description": (
                            clean_desc[:197] + "..."
                            if len(clean_desc) > 200
                            else clean_desc
                        ),
                        "sentiment": sentiment_score,  # Nilai ini yang akan dikirim ke LSTM
                        "impact": impact,
                        "url": article_url,
                    }
                )

        print(
            f"✅ [NEWS ENGINE] FinBERT selesai menganalisis {len(live_events)} berita."
        )
        return live_events

    except Exception as e:
        print(f"❌ [NEWS ENGINE] Error FinBERT: {e}")
        return []


if __name__ == "__main__":
    # Uji coba langsung di terminal
    news = fetch_live_news_with_ai()
    for n in news:
        print(f"[{n['date']}] Skor: {n['sentiment']} | {n['title']}")
