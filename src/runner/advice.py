# Works out what a beginner most likely got wrong. For code Python cannot read, it tries small
# corrections and only suggests one that Python accepts. Loaded after harness.py.
import difflib, re

_Q = "\"'"
_COMMON = ["print", "len", "range", "int", "str", "float", "bool", "list", "dict", "set", "tuple", "sum", "min", "max", "sorted", "round",
           "abs", "enumerate", "zip", "type", "isinstance", "next", "reversed", "super", "True", "False", "None"]
_BLOCK = r"(if|elif|else|for|while|def|class|try|except|finally|with)\b"


def _candidates(line, prev):
    """Yields (corrected line, what was wrong)."""
    pad, text = line[:len(line) - len(line.lstrip())], line.strip()
    out = lambda t, why: (pad + t, why)

    curly = text.translate(str.maketrans({"“": '"', "”": '"', "„": '"', "‘": "'", "’": "'"}))
    if curly != text:
        yield out(curly, "Your keyboard put in curly quotes. Python only understands straight ones: `\"`.")
    m = re.match(r"(If|Elif|Else|For|While|Def|Class|Return|Print|Import|From|Try|Except)\b", text)
    if m:
        yield out(m[0].lower() + text[m.end():], f"Capital letters matter. Write `{m[0].lower()}`, not `{m[0]}`.")
    if re.match(r"else\s+if\b", text):
        yield out(re.sub(r"^else\s+if", "elif", text), "In Python, \"else if\" is one word: `elif`.")
    for wrong, right, why in [("=>", ">=", "The equals sign comes second: `>=`."), ("=<", "<=", "The equals sign comes second: `<=`."),
                              ("=!", "!=", "\"Not equal\" is written `!=`."), ("&&", "and", "Python uses the word `and`."), ("||", "or", "Python uses the word `or`.")]:
        if wrong in text:
            yield out(text.replace(wrong, right), why)
    m = re.fullmatch(r"(\w+)\s*(\+\+|--)", text)
    if m:
        yield out(f"{m[1]} {m[2][0]}= 1", f"Python has no `{m[2]}`. Use `{m[2][0]}= 1`.")

    # f-strings
    m = re.search(r"\bf\s*(\{.*)", text)
    if m and not re.search(r"\bf[\"']", text):
        inner, tail = m[1], ""
        if inner.endswith(")") and text[:m.start()].count("(") > 0:
            inner, tail = inner[:-1], ")"
        inner = inner.strip().strip(_Q)
        yield out(text[:m.start()] + f'f"{inner}"' + tail, "An f-string needs quotes. After the `f` comes a quote, then your text with the `{braces}`, then a closing quote.")
    if re.search(r"\bf\s+[\"']", text):
        yield out(re.sub(r"\bf\s+([\"'])", r"f\1", text), "There must be no space between the `f` and the quote.")
    if re.search(r"\bf[\"']", text):
        yield out(re.sub(r"\{(\w+)(?![\w}\[(.:+*/%-])", r"{\1}", text), "Every opening brace `{` needs a closing one `}`.")

    # Quotes
    for q in _Q:
        if text.count(q) % 2:
            why = f"The text has a quote on only one side. It needs `{q}` before and after."
            for tail in ("):", ")", ":"):
                if text.endswith(tail):
                    yield out(text[:-len(tail)] + q + tail, why)
            yield out(text + q, why)
            yield out(text + q + ")", why + " The bracket also has to be closed.")
            if "(" in text:
                yield out(text.replace("(", "(" + q, 1), why)
            m = re.match(r"(\w+\s*=\s*)(.*)", text)
            if m:
                yield out(m[1] + q + m[2], why)

    # Colons and comparisons
    if re.match(_BLOCK, text) and not text.endswith(":"):
        yield out(text.rstrip(";,.") + ":", f"A line that starts with `{re.match(_BLOCK, text)[0]}` ends with a colon.")
    if re.match(r"(if|elif|while)\b", text):
        yield out(re.sub(r"(?<![=!<>])=(?!=)", "==", text), "One `=` stores a value. To compare two values, use `==`.")

    m = re.fullmatch(r"print\((.*\S)\s*(?<![=!<>])=(?!=)\s*(\S.*)\)", text)
    if m and not re.fullmatch(r".*\b(sep|end)", m[1]):
        yield out(f"print({m[1]} == {m[2]})", "One `=` stores a value. To compare two values, use `==`.")

    # Comprehensions
    m = re.search(r"\[if (.+?) (\w+) (for .+? in [^\]]+)\]", text)
    if m:
        yield out(text[:m.start()] + f"[{m[2]} {m[3]} if {m[1]}]" + text[m.end():], "In a comprehension, the `if` that filters goes at the end.")
    m = re.search(r"\[(.+?) (for .+? in .+?) if (.+?) else ([^\]]+)\]", text)
    if m:
        yield out(text[:m.start()] + f"[{m[1]} if {m[3]} else {m[4]} {m[2]}]" + text[m.end():], "With an `else` you are choosing a value, so that part goes in front of the `for`.")

    m = re.search(r"\[(.+?) if (.+?) (for .+? in [^\]]+)\]", text)
    if m and " else " not in m[2]:
        yield out(text[:m.start()] + f"[{m[1]} {m[3]} if {m[2]}]" + text[m.end():], "In a comprehension, the `if` that filters goes at the end.")

    # Parameters
    m = re.match(r"(def \w+\()(.+)(\):?)$", text)
    if m and "=" in m[2]:
        names = [p.strip() for p in m[2].split(",")]
        yield out(m[1] + ", ".join([p for p in names if "=" not in p] + [p for p in names if "=" in p]) + m[3], "Parameters with a default value go after the ones without.")

    # Brackets
    for a, b in ("()", "[]", "{}"):
        if text.count(a) > text.count(b):
            why = f"A bracket is opened but never closed. Add `{b}`."
            if text.endswith(":"):
                yield out(text[:-1] + b + ":", why)
            yield out(text + b, why)
        elif text.count(b) > text.count(a):
            i = text.rfind(b)
            yield out(text[:i] + text[i + 1:], f"There is one `{b}` too many.")
    m = re.match(r"print\s+(.+)", text)
    if m:
        yield out(f"print({m[1]})", "`print` needs brackets around what it should show.")

    # Text and values next to each other
    m = re.fullmatch(r"print\(([A-Za-z][\w ,.!?'-]*)\)", text)
    if m and " " in m[1] and not re.search(r"(^|\s)\d", m[1]):
        yield out(f'print("{m[1]}")', "Text needs quotes around it. Without them, Python thinks each word is the name of something.")
    joined = re.sub(r"([\"'])\s*(?=[A-Za-z_]\w*\s*[,)])", r"\1, ", text, count=1)
    if joined != text:
        yield out(joined, "Two things stand next to each other with nothing between them. Put a comma there.")
    joined = re.sub(r"(\(|,\s*)([A-Za-z_]\w*)\s+(?=[\"'])", r"\1\2, ", text, count=1)
    if joined != text:
        yield out(joined, "Two things stand next to each other with nothing between them. Put a comma there.")
    m = re.fullmatch(r"([A-Za-z_]\w*(?: \w+)+)\s*=\s*(.+)", text)
    if m:
        yield out(f"{m[1].replace(' ', '_')} = {m[2]}", "A name cannot contain spaces. Join the words with `_`.")
    m = re.fullmatch(r"([\"'\d].*?)\s*=\s*([A-Za-z_]\w*)", text)
    if m:
        yield out(f"{m[2]} = {m[1]}", "The name goes on the left of `=`, and the value on the right.")

    # Indentation, judged by the line above
    if prev is not None:
        above = prev[:len(prev) - len(prev.lstrip())]
        if prev.rstrip().endswith(":"):
            yield above + "    " + text, "This line belongs to the one above it, so it needs four more spaces in front."
        else:
            yield above + text, "This line does not line up with the one above it."


