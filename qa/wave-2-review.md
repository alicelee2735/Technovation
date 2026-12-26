# QA report, changes after the Wave 2 review

December 26, 2026. Branch `rebuild-town`, commit 6025833. Chromium only, on Linux. The QA agent built none of it and fixed none of it.

**Result: the eight changes work. No blocker, 1 major bug, 10 minor bugs, 1 question.** The checks that existed before all pass. I added 5 checks for open bugs. They fail now, so `npm test` fails until the bugs are fixed.

## Checks

| Check | Result | Numbers |
| --- | --- | --- |
| `tests/town.test.js` | Pass | 14 of 14 |
| The other `tests/*.test.js` | Pass | 72 of 72 |
| Browser checks as delivered | Pass | 229 of 229 at 360, 768 and 1280 px |
| New browser checks (`ONLY=review:`) | **Fail, on purpose** | 0 of 5 at 360, 768 and 1280 px. They are bugs 1, 2, 3, 4 and 5 |
| axe at 390 and 1470 px | Pass | 158 views, 0 problems. axe could not decide about contrast in 28 views and label text in 2 |
| `qa/widths.js` | Pass | 828 views, 0 problems |
| Only the keyboard | **Fail** | 318 stops at 390 and at 1470. 8 are covered at 390 and 4 at 1470, all bug 2 |
| Less motion | Pass | nothing moved at 390 or 1470 px. From the last answer to My Plan: 101 and 73 ms |
| Normal motion, when a page opens | Pass | only the door for today |

## The eight changes

1. **Words of the helpers: pass, with bugs 6 and 7.** I compared every room and variant with the specification by script: nine rooms, in plan, not in plan, after a step, and urgent in Home and Rights Hall. All are word for word. The exceptions are on purpose: “1 stamp”, El Dorado and Sutter, and no place. The order is right. After a step comes before urgent. Ravi and Bea speak when they should. A name with HTML stays text. Skip puts the keyboard on the list of steps. Every bubble has Listen, and it says “friend” instead of the name when the voice is not on the device.
   Once a day: kept and not kept, reload, 23:59 and 00:00, and a page left open over midnight are right. A new tab greets again only when nothing is kept. “Delete my data” leaves nothing, except bug 4.
2. **Today: pass.** It walks to the School and Enter has the focus, by mouse and keyboard, also when the window goes from 1300 to 1100 px during the walk. In List view it opens the step.
3. **Town at 2x: pass, with bugs 3 and 8.** One pixel of a picture is 3 px at 390 and 1199, and 2 px at 1200, 1470, 1920 and 2560. Names and Enter are 17 px. I clicked 184 random places in 7 window sizes: the person went to the right place, at most 5 px off. All nine buildings on the small map work in each size. The reveal shows the whole town at 8 widths from 360 to 2560 and ends after about 5 seconds.
4. **Questions: pass.** 294 views (7 window sizes from 1024 to 2560 px, English, and largest text in English and Spanish): no strip, no sideways scroll, and Next is always in view.
5. **Friend link: the sentence is word for word, but not complete.** See bug 1.
6. **Find help: pass, with bug 9.** Call and Directions are filled buttons, Website is a small link, also on the map. The test names `find-help.html` as the only exception.
7. **`first-steps`: pass, with bug 5.** 26 tasks. Old progress with this task opens on five pages without an error. The old link opens the questions. School shows both official sources, and no quest has more than two.
8. **Old immigration pages: pass.** 0 links from every other page, the Rights Hall, 3 searches and 2 legal tasks. Both files open. They still link to each other.

## Bugs

### Major

1. **The friend link also says when the person arrived, and the sentence does not say so.**
   Steps: My Plan, “Send to a friend”. The link starts with `a0`, which is “this week”.
   Expected: the sentence names every answer in the link. Actual: it names family, work, English, money, transport, health care and what matters most. For an immigrant this is a sensitive answer. The specification forgot it too, so Alessandra must choose: leave it out of the link, or say it.
   File: `js/planlink.js` line 6 (`a: ['arrived', …]`), and the sentence in `part`.

### Minor

