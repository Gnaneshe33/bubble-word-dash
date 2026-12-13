# Bubble Word Dash

PROJECT: BUBBLE TYPING CHALLENGE

Build a Complete Interactive Typing Game Website

Build a fully functional, colorful, modern and responsive typing practice game called BUBBLE TYPING CHALLENGE.

The website should feel like an arcade game rather than a normal typing practice website.

The main concept is that colorful word bubbles continuously float around the game screen. The player must type the exact text displayed inside each bubble before it crosses a horizontal danger line. If the player types correctly, the bubble bursts. If the bubble crosses the line without being typed, it is counted as missed.

Do not create a static UI mockup. Build a fully playable website.

1. HOME PAGE

Create an attractive landing page.

Include:

Website title: BUBBLE TYPING CHALLENGE.

Animated colorful floating bubbles in the background.

Start Game button.

How to Play button.

Level Progress button.

Best Score display.

Player profile icon after login.

Design:

Colorful gradient background.

Purple, blue, cyan, pink and orange colors.

Smooth animations.

Modern rounded buttons.

Glassmorphism cards.

Attractive typography.

2. GAME START

When the player clicks Start Game:

Display a 3-second countdown.

Start the game automatically.

Show random word bubbles.

Start the timer.

Allow the player to type words in the input field.

The game should have:

Smooth bubble movement.

Random bubble positions.

Different bubble sizes.

Different bubble colors.

Random word generation from predefined vocabulary.

A typing input box at the bottom.

Real-time score updates.

3. BUBBLE TYPING MECHANISM

This is the main game feature.

Rules:

Every bubble contains text.

The player must type the exact text displayed inside a bubble.

Match the complete text against active bubbles.

When the typed text matches a bubble, immediately destroy that bubble.

Play a bubble popping sound.

Show particle burst animation.

Increase the correct bubble counter.

Increase the score.

Clear the input field after successful typing.

Important:

Incorrect text must not destroy a bubble.

Do not allow duplicate scoring.

Ignore accidental leading and trailing spaces.

Preserve spaces between words.

Handle uppercase and lowercase consistently.

Show visual feedback for incorrect typing.

The player should be able to type naturally without clicking individual bubbles.

4. HORIZONTAL DANGER LINE AND MISSED WORD SYSTEM

This is a mandatory feature.

Add a clearly visible glowing horizontal line across the game screen, positioned around 75–80% of the game area's height.

The line represents the danger or missed-bubble boundary.

How it works:

Bubbles continuously float towards the horizontal line.

The player must type their text before they cross the line.

When a bubble crosses the line without being typed, count it as MISSED.

Immediately remove the missed bubble.

Increase the missed counter by one.

Save the exact text of the missed bubble.

Show a small red warning animation.

Do not count the same bubble twice.

Display on the game screen:

Correct bubbles.

Missed bubbles.

Current score.

Remaining target.

Countdown timer.

Current level.

Important rules:

Successfully typed bubbles must never be counted as missed.

Missed bubbles must not count towards the completion target.

Every missed bubble must be recorded.

Keep a list of all missed text until the result screen.

5. LEVEL-WISE GAME PROGRESSION

Create progressive difficulty.

LEVEL 1 – BEGINNER

One word per bubble.

Target: 8 correctly typed bubbles.

Time limit: 10 seconds.

Easy words.

Slow bubble movement.

3–5 bubbles visible at a time.

Example:
APPLE, BOOK, WATER, SCHOOL, TRAIN.

LEVEL 2 – EASY

One word per bubble.

Target: 12 correctly typed bubbles.

Time limit: 15 seconds.

Slightly difficult vocabulary.

Increase bubble speed.

Increase the number of active bubbles.

Example:
COMPUTER, WINDOW, GARDEN, FRIEND, TRAVEL.

LEVEL 3 – MEDIUM

Each bubble contains 2–3 words.

Target: 15 correctly typed bubbles.

Time limit: 30 seconds.

Medium bubble speed.

More active bubbles.

The player must type the entire phrase.

Example:
GOOD MORNING
NEVER GIVE UP
KEEP MOVING FORWARD
LEARN EVERY DAY

LOGIN REQUIREMENT:
After successfully completing Level 2, show a mandatory login/signup screen before entering Level 3.

Include:

Google login.

Email and password login.

Signup.

Forgot password.

Use Supabase Authentication.

After login, continue directly to Level 3.

LEVEL 4 – HARD

Each bubble contains 4–6 words.

Target: 12 correctly typed bubbles.

Time limit: 60 seconds.

Faster bubble movement.

More difficult phrases.

Larger text bubbles.

Example:
PRACTICE MAKES YOU BETTER
SUCCESS REQUIRES DAILY EFFORT
NEVER STOP LEARNING NEW THINGS

LEVEL 5 – VERY HARD

Each bubble contains 8–10 words.

Target: 10 correctly typed bubbles.

Time limit: 120 seconds.

Fast bubble movement.

More challenging sentences.

Larger floating text cards instead of tiny circles.

Ensure the text is readable.

Example:
PRACTICE EVERY DAY TO IMPROVE YOUR TYPING SPEED.
SUCCESS COMES FROM HARD WORK AND CONSISTENT PRACTICE.
KEEP LEARNING NEW THINGS AND NEVER GIVE UP.

The complete sentence must be typed correctly to destroy the bubble.

LEVEL 6 AND ABOVE – EXPERT

Introduce:

Longer sentences.

Paragraph typing.

Advanced vocabulary.

Faster bubble movement.

More simultaneous bubbles.

Gradually increasing difficulty.

Generate progressively harder challenges.

6. LEVEL COMPLETION CONDITION

A level is completed only when the player types the required number of bubbles correctly before the timer reaches zero.

For example:

Level 1:
Target = 8.
Correctly typed = 8.
Level completed.

If the player types only 6 and the timer reaches zero:
Level failed.

Missed bubbles must never count as completed bubbles.

When the target is reached:

Stop the timer.

Stop generating new bubbles.

Freeze remaining bubbles.

Show Level Completed screen.

Calculate the rating.

Unlock the next level.

7. LEVEL RATING AND FEEDBACK SYSTEM

After EVERY level completion, display a dedicated rating screen.

This is a mandatory feature.

Show:

Star rating out of 5.

Performance category.

Typing accuracy percentage.

Words per minute (WPM).

Correct bubbles.

Missed bubbles.

Time taken.

List of missed words or phrases.

Use the following performance categories:

90–100% accuracy:
EXCELLENT!
5 stars.
Comment: "Amazing! Your typing accuracy is excellent. Keep going!"

80–89% accuracy:
VERY GOOD!
4 stars.
Comment: "Great job

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/94447247-91c0-4d17-b366-2e18e12aa1f2).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
