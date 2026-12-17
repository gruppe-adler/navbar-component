# Gruppe Adler Navbar WebComponent

Gruppe Adler navbar WebComponent.

## NPM
This component can be found on [npm](https://www.npmjs.com/package/@gruppe-adler/navbar-component).

## Usage
### Register component
```js
import { GradNavbar } from '@gruppe-adler/navbar-component';

customElements.define('grad-navbar', GradNavbar);
```

### Attributes
- `sublinks-hidden`: If present the sub link bar will be hidden
- `active-path`: Path to show as active
- `nav-style`: Will be copied into style attribute of root nav element of component

### Events
The navbar emits a `gradpathchanged` event, which includes two properties:
- `gradPath`: A string containing the active path 
- `gradDisplayName`: A string containing the displayName of the link

## Contributing
Project is a simple Typescript, Webpack setup. It is developed on the Node.js LTS version from [`.nvmrc`](.nvmrc) (`nvm use`); CI also runs on the previous LTS.

### NPM scrips
- `npm run serve`: Start development server on port 3000
- `npm run lint`: Run eslint
- `npm run typecheck`: Type check sources and tests
- `npm test`: Run tests ([Vitest](https://vitest.dev) with jsdom), `npm run test:watch` to watch
- `npm run build`: Build for production

### Releasing
Releases are tagged `x.y.z`, without a `v`. Pushing such a tag runs the [publish workflow](.github/workflows/publish.yml): it checks that the tag matches the `package.json` version, lints, tests and packs the package, stages it on npm and creates a GitHub release with generated release notes, grouped by PR label (see [release.yml](.github/release.yml)).

`master` only accepts changes through pull requests, so the version bump goes through a PR and the tag is pushed after it is merged:

1. Bump the version on a branch and open a PR:
   ```sh
   git switch master && git pull
   git switch -c release/x.y.z
   npm version patch --no-git-tag-version # or minor / major
   git commit -am "x.y.z" && git push -u origin release/x.y.z
   gh pr create --fill
   ```
2. Once the PR is merged, tag the merged commit:
   ```sh
   git switch master && git pull
   git tag x.y.z && git push origin x.y.z
   ```
3. Approve the staged version with 2FA, under "Staged Packages" on npmjs.com, or with:
   ```sh
   npm stage list @gruppe-adler/navbar-component
   npm stage approve <stage-id>
   ```
   The version is only available on npm after this approval.

Approving needs publish access to the package and 2FA on your npm account.
