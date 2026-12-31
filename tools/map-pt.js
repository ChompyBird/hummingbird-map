// The words of public/index.html in Brazilian Portuguese, for the map page in public/pt/. See map-local.js.
export default {
  lang: "pt", first: "pt/brasil/", // the page behind the first yellow button
  text: [ // [English, Portuguese], as whole pieces between tags or quotes
    ["Hummingbird Map: Recent Sightings and Arrival Dates", "Mapa de beija-flores: avistamentos recentes no Brasil e nas Américas"],
    ["Free hummingbird map of recent sightings across the USA and the Americas. Search your town to see when hummingbirds arrive, when to put out feeders, and which species to expect.", "Mapa gratuito de avistamentos recentes de beija-flores no Brasil e em todas as Américas. Busque sua cidade para ver quais espécies estão por perto e como cuidar do seu bebedouro."],
    ["See recent hummingbird sightings across the Americas, and when they usually reach your town.", "Veja os avistamentos recentes de beija-flores em todas as Américas e quais estão perto de você."],
    ["Map of the United States colored by when hummingbirds arrive, with birds of several colors", "Mapa com beija-flores de várias cores"],
    ["Skip to the list of sightings", "Ir para a lista de avistamentos"], ["Map of hummingbird sightings", "Mapa de avistamentos de beija-flores"],
    ["Country, state, town or address", "País, cidade ou endereço"], ["Search any country, state, county, town or address", "Busque um país, estado, cidade ou endereço"],
    ["Search", "Buscar"], ["Near me", "Perto de mim"], ["Use my location", "Usar minha localização"], ["Suggested places", "Lugares sugeridos"], ["About <span></span>", "Sobre <span></span>"],
    ["Scroll down for more", "Role para ver mais"], ["More below", "Mais abaixo"], ["Map layers", "Camadas do mapa"], ["Map background", "Fundo do mapa"],
    ["Feeder dates", "Datas dos bebedouros"], ["First arrivals", "Primeiras chegadas"], ["Legend and filters", "Legenda e filtros"],
    ["Hummingbird Map", "Mapa de beija-flores"], ["Hummingbirds", "Beija-flores"], ["Help", "Ajuda"], ["Hide", "Ocultar"], ["Loading…", "Carregando…"], ["Copy a link to this exact map view", "Copiar um link para esta vista do mapa"], ["Copy link", "Copiar link"], ["More pages", "Mais páginas"],
    ["Dates by state <small>When they arrive</small>", "No Brasil <small>Espécies e meses</small>"], ["Species guide <small>Photos and maps</small>", "Espécies <small>Fotos e mapas</small>"], ["Country pages", "Datas nos EUA (em inglês)"],
    ["Language", "Idioma"],
    ["Seen in the last", "Vistos nos últimos"], ["3 days", "3 dias"], ["7 days", "7 dias"], ["14 days", "14 dias"], ["30 days", "30 dias"],
    ["List sightings in view", "Lista de avistamentos à vista"], ["Countries <span id=\"places-summary\"></span>", "Países <span id=\"places-summary\"></span>"], ["Find a country", "Busque um país"], ["All countries", "Todos"], ["USA only", "Só os EUA"],
    ["No country matches. The list covers only places with hummingbirds.", "Nenhum país encontrado. A lista inclui só lugares com beija-flores."],
    ["Species in view", "Espécies à vista"], ["Show all", "Mostrar todas"], ["Hide all", "Ocultar todas"], ["Find a species", "Busque uma espécie"],
    ["<span></span>Circled birds are outside their usual area or season. Nearby reports of one are shown as a single bird.", "<span></span>As aves em um círculo estão fora de sua área ou época habitual. Registros próximos de uma delas aparecem como uma só ave."],
    ["Close", "Fechar"], ["Sightings in view", "Avistamentos à vista"], ["Show 100 more", "Mostrar mais 100"],
    ["How to use this map", "Como usar este mapa"], ["Report a problem", "Avisar de um problema"], ["This map needs JavaScript.", "Este mapa precisa de JavaScript."],
    // Reports
    ["What is it about?", "É sobre o quê?"], ["The map or website", "O mapa ou o site"], ["Feeder or arrival dates", "Datas de bebedouros ou chegadas"], ["A sighting", "Um avistamento"], ["An idea", "Uma ideia"], ["Something else", "Outra coisa"],
    ["Sightings come straight from eBird, so we cannot correct them here. Click the bird on the map and open its eBird checklist to see the original.", "Os avistamentos vêm direto do eBird, por isso não podemos corrigi-los aqui. Clique na ave no mapa e abra a lista do eBird para ver o original."],
    ["What happened?", "O que aconteceu?"], ["Please leave out personal details. We cannot reply.", "Não inclua dados pessoais. Não podemos responder."], ["Send report", "Enviar"], ["Thank you. Your report was sent.", "Obrigado. Sua mensagem foi enviada."],
  ],
  parts: [ // longer parts, given whole: [where, Portuguese]
    ["#panel footer", `
      <p>Avistamentos do <a href="https://ebird.org" target="_blank" rel="noopener">eBird.org</a>. Datas calculadas com dados do eBird no <a href="https://doi.org/10.15468/dl.7j42hk" target="_blank" rel="noopener">GBIF</a>.</p>
      <button class="open-report" type="button">Avisar de um problema</button>
      <details>
        <summary>Sobre estes dados e sua privacidade</summary>
        <p>Os avistamentos são do <a href="https://ebird.org" target="_blank" rel="noopener">eBird.org</a>, um projeto do Cornell Lab of Ornithology. Este site não é afiliado a nenhum dos dois nem tem o apoio deles. Os avistamentos são apenas para uso não comercial, conforme os <a href="https://www.birds.cornell.edu/home/ebird-data-access-terms-of-use" target="_blank" rel="noopener">termos de uso de dados do eBird</a>.</p>
        <p>Avistamentos próximos de uma espécie dividem um ícone, maior quanto mais houver; aproxime o mapa para separá-los. Cada local mostra seu avistamento mais recente. O que é considerado incomum é um cálculo nosso com os mesmos avistamentos passados das datas dos bebedouros. Locais pessoais aparecem só de forma aproximada. Nas áreas hachuradas não há beija-flores silvestres.</p>
        <p>Limites de estados e condados: <a href="https://www.naturalearthdata.com" target="_blank" rel="noopener">Natural Earth</a>. Cidades sugeridas: <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="noopener">CC BY 4.0</a>), abreviado.</p>
        <p>As datas dos bebedouros são um cálculo nosso a partir do <a href="https://doi.org/10.15468/aomfnb" target="_blank" rel="noopener">eBird Observation Dataset</a>, Cornell Lab of Ornithology (<a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="noopener">CC BY 4.0</a>), baixado do GBIF: GBIF.org (28 de dezembro de 2026) GBIF Occurrence Download <a href="https://doi.org/10.15468/dl.6gh4sz" target="_blank" rel="noopener">https://doi.org/10.15468/dl.6gh4sz</a> e <a href="https://doi.org/10.15468/dl.7j42hk" target="_blank" rel="noopener">https://doi.org/10.15468/dl.7j42hk</a>. Quando retirar os bebedouros vem do <a href="https://www.birdzilla.com/learn/when-hummingbirds-arrive-leave-by-states/" target="_blank" rel="noopener">BirdZilla</a>. Nomes em português: taxonomia do eBird.</p>
        <p>As fotos de aves são do <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>. Cada foto indica o autor e a licença.</p>
        <p>A busca de lugares usa o <a href="https://nominatim.org" target="_blank" rel="noopener">Nominatim</a> com dados © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores do OpenStreetMap</a>. "Perto de mim" é calculado no seu navegador e sua localização não é enviada a este site.</p>
        <p>Os avisos de problemas ficam guardados na Cloudflare, onde este site está hospedado, e só são lidos por quem o administra. Guardamos o que você escreve e a hora. A vista do mapa e o tipo de navegador só são incluídos se você marcar a caixa.</p>
      </details>
    `],
    ["#help .dialog-body", `
    <p>Cada ave no mapa é um avistamento recente de um beija-flor registrado no eBird. Cada espécie tem sua própria cor.</p>

    <h3>Comece pela sua cidade</h3>
    <p>Digite sua cidade, endereço ou CEP na busca acima, ou toque em <b>Perto de mim</b> (o símbolo de mira no celular). Você verá:</p>
    <ul>
      <li>se pode deixar o bebedouro o ano todo, ou quando colocá-lo</li>
      <li>fotos dos beija-flores mais prováveis perto de você</li>
      <li>os avistamentos recentes mais próximos e a que distância estão</li>
    </ul>
    <p>Busque um país ou estado para vê-lo por inteiro.</p>
    <p class="actions"><button id="help-search" class="primary" type="button">Buscar minha cidade</button><button id="help-near" type="button">Usar minha localização</button></p>

    <h3>Explore os avistamentos</h3>
    <ul>
      <li>Clique em uma ave para ver a espécie, a data, o local e a lista do eBird.</li>
      <li>Uma ave maior indica vários avistamentos próximos. Aproxime o mapa para separá-los.</li>
      <li>Uma ave em um círculo é incomum: está fora de sua área habitual ou em uma época rara. Um beija-flor perdido pode atrair muitos registros, por isso os próximos aparecem como uma só ave. Clique para ver todos.</li>
      <li>Bem de perto, cada ave mostra seu nome.</li>
      <li><b>Lista de avistamentos à vista</b> mostra tudo o que está na tela como uma lista, útil com teclado ou leitor de tela.</li>
      <li><b>Todas as espécies vistas aqui</b> mostra cada beija-flor registrado naquele local.</li>
    </ul>

    <h3>Filtre o que você vê</h3>
    <ul>
      <li>Escolha até quando olhar para trás, de 3 a 30 dias.</li>
      <li>Desmarque espécies para ocultá-las, ou clique em <b>Só</b> ao lado de uma para vê-la sozinha.</li>
      <li>Abra <b>Países</b> para ir até um deles, ou desmarque-o para ocultar seus avistamentos.</li>
    </ul>

    <h3>Mude o mapa</h3>
    <ul>
      <li>Escolha entre Simples, Ruas, Relevo e Satélite. No celular, toque antes no botão de camadas, no alto à direita.</li>
      <li>Marque <b>Datas dos bebedouros</b> para colorir o mapa conforme a época de colocá-los, ou onde podem ficar o ano todo.</li>
      <li>Marque <b>Primeiras chegadas</b> para ver quando o primeiro beija-flor costuma aparecer.</li>
      <li><b>No Brasil</b>, abaixo do título, abre uma página com as espécies, os lugares e os meses no país. O botão do globo, embaixo à direita, muda o idioma.</li>
      <li>O botão de sol ou lua, embaixo à direita, alterna entre claro e escuro. Se você não o usar, o site segue o seu aparelho.</li>
      <li><b>Copiar link</b> guarda a vista exata, para compartilhar ou voltar a ela.</li>
    </ul>

    <h3>Bom saber</h3>
    <ul>
      <li>As datas podem variar uma ou duas semanas conforme o clima.</li>
      <li>Se não há aves em uma área, pode ser simplesmente que ninguém tenha registrado nenhuma.</li>
      <li>Os avistamentos se atualizam sozinhos. A hora da última atualização está abaixo do título.</li>
      <li>Algo errado, ou tem uma ideia? <button class="open-report inline" type="button">Avisar de um problema</button></li>
    </ul>
  `],
    ["#state-title", 'Quando os beija-flores chegam: <select id="state-pick" aria-label="Estado"></select>'],
    ["#list .sort", 'Ordenar por <select id="list-sort"><option value="newest">Mais recentes</option><option value="unusual">Incomuns primeiro</option><option value="species">Nome da espécie</option></select>'],
    ["label:has(> #report-view)", '<input id="report-view" type="checkbox"> Incluir a área do mapa que estou vendo e meu tipo de navegador'],
  ],
};
