# Tagged links per channel

Copy these as they are. Written 2026-10-15. App id checked against
`backend/landing.html`, guide slugs against `backend/guides/manifest.json`.

## Where each one is counted

- Play Store links: Play Console > Grow > Store performance > Acquisition,
  grouped by `utm_source` and `utm_campaign`.
- Website links: PostHog `$pageview`, whose `$current_url` carries the
  `utm_` values.
- Nothing joins the two by visitor. Since 2026-12-21 the site's own Play buttons
  carry `utm_source=site` (section 4), so an install that began on the site is
  counted under `site` in Play; before that it arrived with no tag. Ads and
  posts seen on a phone go straight to Play.
- Installs are counted ONLY in Play Console and PostHog. An ad platform's own
  install figure is not an install (see the zeely.ai entry in CLAUDE.md).

## Rules

1. Sources are always lowercase and spelled exactly: `instagram`, `tiktok`,
   `youtube`, `reddit`, `whatsapp`, `meta`, and `site` for the website's own
   buttons.
2. In Play links keep `%3D` and `%26` as written. A plain `=` or `&` makes
   Play drop everything after it.
3. Change `oct26` for each new push (`nov26` and so on).

## 1. Straight to Play Store (posts and ads seen on phones)

WHERE A LINK CAN BE TAPPED, which decides where these go. A link in a YouTube
Shorts description or comment is NOT clickable (YouTube removed that in August
2023), and an Instagram caption never was. So a Short or a Reel points people
to the profile ("Link im Profil") and the clickable link lives in the YouTube
channel links and the Instagram bio, section 2. Instagram stories can carry a
tappable link sticker, which is the one per post Play link on Instagram.
TikTok only allows a bio link from 1,000 followers or on a business account.

| Channel | Link |
|---|---|
| Instagram story (link sticker) | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Dstory%26utm_campaign%3Doct26 |
| TikTok video | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dtiktok%26utm_medium%3Dpost%26utm_campaign%3Doct26 |
| Instagram DM, answering Comment LIST | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dlist |
| Instagram DM, answering Comment CANCEL | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dcancel |
| Instagram DM, answering Comment TRIAL | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dtrial |
| Instagram DM, answering Comment SAVE | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dsave |
| Instagram DM, answering Comment TWICE | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dtwice |
| Instagram DM, answering Comment KEEP | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dkeep |
| Reddit post or comment | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dreddit%26utm_medium%3Dpost%26utm_campaign%3Doct26 |
| WhatsApp or friends | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dwhatsapp%26utm_medium%3Dshare%26utm_campaign%3Doct26 |
| Meta paid ad | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dmeta%26utm_medium%3Dpaid%26utm_campaign%3Doct26 |
| TikTok paid ad | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dtiktok%26utm_medium%3Dpaid%26utm_campaign%3Doct26 |

## 2. Website (bios, one link for everybody)

| Channel | Link |
|---|---|
| Instagram bio, FIRST (Play) | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Dbio%26utm_campaign%3Dprofile |
| Instagram bio, English | https://www.subtrimio.com/?utm_source=instagram&utm_medium=bio |
| Instagram bio, German | https://www.subtrimio.com/de?utm_source=instagram&utm_medium=bio |
| TikTok bio, English | https://www.subtrimio.com/?utm_source=tiktok&utm_medium=bio |
| TikTok bio, German | https://www.subtrimio.com/de?utm_source=tiktok&utm_medium=bio |
| YouTube channel links, FIRST (Play) | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dyoutube%26utm_medium%3Dbio%26utm_campaign%3Dchannel |
| YouTube channel links, English | https://www.subtrimio.com/?utm_source=youtube&utm_medium=bio |
| Long video description, how to cancel YouTube Premium (Play, tappable) | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dyoutube%26utm_medium%3Dvideo%26utm_campaign%3Dhowto-youtube-premium |
| Long video description, how to cancel any free trial, Mia (Play, tappable) | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dyoutube%26utm_medium%3Dvideo%26utm_campaign%3Dhowto-free-trials |
| Long video description, how to cancel Amazon Prime, The Wooden Horse (Play, tappable) | https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dyoutube%26utm_medium%3Dvideo%26utm_campaign%3Dhowto-amazon-prime |
| YouTube channel links, German | https://www.subtrimio.com/de?utm_source=youtube&utm_medium=bio |

On YouTube the FIRST channel link is the one shown on the channel header and
the one a Shorts viewer reaches in two taps, so it is the Play link: the app is
Android only and the website would add a hop before the install. Its campaign
is `channel`, not a month, because a channel link stays up for months.

The Instagram bio Play link (added 2026-11-16, campaign `profile`) is NOT
pasted into the bio itself: the owner keeps Linktree there, since a long
tagged URL in a bio reads as spam. Use it as the target of the Linktree
button, where nobody sees the URL and Play Console still counts installs by
source. The two
website rows stay for a second bio link: they are counted only in PostHog,
because the site's own Play buttons carry no referrer, so an install that went
through the site arrives in Play Console untagged.

## 3. Cancellation guides ("how to cancel X" content)

Use these where a link CAN be tapped: Reddit, WhatsApp, an Instagram story
sticker, or a pinned link in a YouTube channel. Swap `tiktok` for that channel.

| Service | English | German |
|---|---|---|
| netflix | https://www.subtrimio.com/cancel/netflix?utm_source=tiktok&utm_medium=post | https://www.subtrimio.com/de/kuendigen/netflix?utm_source=tiktok&utm_medium=post |
| spotify | https://www.subtrimio.com/cancel/spotify?utm_source=tiktok&utm_medium=post | https://www.subtrimio.com/de/kuendigen/spotify?utm_source=tiktok&utm_medium=post |
| disney-plus | https://www.subtrimio.com/cancel/disney-plus?utm_source=tiktok&utm_medium=post | https://www.subtrimio.com/de/kuendigen/disney-plus?utm_source=tiktok&utm_medium=post |
| amazon-prime | https://www.subtrimio.com/cancel/amazon-prime?utm_source=tiktok&utm_medium=post | https://www.subtrimio.com/de/kuendigen/amazon-prime?utm_source=tiktok&utm_medium=post |
| youtube-premium | https://www.subtrimio.com/cancel/youtube-premium?utm_source=tiktok&utm_medium=post | https://www.subtrimio.com/de/kuendigen/youtube-premium?utm_source=tiktok&utm_medium=post |

## 4. The website's own Play buttons (written by the generators)

Not for copying: `tools/build-landing.py` and `tools/build-guides.mjs` write
them, so change them there. In Play Console, source `site`:

| Where | utm_medium | utm_campaign |
|---|---|---|
| Home page, English and German (4 buttons each) | `landing` | `en`, `de` |
| A cancel guide | `guide` | `<slug>-<lang>`, e.g. `netflix-de` |
| The guide index | `guide` | `index-en`, `index-de` |

The JSON-LD `installUrl` stays untagged on purpose: it is for crawlers.

## Is it working

After two weeks, Play Console should show tagged installs under at least one
source above. If everything is still untagged, the links are not being used:
cut to one Play link per platform rather than adding more tags.
