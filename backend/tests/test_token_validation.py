"""Customer tokens: only a valid, unexpired HS256 token signed with this
service's key, of type "customer", for an existing account is accepted."""
import os
import sys
import tempfile

if "app.database" not in sys.modules:
    os.environ["DATABASE_URL"] = f"sqlite:///{os.path.join(tempfile.mkdtemp(), 'test.db')}"
    os.environ.pop("SECRET_KEY", None)

import base64  # noqa: E402
import json
import time

import jwt
import pytest
from fastapi.testclient import TestClient


def _b64(d: dict) -> str:
    return base64.urlsafe_b64encode(json.dumps(d).encode()).rstrip(b"=").decode()


def unsigned(claims: dict) -> str:
    """A token with "alg": "none" and no signature."""
    return f"{_b64({'alg': 'none', 'typ': 'JWT'})}.{_b64(claims)}."


CASES = ["alg none", "wrong key", "expired", "wrong type", "no subject", "HS512 instead of HS256", "garbage"]


def bad_tokens(sub: str, kind: str, key: str, alg: str):
    future = int(time.time()) + 3600
    return {
        "alg none": unsigned({"sub": sub, "type": kind, "exp": future}),
        "wrong key": jwt.encode({"sub": sub, "type": kind, "exp": future}, "another-secret-of-adequate-length-123456", algorithm=alg),
        "expired": jwt.encode({"sub": sub, "type": kind, "exp": int(time.time()) - 10}, key, algorithm=alg),
        "wrong type": jwt.encode({"sub": sub, "type": "other", "exp": future}, key, algorithm=alg),
        "no subject": jwt.encode({"type": kind, "exp": future}, key, algorithm=alg),
        "HS512 instead of HS256": jwt.encode({"sub": sub, "type": kind, "exp": future}, key + key, algorithm="HS512"),
        "garbage": "not.a.token",
    }

from app import auth, models  # noqa: E402
from app.database import SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402

models.Base.metadata.create_all(bind=engine)
client = TestClient(app)


@pytest.fixture(scope="module")
def customer_id():
    db = SessionLocal()
    c = models.Customer(name="اختبار التوكن", phone="01099887766", hashed_password=auth.hash_password("Token#Pass1"))
    db.add(c)
    db.commit()
    cid = c.id
    db.close()
    return cid


def me(token):
    return client.get("/account/me", headers={"Authorization": f"Bearer {token}"}).status_code


def test_a_valid_token_is_accepted(customer_id):
    assert me(auth.create_access_token({"sub": customer_id, "type": "customer"})) == 200


@pytest.mark.parametrize("case", CASES)
def test_forged_or_stale_tokens_are_refused(customer_id, case):
    token = bad_tokens(customer_id, "customer", auth.SECRET_KEY, auth.ALGORITHM)[case]
    assert me(token) == 401
