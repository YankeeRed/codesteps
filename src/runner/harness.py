import ast, io, json, operator, random, sys, time, traceback

_LIMIT = 20000
_random = dict(vars(random))


class _TooMuchOutput(BaseException):
    pass


class _NeedInput(BaseException):
    """The program asked a question that has no answer yet."""


class _Out(io.TextIOBase):
    def __init__(self):
        self.parts = []
        self.plain = []  # the same without what the learner typed, for checking
        self.size = 0
        self.ask = None  # the open question; nothing after it counts

    def write(self, s, typed=False):
        if self.ask is not None:
            return len(s)
        self.parts.append(s)
        self.plain.append("\n" if typed else s)
        self.size += len(s)
        if self.size > _LIMIT:
            raise _TooMuchOutput()
        return len(s)

    def text(self):
        return "".join(self.parts)[:_LIMIT]


def _begin(out, opts):
    """A fresh namespace. The program is replayed from the start for every new answer, so chance has to repeat too."""
    waiting = list(opts.get("inputs") or [])

    def ask(prompt=""):
        out.write(str(prompt))
        if not waiting:
            if out.ask is None:
                out.ask = str(prompt)
            raise _NeedInput()
        answer = str(waiting.pop(0))
        out.write(answer + "\n", typed=True)
        return answer

    # Undo whatever an earlier run changed in the module.
    vars(random).clear()
    vars(random).update(_random)
    random.seed(opts.get("seed"))
    time.sleep = lambda s: None  # pauses would be repeated on every replay
    ns = {"__name__": "__main__", "input": ask}
    if opts.get("setup"):
        exec(opts["setup"], {})
    return ns


def _compile(code):
    program = compile(code, "main.py", "exec")
    tree = ast.parse(code, "main.py")
    bare = [n for n in ast.walk(tree) if isinstance(n, ast.ExceptHandler) and n.type is None]
    if not bare:
        return program
    # A bare except must not swallow the signal that an answer is needed.
    for n in bare:
        n.type = ast.copy_location(ast.Name("Exception", ast.Load()), n)
    return compile(tree, "main.py", "exec")


def _line_of(e):
    if isinstance(e, SyntaxError):
        return e.lineno
    lines = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == "main.py"]
    return lines[-1] if lines else None


def run_user_code(code, check=None, opts=None):
    """Run learner code, then optional checks in the same namespace. Returns JSON."""
    result = {"out": "", "error": None, "kind": None, "line": None, "failed": None, "advice": None, "ask": None, "plain": ""}
    out = _Out()
    ns = _begin(out, json.loads(opts or "{}"))
    old = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = out
    try:
        try:
            exec(_compile(code), ns)
        except (SystemExit, _NeedInput):
            pass
        except _TooMuchOutput:
            result.update(kind="Output", error="Too much output. Is there a loop that never ends?")
        except BaseException as e:
            msg = e.msg if isinstance(e, SyntaxError) else str(e)
            result.update(kind=type(e).__name__, error=msg, line=_line_of(e), advice=advise(code, e, _line_of(e)))
        result["out"] = out.text()
        result["plain"] = "".join(out.plain)[:_LIMIT]
        result["ask"] = out.ask
        if check and not result["kind"] and out.ask is None:
            sys.stdout = sys.stderr = _Out()
            try:
                exec(compile(check, "check.py", "exec"), ns)
            except AssertionError as e:
                result["failed"] = str(e)
            except _NeedInput:
                result["failed"] = "Your program asked for input again while it was being tested."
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


# Plain-language explanations for stepping through code. A line is explained before it runs, so
# values are worked out separately, and only when that is cheap and cannot change anything.

_PLAIN = (int, float, str, bool, type(None), list, tuple, dict, set, range)
_PURE = {"len": len, "int": int, "str": str, "float": float, "abs": abs, "round": round,
         "min": min, "max": max, "sum": sum, "sorted": sorted, "range": range}
_BIN = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
        ast.FloorDiv: operator.floordiv, ast.Mod: operator.mod, ast.Pow: operator.pow,
        ast.BitAnd: operator.and_, ast.BitOr: operator.or_}
_CMP = {ast.Eq: operator.eq, ast.NotEq: operator.ne, ast.Lt: operator.lt, ast.LtE: operator.le,
        ast.Gt: operator.gt, ast.GtE: operator.ge, ast.Is: operator.is_, ast.IsNot: operator.is_not,
        ast.In: lambda a, b: a in b, ast.NotIn: lambda a, b: a not in b}


_source = ""


def _src(node):
    """The learner's own text for a piece of code, on one line."""
    return " ".join((ast.get_source_segment(_source, node) or ast.unparse(node)).split("\n"))


