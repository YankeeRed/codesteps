import type { Code, Test } from './types';

/** One part of a project. `solution` is the whole program at the end of it, and `body` teaches what is new. */
export type Part = { title: string; body: string; hint: string; solution: string; tests: Test[]; must?: [string, string][] };
export type Project = { id: string; unit: string; title: string; about: string; start: string; parts: Part[]; ideas: string[] };

export const asTask = (part: Part): Code => ({ t: 'code', ask: part.title, starter: '', solution: part.solution, tests: part.tests, must: part.must, hint: part.hint });

const fixed = (n: number) => `import random\nrandom.randint = lambda a, b: ${n}`;

const quiz = (a: string, more = '') => `score = 0

answer = input("What is the capital of France? ")
if ${a}:
    print("Correct!")
    score = score + 1
else:
    print("Not quite. It is Paris.")
${more}`;
const maths = `
answer = input("What is 7 times 8? ")
if answer.strip() == "56":
    print("Correct!")
    score = score + 1
else:
    print("Not quite. It is 56.")
`;

const guess = (body: string, before = '', after = 'print("You got it!")') => `import random

secret = random.randint(1, 20)
${before}guess = int(input("Guess a number from 1 to 20: "))
while guess != secret:
${body}    guess = int(input("Guess again: "))
${after}
`;

const todo = (...branches: string[]) => `tasks = []

while True:
    command = input("add, show, done or quit? ")
    if command == "quit":
        print("Bye!")
        break
${branches.join('')}`;
const tAdd = `    elif command == "add":
        tasks.append(input("Task: "))
        print("Added.")
`;
const tShow = `    elif command == "show":
        for number, task in enumerate(tasks, start=1):
            print(f"{number}. {task}")
`;
const tShow2 = `    elif command == "show":
        if not tasks:
            print("Nothing to do.")
        for number, task in enumerate(tasks, start=1):
            print(f"{number}. {task}")
`;
const tDone = `    elif command == "done":
        number = int(input("Number: "))
        finished = tasks.pop(number - 1)
        print(f"Finished: {finished}")
`;

const cF = `def to_fahrenheit(c):
    return c * 9 / 5 + 32
`;
const cC = `
def to_celsius(f):
    return (f - 32) * 5 / 9
`;
const cAsk = `
def ask_number(question):
    while True:
        try:
            return float(input(question))
        except ValueError:
            print("Please type a number.")
`;
const cMain = (tail = '') => `
unit = input("Convert from C or F? ").strip().upper()
if unit == "C":
    c = ask_number("Degrees C: ")
    print(f"{c:.1f} C is {to_fahrenheit(c):.1f} F")
elif unit == "F":
    f = ask_number("Degrees F: ")
    print(f"{f:.1f} F is {to_celsius(f):.1f} C")
${tail}`;

const wWords = (clean: string) => `text = input("Paste some text: ")
words = [${clean} for w in text.split()]
print(f"{len(words)} words")
`;
const wClean = wWords('w.strip(".,!?").lower()');
const wCount = `
counts = {w: words.count(w) for w in words}
`;
const wTop = `
top = sorted(counts.items(), key=lambda pair: -pair[1])
for word, n in top[:3]:
    print(f"{word}: {n}")
`;
const wLong = `
def long_words(words, size):
    for w in words:
        if len(w) >= size:
            yield w

print("Long words:", ", ".join(long_words(words, 6)))
`;

const pet = (methods = '', rest = '') => `class Pet:
    def __init__(self, name):
        self.name = name
        self.food = 5
        self.joy = 5
${methods}${rest}`;
const pMoves = `
    def feed(self):
        self.food = min(10, self.food + 2)

    def play(self):
        self.joy = min(10, self.joy + 2)
        self.food = self.food - 1
`;
const pStr = `
    def __str__(self):
        return f"{self.name}: food {self.food}, joy {self.joy}"
`;
const pDragon = `
class Dragon(Pet):
    def play(self):
        super().play()
        print(f"{self.name} breathes fire!")
`;
const pLoop = (kind: string) => `
pet = ${kind}(input("Name your pet: "))
while True:
    print(pet)
    command = input("feed, play or quit? ")
    if command == "feed":
        pet.feed()
    elif command == "play":
        pet.play()
    elif command == "quit":
        print("See you soon!")
        break
`;

