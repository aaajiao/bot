# Embedded works

The player and editor preview load all ten copyleft frames from this installation at render time. The project, item ID and original URL all have to match. The database, the editor link field and its save payload retain the author's URLs. Changing a link or making a new item opts out of the substitution.

- Unicode uses Exhibit 1 from the [11 May 2018 capture](https://web.archive.org/web/20180511171423id_/http://unicode.org/copyright.html). The same page content was captured before and after the item was created.
- XFree86 uses the [3.3.6 Berkeley-based copyrights](https://www.xfree86.org/3.3.6/COPYRIGHT2.html#5), including 2.2.1 General. The maintained source matched a May 2018 capture byte for byte.

These two sections appear near the top of self-contained pages. A fragment alone cannot scroll a document that fits inside the 2000 px iframe, and most of that iframe can be clipped by the composition. These two pages use a restrictive content security policy and an empty iframe sandbox. Source URLs, retained lines, extraction details and hashes are in [the archive manifest](../static/archive-embeds/manifest.json).

## Local playback of copyleft

- The Unlicense snapshot includes the full document, embedded Inter font, navigation and CSS. It follows the system light or dark preference. Static buttons no longer run site scripts. Manual links navigate within the frame. The OpenLDAP snapshot embeds the original logo and preserves the original license and navigation layout. Neither page runs analytics or fetches fonts, styles or images at playback.
- WTFPL, Ruby and CeCILL are served as UTF-8 plain text, including the original whitespace and line endings. There is no HTML wrapper, so the browser uses its own text renderer.
- Vim, Apache and GPL already have local snapshots. Their absolute production links are resolved to the matching local paths for offline previews. Their source links may still open a tab on a click.

Keep these static archive files byte-exact. The manifest includes both the source and retained content hashes. Entries served as plain text have a text hash only. To compare renders, use the same browser and color preference for each pair. Keep the original 1000 × 2000 iframe viewport, scaling, clipping, timing and stacking order. Compare the layers before compositing and at their overlaps. During ordinary playback no request should leave the player origin.

## Landscape refresh

In berlin, [Limited Landscape, Unlimited](https://t-h-e-s-p-a-c-e.com/LLU/) still draws the terrain at the original address. WebKit can postpone a child page’s 10-second refresh while other resources in the parent load. On Apple browsers each load of this specific iframe resets a 10.75-second timer. If another load has not occurred while the layer is visible, the player navigates the frame to the same URL with location.replace. This leaves browser history, the parent timeline and the source page unchanged. The extra 750 ms allows time for a normal network refresh. On slower networks, actual intervals also include loading and drawing time.

## Verification and release

Run the following offline checks from the repository root with Node 24.

```sh
node --test test/artwork-embeds.mjs
yarn build
yarn test:node24
```

Check all ten copyleft frames through the 15–41 second interval in the player. Verify that both titles are visible even with the original stacking order. For berlin, delay a sibling resource in an isolated fixture and verify five loads including the initial landscape in the first 50 seconds. Recheck with normal loading in Safari and Chrome. No test needs to write to a live project.

The host binds a persistent static directory over the one in the image. Stage new archive files from the tested image before switching the application. Verify checksums against the manifest and preserve existing uploads and archives. Keep the prior image, configuration and archive manifest for rollback. There is no database migration.

## Copyleft archive rollout on 14 December 2026

The deployed application revision is `0e6a5d7ac2dd8bd06b3b53734166dd11109da792`. The Linux amd64 image is `sha256:f9eab53b0d7422e839a409f270bccbbf15a7ad0a42f7082b22aab77b1e447461`.

- Chrome 158 and WebKit 27.2 loaded all ten frames from the player origin on the public page. No third-party requests were observed. On a separate muted Chrome run, all nine media elements started, four images loaded and the player advanced to collecter at 162 seconds.
- With video isolated, all 56 comparisons of the overlapping frames matched the prior rendering pixel for pixel across 14 timestamps, two browsers and two color schemes. Of 20 individual layer comparisons using the deployed assets, 18 were pixel-identical. In Chrome, one pixel of the isolated Unlicense layer had a slight color difference under each color scheme. The dimensions and visible text were unchanged.
- The editor fixture loaded all ten local pages and retained the original URL, geometry and timing for each saved item. The project list, seven player responses, 83 items and 72 media range samples matched the previous release. All 18 archive files and 20 public JS and CSS assets matched the local build.
- The temporary listener handled requests during cutover. All 46 HTTPS probes succeeded. The original proxy configuration was restored, the other application and database containers kept their IDs, and the previous archive directory, image and configuration were retained.

## Previous Unicode, XFree86 and Safari rollout on 14 December 2026

The application revision for this rollout was `f18141b94bcce027b5f66bf317b201c981f87320`. Its Linux amd64 image is `sha256:293ccf296a4a78b6b500db15d39647a92261d4b217283c08c35b4f5beaa48efa`.

- With a sibling resource delayed by 38.5 seconds, the isolated Safari 27.2 fixture loaded the live landscape at 1.0, 12.0, 22.9, 34.5 and 45.5 seconds. The layer disappeared at the scheduled 50-second boundary.
- After deployment, WebKit 27.2 and Chrome 158 each displayed five distinct landscapes on the public berlin page. All 11 iframe layers in the two works appeared and disappeared on schedule. Both archived headings were visible and the old destinations received no requests from these frames.
- In an isolated editor test, both previews used local sections and the saved forms retained their original links, timings, dimensions and positions. With replacement media, 83 layout samples across all seven works matched the prior build apart from the two intended source and sandbox changes.
- The production list, seven player responses, 83 items and byte-range samples for 72 media files matched the previous release. All 20 public JS and CSS assets and 11 archive files matched the local build. The proxy passed all 24 HTTPS checks during cutover. The previous image, configuration and archive directory were retained.