def _syntax_error(code):
    try:
        compile(code, "main.py", "exec")
    except SyntaxError as e:
        return e
    return None


def _correct(code, at):
    """(line number, corrected line, explanation) for the smallest correction that works, or None."""
    lines = code.split("\n")
    for n in (at, *[i for i in range(at - 1, 0, -1) if lines[i - 1].strip()][:1]):
        if not 1 <= n <= len(lines) or not lines[n - 1].strip():
            continue
        above = [l for l in lines[:n - 1] if l.strip() and not l.strip().startswith("#")]
        prev = above[-1] if above else None

        def works(new):
            e = _syntax_error("\n".join(lines[:n - 1] + [new] + lines[n:]))
            # A second mistake further down does not make this correction wrong.
            return e is None or (e.lineno or 0) > max(n, at)

        first = [c for c in _candidates(lines[n - 1], prev) if c[0] != lines[n - 1]]
        for new, why in first:
            if works(new):
                return n, new, why
        for new, why in first:
            for newer, more in _candidates(new, prev):
                if newer not in (new, lines[n - 1]) and works(newer):
                    return n, newer, why if more == why else f"There are two things to fix. {why} {more}"
    return None


def _swap(line, old, new):
    return re.sub(rf"(?<![\w\"']){re.escape(old)}(?![\w\"'])", lambda _: new, line, count=1)


