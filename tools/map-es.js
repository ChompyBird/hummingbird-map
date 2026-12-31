// The words of public/index.html in Spanish, for the map page in public/es/. See map-local.js.
export default {
  lang: "es", first: "es/paises/", // the page behind the first yellow button
  text: [ // [English, Spanish], as whole pieces between tags or quotes
  ["Hummingbird Map: Recent Sightings and Arrival Dates", "Mapa de colibríes: avistamientos recientes en América"],
  ["Free hummingbird map of recent sightings across the USA and the Americas. Search your town to see when hummingbirds arrive, when to put out feeders, and which species to expect.", "Mapa gratis de avistamientos recientes de colibríes, picaflores y chuparrosas en toda América. Busca tu ciudad para ver qué especies hay cerca y cuándo poner tu bebedero."],
  ["See recent hummingbird sightings across the Americas, and when they usually reach your town.", "Mira los avistamientos recientes de colibríes en toda América y cuáles hay cerca de ti."],
  ["Map of the United States colored by when hummingbirds arrive, with birds of several colors", "Mapa con colibríes de varios colores"],
  ["Skip to the list of sightings", "Ir a la lista de avistamientos"], ["Map of hummingbird sightings", "Mapa de avistamientos de colibríes"],
  ["Country, state, town or address", "País, ciudad o dirección"], ["Search any country, state, county, town or address", "Busca un país, estado, ciudad o dirección"],
  ["Search", "Buscar"], ["Near me", "Cerca de mí"], ["Use my location", "Usar mi ubicación"], ["Suggested places", "Lugares sugeridos"], ["About <span></span>", "Sobre <span></span>"],
  ["Scroll down for more", "Bajar para ver más"], ["More below", "Hay más abajo"], ["Map layers", "Capas del mapa"], ["Map background", "Fondo del mapa"],
  ["Feeder dates", "Fechas para bebederos"], ["First arrivals", "Primeras llegadas"], ["Legend and filters", "Leyenda y filtros"],
  ["Hummingbird Map", "Mapa de colibríes"], ["Hummingbirds", "Colibríes"], ["Help", "Ayuda"], ["Hide", "Ocultar"], ["Loading…", "Cargando…"], ["Copy a link to this exact map view", "Copiar un enlace a esta vista del mapa"], ["Copy link", "Copiar enlace"], ["More pages", "Más páginas"],
  ["Dates by state <small>When they arrive</small>", "Por país <small>Especies y meses</small>"], ["Species guide <small>Photos and maps</small>", "Especies <small>Fotos y mapas</small>"], ["Country pages", "Fechas en EE. UU. (en inglés)"],
  ["Language", "Idioma"],
  ["Seen in the last", "Vistos en los últimos"], ["3 days", "3 días"], ["7 days", "7 días"], ["14 days", "14 días"], ["30 days", "30 días"],
  ["List sightings in view", "Lista de avistamientos a la vista"], ["Countries <span id=\"places-summary\"></span>", "Países <span id=\"places-summary\"></span>"], ["Find a country", "Busca un país"], ["All countries", "Todos"], ["USA only", "Solo EE. UU."],
  ["No country matches. The list covers only places with hummingbirds.", "Ningún país coincide. La lista solo incluye lugares con colibríes."],
  ["Species in view", "Especies a la vista"], ["Show all", "Mostrar todas"], ["Hide all", "Ocultar todas"], ["Find a species", "Busca una especie"],
  ["<span></span>Circled birds are outside their usual area or season. Nearby reports of one are shown as a single bird.", "<span></span>Las aves en un círculo están fuera de su zona o época habitual. Los registros cercanos de una se muestran como una sola ave."],
  ["Close", "Cerrar"], ["Sightings in view", "Avistamientos a la vista"], ["Show 100 more", "Mostrar 100 más"],
  ["How to use this map", "Cómo usar este mapa"], ["Report a problem", "Avisar de un problema"], ["This map needs JavaScript.", "Este mapa necesita JavaScript."],
  // Reports
  ["What is it about?", "¿Sobre qué es?"], ["The map or website", "El mapa o el sitio"], ["Feeder or arrival dates", "Fechas de bebederos o llegadas"], ["A sighting", "Un avistamiento"], ["An idea", "Una idea"], ["Something else", "Otra cosa"],
  ["Sightings come straight from eBird, so we cannot correct them here. Click the bird on the map and open its eBird checklist to see the original.", "Los avistamientos vienen directo de eBird, así que no podemos corregirlos aquí. Haz clic en el ave en el mapa y abre su lista de eBird para ver el original."],
  ["What happened?", "¿Qué pasó?"], ["Please leave out personal details. We cannot reply.", "No incluyas datos personales. No podemos responder."], ["Send report", "Enviar"], ["Thank you. Your report was sent.", "Gracias. Tu mensaje se envió."],
  ],
  parts: [ // longer parts, given whole: [where, Spanish]
  ["#panel footer", `
      <p>Avistamientos de <a href="https://ebird.org" target="_blank" rel="noopener">eBird.org</a>. Fechas calculadas con datos de eBird en <a href="https://doi.org/10.15468/dl.7j42hk" target="_blank" rel="noopener">GBIF</a>.</p>
      <button class="open-report" type="button">Avisar de un problema</button>
      <details>
        <summary>Sobre estos datos y tu privacidad</summary>
        <p>Los avistamientos son de <a href="https://ebird.org" target="_blank" rel="noopener">eBird.org</a>, un proyecto del Cornell Lab of Ornithology. Este sitio no está afiliado a ninguno de los dos ni cuenta con su respaldo. Los avistamientos son solo para uso no comercial, según los <a href="https://www.birds.cornell.edu/home/ebird-data-access-terms-of-use" target="_blank" rel="noopener">términos de uso de datos de eBird</a>.</p>
        <p>Los avistamientos cercanos de una especie comparten un icono, más grande cuantos más hay; acerca el mapa para separarlos. Cada lugar muestra su avistamiento más reciente. Lo que se considera inusual es un cálculo nuestro con los mismos avistamientos pasados que las fechas para bebederos. Los lugares personales se muestran solo de forma aproximada. En las zonas rayadas no hay colibríes silvestres.</p>
        <p>Límites de estados y condados: <a href="https://www.naturalearthdata.com" target="_blank" rel="noopener">Natural Earth</a>. Ciudades sugeridas: <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>), abreviado.</p>
        <p>Las fechas para bebederos son un cálculo nuestro a partir del <a href="https://doi.org/10.15468/aomfnb" target="_blank" rel="noopener">eBird Observation Dataset</a>, Cornell Lab of Ornithology (<a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>), descargado de GBIF: GBIF.org (28 de diciembre de 2026) GBIF Occurrence Download <a href="https://doi.org/10.15468/dl.6gh4sz" target="_blank" rel="noopener">https://doi.org/10.15468/dl.6gh4sz</a> y <a href="https://doi.org/10.15468/dl.7j42hk" target="_blank" rel="noopener">https://doi.org/10.15468/dl.7j42hk</a>. Cuándo quitar los bebederos viene de <a href="https://www.birdzilla.com/learn/when-hummingbirds-arrive-leave-by-states/" target="_blank" rel="noopener">BirdZilla</a>. Nombres en español: taxonomía de eBird.</p>
        <p>Las fotos de aves son de <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>. Cada foto indica su autor y licencia.</p>
        <p>La búsqueda de lugares usa <a href="https://nominatim.org" target="_blank" rel="noopener">Nominatim</a> con datos © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores de OpenStreetMap</a>. "Cerca de mí" se calcula en tu navegador y tu ubicación no se envía a este sitio.</p>
        <p>Los avisos de problemas se guardan en Cloudflare, donde está alojado este sitio, y solo los lee la persona que lo administra. Guardamos lo que escribes y la hora. La vista del mapa y el tipo de navegador se agregan solo si marcas la casilla.</p>
      </details>
    `],
  ["#help .dialog-body", `
    <p>Cada ave del mapa es un avistamiento reciente de un colibrí registrado en eBird. Cada especie tiene su propio color.</p>

    <h3>Empieza por tu ciudad</h3>
    <p>Escribe tu ciudad, dirección o código postal en el buscador de arriba, o pulsa <b>Cerca de mí</b> (el símbolo de mira en un teléfono). Verás:</p>
    <ul>
      <li>si puedes dejar tu bebedero todo el año, o cuándo ponerlo</li>
      <li>fotos de los colibríes más probables cerca de ti</li>
      <li>los avistamientos recientes más cercanos y a qué distancia están</li>
    </ul>
    <p>Busca un país o un estado para verlo completo.</p>
    <p class="actions"><button id="help-search" class="primary" type="button">Buscar mi ciudad</button><button id="help-near" type="button">Usar mi ubicación</button></p>

    <h3>Explora los avistamientos</h3>
    <ul>
      <li>Haz clic en un ave para ver la especie, la fecha, el lugar y su lista de eBird.</li>
      <li>Un ave más grande significa varios avistamientos cercanos. Acerca el mapa para separarlos.</li>
      <li>Un ave en un círculo es inusual: está fuera de su zona habitual o en una época poco común. Un colibrí perdido puede atraer muchos registros, así que los cercanos se muestran como una sola ave. Haz clic para verlos todos.</li>
      <li>Al acercarte mucho, cada ave muestra su nombre.</li>
      <li><b>Lista de avistamientos a la vista</b> muestra todo lo que hay en pantalla como una lista, útil con teclado o lector de pantalla.</li>
      <li><b>Todas las especies vistas aquí</b> muestra cada colibrí registrado en ese lugar.</li>
    </ul>

    <h3>Filtra lo que ves</h3>
    <ul>
      <li>Elige hasta cuándo mirar atrás, de 3 a 30 días.</li>
      <li>Desmarca especies para ocultarlas, o pulsa <b>Solo</b> junto a una para verla sola.</li>
      <li>Abre <b>Países</b> para ir a uno, o desmárcalo para ocultar sus avistamientos.</li>
    </ul>

    <h3>Cambia el mapa</h3>
    <ul>
      <li>Elige entre Sencillo, Calles, Relieve y Satélite. En un teléfono, pulsa antes el botón de capas, arriba a la derecha.</li>
      <li>Marca <b>Fechas para bebederos</b> para colorear el mapa según cuándo ponerlos, o dónde pueden quedarse todo el año.</li>
      <li>Marca <b>Primeras llegadas</b> para ver cuándo suele aparecer el primer colibrí.</li>
      <li><b>Por país</b>, bajo el título, abre páginas con las especies, los lugares y los meses de cada país. El botón del globo, abajo a la derecha, cambia el idioma.</li>
      <li>El botón de sol o luna, abajo a la derecha, cambia entre claro y oscuro. Si no lo usas, el sitio sigue a tu dispositivo.</li>
      <li><b>Copiar enlace</b> guarda la vista exacta, para compartirla o volver a ella.</li>
    </ul>

    <h3>Conviene saber</h3>
    <ul>
      <li>Las fechas pueden variar una o dos semanas según el clima.</li>
      <li>Si no hay aves en una zona, puede ser simplemente que nadie haya registrado ninguna.</li>
      <li>Los avistamientos se actualizan solos. La hora de la última actualización está bajo el título.</li>
      <li>¿Algo está mal, o tienes una idea? <button class="open-report inline" type="button">Avisar de un problema</button></li>
    </ul>
  `],
  ["#state-title", 'Cuándo llegan los colibríes a <select id="state-pick" aria-label="Estado"></select>'],
  ["#list .sort", 'Ordenar por <select id="list-sort"><option value="newest">Más recientes</option><option value="unusual">Primero las inusuales</option><option value="species">Nombre de la especie</option></select>'],
  ['label:has(> #report-view)', '<input id="report-view" type="checkbox"> Incluir la zona del mapa que estoy viendo y mi tipo de navegador'],
  ],
};
