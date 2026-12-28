# Pop Culture Trivia: Through the Decades

A browser trivia game for family game night: 1,200 questions, 200 from each era
(1970s & Earlier, 1980s, 1990s, 2000s, 2010s, 2020s).

Categories: Movies, TV, Music, Art, Pop Culture. Play as flash cards or multiple choice.

## Adding a question

Add a block like this to `trivia.json`, with a comma between it and its neighbor:

    {"question": "Who played Rocky?", "answer": "Sylvester Stallone", "choices": ["Sylvester Stallone", "Al Pacino", "Mr. T", "Burt Reynolds"], "category": "Movies", "decade": "1970s & Earlier"}

The answer must match one of the choices exactly. A new category or decade name
shows up in the dropdowns automatically.

## Playing offline

`manifest.json`, `sw.js` and the icons let the game be added to a phone's home screen
and played with no connection. After you change a file, open the game online once to
download the change, then close and reopen it to see it.
