import type { Unit } from './types';

export const intermediate: Unit[] = [
  {
    id: 'loops', title: 'Loops', goal: 'Repeat work without repeating code', tier: 1,
    lessons: [
      {
        id: 'for', title: 'For loops', items: [
          { t: 'learn', title: 'Repeat with for', body: '`range(3)` counts 0, 1, 2. The indented block runs once for each number.', code: 'for i in range(3):\n    print(i)' },
          { t: 'output', code: 'for i in range(2):\n    print("hi")', answer: 'hi\nhi', why: '`range(2)` gives two numbers, so the block runs twice.' },
          { t: 'choice', ask: 'What is the last number from `range(5)`?', options: ['4', '5', '6'], why: 'It starts at 0 and stops just before 5.' },
          { t: 'learn', title: 'Start, stop and step', body: '`range(1, 4)` gives 1, 2, 3. A third number sets the step. You can also loop over the letters of a string.', code: 'for n in range(0, 10, 5):\n    print(n)\nfor letter in "ok":\n    print(letter)' },
          { t: 'fill', ask: 'Print 1, 2 and 3 on separate lines', code: 'for n in range(___, ___):\n    print(n)', blanks: ['1', '4'], extra: ['3', '0'], out: '1\n2\n3', why: 'The stop value is not included, so it needs to be 4.' },
          { t: 'bug', ask: 'Which line causes the error?', code: 'total = 0\nfor n in range(3):\ntotal = total + n\nprint(total)', line: 2, fix: '    total = total + n', out: '3', why: 'The body of a loop has to be indented.' },
          { t: 'code', ask: 'Use a loop to print the even numbers 2, 4, 6, 8 and 10, one per line.', starter: '', solution: 'for n in range(2, 11, 2):\n    print(n)', out: '2\n4\n6\n8\n10', must: [['\\b(for|while)\\b', 'Use a loop instead of writing five prints.']] },
        ],
      },
      {
        id: 'while', title: 'While loops', items: [
          { t: 'learn', title: 'Repeat while something is true', body: 'Use `while` when you do not know how many rounds you need. Something inside must change, or it never ends.', code: 'fuel = 3\nwhile fuel > 0:\n    print(fuel)\n    fuel -= 1\nprint("empty")' },
          { t: 'choice', ask: 'What does `fuel -= 1` mean?', options: ['fuel = fuel - 1', 'fuel = -1', 'fuel == fuel - 1'], why: '`-=` subtracts and stores the result. `+=` and `*=` work the same way.' },
          { t: 'output', code: 'n = 1\nwhile n < 20:\n    n *= 3\nprint(n)', answer: '27', why: 'n goes 1, 3, 9, 27. At 27 the condition fails and the loop ends.' },
          { t: 'learn', title: 'break and continue', body: '`break` leaves the loop at once. `continue` skips to the next round.', code: 'for n in range(10):\n    if n == 1:\n        continue\n    if n == 3:\n        break\n    print(n)' },
          { t: 'output', code: 'for n in range(5):\n    if n == 2:\n        break\n    print(n)', answer: '0\n1', why: 'When n reaches 2 the loop stops before it can print.' },
          { t: 'order', ask: 'Count down 2, 1, then print Go', lines: ['n = 2', 'while n > 0:', '    print(n)', '    n -= 1', 'print("Go")'], out: '2\n1\nGo', why: 'Print before subtracting, or you would see 1 and 0.' },
          { t: 'code', ask: 'You have 100 coins and the amount doubles every year. Use `while` to count the years until you have at least 1000. Print the count.', starter: 'coins = 100\nyears = 0\n', solution: 'coins = 100\nyears = 0\nwhile coins < 1000:\n    coins *= 2\n    years += 1\nprint(years)', out: '4', must: [['while', 'Use a while loop.']] },
        ],
      },
      {
        id: 'patterns', title: 'Loop patterns', items: [
          { t: 'learn', title: 'Build up an answer', body: 'Start with an empty result, then add to it on every round. This one pattern covers sums, counts and more.', code: 'total = 0\nfor n in range(1, 5):\n    total += n\nprint(total)' },
          { t: 'output', code: 'count = 0\nfor letter in "banana":\n    if letter == "a":\n        count += 1\nprint(count)', answer: '3', why: 'The counter goes up once for each `a`.' },
          { t: 'bug', ask: 'This should print 6 but prints 3. Which line is wrong?', code: 'total = 0\nfor n in range(1, 4):\n    total = n\nprint(total)', line: 2, fix: '    total += n', out: '6', why: '`total = n` replaces the total every round. `+=` adds to it.' },
          { t: 'learn', title: 'Loops inside loops', body: 'The inner loop runs completely for every round of the outer one.', code: 'for row in range(2):\n    for col in range(2):\n        print(row, col)' },
          { t: 'choice', ask: 'How many stars are printed?', code: 'for a in range(3):\n    for b in range(4):\n        print("*")', options: ['12', '7', '4'], why: 'The outer loop runs 3 times and the inner one 4 times each: 3 * 4.' },
          { t: 'code', ask: 'Use a loop to print a triangle of stars: one star, then two, up to four.', starter: '', solution: 'for n in range(1, 5):\n    print("*" * n)', out: '*\n**\n***\n****', must: [['\\b(for|while)\\b', 'Use a loop. Hint: "*" * 3 gives three stars.']] },
        ],
      },
    ],
  },
  {
    id: 'collections', title: 'Collections', goal: 'Keep many values together', tier: 1,
    lessons: [
      {
        id: 'lists', title: 'Lists', items: [
          { t: 'learn', title: 'Many values, one name', body: 'A list keeps values in order. Positions start at 0, just as with strings. `.append()` adds to the end.', code: 'bag = ["map", "rope"]\nbag.append("torch")\nprint(bag[0])\nprint(len(bag))' },
          { t: 'output', code: 'nums = [4, 8, 15]\nprint(nums[1])', answer: '8', why: 'Position 1 is the second item.' },
          { t: 'fill', ask: 'Add 3 to the end of the list', code: 'nums = [1, 2]\nnums.___(3)\nprint(nums)', blanks: ['append'], extra: ['add', 'push', 'plus'], out: '[1, 2, 3]', why: 'Lists use `.append()` to add one item at the end.' },
          { t: 'bug', ask: 'Which line causes the error?', code: 'colors = ["red", "blue"]\nprint(len(colors))\nprint(colors[2])', line: 2, fix: 'print(colors[1])', out: '2\nblue', why: 'Two items sit at positions 0 and 1. Position 2 does not exist.' },
          { t: 'learn', title: 'Loop over a list', body: 'A `for` loop visits each item. `sum()`, `max()`, `min()` and `in` handle common questions.', code: 'nums = [3, 9, 4]\nfor n in nums:\n    print(n)\nprint(max(nums), 9 in nums)' },
          { t: 'output', code: 'a = [1, 2]\nb = a\nb.append(3)\nprint(len(a))', answer: '3', why: '`b = a` does not copy. Both names refer to the same list.' },
          { t: 'code', ask: 'Build a list called `big` with only the numbers above 10, then print it.', starter: 'nums = [4, 18, 7, 25, 11]\nbig = []\n', solution: 'nums = [4, 18, 7, 25, 11]\nbig = []\nfor n in nums:\n    if n > 10:\n        big.append(n)\nprint(big)', out: '[18, 25, 11]', check: 'assert globals().get("big") == [18, 25, 11], "big should contain only the numbers above 10."', must: [['for', 'Loop over the list with for.']] },
        ],
      },
      {
        id: 'dicts', title: 'Dictionaries', items: [
          { t: 'learn', title: 'Look things up by name', body: 'A dictionary pairs each key with a value. Use the key in square brackets to get or set its value.', code: 'ages = {"Ana": 30, "Ben": 25}\nages["Cy"] = 41\nprint(ages["Ana"])' },
          { t: 'output', code: 'stock = {"tea": 5}\nstock["tea"] = 8\nprint(stock["tea"])', answer: '8', why: 'Setting an existing key replaces its value.' },
          { t: 'choice', ask: 'When is a dictionary better than a list?', options: ['When you look values up by a name', 'When you only need values in order', 'When you have exactly one value'], why: 'Lists use positions. Dictionaries use keys that mean something.' },
          { t: 'learn', title: 'Missing keys and looping', body: '`d[key]` fails if the key is missing. `d.get(key, 0)` gives a fallback instead. `.items()` loops over the pairs.', code: 'd = {"a": 1}\nprint(d.get("z", 0))\nfor key, value in d.items():\n    print(key, value)' },
          { t: 'output', code: 'd = {"x": 1}\nprint(d.get("y", 7))', answer: '7', why: 'There is no key `y`, so `.get()` returns the fallback.' },
          { t: 'order', ask: 'Count the letters in noon', lines: ['counts = {}', 'for ch in "noon":', '    counts[ch] = counts.get(ch, 0) + 1', 'print(counts)'], out: "{'n': 2, 'o': 2}", why: '`.get(ch, 0)` starts each new letter at zero.' },
          { t: 'code', ask: 'Print the total price of everything in the cart, looking each price up in `prices`.', starter: 'prices = {"apple": 2, "bread": 3, "milk": 4}\ncart = ["apple", "milk", "apple"]\n', solution: 'prices = {"apple": 2, "bread": 3, "milk": 4}\ncart = ["apple", "milk", "apple"]\ntotal = 0\nfor item in cart:\n    total += prices[item]\nprint(total)', out: '8', must: [['prices\\s*(\\[|\\.get)', 'Look up each price in the prices dictionary.']] },
        ],
      },
      {
        id: 'sets', title: 'Tuples and sets', items: [
          { t: 'learn', title: 'Tuples do not change', body: 'A tuple is like a list you cannot edit. You can unpack it into several names at once.', code: 'point = (3, 7)\nx, y = point\nprint(y)' },
          { t: 'output', code: 'a, b = 1, 2\na, b = b, a\nprint(a, b)', answer: '2 1', why: 'The right side is packed first, so this swaps the two values.' },
          { t: 'bug', ask: 'Which line causes the error?', code: 'home = (10, 20)\nx = home[0]\nhome[1] = 25\nprint(home)', line: 2, fix: 'home = (x, 25)', out: '(10, 25)', why: 'Tuples cannot be edited. Create a new one instead.' },
          { t: 'learn', title: 'Sets keep unique values', body: 'A set drops duplicates and is very quick to search. Sets have no order.', code: 'tags = {"a", "b", "a"}\nprint(len(tags))\nprint("b" in tags)' },
          { t: 'output', code: 'print(len(set([1, 1, 2, 2, 2])))', answer: '2', why: 'Only the unique values 1 and 2 remain.' },
          { t: 'fill', ask: 'Print the numbers found in both sets', code: 'a = {1, 2, 3}\nb = {2, 3, 4}\nprint(a ___ b)', blanks: ['&'], extra: ['|', '-', '^'], out: '{2, 3}', why: '`&` keeps shared items. `|` combines both sets, and `-` takes one away from the other.' },
          { t: 'code', ask: 'Print how many different words are in `text`. Hint: `.split()` turns a string into a list of words.', starter: 'text = "the goat saw the other goat"\n', solution: 'text = "the goat saw the other goat"\nprint(len(set(text.split())))', out: '4', must: [['split\\(', 'Use text.split() to get the words.']] },
        ],
      },
    ],
  },
  {
    id: 'functions', title: 'Functions', goal: 'Package code you can reuse', tier: 1,
    lessons: [
      {
        id: 'def', title: 'Make your own', items: [
          { t: 'learn', title: 'Define, then call', body: '`def` gives a block of code a name. It only runs when you call it. `return` hands a result back.', code: 'def double(n):\n    return n * 2\n\nprint(double(4))' },
          { t: 'output', code: 'def add(a, b):\n    return a + b\n\nprint(add(2, 5))', answer: '7', why: '2 goes into `a` and 5 into `b`. The sum is returned and printed.' },
          { t: 'choice', ask: 'What does this print?', code: 'def hello():\n    print("hi")\n\nprint("start")', options: ['start', 'hi, then start', 'start, then hi'], why: 'The function is defined but never called.' },
          { t: 'output', code: 'def square(n):\n    n * n\n\nprint(square(3))', answer: 'None', why: 'There is no `return`, so the function gives back `None`.' },
          { t: 'order', ask: 'Define a greeting and use it', lines: ['def greet(name):', '    text = f"Hi {name}"', '    return text', 'print(greet("Bo"))'], out: 'Hi Bo', why: 'A function has to be defined before it is called.' },
          { t: 'code', ask: 'Write a function `area(width, height)` that returns the area of a rectangle.', starter: 'def area(width, height):\n    pass\n', solution: 'def area(width, height):\n    return width * height\n', check: 'assert area(3, 4) == 12, "area(3, 4) should return 12. Did you use return?"\nassert area(10, 1) == 10, "area(10, 1) should return 10."' },
        ],
      },
      {
        id: 'params', title: 'Flexible inputs', items: [
          { t: 'learn', title: 'Default values', body: 'A parameter can have a default. You can also name arguments when you call, which makes calls easier to read.', code: 'def greet(name, word="Hello"):\n    return f"{word} {name}"\n\nprint(greet("Ana"))\nprint(greet("Ana", word="Hola"))' },
          { t: 'output', code: 'def power(n, exp=2):\n    return n ** exp\n\nprint(power(3))\nprint(power(2, 3))', answer: '9\n8', why: 'The first call uses the default 2. The second replaces it with 3. `**` means to the power of.' },
          { t: 'learn', title: 'Scope', body: 'Variables made inside a function stay inside it. Pass values in and return them out.', code: 'x = 1\ndef change():\n    x = 99\n\nchange()\nprint(x)' },
          { t: 'bug', ask: 'Which line causes the error?', code: 'def price():\n    cost = 5\n    return cost\nprint(price())\nprint(cost)', line: 4, fix: 'print("done")', out: '5\ndone', why: '`cost` exists only inside the function, so the last line cannot see it.' },
          { t: 'learn', title: 'Any number of arguments', body: '`*args` collects extra arguments into a tuple.', code: 'def total(*nums):\n    return sum(nums)\n\nprint(total(1, 2, 3))' },
          { t: 'fill', ask: 'Accept any number of names', code: 'def count(___names):\n    return len(names)\nprint(count("a", "b", "c"))', blanks: ['*'], extra: ['&', '**', '...'], out: '3', why: 'One star collects positional arguments. Two stars collect named ones.' },
          { t: 'code', ask: 'Write `tip(bill, percent=10)` that returns the tip amount. A bill of 50 gives 5.', starter: '', solution: 'def tip(bill, percent=10):\n    return bill * percent / 100\n', check: 'assert "tip" in globals(), "Define a function called tip."\nassert tip(50) == 5, "tip(50) should be 5."\nassert tip(80, 25) == 20, "tip(80, 25) should be 20."\nassert tip(200, percent=5) == 10, "tip(200, percent=5) should be 10."' },
        ],
      },
      {
        id: 'errors', title: 'Handle errors', items: [
          { t: 'learn', title: 'Reading an error', body: 'An error names its type and the line. `NameError` is an unknown name, `TypeError` a wrong type, `ValueError` a bad value.', code: 'nums = [1, 2]\nprint(len(nums))' },
          { t: 'choice', ask: 'Which error does `int("cat")` raise?', options: ['ValueError', 'NameError', 'IndexError'], why: 'A string is the right type for `int()`, but this value cannot become a number.' },
          { t: 'learn', title: 'try and except', body: 'Put risky code in `try`. If that error happens, Python jumps to `except` instead of stopping.', code: 'try:\n    n = int("cat")\nexcept ValueError:\n    n = 0\nprint(n)' },
          { t: 'output', code: 'try:\n    print("a")\n    print(1 / 0)\n    print("b")\nexcept ZeroDivisionError:\n    print("c")', answer: 'a\nc', why: '`b` is skipped because the jump happens the moment the error does.' },
          { t: 'choice', ask: 'Why name the error, as in `except ValueError`?', options: ['So unexpected bugs are not hidden', 'It runs faster', 'Python requires it'], why: 'A bare `except` swallows everything, including typos you would want to see.' },
          { t: 'fill', ask: 'Raise your own error', code: 'def check(age):\n    if age < 0:\n        ___ ValueError("bad age")\ntry:\n    check(-1)\nexcept ValueError ___ e:\n    print(e)', blanks: ['raise', 'as'], extra: ['return', 'in'], out: 'bad age', why: '`raise` signals a problem. `as e` gives you the error to look at.' },
          { t: 'code', ask: 'Write `to_int(text)` that returns the text as a whole number, or `0` if it is not one.', starter: 'def to_int(text):\n    return int(text)\n', solution: 'def to_int(text):\n    try:\n        return int(text)\n    except ValueError:\n        return 0\n', check: 'assert to_int("42") == 42, "to_int(\\"42\\") should return 42."\ntry:\n    r = to_int("goat")\nexcept ValueError:\n    raise AssertionError("to_int(\\"goat\\") still raises ValueError. Catch it with try and except.")\nassert r == 0, "to_int(\\"goat\\") should return 0."' },
        ],
      },
    ],
  },
];
