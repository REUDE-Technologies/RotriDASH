"""
auth_middleware.py
──────────────────
FastAPI dependency that decodes the NestJS-issued JWT and returns
a lightweight CurrentUser object.  Use get_current_user as a Depends()
on any route you want to protect, or use the role-guard helpers.
"""

from __future__ import annotations

import os
from functools import lru_cache
from typing import List, Optional

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

# Must match the NestJS secret (jwt.strategy.ts)
JWT_SECRET = os.getenv("JWT_SECRET", "secretKey")
JWT_ALGORITHM = "HS256"

bearer_scheme = HTTPBearer(auto_error=False)


class CurrentUser:
    """Decoded JWT payload exposed to route handlers."""

    def __init__(self, payload: dict):
        self.id: str = payload.get("sub", "")
        self.email: str = payload.get("email", "")
        self.role: str = payload.get("role", "viewer")
        # organization_id is injected into the token by NestJS auth.service
        self.organization_id: Optional[str] = payload.get("organization_id")

    @property
    def is_super_admin(self) -> bool:
        return self.role == "super_admin"

    @property
    def is_org_admin(self) -> bool:
        return self.role == "org_admin"

    @property
    def is_admin(self) -> bool:
        return self.role in ("super_admin", "org_admin")


def _decode(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
) -> CurrentUser:
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return CurrentUser(_decode(credentials.credentials))


def require_roles(*roles: str):
    """Factory: returns a FastAPI dependency that enforces one of the given roles."""

    def _guard(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        if user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Requires one of roles: {roles}. Your role: {user.role}",
            )
        return user

    return _guard


# Convenience guards
require_super_admin = require_roles("super_admin")
require_admin = require_roles("super_admin", "org_admin")
