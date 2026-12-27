/** In-depth help for each lesson. Tests run every example and check that each slip really goes wrong. */
export type Slip = { wrong: string; right: string; why: string };
export type Topic = {
  /** Lesson id. */
  id: string;
  text: string[];
  examples: { note: string; code: string }[];
  slips: Slip[];
  /** For the lesson's final coding task, from a nudge to nearly the answer. */
  hints: string[];
};

export const topics: Topic[] = [
  {
    id: 'print',
    text: ['A program is a list of instructions. Python starts at the first line, finishes it, then moves to the next. It never guesses what you meant, so small details such as a missing quote matter.', '`print` is a function: a ready-made action with a name. The brackets after the name mean "do it now", and whatever is inside them is what it works with.', 'You can give `print` several things separated by commas. It puts one space between them.'],
    examples: [{ note: 'Several values in one print', code: 'print("Score:", 10, "points")' }, { note: 'An empty print makes a blank line', code: 'print("Top")\nprint()\nprint("Bottom")' }, { note: 'Lines starting with # are comments. Python skips them', code: '# This is a note for people\nprint("Hi")' }],
    slips: [{ wrong: 'Print("Hi")', right: 'print("Hi")', why: 'Capital letters matter. The name is all lowercase.' }, { wrong: 'print(Hi)', right: 'print("Hi")', why: 'Without quotes, Python looks for something named Hi.' }],
    hints: ['You need one line that uses `print()`.', 'The text goes inside the brackets, between quotes. Copy it exactly, including the comma and the exclamation mark.'],
  },
  {
    id: 'variables',
    text: ['A variable is a name that points to a value. `city = "Lima"` means: make this value, and call it `city` from now on.', 'Read `=` as "becomes", not "equals". Python works out the right side completely, then gives the result the name on the left. That is why `score = score + 1` makes sense.', 'Choose names that say what the value is. `days_left` helps you next week. `d` does not.'],
    examples: [{ note: 'The right side runs first, using the old value', code: 'score = 5\nscore = score + 1\nprint(score)' }, { note: 'A variable keeps its value even if the one it came from changes', code: 'a = 1\nb = a\na = 99\nprint(b)' }],
    slips: [{ wrong: 'name = "Ada"\nprint("name")', right: 'name = "Ada"\nprint(name)', why: 'Quotes turn the name into plain text.' }, { wrong: '"Ada" = name', right: 'name = "Ada"', why: 'The name goes on the left, the value on the right.' }, { wrong: 'print(total)\ntotal = 5', right: 'total = 5\nprint(total)', why: 'A variable has to exist before you use it.' }],
    hints: ['You need two lines: one to create the variable, one to print it.', 'The first line has this shape: `name = "text"`. In the second, put the name inside `print()` without quotes.'],
  },
  {
    id: 'numbers',
    text: ['Python follows the usual order: brackets first, then `**` (power), then `*`, `/`, `//` and `%`, and finally `+` and `-`. When in doubt, add brackets.', '`//` and `%` belong together. Imagine sharing 17 sweets among 5 children: `17 // 5` is how many each one gets, 3. `17 % 5` is how many are left, 2.', '`%` is more useful than it looks. `n % 2` is 0 for even numbers, and `n % 10` gives the last digit.'],
    examples: [{ note: 'Three kinds of division', code: 'print(17 / 5)\nprint(17 // 5)\nprint(17 % 5)' }, { note: 'Powers and brackets', code: 'print(2 ** 3)\nprint((2 + 3) * 4)' }, { note: 'round() tidies long decimals', code: 'print(round(10 / 3, 2))' }],
    slips: [{ wrong: 'print("5" + "5")', right: 'print(5 + 5)', why: 'Quotes make text, and adding text joins it into 55.' }, { wrong: 'print(1,000 + 1)', right: 'print(1000 + 1)', why: 'A comma separates values. Write big numbers without commas, or as 1_000.' }],
    hints: ['An hour has 60 minutes. How many times does 60 fit into 135, and what is left?', 'Print `minutes // 60` first. The second print uses the same numbers with `%`.'],
  },
  {
    id: 'fstrings',
    text: ['An f-string is text with gaps. The `f` before the quote tells Python to look for curly braces, work out what is inside them, and put the result into the text.', 'Anything that has a value can go in the braces: a variable, a calculation, even a function call. Numbers are turned into text for you.', 'After a colon you can say how to show the value. `{price:.2f}` means two decimals.'],
    examples: [{ note: 'A calculation inside the braces', code: 'price = 4\nprint(f"Three cost {price * 3}")' }, { note: 'Choosing the number of decimals', code: 'pi = 3.14159\nprint(f"{pi:.2f}")' }],
    slips: [{ wrong: 'n = 3\nprint("I have {n}")', right: 'n = 3\nprint(f"I have {n}")', why: 'Without the f, the braces are printed as they are.' }, { wrong: 'n = 3\nprint("I have " + n)', right: 'n = 3\nprint(f"I have {n}")', why: 'You cannot join text and a number with +.' }],
    hints: ['Start with `print(f"")` and write the sentence between the quotes.', 'Replace Mia with `{name}` and 12 with `{age}`. Keep the other words and spaces.'],
  },
  {
    id: 'types',
    text: ['Every value has a type, and the type decides what you can do with it. `5 + 5` adds. `"5" + "5"` joins. The same symbol does different work.', 'The four you meet first are `int` (whole number), `float` (decimal number), `str` (text) and `bool` (`True` or `False`).', 'To convert, use the type like a function: `int("42")`, `str(42)`, `float("2.5")`. This makes a new value. The old one is unchanged unless you store the result.'],
    examples: [{ note: 'int() cuts off decimals. It does not round', code: 'print(int(3.9))\nprint(round(3.9))' }, { note: 'str() lets you join a number to text', code: 'age = 9\nprint("Age " + str(age))' }],
    slips: [{ wrong: 'n = "5"\nint(n)\nprint(n + 1)', right: 'n = "5"\nn = int(n)\nprint(n + 1)', why: 'int() returns a new value. Store it, or it is lost.' }, { wrong: 'print(int("2.5"))', right: 'print(float("2.5"))', why: 'int() only accepts text that is a whole number.' }],
    hints: ['Right now `a + b` would give 1527, because both are text.', 'Wrap each one: `int(a)` and `int(b)`. Add those together inside `print()`.'],
  },
  {
    id: 'strings',
    text: ['A string is a row of characters, and each has a position. Counting starts at 0. In `"goat"`, g is 0, o is 1, a is 2 and t is 3. Negative numbers count from the end, so `-1` is the last one.', 'A slice `[start:end]` includes the start and stops before the end. It helps to think of the numbers as marking the gaps between letters. Leave one out to go all the way: `[2:]` or `[:3]`.', 'Strings never change. `.upper()`, `.replace()` and the others build a new string and return it.'],
    examples: [{ note: 'Slices with one side left out', code: 'word = "mountain"\nprint(word[:5])\nprint(word[5:])' }, { note: 'Handy methods', code: 's = "  Hello  "\nprint(s.strip().lower())\nprint("a-b-c".replace("-", "+"))' }, { note: 'A step of -1 reverses the text', code: 'print("goat"[::-1])' }],
    slips: [{ wrong: 'w = "goat"\nprint(w[4])', right: 'w = "goat"\nprint(w[3])', why: 'Four letters have positions 0 to 3.' }, { wrong: 'w = "goat"\nw[0] = "b"\nprint(w)', right: 'w = "goat"\nw = "b" + w[1:]\nprint(w)', why: 'You cannot edit a string in place. Build a new one.' }],
    hints: ['The first letter is `word[0]`. You can put a method straight after it.', 'Line one prints `word[0].upper()`. Line two prints `len()` of the word.'],
  },
  {
    id: 'compare',
    text: ['A comparison is a question with a yes or no answer. The answer is a real value, `True` or `False`, which you can print or store like any other.', '`=` gives a name to a value. `==` asks whether two values are equal. Mixing them up is the most common slip in every language.', 'You can chain comparisons the way you would in maths: `0 < x < 10`.'],
    examples: [{ note: 'Storing an answer', code: 'age = 20\nis_adult = age >= 18\nprint(is_adult)' }, { note: 'Chained comparison', code: 'x = 7\nprint(0 < x < 10)' }, { note: 'Ignore capitals by lowering both sides', code: 'print("Cat".lower() == "cat")' }],
    slips: [{ wrong: 'print(5 = 5)', right: 'print(5 == 5)', why: 'Comparing takes two equals signs.' }, { wrong: 'print("5" == 5)', right: 'print(int("5") == 5)', why: 'Text and a number are never equal, even if they look alike.' }, { wrong: 'print(5 => 3)', right: 'print(5 >= 3)', why: 'The equals sign comes second, as in "greater than or equal".' }],
    hints: ['An even number has nothing left over when you divide by 2. Which symbol gives what is left over?', 'Compare `n % 2` with 0 using `==`, and store the answer in `is_even`.'],
  },
  {
    id: 'if',
    text: ['`if` lets a program choose. Python checks the condition. If it is true, the indented block runs. If not, Python skips to the first line that is not indented.', 'Indentation is part of the language. Every line pushed in by four spaces belongs to the `if`. When the indentation ends, so does the block.', '`else` has no condition of its own. It simply means "in every other case".'],
    examples: [{ note: 'The last line is outside the block, so it always runs', code: 'x = 2\nif x > 5:\n    print("big")\n    print("really")\nprint("always")' }, { note: 'One block or the other, never both', code: 'n = 7\nif n % 2 == 0:\n    print("even")\nelse:\n    print("odd")' }],
    slips: [{ wrong: 'x = 9\nif x > 5\n    print("big")', right: 'x = 9\nif x > 5:\n    print("big")', why: 'The line ends with a colon.' }, { wrong: 'x = 9\nif x > 5:\nprint("big")', right: 'x = 9\nif x > 5:\n    print("big")', why: 'The block needs four spaces in front.' }],
    hints: ['"18 or more" is written `age >= 18`.', 'You need four lines: `if age >= 18:`, an indented print, `else:`, and another indented print.'],
  },
  {
    id: 'elif',
    text: ['With `if`, `elif` and `else`, Python goes down the list and stops at the first condition that is true. Later ones are not even looked at, so put the most specific case first.', 'Separate `if` statements behave differently: each one is checked, and several may run.', '`and` needs both sides to be true, `or` needs at least one, and `not` flips the answer. Brackets make a mixed condition easier to read.'],
    examples: [{ note: 'Order matters: the strictest test comes first', code: 'score = 95\nif score >= 90:\n    print("A")\nelif score >= 70:\n    print("B")\nelse:\n    print("C")' }, { note: 'Two separate ifs can both run', code: 'n = 6\nif n % 2 == 0:\n    print("even")\nif n % 3 == 0:\n    print("divides by 3")' }],
    slips: [{ wrong: 'n = 5\nif n == 1 or 2:\n    print("yes")\nelse:\n    print("no")', right: 'n = 5\nif n == 1 or n == 2:\n    print("yes")\nelse:\n    print("no")', why: 'Each side of `or` must be a full comparison. A bare 2 counts as true.' }, { wrong: 's = 95\nif s >= 70:\n    print("B")\nelif s >= 90:\n    print("A")', right: 's = 95\nif s >= 90:\n    print("A")\nelif s >= 70:\n    print("B")', why: 'The wider test comes first and catches everything.' }],
    hints: ['15 divides by both 3 and 5. If you test for 3 first, you will never reach the "both" case.', 'Start with `if n % 3 == 0 and n % 5 == 0:`. Then use one `elif` for 3 and another for 5.'],
  },
  {
    id: 'for',
    text: ['A `for` loop takes the items of something one at a time. Each round, the loop variable gets the next item, and the indented block runs.', '`range(stop)` counts from 0 and stops before `stop`, so `range(5)` gives five numbers: 0 to 4. `range(start, stop, step)` gives you full control.', 'The variable name is up to you. `i` is common for counting. For real things use a real name, such as `for letter in word`.'],
    examples: [{ note: 'Counting down', code: 'for n in range(3, 0, -1):\n    print(n)' }, { note: 'enumerate gives the position and the item', code: 'for i, letter in enumerate("abc"):\n    print(i, letter)' }],
    slips: [{ wrong: 'for n in range(1, 3):\n    print(n)', right: 'for n in range(1, 4):\n    print(n)', why: 'To include 3, the stop value has to be 4.' }, { wrong: 'for n in 3:\n    print(n)', right: 'for n in range(3):\n    print(n)', why: 'You cannot loop over a single number. range() turns it into a count.' }],
    hints: ['The numbers go up by 2. The third value in `range()` is the step.', 'Start at 2 and choose a stop just past 10, for example `range(2, 11, 2)`. Print the loop variable inside.'],
  },
  {
    id: 'while',
    text: ['`while` checks its condition, runs the block, then goes back and checks again. It stops the first time the condition is false.', 'Three things have to be right: a starting value, a condition, and a change inside the block that brings you closer to the end. Forget the change and the loop runs forever.', 'Use `for` when you know what you are looping over. Use `while` when you are waiting for something to happen.'],
    examples: [{ note: 'Watch n change on every round', code: 'n = 20\nwhile n > 1:\n    n = n // 2\n    print(n)' }, { note: 'while True with a break in the middle', code: 'n = 0\nwhile True:\n    n += 1\n    if n * n > 50:\n        break\nprint(n)' }],
    slips: [{ wrong: 'n = 3\nwhile n < 0:\n    print(n)\n    n -= 1', right: 'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1', why: 'The loop runs while the condition is true. If it is false at the start, nothing happens.' }, { wrong: 'n = 0\nwhile n < 3:\n    n += 1\n    print(n)', right: 'n = 0\nwhile n < 3:\n    print(n)\n    n += 1', why: 'To print 0, 1, 2, print before you add.' }],
    hints: ['Keep going while the coins are below 1000. Two things change each round.', 'Inside `while coins < 1000:`, double `coins` and add 1 to `years`. Print `years` after the loop, not indented.'],
  },
  {
    id: 'patterns',
    text: ['Many problems share one shape: start with an empty result, go through the items, and update the result as you go. The start is 0 for a sum or a count, and an empty string or list when you are collecting things.', 'Where you put the final `print` matters. Indented, it shows every step. Not indented, it shows only the answer.', 'With nested loops, the inner loop starts again from the beginning on every round of the outer one. Try stepping through one to see it.'],
    examples: [{ note: 'Find the largest number', code: 'nums = [4, 9, 2]\nbest = nums[0]\nfor n in nums:\n    if n > best:\n        best = n\nprint(best)' }, { note: 'Build up text', code: 'word = ""\nfor letter in "goat":\n    word = letter + word\nprint(word)' }],
    slips: [{ wrong: 'for n in range(1, 4):\n    total = 0\n    total += n\nprint(total)', right: 'total = 0\nfor n in range(1, 4):\n    total += n\nprint(total)', why: 'Set the start value before the loop. Inside, it is reset every round.' }],
    hints: ['Text can be multiplied: `"*" * 3` gives `***`.', 'Loop with `for n in range(1, 5):` and print `"*" * n` inside.'],
  },
  {
    id: 'lists',
    text: ['A list holds values in order, and it can change. You can add, remove and replace items at any time.', 'Methods such as `.append()` and `.sort()` change the list itself and return `None`. The function `sorted()` leaves the list alone and returns a new one.', 'Two names can point to the same list. `b = a` does not copy it, so a change through `b` shows up in `a`. Use `a.copy()` when you want a separate one.'],
    examples: [{ note: 'Changing a list', code: 'bag = ["map", "rope"]\nbag.append("torch")\nbag[0] = "compass"\nbag.remove("rope")\nprint(bag)' }, { note: 'Slices work as they do with text', code: 'nums = [10, 20, 30, 40]\nprint(nums[1:3])\nprint(nums[-1])' }, { note: 'A real copy', code: 'a = [1, 2]\nb = a.copy()\nb.append(3)\nprint(a, b)' }],
    slips: [{ wrong: 'nums = [2, 1]\nnums = nums.sort()\nprint(nums)', right: 'nums = [2, 1]\nnums.sort()\nprint(nums)', why: '.sort() returns None, so storing it throws your list away.' }, { wrong: 'nums = [1, 2]\nprint(nums[len(nums)])', right: 'nums = [1, 2]\nprint(nums[-1])', why: 'The last position is one less than the length.' }],
    hints: ['Go through `nums` one at a time and decide for each number whether to keep it.', 'Inside `for n in nums:`, test `if n > 10:` and use `big.append(n)`. Print `big` after the loop.'],
  },
  {
    id: 'dicts',
    text: ['A dictionary works like a phone book: you look up a key and get its value. Each key appears once. Setting it again replaces the value.', 'Looping over a dictionary gives you the keys. Use `.values()` for the values, or `.items()` for both at once.', 'Asking for a missing key with `d[key]` stops the program. Test with `key in d` first, or use `d.get(key, fallback)`.'],
    examples: [{ note: 'Test for a key before using it', code: 'ages = {"Ana": 30}\nif "Ben" in ages:\n    print(ages["Ben"])\nelse:\n    print("unknown")' }, { note: 'A list inside a dictionary', code: 'trip = {"name": "Alps", "days": [1, 2, 3]}\nprint(len(trip["days"]))' }, { note: 'Remove an entry', code: 'd = {"a": 1, "b": 2}\ndel d["a"]\nprint(d)' }],
    slips: [{ wrong: 'd = {"tea": 2}\nprint(d["milk"])', right: 'd = {"tea": 2}\nprint(d.get("milk", 0))', why: 'The key does not exist, so square brackets fail.' }, { wrong: 'd = {"tea": 2}\nfor k, v in d:\n    print(k, v)', right: 'd = {"tea": 2}\nfor k, v in d.items():\n    print(k, v)', why: 'You need .items() to get keys and values together.' }],
    hints: ['Loop over the cart, not over the prices. Each `item` is also a key in `prices`.', 'Start with `total = 0`. In the loop, add `prices[item]` to it. Print `total` at the end.'],
  },
  {
    id: 'sets',
    text: ['Use a tuple for a small group of values that belong together and will not change, such as a point or a date. Unpacking gives each part a name.', 'Use a set when you care about which values exist, not their order or how often they appear. Checking `x in my_set` is fast even with millions of items.', 'Sets combine like circles in a diagram: `a & b` is in both, `a | b` is in either, and `a - b` is only in a.'],
    examples: [{ note: 'A function can return a tuple', code: 'low, high = min(4, 9), max(4, 9)\nprint(low, high)' }, { note: 'Combining sets', code: 'a = {1, 2, 3}\nb = {3, 4}\nprint(a & b)\nprint(a - b)' }, { note: 'An empty set needs set()', code: 'print(type({}).__name__)\nprint(type(set()).__name__)' }],
    slips: [{ wrong: 'x, y = (1, 2, 3)\nprint(x)', right: 'x, y, z = (1, 2, 3)\nprint(x)', why: 'You need exactly one name for each value.' }, { wrong: 's = {1, 2}\nprint(s[0])', right: 's = {1, 2}\nprint(min(s))', why: 'Sets have no positions.' }],
    hints: ['A set removes duplicates for you, and `len()` counts what is left.', 'Split the text into words, turn that into a set, then count it: `len(set(...))`.'],
  },
  {
    id: 'def',
    text: ['`def` stores a recipe. Nothing runs until you call the function by writing its name with brackets.', 'The names in the brackets are parameters. When you call the function, they receive the values you pass, in order.', '`return` ends the function and hands back a value. `print` only shows something on the screen. If you want to keep using a result, return it.'],
    examples: [{ note: 'A returned value can be used again', code: 'def double(n):\n    return n * 2\n\nprint(double(double(3)))' }, { note: 'return ends the function at once', code: 'def sign(n):\n    if n < 0:\n        return "minus"\n    return "plus"\n\nprint(sign(-4))' }],
    slips: [{ wrong: 'def add(a, b):\n    print(a + b)\n\ntotal = add(1, 2) + 1', right: 'def add(a, b):\n    return a + b\n\ntotal = add(1, 2) + 1', why: 'Printing gives nothing back, so there is no number to add to.' }, { wrong: 'def hi():\n    return "hi"\n\nprint(hi)', right: 'def hi():\n    return "hi"\n\nprint(hi())', why: 'Without brackets you get the function itself, not its result.' }],
    hints: ['The area of a rectangle is width times height.', 'Replace `pass` with one line that starts with `return`. Do not use `print`.'],
  },
  {
    id: 'params',
    text: ['A default value makes an argument optional. Parameters with defaults go after the ones without.', 'Naming arguments, as in `greet("Ana", word="Hola")`, lets you skip some and makes the call explain itself.', 'Names created inside a function live only while it runs. This is called scope. It means functions cannot trip over each other. Pass in what they need, and return what they make.'],
    examples: [{ note: 'Named arguments can come in any order', code: 'def box(w, h, d=1):\n    return w * h * d\n\nprint(box(h=3, w=2))' }, { note: '**options collects named arguments into a dictionary', code: 'def show(**options):\n    return options\n\nprint(show(size=3, color="red"))' }],
    slips: [{ wrong: 'def add(x, items=[]):\n    items.append(x)\n    return items\n\nadd(1)\nprint(add(2))', right: 'def add(x, items=None):\n    items = items or []\n    items.append(x)\n    return items\n\nadd(1)\nprint(add(2))', why: 'A default list is created once and shared by every call. Use None instead.' }, { wrong: 'def f(a=1, b):\n    return a + b', right: 'def f(b, a=1):\n    return a + b', why: 'Parameters with a default have to come last.' }],
    hints: ['Put the default in the first line: `def tip(bill, percent=10):`', '10 percent of a bill is `bill * 10 / 100`. Use `percent` in place of the 10, and return the result.'],
  },
  {
    id: 'errors',
    text: ['An error message is help, not a telling-off. Read the last part first: it names the type of error and what went wrong. Then look at the line number.', 'With `try` and `except` you say what to do when a certain error happens. Keep the `try` block short, so you know which line you are protecting.', '`raise` is for your own functions. If you are given something that makes no sense, stop with a clear message instead of returning a wrong answer.'],
    examples: [{ note: 'else runs only if nothing went wrong', code: 'try:\n    n = int("7")\nexcept ValueError:\n    print("not a number")\nelse:\n    print(n + 1)' }, { note: 'finally always runs', code: 'try:\n    print(10 / 0)\nexcept ZeroDivisionError:\n    print("cannot divide")\nfinally:\n    print("finished")' }],
    slips: [{ wrong: 'try:\n    print(int("x"))\nexcept TypeError:\n    print("oops")', right: 'try:\n    print(int("x"))\nexcept ValueError:\n    print("oops")', why: 'except only catches the type you name. int("x") raises ValueError.' }],
    hints: ['`int(text)` raises `ValueError` when the text is not a number. That is the error to catch.', 'Put `return int(text)` inside `try:`. Below it, write `except ValueError:` with `return 0` inside.'],
  },
  {
    id: 'comprehensions',
    text: ['A comprehension is a loop that builds a collection, written in one line. These two do the same: a loop with `.append()`, and `[expression for item in items if condition]`.', 'Read it from the middle: "for each item in items, if the condition holds, take the expression".', 'If it does not fit comfortably on one line, or needs two conditions, a normal loop is usually kinder to the reader.'],
    examples: [{ note: 'The same thing as a loop and as a comprehension', code: 'out = []\nfor n in range(5):\n    if n % 2 == 0:\n        out.append(n * n)\nprint(out)\nprint([n * n for n in range(5) if n % 2 == 0])' }, { note: 'if and else in front choose a value', code: 'print(["even" if n % 2 == 0 else "odd" for n in range(3)])' }],
    slips: [{ wrong: 'print([if n > 1 n for n in range(4)])', right: 'print([n for n in range(4) if n > 1])', why: 'The filter goes at the end.' }, { wrong: 'print([n for n in range(3) if n > 0 else 9])', right: 'print([n if n > 0 else 9 for n in range(3)])', why: 'With an else you are choosing a value, so it goes in front of the for.' }],
    hints: ['Three parts: what to collect, the loop, and the filter.', 'Collect `n.upper()`, loop with `for n in names`, and filter with `if len(n) > 3`. Put square brackets around all of it.'],
  },
  {
    id: 'lambda',
    text: ['In Python you can hand a function to another function. `sorted(words, key=len)` says: call `len` on every word, and sort by those results.', 'The `key` function gets one item and returns the thing to compare. The items themselves stay unchanged.', '`lambda p: p[1]` is short for a function that takes `p` and returns `p[1]`. If it needs a name or more than one expression, write a normal `def`.'],
    examples: [{ note: 'The lambda and the def do the same', code: 'def second(p):\n    return p[1]\n\npeople = [("Ana", 30), ("Bo", 22)]\nprint(sorted(people, key=second))\nprint(sorted(people, key=lambda p: p[1]))' }, { note: 'Sort by one thing, then another', code: 'words = ["bb", "a", "aa"]\nprint(sorted(words, key=lambda w: (len(w), w)))' }],
    slips: [{ wrong: 'print(sorted(["bb", "a"], key=len()))', right: 'print(sorted(["bb", "a"], key=len))', why: 'Pass the function itself. Brackets would call it right away.' }, { wrong: 'print(sorted(["a", "B"]))', right: 'print(sorted(["a", "B"], key=str.lower))', why: 'Capitals sort before lowercase letters unless you compare them the same way.' }],
    hints: ['Each product is a dictionary, so its price is `p["price"]`. That is what the key should return.', 'Loop over `sorted(products, key=lambda p: p["price"])` and print `p["name"]`.'],
  },
  {
    id: 'generators',
    text: ['A normal function runs, returns once and is finished. A generator pauses at each `yield`, hands out a value, and carries on from the same spot when you ask for the next one.', 'Calling a generator function does not run it. It gives you an object that a `for` loop, `next()`, `sum()` or `list()` can draw values from.', 'Only one value exists at a time, so a generator can describe a huge or even endless series.'],
    examples: [{ note: 'An endless series, stopped by the caller', code: 'def naturals():\n    n = 1\n    while True:\n        yield n\n        n += 1\n\nfor n in naturals():\n    if n > 3:\n        break\n    print(n)' }, { note: 'Watch when each part runs', code: 'def talk():\n    print("starting")\n    yield 1\n    print("again")\n    yield 2\n\nfor n in talk():\n    print(n)' }],
    slips: [{ wrong: 'def g():\n    for n in range(3):\n        return n\n\nprint(g())', right: 'def g():\n    for n in range(3):\n        yield n\n\nprint(list(g()))', why: 'return ends the function on the first round. yield only pauses it.' }],
    hints: ['Use a `while` loop that runs as long as `n` is above 0.', 'Inside the loop, `yield n` first and then subtract 1 from `n`.'],
  },
  {
    id: 'classes',
    text: ['A class bundles data with the functions that work on it. The class is the blueprint, and each object made from it has its own data.', 'When you write `Goat("Bit")`, Python creates an empty object and calls `__init__` with that object as `self`. Your job there is to store what the object needs to remember.', '`self.name` belongs to the object and lasts. A plain `name` is an ordinary variable that disappears when the method ends.'],
    examples: [{ note: 'Two objects, separate data', code: 'class Goat:\n    def __init__(self, name):\n        self.name = name\n        self.legs = 4\n\na = Goat("Bit")\nb = Goat("Byte")\na.name = "Bob"\nprint(a.name, b.name)' }],
    slips: [{ wrong: 'class Cup:\n    def __init__(size):\n        self.size = size\n\nprint(Cup(3).size)', right: 'class Cup:\n    def __init__(self, size):\n        self.size = size\n\nprint(Cup(3).size)', why: 'self always comes first.' }, { wrong: 'class Cup:\n    def init(self):\n        self.size = 1\n\nprint(Cup().size)', right: 'class Cup:\n    def __init__(self):\n        self.size = 1\n\nprint(Cup().size)', why: 'The name has two underscores on each side. Otherwise Python never calls it.' }],
    hints: ['Start with `class Book:` and give it an `__init__` method that takes `self`, `title` and `pages`.', 'Inside `__init__`, write `self.title = title`, and do the same for `pages`.'],
  },
  {
    id: 'methods',
    text: ['`c.add()` is short for `Counter.add(c)`. That is why every method has `self` first: Python fills in the object for you.', 'Methods are the right place for rules. If `withdraw` refuses to go below zero, no other part of the program can break that rule by accident.', 'Double-underscore methods connect your class to the language: `__str__` for `print`, `__len__` for `len`, `__eq__` for `==`, and `__add__` for `+`.'],
    examples: [{ note: 'One method calling another', code: 'class Lamp:\n    def __init__(self):\n        self.on = False\n    def toggle(self):\n        self.on = not self.on\n    def blink(self):\n        self.toggle()\n        self.toggle()\n\nlamp = Lamp()\nlamp.toggle()\nlamp.blink()\nprint(lamp.on)' }, { note: 'Teaching == what equal means', code: 'class Point:\n    def __init__(self, x):\n        self.x = x\n    def __eq__(self, other):\n        return self.x == other.x\n\nprint(Point(2) == Point(2))' }],
    slips: [{ wrong: 'class C:\n    def __init__(self):\n        self.n = 0\n    def add(self):\n        n += 1\n\nc = C()\nc.add()\nprint(c.n)', right: 'class C:\n    def __init__(self):\n        self.n = 0\n    def add(self):\n        self.n += 1\n\nc = C()\nc.add()\nprint(c.n)', why: 'The data belongs to the object, so you reach it through self.' }],
    hints: ['Both methods take `self` and `n`, and both change `self.balance`.', 'In `withdraw`, check first: `if n > self.balance:` then `raise ValueError("not enough money")`. Subtract after that.'],
  },
  {
    id: 'inheritance',
    text: ['A child class starts with everything its parent has. You then add methods or replace them.', 'When you call a method, Python looks in the object\'s own class first, then in the parent, and so on upward. The first match wins.', 'If the child has its own `__init__`, the parent\'s one does not run by itself. Call it with `super().__init__(...)`. And use inheritance only when "is a" is true: a square is a rectangle, but a car is not an engine.'],
    examples: [{ note: 'Extending the parent version', code: 'class Animal:\n    def describe(self):\n        return "an animal"\n\nclass Goat(Animal):\n    def describe(self):\n        return super().describe() + " with horns"\n\nprint(Goat().describe())' }, { note: 'A child object counts as the parent type too', code: 'class Animal:\n    pass\n\nclass Goat(Animal):\n    pass\n\nprint(isinstance(Goat(), Animal))' }],
    slips: [{ wrong: 'class A:\n    def __init__(self):\n        self.x = 1\n\nclass B(A):\n    def __init__(self):\n        self.y = 2\n\nprint(B().x)', right: 'class A:\n    def __init__(self):\n        self.x = 1\n\nclass B(A):\n    def __init__(self):\n        super().__init__()\n        self.y = 2\n\nprint(B().x)', why: 'Without super(), the parent never sets up its data.' }],
    hints: ['Keep `Rect` as it is and add a new class below it: `class Square(Rect):`', 'Its `__init__` takes `self` and `side`, and passes the side twice: `super().__init__(side, side)`.'],
  },
  {
    id: 'recursion',
    text: ['A recursive function solves a problem by solving a smaller version of the same problem. Two parts are needed: a base case that answers directly, and a step that gets closer to it.', 'When you write one, assume the call for the smaller problem already works. Then you only have to decide what to do with its answer.', 'Each call has its own variables and waits for the inner one to finish. Step through a small example to see the calls stack up and unwind.'],
    examples: [{ note: 'Step through this one', code: 'def total(n):\n    if n == 0:\n        return 0\n    rest = total(n - 1)\n    return n + rest\n\nprint(total(3))' }, { note: 'Counting digits', code: 'def digits(n):\n    if n < 10:\n        return 1\n    return 1 + digits(n // 10)\n\nprint(digits(5280))' }],
    slips: [{ wrong: 'def f(n):\n    if n == 0:\n        return 1\n    n * f(n - 1)\n\nprint(f(3))', right: 'def f(n):\n    if n == 0:\n        return 1\n    return n * f(n - 1)\n\nprint(f(3))', why: 'The step needs a return too, or the answer is lost on the way back.' }],
    hints: ['Go through the items. A plain number is added directly. For a list, let `total` work out its sum.', 'Start with `result = 0`. For each `x`, add `total(x)` if `isinstance(x, list)`, otherwise add `x`. Return `result` after the loop.'],
  },
  {
    id: 'search',
    text: ['Big O says how the work grows, not how many seconds it takes. If the input gets 10 times bigger, O(n) does 10 times the work, O(n²) does 100 times, and O(log n) only a few steps more.', 'Binary search keeps two markers, `low` and `high`, around the part that might hold the answer. Each round looks at the middle and throws half away. A million items take about 20 looks.', 'The tricky part is the edges. After looking at `mid`, leave it out: move to `mid + 1` or `mid - 1`. Otherwise the loop can get stuck.'],
    examples: [{ note: 'How many looks does it take?', code: 'low, high, looks = 0, 1000000, 0\nwhile low < high:\n    mid = (low + high) // 2\n    looks += 1\n    if mid < 777777:\n        low = mid + 1\n    else:\n        high = mid\nprint(low, looks)' }, { note: 'Python has one built in', code: 'from bisect import bisect_left\nnums = [2, 5, 8, 12]\nprint(bisect_left(nums, 8))' }],
    slips: [{ wrong: 'nums = [9, 1, 5]\nfrom bisect import bisect_left\nprint(nums[bisect_left(nums, 1)])', right: 'nums = sorted([9, 1, 5])\nfrom bisect import bisect_left\nprint(nums[bisect_left(nums, 1)])', why: 'On an unsorted list, binary search throws away the wrong half.' }],
    hints: ['There are three cases for `nums[mid]`: equal to the target, too small, or too big.', 'Equal: return `mid`. Too small: `low = mid + 1`. Otherwise: `high = mid - 1`. Remove the `break`.'],
  },
  {
    id: 'memo',
    text: ['Some problems ask the same smaller question many times. Memoization answers each one once and keeps the answer in a dictionary.', 'You can often turn it around: start from the smallest answer and build upward. For Fibonacci you only need to remember the last two values.', 'A decorator wraps a function. `@cache` above `def fib` means `fib = cache(fib)`: same name, but now it remembers.'],
    examples: [{ note: 'Counting the calls without a memory', code: 'calls = 0\ndef fib(n):\n    global calls\n    calls += 1\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\nfib(15)\nprint(calls)' }, { note: 'Building upward', code: 'a, b = 0, 1\nfor _ in range(10):\n    a, b = b, a + b\nprint(a)' }],
    slips: [{ wrong: 'def loud(f):\n    def wrapper(x):\n        return f(x).upper()\n    return wrapper("a")\n\n@loud\ndef hi(n):\n    return "hi " + n\n\nprint(hi("bo"))', right: 'def loud(f):\n    def wrapper(x):\n        return f(x).upper()\n    return wrapper\n\n@loud\ndef hi(n):\n    return "hi " + n\n\nprint(hi("bo"))', why: 'A decorator returns the wrapper itself. It must not call it.' }],
    hints: ['To reach step n, you came from step n-1 or n-2. So `ways(n)` is `ways(n - 1) + ways(n - 2)`, just like Fibonacci.', 'Plain recursion is too slow for 60. Put `from functools import cache` at the top and `@cache` above the function, or build upward with two variables. `ways(0)` and `ways(1)` are both 1.'],
  },
];

