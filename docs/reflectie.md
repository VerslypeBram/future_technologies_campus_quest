# Reflectie

## Hoe zou ik mijn trigger moeilijker te foppen maken?

Met de huidige regels (minstens 90% zekerheid voor 6 frames na elkaar en daarna 8 frames Geen verpakking) voorkom je dat het model per ongeluk afgaat of hetzelfde object dubbel telt. Toch kan je dit omzeilen, bijvoorbeeld met een foto op een scherm of door hetzelfde flesje weg te halen en opnieuw te scannen. Omdat alles in de browser draait, kan iemand ook de JavaScript aanpassen. De Firestore-regels (geldige labels, ≥ 90% zekerheid en 3 seconden wachttijd) houden misbruik wat tegen, maar de server ziet niet of er echt een nieuw object voor de camera ligt.

## Welke bias zit in mijn dataset?

In mijn dataset zitten vooral blikjes, flessen, een zakdoekpakje, karton en papier, zonder etensresten. Ik merkte ook dat de camera en omgeving heel veel uitmaken: omdat ik trainde met de laptopwebcam, herkende mijn gsm in een andere omgeving niets en werkte het model van thuis op school niet meer goed (de geluidspanelen aan het plafond werden steeds als Papier/Karton gezien). Na veel proberen heb ik daarom gekozen om dit enkel op de laptop te doen. Meer variatie in toestellen, licht en achtergronden blijft dus nodig.