def _close(word, options):
    options = [o for o in options if not o.startswith("_")]
    same = [o for o in options if o.lower() == word.lower()]
    return (same or difflib.get_close_matches(word, options, 1, 0.6) or [None])[0]


def _quote(v):
    return _tick(_show(v))


def _name_error(e, code, line, frame):
    name, text = getattr(e, "name", None) or str(e).split("'")[1], code.split("\n")[line - 1]
    known = [k for k in {**frame.f_globals, **frame.f_locals} if k not in ("input", "__name__", "__builtins__")]
    for i, l in enumerate(code.split("\n"), 1):
        if i > line and re.match(rf"\s*{re.escape(name)}\s*=[^=]", l):
            return f"`{name}` is used here, but it only gets its value on line {i}. Python goes from top to bottom, so move line {i} up.", None
    near = _close(name, known) or _close(name, _COMMON)
    if near:
        return f"Python does not know `{name}`. Did you mean `{near}`? The spelling and the capital letters have to match exactly.", _swap(text, name, near)
    if re.search(rf"\(\s*{re.escape(name)}\s*\)", text):
        return f"Python does not know `{name}`. If it is meant to be text, put quotes around it. If it is meant to be a variable, give it a value first.", _swap(text, name, f'"{name}"')
    return f"Python does not know `{name}`. Give it a value on a line above this one, or put quotes around it if it is text.", None


def _join_error(node_line, frame):
    """For text + number: which side is the number, and an f-string-free way to fix it."""
    for n in ast.walk(node_line):
        if isinstance(n, ast.BinOp) and isinstance(n.op, ast.Add):
            try:
                a, b = _peek(n.left, frame), _peek(n.right, frame)
            except Exception:
                continue
            if (type(a) is str) != (type(b) is str):
                text, num, tv = (n.left, n.right, a) if type(a) is str else (n.right, n.left, b)
                return n, text, num, tv
    return None


