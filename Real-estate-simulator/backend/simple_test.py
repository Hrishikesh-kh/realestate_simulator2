import sys
print("Python version:", sys.version)
print("Python executable:", sys.executable)

try:
    import http.server
    import socketserver
    print("HTTP server modules available")
except ImportError as e:
    print("HTTP server modules not available:", e)

print("Basic Python functionality working") 