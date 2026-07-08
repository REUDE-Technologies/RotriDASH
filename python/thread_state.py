import threading
import logging

class SessionState(threading.local):
    def __init__(self):
        self.store = {}

    def __getattr__(self, key):
        return self.store.get(key)
    
    def __setattr__(self, key, value):
        if key == "store":
            super().__setattr__(key, value)
        else:
            self.store[key] = value

    def __contains__(self, key):
        return key in self.store

    def get(self, key, default=None):
        return self.store.get(key, default)

    def pop(self, key, default=None):
        return self.store.pop(key, default)

    def items(self):
        return self.store.items()

    def keys(self):
        return self.store.keys()

class StShim:
    def __init__(self):
        self.session_state = SessionState()

    def error(self, msg):
        logging.error(msg)
        
    def warning(self, msg):
        logging.warning(msg)

    def success(self, msg):
        logging.info(msg)

    def info(self, msg):
        logging.info(msg)

    def write(self, *args, **kwargs):
        pass

    def code(self, *args, **kwargs):
        pass
        
    def expander(self, *args, **kwargs):
        class DummyContext:
            def __enter__(self): pass
            def __exit__(self, *a): pass
        return DummyContext()

st = StShim()
