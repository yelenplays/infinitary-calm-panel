# Calm

A small panel for the side rail of [Infinitary](https://getinfinitary.com).
It holds three quiet things for a working day: a Pomodoro focus timer, a guided 4-7-8 breath and short quotes from famous writers and thinkers, each with its source.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/calm-dark.png">
  <img src="docs/calm-light.png" alt="The three views of Calm side by side: the Focus time disk with 18:00 left beside the Pause button, above the week's squares; the Breathe bloom holding at count 3 beside the word Hold; and a Marcus Aurelius quote in large type">
</picture>

```text
Add the panel from https://github.com/yelenplays/infinitary-calm-panel#v1.3.0
```

## Contents

- [What it does](#what-it-does)
- [Add it to Infinitary](#add-it-to-infinitary)
- [Use it](#use-it)
  - [Focus](#focus)
  - [Breaks](#breaks)
  - [Breathe](#breathe)
  - [Quote](#quote)
  - [Commands and keys](#commands-and-keys)
- [Settings](#settings)
- [Light and dark](#light-and-dark)
- [Change it](#change-it)
- [Quote sources](#quote-sources)
- [License](#license)

## What it does

| Part | What you get |
| --- | --- |
| **Focus** | A Pomodoro timer drawn as a time disk: 25 minute focus blocks, a 5 minute break after each, a 20 minute break after every fourth, and a square for each block you finish this week. |
| **Breathe** | A guided 4-7-8 breath: four rounds of in for 4, hold for 7 and out for 8, with a bloom that grows and shrinks with you. |
| **Quote** | Forty short quotes from writers, philosophers and leaders, each with its author and the work it comes from. |

Calm asks for no access to anything of yours and sends nothing anywhere.
It keeps a few small things in its own storage: each button press from the last 14 days (with a random window name), a start point that rolls older presses up, and the tab you used last.

## Add it to Infinitary

1. Tell Infinitary, in the message box:

   ```text
   Add the panel from https://github.com/yelenplays/infinitary-calm-panel#v1.3.0
   ```

2. Infinitary fetches the files, checks them and shows a card titled **Add the Calm panel by yelenplays?**
   The card says where Calm comes from and what it may reach. Calm asks for nothing.
3. Press **Add it**.
   **Don't add** turns it down and deletes what was fetched.

Calm lands at the top of the right rail.
Keep the `#v1.3.0` at the end of the address: it names the release Infinitary installs.

To take Calm away again, see [Remove a panel](https://docs.getinfinitary.com/panels/#remove-a-panel) in Infinitary's documentation.

## Use it

Calm has three tabs at the top: **Focus**, **Breathe** and **Quote**.
It opens on the tab you used last.

### Focus

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/focus-dark.png">
  <img src="docs/focus-light.png" width="302" alt="The Focus tab: a small time disk with 18:00 left, beside it Focus, ends 14:18 and the buttons Reset, Pause and Skip, then a strip showing block 2 of 4 and squares for the blocks finished this week">
</picture>

- **Start** begins a 25 minute focus block.
  The colored band shrinks back to 12 o'clock as the time runs down, with the time left in the middle.
  Beside the disk, Calm names the block or break and says when it ends.
- **Pause** stops the clock, and **Resume** carries on where it stopped.
- The round button with the forward arrow, **Skip**, ends the block or break you are in, at once.
- The round button with the circling arrow, **Reset**, goes back to the first block, stopped.
- The strip under the disk draws the whole cycle to scale: four blocks, three short breaks and the long one.
- **This week** shows one square for each focus block that ran to its end, Monday to Sunday, with today's count and minutes.
  A block you skip or reset adds none.

When a focus block ends, its break starts by itself.
When a break ends, the next block waits for you to press **Start**.

A bell rings at each end: two rising notes when a focus block ends, one softer note when a break ends.
It rings once in the Infinitary window where you last pressed a button or clicked in Calm while the timer was running.
Each window remembers its own name and last rung end when its panel page is recreated, so the same end never rings twice in that window.
If Calm in that window is folded and idle (the app lets a folded panel page go after 15 seconds), or if that window was closed or fully reloaded, no other window rings instead.
An end Calm notices more than three minutes late, such as one that passed while Infinitary was closed, does not ring.

The timer keeps going while the panel is folded and while Infinitary is closed.
When you come back, Calm catches up with every end that passed.
A folded Calm still shows one short line in its header, such as `Focus · 18 min`, `Break · 4 min · paused` or `Breathing · 2 of 4`.

### Breaks

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/break-dark.png">
  <img src="docs/break-light.png" width="302" alt="A short break with 03:30 left on an outlined disk, Short break, ends 14:03 beside it, two blocks filled in the strip, and below a Thich Nhat Hanh quote with a Breathe 4-7-8 button">
</picture>

A short break lasts 5 minutes; after the fourth block, the long break lasts 20.

During a break, the disk turns to an outline and a quote takes the place of the week's squares.
Each break brings the next quote.
**Breathe 4-7-8** opens the Breathe tab and starts a breath at once.

### Breathe

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/breathe-dark.png">
  <img src="docs/breathe-light.png" width="302" alt="The Breathe tab in round 1 of 4: a wide bloom with the count 3, beside it the word Hold with the hint Easy, no strain, and below a dot on the flat top of the 4-7-8 wave">
</picture>

Calm guides the 4-7-8 breath that Dr. Andrew Weil teaches, at one count per second.

1. Rest the tip of your tongue behind your top front teeth, as the panel reminds you.
2. Press **Start**.
3. Breathe out fully through your mouth for 4 seconds.
4. Then follow four rounds:

   | Step | Seconds | The panel says |
   | --- | --- | --- |
   | In | 4 | Breathe in. Quietly, through your nose. |
   | Hold | 7 | Hold. Easy, no strain. |
   | Out | 8 | Breathe out. Through your mouth, with a whoosh. |

The whole breath takes 80 seconds.
The bloom grows while you breathe in, stays wide while you hold and shrinks while you breathe out.
The number in it counts the seconds of each step, a dot rides the wave below to show where you are, and the small dots show the round.

**Stop** ends the breath early.
When all four rounds are done, the panel says **Done** and **Again** starts another breath.
If you feel lightheaded, stop and breathe normally.

### Quote

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/quote-dark.png">
  <img src="docs/quote-light.png" width="302" alt="The Quote tab: What stands in the way becomes the way in large type after a quote mark, by Marcus Aurelius with the initials MA, quote 16 of 40, with Back and Next buttons">
</picture>

The Quote tab shows the current quote in large type, with its author, its source and its number.
The two arrow buttons, **Back** and **Next**, move through the list.
The quotes come in a fixed order and start again after the fortieth.
The Quote tab and the breaks share the same place in the list.

### Commands and keys

Calm adds three commands to Infinitary's command search, which ⌘K opens (Ctrl+K on Linux and Windows).

| Command | What it does | Also found by |
| --- | --- | --- |
| **Start focus block** | Opens the Focus tab and starts the timer. During a break, it ends the break and starts the next block. | pomodoro, timer |
| **Breathe 4-7-8** | Opens the Breathe tab and starts a breath. | breathing, calm |
| **Show a quote** | Opens the Quote tab. | motivation |

You can give each command a key of its own in **Settings**, **Keyboard**.

Inside the panel, Tab moves between the buttons and Enter presses one.
F6 moves between the parts of the Infinitary window, Calm included.

## Settings

Calm has no settings screen of its own.
These are the things you can set, and where:

| What | Where |
| --- | --- |
| Where Calm sits | Drag its header to another place on either rail, use **Settings**, **Panels**, or ask Infinitary, such as "move Calm to the left rail". |
| Hide or show Calm | The switch on its row in **Settings**, **Panels**. |
| Keys for its commands | **Settings**, **Keyboard**. |
| Colors | **Settings**, **Appearance**, **Theme**. Calm follows the theme you pick; see [Light and dark](#light-and-dark). |
| How loud the bell is | Your computer's volume. Calm has no switch of its own for the bell. |
| Motion | Your system's reduced motion setting. With it on, the breathing bloom steps once a second instead of gliding. |

The lengths of blocks, breaks and breaths are part of Calm's code.
To change them, see [Change it](#change-it).

| Value | Now | Where in the code |
| --- | --- | --- |
| Focus block | 25 minutes | `LENGTH_MS.focus` in `time.ts` |
| Short break | 5 minutes | `LENGTH_MS.short` in `time.ts` |
| Long break | 20 minutes | `LENGTH_MS.long` in `time.ts` |
| Blocks before the long break | 4 | `BLOCKS` in `time.ts` |
| Breathing rounds | 4 | `ROUNDS` in `breath.ts` |
| Breath steps | in 4, hold 7, out 8 seconds | `STEPS` in `breath.ts` |
| How long finished blocks are kept | 14 days | `KEEP_MS` in `time.ts` |
| Bell | Focus end: C5 then G5 (523 and 784 Hz), fading over 2 seconds. Break end: one softer E5 (659 Hz) | `FOCUS_CHIME` and `BREAK_CHIME` in `sound.ts` |

See also [Panels](https://docs.getinfinitary.com/panels/) and [Settings](https://docs.getinfinitary.com/settings/) in Infinitary's documentation.

## Light and dark

Calm draws only with Infinitary's own color tokens, such as `--accent`, `--fg-1` and `--line-1`.
So it follows whichever theme you choose in **Settings**, **Appearance**, **Theme**: Light, Dark or any of the others, with nothing to set in Calm.
The time disk, the breathing bloom, the week's squares and the lit tab's icon take the theme's accent color.

| Light | Dark |
| --- | --- |
| <img src="docs/calm-light.png" alt="Calm in the light theme: the Focus, Breathe and Quote views on pale blue-grey cards with blue accents"> | <img src="docs/calm-dark.png" alt="Calm in the dark theme: the same three views on near-black cards with light blue accents"> |

The pictures in this README switch with your GitHub theme, so this table is the one place that shows both.

## Change it

Calm is small on purpose: about 1,500 lines of TypeScript, React and CSS in seventeen files, plus `manifest.json`.
It uses Infinitary's own buttons and color tokens.

| File | What it holds |
| --- | --- |
| `manifest.json` | The panel's title, its place on the rail and its three commands. |
| `panel.tsx` | The tabs, window identity, button-press storage and how the timer, breath and quotes work together. |
| `time.ts` | The timer core as a pure function of button presses: `view`, `ring`, `fromOld` and `pack`. |
| `focus-view.tsx` | The Focus tab: the buttons, the break quote and the parts below. |
| `time-disk.tsx` | The time left as a band with minute ticks. |
| `cycle-strip.tsx` | The whole cycle to scale. |
| `week.ts` | Day counts for the week's finished focus blocks. |
| `test/` | Seeded property tests for `time.ts` (run with `node --test`). |
| `week-strip.tsx` | The week's squares. |
| `breath.ts` | The 4-7-8 steps, their seconds and their words. |
| `breathe-view.tsx` | The Breathe tab: the bloom, the wave and the rounds. |
| `quotes.ts` | The forty quotes, each as text, author and source. |
| `quote-view.tsx` | The Quote tab. |
| `icons.tsx` | The small drawings on the tabs and buttons. |
| `sound.ts` | The bell, made in the window with the Web Audio API. |
| `calm.css`, `focus.css`, `breathe.css`, `quote.css` | The look, in Infinitary's color, spacing and type tokens: what all tabs share, then one file per tab. |

### Make your own version

1. Fork this repository and clone your fork.
2. Make your changes. Some common ones:
   - **Longer blocks.** Set `focus: 50 * 60_000` in `LENGTH_MS` in `time.ts` for 50 minutes.
   - **More quotes.** Add a row to `LIST` in `quotes.ts` as `["Text.", "Author", "Source, year"]`.
   - **Fewer or more breaths.** Change `ROUNDS` in `breath.ts`.
   - **Another bell.** Change the notes in `FOCUS_CHIME` and `BREAK_CHIME` in `sound.ts`.
   - **Another look.** Edit the `.css` files. Keep to the app's tokens, such as `var(--accent)`, so every theme still works.
3. Make sure `manifest.json` names you and a version, right after `"api": 2`.
   Infinitary adds a panel from an address only when both are there.

   ```json
   "api": 2,
   "name": "your-github-name",
   "version": "1.3.0",
   ```

4. Try it before you publish it, by telling Infinitary to add the panel from your folder:

   ```text
   Add the panel from /full/path/to/infinitary-calm-panel
   ```

5. Commit, tag the version and push both:

   ```sh
   git commit -am "feat: 50 minute focus blocks"
   git tag v1.3.0
   git push origin main v1.3.0
   ```

6. Tell Infinitary:

   ```text
   Add the panel from https://github.com/your-github-name/infinitary-calm-panel#v1.3.0
   ```

A panel added from an address may not ship server code, so keep Calm without a `server.ts`, or Infinitary refuses to add it.

## Quote sources

Calm's quotes were picked by one rule, written at the top of `quotes.ts`:

- Each quote is word for word as its [Wikiquote](https://en.wikiquote.org) page lists it under a named source.
- Some are one sentence taken from a longer passage.
- None comes from a page's "attributed", "disputed" or "misattributed" part.

Where a quote was translated, the source names the translator, such as Jowett, Gummere or Hays, or says "translated".

<details>
<summary>All forty quotes, with their authors and sources</summary>

| # | Quote | Author | Source |
| --- | --- | --- | --- |
| 1 | Well done is better than well said. | Benjamin Franklin | Poor Richard's Almanack, 1737 |
| 2 | The best way out is always through. | Robert Frost | A Servant to Servants, 1914 |
| 3 | It is good to have an end to journey towards; but it is the journey that matters, in the end. | Ursula K. Le Guin | The Left Hand of Darkness, 1969 |
| 4 | Life is like riding a bicycle. To keep your balance you must keep moving. | Albert Einstein | Letter to his son Eduard, 1930 |
| 5 | Nothing is particularly hard if you subdivide it into small jobs. | Henry Ford | Industrial Management interview, 1927 |
| 6 | No need to hurry. No need to sparkle. No need to be anybody but oneself. | Virginia Woolf | A Room of One's Own, 1929 |
| 7 | I'm not afraid of storms, for I'm learning how to sail my ship. | Louisa May Alcott | Little Women, 1868 |
| 8 | Almost everything will work again if you unplug it for a few minutes, including you. | Anne Lamott | Facebook post, 2015 |
| 9 | If there is no struggle, there is no progress. | Frederick Douglass | Speech on West India Emancipation, 1857 |
| 10 | The beginning is the most important part of any work. | Plato | The Republic 377a, tr. Jowett |
| 11 | Ever tried. Ever failed. No matter. Try again. Fail again. Fail better. | Samuel Beckett | Worstward Ho, 1983 |
| 12 | The art of being wise is the art of knowing what to overlook. | William James | The Principles of Psychology, 1890 |
| 13 | We suffer more often in imagination than in reality. | Seneca | Letters to Lucilius 13, tr. Gummere |
| 14 | How we spend our days is, of course, how we spend our lives. | Annie Dillard | The Writing Life, 1989 |
| 15 | If you have built castles in the air, your work need not be lost; that is where they should be. Now put the foundations under them. | Henry David Thoreau | Walden, 1854 |
| 16 | What stands in the way becomes the way. | Marcus Aurelius | Meditations 5.20, tr. Hays |
| 17 | You must do the thing you think you cannot do. | Eleanor Roosevelt | You Learn by Living, 1960 |
| 18 | Far and away the best prize that life offers is the chance to work hard at work worth doing. | Theodore Roosevelt | Speech at Syracuse, 1903 |
| 19 | I have no special talents. I am only passionately curious. | Albert Einstein | Letter to Carl Seelig, 1952 |
| 20 | Breathing in, I calm my body. Breathing out, I smile. | Thich Nhat Hanh | Being Peace, 1987 |
| 21 | In the middle of winter I at last discovered that there was in me an invincible summer. | Albert Camus | Return to Tipasa, 1954, translated |
| 22 | Not everything that is faced can be changed; but nothing can be changed until it is faced. | James Baldwin | New York Times Book Review, 1962 |
| 23 | While we are postponing, life speeds by. | Seneca | Letters to Lucilius 1, tr. Gummere |
| 24 | Tell me, what is it you plan to do with your one wild and precious life? | Mary Oliver | The Summer Day, in New and Selected Poems, 1992 |
| 25 | Optimism is the faith that leads to achievement; nothing can be done without hope. | Helen Keller | Optimism, 1903 |
| 26 | Instructions for living a life: Pay attention. Be astonished. Tell about it. | Mary Oliver | Sometimes, in Red Bird, 2008 |
| 27 | To travel hopefully is a better thing than to arrive. | Robert Louis Stevenson | El Dorado, in Virginibus Puerisque, 1881 |
| 28 | It seems that perfection is attained not when there is nothing more to add, but when there is nothing more to remove. | Antoine de Saint-Exupéry | Wind, Sand and Stars, 1939, translated |
| 29 | The only thing we have to fear is fear itself. | Franklin D. Roosevelt | First inaugural address, 1933 |
| 30 | After climbing a great hill, one only finds that there are many more hills to climb. | Nelson Mandela | Long Walk to Freedom, 1994 |
| 31 | Attention is the rarest and purest form of generosity. | Simone Weil | Letter to Joë Bousquet, 1942, translated |
| 32 | How wonderful it is that no one has to wait, but can start right now to gradually change the world! | Anne Frank | Give!, 1944, translated |
| 33 | I am no bird; and no net ensnares me. | Charlotte Brontë | Jane Eyre, 1847 |
| 34 | It’s like driving a car at night. You never see further than your headlights, but you can make the whole trip that way. | E. L. Doctorow | On writing, in Writers at Work, 1988 |
| 35 | ’Tis not in mortals to command success, but we’ll do more, Sempronius; we’ll deserve it. | Joseph Addison | Cato, 1713 |
| 36 | Have nothing in your houses that you do not know to be useful, or believe to be beautiful. | William Morris | The Beauty of Life, lecture, 1880 |
| 37 | The best is the enemy of the good. | Voltaire | La Bégueule, 1772, translated |
| 38 | Waste no more time arguing what a good man should be. Be one. | Marcus Aurelius | Meditations 10.16, translated |
| 39 | Diligence is the mother of good fortune. | Miguel de Cervantes | Don Quixote, 1605–1615, translated |
| 40 | Our lack of confidence is not the result of difficulty. The difficulty comes from our lack of confidence. | Seneca | Letters to Lucilius 104, tr. Gummere |

</details>

## License

[MIT](LICENSE): use it, change it and share it.

The license covers Calm's code and pictures.
The quotes are short passages from their authors' works, credited above.
