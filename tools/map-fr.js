// The words of public/index.html in French, for the map page in public/fr/. See map-local.js.
export default {
  lang: "fr", first: "fr/pays/", // the page behind the first yellow button
  text: [ // [English, French], as whole pieces between tags or quotes
    ["Hummingbird Map: Recent Sightings and Arrival Dates", "Carte des colibris : observations récentes et dates d'arrivée"],
    ["Free hummingbird map of recent sightings across the USA and the Americas. Search your town to see when hummingbirds arrive, when to put out feeders, and which species to expect.", "Carte gratuite des observations récentes de colibris au Canada, aux Antilles et dans toutes les Amériques. Cherchez votre ville pour savoir quand ils arrivent, quand installer l'abreuvoir et quelles espèces attendre."],
    ["See recent hummingbird sightings across the Americas, and when they usually reach your town.", "Voyez les observations récentes de colibris dans toutes les Amériques, et quand ils arrivent d'habitude chez vous."],
    ["Map of the United States colored by when hummingbirds arrive, with birds of several colors", "Carte avec des colibris de plusieurs couleurs"],
    ["Skip to the list of sightings", "Aller à la liste des observations"], ["Map of hummingbird sightings", "Carte des observations de colibris"],
    ["Country, state, town or address", "Pays, ville ou adresse"], ["Search any country, state, county, town or address", "Cherchez un pays, une province, une ville ou une adresse"],
    ["Search", "Chercher"], ["Near me", "Près de moi"], ["Use my location", "Utiliser ma position"], ["Suggested places", "Lieux suggérés"], ["About <span></span>", "À propos de <span></span>"],
    ["Scroll down for more", "Faites défiler pour la suite"], ["More below", "Suite plus bas"], ["Map layers", "Couches de la carte"], ["Map background", "Fond de carte"],
    ["Feeder dates", "Dates des abreuvoirs"], ["First arrivals", "Premières arrivées"], ["Legend and filters", "Légende et filtres"],
    ["Hummingbird Map", "Carte des colibris"], ["Hummingbirds", "Colibris"], ["Help", "Aide"], ["Hide", "Masquer"], ["Loading…", "Chargement…"], ["Copy a link to this exact map view", "Copier un lien vers cette vue de la carte"], ["Copy link", "Copier le lien"], ["More pages", "Autres pages"],
    ["Dates by state <small>When they arrive</small>", "Par pays <small>Espèces et dates</small>"], ["Species guide <small>Photos and maps</small>", "Espèces <small>Photos et cartes</small>"], ["Country pages", "Dates aux USA (en anglais)"],
    ["Language", "Langue"],
    ["Seen in the last", "Vus ces derniers"], ["3 days", "3 jours"], ["7 days", "7 jours"], ["14 days", "14 jours"], ["30 days", "30 jours"],
    ["List sightings in view", "Liste des observations à l'écran"], ["Countries <span id=\"places-summary\"></span>", "Pays <span id=\"places-summary\"></span>"], ["Find a country", "Chercher un pays"], ["All countries", "Tous"], ["USA only", "USA seulement"],
    ["No country matches. The list covers only places with hummingbirds.", "Aucun pays trouvé. La liste ne comprend que les endroits où vivent des colibris."],
    ["Species in view", "Espèces à l'écran"], ["Show all", "Tout afficher"], ["Hide all", "Tout masquer"], ["Find a species", "Chercher une espèce"],
    ["<span></span>Circled birds are outside their usual area or season. Nearby reports of one are shown as a single bird.", "<span></span>Les oiseaux entourés d'un cercle sont hors de leur zone ou de leur saison habituelle. Les signalements proches d'un même oiseau sont réunis en un seul."],
    ["Close", "Fermer"], ["Sightings in view", "Observations à l'écran"], ["Show 100 more", "En afficher 100 de plus"],
    ["How to use this map", "Comment utiliser cette carte"], ["Report a problem", "Signaler un problème"], ["This map needs JavaScript.", "Cette carte a besoin de JavaScript."],
    // Reports
    ["What is it about?", "De quoi s'agit-il ?"], ["The map or website", "La carte ou le site"], ["Feeder or arrival dates", "Dates des abreuvoirs ou des arrivées"], ["A sighting", "Une observation"], ["An idea", "Une idée"], ["Something else", "Autre chose"],
    ["Sightings come straight from eBird, so we cannot correct them here. Click the bird on the map and open its eBird checklist to see the original.", "Les observations viennent directement d'eBird, nous ne pouvons donc pas les corriger ici. Cliquez sur l'oiseau sur la carte et ouvrez sa liste eBird pour voir l'original."],
    ["What happened?", "Que s'est-il passé ?"], ["Please leave out personal details. We cannot reply.", "N'indiquez pas de données personnelles. Nous ne pouvons pas répondre."], ["Send report", "Envoyer"], ["Thank you. Your report was sent.", "Merci. Votre message a été envoyé."],
  ],
  parts: [ // longer parts, given whole: [where, French]
    ["#panel footer", `
      <p>Observations d'<a href="https://ebird.org" target="_blank" rel="noopener">eBird.org</a>. Dates calculées à partir des données d'eBird sur <a href="https://doi.org/10.15468/dl.7j42hk" target="_blank" rel="noopener">GBIF</a>.</p>
      <button class="open-report" type="button">Signaler un problème</button>
      <details>
        <summary>À propos de ces données et de votre vie privée</summary>
        <p>Les observations viennent d'<a href="https://ebird.org" target="_blank" rel="noopener">eBird.org</a>, un projet du Cornell Lab of Ornithology. Ce site n'est ni affilié à l'un ou à l'autre, ni approuvé par eux. Les observations sont réservées à un usage non commercial, selon les <a href="https://www.birds.cornell.edu/home/ebird-data-access-terms-of-use" target="_blank" rel="noopener">conditions d'utilisation des données d'eBird</a>.</p>
        <p>Les observations proches d'une même espèce partagent une icône, plus grande quand il y en a beaucoup ; zoomez pour les séparer. Chaque lieu montre son observation la plus récente. Ce qui est jugé inhabituel est un calcul de notre part, à partir des mêmes observations passées que les dates des abreuvoirs. Les lieux personnels ne sont indiqués qu'approximativement. Il n'y a pas de colibris sauvages dans les zones hachurées.</p>
        <p>Limites des États et des comtés : <a href="https://www.naturalearthdata.com" target="_blank" rel="noopener">Natural Earth</a>. Villes suggérées : <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>), liste abrégée.</p>
        <p>Les dates des abreuvoirs sont un calcul de notre part à partir de l'<a href="https://doi.org/10.15468/aomfnb" target="_blank" rel="noopener">eBird Observation Dataset</a>, Cornell Lab of Ornithology (<a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>), téléchargé de GBIF : GBIF.org (28 décembre 2026) GBIF Occurrence Download <a href="https://doi.org/10.15468/dl.6gh4sz" target="_blank" rel="noopener">https://doi.org/10.15468/dl.6gh4sz</a> et <a href="https://doi.org/10.15468/dl.7j42hk" target="_blank" rel="noopener">https://doi.org/10.15468/dl.7j42hk</a>. Le moment de retirer les abreuvoirs vient de <a href="https://www.birdzilla.com/learn/when-hummingbirds-arrive-leave-by-states/" target="_blank" rel="noopener">BirdZilla</a>. Noms français : taxonomie d'eBird.</p>
        <p>Les photos d'oiseaux viennent de <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>. Chaque photo indique son auteur et sa licence.</p>
        <p>La recherche de lieux utilise <a href="https://nominatim.org" target="_blank" rel="noopener">Nominatim</a> avec des données © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">les contributeurs d'OpenStreetMap</a>. « Près de moi » est calculé dans votre navigateur et votre position n'est pas envoyée à ce site.</p>
        <p>Les signalements de problèmes sont conservés chez Cloudflare, où ce site est hébergé, et lus seulement par la personne qui le gère. Nous conservons ce que vous écrivez et l'heure. La vue de la carte et le type de navigateur ne sont ajoutés que si vous cochez la case.</p>
      </details>
    `],
    ["#help .dialog-body", `
    <p>Chaque oiseau sur la carte est une observation récente d'un colibri signalé sur eBird. Chaque espèce a sa propre couleur.</p>

    <h3>Commencez par votre ville</h3>
    <p>Tapez votre ville, votre adresse ou votre code postal dans la recherche en haut, ou touchez <b>Près de moi</b> (le symbole de cible sur un téléphone). Vous verrez :</p>
    <ul>
      <li>quand installer votre abreuvoir, ou si vous pouvez le garder toute l'année</li>
      <li>des photos des colibris les plus probables près de chez vous</li>
      <li>les observations récentes les plus proches et leur distance</li>
    </ul>
    <p>Cherchez un pays, un État ou une province pour le voir en entier.</p>
    <p class="actions"><button id="help-search" class="primary" type="button">Chercher ma ville</button><button id="help-near" type="button">Utiliser ma position</button></p>

    <h3>Explorez les observations</h3>
    <ul>
      <li>Cliquez sur un oiseau pour voir l'espèce, la date, le lieu et sa liste eBird.</li>
      <li>Un oiseau plus grand indique plusieurs observations proches. Zoomez pour les séparer.</li>
      <li>Un oiseau entouré d'un cercle est inhabituel : il est hors de sa zone habituelle ou de sa saison. Un colibri égaré peut attirer beaucoup de signalements, ceux qui sont proches sont donc réunis en un seul oiseau. Cliquez pour les voir tous.</li>
      <li>De très près, chaque oiseau affiche son nom.</li>
      <li><b>Liste des observations à l'écran</b> montre tout ce qui est affiché sous forme de liste, pratique au clavier ou avec un lecteur d'écran.</li>
      <li><b>Toutes les espèces vues ici</b> montre chaque colibri signalé à cet endroit.</li>
    </ul>

    <h3>Filtrez ce que vous voyez</h3>
    <ul>
      <li>Choisissez jusqu'où remonter, de 3 à 30 jours.</li>
      <li>Décochez des espèces pour les masquer, ou cliquez sur <b>Seul</b> à côté de l'une d'elles pour ne voir qu'elle.</li>
      <li>Ouvrez <b>Pays</b> pour aller à l'un d'eux, ou décochez-le pour masquer ses observations.</li>
    </ul>

    <h3>Changez la carte</h3>
    <ul>
      <li>Choisissez entre Simple, Rues, Relief et Satellite. Sur un téléphone, touchez d'abord le bouton des couches, en haut à droite.</li>
      <li>Cochez <b>Dates des abreuvoirs</b> pour colorer la carte selon le moment de les installer, ou voir où ils peuvent rester toute l'année.</li>
      <li>Cochez <b>Premières arrivées</b> pour voir quand le premier colibri apparaît d'habitude.</li>
      <li><b>Par pays</b>, sous le titre, ouvre des pages sur le Canada, Haïti, la Guyane et les Antilles. Le bouton globe, en bas à droite, change la langue.</li>
      <li>Le bouton soleil ou lune, en bas à droite, passe du clair au sombre. Si vous n'y touchez pas, le site suit votre appareil.</li>
      <li><b>Copier le lien</b> garde la vue exacte, pour la partager ou y revenir.</li>
    </ul>

    <h3>Bon à savoir</h3>
    <ul>
      <li>Les dates peuvent varier d'une semaine ou deux selon la météo.</li>
      <li>S'il n'y a pas d'oiseaux dans une région, c'est peut-être simplement que personne n'en a signalé.</li>
      <li>Les observations se mettent à jour toutes seules. L'heure de la dernière mise à jour est sous le titre.</li>
      <li>Quelque chose ne va pas, ou vous avez une idée ? <button class="open-report inline" type="button">Signaler un problème</button></li>
    </ul>
  `],
    ["#state-title", 'Quand arrivent les colibris : <select id="state-pick" aria-label="État"></select>'],
    ["#list .sort", 'Trier par <select id="list-sort"><option value="newest">Plus récentes</option><option value="unusual">Inhabituelles d\'abord</option><option value="species">Nom de l\'espèce</option></select>'],
    ["label:has(> #report-view)", '<input id="report-view" type="checkbox"> Inclure la zone de la carte que je regarde et mon type de navigateur'],
  ],
};
