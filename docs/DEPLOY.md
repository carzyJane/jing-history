# Deploy v3.4.0

Target repository: `carzyJane/jing-history` (public repository suggested for GitHub Free).
Expected Pages address: https://carzyjane.github.io/jing-history/

1. Create an empty repository named `jing-history` in your GitHub account. Do not initialize it with a README if using the local push instructions.
2. In the extracted project directory, run:

```sh
git init -b main
git add .
git commit -m "Release JING HISTORY v3.4.0"
git remote add origin https://github.com/carzyJane/jing-history.git
git push -u origin main
```

3. In the repository, go to **Settings → Pages → Build and deployment → Source → GitHub Actions**.
4. In **Actions → Build and deploy JING HISTORY**, select **Run workflow** on `main` if the first push ran before Pages was enabled. Verify the build and deploy jobs both succeed, then open the URL shown by the deployment.
5. Later pushes to `main` trigger automatic deployment. Optionally tag the initial commit `v3.4.0` and push the tag.

Official documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

The workflow deploys only `dist/`, not the development server, tests or internal project documentation. The site publishes the same contact email and catalog entries as the 3.4 preview. Review draft-marked entries before making the repository public. No remote repository, tag or Pages deployment is created by packaging these files.
