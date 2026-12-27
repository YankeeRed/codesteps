import io, json, sys, traceback

_LIMIT = 20000


class _TooMuchOutput(BaseException):
    pass


class _Out(io.TextIOBase):
    def __init__(self):
        self.parts = []
        self.size = 0

    def write(self, s):
        self.parts.append(s)
        self.size += len(s)
        if self.size > _LIMIT:
            raise _TooMuchOutput()
        return len(s)

    def text(self):
        return "".join(self.parts)[:_LIMIT]


def _no_input(*_):
    raise RuntimeError("input() is not available here. Put the value in a variable instead.")


def _line_of(e):
    if isinstance(e, SyntaxError):
        return e.lineno
    lines = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == "main.py"]
    return lines[-1] if lines else None


def run_user_code(code, check=None):
    """Run learner code, then optional checks in the same namespace. Returns JSON."""
    ns = {"__name__": "__main__", "input": _no_input}
    result = {"out": "", "error": None, "kind": None, "line": None, "failed": None}
    out = _Out()
    old = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = out
    try:
        try:
            exec(compile(code, "main.py", "exec"), ns)
        except SystemExit:
            pass
        except _TooMuchOutput:
            result.update(kind="Output", error="Too much output. Is there a loop that never ends?")
        except BaseException as e:
            msg = e.msg if isinstance(e, SyntaxError) else str(e)
            result.update(kind=type(e).__name__, error=msg, line=_line_of(e))
        result["out"] = out.text()
        if check and not result["kind"]:
            sys.stdout = sys.stderr = _Out()
            try:
                exec(compile(check, "check.py", "exec"), ns)
            except AssertionError as e:
                result["failed"] = str(e)
            except BaseException as e:
                result["failed"] = f"Your code raised {type(e).__name__} when tested: {e}"
    finally:
        sys.stdout, sys.stderr = old
    return json.dumps(result)
