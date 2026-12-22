# Monogram – web kapely

Statické stránky (HTML, CSS, JavaScript). Nic se nesestavuje. Menu a patička jsou v každém souboru zvlášť, změnu v nich je potřeba udělat ve všech. Všechny cesty jsou relativní, takže web funguje i v podsložce, třeba `/monogram/`.

- `index.html` – úvod: přehled a novinky
- `hudba.html`, `vystoupeni.html`, `video.html`, `o-kapele.html`, `fotogalerie.html`, `obchod.html`, `kontakt.html` – jednotlivé kategorie
- `assets/css/style.css` – vzhled, barvy jsou nahoře v `:root`
- `assets/js/koncerty.js` – seznam vystoupení
- `assets/js/main.js` – menu, alba, přehrávač, fotky, objednávka
- `assets/img/kapela.webp`, `kapela-cela.webp` – vystřižená kapela pro úvod (počítač, mobil)

## Přidat vystoupení

Do `assets/js/koncerty.js` přidejte řádek:

```js
{ date: "2027-03-14", title: "Koncert Monogramu", place: "Praha", venue: "Malostranská beseda", time: "19:30" },
```

Web podle data sám pozná, jestli je vystoupení nadcházející, nebo uplynulé.

## Po každé změně CSS nebo JS

Zvyšte číslo za `?v=` u `style.css`, `main.js` a `koncerty.js` ve všech HTML souborech. Jinak lidem prohlížeč ještě chvíli ukazuje starou verzi. Obrázky nemažte ve stejné chvíli, kdy je stránka přestane používat.

## Objednávky CD

Formulář připraví objednávku v e-mailu zákazníka na adresu z atributu `data-mail`. Nic se neukládá.

## Náhled na počítači

```bash
npx serve .
```

Písmo Montserrat, licence SIL OFL v `assets/fonts`.
