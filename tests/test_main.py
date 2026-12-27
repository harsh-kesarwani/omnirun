"""Unit tests for the root route handler in app/main.py."""

import asyncio

import pytest

from app.main import root


def test_root_returns_app_information():
    assert asyncio.run(root()) == {"message": "FastAPI + Bazel", "version": "1.0.0"}


if __name__ == "__main__":
    import sys

    sys.exit(pytest.main([__file__, "-v"]))
