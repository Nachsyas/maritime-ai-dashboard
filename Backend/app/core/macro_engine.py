from datetime import datetime, timedelta

import pandas as pd
import yfinance as yf

# KAMUS VARIABEL (The Master Tickers)
TICKERS = {
    "Brent_Crude": "BZ=F",  # Harga Minyak Mentah Global
    "WTI_Crude": "CL=F",  # Harga Minyak Mentah AS
    "USD_IDR": "IDR=X",  # Kurs Rupiah
    "Dollar_Index": "DX-Y.NYB",  # Kekuatan Dolar Global
    "US_10Y_Yield": "^TNX",  # Suku Bunga Obligasi (Proxy Makroekonomi)
    "Tanker_Rate_Proxy": "FRO",  # Saham Frontline Ltd (Proxy Tarif Kapal Minyak / BDTI)
    "Cargo_Rate_Proxy": "SBLK",  # Saham Star Bulk (Proxy Tarif Kapal Curah / BDI)
}


def fetch_multivariate_data(years_back=5):
    """
    Fungsi ini menarik semua variabel dari Yahoo Finance,
    menggabungkannya, dan membersihkan data yang bolong (Missing Values).
    """
    print(f"🔄 [MACRO ENGINE] Menyedot {len(TICKERS)} variabel pasar global...")

    end_date = datetime.now()
    start_date = end_date - timedelta(days=years_back * 365)

    df_master = pd.DataFrame()

    for name, ticker in TICKERS.items():
        try:
            # Unduh data harga penutupan (Close)
            data = yf.download(ticker, start=start_date, end=end_date, progress=False)
            if not data.empty:
                # Ambil hanya kolom 'Close', hilangkan level multi-index jika ada
                close_prices = data["Close"]
                if isinstance(close_prices, pd.DataFrame):
                    close_prices = close_prices.squeeze()  # Ubah ke Series jika perlu

                df_master[name] = close_prices
                print(f"   ✔️ {name} berhasil ditarik.")
            else:
                print(f"   ❌ Data {name} kosong.")
        except Exception as e:
            print(f"   ⚠️ Error menarik {name}: {e}")

    # PENTING: Bersihkan data! Pasar saham tutup di hari libur/weekend,
    # jadi kita gunakan metode 'ffill' (Forward Fill) untuk mengisi tanggal yang bolong
    # agar LSTM tidak crash karena NaN (Not a Number).
    df_master = df_master.ffill().bfill()

    # Tambahkan index Tanggal sebagai kolom agar mudah dibaca sistem
    df_master.reset_index(inplace=True)
    df_master.rename(columns={"Date": "date"}, inplace=True)

    print(
        f"✅ [MACRO ENGINE] Selesai! Total data: {len(df_master)} hari dengan {len(df_master.columns)-1} variabel."
    )
    return df_master


# (Hanya untuk testing) Jika file ini dijalankan langsung:
if __name__ == "__main__":
    df_test = fetch_multivariate_data(years_back=1)
    print(df_test.tail())  # Tampilkan 5 baris terakhir
