from decimal import Decimal, ROUND_HALF_UP
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Literal

app = FastAPI(title="TripSphere Pricing & Search", version="1.0.0")

class PriceRequest(BaseModel):
    nightly_rates: list[Decimal] = Field(min_length=1, max_length=60)
    rooms: int = Field(default=1, ge=1, le=5)
    discount_percent: Decimal = Field(default=Decimal("0"), ge=0, le=60)
    tax_percent: Decimal = Field(default=Decimal("5"), ge=0, le=40)

class PriceResponse(BaseModel):
    subtotal: Decimal
    discount: Decimal
    tax: Decimal
    total: Decimal
    currency: Literal["INR"] = "INR"

def money(value: Decimal) -> Decimal:
    return value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

@app.get("/health")
def health():
    return {"status": "ok", "service": "trisphere-pricing"}

@app.post("/price", response_model=PriceResponse)
def calculate_price(body: PriceRequest):
    if any(rate < 0 or rate > Decimal("10000000") for rate in body.nightly_rates):
        raise HTTPException(status_code=422, detail="Nightly rates must be non-negative and within the supported range.")
    subtotal = money(sum(body.nightly_rates, Decimal("0")) * body.rooms)
    discount = money(subtotal * body.discount_percent / Decimal("100"))
    taxable = subtotal - discount
    tax = money(taxable * body.tax_percent / Decimal("100"))
    return PriceResponse(subtotal=subtotal, discount=discount, tax=tax, total=money(taxable + tax))

class PropertyCandidate(BaseModel):
    id: str
    name: str
    city: str
    rating: Decimal = Field(ge=0, le=5)
    price_per_night: Decimal = Field(ge=0)
    available: bool = True

class SearchRequest(BaseModel):
    destination: str = Field(min_length=1, max_length=80)
    max_price: Decimal | None = Field(default=None, ge=0)
    min_rating: Decimal = Field(default=0, ge=0, le=5)
    properties: list[PropertyCandidate] = Field(max_length=500)

@app.post("/rank")
def rank_properties(body: SearchRequest):
    destination = body.destination.casefold().strip()
    filtered = [p for p in body.properties if p.available and destination in p.city.casefold() and p.rating >= body.min_rating and (body.max_price is None or p.price_per_night <= body.max_price)]
    ranked = sorted(filtered, key=lambda p: (-p.rating, p.price_per_night))
    return {"items": [p.model_dump() for p in ranked], "count": len(ranked), "ranking": "rating_desc_then_price_asc"}
