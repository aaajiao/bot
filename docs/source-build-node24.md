# Bot source builds and validation

The Vue 3 client uses Vite. Express serves the application, the existing `/api` handler and the persistent static directory. The client keeps the `/_nuxt/` asset prefix and the existing public player, login and editor URLs. The Node runtime needs no frontend build dependencies.

## Local development

Use Node 24.22.1 and Yarn Classic 1.22.22. From a clean checkout, run

```sh
yarn install --frozen-lockfile --ignore-scripts --non-interactive
yarn build
yarn test:node24
yarn test:database
```

Install optional packages for the build so Vite can select its platform-specific native bundler. Building needs no private environment, application connection or credentials. Use the existing environment contract with an isolated MongoDB instance for `yarn dev`. Development listens on loopback by default. Authentication and persistent revocation require Linux, `/usr/bin/flock`, and the private state mount. Run `yarn test` on Linux for the complete offline suite.

## Production build

Build outside the production server with a clean checkout.

```sh
docker build --platform linux/amd64 --target runtime \
  -f ops/runtime/Dockerfile.database-upgrade -t bot-local:reviewed .
```

Use the image command `node /app/ops/runtime/server.cjs start`. Update any explicit Compose command with the image. Keep the existing private environment, static directory and maintenance-state mounts. Any read-only API source mounts must match the new image. The database and uploads require no migration. See [database compatibility](database-driver-upgrade.md) for the disposable integration fixture.

## Acceptance and rollback

- Compare anonymous playback, image and iframe placement, media timing, stacking, links and redirects against the previous version. Use real local audio, video and archived HTML in the fixture. Verify video is visible while playing.
- With synthetic projects only, verify login, reload, editing, upload, ordering, save, logout and replay rejection. Existing local-strategy tokens should remain valid until logout or expiration.
- Compare the authenticated project list and public player response hashes on a read-only candidate before routing traffic. Verify media range requests and archived embeds. Keep old and new builds available during the switch.
- Preserve the previous image and private Compose configuration. On failure, restore that pair and verify the site again. Never restore stale artwork data as part of application rollback.

## Verified Vue 3 rollout on 14 December 2026

The deployed application revision is `6f8ba9a1d202b49f8530736eaccff38d6e110c00`. The Linux amd64 image ID is `sha256:c735b73341a9392fe858e53ccf039a4793c6ff12feffa87bea88042eae305b79`. The pinned runtime excludes client build tooling. GitHub marked all six remaining Dependabot alerts fixed.

- Isolated checks passed for the build, authentication, persistent revocations, multipart uploads and MongoDB 4.4.30 and 8.0.34 integration. Chrome verified the editor, drag ordering, timing updates, save and reload, previous local login sessions and logout.
- A real local media fixture initially exposed a hidden video during playback. After correcting visibility, all ten timed fixture screenshots matched the previous player pixel for pixel. Independent layout replay of all seven project responses used offline media substitutes at 83 sampled times and found no differences.
- The read-only production candidate and the final container matched the original list and player response hashes for 7 projects and 83 items. The first 32 bytes, MIME types and byte ranges of 72 uploaded files matched. Seven archived embed resources matched in full.
- The warmed second listener served requests during the switch. All 21 HTTPS probes succeeded. The original proxy configuration was restored and its checksum verified. The two database containers and the other application kept their original IDs. The previous image and private configuration remain available for rollback.
- Public Chrome checks rendered 83 items at the expected stage sizes, loaded 37 images and read metadata for 35 audio and video elements without page errors. Playback was sampled, not watched end to end. Third-party iframe destinations were isolated. All 19 public JavaScript and stylesheet files matched the local build.

## Previous Nuxt rollout on 14 December 2026

The previous application revision was `f6a3c7e00002d972b388afb678d2dae26a13b882`. Its Linux amd64 runtime image ID was `sha256:343601255ce89eac3b8f282f7cc4515f01c510226f6adf7362a544350b261b3b`. The active API entrypoint, token-revocation module, package manifest and lockfile matched the tested image. The previous image and private Compose configuration were retained on the host.

Before cutover, a candidate container with read-only data mounts matched the live project list and all public player response hashes. Only the player application container was recreated. After cutover, authentication succeeded, the anonymous account request returned 401, and all 7 projects and 83 items matched the original response hashes. The public homepage, login page and six initial JS/CSS assets loaded over HTTPS. Both database containers and the other application kept their original container IDs. No production artwork was created, modified or deleted for testing.

Upload, replacement, editing and logout tests used isolated fixtures. A separate browser check used an isolated MongoDB 8.0.34 instance to exercise login, session refresh, the editor, anonymous playback and logout.
