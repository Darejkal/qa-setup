from hashlib import md5


def hash_string(text: str, prefix: str = ""):
    return str(prefix) + md5(str(text).encode()).hexdigest()
