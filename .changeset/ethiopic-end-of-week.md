---
"react-day-picker": patch
"@daypicker/react": patch
"@daypicker/ethiopic": patch
"@daypicker/persian": patch
---

Fix incomplete weeks in the Ethiopic and Persian calendars. The last row now includes all seven days, and the End key moves focus to the last day of the week according to `weekStartsOn`.