2. **The keyboard goes under the helper's words.** Steps: open a room, press Tab until the footer while the helper talks. At 390 px 8 links are fully covered, at 1280 px 4. Escape then puts the focus on “Steps”, which is outside the screen. Files: `css/town.css` `.sheet` (nothing like `scroll-padding-bottom`), `js/rooms.js` `say`.
3. **On screens wider than about 2,346 px the roads stop before the edge.** At 2560 px there is a strip of 112 px at each side, with cut trees and larger grass. The picture of the ground was made for 3x. Files: `data/town.js` `ground`, `css/town.css` `.town` (grass at 48 px).
4. **Something is saved again after “Delete my data” when a second tab is open.** Steps: keep the data, open the town in one tab, delete in Settings in another tab, then open a room in the first tab. `imminent.town` is back in localStorage, with the names of the rooms opened that day. No name, answer or task came back. File: `js/rooms.js` line 14, `remember`: `U.isKept()` is old in that tab.
5. **`journey.html` still says “27 tasks”** in its two descriptions, which search engines and shared links show. File: `journey.html` lines 7 and 10.
6. **Without a name, Imi's last line starts with a small letter**: “friend, you finished every step in your plan.” File: `js/rooms.js` `lines`.
7. **The urgent words in El Dorado and Sutter are three sentences.** The rule is two. With the largest text on a phone the talk covers half of the screen. File: `js/rooms.js` `lines`, which uses `HELPLINES.today`.
8. **Small screens: the buttons cover the name of the building where the person stands.** Seen at 360 by 640 in Spanish with the largest text, and at 320 by 568. At 320 by 568 in other languages “Go to” also covers the hint. No problem at 360 by 800, 390, 768, 1024, 1199, 1200 or 1470, also with es, ko, zh and the largest text in English and Spanish. File: `css/town.css` `.hud`, `js/town.js` `paint`.
9. **“Website” in the map pop-up is blue-green**, the color of the map library, not our blue. File: `css/find-help.css`, `.group-pop` needs a color for `.group-site`.
10. **In Korean with the largest text “Listen” breaks in the middle of the word** (듣 / 기) at 390 px. File: `css/town.css` `.sheet .btn`.
11. **`ice.html` and `immigration.html` link to each other.** Nobody gets there from our pages, only from an old bookmark. File: `js/pages/help.js` lines 12 and 16.

### Question

- **What is “in your plan”?** The code counts only the first 8 steps (today, this week, this month). Someone without a bank account who takes the bus can hear Ravi say “Nothing here is urgent for you. Come back when you need a bus or a bank”, while both steps are in My Plan under “Next 3 months”. The contract says this is on purpose. Is that what you want?

## Also tried, no problem found

- Back, Forward, Escape and reload between town and room. `?done=` for a step that is not finished does nothing.
- Storage blocked: 5 addresses open without errors, and the helpers talk.
- Offline: town, Market Square with both people, questions and the old immigration page open with all pictures.
- No gradient, shadow, pill, orange or brown in the changed code. Bea has the same colors as the others, brown only in skin and hair. No line of a helper has a law or a deadline.
- The buttons in the town and rooms are 44 px or more. Links inside a sentence are lower, which is allowed.
- In Spanish, Korean and Chinese the helpers speak English until someone translates the lines. That is known.

## Changed in the tests

- `tests/checks.js`: 5 checks with names that start with “review:”. 234 checks now.
- `qa/keyboard.js`: the first Escape closes the talk and the second leaves the room. It now also finds the ring of the town, which is drawn inside it.

## Not tested

- Safari, Firefox, a real phone, a real screen reader, voice control, browser zoom of 200%.
- The sound of Listen: only the words that are sent to the voice.
- Real map pictures (blocked here), and if links to other websites open, also the two school sources.
- The translations. Speed on a slow phone. Printing.
- Smooth walking at 2x was not measured. Longest text and small map were not combined with every width.

## After this report (written by the builder, not by QA)

Fixed: bugs 1 to 7, 9 and 10. For bug 1 the link no longer carries when the person arrived. Old links still open. For bug 3 the picture of the ground is wider.
Fixed later on December 26: bug 8 (on small phones with large letters the buttons move to the bottom) and bug 11 (the two old pages have no links to each other). The Rights Hall now links to `ice.html` on purpose, at Alessandra's request.
