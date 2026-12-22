# Monogram – web kapely

Statický web (HTML, CSS, JavaScript). Nic se nesestavuje, stačí nahrát složku na hosting.

- `index.html`, `vystoupeni.html`, `o-kapele.html`, `hudba.html`, `video.html`, `fotogalerie.html`, `obchod.html`, `kontakt.html` – stránky. Menu a patička jsou v každé z nich, změna se dělá ve všech osmi.
- `assets/css/style.css` – vzhled, barvy jsou nahoře v `:root`
- `assets/js/koncerty.js` – seznam vystoupení
- `assets/js/main.js` – menu, přehrávač, galerie, objednávka
- `assets/img/logo.svg` – logo

## Přidat vystoupení

Do `assets/js/koncerty.js` přidejte řádek:

```js
{ date: "2027-03-14", title: "Koncert Monogramu", place: "Praha", venue: "Malostranská beseda", time: "19:30" },
```

Web podle data sám pozná, jestli je vystoupení nadcházející, nebo uplynulé.

## Objednávky CD

Formulář připraví objednávku v e-mailu zákazníka na adresu z atributu `data-mail` v `obchod.html`. Nic se neukládá.

## Náhled na počítači

```bash
npx serve .
```

## Zveřejnění

Web běží přes GitHub Pages z větve `main` na adrese monogram.jakubjahoda.cz. Adresu určuje soubor `CNAME` a DNS záznam CNAME `monogram` → `celionjahoda.github.io`.

Při přesunu na jinou doménu změňte `CNAME`, DNS a adresu obrázku `og:image` v hlavičkách stránek.

Písmo Red Hat Display a Red Hat Text, licence SIL OFL v `assets/fonts`.
