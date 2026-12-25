// Les questions du gardien : deux par point de grammaire, jamais vues dans les combats de l'unité. {bonne réponse}|faux|faux
const GARDIENS = {
'1-2': `{La} réception est ouverte.|Le|Les
Voici {les} clés des chambres.|la|le
Vous {avez} un passeport ?|ont|avons
Les ingénieurs {ont} trois valises.|a|avons
Il n’y a pas {de} climatisation.|la|une
68, c’est {soixante-huit}.|soixante-dix-huit|quatre-vingt-huit`,
'1-3': `Vous aimez {le} cinéma ?|la|les
J’adore {construire} des robots.|construis|construit
Nous {cherchons} un technicien.|cherche|cherchez
Ils {travaillent} à Dakar.|travaille|travaillez
Nous n’aimons {pas} le bruit.|non|ne
Elle est {étudiante}.|étudiant|étudiants`,
'1-4': `{Ma} mère travaille à l’hôpital.|Mon|Mes
{Ses} frères sont étudiants.|Sa|Son
On {se} repose le dimanche.|me|vous
Je {m’} habille après la douche.|t’|s’
Vous {dormez} bien ?|dort|dormons
Je {fais} la cuisine avec mon père.|fait|faites`,
'1-5': `Minh Anh habite {au} Vietnam.|en|à
Émilie travaille {à} Montréal.|en|au
Tu vas {à la} banque ?|au|chez
Nous {allons} chez Lucas.|va|allez
{Allez} tout droit, monsieur.|Va|Aller
{Tourne} à droite avec ton vélo, Dara !|Tournez|Tourner`,
'1-6': `On met {du} lait dans le café.|de la|des
Il faut {de l’} argent pour payer.|du|des
Un litre {de} lait, s’il vous plaît.|du|le
Il y a trop {d’} oignons !|des|du
Vous {achetez} des mangues ?|achetons|achètent
Nous {mettons} les fruits dans le sac.|mettez|met`,
'1-7': `Nous {devons} envoyer la liste.|doit|devez
Il ne faut pas {courir} ici.|cours|courez
— {Quand} est-ce que tu pars ? — Demain.|Où|Qui
— {Où} est le chien ? — Dans le jardin.|Quand|Comment
Il est très {généreux}.|généreuse|généreuses
Ils se connaissent {depuis} l’école.|pour|dans`,
'1-8': `Nous jouons {au} badminton.|du|à la
Elle fait {de la} danse.|du|au
Tu {vas} inviter Claire ?|vais|va
Nous {voulons} écouter un concert.|veulent|voulez
10 h 15 : il est dix heures {et quart}.|et demie|moins le quart
7 h 30 : il est sept heures {et demie}.|et quart|moins le quart`,
'1-9': `{Ces} frites sont trop salées.|Cette|Cet
{Cet} hôtel a un bon restaurant.|Ce|Cette
Nous {buvons} du thé.|buvez|boivent
Elle {prend} un dessert.|prends|prennent
Deux verres pour quatre personnes, ce n’est pas {assez} !|trop|très
La soupe est {chaude}.|chaud|chauds`,
'1-10': `La chambre est {moins} chère que l’appartement.|que|très
Cette table est aussi grande {que} le lit.|de|comme
Le chat dort {sous} la table.|entre|de
La pharmacie est {entre} la banque et le marché.|sous|dans
Nous {croyons} que c’est trop petit.|croient|croyez
Le salon a des murs {verts}.|verte|vert`,
'1-11': `Ils voyagent {en} avion.|à|le
Nous {prenons} le train de huit heures.|voyageons|allons
Nous {avons} visité la gare.|sommes|ont
Vous avez {mangé} à midi ?|manger|mangez
{D’abord}, prends ton billet. Ensuite, monte dans le train.|Enfin|Hier
Il {porte} des chaussures noires.|portes|portent`,
'1-12': `Nous avons {pris} le train.|prendre|prenons
Vous avez {vu} la mer ?|voir|voyez
Je {n’ai pas} dormi.|ne pas ai|ne suis pas
On n’a pas {trouvé} la plage.|trouver|trouve
Le mois {dernier}, il a plu.|prochain|dernière
Siem Reap est dans {le} nord du Cambodge.|la|au`,
'2-1': `{Où} travaillez-vous ?|Quel|Quelle
{Quelle} est votre profession ?|Quel|Qu’est-ce que
Nous nous {levons} à cinq heures.|lever|levez
Bonjour monsieur, comment {vous appelez-vous} ?|t’appelles-tu|s’appeler
Tu {peux} me prêter ta clé ?|peut|pouvoir
Vous ne {devez} pas fumer ici.|doit|devoir`,
'2-2': `Nous sommes {allés} à la course en bus.|allé|aller
Elle est {montée} sur le bateau.|monté|monter
C’est la {meilleure} course de l’année.|meilleur|mieux
C’est le jour le {plus} important de ma vie.|meilleur|très
Ils se {sont} blessés pendant le match.|ont|est
Il est {obligatoire} de porter un casque.|obligatoires|obliger`,
'2-3': `On {dormait} dans une maison en bois.|dormaient|dormais
Tu {aimais} l’école ?|aimait|aimaient
C’est ma grand-mère {qui} cuisinait.|que|où
J’avais un vélo {qui} était trop grand.|que|où
Avant, il y avait {plus de} rizières.|plus|plus que
Vous {vous souvenez} de ce film ?|se souvenez|souvenez`,
'2-4': `{Reposez-vous}, madame, c’est important.|Repose-toi|Se reposer
Ne {te blesse} pas avec ton couteau !|vous blessez|se blesse
— Vous buvez du café ? — Oui, j’{en} bois le matin.|y|le
— Tu as des médicaments ? — Non, je n’{en} ai plus.|les|y
Il a mal {au} ventre.|à la|aux
Vous vous {sentez} mieux ?|sent|sentir`,
'2-5': `— Tu vends ton vélo ? — Oui, je {le} vends.|la|les
— Vous réparez les vestes ? — Oui, nous {les} réparons.|la|leur
Il n’achète {jamais} de cuir, il déteste ça.|rien|personne
Voilà la jupe {que} je préfère.|qui|où
Elle {paie} en espèces.|paies|payer
C’est un sac {en} cuir.|de la|dans`,
'2-6': `Quand elle {était} petite, elle voulait être médecin.|a été|est
Un jour, nous {avons trouvé} un vieux plan.|trouvions|trouver
Elle a étudié {pendant} cinq ans.|il y a|depuis
Nous nous connaissons {depuis} le lycée.|pendant|il y a
Elle apprend {à} souder.|de|pour
Vous {savez} nager ?|connaissez|sait`,
'2-7': `— Tu écris à ta grand-mère ? — Oui, je {lui} écris.|la|leur
— Vous répondez aux voisins ? — Oui, nous {leur} répondons.|les|lui
Vous {devriez} vous reposer.|devrais|devraient
Tu {pourrais} m’aider, s’il te plaît ?|pourrait|pourriez
Je vous {souhaite} un bon voyage.|félicite|remercie
{Bonnes} vacances !|Bon|Bonne`,
'2-8': `— Tu es allée au lac ? — Oui, j’{y} suis allée hier.|en|le
— Vous habitez sur cette colline ? — Oui, nous {y} habitons.|en|la
Le village {où} elle habite est au bord du lac.|que|qui
Voilà le pont {que} nous avons construit.|qui|où
Elle est {en train de} lire la carte.|en train|au train de
Ils {vivent} près de la rivière.|vit|vivre`,
'2-9': `Vous {serez} notre nouvelle ingénieure.|serais|être
Ils {finiront} le contrat en mai.|finirons|finira
Elle dit {que} le bureau est fermé.|ce que|quoi
Il veut savoir {si} tu parles anglais.|que|ce que
Je n’ai {pas encore} reçu le contrat.|déjà|encore pas
C’est de {plus en plus} difficile.|plus de plus|plus et plus`,
'2-10': `— Tu as éteint l’ordinateur ? — Oui, je {l’ai} éteint.|ai le|lui ai
— Et les fichiers ? — Je vais {les} supprimer.|leur|en
Tu viens {de} recevoir un message.|à|en
Elles {viennent} d’arriver.|vient|venir
Il n’arrive pas {à} réparer la tablette.|de|pour
Ne {vous inquiétez} pas, madame.|t’inquiète|s’inquiète`,
'2-11': `J’ai lu {toute} la pièce.|tout|tous
{Tous} les musées sont fermés le lundi.|Toutes|Tout
Cette chanson date {de} 1960.|en|au
Je {trouve} ce film génial.|crois|pense
Ce roman parle {d’} un voyage.|sur|à
C’est une pièce {qui} fait rire.|que|où`,
'2-12': `Si on {prend} le bus, on polluera moins.|prendra|prendrait
S’il fait trop chaud, nous {resterons} à la maison.|restions|resterions
Ils ont décidé {d’} économiser l’eau.|à|pour
Elle en a assez {du} bruit.|le|au
{Grâce aux} arbres, l’air est plus pur.|Grâce à|Grâce au
Dans dix ans, les bus {seront} électriques.|sont|étaient`,
'3-1': `Il vaudrait mieux {attendre} un peu.|attends|attendu
Je vous conseille {d’} apprendre à nager.|à|pour
Si vous {osez}, vous réussirez.|oserez|oseriez
Je reste chez moi {parce que} je suis malade.|donc|pourtant
Nous n’avons {aucune} idée.|aucun|rien
{Même si} j’ai peur, j’y vais.|Pourtant|Puisque`,
'3-2': `Quand je suis arrivée, ils {avaient} déjà mangé.|étaient|auront
Nous {étions} déjà partis quand il a commencé à pleuvoir.|avions|serons
Avant {de} dormir, il écrit son rapport.|à|que
Après avoir {changé} le pneu, ils sont repartis.|changer|changeant
{Heureusement}, une voiture s’est arrêtée pour nous aider.|Malheureusement|À cause de
On a raté le bus à cause {du} brouillard.|de|des`,
'3-3': `Il faut que tu {sois} à l’heure.|es|seras
Il faut que je {fasse} une formation.|fais|ferai
Elle est malade, {donc} elle télétravaille.|pour|afin de
{Comme} le salaire est bas, il cherche un autre emploi.|Donc|Alors
Il prend des notes {pour} ne rien oublier.|donc|parce que
Elle a appelé afin {de} confirmer le rendez-vous.|pour|que`,
'3-4': `Elle a dit que la route {était} fermée ce jour-là.|est|soit
On nous a demandé {si} nous avions peur.|que|ce que
D’après la rumeur, la ville {serait} en danger.|soit|être
Selon un témoin, le voleur {aurait} pris les plans.|ait|avoir
Cette information n’est pas {fiable}.|source|croire
J’ai l’impression {que} tu as raison.|de|si`,
'3-5': `C’est toi {qui} as perdu la clé.|que|dont
C’est ce casque {que} je cherche.|qui|dont
Je suis désolée que tu {aies} mal.|as|auras
Elle est heureuse {de} travailler ici.|que|à
Ces gants sont {ceux} de Dara.|celui|celles
Trop tard ! Vous {auriez dû} me téléphoner hier.|devez|devrez`,
'3-6': `Voilà la clé avec {laquelle} j’ouvre la porte.|lequel|qui
Les gants avec {lesquels} je travaille sont neufs.|lequel|lesquelles
— Ce sont les outils de Moussa ? — Oui, ce sont {les siens}.|le sien|les leurs
J’ai ma gourde. Tu as {la tienne} ?|le tien|les tiens
Elle s’est fait mal {en portant} une caisse.|portant de|en porter
Cette bouteille est {réutilisable}.|réutiliser|utilisation`,
'3-7': `Je suis certain qu’il {a} raison.|ait|aie
Il est possible que nous {soyons} en retard.|sommes|serons
{Bien que} ce soit virtuel, j’ai peur.|Même si|Cependant
Les capteurs sont vieux. {Pourtant}, ils marchent bien.|Bien que|Même si
Ces deux images {se ressemblent}.|ressemblent à|ont l’air
On {dirait} un vrai lac !|dit|dira`,
'3-8': `Je voudrais que tu {viennes} à la réunion.|viens|viendras
Ils souhaitent que la loi {change}.|changera|changer
Si tu {signais}, tu nous aiderais.|signerais|signes
Si j’avais le temps, je {participerais} au projet.|participais|participe
Les livres sont {offerts} par les habitants.|offrir|offrent
Merci pour votre {participation}.|participer|participez`,
'3-9': `Ils se {sont} connus à Kampot.|ont|est
Nous nous sommes {téléphoné} hier.|téléphonés|téléphoner
{Un tiers} des habitants vit seul.|Le trois|Une troisième
On se voit de plus {en} plus souvent.|de|et
{Personne} n’est venu à la fête.|Quelqu’un|Chacun
{Certains} aiment la ville, d’autres préfèrent la campagne.|Chacun|Aucun`,
'3-10': `Voilà le film {dont} je t’ai parlé.|que|qui
C’est une actrice {que} tout le monde connaît.|dont|qui
Elle rit {tout en} parlant.|pendant|malgré
{Malgré} le bruit, il dort.|Pendant que|Tout en
Ce personnage est drôle, mais je préfère {celui} de l’autre série.|celle|ceux
Il y a {plusieurs} fins possibles.|chaque|chacun`,
'3-11': `Ces temples {ont été} bâtis il y a mille ans.|ont|a été
La statue est {protégée} par un toit.|protégé|protéger
Ça {vaut} vraiment le voyage !|vaux|valoir
Je vous conseille {de} prendre un guide.|à|que
Prenez des boissons, {par exemple} de l’eau ou du thé.|au fait|bref
Le roi, {c’est-à-dire} le chef du royaume, a fondé la ville.|par exemple|bref`,
'3-12': `Si on avait su, on {aurait} pris un parapluie.|avait|aura
Si vous étiez venus, vous nous {auriez} aidés.|aviez|aurez
{Comme} il était tard, nous sommes rentrés.|À cause de|Grâce à
{Grâce à} ton aide, la pompe marche.|Comme|Car
Elle conduit {prudemment}.|prudent|prudence
Je suis désolé d’{avoir} coupé la parole.|être|ai`,
'4-1': `{Ce qui} compte, c’est le confort.|Ce que|Ce dont
{Ce dont} on parle ici, c’est de style.|Ce que|Ce qui
Plus on attend, {plus} c’est cher.|mieux|autant
C’est de {pire} en pire.|mal|mauvais
Prends l’escalier {plutôt que} l’ascenseur.|plutôt de|plutôt
Ce tissu est {plutôt} joli.|plutôt que|mieux`,
'4-2': `Il y a {tellement de} bruit qu’on n’entend rien.|tellement|si
Elle est {tellement} courageuse !|tellement de|tant de
J’ai hâte {de} vous rencontrer.|que|à
On partira soit lundi, {soit} mardi.|ni|et
Je trouve normal qu’elle {ait} le même salaire.|a|aura
Il faut encourager les filles {à} étudier les sciences.|de|pour`,
'4-3': `Il ne reste {que} deux places.|ni|rien
Il n’a {ni} téléphone ni ordinateur.|pas|aucun
Entre sans {faire} de bruit.|fais|faisant
Je suis fier que vous {ayez} gagné.|avez|aurez
Je ne crois pas qu’elle {ait} tort.|a|aura
Elle est calme, {alors que} son frère parle tout le temps.|à cause de|sans que`,
'4-4': `C’est dommage que tu ne {puisses} pas venir.|peux|pourras
Il est important que nous {gardions} cette fête.|gardons|garderons
{En observant} sa grand-mère, elle a appris à tisser.|Observer|Observé
{Ayant} trop de travail, il n’est pas venu.|Étant|Avoir
— Tu me donnes ce livre ? — Oui, je {te le} donne.|le te|te lui
— Il a raconté l’histoire aux enfants ? — Oui, il {la leur} a racontée.|leur la|les lui`,
};
