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
When a version tag (`x.y.z`, without a `v`) is pushed, the [publish workflow](.github/workflows/publish.yml) stages the version on npm and creates a GitHub release with generated release notes, grouped by PR label (see [release.yml](.github/release.yml)).

```sh
npm version patch # or minor / major, creates the commit and the x.y.z tag
git push --follow-tags
```

The staged version goes live on npm once a maintainer approves it with 2FA, under "Staged Packages" on npmjs.com or with `npm stage approve <stage-id>` (`npm stage list` shows the ids).
