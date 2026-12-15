"""Security events: customer sign-ins and denied requests are logged as JSON
lines, without the password or the phone number typed."""
import os
import sys
import tempfile

if "app.database" not in sys.modules:
    os.environ["DATABASE_URL"] = f"sqlite:///{os.path.join(tempfile.mkdtemp(), 'test.db')}"
    os.environ.pop("SECRET_KEY", None)

import json  # noqa: E402
import logging

import pytest
from fastapi.testclient import TestClient

from app import auth, models  # noqa: E402
from app.database import SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402

models.Base.metadata.create_all(bind=engine)
client = TestClient(app)
PHONE, PASSWORD = "01055667788", "Log#Pass123"


@pytest.fixture(scope="module", autouse=True)
def customer():
    db = SessionLocal()
    if not db.query(models.Customer).filter_by(phone=PHONE).first():
        db.add(models.Customer(name="اختبار السجل", phone=PHONE, hashed_password=auth.hash_password(PASSWORD)))
        db.commit()
    db.close()


@pytest.fixture
def events(caplog):
    logger = logging.getLogger("ecobel.security")
    logger.addHandler(caplog.handler)
    caplog.clear()
    yield lambda: [json.loads(r.getMessage()) for r in caplog.records if r.name == "ecobel.security"]
    logger.removeHandler(caplog.handler)


def test_failed_login_is_logged_without_phone_or_password(events, caplog):
    r = client.post("/account/login", json={"phone": PHONE, "password": "Wrong#Guess99"})
    assert r.status_code == 401
    (e,) = [e for e in events() if e["event"] == "login.failed"]
    assert e["actor"] == "customer" and len(e["subject"]) == 12
    assert PHONE not in caplog.text and "Wrong#Guess99" not in caplog.text
    # the sign-in route logs its own outcome, not a second access.denied line
    assert not [e for e in events() if e["event"] == "access.denied"]


def test_successful_login_is_logged_with_account_id(events, caplog):
    r = client.post("/account/login", json={"phone": PHONE, "password": PASSWORD})
    assert r.status_code == 200
    (e,) = [e for e in events() if e["event"] == "login.succeeded"]
    assert e["customer_id"]
    assert PASSWORD not in caplog.text and r.json()["access_token"] not in caplog.text


def test_denied_request_is_logged(events):
    r = client.get("/account/me", headers={"Authorization": "Bearer not.a.token"})
    assert r.status_code == 401
    (e,) = [e for e in events() if e["event"] == "access.denied"]
    assert e["path"] == "/account/me" and e["status"] == 401


def test_public_requests_are_not_logged(events):
    assert client.get("/").status_code == 200
    assert events() == []
