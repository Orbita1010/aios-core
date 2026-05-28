import json
from functools import wraps
from typing import Callable, Any
import time

# Simple in-memory cache for testing
cache_store = {}

def cache(ttl: int = 60):
    def decorator(func: Callable):
        @wraps(func)
        def wrapper(*args, **kwargs):
            cache_key = f"{func.__name__}:{args}:{kwargs}"
            if cache_key in cache_store:
                cached_time, cached_data = cache_store[cache_key]
                if time.time() - cached_time < ttl:
                    return json.loads(cached_data)
            
            result = func(*args, **kwargs)
            cache_store[cache_key] = (time.time(), json.dumps(result))
            return result
        return wrapper
    return decorator