export const errorGuide: { name: string; means: string; check: string; code: string }[] = [
  { name: 'SyntaxError', means: 'Python cannot read the line, so nothing ran at all.', check: 'Look for a missing colon, bracket or quote. The real mistake is sometimes at the end of the line above.', code: 'print("Hi"' },
  { name: 'IndentationError', means: 'The spaces at the start of a line do not fit.', check: 'Lines after a colon need four spaces. Lines in the same block need the same number.', code: 'if True:\nprint("Hi")' },
  { name: 'NameError', means: 'Python does not know that name.', check: 'Check the spelling and capitals. Was it created before this line? Did you mean text, with quotes?', code: 'print(scroe)' },
  { name: 'TypeError', means: 'The types do not fit together, or a function got the wrong number of arguments.', check: 'Print `type(x)` to see what you really have. Convert with `int()` or `str()`.', code: 'print("Age: " + 5)' },
  { name: 'ValueError', means: 'The type is right, but the value cannot be used.', check: 'Often `int()` on text that is not a number. Print the value just before the line.', code: 'int("cat")' },
  { name: 'IndexError', means: 'That position does not exist in the list or text.', check: 'Positions go from 0 to the length minus one.', code: 'nums = [1, 2]\nprint(nums[2])' },
  { name: 'KeyError', means: 'The dictionary has no such key.', check: 'Check the spelling, or use `.get()` with a fallback.', code: 'print({"a": 1}["b"])' },
  { name: 'AttributeError', means: 'The value has no method or attribute with that name.', check: 'Check the spelling. If it says NoneType, an earlier function returned nothing.', code: '"hi".push("!")' },
  { name: 'ZeroDivisionError', means: 'You divided by zero.', check: 'Test the number first, for example with `if n != 0:`.', code: 'print(1 / 0)' },
  { name: 'RecursionError', means: 'A function called itself too many times.', check: 'Is there a base case, and does every call get closer to it?', code: 'def f():\n    f()\nf()' },
];
