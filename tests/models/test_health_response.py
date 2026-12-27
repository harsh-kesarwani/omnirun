"""Unit tests for the HealthResponse model."""

from datetime import datetime

import pytest
from pydantic import ValidationError

from app.models import HealthResponse


def test_health_response_defaults_timestamp():
    response = HealthResponse(status="healthy", version="1.0.0")

    assert response.status == "healthy"
    assert response.version == "1.0.0"
    assert isinstance(response.timestamp, datetime)


def test_health_response_requires_status():
    with pytest.raises(ValidationError, match="status"):
        HealthResponse(version="1.0.0")


if __name__ == "__main__":
    import sys

    sys.exit(pytest.main([__file__, "-v"]))
