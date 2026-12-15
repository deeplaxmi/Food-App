# Hearth ad creatives

Ads for the US front-door test (plan: https://claude.ai/artifact/LVxLd8F5aCGqf7rs5b5Rff).

Three angles, each in three still sizes and two 9-second videos:

| Angle | Headline |
| --- | --- |
| `sleep` | Midlife sleep, finally making sense. |
| `heard` | Walk into every appointment prepared. |
| `journey` | Through every stage of midlife, together. |
| `beach` | Same words as `journey`, with a mood photo instead of a face, to compare the two |

| Size | Pixels | Use in Meta Ads Manager |
| --- | --- | --- |
| `feed` | 1080 x 1350 (4:5) | Facebook and Instagram feeds |
| `square` | 1080 x 1080 (1:1) | Feeds, right column, Marketplace |
| `story` | 1080 x 1920 (9:16) | Stories and Reels |

Upload the feed and story versions of the same angle to one ad, so Meta shows the right shape in each placement.

The copy follows Meta's personal-attributes rule: headlines describe Hearth, never the viewer.

## Changing them

Edit the copy in `template.html` (the `ADS` object), then run:

```
node marketing/companion-ads/render.js          # stills and videos (about 2 minutes)
node marketing/companion-ads/render.js stills   # stills only
```

Needs Playwright with Chromium and ffmpeg.

## Adding photos of people

Put a photo at `photos/<angle>.jpg` (`sleep.jpg`, `heard.jpg`, `journey.jpg`, `beach.jpg`) and re-run the render. The
person fills the whole ad, with one small message from Hearth floating over it like a phone notification,
and the headline and button at the bottom over a soft fade. In videos the photo slowly zooms in. Without a photo,
the ad renders as before.

Good photos are portrait (taller than wide), at least 1200 px wide, with the person's face in the upper
half. Use only photos licensed for advertising, and never caption a stock or AI-generated person as a
real customer.
