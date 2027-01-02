# CodeSteps

An Android app that teaches programming in short, playful lessons, from the first `print()` to
algorithms. Learners climb a mountain trail with Bit the goat and earn XP, hearts and streaks.
Real Python runs on the phone, so lessons work offline.

The course has 9 units and 27 lessons in three tiers: Beginner, Intermediate and Advanced. Each unit
ends with a project and a test (80% to pass), and a daily review brings questions back at growing intervals.

## Install and update

Every push to the default branch publishes a signed `codesteps.apk` under **Releases**. The app checks
for a newer release when it opens (and under Me → Check for updates), downloads it, verifies its
checksum and opens Android's installer. Progress is kept.

This needs two one-time settings:

1. **Signing key.** Settings → Secrets and variables → Actions → New repository secret. Name it
   `SIGNING_KEY`, with the value `<password>:<base64 of the keystore>` (key alias `codesteps`). Keep a
   backup: Android only accepts updates signed with the same key.
2. **Public repository.** The app reads releases without signing in, so it cannot see private ones.

Every push also builds a test APK, found under Artifacts on the run's page. It installs as a separate
app and does not update itself.

## Develop

    npm install
    npm run dev      # the app in a browser
    npm test         # progress logic, and every exercise run through real Python
    npm run build && npx cap sync android   # then open android/ in Android Studio

## Release notes

Before pushing an update, add an entry at the top of `src/content/news.json` with what is new, improved and
fixed. The app shows it once after updating and under Me, and it becomes the text of the GitHub release, which
the app shows before updating.

## Add lessons

Every lesson also needs an entry in `src/content/guide.ts`: a fuller explanation, examples, common
mistakes and two hints for its coding task. `src/content/walks.ts` holds the small program each lesson
builds together with the learner, and `src/content/extra.ts` its extra practice. Unit tests and the
daily review draw from both the lessons and the extra practice. `npm test` runs those too.

Saved progress refers to exercises by position, so add new ones at the end of a list in `extra.ts`
rather than inserting or reordering.

Every choice question needs a reason for each of its wrong options in `src/content/whynot.ts`. It is shown
when a learner picks that option.

- `src/content/write.ts`: two short writing tasks per lesson.
- `src/content/projects.ts`: one project per unit. Each part has the whole program as its solution, and tests
  with the answers to type in.
- `src/content/challenges.ts`: three problems per unit to solve without steps.
- `src/content/glossary.ts`: programming words in plain language, in alphabetical order.
- `src/content/skills.ts`: common mix-ups, the exercises that reveal them, and fresh questions.

`input()` works by replaying the program from the start with every new answer, so random numbers are seeded.

Lessons are plain data in `src/content/`, with the exercise types described in `types.ts`. `npm test`
checks that expected output is what Python prints, that puzzles have exactly one answer, and that code
tasks accept their solution but not their starter code.
