"""Unit tests for the Settings class."""

import pytest

from app.config import Settings


def test_settings_reads_environment(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("PORT", "9090")
    monkeypatch.setenv("DEBUG", "true")

    settings = Settings(_env_file=None)

    assert settings.port == 9090
    assert settings.debug is True


if __name__ == "__main__":
    import sys

    sys.exit(pytest.main([__file__, "-v"]))