def _run_error(e, code, line, frame):
    kind, msg, lines = type(e).__name__, str(e), code.split("\n")
    text = lines[line - 1]
    try:
        node = _by_line(ast.parse(code)).get(line)
    except SyntaxError:
        node = None
    parts = list(ast.walk(node)) if node is not None and not isinstance(node, (ast.FunctionDef, ast.ClassDef)) else []

    if kind == "UnboundLocalError":
        return "This function gives the variable a value, so Python treats it as a new one that lives only inside the function. Here it is used before it has a value. Pass the value in as a parameter instead.", None
    if kind == "NameError":
        return _name_error(e, code, line, frame)
    if kind == "TypeError":
        found = _join_error(node, frame) if node is not None else None
        if found:
            whole, words, number, value = found
            if value.strip().lstrip("-").isdigit():
                src = _src(words)
                return f"{_tick(src)} is text, even though it looks like a number. Turn it into a number with `int()`.", text.replace(src, f"int({src})", 1)
            src = _src(number)
            return f"You cannot join text and a number with `+`. Turn the number into text with `str()`, or use an f-string.", text.replace(src, f"str({src})", 1) if text.count(src) == 1 else None
        m = re.search(r"(\w+)\(\) missing (\d+) required positional arguments?: (.+)", msg)
        if m:
            return f"`{m[1]}()` needs more values between its brackets. Missing: {m[3].replace(chr(39), '`')}.", None
        m = re.search(r"(\w+)\(\) takes (?:from )?(.+?) positional arguments? but (\d+) (?:was|were) given", msg)
        if m:
            extra = " If this is a method, check that its first parameter is `self`." if "." in msg.split("(")[0] else ""
            return f"`{m[1]}()` was given {m[3]} value{'s' if m[3] != '1' else ''}, but it takes {m[2]}.{extra}", None
        if "not callable" in msg:
            return "The brackets here mean \"call this\", but it is not a function. Is there an operator missing, such as `*`? Or did you give a variable the same name as a function?", None
        if "NoneType" in msg:
            return "One of the values here is `None`, which means \"nothing\". It often comes from a function that has no `return`.", None
        if "not subscriptable" in msg or "not iterable" in msg:
            return "This value is a single thing, not a collection. Check what the variable really holds by printing it on the line above.", None
        return "The types of these values do not work together. Print `type(x)` for each one to see what you have.", None
    if kind == "ValueError" and "int()" in msg:
        m = re.search(r": '(.*)'", msg)
        if m and re.fullmatch(r"\s*-?\d+\.\d+\s*", m[1]):
            return f"`int()` cannot read decimals from text, and `{m[1]}` has some. Use `float()`.", _swap(text, "int", "float")
        return f"`int()` can only read whole numbers, and it was given {_tick(repr(m[1]) if m else 'something else')}.", None
    if kind == "ValueError" and "unpack" in msg:
        return "The number of names on the left has to match the number of values on the right.", None
    if kind in ("IndexError", "KeyError"):
        for n in parts:
            if isinstance(n, ast.Subscript) and not isinstance(n.slice, ast.Slice):
                try:
                    box, key = _peek(n.value, frame), _peek(n.slice, frame)
                except Exception:
                    continue
                name = _tick(_src(n.value))
                if type(box) in (list, tuple, str) and type(key) is int and not -len(box) <= key < len(box):
                    if not box:
                        return f"{name} is empty, so it has no position {key}.", None
                    if len(box) == 1:
                        return f"{name} has only one item, at position 0. There is no position {key}.", None
                    return f"{name} has {len(box)} items, at positions 0 to {len(box) - 1}. There is no position {key}. Counting starts at 0.", None
                if type(box) is dict and key not in box:
                    near = _close(key, [k for k in box if type(k) is str]) if type(key) is str else None
                    keys = _list([_quote(k) for k in list(box)[:6]]) if box else "none yet"
                    return f"{name} has no key {_quote(key)}. " + (f"Did you mean {_quote(near)}? " if near else "") + f"Its keys are: {keys}.", None
    if kind == "ZeroDivisionError":
        for n in parts:
            if isinstance(n, ast.BinOp) and isinstance(n.op, (ast.Div, ast.FloorDiv, ast.Mod)):
                try:
                    if _peek(n.right, frame) == 0:
                        return f"{_tick(_src(n.right))} is 0 here, and nothing can be divided by 0. Check for that with an `if` before this line.", None
                except Exception:
                    pass
    if kind == "AttributeError":
        near = _close(e.name, dir(e.obj)) if getattr(e, "name", None) and e.obj is not None else None
        if e.obj is None:
            return "The value here is `None`, which means \"nothing\". It often comes from a function that has no `return`, or from storing the result of something like `.sort()`.", None
        what = {"str": "Text", "list": "A list", "dict": "A dictionary", "int": "A whole number", "set": "A set", "tuple": "A tuple"}.get(type(e.obj).__name__, f"`{type(e.obj).__name__}`")
        if type(e.obj) is list and e.name in ("add", "push"):
            near = "append"
        return f"{what} has no `.{e.name}`. " + (f"Did you mean `.{near}`?" if near else "Check the spelling, and whether it was set up before this line."), text.replace("." + e.name, "." + near, 1) if near else None
    return None, None


def advise(code, e, line):
    """{"say", "line", "fix"} for an error, or None when there is nothing better than Python's message."""
    global _source
    _source = code
    try:
        if isinstance(e, SyntaxError):
            found = _correct(code, line or 1)
            if found:
                n, fix, why = found
                return {"say": why, "line": n, "fix": fix.strip() if fix.strip() != code.split("\n")[n - 1].strip() else fix}
            return None
        tb, frame = e.__traceback__, None
        while tb:
            if tb.tb_frame.f_code.co_filename == "main.py":
                frame = tb.tb_frame
            tb = tb.tb_next
        if frame is None or not line:
            return None
        say, fix = _run_error(e, code, line, frame)
        same = fix is None or fix == code.split("\n")[line - 1]
        return {"say": say, "line": line, "fix": None if same else fix.strip()} if say else None
    except Exception:
        return None
