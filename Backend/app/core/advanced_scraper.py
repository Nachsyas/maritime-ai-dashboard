import datetime
import time

import pandas as pd
import requests
import yfinance as yf
from bs4 import BeautifulSoup

# ---------------------------------------------------------
# TAKTIK 1: MARKET PROXIES (Pengganti Data Pemerintah)
# Menggunakan yfinance yang 100% stabil untuk mencari
# proksi dari Inflasi, Suku Bunga, dan Ketakutan Geopolitik.
# ---------------------------------------------------------
PROXY_TICKERS = {
    "Global_Fear_Index_VIX": "^VIX",  # Menggantikan Geopolitical Risk Index
    "Gold_Safe_Haven": "GC=F",  # Menggantikan Inflasi (CPI)
    "Short_Term_Yield": "^IRX",  # Menggantikan The Fed Rate
}


def scrape_macro_proxies():
    print("🕵️ [ADV_SCRAPER] Menyedot data Proxy Makroekonomi & Geopolitik...")
    df_proxies = pd.DataFrame()

    end_date = datetime.datetime.now()
    start_date = end_date - datetime.timedelta(days=5 * 365)  # 5 Tahun

    for name, ticker in PROXY_TICKERS.items():
        try:
            data = yf.download(ticker, start=start_date, end=end_date, progress=False)
            if not data.empty:
                close_prices = data["Close"]
                if isinstance(close_prices, pd.DataFrame):
                    close_prices = close_prices.squeeze()

                df_proxies[name] = close_prices
                print(f"   ✔️ {name} berhasil diamankan.")
            else:
                print(f"   ❌ Data {name} kosong.")
        except Exception as e:
            print(f"   ⚠️ Error yfinance {name}: {e}")

    df_proxies = df_proxies.ffill().bfill()
    df_proxies.reset_index(inplace=True)
    df_proxies.rename(columns={"Date": "date"}, inplace=True)

    return df_proxies


# ---------------------------------------------------------
# TAKTIK 2: THE HTML PHANTOM (Web Scraping Komoditas)
# ---------------------------------------------------------
def scrape_alternative_commodities():
    print(
        "🥷 [ADV_SCRAPER] Menyamar sebagai manusia untuk menyusup ke portal komoditas..."
    )
    scraped_data = {}

    target_urls = {
        "Newcastle_Coal_USD": "https://markets.businessinsider.com/commodities/coal-price",
        "EU_Natural_Gas_EUR": "https://markets.businessinsider.com/commodities/natural-gas-price",
    }

    headers = {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    }

    for name, url in target_urls.items():
        try:
            response = requests.get(url, headers=headers, timeout=10)
            if response.status_code == 200:
                soup = BeautifulSoup(response.text, "lxml")
                price_element = soup.find("span", class_="price-section__current-value")

                if price_element:
                    raw_price = price_element.text.replace(",", "").strip()
                    scraped_data[name] = float(raw_price)
                    print(f"   ✔️ {name} tertangkap: {raw_price}")
                else:
                    print(f"   ❌ {name}: HTML berubah, gagal mendeteksi harga.")
            else:
                print(f"   ❌ {name}: Diblokir (Status {response.status_code}).")

            time.sleep(2)
        except Exception as e:
            print(f"   ⚠️ Error HTML Scraper {name}: {e}")

    return scraped_data


# ---------------------------------------------------------
# EKSEKUSI PENGGABUNGAN DATA
# ---------------------------------------------------------
def get_advanced_variables():
    print("\n--- MEMULAI OPERASI PENGAMBILAN DATA TINGKAT LANJUT ---")
    df_macro = scrape_macro_proxies()
    live_commodities = scrape_alternative_commodities()
    print("\n✅ [ADV_SCRAPER] Operasi Selesai!")
    return df_macro, live_commodities


if __name__ == "__main__":
    df, live_data = get_advanced_variables()
    print("\n📊 HASIL DATA MAKRO PROXY (5 Baris Terakhir):")
    if not df.empty:
        print(df.tail(3))
    print("\n🌐 HASIL DATA WEB SCRAPING (LIVE TODAY):")
    print(live_data)
