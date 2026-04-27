import os

import pandas as pd
from app.core.forecaster import get_analytics_timeseries
from app.core.news_scraper import fetch_live_news
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Maritime AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")

ROUTE_DISTANCES = {
    "Middle East -> Cilacap (IDN)": 4100,
    "West Africa -> Balikpapan (IDN)": 7200,
    "Bontang (IDN) -> Yokohama (JPN)": 2600,
    "Singapore -> Jakarta (IDN)": 550,
    "Dumai (IDN) -> Jakarta (IDN)": 650,
    "Balikpapan (IDN) -> Surabaya (IDN)": 450,
    "Balikpapan (IDN) -> Samarinda (IDN)": 60,
}


@app.get("/api/analytics")
async def get_analytics():
    return get_analytics_timeseries()


# 🎯 POIN 1: Endpoint baru untuk Query Harga berdasarkan Tanggal Tertentu
@app.get("/api/query-price")
async def query_price(date: str, type: str):
    data = get_analytics_timeseries()
    for row in data["timeseries"]:
        if row["date"] == date:
            # Map type dari UI ke kunci di dictionary backend
            key_map = {"VLSFO": "fuelPrice", "BDI": "bdiIndex", "IDR": "idrRate"}
            val = row.get(key_map.get(type, "fuelPrice"))
            return {
                "status": "success",
                "date": date,
                "type": type,
                "value": val,
                "isForecast": row["isForecast"],
            }
    return {
        "status": "error",
        "message": "Tanggal di luar jangkauan data historis & prediksi.",
    }


@app.get("/api/market-events")
async def get_market_events():
    live_news_data = fetch_live_news()
    csv_news_data = []
    csv_filename = os.path.join(DATA_DIR, "berita_lama.csv")

    if os.path.exists(csv_filename):
        try:
            df_csv = pd.read_csv(csv_filename)
            for index, row in df_csv.head(10).iterrows():
                csv_news_data.append(
                    {
                        "id": f"csv-evt-{index}",
                        "title": str(row.get("title", "Judul Tidak Diketahui")),
                        "category": str(row.get("category", "Global")),
                        "impact": str(row.get("impact", "LOW")),
                        "date": str(row.get("date", "Data Historis")),
                        "sentiment": float(row.get("sentiment", 0.0)),
                        "description": str(
                            row.get("description", "Tidak ada deskripsi detail.")
                        ),
                        "url": str(row.get("url", "#")),
                    }
                )
        except Exception as e:
            print(f"⚠️ [DATABASE] Gagal membaca CSV Berita: {e}")

    combined_news = live_news_data + csv_news_data
    return combined_news


@app.get("/api/historical-data")
async def get_historical_data(dataset: str = "oil_prices_daily"):
    # 🎯 POIN 5: Pembacaan CSV Dinamis Otomatis.
    # Tidak ada lagi Hardcode ALLOWED_DATASETS. Semua file di folder 'data' otomatis terbaca.
    target_file = f"{dataset}.csv" if not dataset.endswith(".csv") else dataset
    csv_filename = os.path.join(DATA_DIR, target_file)

    if not os.path.exists(csv_filename):
        return {
            "status": "error",
            "message": f"⚠️ File '{target_file}' belum dimasukkan ke folder '{DATA_DIR}'.",
        }

    try:
        df_cold = pd.read_csv(csv_filename)
        df_cold = df_cold.fillna("N/A")

        if len(df_cold) > 500:
            df_cold = df_cold.tail(500)

        cold_data_list = df_cold.to_dict(orient="records")

        return {
            "status": "success",
            "dataset_loaded": dataset,
            "total_records_returned": len(cold_data_list),
            "data": cold_data_list,
        }
    except Exception as e:
        return {"status": "error", "message": f"Kesalahan ekstrak data: {str(e)}"}


@app.post("/api/simulate")
async def simulate_voyage(request: Request):
    try:
        data = await request.json()
    except Exception:
        data = {}

    actual_ship_type = data.get("vessel_class", "VLCC")
    actual_route = data.get("trade_route", "Middle East -> Cilacap (IDN)")
    raw_speed = data.get("target_speed", 14.0)

    try:
        actual_speed = float(raw_speed) if raw_speed is not None else 14.0
    except ValueError:
        actual_speed = 14.0

    distance_nm = ROUTE_DISTANCES.get(actual_route, 4100)
    voyage_days = distance_nm / (actual_speed * 24)
    days_ahead_int = max(1, int(round(voyage_days)))

    analytics_data = get_analytics_timeseries()
    forecast_list = [d for d in analytics_data["timeseries"] if d["isForecast"]]

    if len(forecast_list) >= days_ahead_int:
        target_forecast = forecast_list[days_ahead_int - 1]
    else:
        target_forecast = (
            forecast_list[-1]
            if forecast_list
            else {"fuelPrice": 850, "idrRate": 16000, "bdiIndex": 1200}
        )

    predicted_bunker_usd = target_forecast["fuelPrice"]
    predicted_idr_rate = target_forecast["idrRate"]
    predicted_bdi_index = target_forecast["bdiIndex"]

    daily_consumption = 30
    ship_lower = actual_ship_type.lower()

    if "vlcc" in ship_lower:
        daily_consumption = 85
    elif "suezmax" in ship_lower:
        daily_consumption = 55
    elif "aframax" in ship_lower:
        daily_consumption = 40
    elif "gas" in ship_lower:
        daily_consumption = 45
    elif "mr tanker" in ship_lower:
        daily_consumption = 25
    elif "coastal" in ship_lower or "spob" in ship_lower:
        daily_consumption = 12

    speed_factor = (actual_speed / 14.0) ** 2
    actual_daily_consumption = daily_consumption * speed_factor
    total_fuel_tons = actual_daily_consumption * voyage_days

    total_cost_usd = total_fuel_tons * predicted_bunker_usd
    total_cost_idr = total_cost_usd * predicted_idr_rate

    return {
        "voyage_days": round(voyage_days, 1),
        "predicted_bunker_price": round(predicted_bunker_usd, 2),
        "predicted_idr_rate": round(predicted_idr_rate, 2),
        "predicted_bdi": round(predicted_bdi_index, 2),
        "estimated_fuel_tons": round(total_fuel_tons, 2),
        "route_distance_nm": distance_nm,
        "total_cost_usd": round(total_cost_usd, 2),
        "total_cost_idr": round(total_cost_idr, 2),
    }
