# TubaTek MFE demo

Run Vue, React, Angular and Web Components in one browser workspace. Switch between apps, keep a search filter and change the theme without reloading the shell.

[Microfrontend Wiki](https://github.com/tubatek/mfe/wiki) · [Online demo](https://tubatek-mfe.speechy.vn/) · [Runtime guide](https://github.com/tubatek/mfe/tree/main/docs/guide/tech) · [Hosting guide](docs/deploy.md) · [Repository models](https://github.com/tubatek/mfe/blob/main/docs/guide/tech/delivery.md)

## Run locally

Install Node.js 24 and npm. From a terminal, run these commands.

```sh
git clone https://github.com/tubatek/mfe-demo.git
cd mfe-demo
npm ci
npm start
```

Open **[http://127.0.0.1:4178](http://127.0.0.1:4178/)**. Everything runs locally after installation. No account, API key, database, container or cloud subscription is required. The live example has its own release cycle.

1. Open **Feed**, search for `Vue` and confirm one result.
2. Switch to **React**, check a task and navigate Back. The filter stays in place.
3. Change the estimate in **Angular**. Select Purple in **Web Components**.
4. Turn on **Dark mode** and refresh. The theme persists. App state resets.

Press Ctrl+C to stop. The development server rebuilds on edits. Refresh the browser to see the result. If port 4178 is busy, stop the other local instance. Always serve the site over HTTP because the browser loads native ES modules.

## How the shell works

```mermaid
flowchart LR
  Page["shell/index.html"] --> Host["shell/src/main.js"]
  Host --> Header["Vue header"]
  Host --> Router["MFE workspace"]
  Router --> Outlet["Active app in main"]
  Outlet --> Dashboard["Dashboard · Vue"]
  Outlet --> Feed["Feed · Vue"]
  Outlet --> Tasks["Tasks · React"]
  Outlet --> Estimate["Estimator · Angular"]
  Outlet --> Palette["Palette · Web Components"]
  Host --> Theme["Shared design host"]
  Theme -.-> Header
  Theme -.-> Outlet
```

The shell keeps the header mounted and activates one route at a time. The [App map](shell/index.html) connects aliases to bundle URLs through the browser’s native import map. For example, the shell routes `/feed` to Feed, then the browser resolves `@demo/feed` to `/feed/app.js`. See [how the App map works](https://github.com/tubatek/mfe/blob/main/docs/guide/tech/architecture.md#app-map). Vue is shared. The other frameworks load when their routes open. The Angular demo uses JIT. Evaluate AOT before enforcing a restrictive content security policy.

| Directory | Responsibility |
| --- | --- |
| [shell](shell/) | HTML, App map, navigation, theme CSS and lifecycle |
| [apps](apps/) | Persistent header and five routed applications |
| [shared](shared/) | Appearance defaults and theme integration |
| [scripts](scripts/) | esbuild bundling and loopback HTTP server |
| [tests](tests/) | Navigation, retry, state, layout and keyboard-accessible controls |
| [.devops](.devops/) | Provider rules and hosting checks |
| [.github/workflows](.github/workflows/) | Automatic CI and optional manual deployment |

The lockfile pins [@tubatek/mfe 1.1.5](https://www.npmjs.com/package/@tubatek/mfe/v/1.1.5) and [@tubatek/ui 1.0.0](https://www.npmjs.com/package/@tubatek/ui/v/1.0.0). The footer reads installed versions at build time.

## Build and test

Stop the development server first. Run commands from the repository root.

```sh
npm run build
npm run preview
```

The full build recreates `dist/`. Keep personal files outside it. After a full build, run `npm run build -w @demo/feed` to rebuild only Feed or `npm run build -w @demo/shell` for the shell. The preview server serves existing files.

Stop preview before running the full verification suite.

```sh
npx playwright install chromium firefox webkit
npm run verify
```

Linux runners can use `npx playwright install --with-deps chromium firefox webkit`. The suite checks hosting rules, the App map and five scenarios on three browser engines. The retry test simulates a failed import in the test browser only.

## Share a preview

Run `npm run site` to prepare a folder for Cloudflare Pages Direct Upload or Netlify Drop. Upload only `dist/`. For repeatable deployments see [the provider setup and rollback guide](docs/deploy.md). CI never deploys on push. All example hosting targets assume the root of a dedicated hostname.

## License

Original code and documentation use [Apache-2.0](LICENSE). [NOTICE](NOTICE) excludes logos and trademarks. See [third-party notices](THIRD_PARTY.md) before redistributing a build.
