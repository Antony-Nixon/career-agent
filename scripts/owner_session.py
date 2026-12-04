"""Bootstrap one Career Agent deployment or issue a replacement owner session."""
from __future__ import annotations

import argparse
from datetime import datetime, timedelta, timezone
from getpass import getpass
from hashlib import sha256
import json
import os
import re
import secrets
import subprocess
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from uuid import uuid4


def owner_id(value: str) -> str:
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,62}", value):
        raise argparse.ArgumentTypeError("Use 2–63 lowercase ASCII letters, digits, or hyphens.")
    return value


def bootstrap(base: str, tenant: str, user: str) -> str:
    site = urlsplit(base)
    if site.scheme != "https" or not site.hostname or site.username or site.password or site.path not in ("", "/") or site.query or site.fragment:
        raise SystemExit("Supply your Worker HTTPS origin, with no path, auth, query, or fragment.")
    payload = dict(
        email=getpass("Owner email (stored in your database): "),
        bootstrap_token=getpass("Bootstrap secret: "),
        tenant_id=tenant,
        user_id=user,
    )
    request = Request(
        base.rstrip("/") + "/api/bootstrap",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urlopen(request, timeout=20) as response:
            return json.load(response)["session_token"]
    except HTTPError as error:
        raise SystemExit(f"Bootstrap failed (HTTP {error.code}). Check the Worker origin, secret, and whether an owner already exists.") from None


def renew(database: str, tenant: str, user: str) -> str:
    if not re.fullmatch(r"[a-zA-Z0-9_-]{1,64}", database):
        raise SystemExit("Use the database name from your Wrangler configuration.")
    token = secrets.token_hex(32)
    digest = sha256(token.encode()).hexdigest()
    now = datetime.now(timezone.utc)
    expires = now + timedelta(days=7)
    sql = (
        "INSERT INTO sessions(session_id, user_id, tenant_id, token_hash, created_at, expires_at) "
        f"VALUES ('{uuid4()}', (SELECT user_id FROM users WHERE tenant_id='{tenant}' AND user_id='{user}'), "
        f"'{tenant}', '{digest}', '{now.isoformat()}', '{expires.isoformat()}')"
    )
    npx = "npx.cmd" if os.name == "nt" else "npx"
    subprocess.run([npx, "wrangler@4", "d1", "execute", database, "--remote", "--command", sql], check=True)
    return token


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    subcommands = parser.add_subparsers(dest="action", required=True)
    setup = subcommands.add_parser("bootstrap")
    setup.add_argument("url")
    replacement = subcommands.add_parser("renew")
    replacement.add_argument("database")
    for command in (setup, replacement):
        command.add_argument("--tenant", default="owner-tenant", type=owner_id)
        command.add_argument("--user", default="owner-user", type=owner_id)
    args = parser.parse_args()
    token = bootstrap(args.url, args.tenant, args.user) if args.action == "bootstrap" else renew(args.database, args.tenant, args.user)
    print("Private session token (valid for seven days). Keep it in your password manager.")
    print(token)


if __name__ == "__main__":
    main()
