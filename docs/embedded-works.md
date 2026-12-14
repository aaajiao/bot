# Embedded works

The player and editor preview resolve two historical copyleft links at render time. The project, item ID and original URL all have to match. The database, the editor link field and its save payload retain the author's URLs. Changing a link or making a new item opts out of the substitution.

- Unicode uses Exhibit 1 from the [11 May 2018 capture](https://web.archive.org/web/20180511171423id_/http://unicode.org/copyright.html). The same page content was captured before and after the item was created.
- XFree86 uses the [3.3.6 Berkeley-based copyrights](https://www.xfree86.org/3.3.6/COPYRIGHT2.html#5), including 2.2.1 General. The maintained source matched a May 2018 capture byte for byte.

Both sections appear near the top of self-contained pages. A fragment alone cannot scroll a document that fits inside the 2000 px iframe, and most of that iframe can be clipped by the composition. These pages use a restrictive content security policy and an empty iframe sandbox. Source URLs, retained lines, extraction details and hashes are in [the archive manifest](../static/archive-embeds/manifest.json).

In berlin, [Limited Landscape, Unlimited](https://t-h-e-s-p-a-c-e.com/LLU/) still draws the terrain at the original address. WebKit can postpone a child page’s 10-second refresh while other resources in the parent load. On Apple browsers each load of this specific iframe resets a 10.75-second timer. If another load has not occurred while the layer is visible, the player navigates the frame to the same URL with location.replace. This leaves browser history, the parent timeline and the source page unchanged. The extra 750 ms allows time for a normal network refresh. On slower networks, actual intervals also include loading and drawing time.

## Verification and release

Run the following offline checks from the repository root with Node 24.

```sh
node --test test/artwork-embeds.mjs
yarn build
yarn test:node24
```

Check copyleft at 15–25 seconds and 34–41 seconds in the player. Verify that both titles are visible even with the original stacking order. For berlin, delay a sibling resource in an isolated fixture and verify five loads including the initial landscape in the first 50 seconds. Recheck with normal loading in Safari and Chrome. No test needs to write to a live project.

The host binds a persistent static directory over the one in the image. Stage new archive files from the tested image before switching the application. Verify checksums against the manifest and preserve existing uploads and archives. Keep the prior image, configuration and archive manifest for rollback. There is no database migration.
