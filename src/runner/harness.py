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


_MAX_STEPS = 400


class _TooManySteps(BaseException):
    pass


def _show(value):
    """A short, readable form of a value."""
    try:
        cls = type(value)
        if cls.__module__ == "__main__" and cls.__repr__ is object.__repr__:
            text = cls.__name__ + "(" + ", ".join(f"{k}={v!r}" for k, v in vars(value).items()) + ")"
        else:
            text = repr(value)
    except BaseException:
        text = "?"
    return text if len(text) <= 80 else text[:77] + "..."


def _visible(frame):
    skip = (type(sys), type(_show), type)
    return [[k, _show(v)] for k, v in list(frame.f_locals.items())
            if not k.startswith(("__", ".")) and k != "input" and not isinstance(v, skip)]


def trace_user_code(code):
    """Run code and record the state before every line. Returns JSON."""
    ns = {"__name__": "__main__", "input": _no_input}
    steps = []
    result = {"steps": steps, "error": None, "kind": None, "line": None, "cut": False}
    out = _Out()

    def note(frame, line, returned=None):
        if len(steps) >= _MAX_STEPS:
            raise _TooManySteps()
        names = []
        f = frame
        while f is not None:
            if f.f_code.co_filename == "main.py" and f.f_code.co_name != "<module>":
                names.append(f.f_code.co_name)
            f = f.f_back
        steps.append({"line": line, "vars": _visible(frame), "out": out.text(), "calls": names[::-1], "returned": returned})

    def trace(frame, event, arg):
        if frame.f_code.co_filename != "main.py":
            return None
        if event == "line":
            note(frame, frame.f_lineno)
        elif event == "return" and frame.f_code.co_name != "<module>" and arg is not None:
            note(frame, frame.f_lineno, _show(arg))
        return trace

    old = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = out
    try:
        program = compile(code, "main.py", "exec")
        sys.settrace(trace)
        try:
            exec(program, ns)
        finally:
            sys.settrace(None)
    except SystemExit:
        pass
    except (_TooManySteps, _TooMuchOutput):
        result["cut"] = True
    except BaseException as e:
        msg = e.msg if isinstance(e, SyntaxError) else str(e)
        result.update(kind=type(e).__name__, error=msg, line=_line_of(e))
    finally:
        sys.stdout, sys.stderr = old
    end = [[k, _show(v)] for k, v in ns.items()
           if not k.startswith("__") and k != "input" and not isinstance(v, (type(sys), type(_show), type))]
    if not result["cut"]:
        steps.append({"line": None, "vars": end, "out": out.text(), "calls": [], "returned": None})
    return json.dumps(result)
