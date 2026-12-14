# Bot source builds and validation

Use Node 24.22.1 and Yarn Classic 1.22.22. Run builds outside the production VPS. No database or application secrets are needed during compilation.

```sh
yarn install --frozen-lockfile --ignore-optional --ignore-scripts --non-interactive
yarn build
yarn test:node24
yarn test:database
```

On Linux, `yarn test` also exercises authentication and persistent revocation with `/usr/bin/flock`. These tests use synthetic credentials, temporary uploads and isolated data. For tests against a real disposable MongoDB instance, see [database compatibility](database-driver-upgrade.md).

## December 2026 changes

Bot uses the Nuxt 2.18.1 core and configuration packages directly. The builder, development CLI and Webpack are development dependencies. The application serves a client-rendered SPA and does not need the static generator or telemetry. Its Express API runs on the same origin. The build disables the server, and the launcher preserves native dynamic import for the MongoDB driver. The old metadata loader workaround has been removed.

Nuxt 2 and Vue 2 are end-of-life. This update keeps the existing player and editor architecture. Moving to a supported framework requires separate application work.

## Dependency compatibility

Yarn reports some out-of-range resolutions. Keep the lockfile and the specific overrides together.

- Nuxt's server reads `ip.address()` for the printed wildcard listener URL. The scoped resolution replaces the unmaintained npm package with the local [listener helper](../ops/runtime/listener-address/index.js). It reads the host's network interfaces and exposes only `address()`. The test suite checks the installed module identity. A scanner that relies on the requested dependency name alone can confuse it with the public package.
- The auth and Axios modules retain their existing APIs. The application uses local login only. Check login, session refresh, editor requests, public playback and logout after updating dependencies.
- Webpack 4.47.0 stays pinned for Node 24 hashing support. The development middleware declares a Webpack 5 peer. Verify the development server and its JS asset responses on dependency changes. The production container excludes the development server and the builder.
- The remaining resolutions cover stylesheet compilation, diagnostic rendering, file watching, glob matching, caching, serialization and jsdom's HTTP agent. Recheck both the development server and a clean production build before rollout.

## Image and rollout

From the repository root, build the Linux amd64 image from a clean checkout. Only public source files belong in the build context.

```sh
docker build --platform linux/amd64 --target runtime \
  -f ops/runtime/Dockerfile.database-upgrade -t bot-local:reviewed .
```

The runtime contains production dependencies and the freshly built SPA. Supply the existing private environment and the persistent static and maintenance-state mounts. Preserve any read-only source mounts only when their checksums match the image. Never mount an old API entrypoint over the new image.

Before switching, compare the candidate's authenticated project count and public player response hashes with the live baseline. Preserve the previous image and Compose configuration for rollback. Recreate only the player service with its existing port, network and restart policy. Verify login, anonymous access control, assets, public player responses and the persistent mounts. Restore the previous Compose configuration and image if verification fails. Do not roll back application data.

## Verified rollout on 14 December 2026

The deployed application revision is `f6a3c7e00002d972b388afb678d2dae26a13b882`. The Linux amd64 runtime image ID is `sha256:343601255ce89eac3b8f282f7cc4515f01c510226f6adf7362a544350b261b3b`. The active API entrypoint, token-revocation module, package manifest and lockfile matched the tested image. The previous image and private Compose configuration were retained on the host.

Before cutover, a candidate container with read-only data mounts matched the live project list and all public player response hashes. Only the player application container was recreated. After cutover, authentication succeeded, the anonymous account request returned 401, and all 7 projects and 83 items matched the original response hashes. The public homepage, login page and six initial JS/CSS assets loaded over HTTPS. Both database containers and the other application kept their original container IDs. No production artwork was created, modified or deleted for testing.

Upload, replacement, editing and logout tests used isolated fixtures. A separate browser check used an isolated MongoDB 8.0.34 instance to exercise login, session refresh, the editor, anonymous playback and logout.
