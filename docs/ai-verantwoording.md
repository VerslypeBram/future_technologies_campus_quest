# AI-verantwoording

## Welke AI-tools heb ik gebruikt?
Voor de code van de webapplicatie en het uitschrijven van de documentatie heb ik samengewerkt met **Claude**.

Ik liet de AI werken volgens de afspraken in AGENTS.md: stap per stap een voorstel doen, wachten op mijn akkoord en pas daarna bouwen op een aparte branch.

## Hoe heb ik AI aangestuurd (prompts)?
- Stap voor stap gevraagd om onderdelen te bouwen (zoals de camera, de 90%-drempel, de Firestore-regels en de vergelijkpagina).
- Gevraagd om een subtiel succesgeluid met mute-knop en een zelf-check (Klopt/Fout) onder het sorteeradvies toe te voegen.
- Mijn eigen testervaringen doorgegeven (bv. het verschil tussen thuis en school en de geluidspanelen aan het plafond) om mee op te nemen in de documentatie.

## Wat heb ik zelf gedaan en aangepast?
- Het idee voor Track D gekozen en de 4 klassen (PMD, Papier/Karton, Restafval, Geen verpakking) vastgelegd.
- Zelf alle trainingsfoto's gemaakt (blikjes, flessen, zakdoekpakje, karton, papier), het model meerdere keren opnieuw getraind in Google Teachable Machine en geëxporteerd naar public/model/.
- Firebase en Vercel zelf ingesteld, getest op zowel smartphone als laptop (en na veel proberen gekozen om het op de laptop te doen omdat de gsm in een andere omgeving niets herkende) en bij elke stap beslist wat er gecommit en aangepast werd.
