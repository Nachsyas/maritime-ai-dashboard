from app.core.forecaster import predict_bunker_price
from app.models.schemas import SimulationRequest, SimulationResponse
from fastapi import APIRouter, HTTPException

router = APIRouter()


@router.post("/simulate", response_model=SimulationResponse)
async def run_simulation(payload: SimulationRequest):
    try:
        # 1. AI Fuel Price Prediction
        predicted_price = predict_bunker_price()

        # 2. Mock Route Calculation (Fase dev)
        distance = 5800.0 if "China" in payload.route else 3000.0

        # 3. Fuel Consumption Estimation (Fisika Kapal)
        base_consumption_per_day = 60.0  # Standard VLCC
        if payload.ship_type == "Suezmax":
            base_consumption_per_day = 45.0
        elif payload.ship_type == "Aframax":
            base_consumption_per_day = 35.0

        # Konsumsi bahan bakar berbanding lurus dengan kecepatan pangkat tiga
        speed_factor = (payload.speed_knots / 12.0) ** 3
        daily_consumption = base_consumption_per_day * speed_factor

        days_at_sea = distance / (payload.speed_knots * 24)
        total_fuel = days_at_sea * daily_consumption

        # 4. Total Cost Calculation
        total_cost = total_fuel * predicted_price

        return SimulationResponse(
            predicted_bunker_price=predicted_price,
            estimated_fuel_tons=round(total_fuel, 2),
            total_cost_usd=round(total_cost, 2),
            route_distance_nm=distance,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
