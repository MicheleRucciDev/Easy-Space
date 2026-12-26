# Sito VATO24

Sito statico, senza build e senza librerie esterne: si pubblica così com'è (per esempio con GitHub Pages).

## In locale

```bash
python3 -m http.server 8000
```

Poi apri http://127.0.0.1:8000.

## File

| File | Contenuto |
|---|---|
| `index.html` | testi e struttura |
| `style.css` | stile, colori e caratteri |
| `nastro.js` | il nastro dei prodotti: tessere 3D in WebGL2 che scorrono sempre |
| `film.js` | le scene del domino: l'apertura parte da sola, le altre seguono lo scorrimento |
| `pagina.js` | menu, titoli, schermate di SuiteASD che scorrono, tessere dei servizi |
| `film/` | i filmati, senza testo. `-o` orizzontale 1600×900, `-v` verticale 720×1280 |
| `brand/` | logo in SVG e guida all'identità (`brand/index.html`) |
| `fonts/` | Red Hat Display e Red Hat Text, licenza OFL |

## Aggiungere o cambiare un prodotto nel nastro

In `index.html`, dentro `#nastro-lista`, ogni `<li data-facce="...">` è un prodotto: nome, una riga di testo, stato e l'elenco delle immagini delle sue tessere (624×1280, webp). Il nastro si aggiorna da solo.

SuiteSalone, SuiteTavoli, SuiteCantiere e SuiteStudio sono **esempi provvisori**, segnati "In arrivo": vanno sostituiti con i prodotti veri.

## Cambiare le schermate di SuiteASD

Sono in `img/suiteasd/`, formato telefono 624×1280. Basta sostituire i file con lo stesso nome: si aggiornano sia il nastro sia la sezione con le descrizioni. Testi e ordine sono in `index.html`, dentro `.passi`.

## Quando ci sarà il dominio

In `index.html` l'immagine `og:image` va scritta con l'indirizzo completo, altrimenti WhatsApp e i social non mostrano l'anteprima.
