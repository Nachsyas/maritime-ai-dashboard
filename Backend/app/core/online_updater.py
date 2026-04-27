import os

import joblib
import numpy as np
import pandas as pd
from app.core.advanced_scraper import get_advanced_variables

# Impor penarik data
from app.core.macro_engine import fetch_multivariate_data
from tensorflow.keras.models import load_model
from tensorflow.keras.optimizers import Adam

# Setup Path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "saved_models")

BASE_MODEL_PATH = os.path.join(MODEL_DIR, "base_lstm.keras")
ACTIVE_MODEL_PATH = os.path.join(MODEL_DIR, "active_lstm.keras")
SCALER_PATH = os.path.join(MODEL_DIR, "master_scaler.pkl")


def run_self_learning():
    print("⚡ [ONLINE UPDATER] Memulai proses Self-Learning Harian...")

    # 1. Pastikan Model Induk & Scaler Tersedia
    if not os.path.exists(BASE_MODEL_PATH) or not os.path.exists(SCALER_PATH):
        print(
            "❌ Error: base_lstm.h5 atau master_scaler.pkl tidak ditemukan. Jalankan batch_trainer dulu."
        )
        return

    # 2. Muat Scaler
    scaler = joblib.load(SCALER_PATH)

    # 3. Muat Model (Jika ada model aktif kemarin, pakai itu. Jika tidak, pakai base model)
    target_model_path = (
        ACTIVE_MODEL_PATH if os.path.exists(ACTIVE_MODEL_PATH) else BASE_MODEL_PATH
    )
    model = load_model(target_model_path)
    print(f"🧠 Memuat memori AI dari: {os.path.basename(target_model_path)}")

    # 4. BEKUKAN INGATAN JANGKA PANJANG (TRANSFER LEARNING)
    # Arsitektur kita: [Input, LSTM_1, LSTM_2, Dense_1, Dense_2]
    # Kita kunci LSTM_1 dan LSTM_2 agar tidak lupa pola 5 tahun.
    for layer in model.layers[:-2]:
        layer.trainable = False

    # Buka kunci Dense (Lapisan Adaptasi)
    for layer in model.layers[-2:]:
        layer.trainable = True

    # Kompilasi ulang dengan Learning Rate yang SANGAT KECIL agar tidak merusak ingatan
    # Default Adam lr=0.001, kita ubah jadi 0.0001
    model.compile(optimizer=Adam(learning_rate=0.0001), loss="mse")
    print("🔒 Lapisan LSTM dibekukan. Lapisan Dense dibuka untuk adaptasi harian.")

    # 5. Ambil Sedikit Data Terbaru (Hanya butuh 30 hari terakhir untuk melihat tren hari ini)
    print("📡 Menarik data penutupan pasar hari ini...")
    df_macro_base = fetch_multivariate_data(years_back=1)  # Tarik 1 tahun biar aman
    df_macro_base["date"] = pd.to_datetime(df_macro_base["date"]).dt.normalize()

    df_macro_adv, _ = get_advanced_variables()
    df_macro_adv["date"] = pd.to_datetime(df_macro_adv["date"]).dt.normalize()

    df_merged = pd.merge(df_macro_base, df_macro_adv, on="date", how="inner")
    df_merged["VLSFO"] = (df_merged["Brent_Crude"] * 7.53) + 35.0
    df_merged["BDI"] = df_merged["Cargo_Rate_Proxy"] * 55.5
    df_merged["IDR"] = df_merged["USD_IDR"]
    df_merged = df_merged.ffill().bfill()

    feature_cols = [
        "VLSFO",
        "BDI",
        "IDR",
        "Brent_Crude",
        "WTI_Crude",
        "USD_IDR",
        "Dollar_Index",
        "US_10Y_Yield",
        "Tanker_Rate_Proxy",
        "Cargo_Rate_Proxy",
        "Global_Fear_Index_VIX",
        "Gold_Safe_Haven",
        "Short_Term_Yield",
    ]

    # Ambil 15 Hari Terakhir Saja (14 untuk Lookback, 1 untuk Target Hari Ini)
    recent_data = df_merged.tail(15)

    if len(recent_data) < 15:
        print("⚠️ Data terbaru belum cukup untuk lookback.")
        return

    # Normalisasi menggunakan scaler MASTER (Tidak boleh buat scaler baru!)
    scaled_recent = scaler.transform(recent_data[feature_cols])

    target_idx = feature_cols.index("VLSFO")
    X_today = np.array([scaled_recent[:-1]])  # 14 hari sebelumnya
    y_today = np.array([scaled_recent[-1, target_idx]])  # Harga penutupan hari ini

    # 6. INCREMENTAL TRAINING (Belajar dari kejadian hari ini)
    print(
        f"🔥 Sedang menyesuaikan refleks AI dengan data tanggal: {recent_data.iloc[-1]['date'].strftime('%Y-%m-%d')}"
    )
    model.fit(
        X_today, y_today, epochs=3, verbose=0
    )  # Cukup 3 epoch agar AI tidak "Overreact"

    # 7. Simpan sebagai Active Model
    model.save(ACTIVE_MODEL_PATH)
    print(f"✅ Refleks AI berhasil diperbarui! Disimpan di: {ACTIVE_MODEL_PATH}")
    print("🚀 Sistem siap memberikan prediksi real-time dengan akurasi maksimal.")


if __name__ == "__main__":
    run_self_learning()
