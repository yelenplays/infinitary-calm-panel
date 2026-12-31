# Calm

A small panel for the side rail of [Infinitary](https://getinfinitary.com).
It holds two quiet things for a working day: a Pomodoro focus timer and a guided 4-7-8 breath.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/calm-dark.png">
  <img src="docs/calm-light.png" alt="Calm three times side by side: the Focus time disk with 18:00 left beside the Pause button; a short break with a Breathe 4-7-8 button above the week's squares; and the Breathe bloom holding at count 3 beside the word Hold">
</picture>

```text
Add the panel from https://github.com/yelenplays/infinitary-calm-panel#v1.4.0
```

## Contents

- [What it does](#what-it-does)
- [Add it to Infinitary](#add-it-to-infinitary)
- [Use it](#use-it)
  - [Focus](#focus)
  - [Breaks](#breaks)
  - [Breathe](#breathe)
  - [Commands and keys](#commands-and-keys)
- [Settings](#settings)
- [Light and dark](#light-and-dark)
- [Change it](#change-it)
- [License](#license)

## What it does

| Part | What you get |
| --- | --- |
| **Focus** | A Pomodoro timer drawn as a time disk: 25 minute focus blocks, a 5 minute break after each, a 20 minute break after every fourth, and a square for each block you finish this week. |
| **Breathe** | A guided 4-7-8 breath: four rounds of in for 4, hold for 7 and out for 8, with a bloom that grows and shrinks with you. |

Calm asks for no access to anything of yours and sends nothing anywhere.
It keeps a few small things in its own storage: each button press from the last 14 days (with a random window name), a start point that rolls older presses up, and the tab you used last.

## Add it to Infinitary

1. Tell Infinitary, in the message box:

   ```text
   Add the panel from https://github.com/yelenplays/infinitary-calm-panel#v1.4.0
   ```

2. Infinitary fetches the files, checks them and shows a card titled **Add the Calm panel by yelenplays?**
   The card says where Calm comes from and what it may reach. Calm asks for nothing.
3. Press **Add it**.
   **Don't add** turns it down and deletes what was fetched.

Calm lands at the top of the right rail.
Keep the `#v1.4.0` at the end of the address: it names the release Infinitary installs.

To take Calm away again, see [Remove a panel](https://docs.getinfinitary.com/panels/#remove-a-panel) in Infinitary's documentation.

## Use it

Calm has two tabs at the top: **Focus** and **Breathe**.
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
  <img src="docs/break-light.png" width="302" alt="A short break with 03:30 left on an outlined disk, Short break, ends 14:03 beside it, two blocks filled in the strip, and below a Breathe 4-7-8 button above the squares for this week">
</picture>

A short break lasts 5 minutes; after the fourth block, the long break lasts 20.

During a break, the disk turns to an outline and a button appears above the week's squares.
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

### Commands and keys

Calm adds two commands to Infinitary's command search, which ⌘K opens (Ctrl+K on Linux and Windows).

| Command | What it does | Also found by |
| --- | --- | --- |
| **Start focus block** | Opens the Focus tab and starts the timer. During a break, it ends the break and starts the next block. | pomodoro, timer |
| **Breathe 4-7-8** | Opens the Breathe tab and starts a breath. | breathing, calm |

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
| <img src="docs/calm-light.png" alt="Calm in the light theme: a focus block, a short break and the Breathe view on pale blue-grey cards with blue accents"> | <img src="docs/calm-dark.png" alt="Calm in the dark theme: the same three pictures on near-black cards with light blue accents"> |

The pictures in this README switch with your GitHub theme, so this table is the one place that shows both.

## Change it

Calm is small on purpose: about 1,200 lines of TypeScript, React and CSS in fourteen files, plus `manifest.json`.
It uses Infinitary's own buttons and color tokens.

| File | What it holds |
| --- | --- |
| `manifest.json` | The panel's title, its place on the rail and its two commands. |
| `panel.tsx` | The tabs, window identity, button-press storage and how the timer and the breath work together. |
| `time.ts` | The timer core as a pure function of button presses: `view`, `ring`, `fromOld` and `pack`. |
| `focus-view.tsx` | The Focus tab: the buttons, the Breathe button in a break and the parts below. |
| `time-disk.tsx` | The time left as a band with minute ticks. |
| `cycle-strip.tsx` | The whole cycle to scale. |
| `week.ts` | Day counts for the week's finished focus blocks. |
| `test/` | Seeded property tests for `time.ts` (run with `node --test`). |
| `week-strip.tsx` | The week's squares. |
| `breath.ts` | The 4-7-8 steps, their seconds and their words. |
| `breathe-view.tsx` | The Breathe tab: the bloom, the wave and the rounds. |
| `icons.tsx` | The small drawings on the tabs and buttons. |
| `sound.ts` | The bell, made in the window with the Web Audio API. |
| `calm.css`, `focus.css`, `breathe.css` | The look, in Infinitary's color, spacing and type tokens: what both tabs share, then one file per tab. |

### Make your own version

1. Fork this repository and clone your fork.
2. Make your changes. Some common ones:
   - **Longer blocks.** Set `focus: 50 * 60_000` in `LENGTH_MS` in `time.ts` for 50 minutes.
   - **Fewer or more breaths.** Change `ROUNDS` in `breath.ts`.
   - **Another bell.** Change the notes in `FOCUS_CHIME` and `BREAK_CHIME` in `sound.ts`.
   - **Another look.** Edit the `.css` files. Keep to the app's tokens, such as `var(--accent)`, so every theme still works.
3. Make sure `manifest.json` names you and a version, right after `"api": 2`.
   Infinitary adds a panel from an address only when both are there.

   ```json
   "api": 2,
   "name": "your-github-name",
   "version": "1.4.0",
   ```

4. Try it before you publish it, by telling Infinitary to add the panel from your folder:

   ```text
   Add the panel from /full/path/to/infinitary-calm-panel
   ```

5. Commit, tag the version and push both:

   ```sh
   git commit -am "feat: 50 minute focus blocks"
   git tag v1.4.0
   git push origin main v1.4.0
   ```

6. Tell Infinitary:

   ```text
   Add the panel from https://github.com/your-github-name/infinitary-calm-panel#v1.4.0
   ```

A panel added from an address may not ship server code, so keep Calm without a `server.ts`, or Infinitary refuses to add it.

## License

[MIT](LICENSE): use it, change it and share it.

The license covers Calm's code and pictures.
