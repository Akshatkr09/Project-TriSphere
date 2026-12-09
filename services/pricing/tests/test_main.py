from fastapi.testclient import TestClient
from app.main import app
client = TestClient(app)

def test_price_calculation_with_discount_and_tax():
    response = client.post("/price", json={"nightly_rates":["1000.00","2000.00"],"rooms":1,"discount_percent":"10","tax_percent":"5"})
    assert response.status_code == 200
    assert response.json()["total"] == "2835.00"

def test_reject_negative_rate():
    response = client.post("/price", json={"nightly_rates":["-10"]})
    assert response.status_code == 422

def test_ranking_filters_and_sorts():
    response = client.post("/rank", json={"destination":"Goa","min_rating":4,"properties":[{"id":"a","name":"A","city":"Goa","rating":4.8,"price_per_night":5000},{"id":"b","name":"B","city":"Goa","rating":3.8,"price_per_night":3000},{"id":"c","name":"C","city":"Shimla","rating":4.9,"price_per_night":2000}]})
    assert response.status_code == 200
    assert response.json()["items"][0]["id"] == "a"
