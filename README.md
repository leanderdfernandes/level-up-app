# LevelUp demo app (Expo)

Hackathon demo of LevelUp inside Hive. Two courses on the real engine: **MEC-100 Engineering Mechanics** (mec100 bank) and **PRG-201 Python Programming** (ith100 bank). Faculty Prof. Nolan D'Mello, student Riya D'Souza (roll 23), story day Fri 11 Sep 2026.

```
npm install
npx expo start               # Expo Go / emulator
npx expo start --web         # browser click-test (questions render in an iframe)
npm run check-engines        # engine self-check for both courses (must say ALL ENGINE CHECKS PASS)
npm run sync-engine          # re-copy engine/, kit, both banks, inlined Poppins after they change
EAS_NO_VCS=1 eas build -p android --profile preview   # installable APK (cloud)
```

## How it fits together
- `src/engine/` is COPIED from `../engine` (engine.js, swap.js, kit check.js, `mec100/`, `ith100/`, `kitHtml.js` = the question kit + Poppins inlined). Never edit the copies.
- `src/model.js` (pure JS, also run by `scripts/check-engines.mjs`): course config + story wording, lazy bank indexing, seeding Riya's history through the engine, class quiz / warm-up / practice / revision pickers.
- `src/store.js`: role + per-course engine state + per-role class phase (AsyncStorage `levelup-demo-v2`). Phases follow DM-STATES: day before → before → in class → class ending (Take / Mark attendance) → scanning → marked → quiz open → done. **Attendance is at the end of class.**
- `src/session.js` tile + actions per phase · `src/map.js` level map · `src/ui.js` primitives, Ring, BeeFlight · `src/haptics.js` the one haptic vocabulary (Android HapticFeedbackConstants by API level, iOS Taptic; 50 ms throttle).
- `src/ble.js`: FAKE attendance (timers). Keep `scanRoll(onHeard)` / `listen(onMarked)`, swap the bodies for real BLE.
- Faculty class numbers (57/60, 41 of 57, 80% clear…) are story data from `mocks/v10-demo/BRIEF.md`.

## Engine notes
- Mastered = the engine's single revision (recheck) 7+ days after Proficient, all skills proven. The boards' "revision 2 of 2" counts are dropped on purpose (user decision 2026-11-28).
- The schedule is the engine's lesson plan: one session per topic, one 8-question quiz per session (MEC-100 `E.lessonPlan`, Mon/Wed/Fri; Python the same rule on Tue/Thu). Today = session 18 (MEC-100), latest = session 12 (Python).
- Riya's term is replayed through the engine on first launch: every earlier session's quiz, and every revision on the day it falls due, with a fixed-seed draw per question against her ability on that topic.
- The Topics map shows every topic, one unit at a time (unit chips).
- Level-up rows compare against the levels at the start of the day (so warm-up gains show).

## Demo controls
Me → gear → Settings → Demo: faculty/student switch, class time (MEC-100), haptics on/off, Reset demo.
Student: after "You're marked" the quiz opens ~3.5 s later (stands in for the teacher confirming topics).

## Stubbed
Real BLE, Buzz/Messages/Careers (faded), class recording (toggle + editable summary), reteach / warm-up send buttons on future classes, timetable editing. The new-course flow (Mechanics of Solids) is show-only: picked files are displayed and dropped on the next step.
