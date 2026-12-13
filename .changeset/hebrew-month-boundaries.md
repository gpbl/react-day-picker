---
"@daypicker/hebrew": patch
---

Fix Hebrew month boundaries being off by days. The molad calculation in `hebrewCalendarElapsedDays` did not carry the whole hours contained in `parts` into `hours`, so Rosh Hashanah and the start of each month came out on the wrong day for most years.
