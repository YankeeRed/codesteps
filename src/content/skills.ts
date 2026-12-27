import type { Practice } from './types';

/** A mix-up many learners have. Wrong answers to `ids` show it, and `fresh` holds new questions about it. */
export type Skill = { id: string; lesson: string; title: string; idea: string; code: string; ids: string[]; fresh: Practice[] };

const ids = (lesson: string, ...at: (string | number)[]) => at.map(a => `${lesson}/${a}`);

/** Fresh questions are saved as "lesson/skill.position", so only add at the end of a list. */
export const skills: Skill[] = [
  {
    id: 'quotes', lesson: 'variables', title: 'Text or a name?', ids: [...ids('print', 5, 'x1'), ...ids('variables', 1, 2, 6, 'x1')],
    idea: 'Think of a labelled jar. `jar` without quotes means: open the jar and use what is inside. `"jar"` with quotes means: just the word on the label. Python only opens the jar when there are no quotes.',
    code: 'jar = "honey"\nprint(jar)\nprint("jar")',
    fresh: [
      { t: 'output', code: 'color = "red"\nprint("color")\nprint(color)', answer: 'color\nred', why: 'The first print has quotes, so it shows the word itself. The second looks inside.' },
      { t: 'fill', ask: 'Print Lima', code: 'city = "Lima"\nprint(___)', blanks: ['city'], extra: ['"city"', 'Lima', 'City'], out: 'Lima', why: 'The name goes in without quotes, spelled exactly as you made it.' },
      { t: 'bug', ask: 'Which line causes the error?', code: 'food = "rice"\nprint(food)\nprint(rice)', line: 2, fix: 'print("rice")', out: 'rice\nrice', why: 'There is no variable called `rice`. As text, it needs quotes.' },
    ],
  },
  {
    id: 'division', lesson: 'numbers', title: 'Whole division and remainders', ids: [...ids('numbers', 4, 6, 'x2', 'x3'), ...ids('compare', 5, 'x3')],
    idea: 'Picture sharing 17 sweets among 5 children. `17 // 5` is how many each child gets: 3. `17 % 5` is what stays in the bag: 2. The two always belong together: 5 times 3, plus 2, is 17 again.',
    code: 'print(17 // 5)\nprint(17 % 5)\nprint(5 * 3 + 2)',
    fresh: [
      { t: 'output', code: 'print(23 // 4)\nprint(23 % 4)', answer: '5\n3', why: '4 fits into 23 five times, which makes 20. 3 are left over.' },
      { t: 'fill', ask: 'How many minutes are left over after full hours?', code: 'minutes = 200\nprint(minutes ___ 60)', blanks: ['%'], extra: ['//', '/', '-'], out: '20', why: 'Three full hours are 180 minutes. `%` gives the 20 that remain.' },
      { t: 'output', code: 'print(6 % 6)\nprint(5 % 6)', answer: '0\n5', why: '6 fits into 6 exactly, so nothing is left. 6 does not fit into 5 at all, so all 5 are left.' },
    ],
  },
  {
    id: 'braces', lesson: 'fstrings', title: 'Putting values into text', ids: ids('fstrings', 1, 2, 3, 4, 5, 'x0', 'x1', 'x2', 'x3', 'x4', 'x5'),
    idea: 'An f-string is a form with blank spaces. The `f` says "this is a form", and each pair of braces is one blank to fill in. Leave out the `f` and it is plain paper: the braces are just printed.',
    code: 'n = 3\nprint(f"{n} goats")\nprint("{n} goats")',
    fresh: [
      { t: 'output', code: 'a = 2\nprint(f"{a} and {a + a}")', answer: '2 and 4', why: 'Each pair of braces is worked out on its own.' },
      { t: 'fill', ask: 'Print Room 7', code: 'n = 7\nprint(___"Room ___")', blanks: ['f', '{n}'], extra: ['n', '(n)'], out: 'Room 7', why: 'The `f` makes it a form, and `{n}` is the blank.' },
      { t: 'bug', ask: 'This should print Total: 9. Which line is wrong?', code: 'total = 9\nline = f"Total: total"\nprint(line)', line: 1, fix: 'line = f"Total: {total}"', out: 'Total: 9', why: 'Without braces, `total` is just a word in the text.' },
    ],
  },
  {
    id: 'numtext', lesson: 'types', title: 'Numbers that are really text', ids: [...ids('types', 1, 3, 5, 6, 'x0', 'x3', 'x4'), ...ids('numbers', 5)],
    idea: 'Quotes turn anything into text. `5` is an amount you can calculate with. `"5"` is a drawing of a five. Adding drawings puts them side by side, so `"5" + "5"` is `"55"`. Use `int()` to get the amount back.',
    code: 'print("5" + "5")\nprint(int("5") + int("5"))',
    fresh: [
      { t: 'output', code: 'a = "2"\nb = "3"\nprint(a + b)\nprint(int(a) + int(b))', answer: '23\n5', why: 'Text is joined and numbers are added.' },
      { t: 'fill', ask: 'Print 11', code: 'n = "10"\nprint(___(n) + 1)', blanks: ['int'], extra: ['str', 'len', 'print'], out: '11', why: '`int()` turns the text into a number you can add to.' },
      { t: 'bug', ask: 'Which line causes the error?', code: 'price = 5\ntext = "Price: "\nprint(text + price)', line: 2, fix: 'print(text + str(price))', out: 'Price: 5', why: '`+` cannot join text and a number. `str()` turns the number into text.' },
    ],
  },
  {
    id: 'fromzero', lesson: 'strings', title: 'Counting from 0', ids: [...ids('strings', 1, 3, 'x0', 'x1', 'x2', 'x4'), ...ids('lists', 1, 3, 'x1', 'x4')],
    idea: 'Read a position as "how many steps from the start". The first item is 0 steps away, the second is 1 step away. So the last of 5 items is at position 4. In a slice, `[1:3]` starts 1 step in and stops before position 3.',
    code: 'word = "trail"\nprint(word[0])\nprint(word[4])\nprint(word[1:3])',
    fresh: [
      { t: 'output', code: 'word = "peak"\nprint(word[1])\nprint(word[-1])', answer: 'e\nk', why: 'Position 1 is one step from the start. `-1` is the last letter.' },
      { t: 'fill', ask: 'Print the first item', code: 'items = ["map", "rope", "tent"]\nprint(items[___])', blanks: ['0'], extra: ['1', '-1', '3'], out: 'map', why: 'The first item is 0 steps from the start.' },
      { t: 'bug', ask: 'Which line causes the error?', code: 'n = [10, 20, 30]\nprint(n[2])\nprint(n[3])', line: 2, fix: 'print(n[0])', out: '30\n10', why: 'Three items have the positions 0, 1 and 2. There is no position 3.' },
    ],
  },
  {
    id: 'inplace', lesson: 'strings', title: 'Changing it or making a new one?', ids: [...ids('strings', 4, 'x3'), ...ids('lists', 5, 'x2')],
    idea: 'Text is written in stone: `.upper()` hands you a new stone, and you have to keep it. A list is a whiteboard: `.append()` and `.sort()` change the board itself and hand you nothing. So write `w = w.upper()`, but only `nums.sort()`.',
    code: 'w = "hi"\nw = w.upper()\nnums = [2, 1]\nnums.sort()\nprint(w, nums)',
    fresh: [
      { t: 'output', code: 'w = "Sun"\nw.lower()\nprint(w)', answer: 'Sun', why: 'The new text was made, but nobody kept it.' },
      { t: 'output', code: 'nums = [3, 1]\nresult = nums.sort()\nprint(nums)\nprint(result)', answer: '[1, 3]\nNone', why: '`.sort()` changes the list and hands back nothing, which Python shows as `None`.' },
      { t: 'bug', ask: 'This should print [1, 2]. Which line is wrong?', code: 'a = [1]\na = a.append(2)\nprint(a)', line: 1, fix: 'a.append(2)', out: '[1, 2]', why: '`.append()` returns nothing, so storing its result throws the list away.' },
    ],
  },
  {
    id: 'equals', lesson: 'compare', title: 'One equals sign or two?', ids: [...ids('variables', 'x3'), ...ids('compare', 1, 'x0', 'x3', 'x5'), ...ids('while', 1)],
    idea: 'Say it out loud. `x = 5` is an order: "x, be 5!" `x == 5` is a question: "Are you 5, x?" The answer to a question is always `True` or `False`. After `if` and `while` you are asking, so you need two.',
    code: 'x = 5\nprint(x == 5)\nprint(x == 6)',
    fresh: [
      { t: 'output', code: 'x = 4\ny = x == 4\nprint(y)', answer: 'True', why: 'First the question `x == 4` is answered. Then the answer is stored in `y`.' },
      { t: 'fill', ask: 'Store 3, then ask whether it is 3', code: 'n ___ 3\nif n ___ 3:\n    print("yes")', blanks: ['=', '=='], extra: ['!=', '>'], out: 'yes', why: 'The first line gives an order. The second asks a question.' },
      { t: 'bug', ask: 'Which line causes the error?', code: 'age = 9\nif age = 9:\n    print("nine")', line: 1, fix: 'if age == 9:', out: 'nine', why: 'After `if` comes a question, so it needs two equals signs.' },
    ],
  },
  {
    id: 'order', lesson: 'elif', title: 'Which branch runs?', ids: [...ids('elif', 1, 5, 'x0', 'x2', 'x4'), ...ids('if', 'x3')],
    idea: 'A chain of `if`, `elif` and `else` is like a row of doors. You walk along and go through the first open one. After that, you never look at the rest, even if they are open too. So the strictest test has to come first.',
    code: 'n = 95\nif n > 90:\n    print("A")\nelif n > 50:\n    print("B")',
    fresh: [
      { t: 'output', code: 'n = 8\nif n > 3:\n    print("a")\nelif n > 5:\n    print("b")\nelse:\n    print("c")', answer: 'a', why: '8 is greater than 3, so the first door is open and the others are never tried.' },
      { t: 'output', code: 'n = 8\nif n > 3:\n    print("a")\nif n > 5:\n    print("b")', answer: 'a\nb', why: 'These are two separate `if` lines, not a chain. Each one is checked.' },
      { t: 'bug', ask: 'This should print huge. Which line is wrong?', code: 'n = 500\nif n > 10:\n    print("big")\nelif n > 100:\n    print("huge")', line: 1, fix: 'if 10 < n <= 100:', out: 'huge', why: 'The first test catches every number above 10, so `huge` never gets a chance.' },
    ],
  },
  {
    id: 'range', lesson: 'for', title: 'Where range() stops', ids: [...ids('for', 2, 4, 6, 'x0', 'x1', 'x4'), ...ids('search', 5)],
    idea: 'The end of a `range` is a fence, not a stop on the way. `range(1, 5)` walks 1, 2, 3, 4 and halts in front of the fence at 5. To include the 5, move the fence to 6. With one number, the walk starts at 0.',
    code: 'print(list(range(1, 5)))\nprint(list(range(1, 6)))\nprint(list(range(3)))',
    fresh: [
      { t: 'output', code: 'for n in range(2, 5):\n    print(n)', answer: '2\n3\n4', why: 'The fence is at 5, so 4 is the last number.' },
      { t: 'fill', ask: 'Print 1 to 4, one per line', code: 'for n in range(1, ___):\n    print(n)', blanks: ['5'], extra: ['4', '3', '6'], out: '1\n2\n3\n4', why: 'To include 4, the fence has to be at 5.' },
      { t: 'bug', ask: 'This should add 1, 2 and 3 to get 6. Which line is wrong?', code: 'total = 0\nfor n in range(1, 3):\n    total += n\nprint(total)', line: 1, fix: 'for n in range(1, 4):', out: '6', why: '`range(1, 3)` only gives 1 and 2.' },
    ],
  },
  {
    id: 'ending', lesson: 'while', title: 'When a while loop ends', ids: ids('while', 2, 5, 6, 'x0', 'x1', 'x2', 'x4'),
    idea: 'A `while` loop is a guard at a gate. Before every round, the guard asks the question again. As long as the answer is yes, you go in. The guard does not watch what happens inside, so a round is always finished first.',
    code: 'n = 5\nwhile n > 0:\n    n -= 2\nprint(n)',
    fresh: [
      { t: 'output', code: 'n = 1\nwhile n < 10:\n    n = n * 4\nprint(n)', answer: '16', why: 'n goes 1, 4, 16. At 4 the guard still says yes, and that round makes it 16.' },
      { t: 'output', code: 'n = 3\nwhile n > 5:\n    print("in")\nprint("out")', answer: 'out', why: 'The very first question is already answered with no.' },
      { t: 'order', ask: 'Print 1 and 2, then done', lines: ['n = 1', 'while n < 3:', '    print(n)', '    n += 1', 'print("done")'], out: '1\n2\ndone', why: 'Print first, then change `n`, so that the question can become false.' },
    ],
  },
  {
    id: 'running', lesson: 'patterns', title: 'Keeping a running result', ids: [...ids('patterns', 1, 2, 5, 'x0', 'x1', 'x2', 'x3', 'x4', 'x5'), ...ids('for', 5)],
    idea: 'Think of a money box. You put an empty box on the table once, before the loop. Every round drops something in. At the end you open it, after the loop. Put a new box out every round and you lose what was there.',
    code: 'box = 0\nfor coin in [5, 1, 2]:\n    box += coin\nprint(box)',
    fresh: [
      { t: 'output', code: 'n = 0\nfor x in [4, 4, 4]:\n    n += 1\nprint(n)', answer: '3', why: 'Each round adds 1, not the 4. This counts the items.' },
      { t: 'bug', ask: 'This should print 6. Which line is wrong?', code: 'total = 0\nfor n in [1, 2, 3]:\n    total = 0 + n\nprint(total)', line: 2, fix: '    total = total + n', out: '6', why: 'Starting from 0 every round forgets what was collected so far.' },
      { t: 'order', ask: 'Add up the numbers, then print the result once', lines: ['total = 0', 'for n in [2, 3]:', '    total += n', 'print(total)'], out: '5', why: 'Box out, fill it in the loop, open it afterwards.' },
    ],
  },
  {
    id: 'lookup', lesson: 'dicts', title: 'Looking things up by key', ids: ids('dicts', 1, 4, 5, 6, 'x1', 'x2', 'x3', 'x4', 'x5'),
    idea: 'A dictionary is a wall of lockers with names on them. `d["Bo"]` opens the locker called Bo. If there is no such locker, Python stops with a `KeyError`. `d.get("Bo", 0)` is more careful: no locker, then take the 0.',
    code: 'd = {"Ada": 5}\nprint(d["Ada"])\nprint(d.get("Bo", 0))',
    fresh: [
      { t: 'output', code: 'd = {"a": 1}\nd["b"] = 2\nd["a"] = 9\nprint(d)', answer: "{'a': 9, 'b': 2}", why: 'A new key adds a locker. A known key replaces what is inside.' },
      { t: 'fill', ask: 'Print 0, because tea is not in stock', code: 'stock = {"milk": 2}\nprint(stock.___("tea", ___))', blanks: ['get', '0'], extra: ['keys', '2'], out: '0', why: '`.get()` takes a value to use when the key is missing.' },
      { t: 'bug', ask: 'Which line causes the error?', code: 'age = {"Bo": 9}\nprint(age["Bo"])\nprint(age["bo"])', line: 2, fix: 'print(age.get("bo"))', out: '9\nNone', why: 'Keys have to match exactly, including capital letters.' },
    ],
  },
  {
    id: 'return', lesson: 'def', title: 'return or print?', ids: [...ids('def', 3, 5, 'x0', 'x1', 'x2', 'x5'), ...ids('recursion', 'x1')],
    idea: 'Imagine sending someone to buy bread. `print` is them shouting "I have bread!" from the shop: you hear it, but your hands are empty. `return` is them coming back and handing it over. Only then can you do something with it.',
    code: 'def shout():\n    print("bread")\n\ndef fetch():\n    return "bread"\n\ngot = fetch()\nprint(got + " and butter")',
    fresh: [
      { t: 'output', code: 'def f():\n    print("hi")\n\nx = f()\nprint(x)', answer: 'hi\nNone', why: '`f` shows hi but hands nothing back, so `x` is `None`.' },
      { t: 'fill', ask: 'Make this print 7', code: 'def add(a, b):\n    ___ a + b\nprint(add(2, 4) + 1)', blanks: ['return'], extra: ['print', 'def', 'give'], out: '7', why: 'The result has to come back before 1 can be added to it.' },
      { t: 'bug', ask: 'This should print 9. Which line is wrong?', code: 'def triple(n):\n    n * 3\nprint(triple(3))', line: 1, fix: '    return n * 3', out: '9', why: 'It is worked out, but never handed back.' },
    ],
  },
  {
    id: 'scope', lesson: 'params', title: 'Inside and outside a function', ids: ids('params', 3, 'x2'),
    idea: 'A function is a room with a closed door. Names made inside stay inside and disappear when you leave. Things come in through the brackets and go out through `return`. There is no other way out.',
    code: 'def f():\n    inside = 5\n    return inside\n\noutside = f()\nprint(outside)',
    fresh: [
      { t: 'output', code: 'n = 1\ndef f():\n    n = 100\n    return n\n\nprint(f())\nprint(n)', answer: '100\n1', why: 'The `n` in the room is a different one. The one outside keeps its 1.' },
      { t: 'bug', ask: 'Which line causes the error?', code: 'def f():\n    secret = 3\n    return secret\nx = f()\nprint(secret)', line: 4, fix: 'print(x)', out: '3', why: '`secret` only exists inside the function. What came out is in `x`.' },
      { t: 'output', code: 'def f(n):\n    n = n + 1\n    return n\n\nn = 5\nf(n)\nprint(n)', answer: '5', why: 'The result was handed back, but nobody stored it. The outer `n` did not change.' },
    ],
  },
  {
    id: 'comporder', lesson: 'comprehensions', title: 'Reading a comprehension', ids: ids('comprehensions', 1, 2, 6, 'x0', 'x1', 'x2', 'x3', 'x4', 'x5'),
    idea: 'Start reading in the middle. "For each `n` in the list" comes first, then "if it fits", at the end. What to do with it comes last, although it is written at the front. So `[n * 2 for n in nums if n > 1]` is: take, test, double.',
    code: 'nums = [1, 2, 3]\nprint([n * 2 for n in nums if n > 1])',
    fresh: [
      { t: 'output', code: 'print([n + 1 for n in [5, 6]])', answer: '[6, 7]', why: 'Take each number, and add 1.' },
      { t: 'fill', ask: 'Keep only the short words', code: 'words = ["a", "tree", "to"]\nprint([w for w in words ___ len(w) ___ 3])', blanks: ['if', '<'], extra: ['for', '>'], out: "['a', 'to']", why: 'The test goes at the end and decides what stays.' },
      { t: 'output', code: 'print([n * n for n in range(5) if n % 2 == 1])', answer: '[1, 9]', why: 'From 0 to 4, only 1 and 3 are odd. Then each is multiplied by itself.' },
    ],
  },
  {
    id: 'self', lesson: 'classes', title: 'What self is for', ids: [...ids('classes', 3, 4, 5, 'x2', 'x4'), ...ids('methods', 2, 5, 'x1', 'x4'), ...ids('inheritance', 'x1')],
    idea: 'Every object carries a backpack, and `self` means "my own backpack". `self.name = name` puts something in, where it stays. Plain `name = name` just moves it around in your hands, and it is gone when the method ends.',
    code: 'class Dog:\n    def __init__(self, name):\n        self.name = name\n\nprint(Dog("Rex").name)',
    fresh: [
      { t: 'output', code: 'class A:\n    def __init__(self, n):\n        self.n = n + 1\n\nx = A(1)\ny = A(5)\nprint(x.n, y.n)', answer: '2 6', why: 'Each object has its own backpack with its own `n`.' },
      { t: 'bug', ask: 'This should print 1. Which line is wrong?', code: 'class C:\n    def __init__(self):\n        self.n = 0\n    def add(self):\n        n = 1\nc = C()\nc.add()\nprint(c.n)', line: 4, fix: '        self.n = 1', out: '1', why: 'Without `self`, the 1 never gets into the backpack.' },
      { t: 'fill', ask: 'Complete the method', code: 'class C:\n    def __init__(self):\n        self.n = 4\n    def show(___):\n        print(___.n)\nC().show()', blanks: ['self', 'self'], extra: ['n', 'C'], out: '4', why: 'Methods receive the object as `self`, and reach its data through it.' },
    ],
  },
  {
    id: 'basecase', lesson: 'recursion', title: 'How recursion stops', ids: ids('recursion', 1, 2, 5, 'x0', 'x2', 'x3', 'x4', 'x5'),
    idea: 'Recursion is a queue of people passing a question back: "I will know as soon as you tell me yours." The last person has to know the answer without asking. That is the base case. Then the answers travel forward again, one by one.',
    code: 'def f(n):\n    if n == 0:\n        return 0\n    return 1 + f(n - 1)\n\nprint(f(3))',
    fresh: [
      { t: 'output', code: 'def f(n):\n    if n == 1:\n        return 1\n    return n * f(n - 1)\n\nprint(f(3))', answer: '6', why: 'f(1) is 1, f(2) is 2 * 1, and f(3) is 3 * 2.' },
      { t: 'fill', ask: 'Count the letters without len()', code: 'def size(s):\n    if s == "":\n        return ___\n    return 1 + size(s[___])\nprint(size("goat"))', blanks: ['0', '1:'], extra: ['1', ':1'], out: '4', why: 'Empty text has 0 letters. Otherwise it is 1 plus the size of the rest.' },
      { t: 'bug', ask: 'This never stops by itself. Which line is wrong?', code: 'def f(n):\n    if n == 0:\n        return "end"\n    return f(n)\nprint(f(3))', line: 3, fix: '    return f(n - 1)', out: 'end', why: 'Every call has to get closer to 0. Passing the same `n` never gets there.' },
    ],
  },
];

export const skillOf = (id: string) => skills.find(s => s.id === id);
export const freshIds = (s: Skill) => s.fresh.map((_, i) => `${s.lesson}/${s.id}.${i}`);
/** The skills an exercise tells us about, the fresh questions included. */
export const skillsFor = (exerciseId: string) => skills.filter(s => s.ids.includes(exerciseId) || freshIds(s).includes(exerciseId));
