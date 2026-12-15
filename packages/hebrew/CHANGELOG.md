# @daypicker/hebrew

## 10.0.4

### Patch Changes

- Updated dependencies
  - @daypicker/react@10.0.4

## 10.0.3

### Patch Changes

- fix: correct Hebrew calendar month boundaries [#3045](https://github.com/gpbl/react-day-picker/pull/3045) by [@Kakahaja07](https://github.com/Kakahaja07)
- Updated dependencies
  - @daypicker/react@10.0.3

## 10.0.2

### Patch Changes

- [#3020](https://github.com/gpbl/react-day-picker/pull/3020) [`bf1947a`](https://github.com/gpbl/react-day-picker/commit/bf1947ad3ea11ae014d8b73a4134149597e718e5) Thanks [@amanokh](https://github.com/amanokh)! - fix: import date-fns functions and DayPicker locales from their subpaths

- Updated dependencies [[`19033b4`](https://github.com/gpbl/react-day-picker/commit/19033b454689bc761d9847301de429bbbb53eed4), [`bf1947a`](https://github.com/gpbl/react-day-picker/commit/bf1947ad3ea11ae014d8b73a4134149597e718e5), [`e07f143`](https://github.com/gpbl/react-day-picker/commit/e07f143fa2b7a790d67594d1cb673d8b89c47332)]:
  - @daypicker/react@10.0.2

DayPicker follows [Semantic Versioning](http://semver.org/). See the [Releases page](https://github.com/gpbl/react-day-picker/releases) on Github for the complete list of changes, diffs and contributors, or the [list of versions](https://www.npmjs.com/package/@daypicker/hebrew?activeTab=versions) published on npm.

## v10.0.1

_Release date: 2026-05-12_

This patch release keeps `@daypicker/hebrew` aligned with `@daypicker/react` v10.0.1 and adds `@types/react` as an optional peer dependency for strict package managers.

#### What's Changed

- fix: add `@types/react` as an optional peer dependency by [@mrmckeb](https://github.com/mrmckeb) in [#2997](https://github.com/gpbl/react-day-picker/pull/2997)
- chore: update `@daypicker/react` to v10.0.1

## v10.0.0

_Release date: 2026-05-08_

This is the first stable release of `@daypicker/hebrew`, the DayPicker package for Hebrew calendar support. It is published under the `@daypicker/*` scope and is intended to be installed alongside `@daypicker/react`.

#### Upgrading to v10

See the [upgrading guide](https://daypicker.dev/upgrading) for details on moving calendar usage to the standalone `@daypicker/*` packages.

#### Installation

```bash
npm install @daypicker/react @daypicker/hebrew
```

#### What's Changed

- feat: publish Hebrew calendar support as a standalone package
- feat: update the package to consume `@daypicker/react` by [@gpbl](https://github.com/gpbl) in [#2970](https://github.com/gpbl/react-day-picker/pull/2970)
- fix: respect custom `dateLib` overrides in calendar wrappers by [@gpbl](https://github.com/gpbl) in [#2964](https://github.com/gpbl/react-day-picker/pull/2964)
