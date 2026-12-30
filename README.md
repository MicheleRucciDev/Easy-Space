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
| `nastro.js` | il nastro degli abbonamenti: tessere 3D in WebGL2 che scorrono sempre |
| `film.js` | le scene del domino: l'apertura parte da sola, le altre seguono lo scorrimento |
| `pagina.js` | menu, titoli, tessere dei servizi, video di Instagram |
| `film/` | i filmati, senza testo. `-o` orizzontale 1600×900, `-v` verticale 720×1280 |
| `sorgenti/` | da dove nascono immagini e filmati (non serve per pubblicare il sito) |
| `brand/` | logo in SVG e guida all'identità (`brand/index.html`) |
| `fonts/` | Red Hat Display e Red Hat Text, licenza OFL |

## Aggiungere una categoria di abbonamento

In `index.html`, dentro `#nastro-lista`, ogni `<li>` è una categoria: punti del domino, nome, una riga di testo, stato. In `data-facce` ci sono le immagini delle sue tessere (624×1280, webp): il nastro si aggiorna da solo. Quando una categoria apre, al posto del titolo "In arrivo" metti il nome della piattaforma e il collegamento. Le immagini si disegnano in `sorgenti/facce.html`.

## Card di SuiteASD

"Sport" è l'etichetta, il titolo è il nome della piattaforma. Quando la pagina di SuiteASD è online, nel pulsante della card sostituisci l'indirizzo `mailto:` con il suo. Le icone in `img/sport/` cambiano da sole: si disegnano con `sorgenti/icone-sport.py`.

## Instagram

Le tessere della sezione social sono immagini in `img/instagram/` e il video `film/instagram.mp4`: non sono collegate al profilo, si cambiano a mano. Così il sito resta senza cookie.

## Quando ci sarà il dominio

In `index.html` l'immagine `og:image` va aggiornata con il nuovo indirizzo completo.