class _Unknown(Exception):
    pass


def _plain(value, depth=2):
    if type(value) not in _PLAIN:
        raise _Unknown()
    if type(value) in (int, float) and abs(value) > 10**30 or type(value) is str and len(value) > 1000:
        raise _Unknown()
    if type(value) in (list, tuple, dict, set):
        if len(value) > 200 or depth == 0:
            raise _Unknown()
        for item in value:
            _plain(item, depth - 1)
        if type(value) is dict:
            for item in value.values():
                _plain(item, depth - 1)
    return value


def _peek(node, frame):
    """The value of a simple expression, or _Unknown."""
    see = lambda n: _peek(n, frame)
    if isinstance(node, ast.Constant):
        return _plain(node.value)
    if isinstance(node, ast.Name):
        for scope in (frame.f_locals, frame.f_globals):
            if node.id in scope:
                return _plain(scope[node.id])
        raise _Unknown()
    if isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name):
        owner = frame.f_locals.get(node.value.id, frame.f_globals.get(node.value.id))
        if type(owner).__module__ == "__main__" and node.attr in getattr(owner, "__dict__", {}):
            return _plain(owner.__dict__[node.attr])
        raise _Unknown()
    if isinstance(node, ast.BinOp) and type(node.op) in _BIN:
        a, b = see(node.left), see(node.right)
        if isinstance(node.op, ast.Pow) and not (type(a) in (int, float) and type(b) is int and abs(a) < 1000 and abs(b) < 20):
            raise _Unknown()
        if isinstance(node.op, ast.Mult) and not all(type(x) in (int, float, bool) for x in (a, b)) and max(x for x in (a, b) if type(x) in (int, bool)) > 200:
            raise _Unknown()
        return _plain(_BIN[type(node.op)](a, b))
    if isinstance(node, ast.UnaryOp):
        v = see(node.operand)
        return (not v) if isinstance(node.op, ast.Not) else -v if isinstance(node.op, ast.USub) else +v
    if isinstance(node, ast.BoolOp):
        for part in node.values:
            v = see(part)
            if bool(v) != isinstance(node.op, ast.And):
                break
        return v
    if isinstance(node, ast.Compare):
        a = see(node.left)
        for op, right in zip(node.ops, node.comparators):
            b = see(right)
            if not _CMP[type(op)](a, b):
                return False
            a = b
        return True
    if isinstance(node, ast.IfExp):
        return see(node.body if see(node.test) else node.orelse)
    if isinstance(node, (ast.List, ast.Tuple)):
        items = [see(x) for x in node.elts]
        return _plain(items if isinstance(node, ast.List) else tuple(items))
    if isinstance(node, ast.Dict) and None not in node.keys:
        return _plain({see(k): see(v) for k, v in zip(node.keys, node.values)})
    if isinstance(node, ast.Subscript):
        if isinstance(node.slice, ast.Slice):
            index = slice(*[see(x) if x else None for x in (node.slice.lower, node.slice.upper, node.slice.step)])
        else:
            index = see(node.slice)
        return _plain(see(node.value)[index])
    if isinstance(node, ast.JoinedStr):
        text = ""
        for part in node.values:
            if isinstance(part, ast.Constant):
                text += part.value
            elif part.format_spec is None and part.conversion == -1:
                text += str(see(part.value))
            else:
                raise _Unknown()
        return _plain(text)
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in _PURE and not node.keywords:
        if node.func.id not in frame.f_locals and node.func.id not in frame.f_globals:
            args = [see(a) for a in node.args]
            if any(type(a) is range and len(a) > 1000 for a in args):
                raise _Unknown()
            return _plain(_PURE[node.func.id](*args))
    raise _Unknown()


def _tick(text):
    return "`" + str(text).replace("`", "'").replace("\n", " ") + "`"


def _list(parts):
    return parts[0] if len(parts) == 1 else ", ".join(parts[:-1]) + " and " + parts[-1]


def _names(node, frame):
    """'`a` is 1 and `b` is 2' for the variables an expression uses."""
    said = []
    for n in ast.walk(node):
        if isinstance(n, (ast.Name, ast.Attribute)) and isinstance(n.ctx, ast.Load) and _src(n) not in [s[0] for s in said]:
            try:
                said.append((_src(n), _peek(n, frame)))
            except Exception:
                pass
    return _list([f"{_tick(k)} is {_tick(_show(v))}" for k, v in said[:3]]) if said else ""


