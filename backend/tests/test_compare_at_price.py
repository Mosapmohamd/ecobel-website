"""A product's "price before the discount" (compare_at_price): shown struck
through, never charged. A running offer strikes the regular price instead."""
import os
import sys
import tempfile
from datetime import datetime, timedelta, timezone

if "app.database" not in sys.modules:
    os.environ["DATABASE_URL"] = f"sqlite:///{os.path.join(tempfile.mkdtemp(), 'test.db')}"
    os.environ.pop("SECRET_KEY", None)

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app import models  # noqa: E402
from app.database import SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402

models.Base.metadata.create_all(bind=engine)
client = TestClient(app)
NOW = datetime.now(timezone.utc)


@pytest.fixture(scope="module", autouse=True)
def seed():
    db = SessionLocal()
    db.add(models.Category(id="cmp_cat", name="فئة قبل الخصم"))
    rows = {
        "cmp_plain": (150, None),     # nothing struck
        "cmp_struck": (150, 300),     # 300 struck, 150 charged
        "cmp_offer": (150, 300),      # offer 120 wins: 150 struck, not 300
        "cmp_expired": (150, 300),    # expired offer -> back to 300 struck
        "cmp_stale": (400, 300),      # price rose past it: nothing struck
        "cmp_equal": (150, 150),
    }
    for pid, (price, cmp_) in rows.items():
        db.add(models.Product(id=pid, name=pid, category_id="cmp_cat", sale_price=price, compare_at_price=cmp_, quantity=10))
    db.add_all([
        models.Offer(id="cmp_o1", product_id="cmp_offer", title="خصم 20%", offer_price=120),
        models.Offer(id="cmp_o2", product_id="cmp_expired", title="خصم منتهي", offer_price=120, expires_at=NOW - timedelta(hours=1)),
    ])
    db.commit()
    db.close()


def product(pid):
    return client.get(f"/catalog/products/{pid}").json()


@pytest.mark.parametrize("pid,price,original", [
    ("cmp_plain", 150, 150),
    ("cmp_struck", 150, 300),
    ("cmp_offer", 120, 150),
    ("cmp_expired", 150, 300),
    ("cmp_stale", 400, 400),
    ("cmp_equal", 150, 150),
])
def test_price_and_the_struck_price(pid, price, original):
    p = product(pid)
    assert p["price"] == price and p["original_price"] == original


def test_listings_carry_it_too():
    listed = {p["id"]: p for p in client.get("/catalog/products?limit=100").json()["items"] if p["id"].startswith("cmp_")}
    assert listed["cmp_struck"]["original_price"] == 300 and listed["cmp_plain"]["original_price"] == 150


def test_it_is_never_charged():
    q = client.post("/cart/quote", json={"items": [{"product_id": "cmp_struck", "quantity": 2}]})
    assert q.status_code == 200, q.text
    body = q.json()
    assert body["subtotal"] == 300  # 2 x 150, not 2 x 300
