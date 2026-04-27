from pydantic import BaseModel


class SimulationRequest(BaseModel):
    ship_type: str
    route: str
    speed_knots: float


class SimulationResponse(BaseModel):
    predicted_bunker_price: float
    estimated_fuel_tons: float
    total_cost_usd: float
    route_distance_nm: float
