# Konsultkalkylator

Fristående svenskspråkig kalkylator som kan användas av företag för att jämföra kostnaden för att anställa en konsult med att anlita en underkonsult. Kalkylatorn har en textsignatur från Qualion Consulting AB, men beräkningarna och inmatningsvärdena är avsedda att anpassas till det egna företaget.

## Innehåll

- Alternativ 1 för anställd: lön, arbetsgivaravgift, pension, försäkring, dator, mobil och övriga kostnader
- Alternativ 2 för underkonsult: timpris till underkonsult, moms, företagets administration, försäkring och kreditförlust
- Riskvy med scenariobaserat åtagande för anställning utan uppdrag och underkonsultens avtalsuppsägningstid, plus kvalitativa risker och myndighetskällor
- Break-even-pris, vinstandel och omsättningsfördelning
- Jämför anställning och underkonsult mot ett gemensamt vinstmål före eller efter bolagsskatt. Visar minsta kundpris och högsta hållbara bruttolön respektive underkonsultarvode; startvärdet är 10 % efter skatt
- Risknivåer och valda testperioder visas tillsammans med vinstjämförelsen
- Gemensamma uppdragsvärden (timpris, heltidsmått före semester, semesterdagar och arbetstid i procent) används automatiskt i alla vyer. Standardantagandet är 2 000 heltidsstimmar före semester minus 25 dagar x 8 timmar = 1 800 timmar vid 100 %; ändringar återställs när sidan uppdateras
- Tjänstepension kan slås på eller av i anställningsresultatet och påverkar samtliga beräkningar
- Utskrift och möjlighet att spara kalkylen som PDF
- Manuell uppdatering av prisbasbelopp och skattesatser via en Netlify-funktion och länkar till officiella källor
- Separat sida för aktiebolagsägare som planerar lön, pension, bolagsskatt och utdelning med förenklad 3:12-planering
- Gemensam JavaScript-modul för beräkningsvärden, uppdateringsknapp och fakturerbara timmar på båda kalkylatorerna

Alla belopp anges exklusive moms. Skatteberäkningarna är förenklade planeringsuppskattningar, inte skatte- eller redovisningsrådgivning. Läs informationen längst ned på sidan och kontrollera antagandena innan kalkylen används för beslut.

## Kom igång

Öppna `consultant-calculator.html` eller `owner-calculator.html` i en webbläsare. Projektet är fristående och behöver ingen installation, byggprocess eller externa paket.

## Publicering

Projektet finns i det publika GitHub-repot [jeaksar/qualion-calc](https://github.com/jeaksar/qualion-calc) och är förberett för statisk publicering på Netlify via `netlify.toml`. För att publicera webbplatsen, koppla repot till en Netlify-webbplats och konfigurera eventuell anpassad domän hos Netlify och i DNS.

## Licens

Koden distribueras under MIT-licensen, se [LICENSE](LICENSE). Licensen omfattar inte Qualion Consulting AB:s namn, logotyp eller andra varumärken.
