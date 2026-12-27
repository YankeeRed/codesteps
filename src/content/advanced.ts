import type { Unit } from './types';

export const advanced: Unit[] = [
  {
    id: 'pythonic', title: 'Think in Python', goal: 'Say more with less code', tier: 2,
    lessons: [
      {
        id: 'comprehensions', title: 'Comprehensions', items: [
          { t: 'learn', title: 'A list in one line', body: 'A comprehension builds a list from a loop. Read it as: this expression, for each item, if this is true.', code: 'nums = [1, 2, 3, 4]\nprint([n * 10 for n in nums if n > 2])' },
          { t: 'output', code: 'print([n * n for n in range(4)])', answer: '[0, 1, 4, 9]', why: '`range(4)` gives 0 to 3, and each number is squared.' },
          { t: 'fill', ask: 'Keep only the long words', code: 'words = ["hi", "hello", "hey"]\nprint([w ___ w in words ___ len(w) > 3])', blanks: ['for', 'if'], extra: ['while', 'when'], out: "['hello']", why: 'The `for` part comes first and the filter goes at the end.' },
          { t: 'learn', title: 'Dictionaries and sets too', body: 'Curly braces with `key: value` build a dictionary. With single values they build a set.', code: 'words = ["go", "goat"]\nprint({w: len(w) for w in words})' },
          { t: 'output', code: 'd = {n: n * 2 for n in range(3)}\nprint(d[2])', answer: '4', why: 'The dictionary is {0: 0, 1: 2, 2: 4}.' },
          { t: 'choice', ask: 'When is a normal loop the better choice?', options: ['When each step does several things', 'When the list is short', 'When you filter items'], why: 'Comprehensions are great for one clear step. Beyond that, a loop is easier to read.' },
          { t: 'code', ask: 'With one comprehension, create `result`: the names longer than 3 letters, in capitals.', starter: 'names = ["ana", "maria", "bo", "carl"]\n', solution: 'names = ["ana", "maria", "bo", "carl"]\nresult = [n.upper() for n in names if len(n) > 3]\n', check: 'assert globals().get("result") == ["MARIA", "CARL"], "result should be [\'MARIA\', \'CARL\']."', must: [['\\[[^\\]]*\\bfor\\b[^\\]]*\\bin\\b', 'Use a list comprehension: [... for ... in ... if ...]']] },
        ],
      },
      {
        id: 'lambda', title: 'Functions as values', items: [
          { t: 'learn', title: 'Pass a function around', body: 'A function is a value like any other. Write its name without brackets to pass it to other code.', code: 'words = ["kiwi", "fig", "banana"]\nprint(sorted(words, key=len))' },
          { t: 'choice', ask: 'What is the difference between `len` and `len(x)`?', options: ['`len` is the function, `len(x)` is its result', 'There is none', '`len` calls it with no arguments'], why: 'Brackets call the function. Without them you refer to the function itself.' },
          { t: 'learn', title: 'lambda', body: 'A `lambda` is a small function without a name. It returns its one expression.', code: 'people = [("Ana", 30), ("Bo", 22)]\nprint(sorted(people, key=lambda p: p[1]))' },
          { t: 'output', code: 'nums = [3, -5, 1]\nprint(sorted(nums, key=lambda n: -n))', answer: '[3, 1, -5]', why: 'Sorting by the negative of each number puts the largest first.' },
          { t: 'output', code: 'def twice(f, x):\n    return f(f(x))\n\nprint(twice(lambda n: n + 3, 1))', answer: '7', why: '1 becomes 4, then 4 becomes 7.' },
          { t: 'fill', ask: 'Find the oldest person', code: 'people = [("Ana", 30), ("Bo", 41)]\nprint(max(people, ___=___ p: p[1])[0])', blanks: ['key', 'lambda'], extra: ['by', 'def'], out: 'Bo', why: '`max` and `min` accept `key`, just like `sorted`.' },
          { t: 'code', ask: 'Print the products sorted from cheapest to most expensive.', starter: 'products = [{"name": "tent", "price": 90}, {"name": "cup", "price": 8}, {"name": "boots", "price": 60}]\n', solution: 'products = [{"name": "tent", "price": 90}, {"name": "cup", "price": 8}, {"name": "boots", "price": 60}]\nfor p in sorted(products, key=lambda p: p["price"]):\n    print(p["name"])', out: 'cup\nboots\ntent', must: [['key\\s*=', 'Give sort a key that returns the price. Print just the names, one per line.']] },
        ],
      },
      {
        id: 'generators', title: 'Generators', items: [
          { t: 'learn', title: 'Values on demand', body: '`yield` hands out one value and pauses. The function continues when the next value is needed, so nothing piles up in memory.', code: 'def count_up(limit):\n    n = 1\n    while n <= limit:\n        yield n\n        n += 1\n\nfor n in count_up(3):\n    print(n)' },
          { t: 'choice', ask: 'Why use a generator for a huge file?', options: ['It handles one piece at a time', 'It makes the file smaller', 'It runs on several processors'], why: 'A list would need everything in memory. A generator holds only the current value.' },
          { t: 'output', code: 'def g():\n    yield "a"\n    yield "b"\n\nit = g()\nnext(it)\nprint(next(it))', answer: 'b', why: 'Each `next()` moves forward. The first one used up `a`.' },
          { t: 'output', code: 'squares = (n * n for n in range(3))\nprint(sum(squares))\nprint(sum(squares))', answer: '5\n0', why: 'A generator can be used once. The second time nothing is left.' },
          { t: 'order', ask: 'Yield the even numbers below 5', lines: ['def evens(limit):', '    for n in range(limit):', '        if n % 2 == 0:', '            yield n', 'print(list(evens(5)))'], out: '[0, 2, 4]', why: '`list()` pulls out every value the generator yields.' },
          { t: 'code', ask: 'Write a generator `countdown(n)` that yields n, n - 1, and so on down to 1.', starter: 'def countdown(n):\n    pass\n', solution: 'def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n', check: 'r = countdown(3)\nassert hasattr(r, "__next__"), "countdown should be a generator. Use yield."\nassert list(r) == [3, 2, 1], "countdown(3) should give 3, 2, 1."\nassert list(countdown(0)) == [], "countdown(0) should give nothing."', must: [['yield', 'Use yield to hand out the values.']] },
        ],
      },
    ],
  },
  {
    id: 'objects', title: 'Objects', goal: 'Model things with classes', tier: 2,
    lessons: [
      {
        id: 'classes', title: 'Classes', items: [
          { t: 'learn', title: 'A blueprint', body: 'A class describes a kind of thing. `__init__` sets up each new object, and `self` is the object itself.', code: 'class Goat:\n    def __init__(self, name):\n        self.name = name\n\ng = Goat("Bit")\nprint(g.name)' },
          { t: 'choice', ask: 'In `g = Goat("Bit")`, what is `g`?', options: ['An object made from the class', 'The class itself', 'A string'], why: 'The class is the blueprint. `g` is one goat built from it.' },
          { t: 'output', code: 'class Cup:\n    def __init__(self, size=1):\n        self.size = size\n\na = Cup()\nb = Cup(3)\nprint(a.size + b.size)', answer: '4', why: 'Each object keeps its own `size`: 1 and 3.' },
          { t: 'bug', ask: 'Which line contains the mistake?', code: 'class Dog:\n    def __init__(self, name):\n        name = name\nd = Dog("Rex")\nprint(d.name)', line: 2, fix: '        self.name = name', out: 'Rex', why: 'Without `self.`, the value disappears when `__init__` ends.' },
          { t: 'fill', ask: 'Complete the class', code: '___ Point:\n    def __init__(___, x):\n        self.x = x\nprint(Point(5).x)', blanks: ['class', 'self'], extra: ['def', 'this'], out: '5', why: '`class` starts the blueprint, and `self` comes first in every method.' },
          { t: 'code', ask: 'Write a class `Book` that stores `title` and `pages` when it is created.', starter: '', solution: 'class Book:\n    def __init__(self, title, pages):\n        self.title = title\n        self.pages = pages\n', check: 'assert "Book" in globals(), "Define a class called Book."\nb = Book("Dune", 412)\nassert getattr(b, "title", None) == "Dune", "Store the title as self.title."\nassert getattr(b, "pages", None) == 412, "Store the pages as self.pages."' },
        ],
      },
      {
        id: 'methods', title: 'Methods and state', items: [
          { t: 'learn', title: 'Objects can do things', body: 'A method is a function that belongs to an object. It reads and changes the data through `self`.', code: 'class Counter:\n    def __init__(self):\n        self.n = 0\n    def add(self):\n        self.n += 1\n\nc = Counter()\nc.add()\nc.add()\nprint(c.n)' },
          { t: 'output', code: 'class Lamp:\n    def __init__(self):\n        self.on = False\n    def press(self):\n        self.on = not self.on\n\na = Lamp()\nb = Lamp()\na.press()\nprint(a.on, b.on)', answer: 'True False', why: 'Each lamp has its own state, so pressing one leaves the other alone.' },
          { t: 'bug', ask: 'Which line contains the mistake?', code: 'class Cat:\n    def speak():\n        return "Meow"\nc = Cat()\nprint(c.speak())', line: 1, fix: '    def speak(self):', out: 'Meow', why: 'Python passes the object in automatically, so the method needs a `self` parameter.' },
          { t: 'learn', title: 'How an object prints', body: '`__str__` returns the text to show when the object is printed. Names with double underscores are hooks that Python calls for you.', code: 'class Money:\n    def __init__(self, n):\n        self.n = n\n    def __str__(self):\n        return f"${self.n}"\n\nprint(Money(5))' },
          { t: 'choice', ask: 'Which method does Python call for `len(box)`?', options: ['`__len__`', '`length`', '`__str__`'], why: 'Built-in functions map onto double-underscore methods.' },
          { t: 'code', ask: 'Write a class `Account` that starts with a `balance` of 0. `deposit(n)` adds to it. `withdraw(n)` subtracts, but raises `ValueError` if there is not enough.', starter: 'class Account:\n    def __init__(self):\n        self.balance = 0\n', solution: 'class Account:\n    def __init__(self):\n        self.balance = 0\n\n    def deposit(self, n):\n        self.balance += n\n\n    def withdraw(self, n):\n        if n > self.balance:\n            raise ValueError("not enough money")\n        self.balance -= n\n', check: 'a = Account()\nassert a.balance == 0, "A new account should have a balance of 0."\nassert hasattr(a, "deposit") and hasattr(a, "withdraw"), "Add the methods deposit and withdraw."\na.deposit(50)\na.withdraw(20)\nassert a.balance == 30, "After deposit(50) and withdraw(20) the balance should be 30."\ntry:\n    a.withdraw(100)\nexcept ValueError:\n    pass\nelse:\n    raise AssertionError("Withdrawing more than the balance should raise ValueError.")\nassert a.balance == 30, "A refused withdrawal should not change the balance."' },
        ],
      },
      {
        id: 'inheritance', title: 'Inheritance', items: [
          { t: 'learn', title: 'Build on a class', body: 'Put a parent class in brackets to inherit everything it has. Define a method again to change it.', code: 'class Animal:\n    def speak(self):\n        return "..."\n\nclass Goat(Animal):\n    def speak(self):\n        return "Meh"\n\nprint(Goat().speak())' },
          { t: 'output', code: 'class A:\n    def hi(self):\n        return "A"\n\nclass B(A):\n    pass\n\nprint(B().hi())', answer: 'A', why: '`B` has no `hi` of its own, so Python uses the one from `A`.' },
          { t: 'learn', title: 'super()', body: '`super()` reaches the parent version, so you can extend it instead of rewriting it.', code: 'class User:\n    def __init__(self, name):\n        self.name = name\n\nclass Admin(User):\n    def __init__(self, name):\n        super().__init__(name)\n        self.role = "admin"\n\nprint(Admin("Ana").name)' },
          { t: 'choice', ask: 'A `Car` has an `Engine`. How should you model that?', options: ['Give Car an engine attribute', 'Make Car inherit from Engine', 'Make Engine inherit from Car'], why: 'Inheritance means "is a". For "has a", store one object inside the other.' },
          { t: 'fill', ask: 'Run the parent setup', code: 'class Shape:\n    def __init__(self):\n        self.color = "red"\nclass Box(___):\n    def __init__(self):\n        ___().__init__()\nprint(Box().color)', blanks: ['Shape', 'super'], extra: ['self', 'parent'], out: 'red', why: 'The parent goes in brackets, and `super()` calls its `__init__`.' },
          { t: 'code', ask: '`Square` should inherit from `Rect` and take a single `side`. Do not write a new `area` method.', starter: 'class Rect:\n    def __init__(self, w, h):\n        self.w = w\n        self.h = h\n    def area(self):\n        return self.w * self.h\n', solution: 'class Rect:\n    def __init__(self, w, h):\n        self.w = w\n        self.h = h\n    def area(self):\n        return self.w * self.h\n\nclass Square(Rect):\n    def __init__(self, side):\n        super().__init__(side, side)\n', check: 'assert "Square" in globals(), "Define a class called Square."\nassert issubclass(Square, Rect), "Square should inherit from Rect."\nassert "area" not in Square.__dict__, "Use the inherited area method."\nassert Square(5).area() == 25, "Square(5).area() should be 25."' },
        ],
      },
    ],
  },
  {
    id: 'algorithms', title: 'Algorithms', goal: 'Solve hard problems efficiently', tier: 2,
    lessons: [
      {
        id: 'recursion', title: 'Recursion', items: [
          { t: 'learn', title: 'A function that calls itself', body: 'Solve a small piece, then let the same function solve the rest. The base case is what stops it.', code: 'def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nprint(factorial(4))' },
          { t: 'output', code: 'def f(n):\n    if n == 0:\n        return 0\n    return n + f(n - 1)\n\nprint(f(4))', answer: '10', why: 'It adds 4 + 3 + 2 + 1 + 0.' },
          { t: 'choice', ask: 'What happens without a base case?', options: ['Python stops with a RecursionError', 'It returns None', 'It runs exactly once'], why: 'The calls pile up until Python reaches its limit, about 1000 deep.' },
          { t: 'order', ask: 'Reverse a string with recursion', lines: ['def rev(s):', '    if s == "":', '        return s', '    return rev(s[1:]) + s[0]', 'print(rev("abc"))'], out: 'cba', why: 'Reverse everything after the first letter, then put that letter at the end.' },
          { t: 'output', code: 'def g(n):\n    if n > 0:\n        g(n - 1)\n        print(n)\n\ng(3)', answer: '1\n2\n3', why: 'The inner call finishes before each print, so the smallest number comes first.' },
          { t: 'code', ask: 'Write a recursive `total(data)` that adds the numbers in a list that may contain other lists. `isinstance(x, list)` tells you if `x` is a list.', starter: 'def total(data):\n    pass\n', solution: 'def total(data):\n    result = 0\n    for x in data:\n        if isinstance(x, list):\n            result += total(x)\n        else:\n            result += x\n    return result\n', check: 'assert total([1, 2, 3]) == 6, "total([1, 2, 3]) should be 6."\nassert total([1, [2, 3], [4, [5]]]) == 15, "total([1, [2, 3], [4, [5]]]) should be 15."\nassert total([]) == 0, "total([]) should be 0."' },
        ],
      },
      {
        id: 'search', title: 'Searching and speed', items: [
          { t: 'learn', title: 'How work grows', body: 'Big O describes how the work grows with the input. Checking every item is O(n). Halving what is left each time is O(log n), which is far less.', code: 'n = 1000000\nsteps = 0\nwhile n > 1:\n    n //= 2\n    steps += 1\nprint(steps)' },
          { t: 'choice', ask: 'A loop inside a loop, both over `n` items. How does the work grow?', options: ['O(n²)', 'O(n)', 'O(log n)'], why: 'The inner loop does n steps for each of the n outer rounds.' },
          { t: 'learn', title: 'Binary search', body: 'In a sorted list, look at the middle. Too small? Drop the left half. Too big? Drop the right half. Repeat.', code: 'nums = [2, 5, 8, 12, 16]\nmid = len(nums) // 2\nprint(nums[mid])' },
          { t: 'choice', ask: 'What does binary search need?', options: ['A sorted list', 'A list without duplicates', 'A list with an even length'], why: 'Dropping half only works if everything on that side is known to be too small or too big.' },
          { t: 'choice', ask: 'Which check is fastest with a million items?', options: ['`x in my_set`', '`x in my_list`', 'Both are the same'], why: 'A set goes almost straight to the item, O(1). A list is checked one by one, O(n).' },
          { t: 'bug', ask: 'The loop should find 7 at position 3, but it misses the last item. Which line is wrong?', code: 'nums = [1, 3, 5, 7]\nfound = -1\nfor i in range(len(nums) - 1):\n    if nums[i] == 7:\n        found = i\nprint(found)', line: 2, fix: 'for i in range(len(nums)):', out: '3', why: '`range` already stops one short of its end. Subtracting 1 skips the last item.' },
          { t: 'code', ask: 'Complete `search(nums, target)`: a binary search that returns the position, or -1 if it is missing.', starter: 'def search(nums, target):\n    low = 0\n    high = len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        # compare nums[mid] with target\n        break\n    return -1\n', solution: 'def search(nums, target):\n    low = 0\n    high = len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n', check: 'class _L(list):\n    reads = 0\n    def __getitem__(self, i):\n        _L.reads += 1\n        return list.__getitem__(self, i)\nd = [1, 4, 7, 9, 15, 22]\nfor i, x in enumerate(d):\n    assert search(d, x) == i, f"search({d}, {x}) should return {i}."\nassert search(d, 8) == -1, "A missing number should return -1."\nassert search([], 1) == -1, "An empty list should return -1."\nbig = _L(range(100000))\nassert search(big, 99999) == 99999, "It should work on a big list too."\nassert _L.reads < 200, "It works, but looks at too many items. Drop half of the list each round."' },
        ],
      },
      {
        id: 'memo', title: 'Remember results', items: [
          { t: 'learn', title: 'Do not solve it twice', body: 'Memoization stores answers you have already worked out. For problems that repeat themselves, it turns hours into milliseconds.', code: 'memo = {}\ndef fib(n):\n    if n < 2:\n        return n\n    if n not in memo:\n        memo[n] = fib(n - 1) + fib(n - 2)\n    return memo[n]\n\nprint(fib(50))' },
          { t: 'choice', ask: 'Why is plain recursive Fibonacci slow?', options: ['It works out the same values again and again', 'Addition is slow', 'Recursion is always slow'], why: '`fib(30)` calls itself over a million times, but there are only 31 different answers.' },
          { t: 'learn', title: 'Decorators', body: 'A decorator takes a function and returns an improved one. `@name` above a `def` applies it.', code: 'def loud(f):\n    def wrapper(x):\n        return f(x).upper()\n    return wrapper\n\n@loud\ndef greet(name):\n    return f"hi {name}"\n\nprint(greet("bo"))' },
          { t: 'output', code: 'def plus_one(f):\n    def wrapper(x):\n        return f(x) + 1\n    return wrapper\n\n@plus_one\ndef double(n):\n    return n * 2\n\nprint(double(5))', answer: '11', why: 'The original returns 10, then the wrapper adds 1.' },
          { t: 'fill', ask: 'Let Python remember the results for you', code: 'from functools import cache\n___cache\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\nprint(fib(80))', blanks: ['@'], extra: ['&', '*', 'def '], out: '23416728348467685', why: '`@cache` is a ready-made memoization decorator.' },
          { t: 'code', ask: 'You climb 1 or 2 steps at a time. Write `ways(n)`, the number of ways to climb `n` steps. It has to be fast for `n = 60`.', starter: 'def ways(n):\n    pass\n', solution: 'def ways(n):\n    a, b = 1, 1\n    for _ in range(n):\n        a, b = b, a + b\n    return a\n', check: 'assert ways(1) == 1, "There is 1 way to climb 1 step."\nassert ways(2) == 2, "There are 2 ways to climb 2 steps: 1+1 and 2."\nassert ways(4) == 5, "There are 5 ways to climb 4 steps. The last move came from step n-1 or n-2."\nassert ways(60) == 2504730781961, "ways(60) should be 2504730781961."' },
        ],
      },
    ],
  },
];
