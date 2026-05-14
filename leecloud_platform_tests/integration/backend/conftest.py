"""Backend integration test fixtures."""

import os
import subprocess
import time
from datetime import datetime

import httpx
import pytest
from freezegun import freeze_time


@pytest.fixture(scope="session")
def app():
    """Start or reuse the Next.js dev server for the test session.

    Attempts to start `next dev` on port 3003. If a server is already
    running on that port, it is reused.
    """
    port = 3003
    base_url = f"http://localhost:{port}"

    # Check if a server is already running on port 3003
    try:
        resp = httpx.get(base_url, timeout=2.0)
        if resp.status_code < 500:
            # Server is already running; yield and skip starting another
            yield base_url
            return
    except httpx.ConnectError:
        pass

    # Start the Next.js dev server
    next_dir = os.environ.get("NEXT_APP_DIR", ".")
    proc = subprocess.Popen(
        ["npx", "next", "dev", "--port", str(port)],
        cwd=next_dir,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )

    # Wait for the server to be ready (up to 30s)
    max_wait = 30
    waited = 0
    while waited < max_wait:
        try:
            resp = httpx.get(base_url, timeout=2.0)
            if resp.status_code < 500:
                break
        except httpx.ConnectError:
            pass
        time.sleep(1)
        waited += 1
    else:
        proc.terminate()
        raise RuntimeError(f"Next.js dev server did not start on port {port} within {max_wait}s")

    yield base_url

    proc.terminate()
    proc.wait(timeout=5)


@pytest.fixture
async def client(app):
    """httpx AsyncClient pointing at the running dev server."""
    async with httpx.AsyncClient(base_url=app, timeout=30.0) as c:
        yield c


@pytest.fixture
def test_user():
    """Builder fixture returning credentials for a standard test user."""
    return {
        "username": "testuser",
        "password": "TestP@ss123!",
        "email": "testuser@example.com",
    }


@pytest.fixture
def admin_user():
    """Builder fixture returning credentials for an admin user."""
    return {
        "username": "adminuser",
        "password": "AdminP@ss456!",
        "email": "admin@example.com",
    }


@pytest.fixture
def mock_in_memory_stores(mocker):
    """Mock fixtures for in-memory store entries (LockoutEntry, RateLimitEntry, etc.)."""
    return {
        "LockoutEntry": mocker.patch(
            "app.services.LockoutEntry", autospec=True
        ),
        "RateLimitEntry": mocker.patch(
            "app.services.RateLimitEntry", autospec=True
        ),
        "RefreshTokenEntry": mocker.patch(
            "app.services.RefreshTokenEntry", autospec=True
        ),
        "BlacklistEntry": mocker.patch(
            "app.services.BlacklistEntry", autospec=True
        ),
    }


@pytest.fixture
def frozen_time():
    """Return a freezegun context manager frozen at a deterministic time."""
    fixed = datetime(2025, 6, 1, 12, 0, 0)
    with freeze_time(fixed) as frozen:
        yield frozen
