# Vendored packages

## `reclaimprotocol-design-0.1.0.tgz`

`@reclaimprotocol/design`, built and packed from
[`reclaimprotocol/reclaim-design@60641e2`](https://github.com/reclaimprotocol/reclaim-design/commit/60641e29c1b17eb2724be523ac4614b55b260687).
The package isn't on npm yet. Installing it straight from GitHub makes CI clone
the repository (Vercel has no SSH key for it) and compile the package during
`npm install`, so the blog depends on this prebuilt tarball instead.

To update it, in a reclaim-design checkout at the new commit:

```sh
npm ci && npm run build:sdk
npm pack --pack-destination ../blog/vendor
```

Then run `npm install` here and update the commit above. Switch to a version
range (`"@reclaimprotocol/design": "^x.y.z"`) once the package is published.
