import type { Unit } from './types';

export const beginner: Unit[] = [
  {
    id: 'first-steps', title: 'First steps', goal: 'Print, store and calculate', tier: 0,
    lessons: [
      {
        id: 'print', title: 'Say hello', items: [
          { t: 'learn', title: 'Code is a list of instructions', body: 'Python reads your code from top to bottom and does each line in turn. `print()` shows something on the screen.', code: 'print("Hello!")\nprint("I can code")' },
          { t: 'choice', ask: 'What does `print()` do?', options: ['Shows something on the screen', 'Sends a page to a printer', 'Saves a file'], why: '`print()` displays whatever you put between its brackets.' },
          { t: 'learn', title: 'Text needs quotes', body: 'Text in code is called a string. Quotes mark where it starts and ends. The quotes themselves are not printed.', code: 'print("Good morning")' },
          { t: 'fill', ask: 'Print the word Hello', code: '___("Hello")', blanks: ['print'], extra: ['show', 'say', 'Print'], out: 'Hello', why: 'The name is `print`, all lowercase. Python treats `Print` as a different name.' },
          { t: 'output', code: 'print("One")\nprint("Two")', answer: 'One\nTwo', why: 'Each `print()` starts on a new line, and lines run from top to bottom.' },
          { t: 'bug', ask: 'One line stops this program. Tap it.', code: 'print("Ready")\nprint("Set)\nprint("Go")', line: 1, fix: 'print("Set")', out: 'Ready\nSet\nGo', why: 'The string on line 2 never closes. Every opening quote needs a closing one.' },
          { t: 'order', ask: 'Count down from 3', lines: ['print("3")', 'print("2")', 'print("1")', 'print("Lift off")'], out: '3\n2\n1\nLift off', why: 'Python runs lines in the order you write them.' },
          { t: 'code', ask: 'Print this exact text: `Hello, world!`', starter: '# Write your code below\n', solution: 'print("Hello, world!")', out: 'Hello, world!' },
        ],
      },
      {
        id: 'variables', title: 'Name things', items: [
          { t: 'learn', title: 'Variables remember values', body: 'Use `=` to give a value a name. Later, the name stands for that value.', code: 'city = "Lima"\nprint(city)' },
          { t: 'output', code: 'pet = "goat"\nprint(pet)', answer: 'goat', why: 'There are no quotes around `pet` in the print, so Python looks up its value.' },
          { t: 'choice', ask: 'What does this print?', code: 'pet = "goat"\nprint("pet")', options: ['pet', 'goat', 'An error'], why: 'With quotes, `"pet"` is just text. Without quotes it would be the variable.' },
          { t: 'learn', title: 'Values can change', body: 'Assign again and the old value is replaced. The right side is worked out first, then stored.', code: 'score = 5\nscore = score + 1\nprint(score)' },
          { t: 'output', code: 'coins = 10\ncoins = coins + 5\nprint(coins)', answer: '15', why: '`coins + 5` is worked out using the old value, 10. The result is then stored.' },
          { t: 'choice', ask: 'Which is a valid variable name?', options: ['high_score', 'high score', '2nd_score'], why: 'Names use letters, digits and underscores. They cannot contain spaces or start with a digit.' },
          { t: 'bug', ask: 'Which line causes the error?', code: 'name = "Ada"\nage = 36\nprint(nmae)', line: 2, fix: 'print(name)', out: 'Ada', why: '`nmae` is a typo. Python only knows the exact name you created.' },
          { t: 'code', ask: 'Create a variable called `animal` holding the text `goat`, then print the variable.', starter: '', solution: 'animal = "goat"\nprint(animal)', out: 'goat', check: 'assert globals().get("animal") == "goat", "Store the text goat in a variable called animal."', must: [['print\\(\\s*animal\\s*\\)', 'Print the variable itself: put its name inside the brackets, without quotes.']] },
        ],
      },
      {
        id: 'numbers', title: 'Do the maths', items: [
          { t: 'learn', title: 'Python is a calculator', body: 'Use `+` and `-` as usual, `*` to multiply and `/` to divide. Numbers do not need quotes.', code: 'print(6 * 7)\nprint(9 / 2)' },
          { t: 'output', code: 'print(2 + 3 * 4)', answer: '14', why: 'Multiplication happens before addition: 3 * 4 is 12, plus 2 is 14.' },
          { t: 'fill', ask: 'Make this print 20', code: 'print((2 + 3) ___ 4)', blanks: ['*'], extra: ['+', '/', '-'], out: '20', why: 'Brackets go first, giving 5. Then 5 * 4 is 20.' },
          { t: 'learn', title: 'Whole division and remainders', body: '`//` divides and drops the fraction. `%` gives what is left over. Together they split things into groups.', code: 'print(17 // 5)\nprint(17 % 5)' },
          { t: 'output', code: 'print(10 % 3)', answer: '1', why: '3 goes into 10 three times, making 9, with 1 left over.' },
          { t: 'choice', ask: 'What does this print?', code: 'print("4" + "4")', options: ['44', '8', '"4""4"'], why: 'In quotes these are strings, and `+` joins strings together.' },
          { t: 'code', ask: 'A film lasts 135 minutes. Using `//` and `%`, print the whole hours on one line and the leftover minutes on the next.', starter: 'minutes = 135\n', solution: 'minutes = 135\nprint(minutes // 60)\nprint(minutes % 60)', out: '2\n15', must: [['//', 'Use // to get the whole hours.'], ['%', 'Use % to get the leftover minutes.']] },
        ],
      },
    ],
  },
  {
    id: 'text', title: 'Working with text', goal: 'Build, convert and slice strings', tier: 0,
    lessons: [
      {
        id: 'fstrings', title: 'Mix text and values', items: [
          { t: 'learn', title: 'f-strings', body: 'Put `f` before the opening quote. Anything in curly braces is replaced by its value.', code: 'name = "Sam"\nprint(f"Hi {name}!")' },
          { t: 'output', code: 'apples = 3\nprint(f"{apples} apples")', answer: '3 apples', why: '`{apples}` is replaced by the value of the variable.' },
          { t: 'choice', ask: 'The `f` is missing. What is printed?', code: 'n = 7\nprint("Lucky {n}")', options: ['Lucky {n}', 'Lucky 7', 'An error'], why: 'Without the `f`, braces are ordinary characters.' },
          { t: 'fill', ask: 'Print Total: 12', code: 'a = 4\nprint(___"Total: {a ___ 3}")', blanks: ['f', '*'], extra: ['+', 'p'], out: 'Total: 12', why: 'Braces can hold a whole calculation, not only a name.' },
          { t: 'bug', ask: 'Which line causes the error?', code: 'age = 9\nprint("Age check")\nprint("Age: " + age)', line: 2, fix: 'print(f"Age: {age}")', out: 'Age check\nAge: 9', why: '`+` cannot join text to a number. An f-string converts the number for you.' },
          { t: 'code', ask: 'Use an f-string and both variables to print `Mia is 12 years old`', starter: 'name = "Mia"\nage = 12\n', solution: 'name = "Mia"\nage = 12\nprint(f"{name} is {age} years old")', out: 'Mia is 12 years old', must: [['f["\']', 'Use an f-string: put f before the opening quote.'], ['\\{\\s*name\\s*\\}', 'Put {name} inside the string.'], ['\\{\\s*age\\s*\\}', 'Put {age} inside the string.']] },
        ],
      },
      {
        id: 'types', title: 'Know your types', items: [
          { t: 'learn', title: 'Every value has a type', body: '`int` is a whole number, `float` has a decimal point and `str` is text. `type()` tells you which one you have.', code: 'print(type(5).__name__)\nprint(type(5.0).__name__)\nprint(type("5").__name__)' },
          { t: 'choice', ask: 'What type is `"42"`?', options: ['str', 'int', 'float'], why: 'The quotes make it text, even though it looks like a number.' },
          { t: 'learn', title: 'Converting', body: '`int()`, `float()` and `str()` turn one type into another. This matters because typed-in data usually arrives as text.', code: 'print(int("42") + 1)' },
          { t: 'output', code: 'a = "5"\nprint(int(a) + 5)', answer: '10', why: '`int("5")` is the number 5, so this is real addition.' },
          { t: 'output', code: 'print(8 / 2)', answer: '4.0', why: '`/` always gives a float, even when the result is whole.' },
          { t: 'bug', ask: 'Which line causes the error?', code: 'price = "20"\ntax = 2\ntotal = price + tax\nprint(total)', line: 2, fix: 'total = int(price) + tax', out: '22', why: '`price` is text and `tax` is a number. Convert `price` with `int()` first.' },
          { t: 'code', ask: 'Both values are text. Convert them and print their sum as a whole number.', starter: 'a = "15"\nb = "27"\n', solution: 'a = "15"\nb = "27"\nprint(int(a) + int(b))', out: '42', must: [['int\\(', 'Use int() to convert the text.']] },
        ],
      },
      {
        id: 'strings', title: 'Pick text apart', items: [
          { t: 'learn', title: 'Counting starts at 0', body: 'Square brackets pick one character by position. The first is `[0]`, and `[-1]` is the last. `len()` counts the characters.', code: 'word = "goat"\nprint(word[0])\nprint(word[-1])\nprint(len(word))' },
          { t: 'output', code: 'word = "trail"\nprint(word[1])', answer: 'r', why: 'Position 0 is `t`, so position 1 is `r`.' },
          { t: 'learn', title: 'Slices and methods', body: '`[start:end]` takes a piece and stops just before `end`. Methods such as `.upper()` and `.replace()` give you a new string.', code: 'word = "mountain"\nprint(word[0:5])\nprint(word.upper())' },
          { t: 'output', code: 'print("python"[0:2])', answer: 'py', why: 'The slice takes positions 0 and 1, and stops before 2.' },
          { t: 'choice', ask: 'What does this print?', code: 'name = "bo"\nname.upper()\nprint(name)', options: ['bo', 'BO', 'Bo'], why: '`.upper()` returns a new string. The original stays the same unless you store the result.' },
          { t: 'fill', ask: 'Print the number of letters in goat', code: 'print(___("goat"))', blanks: ['len'], extra: ['count', 'size', 'str'], out: '4', why: '`len()` gives the length of a string, and of many other things.' },
          { t: 'code', ask: 'Print the first letter of `word` in capitals, then on the next line how many letters it has.', starter: 'word = "summit"\n', solution: 'word = "summit"\nprint(word[0].upper())\nprint(len(word))', out: 'S\n6', must: [['len\\(', 'Use len() to count the letters.'], ['word\\s*\\[', 'Use word[0] to get the first letter.']] },
        ],
      },
    ],
  },
  {
    id: 'decisions', title: 'Making decisions', goal: 'Choose what runs with if', tier: 0,
    lessons: [
      {
        id: 'compare', title: 'True or false', items: [
          { t: 'learn', title: 'Comparisons', body: 'Comparing gives `True` or `False`. Use `==` for equal, `!=` for not equal, and `<`, `>`, `<=`, `>=`.', code: 'print(5 > 3)\nprint(5 == 3)' },
          { t: 'choice', ask: 'What is the difference between `=` and `==`?', options: ['`=` stores a value, `==` compares two values', 'They do the same thing', '`==` stores a value, `=` compares'], why: 'One equals sign assigns. Two ask a question.' },
          { t: 'output', code: 'age = 18\nprint(age >= 18)', answer: 'True', why: '`>=` means greater than or equal, and 18 equals 18.' },
          { t: 'output', code: 'print("Cat" == "cat")', answer: 'False', why: 'Capital letters count, so the two strings are different.' },
          { t: 'fill', ask: 'Print True', code: 'print(7 ___ 8)', blanks: ['!='], extra: ['==', '>', '>='], out: 'True', why: '`!=` asks whether two values are different.' },
          { t: 'code', ask: 'Create `is_even`, which is `True` when `n` divides by 2 with nothing left over. Print it.', starter: 'n = 14\n', solution: 'n = 14\nis_even = n % 2 == 0\nprint(is_even)', out: 'True', check: 'assert globals().get("is_even") is True, "Store the comparison in is_even."', must: [['%', 'Use % to find what is left over.']] },
        ],
      },
      {
        id: 'if', title: 'If and else', items: [
          { t: 'learn', title: 'Run code only sometimes', body: 'The indented lines run only when the condition is true. Note the colon, and the four spaces.', code: 'rain = True\nif rain:\n    print("Take a coat")\nprint("Go out")' },
          { t: 'output', code: 'x = 3\nif x > 5:\n    print("big")\nprint("done")', answer: 'done', why: '3 is not greater than 5, so the indented line is skipped.' },
          { t: 'learn', title: 'Otherwise', body: '`else` runs when the condition is false. Exactly one of the two blocks runs.', code: 'score = 40\nif score >= 50:\n    print("Pass")\nelse:\n    print("Try again")' },
          { t: 'bug', ask: 'Which line causes the error?', code: 'temp = 30\nif temp > 25\n    print("Hot")\nprint("Done")', line: 1, fix: 'if temp > 25:', out: 'Hot\nDone', why: 'Every `if` line ends with a colon.' },
          { t: 'order', ask: 'Print Open when hour is 10, otherwise Closed', lines: ['hour = 10', 'if hour >= 9:', '    print("Open")', 'else:', '    print("Closed")'], out: 'Open', why: 'Set the value, test it, then give the two outcomes.' },
          { t: 'code', ask: 'If `age` is 18 or more print `Adult`, otherwise print `Minor`.', starter: 'age = 15\n', solution: 'age = 15\nif age >= 18:\n    print("Adult")\nelse:\n    print("Minor")', out: 'Minor', must: [['if\\b', 'Use an if statement.'], ['else', 'Use else for the other case.']] },
        ],
      },
      {
        id: 'elif', title: 'Many paths', items: [
          { t: 'learn', title: 'elif adds more choices', body: 'Python tries each condition from the top and runs only the first one that is true.', code: 'score = 72\nif score >= 90:\n    print("A")\nelif score >= 70:\n    print("B")\nelse:\n    print("C")' },
          { t: 'output', code: 'n = 15\nif n > 5:\n    print("a")\nelif n > 10:\n    print("b")', answer: 'a', why: '`n > 5` is already true, so Python never looks at the `elif`.' },
          { t: 'learn', title: 'and, or, not', body: '`and` needs both sides to be true. `or` needs at least one. `not` flips the answer.', code: 'age = 20\nticket = False\nprint(age >= 18 and ticket)\nprint(age >= 18 or ticket)' },
          { t: 'output', code: 'a = True\nb = False\nprint(a and not b)', answer: 'True', why: '`not b` is True, and True and True is True.' },
          { t: 'fill', ask: 'Let in anyone who is a member or has paid', code: 'member = False\npaid = True\nif member ___ paid:\n    print("Welcome")', blanks: ['or'], extra: ['and', '=='], out: 'Welcome', why: 'Only one of them is true, so `or` is what you need.' },
          { t: 'code', ask: 'Print `Fizz` if `n` divides by 3, `Buzz` if it divides by 5, and `FizzBuzz` if it divides by both.', starter: 'n = 15\n', solution: 'n = 15\nif n % 3 == 0 and n % 5 == 0:\n    print("FizzBuzz")\nelif n % 3 == 0:\n    print("Fizz")\nelif n % 5 == 0:\n    print("Buzz")', out: 'FizzBuzz', must: [['%', 'Use % to test whether a number divides evenly.'], ['elif', 'Use elif for the other cases.']] },
        ],
      },
    ],
  },
];
