# Cursors for the home-page rails

Both files here are one glyph from an open-source icon set, not brand artwork.
They are served as-is from `public/cursors/` and referenced by
`src/styles/global.css`; nothing generates them.

| File              | Shows                                 | Source                                                               | Licence | Credit              |
| ----------------- | ------------------------------------- | -------------------------------------------------------------------- | ------- | ------------------- |
| `drag.svg`        | Horizontal move arrows, ink on white  | [Lucide `move-horizontal`](https://lucide.dev/icons/move-horizontal) | ISC     | Lucide Contributors |
| `drag-active.svg` | The same glyph, gold on ink, mid-drag | (same glyph)                                                         | ISC     | Lucide Contributors |

## Licence

ISC, as shipped by Lucide:

> ISC License
>
> Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part
> of Feather (MIT). All other copyright (c) for Lucide are held by Lucide
> Contributors 2022.
>
> Permission to use, copy, modify, and/or distribute this software for any
> purpose with or without fee is hereby granted, provided that the above
> copyright notice and this permission notice appear in all copies.
>
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
> REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
> FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
> INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
> LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
> OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
> PERFORMANCE OF THIS SOFTWARE.

## What was changed

Only the drawing. The three `<path>` elements are copied verbatim, and each file
draws them twice — a thicker halo stroke under a 2-unit stroke — so that one
cursor reads over the pale page and over dark photography alike. Both are fixed
at 32×32 (the largest size Windows still honours for a custom cursor) with the
hotspot at `16 16`, the middle of the glyph. To swap in another glyph, replace
the paths and keep the sizes: the `cursor: url(…) 16 16, grab` rules in
`src/styles/global.css` assume both.