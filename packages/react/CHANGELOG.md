# @daypicker/react

## 10.0.4

### Patch Changes

- fix: render the calendar once on mount instead of twice when the initial month has not changed [#3035](https://github.com/gpbl/react-day-picker/pull/3035) by [@Tarekkharsa](https://github.com/Tarekkharsa)
- fix: ignore closed date intervals with no days between `after` and `before` when checking if a range contains disabled days [#3027](https://github.com/gpbl/react-day-picker/pull/3027) by [@sushanta-neupane](https://github.com/sushanta-neupane)
- fix: respect incomplete date range matchers when excluding disabled days from a selection [#3037](https://github.com/gpbl/react-day-picker/pull/3037) by [@peterolkhov](https://github.com/peterolkhov)
- Updated dependencies
  - react-day-picker@10.0.4

## 10.0.3

### Patch Changes

- fix: keep Home and End in the focused week when using the broadcast calendar [#3046](https://github.com/gpbl/react-day-picker/pull/3046) by [@JohanesPeterV](https://github.com/JohanesPeterV)
- fix: respect `weekStartsOn` in the Ethiopic and Persian calendars [#3043](https://github.com/gpbl/react-day-picker/pull/3043) by [@YouKnowChatta](https://github.com/YouKnowChatta)
- fix: avoid calling `useLayoutEffect` during server-side rendering [#3032](https://github.com/gpbl/react-day-picker/pull/3032) by [@andr2](https://github.com/andr2)
- Updated dependencies
  - react-day-picker@10.0.3

## 10.0.2

### Patch Changes

- [#3010](https://github.com/gpbl/react-day-picker/pull/3010) [`19033b4`](https://github.com/gpbl/react-day-picker/commit/19033b454689bc761d9847301de429bbbb53eed4) Thanks [@gpbl](https://github.com/gpbl)! - fix: preserve focus when controlled month changes replace the focused day.

- [#3020](https://github.com/gpbl/react-day-picker/pull/3020) [`bf1947a`](https://github.com/gpbl/react-day-picker/commit/bf1947ad3ea11ae014d8b73a4134149597e718e5) Thanks [@amanokh](https://github.com/amanokh)! - fix: import date-fns functions and DayPicker locales from their subpaths

- [#3007](https://github.com/gpbl/react-day-picker/pull/3007) [`e07f143`](https://github.com/gpbl/react-day-picker/commit/e07f143fa2b7a790d67594d1cb673d8b89c47332) Thanks [@huuyafwww](https://github.com/huuyafwww)! - fix: avoid loading all date-fns locales when importing a locale subpath.

- Updated dependencies [[`19033b4`](https://github.com/gpbl/react-day-picker/commit/19033b454689bc761d9847301de429bbbb53eed4), [`bf1947a`](https://github.com/gpbl/react-day-picker/commit/bf1947ad3ea11ae014d8b73a4134149597e718e5), [`e07f143`](https://github.com/gpbl/react-day-picker/commit/e07f143fa2b7a790d67594d1cb673d8b89c47332)]:
  - react-day-picker@10.0.2

DayPicker follows [Semantic Versioning](http://semver.org/). See the [Releases page](https://github.com/gpbl/react-day-picker/releases) on Github for the complete list of changes, diffs and contributors, or the [list of versions](https://www.npmjs.com/package/@daypicker/react?activeTab=versions) published on npm.

## v10.0.1

_Release date: 2026-05-12_

This patch release keeps `@daypicker/react` aligned with `react-day-picker` v10.0.1, fixes inline styles for component slots, and adds `@types/react` as an optional peer dependency for strict package managers.

#### What's Changed

- fix: apply inline styles to all component slots by [@gpbl](https://github.com/gpbl) in [#2995](https://github.com/gpbl/react-day-picker/pull/2995)
- fix: add `@types/react` as an optional peer dependency by [@mrmckeb](https://github.com/mrmckeb) in [#2997](https://github.com/gpbl/react-day-picker/pull/2997)
- chore: update `react-day-picker` to v10.0.1

## v10.0.0

_Release date: 2026-05-08_

This major release introduces the `@daypicker/react` package name, publishes calendar add-on packages under the `@daypicker/*` scope, and removes public APIs that were deprecated in v9.

#### Upgrading to v10

Upgrading from v9 should be straightforward if your app does not use any deprecated APIs. See the [upgrading guide](https://daypicker.dev/upgrading) for details. If you use one of the non-Gregorian calendars, such as Persian, Hebrew, Buddhist, Ethiopic, or Hijri, install the corresponding calendar add-on package alongside DayPicker.

#### Package Name

For new projects, prefer the `@daypicker/react` package:

```tsx
import { DayPicker } from "@daypicker/react";
import "@daypicker/react/style.css";
```

The `react-day-picker` package remains available for compatibility and exposes the same DayPicker API in v10.

#### Calendar Packages

Calendar add-on packages are now published under the `@daypicker/*` scope. Install the add-on package for the calendar you need alongside `@daypicker/react`. For example, to use the Persian calendar:

```bash
npm install @daypicker/react @daypicker/persian
```

#### Breaking Changes

- Removed deprecated props: `fromDate`, `toDate`, `fromMonth`, `toMonth`, `fromYear`, `toYear`, `initialFocus`.
- Removed deprecated event props: `onWeekNumberClick`, `onDayKeyUp`, `onDayKeyPress`, `onDayPointerEnter`, `onDayPointerLeave`, `onDayTouchCancel`, `onDayTouchEnd`, `onDayTouchMove`, `onDayTouchStart`.
- Removed deprecated type exports from `types/deprecated`.
- Removed deprecated aliases: `formatMonthCaption`, `formatYearCaption`, `labelDay`, `labelCaption`, `isMatch`, `isDateInRange`.
- Removed the deprecated `components.Button` customization entry.
- Removed deprecated `DeprecatedUI` compatibility typing for `classNames` and `styles`.
- Removed deprecated DateLib exports: `FormatOptions`, `LabelOptions`, `dateLib`, and `DateLib.Date`.
- Removed the deprecated `react-day-picker/jalali` subpath. Use `react-day-picker/persian`.

#### What's Changed

- feat: add `@daypicker/react` as the preferred package name by [@gpbl](https://github.com/gpbl) in [#2970](https://github.com/gpbl/react-day-picker/pull/2970)
- feat: publish calendar add-on packages under the `@daypicker/*` scope
- fix: show the expected month after dropdown changes in multi-month calendars by [@hackgray47-eng](https://github.com/hackgray47-eng) in [#2977](https://github.com/gpbl/react-day-picker/pull/2977)
- fix: move the `amET` locale export to `@daypicker/ethiopic` by [@gpbl](https://github.com/gpbl) in [#2968](https://github.com/gpbl/react-day-picker/pull/2968)
