import type { Code } from './types';

const w = (ask: string, starter: string, solution: string, hint: string, rest: Partial<Code> = {}): Code => ({ t: 'code', ask, starter, solution, hint, ...rest });
const out = (o: string, ...must: [string, string][]): Partial<Code> => ({ out: o, ...(must.length ? { must } : {}) });

/** Two short tasks per lesson for writing code yourself. Saved ids use positions, so only add at the end of a list. */
export const write: Record<string, Code[]> = {
  print: [
    w('Print the word `Goat`.', '', 'print("Goat")', 'Write `print`, then brackets, and the word in quotes between them.', out('Goat')),
    w('Print `Up` on one line and `Down` on the next.', '', 'print("Up")\nprint("Down")', 'Each `print()` starts a new line, so you need two of them.', out('Up\nDown')),
  ],
  variables: [
    w('Give the name `lives` the value 3, then print it.', '', 'lives = 3\nprint(lives)', 'First `lives = 3`. On the next line, print the name without quotes.', { out: '3', check: 'assert globals().get("lives") == 3, "Store the number 3 under the name lives."', must: [['print\\(\\s*lives\\s*\\)', 'Print the variable by its name.']] }),
    w('Add 5 to `points`, then print it.', 'points = 20\n', 'points = 20\npoints = points + 5\nprint(points)', 'The new value is the old one plus 5: `points = points + 5`.', { out: '25', check: 'assert globals().get("points") == 25, "Store the new value back in points."' }),
  ],
  numbers: [
    w('Let Python work out 24 times 60, and print the result.', '', 'print(24 * 60)', '`*` multiplies. Put the calculation inside `print()`, without quotes.', out('1440', ['\\*', 'Use * so Python does the calculation.'])),
    w('Print the average of `a` and `b`.', 'a = 8\nb = 14\n', 'a = 8\nb = 14\nprint((a + b) / 2)', 'Add them first, in brackets. Then divide by 2.', out('11.0', ['/', 'Use / to divide.'], ['\\(\\s*[ab]\\s*\\+|=\\s*[ab]\\s*\\+', 'Add a and b first.'])),
  ],
  fstrings: [
    w('Use an f-string to print `Hi Leo`.', 'name = "Leo"\n', 'name = "Leo"\nprint(f"Hi {name}")', 'Start with `print(f"Hi ")` and put `{name}` where the name belongs.', out('Hi Leo', ['f["\']', 'Put an f before the opening quote.'], ['\\{\\s*name\\s*\\}', 'Put {name} inside the string.'])),
    w('Print `3 x 4 = 12`. Let the f-string work out the result.', 'a = 3\nb = 4\n', 'a = 3\nb = 4\nprint(f"{a} x {b} = {a * b}")', 'You need three pairs of braces: `{a}`, `{b}` and `{a * b}`.', out('3 x 4 = 12', ['f["\']', 'Use an f-string.'], ['a\\s*\\*\\s*b|b\\s*\\*\\s*a', 'Work out a * b inside the braces.'])),
  ],
  types: [
    w('`age` is text. Turn it into a number, add 1 and print the result.', 'age = "29"\n', 'age = "29"\nprint(int(age) + 1)', '`int(age)` gives you the number. Then add 1 to it.', out('30', ['int\\(', 'Use int() to turn the text into a number.'])),
    w('Print the word `ha` three times in a row, as `hahaha`, without typing it three times.', 'laugh = "ha"\n', 'laugh = "ha"\nprint(laugh * 3)', 'Multiplying text repeats it.', out('hahaha', ['\\*', 'Use * to repeat the text.'])),
  ],
  strings: [
    w('Print the last letter of `word`. It should work for any word.', 'word = "goat"\n', 'word = "goat"\nprint(word[-1])', 'Position `-1` is always the last letter.', out('t', ['\\[', 'Use square brackets to pick a letter from word.'])),
    w('Print `city` in capitals.', 'city = "Oslo"\n', 'city = "Oslo"\nprint(city.upper())', '`.upper()` goes after the name, and it needs its brackets.', out('OSLO', ['upper\\(\\)', 'Use .upper().'])),
  ],
  compare: [
    w('Print whether `score` is greater than 50. The output is `True` or `False`.', 'score = 72\n', 'score = 72\nprint(score > 50)', 'Put the comparison itself inside `print()`.', out('True', ['>|<', 'Compare score with 50.'])),
    w('Print whether `a` and `b` are the same.', 'a = "goat"\nb = "Goat"\n', 'a = "goat"\nb = "Goat"\nprint(a == b)', 'Two equals signs compare.', out('False', ['==', 'Use == to compare.'])),
  ],
  if: [
    w('Print `Cold` if `temp` is below 5.', 'temp = 2\n', 'temp = 2\nif temp < 5:\n    print("Cold")', 'Write `if temp < 5:` and put the print on the next line, four spaces in.', out('Cold', ['if\\s*\\(?\\s*(temp|5)', 'Use an if that looks at temp.'])),
    w('Print `Even` if `n` is even, otherwise print `Odd`.', 'n = 7\n', 'n = 7\nif n % 2 == 0:\n    print("Even")\nelse:\n    print("Odd")', 'A number is even when `n % 2 == 0`.', out('Odd', ['if', 'Use an if.'], ['else', 'Add an else for the other case.'], ['%', 'Use % to find out whether n is even.'])),
  ],
  elif: [
    w('Print `Low` if `n` is below 10, `Middle` if it is below 100, and `High` otherwise.', 'n = 42\n', 'n = 42\nif n < 10:\n    print("Low")\nelif n < 100:\n    print("Middle")\nelse:\n    print("High")', 'You need `if`, `elif` and `else`, in that order. Start with the smallest limit.', out('Middle', ['elif', 'Use elif for the middle case.'], ['else', 'Finish with else.'])),
    w('Print `Go` only if `ready` is true and `fuel` is above 0. Use a single `if`.', 'ready = True\nfuel = 3\n', 'ready = True\nfuel = 3\nif ready and fuel > 0:\n    print("Go")', '`and` joins two conditions into one.', out('Go', ['\\band\\b', 'Join the two conditions with and.'])),
  ],
  for: [
    w('Print the numbers 0, 1 and 2 with a loop.', '', 'for n in range(3):\n    print(n)', '`range(3)` gives 0, 1 and 2.', out('0\n1\n2', ['\\bfor\\b', 'Use a for loop.'])),
    w('Print each letter of `word` on its own line.', 'word = "hop"\n', 'word = "hop"\nfor letter in word:\n    print(letter)', 'You can loop over text directly: `for letter in word:`', out('h\no\np', ['\\bfor\\b', 'Use a for loop.'])),
  ],
  while: [
    w('Use `while` to count down: 3, 2, 1.', 'n = 3\n', 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1', 'Go on while `n > 0`. Inside the loop, print `n` and then take 1 away.', out('3\n2\n1', ['\\bwhile\\b', 'Use a while loop.'])),
    w('Go through 1 to 9, but stop with `break` when you reach 4. Print each number before that.', '', 'for n in range(1, 10):\n    if n == 4:\n        break\n    print(n)', 'Check for 4 first, and `break` there. The print comes after the check.', out('1\n2\n3', ['\\bbreak\\b', 'Leave the loop with break.'])),
  ],
  patterns: [
    w('Add up the numbers from 1 to 10 with a loop, then print the total.', 'total = 0\n', 'total = 0\nfor n in range(1, 11):\n    total += n\nprint(total)', 'Inside the loop: `total += n`. The print comes after the loop, without indentation.', out('55', ['\\bfor\\b|\\bwhile\\b', 'Use a loop.'])),
    w('Count how many times `o` appears in `text`, using a loop, then print the count.', 'text = "good goat"\n', 'text = "good goat"\ncount = 0\nfor letter in text:\n    if letter == "o":\n        count += 1\nprint(count)', 'Start a counter at 0. Go through the letters and add 1 whenever the letter is `"o"`.', out('3', ['\\bfor\\b', 'Use a for loop.'])),
  ],
  lists: [
    w('Make a list called `pets` with `"cat"` and `"dog"`, then print its first item.', '', 'pets = ["cat", "dog"]\nprint(pets[0])', 'A list has square brackets, with commas between the items. The first position is 0.', { out: 'cat', check: 'assert globals().get("pets") == ["cat", "dog"], "Make a list called pets with cat and dog, in that order."', must: [['pets\\[', 'Take the item from the list with square brackets.']] }),
    w('Add `"rope"` to the end of `bag`, then print how many items it has.', 'bag = ["map", "torch"]\n', 'bag = ["map", "torch"]\nbag.append("rope")\nprint(len(bag))', '`.append()` adds to the end, and `len()` counts.', { out: '3', check: 'assert globals().get("bag") == ["map", "torch", "rope"], "Add rope to the end of bag."', must: [['append', 'Use .append().'], ['len\\(', 'Use len() to count the items.']] }),
  ],
  dicts: [
    w('Print the age of `Bo` from the dictionary.', 'ages = {"Ada": 36, "Bo": 9}\n', 'ages = {"Ada": 36, "Bo": 9}\nprint(ages["Bo"])', 'Put the key in square brackets after the name: `ages["Bo"]`.', out('9', ['ages(\\[|\\.get)', 'Look the age up in ages.'])),
    w('Print every name with its points, like `Ada: 5`, one per line.', 'points = {"Ada": 5, "Bo": 3}\n', 'points = {"Ada": 5, "Bo": 3}\nfor name, value in points.items():\n    print(f"{name}: {value}")', '`points.items()` gives you the key and the value together.', out('Ada: 5\nBo: 3', ['\\bfor\\b', 'Use a for loop.'])),
  ],
  sets: [
    w('Unpack `spot` into `x` and `y` in one line, then print their sum.', 'spot = (4, 7)\n', 'spot = (4, 7)\nx, y = spot\nprint(x + y)', 'Two names on the left, separated by a comma: `x, y = spot`.', { out: '11', check: 'assert (globals().get("x"), globals().get("y")) == (4, 7), "Unpack spot into x and y."' }),
    w('Print how many different numbers are in `nums`.', 'nums = [3, 3, 5, 3, 5, 8]\n', 'nums = [3, 3, 5, 3, 5, 8]\nprint(len(set(nums)))', 'A set keeps each value once. Then count what is left with `len()`.', out('3', ['set\\(|\\{', 'Turn the list into a set.'])),
  ],
  def: [
    w('Write a function `hello()` that prints `Hello`, then call it once.', '', 'def hello():\n    print("Hello")\n\nhello()', 'Start with `def hello():`. Below the function, without indentation, write `hello()`.', { out: 'Hello', check: 'assert callable(globals().get("hello")), "Define a function called hello."', must: [['def\\s+hello', 'Start with def hello():']] }),
    w('Write a function `double(n)` that returns twice `n`.', '', 'def double(n):\n    return n * 2\n', '`return` hands the result back: `return n * 2`.', { check: 'assert callable(globals().get("double")), "Define a function called double."\nassert double(4) is not None, "Use return to hand the result back."\nassert double(4) == 8, "double(4) should be 8."\nassert double(-1) == -2, "double(-1) should be -2."' }),
  ],
  params: [
    w('Write `greet(name="friend")` that returns `Hi` and the name, like `Hi friend`.', '', 'def greet(name="friend"):\n    return f"Hi {name}"\n', 'The default goes into the brackets of the `def` line: `name="friend"`.', { check: 'assert callable(globals().get("greet")), "Define a function called greet."\nassert greet("Bo") == "Hi Bo", "greet(\'Bo\') should return Hi Bo."\nassert greet() == "Hi friend", "greet() without a name should return Hi friend."' }),
    w('Write `total(*numbers)` that returns the sum of all the numbers it is given.', '', 'def total(*numbers):\n    return sum(numbers)\n', 'With the star, `numbers` holds everything that was passed in. `sum()` adds it up.', { check: 'assert callable(globals().get("total")), "Define a function called total."\nassert total(1, 2, 3) == 6, "total(1, 2, 3) should be 6."\nassert total() == 0, "total() without numbers should be 0."', must: [['\\*\\s*\\w+', 'Put a star before the parameter, so it takes any number of values.']] }),
  ],
  errors: [
    w('This program stops with an error. Catch it and print `Not a number` instead.', 'text = "ten"\nprint(int(text))\n', 'text = "ten"\ntry:\n    print(int(text))\nexcept ValueError:\n    print("Not a number")', 'Put `try:` above the print and indent the print. Then add `except ValueError:`.', out('Not a number', ['\\btry\\b', 'Use try and except.'])),
    w('Write `divide(a, b)` that returns `a / b`, or `None` if `b` is 0. Use `try`.', '', 'def divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None\n', 'Dividing by zero raises a `ZeroDivisionError`. Catch that one.', { check: 'assert callable(globals().get("divide")), "Define a function called divide."\nassert divide(6, 3) == 2, "divide(6, 3) should be 2."\nassert divide(1, 0) is None, "divide(1, 0) should return None."', must: [['\\btry\\b', 'Use try and except.']] }),
  ],
  comprehensions: [
    w('Use a comprehension to print a list with each number doubled.', 'nums = [1, 2, 3]\n', 'nums = [1, 2, 3]\nprint([n * 2 for n in nums])', 'First what you want, `n * 2`. Then where it comes from, `for n in nums`.', out('[2, 4, 6]', ['\\[.+\\bfor\\b.+\\]', 'Use a comprehension: a for inside square brackets.'])),
    w('Use a comprehension to print only the numbers above 5.', 'nums = [3, 8, 5, 12]\n', 'nums = [3, 8, 5, 12]\nprint([n for n in nums if n > 5])', 'The `if` that filters goes at the end.', out('[8, 12]', ['\\[.+\\bfor\\b.+\\bif\\b.+\\]', 'Use a comprehension with an if at the end.'])),
  ],
  lambda: [
    w('Print `words` sorted by length, shortest first.', 'words = ["kiwi", "fig", "banana"]\n', 'words = ["kiwi", "fig", "banana"]\nprint(sorted(words, key=len))', '`sorted()` takes a `key`, a function that is called on each word.', out("['fig', 'kiwi', 'banana']", ['key\\s*=', 'Tell sorted what to look at with key=.'])),
    w('Write `apply(f, x)` that calls the function `f` with `x` and returns the result.', '', 'def apply(f, x):\n    return f(x)\n', '`f` is a function like any other, so `f(x)` calls it.', { check: 'assert callable(globals().get("apply")), "Define a function called apply."\nassert apply(len, "goat") == 4, "apply(len, \'goat\') should be 4."\nassert apply(lambda n: n + 1, 1) == 2, "apply(lambda n: n + 1, 1) should be 2."' }),
  ],
  generators: [
    w('Write a generator `letters()` that yields `"a"`, then `"b"`.', '', 'def letters():\n    yield "a"\n    yield "b"\n', 'It looks like a function, with `yield` in place of `return`.', { check: 'assert callable(globals().get("letters")), "Define a generator called letters."\nassert list(letters()) == ["a", "b"], "It should give a, then b."', must: [['\\byield\\b', 'Use yield.']] }),
    w('Write a generator `doubles(nums)` that yields each number times 2.', '', 'def doubles(nums):\n    for n in nums:\n        yield n * 2\n', 'Loop over `nums` and yield one result per round.', { check: 'assert callable(globals().get("doubles")), "Define a generator called doubles."\nassert list(doubles([1, 5])) == [2, 10], "doubles([1, 5]) should give 2, then 10."', must: [['\\byield\\b', 'Use yield.']] }),
  ],
  classes: [
    w('Write a class `Dog` that stores a `name` when it is created.', '', 'class Dog:\n    def __init__(self, name):\n        self.name = name\n', 'You need `def __init__(self, name):` inside the class, and `self.name = name` inside that.', { check: 'assert "Dog" in globals(), "Define a class called Dog."\nassert Dog("Rex").name == "Rex", "Dog(\'Rex\').name should be Rex."' }),
    w('Make a `Cup` with the size 3, call it `mine`, and print its size.', 'class Cup:\n    def __init__(self, size):\n        self.size = size\n\n', 'class Cup:\n    def __init__(self, size):\n        self.size = size\n\nmine = Cup(3)\nprint(mine.size)', 'Call the class like a function: `mine = Cup(3)`. Then reach the size with a dot.', { out: '3', check: 'assert isinstance(globals().get("mine"), Cup), "Store the new cup under the name mine."' }),
  ],
  methods: [
    w('Give `Counter` a method `add()` that raises `count` by 1.', 'class Counter:\n    def __init__(self):\n        self.count = 0\n', 'class Counter:\n    def __init__(self):\n        self.count = 0\n\n    def add(self):\n        self.count += 1\n', 'The method goes inside the class, starts with `self`, and changes `self.count`.', { check: 'c = Counter()\nassert hasattr(c, "add"), "Add a method called add."\nc.add()\nc.add()\nassert c.count == 2, "After two calls of add(), count should be 2."' }),
    w('Make `print(Coin(5))` show `5 cents`.', 'class Coin:\n    def __init__(self, value):\n        self.value = value\n\n\nprint(Coin(5))\n', 'class Coin:\n    def __init__(self, value):\n        self.value = value\n\n    def __str__(self):\n        return f"{self.value} cents"\n\n\nprint(Coin(5))\n', 'Add a method called `__str__` that returns the text.', { out: '5 cents', check: 'assert str(Coin(20)) == "20 cents", "Use the value of the coin, so Coin(20) shows 20 cents."' }),
  ],
  inheritance: [
    w('Write a class `Cat` that inherits from `Animal`. It needs nothing of its own.', 'class Animal:\n    def eat(self):\n        return "munch"\n\n', 'class Animal:\n    def eat(self):\n        return "munch"\n\nclass Cat(Animal):\n    pass\n', 'The parent goes in brackets: `class Cat(Animal):`. `pass` fills an empty class.', { check: 'assert "Cat" in globals(), "Define a class called Cat."\nassert issubclass(Cat, Animal), "Cat should inherit from Animal."\nassert Cat().eat() == "munch", "Cat should have the eat method of Animal."' }),
    w('Write `Duck`, which inherits from `Bird` but makes the sound `Quack`.', 'class Bird:\n    def sound(self):\n        return "Tweet"\n\n', 'class Bird:\n    def sound(self):\n        return "Tweet"\n\nclass Duck(Bird):\n    def sound(self):\n        return "Quack"\n', 'Define `sound` again inside `Duck`. The version of the child wins.', { check: 'assert "Duck" in globals(), "Define a class called Duck."\nassert issubclass(Duck, Bird), "Duck should inherit from Bird."\nassert Duck().sound() == "Quack", "Duck().sound() should return Quack."\nassert Bird().sound() == "Tweet", "Bird should stay as it was."' }),
  ],
  recursion: [
    w('Write a recursive `count(n)` that prints n, n - 1, and so on down to 1.', '', 'def count(n):\n    if n == 0:\n        return\n    print(n)\n    count(n - 1)\n\ncount(3)', 'Stop when `n` is 0. Otherwise print `n` and call `count(n - 1)`. Then try it with `count(3)`.', { check: 'import io, contextlib\nassert callable(globals().get("count")), "Define a function called count."\nseen = io.StringIO()\nwith contextlib.redirect_stdout(seen):\n    count(4)\nassert seen.getvalue().split() == ["4", "3", "2", "1"], "count(4) should print 4, 3, 2 and 1."', must: [['count\\([^)]*-\\s*1\\s*\\)', 'Let count call itself with n - 1.']] }),
    w('Write a recursive `factorial(n)`: `factorial(4)` is 4 * 3 * 2 * 1, and `factorial(0)` is 1.', '', 'def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n - 1)\n', 'The base case returns 1. Every other case is `n` times the factorial of `n - 1`.', { check: 'assert callable(globals().get("factorial")), "Define a function called factorial."\nassert factorial(0) == 1, "factorial(0) should be 1."\nassert factorial(4) == 24, "factorial(4) should be 24."', must: [['factorial\\([^)]*-\\s*1\\s*\\)', 'Let factorial call itself with n - 1.']] }),
  ],
  search: [
    w('Write `find(items, target)` that looks at each item in turn and returns its position, or -1.', '', 'def find(items, target):\n    for i in range(len(items)):\n        if items[i] == target:\n            return i\n    return -1\n', 'Loop over the positions. Return as soon as you find it. `return -1` comes after the loop.', { check: 'assert callable(globals().get("find")), "Define a function called find."\nassert find([4, 7, 9], 7) == 1, "find([4, 7, 9], 7) should be 1."\nassert find([4, 7, 9], 9) == 2, "find([4, 7, 9], 9) should be 2."\nassert find([], 1) == -1, "A missing item should give -1."' }),
    w('Write `has_double(items)` that returns `True` if any item appears twice. Use a set to make it fast.', '', 'def has_double(items):\n    return len(set(items)) != len(items)\n', 'A set drops the copies. So what does it mean if the set is shorter than the list?', { check: 'assert callable(globals().get("has_double")), "Define a function called has_double."\nassert has_double([1, 2, 1]) is True, "has_double([1, 2, 1]) should be True."\nassert has_double([1, 2, 3]) is False, "has_double([1, 2, 3]) should be False."', must: [['set\\(|\\{', 'Use a set.']] }),
  ],
  memo: [
    w('Make `square(n)` remember its results in `memo`, so it calculates each number only once.', 'memo = {}\ncalls = []\n\ndef work(n):\n    calls.append(n)\n    return n * n\n\ndef square(n):\n    return work(n)\n', 'memo = {}\ncalls = []\n\ndef work(n):\n    calls.append(n)\n    return n * n\n\ndef square(n):\n    if n not in memo:\n        memo[n] = work(n)\n    return memo[n]\n', 'If `n` is not in `memo` yet, store `work(n)` there. Then return `memo[n]`.', { check: 'calls.clear()\nmemo.clear()\nassert [square(3), square(3), square(4)] == [9, 9, 16], "square should still give the right results."\nassert calls == [3, 4], "work should run only once for each number."' }),
    w('Write a decorator `shout` that turns the result of a function into capitals.', '\n\n@shout\ndef hi():\n    return "hi"\n\nprint(hi())\n', 'def shout(f):\n    def wrapper():\n        return f().upper()\n    return wrapper\n\n@shout\ndef hi():\n    return "hi"\n\nprint(hi())\n', '`shout(f)` defines a `wrapper` inside, which returns `f().upper()`. At the end it returns `wrapper`.', { out: 'HI', must: [['def\\s+shout', 'Define a function called shout.']] }),
  ],
};
