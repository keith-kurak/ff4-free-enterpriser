# Free Enterpriser

A companion app for Final Fantasy IV: Free Enterprise randomizer runs. Enter your flags, see the rules for the run, and keep a history of your runs.

## Start the dev server

```bash
bun install
npx expo start
```

Open the app in the development build (`FE-DEV`). If you do not have one, run the `Development builds` workflow:

```bash
npx eas-cli@latest workflow:run .eas/workflows/dev-builds.yaml
```

## Features

- Start runs from flagset, code, or manual flags
- Scan flags from a game screen photo
- Rules summary for the current run
- Complete runs with time and stats
- Run history with details
- Vanilla story, shop, and key item reference
- FE key items and locations reference

## TODO

