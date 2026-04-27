import os

import joblib
import numpy as np
import pandas as pd
from app.core.advanced_scraper import get_advanced_variables

# Impor mesin penarik data yang sudah ada (Tidak disentuh!)
from app.core.macro_engine import fetch_multivariate_data
from sklearn.preprocessing import MinMaxScaler
from tensorflow.keras.layers import LSTM, Dense, Input
from tensorflow.keras.models import Sequential

# Setup Path Dinamis
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "saved_models")
os.makedirs(
    MODEL_DIR, exist_ok=True
)  # Otomatis membuat folder saved_models jika belum ada


def build_multivariate_lstm(lookback_days, num_features):
    """Arsitektur Memori Jangka Panjang"""
    model = Sequential(
        [
            Input(shape=(lookback_days, num_features)),
            LSTM(50, activation="relu", return_sequences=True),
            LSTM(50, activation="relu"),
            Dense(25, activation="relu"),
            Dense(1),
        ]
    )
    model.compile(optimizer="adam", loss="mse")
    return model


def run_batch_training():
    print("🏭 [BATCH TRAINER] Memulai Pelatihan Memori Jangka Panjang (5 Tahun)...")

    # 1. Ekstraksi Data Makro
    df_macro_base = fetch_multivariate_data(years_back=5)
    df_macro_base["date"] = pd.to_datetime(df_macro_base["date"]).dt.normalize()

    df_macro_adv, _ = get_advanced_variables()
    df_macro_adv["date"] = pd.to_datetime(df_macro_adv["date"]).dt.normalize()

    # Penggabungan
    df_merged = pd.merge(df_macro_base, df_macro_adv, on="date", how="inner")

    # Derivasi Target Operasional PIS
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

    # 2. Normalisasi Data (Scaling)
    print("📊 [BATCH TRAINER] Melakukan Normalisasi Skala Matriks...")
    scaler = MinMaxScaler(feature_range=(0, 1))
    scaled_data = scaler.fit_transform(df_merged[feature_cols])

    # KUNCI HYBRID LEARNING: Simpan scaler agar bisa dibaca oleh Online Updater & API
    scaler_path = os.path.join(MODEL_DIR, "master_scaler.pkl")
    joblib.dump(scaler, scaler_path)
    print(f"✅ Scaler tersimpan di: {scaler_path}")

    # 3. Penyiapan Matriks 3D
    lookback = 14
    target_idx = feature_cols.index("VLSFO")

    X, y = [], []
    for i in range(lookback, len(scaled_data)):
        X.append(scaled_data[i - lookback : i])
        y.append(scaled_data[i, target_idx])

    X, y = np.array(X), np.array(y)

    # 4. Bangun & Latih Model
    print(f"🧠 [BATCH TRAINER] Membangun Arsitektur AI... (Data bentuk: {X.shape})")
    model = build_multivariate_lstm(lookback, len(feature_cols))

    print("🔥 [BATCH TRAINER] Sedang menyekolahkan AI (25 Epochs)...")
    # Verbose=1 agar Anda bisa melihat proses belajarnya di terminal
    model.fit(X, y, epochs=25, batch_size=32, verbose=1)

    # 5. Simpan Otak Fisik AI
    model_path = os.path.join(MODEL_DIR, "base_lstm.keras")
    model.save(model_path)
    print(
        f"🏆 [BATCH TRAINER] Model Induk (Base Model) berhasil disimpan di: {model_path}"
    )
    print("\n✅ Operasi Batch Training Selesai! Mesin AI siap didistribusikan.")


if __name__ == "__main__":
    run_batch_training()
