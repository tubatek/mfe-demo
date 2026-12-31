# Host the static demo

[Online demo](https://tubatek-mfe.speechy.vn/) · [Local setup](../README.md) · [Source ownership and pipeline patterns](https://github.com/tubatek/mfe/blob/main/docs/guide/tech/delivery.md)

Start with the local server. To share a preview, use **one** provider and its default hostname. Skip custom DNS, databases, containers and permanent cloud credentials for the first trial. The examples assume a dedicated site at the root of a hostname. A path prefix such as `/mfe-demo/` requires changes to the router, links and import map.

These are deployment templates. Local verification checks routing rules and the built site. Live provider trials require an account, explicit operator action and separate evidence. No cloud environment is provisioned by cloning this repository.

## Fastest path to a shareable URL

1. Run `npm ci` and `npm run site` from the repository root using Node.js 24.
2. Choose [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) or [Netlify Drop](https://app.netlify.com/drop). Sign in to the provider to manage the site. Choose a disposable project name.
3. Upload the **dist directory** containing index.html, _redirects, 404.html and asset directories. Keep the repository, local settings and node_modules off the host.
4. Open the assigned HTTPS URL. Reload `/react` and `/feed` directly. A missing JavaScript file should return an error. Run the verification commands below.
5. Remove the test project when finished. For Cloudflare, choose Git integration up front if you need it. A Direct Upload project can continue using Wrangler.

[Cloudflare Pages](../.devops/cloudflare/_redirects) rewrites each app route to `/` with status 200. Targeting `/index.html` on Pages caused a 308 redirect that lost the route. [Netlify](../.devops/static/_redirects) uses `/index.html`. A top-level 404 page keeps unrecognized paths separate from the app. See [Cloudflare routing](https://developers.cloudflare.com/pages/configuration/redirects/) and [Netlify rewrites](https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/).

## Choosing a provider

| Target | Choose it when | Setup and ongoing cost checks |
| --- | --- | --- |
| Local HTTP | Developing alone or presenting on your machine | No hosting account or hosting bill |
| Cloudflare Pages | Sharing a static build quickly | Check project, file and deployment limits |
| Netlify | Sharing a folder or using an existing team site | Check team credits, deploys and bandwidth |
| Azure Static Web Apps | Your team already uses Azure | Confirm subscription, selected plan and quotas |
| AWS S3 and CloudFront | You need private origin access and edge routing control | Budget for storage, requests, transfer, functions and invalidations |
| Google Cloud via Firebase Hosting | Your project already uses Firebase | Check Hosting storage and transfer quotas and the project billing plan |

A free tier can have limits, eligibility requirements or paid overages. Check current terms in the selected account before provisioning. Set budget alerts and usage limits where available. Alerts alone do not guarantee a spending cap. Avoid enabling paid plans just to run the demo.

## Repeatable GitHub Actions deployment

```mermaid
flowchart LR
  PR["Pull request"] --> CI["Build, route checks and Playwright"]
  CI --> Archive["Tested site artifact"]
  Manual["Manual run on main"] --> Verify["Reuse CI for the selected commit"]
  Verify --> Review["Target environment approval"]
  Review --> Prepare["Add hosting rules"]
  Prepare --> Publish["Upload to one provider"]
  Publish --> Smoke["Compare live bytes and routes"]
```

[CI](../.github/workflows/ci.yml) runs on PRs and pushes to main. The [deployment workflow](../.github/workflows/deploy.yml) requires manual dispatch from main. It builds and tests before the deployment job can access the selected environment. A manual run rebuilds the selected commit and downloads the artifact from that same run.

1. Create only the target you intend to use. Use a new site with no production traffic for the first trial.
2. In GitHub **Settings → Environments**, create exactly one of `cloudflare`, `netlify`, `azure`, `aws` or `google`. Restrict deployment branches to main. Enable required reviewers where available. Configure these controls before dispatch. A workflow environment name alone does not guarantee review.
3. Set environment variable `SITE_URL` to the final HTTPS origin without a path or redirect. Add the provider settings below. Store credentials as secrets. Never commit tokens, service account keys or generated credential files.
4. Open **Actions → Deploy demo → Run workflow**, select main and the matching provider. Review the commit, site identifier and build result before approval.
5. Verify the public site and save the run URL and commit. CI artifacts are retained for seven days. Keep a separate approved backup for longer rollback windows.

### Cloudflare Pages

Create a Direct Upload project with production branch `main`. Set variables `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_PROJECT`. Create a [custom API token](https://dash.cloudflare.com/profile/api-tokens) with Account → Cloudflare Pages → Edit scoped to the target account. Save it as the GitHub environment secret `CLOUDFLARE_API_TOKEN`. Keep it out of source and browser bundles. The workflow uploads dist using Wrangler. Confirm the production branch matches before dispatch to avoid a preview-only URL.

### Netlify

Create a dedicated site. Set `NETLIFY_SITE_ID` and secret `NETLIFY_AUTH_TOKEN` for an authorized deployment identity. The workflow runs a production upload of the prebuilt directory. Disable duplicate automatic publishing if another integration also tracks main.

### Azure Static Web Apps

Create a static web app using the external deployment option. Set secret `AZURE_STATIC_WEB_APPS_API_TOKEN` from the target resource. [The configuration file](../.devops/azure/staticwebapp.config.json) is copied into dist. The workflow skips the platform build. See [build configuration](https://learn.microsoft.com/en-us/azure/static-web-apps/build-configuration) and [routing configuration](https://learn.microsoft.com/en-us/azure/static-web-apps/configuration).

### AWS S3 and CloudFront

1. Create a dedicated private bucket. Keep public bucket access blocked. Configure CloudFront with an S3 REST origin and origin access control. Allow the distribution to read only that bucket.
2. Publish [the viewer request function](../.devops/aws/viewer-request.js) and associate it with the default behavior. It rewrites only the supported page paths. Keep missing asset responses intact. See [CloudFront URL rewriting](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/example_cloudfront_functions_url_rewrite_single_page_apps_section.html).
3. Configure [GitHub OIDC for AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws). Bind the role subject to `repo:tubatek/mfe-demo:environment:aws` and the STS audience. Limit permissions to object uploads in this bucket and creating and reading invalidations on this distribution. Adjust the repository owner for forks.
4. Set `AWS_ROLE_ARN`, `AWS_REGION`, `AWS_BUCKET` and `AWS_DISTRIBUTION_ID`. The job uploads assets before HTML, leaves unrelated keys alone and waits for cache invalidation. The upload is non-atomic. Use a staging distribution for strict cutover requirements.

### Google Cloud with Firebase Hosting

Enable [Firebase Hosting](https://firebase.google.com/docs/hosting/quickstart) on a dedicated project with a default site. Configure [Workload Identity Federation](https://github.com/google-github-actions/auth) for the repository and `google` environment. Restrict the provider to your owner and repository, allow the principal to impersonate a dedicated deployment service account and grant that account only the required Hosting deployment permissions.

Set `GCP_WORKLOAD_IDENTITY_PROVIDER` to the full provider resource name, `GCP_SERVICE_ACCOUNT` to the deployment account email and `FIREBASE_PROJECT_ID` to the project ID. The workflow copies [Firebase rules](../.devops/google/firebase.json) to the runner root and deploys Hosting only. See [Firebase configuration](https://firebase.google.com/docs/hosting/full-config).

## Verify and recover

Use the deployed commit. Run `npm ci` with development dependencies. For manual upload keep the original `dist` directory. For Actions extract the matching site artifact into `dist` so `dist/index.html` exists. Install the browsers once before checking the site. Run in PowerShell from the repository root.

```powershell
npx playwright install chromium firefox webkit
$env:SITE_URL = 'https://your-demo.example'
node .devops/smoke.mjs
$env:BASE_URL = $env:SITE_URL
npm test
Remove-Item Env:SITE_URL, Env:BASE_URL
```

The smoke test compares all six HTML paths and emitted JS, CSS and notice files. It checks content types and rejects a successful response for a missing module. Disable automatic HTML or JS transformations when byte equality is required. Browser tests use an intercepted request for Retry. Run them only on a site you control.

If checks fail, stop promotion. Compare the actual response, MIME type, cache policy and selected project. Restore the previous provider deployment or upload the saved site with its original provider configuration. On AWS restore matching assets and HTML, then invalidate the affected distribution. Repeat both checks. A failed smoke test does not roll back automatically.

For a temporary trial, remove the site, distribution, functions and storage you created, revoke trial tokens and trust bindings, and review the provider billing dashboard.
