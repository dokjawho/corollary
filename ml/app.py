#!/usr/bin/env python3
"""
Corollary ML engine. Two ways to run it (same code, same results):
  1. HTTP daemon  : python3 ml/app.py --server --port 5001      (fast, what the backend tries first)
  2. CLI one-shot : echo '{...}' | python3 ml/app.py --generate -  (backend falls back to this)
The daemon binds to 127.0.0.1 only. It is meant to be called by the Node backend, never by browsers.
"""

import sys
import json
import argparse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from engine.recommender import RoadmapRecommender
from engine.validator import ResourceValidator

MAX_BODY = 5 * 1024 * 1024  # 5 MB

recommender = RoadmapRecommender()
validator = ResourceValidator()


def run_generate(data):
    return recommender.generate_roadmap(
        chapters=data.get("chapters", []),
        subtopics=data.get("subtopics", []),
        chapter_subtopics=data.get("chapter_subtopics", []),
        resources=data.get("resources", []),
        subtopic_resources=data.get("subtopic_resources", []),
        quiz_answers=data.get("quiz_answers", {}),
    )


class MLRequestHandler(BaseHTTPRequestHandler):
    def _send(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/health":
            self._send(200, {"status": "healthy", "service": "corollary-ml"})
        else:
            self._send(404, {"error": "Not Found"})

    def do_POST(self):
        length = int(self.headers.get("Content-Length") or 0)
        if length > MAX_BODY:
            return self._send(413, {"success": False, "error": "Payload too large"})
        try:
            payload = json.loads(self.rfile.read(length).decode("utf-8")) if length else {}
        except Exception:
            return self._send(400, {"success": False, "error": "Invalid JSON"})

        try:
            if self.path == "/generate-roadmap":
                self._send(200, {"success": True, "roadmap_items": run_generate(payload)})
            elif self.path == "/validate-submission":
                result = validator.validate_submission(payload.get("submission", {}))
                self._send(200, {"success": True, **result})
            else:
                self._send(404, {"error": "Endpoint not found"})
        except Exception as e:
            sys.stderr.write(f"[ML-ENGINE] {self.path} failed: {type(e).__name__}: {e}\n")
            self._send(500, {"success": False, "error": "ML engine error"})

    def log_message(self, fmt, *args):
        sys.stderr.write(f"[ML-ENGINE] {self.address_string()} - {fmt % args}\n")


def run_server(host, port):
    httpd = ThreadingHTTPServer((host, port), MLRequestHandler)
    print(f"Corollary ML engine listening on {host}:{port}", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down ML engine.")
        httpd.server_close()


def read_arg(value):
    """'-' reads JSON from stdin (no argv size limit), '{...}' is inline JSON, anything else is a file path."""
    if value == "-":
        return json.load(sys.stdin)
    if value.lstrip().startswith("{"):
        return json.loads(value)
    with open(value, "r") as f:
        return json.load(f)


def main():
    parser = argparse.ArgumentParser(description="Corollary ML Engine")
    parser.add_argument("--server", action="store_true", help="Run the HTTP daemon")
    parser.add_argument("--host", default="127.0.0.1", help="Bind address (default 127.0.0.1)")
    parser.add_argument("--port", type=int, default=5001)
    parser.add_argument("--generate", type=str, help="Roadmap input: '-' for stdin, JSON string, or file path")
    parser.add_argument("--validate", type=str, help="Submission input: '-' for stdin, JSON string, or file path")
    args = parser.parse_args()

    try:
        if args.generate:
            print(json.dumps({"success": True, "roadmap_items": run_generate(read_arg(args.generate))}))
        elif args.validate:
            print(json.dumps({"success": True, **validator.validate_submission(read_arg(args.validate))}))
        else:
            run_server(args.host, args.port)
    except Exception as e:
        print(json.dumps({"success": False, "error": f"{type(e).__name__}: {e}"}), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
