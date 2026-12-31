# Hummingbird Map

A free, single-page map of recent hummingbird sightings across the Americas, using the eBird API.

## Run it locally

1. Get a free key at https://ebird.org/api/keygen (needs an eBird account).
2. Open `.dev.vars` in Notepad and paste the key after `EBIRD_API_KEY=`.
3. Double-click `start.cmd`. The map opens at http://localhost:8787.

Nothing needs installing. Without a key the page shows clearly labelled sample data.

## How it works

    eBird  ->  collect.ps1 (background, slow)  ->  public/data/*.json  ->  the page

- Visitors never contact eBird. The page opens straight onto the saved files.
- The USA is due every hour (about 15 requests), Canada every 6 hours and other countries once a day, while the server is
  running. The USA waits only for a country already being collected, which can take up to half an hour. After a break, the
  saved data shows at once and anything overdue refreshes behind it.
- Open pages check for newer files every 5 minutes and update themselves.
- If eBird fails for a species, its earlier sightings are kept.

| Path | Purpose |
| --- | --- |
| `public/feeders.js`, `public/states.json` | Feeder advice, and the feeder and first-arrival overlays. Outlines: Natural Earth (public domain), with the rest of the Americas in `public/americas.json` |
| `public/counties.js`, `public/counties/` | The county maps by state. They read their dates from `feeder-dates.json`, so they update with it. Outlines: Natural Earth (public domain) |
| `public/feeder-dates.json` | First and average arrival dates on a half-degree grid, return and departure dates for southern South America, and where feeders can stay up all year. All from GBIF, with no hand-set dates. To redo it once a year: submit `tools/gbif-request.sql` and `tools/gbif-request-americas.sql` at gbif.org (free account), then run `tools/build-feeder-dates.ps1 -Counts <first file> -Americas <second file> -Check`, which prints the dates beside published ones. Then update the download date and both DOIs in the credit in `public/index.html`: GBIF requires it |
| `public/birds.js`, `public/photos.json` | Species colors, photos with credits (Wikimedia Commons, and ones picked by hand in `tools/photo-picks.json`, mostly from iNaturalist, with the pictures in `public/photos/`), how each photo is cropped so the whole bird shows (`FRAMING`), and links; rebuild with `tools/update-photos.ps1` |
| `public/places.js` | Place search (Nominatim: one lookup per search, never while typing) |
| `public/basemap.js` | Plain, Streets, Terrain and Aerial backgrounds. Plain has a dark version, used in dark mode. Aerial (EOX) is free for non-commercial sites only |
| `serve.ps1` | Local server; also runs the collector |
| `worker.js` | Keeps the online preview private, and saves "Report a problem" messages once online. Locally `serve.ps1` adds them to `reports.txt` instead, which stays on your computer |
| `collect.ps1` | Collects from eBird. `-Once` refreshes what is due, then stops |
| `.github/workflows/publish.yml` | Scheduled collecting and publishing, once the site is online |
| `public/` | The whole website |
| `public/data/` | Collected sightings, one file per country (generated) |
| `public/data/arrivals-YEAR.json` | First spring reports by area (USA and Canada), noted from the same downloads. Keep these: they build up real local arrival dates |
| `public/data/spring-YEAR.json` | The first spring report of each species in each US county, noted from the same downloads by `tools/spring-arrivals.cs` (which has the rules). `public/spring.js` draws the arrival map on each state page from it, so those maps fill in without rebuilding anything. eBird cannot give these again later, so keep the files |
| `tools/spring-2025.txt` | First reports in spring 2025 for four species, from GBIF, built into the state pages and shown until the next spring arrivals can begin. Made with `tools/build-past-spring.ps1 -Reports <first GBIF file>` |
| `tools/spring-windows.txt` | Which species come back to each county in spring, and when they usually start to, from GBIF. Wintering, year-round and stray birds are left out. Rebuild with `tools/build-spring-windows.ps1 -Americas <second GBIF file>`, then run `tools/make-state-pages.ps1` |
| `public/regions.json` | Countries, with rough bounding boxes |
| `public/hummingbirds.json` | All eBird hummingbird species; rebuild with `tools/update-species.ps1` |
| `public/thin.js` | Groups overlapping birds |
| `public/visitors.js` | Turns nearby reports of an unusual bird (within 25 km) into one sighting |
| `public/states/` | A page of dates for each state, plus a list. Made from the same dates and county maps as the site. The spring arrival map on each is the only part from the eBird API. Styles and scripts: `public/states.css`, `public/states.js`, and `public/pages.js` (town search and long lists, shared with the species pages). The header, banners and pictures both kinds of page share are in `tools/page-parts.js`. After changing `feeder-dates.json`, `photos.json`, any of these files in `tools/` or the GBIF credit in `public/index.html`, run `tools/make-state-pages.ps1` with the local server on. Each state also has `map.png`, the picture behind "Use this map" |
| `public/countries/`, `public/es/`, `public/pt/`, `public/fr/` | Pages for the other countries with hummingbirds, in English, and in Spanish, Portuguese or French where it is spoken: which ones, where and when. Canada has arrival dates, and the smallest Caribbean islands share a page. Made by the same command as the state pages (add `-Countries` to make only these), from `tools/country-pages.js`, `country-list.js` (names, towns, texts), `country-birds.js` (descriptions) and `country-species.json`. To redo the data, run `tools/update-country-species.ps1 -Data <second GBIF file>` first |
| `public/es/index.html`, `public/words-es.js` and the same for `pt` and `fr` | The map in Spanish, Portuguese and French. The pages are made from `public/index.html` by `tools/map-local.js` with the words in `tools/map-es.js`, `map-pt.js` and `map-fr.js`, and the build stops if it finds English without a translation. `words-es.js` and so on hold what the code writes, looked up by `public/lang.js`; anything missing is named in the browser console. The bare address opens in the visitor's browser language, or the one they last picked (the `own-language` script in `public/index.html`). Bird names: `public/names-es.json` and so on, from eBird (`tools/update-country-species.ps1 -NamesOnly`). After changing `index.html`, run `tools/make-state-pages.ps1 -Countries` |
| `public/species/` | A page for each of the 14 species reported most in the USA, with a map for every month, plus a list. Made by the same command, from `tools/species-pages.js` and `tools/species-months.json`. Script: `public/species.js`. To redo the monthly data, run `tools/update-species-months.ps1 -Data <second GBIF file>` first |
| `public/species/andes/` and other regions, `public/es/especies/`, `public/pt/especies/`, `public/fr/especes/` | The same kind of species pages for the other countries: one for each region, and one with monthly maps for each of its most reported birds. Made with the full command, from `tools/region-pages.js` (regions, texts, maps) and `tools/country-species.json`. Pages in other languages share the pictures of the English ones. `public/region.js` runs the country buttons, and `public/bird-pages-en.json` and so on tell the map where each bird's page is |
| `public/lookalikes.js` | What the map says where there are no hummingbirds, and the birds most like them in each country, in four languages. Read only when such a place is searched for |
| `public/areas.json` | Extents of states, provinces and US counties, so a search shows all of one. Rebuild with `tools/update-areas.ps1` |
| `public/towns.json`, `public/world-towns.json` | Towns suggested while typing in the place search, and the capitals and larger towns of countries without hummingbirds (GeoNames, CC BY 4.0). Rebuild with `tools/update-towns.ps1` |
| `public/logo.svg`, `public/logo-dark.svg`, `public/icon*`, `public/favicon.ico`, `public/apple-touch-icon.png` | Logo, browser icon and app icons. Change `tools/icons.html`, then run `tools/make-icons.ps1` with the local server on. `public/site.webmanifest` lets people save the site as an app |
| `public/preview.png` | Picture shown when a link to the site is shared. Change `tools/preview-card.html`, then run `tools/make-preview.ps1` with the local server on |
| `tools/set-address.ps1` | Used only when publishing: puts the web address into the search and link-preview tags, adds the breadcrumbs search engines read, and writes `robots.txt` and `sitemap.xml` |
| `public/about/`, `public/404.html` | The About page and the page shown at an address that does not exist, made from `tools/about-page.js`. After changing it, run `tools/make-state-pages.ps1 -States`, which is quicker than making every page |
| `tools/usual-places.txt` | Where and in which months each species normally occurs, from GBIF. The collector uses it to mark unusual sightings. Rebuild with `tools/build-usual-places.ps1 -Americas <second GBIF file>`, then run `collect.ps1 -Remark` |
| `public/app.js` | The page itself |

## How eBird is used

- For each country: one request to find which hummingbirds were reported, then one per species, covering 30 days.
- eBird rejects requests that come too fast (HTTP 429). The collector waits as told and adjusts its own pace.
- eBird returns only the latest sighting of a species at each location, so this is not a count of every report.
- Reports eBird has flagged for review are left out (its default).
- Personal locations are often home addresses, so their names are removed and positions rounded to about 1 km.

## Before publishing

The [API terms](https://www.birds.cornell.edu/home/ebird-api-terms-of-use/) (edited October 19, 2021) were read from
screenshots. They allow non-commercial websites (2a). They also require: no commercial use without written permission
(2d), no harm to eBird's servers (2b), keeping the key private (1b, 2e), crediting eBird.org with a link wherever the
data appears (3), and not mirroring the API sites (5a). No request limit is given.

The [Data Access Terms](https://www.birds.cornell.edu/home/ebird-data-access-terms-of-use) (updated November 9, 2020)
also apply, and were read from screenshots:
- eBird data may not be published "in their original format", in whole or in part, including on a website.
- Derived data may be passed on, but only under the same terms. The files in `public/data` therefore carry a notice.
- Data is supplied for research and education, and only for the purpose it was requested for.
- No eBird or Cornell Lab logos, and no suggestion that they endorse the site.
- A free copy of anything published goes to ebird@cornell.edu. For a website, send them the link.

**Ask first.** The saved files are trimmed and rearranged, but still list individual sightings that visitors can
download. Whether that counts as derived data is Cornell's call, so get an answer from ebird@cornell.edu before
publishing.
**Feeder and arrival dates from GBIF** (requests: `tools/gbif-request.sql` and `tools/gbif-request-americas.sql`). The GBIF data user agreement (updated
September 15, 2026) was read from screenshots. It requires:
- Publicly crediting the data publisher, with the download's DOI (3), and following the dataset's licence (4). eBird's
  dataset on GBIF is CC BY 4.0: give credit, link the licence, and say the dates are our own calculation from it.
- Keeping the owner's identifier on any records passed on (2). We pass on none: keep the download out of `public/`.
- Not disrupting GBIF's services (7). Use its download page, never many automated lookups.
## Putting it online (prepared, not tried yet)

GitHub runs the collector every hour and sends the finished site to Cloudflare. Visitors only reach Cloudflare.
Pushing a change to the site publishes it straight away with the sightings already saved, without contacting eBird. If a
collection is running, the change waits for it to finish. Changes to `.md` files alone do not publish.
The USA refreshes about every hour, Canada every 6 hours and other countries about every 2 days. GitHub can start a
scheduled run late or skip one when it is busy, so some US updates will take longer.

1. Read "Before publishing" above.
2. Create free accounts at github.com and cloudflare.com.
3. Install GitHub Desktop, add this folder as a new repository, and publish it as **public** (private repositories have a
   small monthly allowance that this would use up). Use GitHub Desktop rather than dragging files onto the website: it
   skips `.dev.vars`, which holds the eBird key. Check that `.dev.vars` is not in its list of files before publishing.
4. In Cloudflare, copy your account ID and create an API token with "Edit Cloudflare Workers", limited to your account.
   Add one more permission to that token: Account > D1 > Edit.
   Then, under Storage & databases > D1, create a database named `hummingbird-reports`, copy its ID into `wrangler.jsonc`
   in place of `PASTE-THE-DATABASE-ID-HERE`, and publish that change with GitHub Desktop.
5. In the GitHub repository, open Settings > Secrets and variables > Actions, and add `EBIRD_API_KEY`,
   `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
6. Open Actions > Collect and publish > Run workflow, and enter 5 minutes. This creates the site, still closed to everyone.
   Then in Cloudflare open the `hummingbird-map` Worker > Settings > Variables and Secrets, and add a **Secret** named
   `PREVIEW_KEY`: 20 or more letters and numbers you make up. The site now opens only with a link ending in `/?key=` and that
   key, which each browser remembers for 90 days. Search engines are told to stay away. To cancel a link, change the key.
   Stop the local server, then run the workflow again with 270 minutes, which gathers everything.
   When that has worked, add the variable `SCHEDULE` with the value `on` (step 5's page, Variables tab) to start the hourly runs.
   Later runs are short, though a large country can stretch one to about half an hour. The address of the site is in the last step of the log.
7. To go public: in `wrangler.jsonc`, change `PRIVATE` to `no` and remove `run_worker_first`, then publish that change.
   Connect the domain, planned as `hummingbirdmap.com` (not bought yet when this was written). Buying it in Cloudflare
   (Domain Registration) keeps everything in one account. Then open the `hummingbird-map` Worker, choose Settings >
   Domains & Routes > Add > Custom domain, and enter it. Skip this step to use the free workers.dev address.
   In the GitHub settings page from step 5, under the Variables tab, add `SITE_URL` with the final address
   (`https://hummingbirdmap.com`), then run the workflow once more. Until then, search engines are not given the address,
   and shared links may not show the picture.
8. To be found on Google, add the site at https://search.google.com/search-console (free), confirm it is yours, and submit
   `sitemap.xml`. Appearing usually takes days to weeks. Bing has the same at https://www.bing.com/webmasters.

**Reading problem reports:** in Cloudflare, open Storage & databases > D1 > `hummingbird-reports` and look at the `reports` table.
It appears after the first report. Nothing notifies you, so check now and then. At most 100 reports a day are accepted.

Stop the local server once the site is online, so the two collectors do not share eBird's limit.

Free limits, checked December 2026:
- GitHub Actions is free for public repositories, up to 6 hours per run. It may restrict heavy use, or use it considers
  unrelated to building and publishing the project, so runs are kept short. Hourly runs are more likely to draw attention than the earlier 6-hourly ones; if GitHub objects,
  change the `cron` line in `publish.yml`.
- GitHub can turn off schedules after 60 days without a change to the repository. Turn it back on in the Actions tab.
- GitHub drops saved sightings that go unused for a week, so a long pause means another long first run.
- Cloudflare serves static files free with no request limit (20,000 files, 25 MB each). Once public, only sending a report runs the Worker. The private preview runs it for every file, within a free limit of 100,000 requests a day.
- The D1 database is free up to 5 GB and 100,000 rows written a day, far more than the reports can use.