def _work(node, frame):
    """(value, sentence that works it out). The sentence is empty for a plain value."""
    value = _peek(node, frame)
    if isinstance(node, ast.Constant):
        return value, ""
    names = _names(node, frame)
    if isinstance(node, (ast.Name, ast.Attribute)):
        return value, names + ". "
    if isinstance(node, (ast.List, ast.Tuple)) and not names:
        return value, ""
    result = f"{_tick(_src(node))} is {_tick(_show(value))}. "
    return value, f"{names}, so {result}" if names else result


def _say_print(call, frame):
    if not call.args:
        return "Print an empty line."
    if any(isinstance(a, ast.Starred) for a in call.args):
        raise _Unknown()
    known = [_work(a, frame) for a in call.args]
    shown = _tick(" ".join(str(v) for v, _ in known))
    return "".join(w for _, w in known) + f"`print` shows {shown} on the screen."


def _say_call(call, frame):
    f = call.func
    if isinstance(f, ast.Name) and f.id == "print":
        try:
            return _say_print(call, frame)
        except Exception:
            inside = _list([_tick(_src(a)) for a in call.args]) if call.args else "it"
            return f"Work out {inside} first. Then `print` shows the result on the screen."
    if isinstance(f, ast.Attribute) and f.attr == "append" and len(call.args) == 1:
        try:
            value, how = _work(call.args[0], frame)
            return f"{how}Add {_tick(_show(value))} to the end of {_tick(_src(f.value))}."
        except Exception:
            pass
    return f"Call {_tick(_src(f) + '()')} and let it do its work."


def _asks(node):
    """The input() call inside a line, if there is one."""
    found = [n for n in ast.walk(node) if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "input"]
    return found[0] if found else None


def _say_input(node, frame):
    call, src = _asks(node), _src
    try:
        prompt = f"Show {_tick(_peek(call.args[0], frame))} and wait" if call.args else "Wait"
    except Exception:
        prompt = "Show the question and wait"
    said = prompt + " for you to type an answer. "
    if isinstance(node, ast.Assign):
        to = _tick(" = ".join(src(t) for t in node.targets))
        if node.value is call:
            return said + f"Then store what you typed in {to}. It is always text."
        outer = node.value.func.id if isinstance(node.value, ast.Call) and isinstance(node.value.func, ast.Name) else None
        if outer in ("int", "float"):
            return said + f"`{outer}()` turns that text into a number, which is stored in {to}."
        return said + f"Then work out the rest of the line and store the result in {to}."
    return said + "Then the rest of the line uses what you typed."


def _explain(node, frame):
    src = _src
    if isinstance(node, (ast.Assign, ast.AugAssign, ast.Expr, ast.Return)) and _asks(node):
        return _say_input(node, frame)
    if isinstance(node, ast.Assign):
        to = _tick(" = ".join(src(t) for t in node.targets))
        try:
            value, how = _work(node.value, frame)
            return f"{how}Store {_tick(_show(value))} in {to}."
        except Exception:
            return f"Work out the right side, {_tick(src(node.value))}. Then store the result in {to}."
    if isinstance(node, ast.AugAssign):
        try:
            old = _peek(node.target, frame)
            new = _BIN[type(node.op)](_plain(old if not isinstance(old, list) else list(old)), _peek(node.value, frame))
            extra = _names(node.value, frame)
            return f"{_tick(src(node.target))} is {_tick(_show(old))}{' and ' + extra if extra else ''}. After this line, {_tick(src(node.target))} is {_tick(_show(_plain(new)))}."
        except Exception:
            return f"Update {_tick(src(node.target))}, starting from the value it has now."
    if isinstance(node, (ast.If, ast.While)):
        loop = isinstance(node, ast.While)
        if isinstance(node.test, ast.Constant) and loop:
            return "This loop has no end of its own. It goes round until something stops it."
        try:
            yes = bool(_peek(node.test, frame))
            names = _names(node.test, frame)
            answer = f"Is {_tick(src(node.test))} true? {names + ', so ' if names else ''}{'yes' if yes else 'no'}. "
            answer = answer.replace("? yes", "? Yes").replace("? no", "? No")
            if loop:
                return answer + ("Go through the loop." if yes else "The loop is over.")
            return answer + ("Run the indented lines below." if yes else "Skip the indented lines." )
        except Exception:
            return f"Check {_tick(src(node.test))}. If it is true, " + ("go through the loop." if loop else "run the indented lines.")
    if isinstance(node, ast.For):
        return f"Take the next item from {_tick(src(node.iter))} and call it {_tick(src(node.target))}. If there are none left, the loop is over."
    if isinstance(node, ast.Return):
        if node.value is None:
            return "Leave the function here."
        try:
            value, how = _work(node.value, frame)
            return f"{how}Hand {_tick(_show(value))} back to where the function was called."
        except Exception:
            return f"Work out {_tick(src(node.value))} and hand the result back to where the function was called."
    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
        return f"Remember the function {_tick(node.name + '()')} for later. The lines inside it only run when it is called."
    if isinstance(node, ast.ClassDef):
        return f"Set up the class {_tick(node.name)}, a blueprint for making objects."
    if isinstance(node, (ast.Import, ast.ImportFrom)):
        return f"Bring in {_list([_tick(a.asname or a.name) for a in node.names])}, so we can use it below."
    if isinstance(node, ast.Try):
        return "Try the lines below. If one of them fails, jump to `except` instead of stopping."
    if isinstance(node, ast.ExceptHandler):
        return f"Something went wrong. Is it a {_tick(src(node.type))}? If so, deal with it here." if node.type else "Something went wrong. Deal with it here."
    if isinstance(node, ast.Raise):
        return "Stop here and report an error."
    if isinstance(node, ast.Break):
        return "Leave the loop right now."
    if isinstance(node, ast.Continue):
        return "Skip the rest of this round and go on with the next one."
    if isinstance(node, ast.Pass):
        return "Do nothing. `pass` only fills the space."
    if isinstance(node, ast.Global):
        return f"Use the outer {_list([_tick(n) for n in node.names])} instead of making a new one here."
    if isinstance(node, ast.Delete):
        return f"Remove {_list([_tick(src(t)) for t in node.targets])}."
    if isinstance(node, ast.Expr):
        if isinstance(node.value, ast.Yield) and node.value.value is not None:
            try:
                value, how = _work(node.value.value, frame)
                return f"{how}Hand out {_tick(_show(value))} and pause here until the next value is needed."
            except Exception:
                return "Hand out a value and pause here until the next one is needed."
        if isinstance(node.value, ast.Call):
            return _say_call(node.value, frame)
        try:
            how = _work(node.value, frame)[1]
        except Exception:
            how = f"Work out {_tick(src(node.value))}. "
        return how + "The result is not stored or returned, so it is lost."
    return "Run this line."


