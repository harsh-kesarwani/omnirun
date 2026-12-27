"""Unit tests for the health and ping route handlers."""

import asyncio
from datetime import datetime

import pytest

from app.models import HealthResponse
from app.routes.health import health_check, ping


def test_health_check_returns_current_status():
    before = datetime.now()
    response = asyncio.run(health_check())
    after = datetime.now()

    assert isinstance(response, HealthResponse)
    assert response.status == "healthy"
    assert response.version == "1.0.0"
    assert before <= response.timestamp <= after


def test_ping_returns_pong():
    assert asyncio.run(ping()) == {"message": "pong"}


if __name__ == "__main__":
    import sys

    sys.exit(pytest.main([__file__, "-v"]))
