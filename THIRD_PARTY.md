# Third-party software

This repository installs dependencies from npm using the [lockfile](package-lock.json). Review its exact versions and integrity values before updating or distributing a build.

| Dependency | Role | License files in dist/vendor |
| --- | --- | --- |
| @tubatek/mfe | Workspace runtime | LICENSE.txt, NOTICE.txt, THIRD_PARTY.md.txt |
| @tubatek/ui | Design host, adapters, styles and components | ui-LICENSE.txt, ui-NOTICE.txt, ui-THIRD_PARTY.md.txt |
| Vue | Shared browser runtime | vue-license.txt |
| React, React DOM and Scheduler | Task list | react-LICENSE.txt, react-dom-LICENSE.txt, scheduler-LICENSE.txt |
| Angular core, common, compiler and platform-browser | Estimate app | angular-*-LICENSE.txt |
| RxJS and tslib | Framework dependencies | rxjs-LICENSE.txt, tslib-LICENSE.txt, tslib-CopyrightNotice.txt |

The build also copies the demo license and notice. Keep the vendor folder and embedded license comments with redistributed bundles. esbuild and Playwright are development tools. The deployment workflows use external actions and command-line tools under their own terms.

The TubaTek name identifies the project. The demo does not include the original brand logo.