def _by_line(tree):
    """Line number -> the statement that starts there (the first one, if several share a line)."""
    found = {}
    for node in ast.walk(tree):
        if isinstance(node, (ast.stmt, ast.ExceptHandler)):
            found.setdefault(node.lineno, node)
            for d in getattr(node, "decorator_list", []):
                found.setdefault(d.lineno, node)
    return found


def _describe(nodes, line, frame):
    node = nodes.get(line)
    if node is None or frame.f_code.co_name.startswith("<") and frame.f_code.co_name != "<module>":
        return "Work out the next value."
    try:
        return _explain(node, frame)
    except Exception:
        return "Run this line."


def trace_user_code(code, opts=None):
    """Run code and record the state before every line. Returns JSON."""
    global _source
    _source = code
    count = 0
    steps = []
    result = {"steps": steps, "error": None, "kind": None, "line": None, "cut": False, "advice": None, "ask": None}
    out = _Out()
    ns = _begin(out, json.loads(opts or "{}"))
    nodes = {}

    def note(frame, line, returned=None):
        nonlocal count
        count += 1
        if count > _MAX_STEPS:
            raise _TooManySteps()
        names = []
        f = frame
        while f is not None:
            if f.f_code.co_filename == "main.py" and f.f_code.co_name != "<module>":
                names.append(f.f_code.co_name)
            f = f.f_back
        step = {"line": line, "vars": _visible(frame), "out": out.text(), "calls": names[::-1], "returned": returned,
                "say": "" if returned is not None else _describe(nodes, line, frame)}
        # A one-line loop such as a comprehension reports the same line again and again.
        if not steps or step != steps[-1]:
            steps.append(step)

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
        program = _compile(code)
        nodes.update(_by_line(ast.parse(code)))
        sys.settrace(trace)
        try:
            exec(program, ns)
        finally:
            sys.settrace(None)
    except (SystemExit, _NeedInput):
        result["ask"] = out.ask
    except (_TooManySteps, _TooMuchOutput):
        result["cut"] = True
    except BaseException as e:
        msg = e.msg if isinstance(e, SyntaxError) else str(e)
        result.update(kind=type(e).__name__, error=msg, line=_line_of(e), advice=advise(code, e, _line_of(e)))
    finally:
        sys.stdout, sys.stderr = old
    end = [[k, _show(v)] for k, v in ns.items()
           if not k.startswith("__") and k != "input" and not isinstance(v, (type(sys), type(_show), type))]
    if not result["cut"]:
        steps.append({"line": None, "vars": end, "out": out.text(), "calls": [], "returned": None, "say": ""})
    return json.dumps(result)
