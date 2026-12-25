# Monogram – web kapely

Statické stránky (HTML, CSS, JavaScript). Nic se nesestavuje. Menu a patička jsou v každém souboru zvlášť, změnu v nich je potřeba udělat ve všech. Všechny cesty jsou relativní, takže web funguje i v podsložce, třeba `/monogram/`.

- `index.html` – úvod: přehled a novinky
- `hudba.html`, `vystoupeni.html`, `video.html`, `o-kapele.html`, `fotogalerie.html`, `obchod.html`, `kontakt.html` – jednotlivé kategorie
- `assets/css/style-8.css` – vzhled, barvy jsou nahoře v `:root`
- `assets/js/koncerty.js` – seznam vystoupení
- `assets/js/main-7.js` – menu, alba, přehrávač, fotky, objednávka
- `assets/img/kapela.webp`, `kapela-cela.webp` – vystřižená kapela pro úvod (počítač, mobil)

## Přidat vystoupení

Do `assets/js/koncerty.js` přidejte řádek:

```js
{ date: "2027-03-14", title: "Koncert Monogramu", place: "Praha", venue: "Malostranská beseda", time: "19:30" },
```

Web podle data sám pozná, jestli je vystoupení nadcházející, nebo uplynulé.

## Po každé změně CSS nebo JS

Prohlížeč si stránky i styly pamatuje asi 10 minut a každý soubor zvlášť. Kdyby se soubor přepsal, stará stránka by si mohla načíst nové styly a rozbila by se. `?v=` tomu nezabrání, server pod starým číslem vydá nový soubor. Proto:

1. Změněný soubor uložte pod novým číslem, třeba `style-9.css` nebo `main-8.js`.
2. Přepište název ve všech HTML souborech.
3. Předchozí verzi nechte ležet a smažte ji až při některé z dalších úprav. Stejně tak obrázky. (Teď jsou to `style-7.css`, `style-6.css`, `main-6.js`, `style.css` a `main.js`.)

U `koncerty.js` stačí zvýšit číslo za `?v=`.

## Objednávky CD

Formulář připraví objednávku v e-mailu zákazníka na adresu z atributu `data-mail`. Nic se neukládá.

## Náhled na počítači

```bash
npx serve .
```

Písmo Montserrat, licence SIL OFL v `assets/fonts`.
