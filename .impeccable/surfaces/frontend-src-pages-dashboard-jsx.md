---
version: 1
slug: "frontend-src-pages-dashboard-jsx"
primary_target: "Frontend/src/pages/Dashboard.jsx"
related_targets: ["Frontend/src/pages/StreamView.jsx","Frontend/src/pages/WatchStream.jsx","Frontend/src/pages/Login.jsx","Frontend/src/pages/Signup.jsx","Frontend/src/pages/Profile.jsx"]
---

Scope: the whole Atheer web app (sign in, sign up, streams, broadcast, watch page, account, bare player). Mode: Operate; the watch page serves viewers who only need the picture.
Audience and job: a solo streamer moves credentials into OBS, confirms the broadcast is up, shares one link.
Constraints: Arabic-first RTL with full English LTR; light and night themes; every course state shown must be observable, never assumed.

## Direction contract

THESIS: Every stream is a piece of terrain and every broadcast is a course run across it. Refuses the dark studio dashboard with stat cards.
OWN-WORLD: White map ground, brown contours, thicket green, open-land yellow, hatched blue marsh, dashed black paths, all drawn per stream from its id. Purple #6A1FB0 is the course and every action. Orange control-flag means live and nothing else. Tall condensed Arabic and Latin display; 8px corners; fine purple rules.
STORY: The streamer sees where the broadcast has got to (ready, signal, picture, viewers), does the next thing, and shares the link.
FIRST VIEWPORT: Slim top bar. Below it a band split by a diagonal: on the start side the live stream's name at display size, live flag, time on air, viewers and "Manage broadcast"; on the other, about 55% wide, its terrain with the purple course. The stream list follows with a terrain swatch per row. With nothing live, the same band offers the next step.
FORM: Catalog world "orienteering map", chosen by the user on the decision page over the assigned grounded direction. seed:598ed3855b85a5fe
Signature interaction: when signal, picture or first viewer arrives, the course leg draws itself to the next control, in the same frame that then becomes the video.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
