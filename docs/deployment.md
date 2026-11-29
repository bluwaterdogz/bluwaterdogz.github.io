# Build and deployment

The portfolio is hosted at https://bluwaterdogz.github.io/ using GitHub Pages. The deployment workflow is [.github/workflows/pages.yml](../.github/workflows/pages.yml).

## Local builds

Use Node.js 24 to match CI:

    npm ci
    npm run build
    npm run preview

The build runs TypeScript, writes the production site to dist, and copies index.html to 404.html so direct React Router links retain the existing Pages fallback. Vite preview serves dist. The dist directory is already ignored by Git; do not commit it.

The public directory owns static assets, including the legacy standalone game at /games/shadow20/. Vite copies those files into dist. The docs directory contains documentation only and is never cleared by a build.

## GitHub Pages workflow

Push source changes to main to build and deploy automatically. The workflow can also be started from Actions → Deploy to GitHub Pages → Run workflow. Deployment is restricted to main, including manual runs.

The build job installs from package-lock.json with npm ci, builds the site, and uploads only dist as the Pages artifact. The deployment job uses the github-pages environment and narrowly scoped Pages/OIDC permissions. Deployments are serialized so an active deployment is not canceled.

In repository Settings → Pages → Build and deployment, the source must be GitHub Actions. This repository was already configured with the workflow build type when this migration was prepared. A residual main:/docs source field is legacy metadata; do not switch back to branch-folder publishing.

No personal access token or separate deployment branch is needed. Existing environment protection rules still apply. The workflow becomes available after it is committed and pushed; local builds do not publish the site.

## Documentation and generated files

Use docs for Markdown documentation. Design system and code convention guides live alongside this document in docs. The previous generated docs files were removed from the repository working tree after checking that their source assets existed in public. The standalone Shadow / 20 HTML file was preserved under public/games/shadow20.

The old npm run deploy alias was removed because it only built files locally. Use npm run build locally and the Actions workflow for deployment.

## Validation

Before publishing, run npm run build and npm run preview. Check the homepage, a direct /project/1 link, locale loading, and standalone game assets. Verify that dist/index.html and dist/404.html are identical and that a build leaves docs unchanged.

A successful local build validates compilation and artifacts. Only a successful GitHub Actions run validates hosted deployment.

See [GitHub's custom Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
