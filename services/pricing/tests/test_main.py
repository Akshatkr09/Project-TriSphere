from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_price_with_discount_and_tax():
    response = client.post("/price", json={"nightly_rates":["1000.00","2000.00"],"rooms":2,"discount_percent":"10","tax_percent":"5"})
    assert response.status_code == 200
    assert response.json()["subtotal"] == "6000.00"
    assert response.json()["discount"] == "600.00"
    assert response.json()["tax"] == "270.00"
    assert response.json()["total"] == "5670.00"

def test_reject_negative_rates():
    response = client.post("/price", json={"nightly_rates":["-1"],"rooms":1})
    assert response.status_code == 422

def test_rank_filters_by_destination_budget_and_rating():
    response = client.post("/rank", json={"destination":"goa","max_price":"5000","min_rating":"4.5","properties":[
        {"id":"1","name":"A","city":"Goa","rating":"4.8","price_per_night":"4500"},
        {"id":"2","name":"B","city":"Goa","rating":"4.9","price_per_night":"6000"},
        {"id":"3","name":"C","city":"Jaipur","rating":"4.9","price_per_night":"3000"}]})
    assert response.status_code == 200
    assert [item["id"] for item in response.json()["items"]] == ["1"]
