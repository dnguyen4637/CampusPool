"""Django settings for the Campus Pool prototype.

There is deliberately no database. Apartments, groups, and students are dummy
data in api/dummy_data.py, and whatever a visitor changes is stored in their own
signed session cookie (see api/views.py).
"""

import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIST = BASE_DIR.parent / "frontend" / "dist"

DEBUG = os.environ.get("DJANGO_DEBUG", "1") == "1"

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "")
if not SECRET_KEY:
    if not DEBUG:
        raise ImproperlyConfigured("Set DJANGO_SECRET_KEY when DJANGO_DEBUG is 0.")
    SECRET_KEY = "local-development-only"

ALLOWED_HOSTS = os.environ.get("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")

INSTALLED_APPS = ["api"]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
]

ROOT_URLCONF = "campuspool.urls"
WSGI_APPLICATION = "campuspool.wsgi.application"

DATABASES = {}

SESSION_ENGINE = "django.contrib.sessions.backends.signed_cookies"

# Only accounts made on the Sign Up screen have a hashed password, and free hosting
# has very little CPU, so use far fewer rounds than Django's default.
PASSWORD_HASHERS = ["api.hashers.PrototypePasswordHasher"]

# Serves the built React app, including /assets and /images.
if FRONTEND_DIST.exists():
    WHITENOISE_ROOT = FRONTEND_DIST

if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    # Without this, Django only emails server errors to admins, so they'd never
    # show up in the host's logs.
    LOGGING = {
        "version": 1,
        "disable_existing_loggers": False,
        "handlers": {"console": {"class": "logging.StreamHandler"}},
        "root": {"handlers": ["console"], "level": "WARNING"},
    }

USE_TZ = True
TIME_ZONE = "America/New_York"
