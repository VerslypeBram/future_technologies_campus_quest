# Faalsituaties

Drie situaties waarin mijn model fout ging, en wat ik daaraan aangepast heb.

| # | Situatie | Verwacht | Resultaat (model) | Oorzaak | Aanpassing |
|---|---|---|---|---|---|
| 1 | Mijn model dat thuis getraind was gebruiken op school | Het model kiest de juiste bak | Op school werkte de herkenning bijna niet meer | Het licht en de achtergrond op school waren helemaal anders dan thuis | Een nieuw model getraind met foto's die beter bij de schoolomgeving pasten |
| 2 | Camera op de lege achtergrond richten met de geluidspanelen aan het plafond op school | Geen verpakking | Het model bleef Papier/Karton zeggen | De textuur van die panelen leek voor het model op karton en zat niet in Geen verpakking | Extra foto's van het plafond en lege achtergronden toegevoegd aan Geen verpakking |
| 3 | Testen met mijn smartphone in een andere omgeving dan waarin ik met de laptop trainde | Juiste afvalstroom herkennen | De gsm herkende niets of gaf verkeerde scores | Verschil tussen laptopwebcam en gsm-camera plus een heel andere omgeving en lichtinval | Meerdere keren bijgetraind in Teachable Machine en na veel proberen gekozen om op de laptop te blijven werken |
