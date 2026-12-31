// The About page and the "page not found" page. state-pages.html uses these; see make-state-pages.ps1.
import { coffee, crumbs, flightArt, hero, invitation, townSearch } from "/_build/page-parts.js";

const out = (url, text) => `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;

export function aboutPages({ page, footer, credit, common }) {
  const about = page({
    path: "about/index.html", title: "About Hummingbird Map: Where the Sightings and Dates Come From",
    description: "Hummingbird Map is a free, independent map of recent hummingbird sightings and arrival dates. See where the data comes from, how fresh it is and how the dates are worked out.",
    body: (up) => `<main id="main">
${hero({
    trail: crumbs(up, [["About"]]), title: "About Hummingbird Map",
    body: `<p class="lead">A free map that shows where hummingbirds have been seen lately, and when to expect them where you live.</p>
<p class="or"><a class="cta" href="${up}">Open the map</a></p>`,
    art: flightArt(common),
  })}
<div class="wrap">
<h2>What you can do here</h2>
<ul>
<li>See <a href="${up}">recent sightings</a> from the last 30 days across the Americas, with a color for each species.</li>
<li>Search your town or address for its feeder dates, its average first arrival and the birds seen nearby.</li>
<li>Look up <a href="${up}states/">dates by state</a>, down to the county, and watch each spring's first arrivals fill in.</li>
<li>Learn to recognize the birds in the <a href="${up}species/">species guide</a>, with month-by-month maps.</li>
<li>Find out what flies in <a href="${up}countries/">other countries</a>, from Canada to Chile.</li>
</ul>

<h2>Where the sightings come from</h2>
<p>Birdwatchers report what they see to ${out("https://ebird.org", "eBird.org")}, a project of the Cornell Lab of Ornithology. This site collects the hummingbird reports in the background: about every hour for the United States, every 6 hours for Canada, and every 2 days or so for other countries. The time of the last update is shown on the map.</p>
<p>A quiet area on the map can simply mean that nobody has reported a bird there. Reports that eBird is still checking are left out.</p>

<h2>How the dates are worked out</h2>
<p>Feeder and arrival dates are our own calculation from eBird reports made between 2015 and 2025. They are averages, and can vary by a week or two depending on weather.</p>
<p>The spring arrival maps are different: they show the first report of each species in each county in one particular year. A bird can arrive before anyone reports it.</p>

<h2>Who made it</h2>
<p>Hummingbird Map is made by Avery McNelly. He wanted to follow hummingbird migration across the United States all year round, and could not find a tool that made it easy, in one place. So he built one.</p>
<p>If you enjoy the map, you can buy Avery a coffee.</p>
<p>${coffee()}</p>
<p>The site is independent and free to use, with no account to make and no advertising. It is not affiliated with or endorsed by eBird or the Cornell Lab of Ornithology.</p>

<h2>Your privacy</h2>
<p>"Near me" is worked out in your browser, and your location is not sent to this site. Your choice of language and of light or dark is remembered only on your device. Places you search for are looked up with ${out("https://nominatim.org", "Nominatim")}, and map backgrounds come from other services, listed on the map. Personal locations in eBird reports are shown only approximately, without their names.</p>

<h2>Spotted a mistake?</h2>
<p><a href="${up}?report">Report a problem</a> or send an idea. Please leave out personal details, as we cannot reply. If a sighting itself looks wrong, open its eBird checklist from the map: sightings come straight from eBird and cannot be corrected here.</p>
${invitation(up, "Who has been spotted near you?", "The map shows recent hummingbird sightings, reported by birdwatchers and refreshed through the day.", "See the sightings map")}
<details class="sources"><summary>Data sources and credits</summary>
<p>Recent sightings: ${out("https://ebird.org", "eBird.org")}, for non-commercial use only, under the ${out("https://www.birds.cornell.edu/home/ebird-data-access-terms-of-use", "eBird Data Access Terms of Use")}.</p>
<p>${credit}</p>
<p>Bird photos are used under free licences. The photographer and licence are named with each one.</p>
<p>State and county outlines: ${out("https://www.naturalearthdata.com", "Natural Earth")}. Town suggestions: ${out("https://www.geonames.org/", "GeoNames")} (${out("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")}), shortened. Place search: ${out("https://www.openstreetmap.org/copyright", "OpenStreetMap contributors")}.</p>
</details>
</div>
</main>
${footer}`,
  });

  // Shown at whatever address was not found, so its links start from the top of the site.
  const lost = page({
    path: "404.html", root: "/", title: "Page Not Found | Hummingbird Map", description: "This page does not exist. Find hummingbird sightings and arrival dates from here.",
    body: (up) => `<main id="main">
${hero({
    trail: "", title: "This page has flown off",
    body: `<p class="lead">There is nothing at this address. Try the map, or one of these: <a href="${up}states/">dates by state</a>, the <a href="${up}species/">species guide</a> or <a href="${up}countries/">other countries</a>.</p>
${townSearch(up)}
<p class="or"><a href="${up}">Or see recent sightings on the map</a></p>`,
    art: flightArt(common),
  })}
</main>
${footer}`,
  });
  return { "about/index.html": about, "404.html": lost };
}
