from django.contrib.auth.hashers import PBKDF2PasswordHasher


class PrototypePasswordHasher(PBKDF2PasswordHasher):
    iterations = 50_000