const maze = `maze = [
    "S.#",
    "..#",
    "#.E",
]
`;
const mFind = `
def find(maze, letter):
    for row in range(len(maze)):
        for col in range(len(maze[row])):
            if maze[row][col] == letter:
                return row, col
`;
const mFree = `
def is_free(maze, row, col):
    if row < 0 or row >= len(maze):
        return False
    if col < 0 or col >= len(maze[row]):
        return False
    return maze[row][col] != "#"
`;
const mSolve = `
def solve(maze, spot, seen):
    row, col = spot
    if not is_free(maze, row, col) or spot in seen:
        return None
    seen.add(spot)
    if maze[row][col] == "E":
        return [spot]
    for step in [(row + 1, col), (row, col + 1), (row - 1, col), (row, col - 1)]:
        path = solve(maze, step, seen)
        if path:
            return [spot] + path
    return None
`;
const mDraw = `
path = solve(maze, find(maze, "S"), set())
for row in range(len(maze)):
    line = ""
    for col in range(len(maze[row])):
        letter = maze[row][col]
        if letter == "." and (row, col) in path:
            line += "*"
        else:
            line += letter
    print(line)
`;

export const projects: Project[] = [
  {
    id: 'greeter', unit: 'first-steps', title: 'Greeting machine', about: 'A program that talks to whoever is using it.', start: '',
    parts: [
      { title: 'Ask for a name', body: '`input()` shows a question and waits. Whatever is typed becomes the value, so you can store it under a name.\n\nAsk `What is your name? ` and store the answer in `name`.', hint: 'It looks like this: `name = input("What is your name? ")`', solution: 'name = input("What is your name? ")\n',
        tests: [{ inputs: ['Mia'], has: ['?'], check: 'assert globals().get("name") == "Mia", "Store the answer under the name: name."' }], must: [['input\\(', 'Use input() to ask.']] },
      { title: 'Say hello', body: '`print()` can show several things. Put a comma between them, and it adds a space.\n\nPrint `Hello` and then the name, like `Hello Mia`.', hint: '`print("Hello", name)`. The word has quotes, the variable does not.', solution: 'name = input("What is your name? ")\nprint("Hello", name)\n',
        tests: [{ inputs: ['Mia'], has: ['Hello Mia'] }, { inputs: ['Bo'], has: ['Hello Bo'] }] },
      { title: 'Ask a second question', body: 'A program can ask as often as it likes. Each answer needs its own name.\n\nAsk where the person lives, store it in `town`, and print `How is Lima today?` with their town.', hint: 'After the question: `print("How is", town, "today?")`', solution: 'name = input("What is your name? ")\nprint("Hello", name)\ntown = input("Where do you live? ")\nprint("How is", town, "today?")\n',
        tests: [{ inputs: ['Mia', 'Lima'], has: ['Hello Mia', 'How is Lima today?'] }, { inputs: ['Bo', 'Oslo'], has: ['How is Oslo today?'] }] },
      { title: 'Give it a frame', body: '`"*" * 20` repeats a star 20 times.\n\nPrint a line of 20 stars as the very first thing and another as the very last.', hint: 'Put `print("*" * 20)` on the first line and again on the last line.', solution: 'print("*" * 20)\nname = input("What is your name? ")\nprint("Hello", name)\ntown = input("Where do you live? ")\nprint("How is", town, "today?")\nprint("*" * 20)\n',
        tests: [{ inputs: ['Mia', 'Lima'], has: ['*'.repeat(20) + '\nWhat', 'today?\n' + '*'.repeat(20)] }] },
    ],
    ideas: ['Ask for a favourite food and answer with a comment about it.', 'Ask for a pet name and greet the pet too.', 'Make a prettier frame with other characters.'],
  },
  {
    id: 'tip', unit: 'text', title: 'Tip calculator', about: 'Works out the tip, the total and what each person pays.', start: '',
    parts: [
      { title: 'Ask for the bill', body: '`input()` always gives text, even when a number is typed. To calculate with it, wrap it in `float()`, which also accepts decimals.\n\nAsk for the bill and store it as a number in `bill`.', hint: '`bill = float(input("Bill: "))`. Mind the two closing brackets.', solution: 'bill = float(input("Bill: "))\n',
        tests: [{ inputs: ['50'], check: 'assert "bill" in globals(), "Store the answer under the name bill."\nassert not isinstance(bill, str), "bill is still text. Wrap input() in float()."\nassert bill == 50, "bill should be 50 here."' }, { inputs: ['19.5'], check: 'assert bill == 19.5, "Use float(), so that 19.50 works too."' }] },
      { title: 'Work out the tip', body: 'Ten percent of something is `* 10 / 100`. In an f-string, `:.2f` shows a number with two decimals: `{tip:.2f}`.\n\nPrint a tip of 10 percent, like `Tip: 5.00`.', hint: 'First `tip = bill * 10 / 100`, then `print(f"Tip: {tip:.2f}")`.', solution: 'bill = float(input("Bill: "))\ntip = bill * 10 / 100\nprint(f"Tip: {tip:.2f}")\n',
        tests: [{ inputs: ['50'], has: ['Tip: 5.00'] }, { inputs: ['8.5'], has: ['Tip: 0.85'] }] },
      { title: 'Let them choose', body: 'Not everyone tips 10 percent.\n\nAsk for the percentage as the second question and use it for the tip.', hint: 'Add `percent = float(input("Tip percent: "))` and use `percent` in place of the 10.', solution: 'bill = float(input("Bill: "))\npercent = float(input("Tip percent: "))\ntip = bill * percent / 100\nprint(f"Tip: {tip:.2f}")\n',
        tests: [{ inputs: ['50', '20'], has: ['Tip: 10.00'] }, { inputs: ['80', '5'], has: ['Tip: 4.00'] }] },
      { title: 'Show the total', body: 'Now the bill and the tip together.\n\nPrint a line like `Total: 60.00` after the tip.', hint: '`total = bill + tip`, and then a print like the one for the tip.', solution: 'bill = float(input("Bill: "))\npercent = float(input("Tip percent: "))\ntip = bill * percent / 100\nprint(f"Tip: {tip:.2f}")\ntotal = bill + tip\nprint(f"Total: {total:.2f}")\n',
        tests: [{ inputs: ['50', '20'], has: ['Tip: 10.00', 'Total: 60.00'] }, { inputs: ['80', '5'], has: ['Total: 84.00'] }] },
      { title: 'Split the bill', body: 'A number of people is a whole number, so `int()` fits here.\n\nAsk how many people are paying as the third question, and print `Each pays: 30.00`.', hint: '`people = int(input("People: "))`, then print `total / people` with two decimals.', solution: 'bill = float(input("Bill: "))\npercent = float(input("Tip percent: "))\npeople = int(input("People: "))\ntip = bill * percent / 100\nprint(f"Tip: {tip:.2f}")\ntotal = bill + tip\nprint(f"Total: {total:.2f}")\nprint(f"Each pays: {total / people:.2f}")\n',
        tests: [{ inputs: ['50', '20', '2'], has: ['Tip: 10.00', 'Total: 60.00', 'Each pays: 30.00'] }, { inputs: ['100', '0', '3'], has: ['Each pays: 33.33'] }] },
    ],
    ideas: ['Add your currency sign to the amounts.', 'Print a heading with `=` signs under it.', 'Ask for a discount as well.'],
  },
  {
    id: 'quiz', unit: 'decisions', title: 'Quiz game', about: 'Asks questions, keeps score and gives a verdict.', start: '',
    parts: [
      { title: 'The first question', body: 'A quiz compares the answer with the right one.\n\nSet `score` to 0. Ask `What is the capital of France? `. If the answer is `Paris`, print `Correct!` and add 1 to `score`.', hint: 'Below `if answer == "Paris":` you need two indented lines: the print, and `score = score + 1`.', solution: 'score = 0\n\nanswer = input("What is the capital of France? ")\nif answer == "Paris":\n    print("Correct!")\n    score = score + 1\n',
        tests: [{ inputs: ['Paris'], has: ['Correct!'], check: 'assert globals().get("score") == 1, "After a right answer, score should be 1."' }, { inputs: ['Rome'], not: ['Correct!'], check: 'assert globals().get("score") == 0, "After a wrong answer, score should still be 0."' }] },
      { title: 'When it is wrong', body: 'Players want to know the right answer.\n\nIf the answer is wrong, print `Not quite. It is Paris.`', hint: '`else:` lines up with `if`, and its print is indented.', solution: quiz('answer == "Paris"'),
        tests: [{ inputs: ['Rome'], has: ['Not quite. It is Paris.'], not: ['Correct!'] }, { inputs: ['Paris'], has: ['Correct!'], not: ['Not quite'] }] },
      { title: 'Be kind about typing', body: 'Right now `paris` counts as wrong. `.lower()` makes text lowercase and `.strip()` removes spaces at the ends. You can chain them: `answer.strip().lower()`.\n\nAccept `paris`, `PARIS` and `Paris ` too.', hint: 'Compare the cleaned answer with lowercase text: `if answer.strip().lower() == "paris":`', solution: quiz('answer.strip().lower() == "paris"'),
        tests: [{ inputs: ['PARIS'], has: ['Correct!'] }, { inputs: [' paris '], has: ['Correct!'] }, { inputs: ['Rome'], has: ['Not quite'] }] },
      { title: 'A second question', body: 'The second question works just like the first.\n\nAsk `What is 7 times 8? `, with the same kind of replies. The right answer is 56.', hint: 'Copy the first question and change the parts. The answer is text, so compare it with `"56"`, in quotes.', solution: quiz('answer.strip().lower() == "paris"', maths),
        tests: [{ inputs: ['Paris', '56'], check: 'assert score == 2, "With two right answers, score should be 2."' }, { inputs: ['Paris', '54'], has: ['Not quite. It is 56.'], check: 'assert score == 1, "With one right answer, score should be 1."' }] },
      { title: 'The verdict', body: 'Finish with the result.\n\nPrint `You got 2 of 2`, with the real score. Then print `Perfect!` for 2, `Good start!` for 1 and `Try again!` for 0.', hint: '`print(f"You got {score} of 2")`, then `if score == 2:`, `elif score == 1:` and `else:`.', solution: quiz('answer.strip().lower() == "paris"', maths) + '\nprint(f"You got {score} of 2")\nif score == 2:\n    print("Perfect!")\nelif score == 1:\n    print("Good start!")\nelse:\n    print("Try again!")\n',
        tests: [{ inputs: ['Paris', '56'], has: ['You got 2 of 2', 'Perfect!'] }, { inputs: ['Rome', '56'], has: ['You got 1 of 2', 'Good start!'], not: ['Perfect!'] }, { inputs: ['x', 'y'], has: ['You got 0 of 2', 'Try again!'] }] },
    ],
    ideas: ['Write questions about something you love.', 'Take a point away for a wrong answer.', 'Accept two spellings with `or`.'],
  },
  {
    id: 'guess', unit: 'loops', title: 'Number guessing game', about: 'The computer thinks of a number and you hunt it down.', start: '',
    parts: [
      { title: 'Pick a secret number', body: '`import random` brings in a toolbox for chance. `random.randint(1, 20)` picks a whole number from 1 to 20, both included.\n\nStore such a number in `secret`.', hint: 'Two lines: `import random` and `secret = random.randint(1, 20)`.', solution: 'import random\n\nsecret = random.randint(1, 20)\n',
        tests: [{ check: 'assert isinstance(globals().get("secret"), int), "Store the number under the name secret."\nassert 1 <= secret <= 20, "secret should be from 1 to 20."' }], must: [['randint\\(\\s*1\\s*,\\s*20\\s*\\)', 'Use random.randint(1, 20).']] },
      { title: 'Take one guess', body: 'Ask for a guess as a whole number.\n\nIf it is the secret number, print `You got it!`', hint: '`guess = int(input("Guess a number from 1 to 20: "))`, and then `if guess == secret:`', solution: 'import random\n\nsecret = random.randint(1, 20)\nguess = int(input("Guess a number from 1 to 20: "))\nif guess == secret:\n    print("You got it!")\n',
        tests: [{ inputs: ['7'], setup: fixed(7), has: ['You got it!'] }, { inputs: ['3'], setup: fixed(7), not: ['You got it!'] }] },
      { title: 'Keep guessing', body: 'One guess is not much of a game. `while guess != secret:` repeats until the guess is right.\n\nReplace the `if` with a loop that asks again. Print `You got it!` after the loop.', hint: 'Inside the loop, ask again with `guess = int(input("Guess again: "))`. The print is below the loop, not indented.', solution: guess(''),
        tests: [{ inputs: ['3', '9', '7'], setup: fixed(7), has: ['You got it!'] }, { inputs: ['7'], setup: fixed(7), has: ['You got it!'] }], must: [['\\bwhile\\b', 'Use a while loop.']] },
      { title: 'Give clues', body: 'Now it becomes a real game.\n\nAfter a wrong guess, print `Too low` or `Too high` before asking again.', hint: 'Inside the loop, before the input: `if guess < secret:` prints `Too low`, and `else:` prints `Too high`.', solution: guess('    if guess < secret:\n        print("Too low")\n    else:\n        print("Too high")\n'),
        tests: [{ inputs: ['3', '7'], setup: fixed(7), has: ['Too low'], not: ['Too high'] }, { inputs: ['12', '7'], setup: fixed(7), has: ['Too high'], not: ['Too low'] }] },
      { title: 'Count the tries', body: 'Count every guess, including the first.\n\nEnd with `You got it in 3 tries!` instead, using the real number.', hint: 'Set `tries = 1` before the loop, add 1 inside it, and use `{tries}` in the last print.', solution: guess('    if guess < secret:\n        print("Too low")\n    else:\n        print("Too high")\n    tries += 1\n', 'tries = 1\n', 'print(f"You got it in {tries} tries!")'),
        tests: [{ inputs: ['3', '12', '7'], setup: fixed(7), has: ['You got it in 3 tries!'] }, { inputs: ['2', '7'], setup: fixed(7), has: ['You got it in 2 tries!'] }] },
    ],
    ideas: ['Make it harder: 1 to 100.', 'Stop after 6 tries and tell the player the number.', 'Say `1 try` instead of `1 tries`.'],
  },
  {
    id: 'todo', unit: 'collections', title: 'To-do list', about: 'Add tasks, show them and tick them off.', start: '',
    parts: [
      { title: 'The menu', body: 'Many programs wait for commands in an endless loop: `while True:`. `break` leaves it.\n\nMake an empty list `tasks`. Keep asking `add, show, done or quit? ` and stop at `quit` with `Bye!`', hint: 'Inside `while True:`, ask for a `command`. If it is `"quit"`, print `Bye!` and `break`.', solution: todo(),
        tests: [{ inputs: ['quit'], has: ['Bye!'], check: 'assert globals().get("tasks") == [], "Start with an empty list called tasks."' }, { inputs: ['hello', 'quit'], has: ['Bye!'] }] },
      { title: 'Add a task', body: 'When the command is `add`, one more question follows.\n\nAsk `Task: `, put the answer at the end of `tasks`, and print `Added.`', hint: 'After the `if` block: `elif command == "add":`, then `tasks.append(input("Task: "))`.', solution: todo(tAdd),
        tests: [{ inputs: ['add', 'Buy milk', 'add', 'Call Bo', 'quit'], has: ['Added.', 'Bye!'], check: 'assert tasks == ["Buy milk", "Call Bo"], "After adding two tasks, both should be in the list, in order."' }] },
      { title: 'Show the list', body: '`enumerate(tasks, start=1)` gives you a number together with each task: `for number, task in enumerate(tasks, start=1):`\n\nFor `show`, print every task like `1. Buy milk`.', hint: 'Inside that loop: `print(f"{number}. {task}")`', solution: todo(tAdd, tShow),
        tests: [{ inputs: ['add', 'Buy milk', 'add', 'Call Bo', 'show', 'quit'], has: ['1. Buy milk\n2. Call Bo'] }] },
      { title: 'Tick one off', body: '`tasks.pop(0)` takes the first item out of the list and gives it to you. People count from 1, but lists count from 0.\n\nFor `done`, ask `Number: `, remove that task and print `Finished: Buy milk`.', hint: '`number = int(input("Number: "))`, then `finished = tasks.pop(number - 1)`.', solution: todo(tAdd, tShow, tDone),
        tests: [{ inputs: ['add', 'Buy milk', 'add', 'Call Bo', 'done', '1', 'quit'], has: ['Finished: Buy milk'], check: 'assert tasks == ["Call Bo"], "Only Call Bo should be left in the list."' }, { inputs: ['add', 'A', 'add', 'B', 'done', '2', 'quit'], has: ['Finished: B'] }] },
      { title: 'An empty list', body: 'Showing an empty list prints nothing, which looks broken. `if not tasks:` is true when the list is empty.\n\nIn that case, print `Nothing to do.`', hint: 'Put `if not tasks:` at the start of the `show` part, with an indented print below it.', solution: todo(tAdd, tShow2, tDone),
        tests: [{ inputs: ['show', 'quit'], has: ['Nothing to do.'] }, { inputs: ['add', 'A', 'show', 'quit'], has: ['1. A'], not: ['Nothing to do.'] }] },
    ],
    ideas: ['Add a command that clears the whole list.', 'Refuse to add the same task twice.', 'Show how many tasks are left after each `done`.'],
  },
  {
    id: 'converter', unit: 'functions', title: 'Temperature converter', about: 'Built from small functions, and hard to break.', start: '',
    parts: [
      { title: 'Celsius to Fahrenheit', body: 'Small functions are easy to test and to reuse.\n\nWrite `to_fahrenheit(c)`. The formula is c times 9, divided by 5, plus 32.', hint: '`return c * 9 / 5 + 32`', solution: cF,
        tests: [{ check: 'assert callable(globals().get("to_fahrenheit")), "Define a function called to_fahrenheit."\nassert to_fahrenheit(0) == 32, "to_fahrenheit(0) should be 32."\nassert to_fahrenheit(100) == 212, "to_fahrenheit(100) should be 212."' }] },
      { title: 'And back again', body: 'Going back undoes each step in reverse.\n\nWrite `to_celsius(f)`: subtract 32 first, then multiply by 5 and divide by 9.', hint: 'The subtraction needs brackets: `(f - 32) * 5 / 9`', solution: cF + cC,
        tests: [{ check: 'assert callable(globals().get("to_celsius")), "Define a function called to_celsius."\nassert to_celsius(32) == 0, "to_celsius(32) should be 0."\nassert to_celsius(212) == 100, "to_celsius(212) should be 100."\nassert to_fahrenheit(0) == 32, "Keep to_fahrenheit as well."' }] },
      { title: 'Ask until it is a number', body: '`float("hot")` raises a `ValueError`. In an endless loop with `try`, you can ask again until it works. `return` ends both the loop and the function.\n\nWrite `ask_number(question)`. After a bad answer it prints `Please type a number.` and asks again.', hint: 'Inside `while True:`, use `try:` with `return float(input(question))`, and `except ValueError:` with the print.', solution: cF + cC + cAsk,
        tests: [{ inputs: ['hot', '21.5'], check: 'assert callable(globals().get("ask_number")), "Define a function called ask_number."\nassert ask_number("Number: ") == 21.5, "It should return the first answer that is a number."' }] },
      { title: 'Put it together', body: 'Now use your functions.\n\nAsk `Convert from C or F? `. For `C`, ask for the degrees with `ask_number` and print a line like `20.0 C is 68.0 F`. For `F`, do the reverse. Accept small letters too.', hint: '`unit = input("Convert from C or F? ").strip().upper()`. In the f-strings, `:.1f` gives one decimal.', solution: cF + cC + cAsk + cMain(),
        tests: [{ inputs: ['C', '20'], has: ['20.0 C is 68.0 F'] }, { inputs: ['f', '212'], has: ['212.0 F is 100.0 C'] }, { inputs: ['c', 'warm', '0'], has: ['Please type a number.', '0.0 C is 32.0 F'] }] },
      { title: 'Anything else', body: 'What if someone types `K`?\n\nPrint `I only know C and F.` in that case.', hint: 'Add an `else:` at the end of the last `if`.', solution: cF + cC + cAsk + cMain('else:\n    print("I only know C and F.")\n'),
        tests: [{ inputs: ['K'], has: ['I only know C and F.'] }, { inputs: ['C', '20'], has: ['68.0 F'], not: ['I only know'] }] },
    ],
    ideas: ['Add Kelvin: Celsius plus 273.15.', 'Let the program run again until the user says no.', 'Make a second converter for kilometres and miles.'],
  },
  {
    id: 'words', unit: 'pythonic', title: 'Text analyser', about: 'Finds out what a text is made of, in very few lines.', start: '',
    parts: [
      { title: 'Split it into words', body: '`.split()` cuts text at the spaces and gives you a list.\n\nAsk for a text, use a comprehension to make a list `words` with every word in lowercase, and print `4 words` with the real number.', hint: '`words = [w.lower() for w in text.split()]`', solution: wWords('w.lower()'),
        tests: [{ inputs: ['The goat saw Bo'], has: ['4 words'], check: 'assert globals().get("words") == ["the", "goat", "saw", "bo"], "words should hold every word in lowercase."' }], must: [['\\[.+\\bfor\\b.+\\]', 'Use a comprehension.']] },
      { title: 'Clean the words', body: '`goat` and `goat.` are the same word. `.strip(".,!?")` removes those characters from both ends.\n\nAdd that to your comprehension.', hint: '`w.strip(".,!?").lower()`', solution: wClean,
        tests: [{ inputs: ['Hey, goat! Goat?'], check: 'assert words == ["hey", "goat", "goat"], "Remove . , ! and ? from the ends of each word."' }] },
      { title: 'Count each word', body: 'A dictionary comprehension builds pairs: `{key: value for ...}`.\n\nMake `counts`, which holds every word and how often it appears. `words.count(w)` does the counting.', hint: '`counts = {w: words.count(w) for w in words}`', solution: wClean + wCount,
        tests: [{ inputs: ['The goat, the hill.'], check: 'assert globals().get("counts") == {"the": 2, "goat": 1, "hill": 1}, "counts should hold each word with the number of times it appears."' }] },
      { title: 'The top three', body: '`counts.items()` gives pairs like `("goat", 2)`. Sort them with a `key` that looks at the number. A minus sign puts the biggest first.\n\nPrint the three most common words, like `goat: 2`.', hint: '`sorted(counts.items(), key=lambda pair: -pair[1])`, then loop over the first three with `[:3]`.', solution: wClean + wCount + wTop,
        tests: [{ inputs: ['go goat go goat go up'], has: ['go: 3\ngoat: 2\nup: 1'] }, { inputs: ['a a a a b b b c c d'], has: ['a: 4\nb: 3\nc: 2'], not: ['d: 1'] }] },
      { title: 'Long words, one at a time', body: 'A generator suits a text of any size.\n\nWrite a generator `long_words(words, size)` that yields the words with at least `size` letters. Then print the ones with 6 or more, like `Long words: summit, mountain`.', hint: '`", ".join(long_words(words, 6))` puts them into one text.', solution: wClean + wCount + wTop + wLong,
        tests: [{ inputs: ['A summit on a mountain'], has: ['Long words: summit, mountain'], check: 'assert list(long_words(["ab", "abc"], 3)) == ["abc"], "long_words([\'ab\', \'abc\'], 3) should give abc."' }], must: [['\\byield\\b', 'Use yield.']] },
    ],
    ideas: ['Leave out small words such as `the` and `a`.', 'Show the average word length.', 'Draw the counts as a bar of stars.'],
  },
  {
    id: 'pet', unit: 'objects', title: 'Virtual pet', about: 'A creature with its own data, moves and moods.', start: '',
    parts: [
      { title: 'The blueprint', body: 'Everything a pet needs to remember goes into `__init__`.\n\nWrite a class `Pet` that takes a `name`, and starts with `food` and `joy` at 5.', hint: '`self.food = 5` and `self.joy = 5` do not come from the brackets. Every pet starts that way.', solution: pet(),
        tests: [{ check: 'assert "Pet" in globals(), "Define a class called Pet."\np = Pet("Bit")\nassert p.name == "Bit", "Store the name in self.name."\nassert (p.food, p.joy) == (5, 5), "food and joy should both start at 5."' }] },
      { title: 'Feed and play', body: '`min(10, x)` never goes above 10.\n\nAdd `feed()`, which raises `food` by 2, and `play()`, which raises `joy` by 2 but takes 1 from `food`. Neither value may go above 10.', hint: '`self.food = min(10, self.food + 2)`', solution: pet(pMoves),
        tests: [{ check: 'p = Pet("Bit")\nassert hasattr(p, "feed") and hasattr(p, "play"), "Add the methods feed and play."\np.feed()\nassert p.food == 7, "After feed(), food should be 7."\np.play()\nassert (p.food, p.joy) == (6, 7), "After play(), joy should be 7 and food should go down by 1."\nfor _ in range(5):\n    p.feed()\nassert p.food == 10, "food should never go above 10."' }] },
      { title: 'Show how it feels', body: '`print(pet)` shows something cryptic until you add `__str__`.\n\nMake it show `Bit: food 5, joy 5`.', hint: '`__str__` returns an f-string with `self.name`, `self.food` and `self.joy`.', solution: pet(pMoves, pStr),
        tests: [{ check: 'p = Pet("Bit")\nassert str(p) == "Bit: food 5, joy 5", "print(Pet(\'Bit\')) should show: Bit: food 5, joy 5"\np.feed()\nassert "food 7" in str(p), "Show the current values."' }] },
      { title: 'Bring it to life', body: 'Now a loop around it.\n\nAsk `Name your pet: `. Then keep printing the pet and asking `feed, play or quit? `. Call the right method, and stop at `quit` with `See you soon!`', hint: '`pet = Pet(input("Name your pet: "))`, then `while True:` with `print(pet)` as its first line.', solution: pet(pMoves, pStr) + pLoop('Pet'),
        tests: [{ inputs: ['Bit', 'feed', 'play', 'quit'], has: ['Bit: food 5, joy 5', 'Bit: food 7, joy 5', 'Bit: food 6, joy 7', 'See you soon!'] }, { inputs: ['Mo', 'quit'], has: ['Mo: food 5, joy 5'] }] },
      { title: 'A special pet', body: 'Inheritance lets you change one thing and keep the rest.\n\nWrite `Dragon`, which inherits from `Pet`. When it plays, it does what every pet does and also prints `Bit breathes fire!`, with its own name. Then use a `Dragon` in your game.', hint: 'Inside `Dragon`, `play` starts with `super().play()`. In the game, change `Pet(` to `Dragon(`.', solution: pet(pMoves, pStr) + pDragon + pLoop('Dragon'),
        tests: [{ inputs: ['Bit', 'play', 'quit'], has: ['Bit breathes fire!', 'Bit: food 4, joy 7'], check: 'assert "Dragon" in globals() and issubclass(Dragon, Pet), "Write a class Dragon that inherits from Pet."\nassert isinstance(globals().get("pet"), Dragon), "Use a Dragon in the game."' }] },
    ],
    ideas: ['Let the pet complain when `food` drops to 2.', 'Add sleep, with an `energy` value.', 'Let the player choose which kind of pet to have.'],
  },
  {
    id: 'maze', unit: 'algorithms', title: 'Maze solver', about: 'Recursion that finds the way out by itself.', start: maze,
    parts: [
      { title: 'Find the start', body: 'The maze is a list of texts. `S` is the start, `E` the exit and `#` a wall. `maze[row][col]` is one square.\n\nWrite `find(maze, letter)`, which returns the row and column of a letter as a pair.', hint: 'Two loops, one inside the other: `for row in range(len(maze)):` and `for col in range(len(maze[row])):`', solution: maze + mFind,
        tests: [{ check: 'assert callable(globals().get("find")), "Define a function called find."\nassert find(maze, "S") == (0, 0), "find(maze, \'S\') should be (0, 0)."\nassert find(["#.", ".E"], "E") == (1, 1), "find should work for other mazes too."' }] },
      { title: 'Where can we go?', body: 'Stepping off the edge must not crash the program.\n\nWrite `is_free(maze, row, col)`. It returns `False` outside the maze or on a wall, and `True` otherwise.', hint: 'Check the edges first: `if row < 0 or row >= len(maze): return False`. Do the same for `col`.', solution: maze + mFind + mFree,
        tests: [{ check: 'assert callable(globals().get("is_free")), "Define a function called is_free."\nassert is_free(maze, 0, 1) is True, "is_free(maze, 0, 1) should be True."\nassert is_free(maze, 0, 2) is False, "A wall is not free."\nassert is_free(maze, -1, 0) is False and is_free(maze, 0, -1) is False, "Above and to the left of the maze is not free."\nassert is_free(maze, 3, 0) is False and is_free(maze, 0, 3) is False, "Below and to the right of the maze is not free."' }] },
      { title: 'Solve it', body: 'The idea: from any square, try each neighbour and let the same function solve the rest.\n\nWrite `solve(maze, spot, seen)`. It returns the path to `E` as a list of `(row, col)` pairs, or `None`. `seen` is a set of squares already visited, so you do not go in circles.', hint: 'Return `None` for squares that are not free or already in `seen`. Add the square to `seen`. At `E`, return `[spot]`. Otherwise try the four neighbours, and if one gives a path, return `[spot] + path`.', solution: maze + mFind + mFree + mSolve,
        tests: [{ check: 'assert callable(globals().get("solve")), "Define a function called solve."\np = solve(maze, (0, 0), set())\nassert p, "solve should find a path in this maze."\nassert p[0] == (0, 0) and p[-1] == (2, 2), "The path should go from the start to the exit."\nassert all(abs(a[0] - b[0]) + abs(a[1] - b[1]) == 1 for a, b in zip(p, p[1:])), "Each step should go to a neighbouring square."\nassert solve(["S#E"], (0, 0), set()) is None, "Return None when there is no way out."' }] },
      { title: 'Draw the way', body: 'Let everyone see the result.\n\nSolve the maze from `S` and print it row by row, with a `*` on each `.` that is part of the path.', hint: 'Build a `line` for each row. Add `"*"` if the square is a `.` and `(row, col)` is in the path, otherwise add the letter itself.', solution: maze + mFind + mFree + mSolve + mDraw,
        tests: [{ has: ['*E', '#*'], check: 'assert callable(globals().get("solve")), "Keep the solve function."' }] },
    ],
    ideas: ['Draw a bigger maze of your own.', 'Print how many steps the path has.', 'Say so when there is no way out.'],
  },
];

/** The project that belongs to a unit. */
export const projectOf = (unitId: string) => projects.find(p => p.unit === unitId)!;
