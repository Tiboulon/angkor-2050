// Questions de compréhension : question|bonne réponse|faux|faux. Les bonnes réponses reformulent le dialogue, sans le recopier.
const QUESTIONS = {
'1-2': `Qui arrive à l’hôtel ?|un groupe de trois personnes|une famille de cinq personnes|une ingénieure seule
La chambre coûte combien ?|72 dollars|62 dollars|92 dollars
Qu’est-ce qu’il n’y a pas ?|la piscine|le wifi|le petit-déjeuner`,
'1-3': `Que fait Moussa dans la vie ?|il dessine des maisons|il travaille à l’hôpital|il est professeur
Quel est le domaine de l’étudiante ?|l’électricité|l’architecture|la cuisine
Qu’est-ce qu’elle n’aime pas faire ?|jouer au football|préparer des plats|étudier`,
'1-4': `Le travail commence à quelle heure ?|à 7 h|à 5 h|à 16 h
Qu’est-ce qu’il fait après le travail ?|il étudie le français|il joue au football|il regarde un film
Le soir, il mange avec qui ?|avec sa famille|avec ses amis|avec Émilie`,
'1-5': `Quel est le problème de Lucas ?|il ne trouve pas la route|il n’a pas d’argent|il est malade
Où est-ce qu’il veut aller ?|au marché|à la gare|à l’hôtel
Qu’est-ce qu’il ne doit pas faire ?|passer sur le pont|tourner à droite|aller tout droit`,
'1-6': `Il faut combien de riz ?|10 kg|3 kg|5 kg
Les tomates coûtent combien ?|1,50 $ le kilo|5 $ le kilo|10 $ le kilo
Qu’est-ce qu’on ne peut pas acheter aujourd’hui ?|des bouteilles d’eau|du riz|du poulet`,
'1-7': `Quelle est la première chose à faire ?|trouver un mot secret|envoyer une photo|appeler Minh Anh
Qu’est-ce qu’on garde pour l’équipe ?|les dessins du projet|les photos|les messages
Est-ce qu’on peut discuter dans l’appli ?|oui, chaque jour|oui, mais seulement le matin|non, c’est interdit`,
'1-8': `Le match commence à quelle heure ?|à 16 h 30|à 12 h|à 6 h 30
Qu’est-ce que Sophea va faire ?|de la musique|du football|le repas
Où est le rendez-vous ?|devant le chantier|sur le pont|devant la gare`,
'1-9': `Qu’est-ce qu’il mange au début ?|un plat froid avec des fruits|une soupe chaude|un gâteau
L’amok, qu’est-ce que c’est ?|un plat avec du poisson|un dessert au coco|une soupe au poulet
Qu’est-ce qu’il boit ?|de l’eau|du café|du lait`,
'1-10': `Comment est le salon ?|il y a beaucoup de lumière|il est très petit|il est à côté de l’entrée
Quelle pièce est moins grande que le salon ?|la cuisine|l’entrée|le balcon
Le loyer est de combien ?|250 $|215 $|150 $`,
'1-11': `Ils sont partis à quelle heure ?|à 6 h|à 2 h|à 10 h
Comment est ce train ?|il va vite|il est en retard|il est dangereux
Qu’est-ce qu’il n’a plus ?|son casque|son billet|son téléphone`,
'1-12': `Quel était leur travail à Kep ?|étudier la mer|construire un bateau|visiter l’île
Quel temps est-ce qu’il a fait ?|chaud, avec un jour de pluie|froid et gris|beau tous les jours
Pourquoi est-ce qu’ils n’ont pas vu l’île ?|à cause du vent|à cause de la pluie|parce que c’est trop cher`,
'2-1': `Depuis combien de temps est-ce qu’elle vit ici ?|20 ans|2 ans|5 ans
Quel est son travail ?|elle est vendeuse|elle est ingénieure|elle est gardienne
Qu’est-ce que Lucas doit respecter ?|le calme, le soir|le calme, le matin|les horaires du marché`,
'2-2': `Quel est son sport ?|la course de bateaux|la natation|la course à pied
Quand est-ce que l’équipe s’entraîne ?|très tôt, le matin|l’après-midi|tard, le soir
Qu’est-ce qui s’est passé l’année dernière ?|ils ont fini dans le fleuve|ils ont gagné la course|ils ont changé de bateau`,
'2-3': `Qu’est-ce qu’on voyait dans le quartier ?|des champs de riz|des tours|des usines
D’où venaient les cerfs-volants ?|son frère les faisait lui-même|elle les achetait au marché|son père les réparait
Comment était la route de l’école ?|longue, mais joyeuse|courte et facile|dangereuse`,
'2-4': `De quoi est-ce que l’ouvrier souffre ?|de la chaleur|du froid|d’une blessure à la jambe
Pourquoi est-ce qu’il est malade ?|il n’a rien bu|il a trop mangé|il n’a pas dormi
Que doit faire son collègue ?|rester près de lui|aller chercher le médecin|reprendre le travail`,
'2-5': `De quoi est faite la veste ?|d’un mélange de soie et de plastique|de coton|de cuir neuf
Est-ce que la taille M lui va ?|oui, c’est parfait|non, c’est trop petit|non, c’est trop grand
À quoi sert la poche ?|à transporter son téléphone|à ranger des outils|à payer`,
'2-6': `Avec qui est-ce qu’il habitait ?|avec des amis|avec ses parents|avec un professeur
Qu’est-ce qui s’est passé pendant l’examen ?|il y a eu une panne d’électricité|il y a eu un accident|le professeur est parti
Comment est-ce qu’ils ont terminé ?|avec la lumière de leurs téléphones|le lendemain|dehors, au soleil`,
'2-7': `C’est quand, l’inauguration ?|dans un jour|aujourd’hui|la semaine prochaine
Quel cadeau est pour les ingénieurs ?|un foulard khmer|un bouquet|un livre
Quel est le conseil pour le discours ?|ne pas parler trop longtemps|raconter une histoire drôle|parler en anglais`,
'2-8': `Que fait-on sur le lac, le week-end ?|des promenades en bateau|de la natation|de la pêche
À quoi travaillent les gens, sur la rive ?|à une future forêt|à un nouveau toit|à un bateau
Qu’est-ce que la gare est devenue ?|un lieu où on habite|un musée|un marché`,
'2-9': `Que sait-on de son stage ?|il était en France|il était à l’ITC|il n’est pas fini
Quelle expérience est-ce qu’il n’a pas ?|la robotique|la vie à l’étranger|les études d’ingénieur
Est-ce qu’il va voyager ?|oui, deux voyages chaque année|oui, un voyage tous les deux ans|non, jamais`,
'2-10': `Quel est le problème au début ?|on ne voit plus rien à l’écran|il n’y a plus de lumière|la pompe fait du bruit
Quelle était la cause ?|un câble n’était pas branché|l’écran était cassé|l’interrupteur était éteint
Que faut-il faire à la fin ?|rallumer le système|changer l’écran|appeler un technicien`,
'2-11': `Que raconte la sculpture ?|le sommeil d’une machine|la vie d’un artiste|une guerre ancienne
Que pense Émilie du film ?|il devrait être plus court|c’est un film génial|il est trop triste
Que vont-ils montrer à l’entrée ?|une petite partie du film|le film entier|une chanson`,
'2-12': `Où est-ce qu’il y aura des plantes ?|en haut des bâtiments|au bord des routes|dans les bassins
Comment protégera-t-on la ville ?|on gardera l’eau dans des bassins|on construira un mur|on quittera le quartier
D’où viendra l’électricité ?|du soleil|du fleuve|du vent`,
'3-1': `Pourquoi est-ce qu’elle est stressée ?|c’est son premier grand projet|elle ne parle pas français|elle est en retard
Qu’est-ce qui montre qu’elle sait diriger ?|elle a été responsable d’un club|elle a créé une entreprise|elle a travaillé avec Lucas
Que lui conseille Émilie ?|de commencer par rencontrer Lucas|de travailler seule|de parler devant tout le monde`,
'3-2': `Quel problème ont-ils eu ?|la voiture s’est arrêtée loin de tout|ils se sont disputés|ils ont raté le bus
Qu’est-ce qui manquait dans la voiture ?|de quoi changer un pneu|de l’essence|une carte
Pourquoi est-ce un bon souvenir, finalement ?|ils ont été bien accueillis|ils sont arrivés en avance|ils ont dormi à l’hôtel`,
'3-3': `Où en est la candidature ?|elle n’est pas terminée|elle est déjà partie|elle a été refusée
Quel est l’atout du candidat ?|il connaît plusieurs langues|il a déjà vécu à Toulouse|il a vingt ans d’expérience
Qui peut aider pour le logement ?|la société qui recrute|Claire|l’université`,
'3-4': `Que dit la rumeur ?|le barrage s’est cassé|l’eau est polluée|la salle de contrôle est fermée
Qu’a-t-on appris par téléphone ?|qu’il n’y avait aucun problème|qu’il y avait une fissure|que la digue était fermée
Pourquoi la vidéo n’est-elle pas fiable ?|elle a été tournée ailleurs, un an plus tôt|elle est trop courte|elle a été tournée la nuit`,
'3-5': `Pourquoi est-ce qu’elle est en colère ?|elle fait tout le rangement|elle a perdu ses outils|elle travaille le soir
Que pense Dara d’elle ?|qu’elle est trop autoritaire|qu’elle est paresseuse|qu’elle est timide
Quelle solution propose Moussa ?|que chacun range à son tour|de changer d’équipe|d’acheter des outils`,
'3-6': `Quel est le problème du chantier ?|on jette beaucoup trop|on manque d’outils|la benne est cassée
Par quoi remplacer les bouteilles ?|par une gourde pour chacun|par des verres en plastique|par des robinets
Que vont devenir les vieux outils ?|ils serviront encore|ils seront jetés|ils seront vendus`,
'3-7': `Que montre le jumeau numérique ?|de l’eau dans tout un quartier|un incendie|un embouteillage
Quelle est l’hypothèse de l’homme ?|un piratage|une vraie inondation|une erreur de Minh Anh
Quelle est leur décision ?|aller voir de leurs propres yeux|changer les capteurs|fermer le quartier`,
'3-8': `À quoi sert le projet ?|à apporter des livres aux villages du lac|à construire une école|à nettoyer le lac
Comment trouver l’argent ?|en demandant aux entreprises|en vendant des livres|en organisant un concert
Quelle aide est proposée à la fin ?|filmer pour la campagne|écrire une lettre|payer le bateau`,
'3-9': `Où a commencé cette amitié ?|pendant un voyage|à l’université|sur Internet
Comment gardent-ils le contact ?|par écrit, toutes les semaines|par téléphone, chaque jour|ils ne se parlent plus
Que préfère la personne interrogée ?|se voir autour d’une table|s’appeler en vidéo|s’envoyer des photos`,
'3-10': `Quel est le défaut principal de l’épisode ?|il dure trop longtemps|il fait trop peur|il n’a pas de héros
Pourquoi Émilie aime-t-elle le méchant ?|il est effrayant et amusant|il ressemble à la Machine|il parle peu
Pourquoi la fin ne lui plaît-elle pas ?|elle n’est pas crédible|elle est trop triste|elle est trop longue`,
'3-11': `Quel âge a le pont ?|plus de huit siècles|moins d’un siècle|environ trois siècles
Qu’est-ce que la latérite ?|une roche de couleur rouge|un bois très dur|un métal ancien
Pourquoi le visiteur connaît-il déjà ce pont ?|il était dessiné sur un billet|il est dans un film|il est près de chez lui`,
'3-12': `Qui est responsable de l’échec ?|tous les deux, un peu|elle seule|une autre équipe
Quel est le côté positif ?|ils savent maintenant quoi renforcer|ils ont gagné du temps|ils ont économisé de l’argent
Que vont-ils faire lundi ?|un nouvel essai|une réunion avec les clients|une fête`,
'4-1': `Que reproche-t-elle au projet ?|d’être trop chargé|d’être trop cher|d’être trop petit
Pourquoi aime-t-elle la latérite ?|elle est simple et locale|elle brille|elle est moderne
Comment Moussa réagit-il à la dernière idée ?|il la trouve intelligente|il la refuse|il ne la comprend pas`,
'4-2': `Qu’est-ce qui ne va pas sur l’affiche ?|l’image des femmes est stéréotypée|le texte est illisible|il n’y a pas de filles
Quelle est la réalité dans l’équipe ?|40 % des soudeurs sont des femmes|il n’y a que des hommes|les femmes sont majoritaires
Que feront ces femmes ?|elles parleront de leur métier aux élèves|elles dessineront l’affiche|elles choisiront les candidats`,
'4-3': `Quel est le but du forum ?|mélanger les âges|former des professeurs|étudier les plantes
Quel serait le rôle des jeunes ?|garder une trace en images|traduire les discours|préparer le repas
Que comprend-on à la fin ?|le grand-père pourrait transmettre son métier|le grand-père est malade|le forum est annulé`,
'4-4': `Que propose la mairie ?|de moderniser la fête|de supprimer la fête|de déplacer la fête
Quel est l’argument le plus fort pour la tradition ?|l’effort commun des rameurs|le prix des pirogues|la vitesse des bateaux
Comment se termine la discussion ?|Lucas change d’avis|Lucas se fâche|ils demandent un vote`,
};
