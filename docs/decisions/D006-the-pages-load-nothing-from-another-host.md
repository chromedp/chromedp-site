# D6. The pages load nothing from another host

Status: Proposed.

The pages load no font, script, style, image or analytics from another host,
as in `xo/usql-site`. A reader is not tracked, and the site works when
another host is down. `scripts/check-dist.mjs` checks the built pages. The
editor at `/admin/` is the one exception, for what Sveltia CMS loads that is
not copied here. `scripts/prepare.mjs` copies its fonts.
