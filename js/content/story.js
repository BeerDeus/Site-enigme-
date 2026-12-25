// ============================================================
//  FIL ROUGE — « Le Dossier 0803 »
//  Données narratives pures (aucun import) : chapitres, pièces,
//  plis (lettres) du Commissaire, notes du tableau de liège, thèmes des jours de fête,
//  rapports hebdomadaires, anniversaire (6 mars), ouverture du coffre (8 mars)
//  et sept scellés (8 → 14 mars).
//
//  Les [crochets] sont des emplacements à compléter (dans l'admin)
//  par le Commissaire : souvenirs, surnoms, détails réels.
//  Plis : ~~texte~~ = mot barré, [texte] = passage caviardé (barre noire).
// ============================================================

export const DOSSIER = {
  id: "0803",
  title: "Dossier 0803",
  label: "Ne pas ouvrir avant le 8 mars",
  prologue:
    "Retrouvé le 25 décembre au fond des archives : un carton ficelé, scellé à la cire, sans nom ni numéro d'enregistrement. Une seule inscription : « Ne pas ouvrir avant le 8 mars. » Chaque affaire résolue en libère une pièce. Épinglez-les ici. Quelque part entre ces fiches se cachent une inconnue… et la main qui, des années durant, a recueilli ses traces.",
};

export const CHAPTERS = [
  // ---------------------------------------------------------------- 1
  {
    n: 1,
    id: "carton",
    title: "Le carton des archives",
    from: "2026-12-25",
    to: "2026-12-31",
    pivot: "2026-12-25",
    intro:
      "Un carton sans propriétaire, scellé à la cire, oublié au fond des archives. Avant de comprendre ce qu'il contient, il faut établir ce qu'il est : son âge, son origine, et qui a bien pu le déposer là.",
    outro:
      "Inventaire du carton terminé : des années de traces, une seule personne au centre. La photo de l'inconnue semble un peu moins floue… ou est-ce l'habitude ?",
    piece: {
      slot: 1,
      label: "Pièce n°1 — La photo floue",
      caption: "Prise de loin. Elle ne s'est doutée de rien.",
      reveal: "Première pièce sortie du carton : une photographie floue. Une femme, de dos ou presque, saisie sur le vif.",
      admin:
        "Une photo d'ELLE, prise sur le vif : de dos, de trois quarts ou de loin idéalement (elle ne pose pas, elle ne regarde pas l'objectif). Format portrait 3:4, NETTE dans l'original : l'app la floute fortement puis la révèle un peu à chaque affaire résolue, jusqu'au 8 mars où elle apparaît nette. Évite un visage plein cadre, pour garder le mystère quelques semaines.",
    },
    letter: {
      id: "pli1",
      n: 1,
      day: "2026-12-25",
      title: "Le carton du sous-sol",
      ideas: [],
      text: [
        "Agent,",
        "Ce pli aurait dû accompagner votre première affaire. Le courrier de la Brigade a ses lenteurs, surtout un matin de Noël. On me dit que vous ne l'avez pas attendu pour vous mettre au travail. Je n'en espérais pas moins.",
        "Je vous dois une explication. Ce matin, en descendant chercher les guirlandes de la salle de repos, l'archiviste est tombé sur un carton que personne ne se souvient d'avoir rangé. Ficelle, scellés de cire, et une étiquette tapée à la machine : « Dossier 0803. Ne pas ouvrir avant le 8 mars. »",
        "Aucun nom. Aucun numéro d'enregistrement. Rien dans les registres.",
        "Le règlement nous interdit d'ouvrir ce carton avant la date. En revanche, il ne dit rien des pièces qui en dépassent… J'ai donc obtenu une dérogation : chaque affaire que vous résoudrez nous autorisera à en examiner une de plus.",
        "La première est une photographie. Floue. Une femme, prise de loin, sans qu'elle s'en doute. Quelqu'un, pendant des années, a recueilli ses traces avec une patience ~~touchante~~ peu commune.",
        "Je vous confie le dossier. Trouvez qui elle est. Trouvez qui a constitué tout cela. Et pourquoi il faut attendre le 8 mars.",
        "Joyeux Noël, Agent.",
        "P.-S. — D'autres plis suivront. Conservez-les : au bout du compte, tout sert au dossier.",
      ].join("\n\n"),
    },
  },
  // ---------------------------------------------------------------- 2
  {
    n: 2,
    id: "trace",
    title: "La première trace",
    from: "2027-01-01",
    to: "2027-01-07",
    pivot: "2027-01-01",
    intro:
      "Tout dossier commence quelque part. Au fond du carton, sous les autres pièces, dort la plus ancienne trace de l'inconnue. Cette semaine, on remonte jusqu'au premier jour.",
    outro:
      "La première trace est identifiée : l'histoire a bien un commencement. Sur la photo floue, on devine désormais une silhouette.",
    piece: {
      slot: 2,
      label: "Pièce n°2 — La première trace",
      caption: "La plus ancienne. Gardée sans savoir pourquoi.",
      reveal: "Tout au fond du carton : la toute première trace. Celle d'un jour où personne ne savait encore que quelque chose commençait.",
      admin:
        "La plus ancienne trace d'elle que tu possèdes : capture d'écran de votre tout premier message, première photo d'elle dans ton téléphone, ticket ou billet du premier rendez-vous, carte, invitation… Elle doit dater du tout début. Si c'est une capture d'écran, recadre-la pour ne garder que l'essentiel (et masque ce qui ne doit pas apparaître).",
    },
    letter: {
      id: "pli2",
      n: 2,
      day: "2027-01-01",
      title: "La plus ancienne trace",
      ideas: [
        "une phrase sur ce que tu as remarqué chez elle la toute première fois, à la 3e personne : ce qu'elle portait, ce qu'elle faisait, ce qu'elle a dit (à citer après « Il a noté une seule phrase »)",
      ],
      text: [
        "Agent,",
        "Bonne année, et pardon de vous écrire un 1er janvier : le dossier 0803 ne prend pas de congés.",
        "Cette semaine, une seule question : quand tout cela a-t-il commencé ? Le carton est rangé avec soin, du plus récent au plus ancien. Tout au fond, il y a la première trace. Celle du jour où l'auteur du dossier a remarqué l'inconnue pour la première fois.",
        "Il a noté une seule phrase, ce jour-là. Je l'ai relue plusieurs fois. Elle n'a rien d'un constat de police. ~~On sent bien qu'il était déjà~~ Bref. Ce n'est pas à moi d'interpréter.",
        "Ce qui m'intrigue, c'est la précision. Quand on remarque quelqu'un par hasard, on oublie vite. L'auteur de ce dossier, lui, n'a rien oublié.",
        "Ouvrez l'interrogatoire du jour. Les questions ont été retrouvées dans le carton, sans les réponses. J'ai comme l'impression que vous les connaissez.",
      ].join("\n\n"),
    },
  },
  // ---------------------------------------------------------------- 3
  {
    n: 3,
    id: "temoins",
    title: "Les témoins",
    from: "2027-01-08",
    to: "2027-01-14",
    pivot: "2027-01-10",
    intro:
      "Personne ne traverse la vie sans être vu. Ceux qui ont croisé l'inconnue — amis, famille, simples passants — ont tous quelque chose à dire. Cette semaine, on recueille les dépositions.",
    outro:
      "Les témoignages concordent : l'inconnue ne laisse personne indifférent. Sur la photo, on distingue maintenant une posture, une manière de se tenir.",
    piece: {
      slot: 3,
      label: "Pièce n°3 — La photo de groupe",
      caption: "Tous les témoins sont là. Lequel d'entre eux l'a vraiment vue ?",
      reveal: "Un tirage glissé entre deux dépositions : les témoins, réunis autour de l'inconnue.",
      admin:
        "Une photo de groupe où elle figure avec des proches (amis, famille) lors d'un moment heureux : fête, anniversaire, mariage, vacances. Ce sont les « témoins » de sa vie. Idéalement une photo où TU n'apparais pas : l'auteur du dossier doit rester caché jusqu'au 14 février.",
    },
    letter: {
      id: "pli3",
      n: 3,
      day: "2027-01-08",
      title: "Les dépositions",
      ideas: [
        "un trait de caractère que ses proches lui reconnaissent tous : sa façon de rire, sa générosité, sa franchise…",
        "une phrase que ses amis ou sa famille disent souvent d'elle",
      ],
      text: [
        "Agent,",
        "Point d'étape sur le dossier 0803.",
        "Nous avons entendu des témoins. Des gens qui ont croisé l'inconnue, qui la connaissent, certains depuis très longtemps. Leurs dépositions ne concordent sur rien : ni les dates, ni les lieux, ni la météo. Sauf sur un point. Tous se mettent à sourire dès qu'on prononce son nom.",
        "L'un d'eux a ajouté : « On voit bien que vous ne l'avez jamais rencontrée, Commissaire. Sinon, vous ne poseriez pas la question. »",
        "J'en ai pris note. ~~Il se trompe.~~ Je ne la connais pas, évidemment. Je tiens à ce que ce soit écrit noir sur blanc.",
        "Aujourd'hui, justement, une affaire de témoin : une scène vous sera montrée une seule fois. Regardez bien. C'est toujours dans les détails que les gens se trahissent.",
      ].join("\n\n"),
    },
  },
  // ---------------------------------------------------------------- 4
  {
    n: 4,
    id: "lieux",
    title: "Les lieux",
    from: "2027-01-15",
    to: "2027-01-21",
    pivot: "2027-01-15",
    intro:
      "Une carte pliée en huit, constellée de croix au stylo. L'inconnue est passée par là — et quelqu'un l'a noté. Cette semaine, on retourne sur les lieux.",
    outro:
      "Toutes les croix sont identifiées : chaque lieu raconte un moment, et tous racontent la même personne. Sur la photo, un décor commence à apparaître autour d'elle.",
    piece: {
      slot: 4,
      label: "Pièce n°4 — Le lieu",
      caption: "Une croix sur la carte. Ici, il s'est passé quelque chose.",
      reveal: "La photographie d'un endroit désert. Au dos, une croix au stylo et une date effacée.",
      admin:
        "La photo d'un lieu qui compte pour vous deux (lieu de la rencontre, du premier rendez-vous, d'un premier voyage, un banc, un café, une rue…), idéalement SANS personne dessus. Si tu peux, retournes-y exprès pour la prendre. Sinon : une ancienne photo du lieu, ou une carte / un plan avec l'endroit entouré.",
    },
    letter: {
      id: "pli4",
      n: 4,
      day: "2027-01-15",
      title: "Les croix sur la carte",
      ideas: [
        "2 ou 3 lieux qui comptent pour vous deux, juste par leur nom, sans expliquer pourquoi",
        "une phrase sur l'un de ces lieux : ce qui s'y est passé, à la 3e personne, sans dire « nous »",
        "un détail concret de ce lieu : un banc, une enseigne, une odeur, la lumière à une certaine heure",
      ],
      text: [
        "Agent,",
        "Le dossier 0803 contient une carte. Pliée en huit, usée aux plis. Dessus, des croix au stylo. Pas de légende, juste des croix. Et, glissée dedans, la photographie d'un endroit désert.",
        "Nous avons identifié plusieurs de ces endroits. Rien de remarquable, à première vue : le genre de lieux devant lesquels on passe sans s'arrêter. À moins d'y avoir laissé un souvenir.",
        "Près de l'une des croix, l'auteur a écrit en tout petit : « Ici. » Un seul mot, souligné deux fois.",
        "J'y suis allé, pour l'enquête. J'y suis resté un moment. ~~Rien n'a changé depuis~~ L'endroit est conforme à la photographie. C'est tout ce que j'ai à en dire dans ce rapport.",
        "Quant à l'énigme du jour : si vous la résolvez, ce ne sera pas grâce à la carte.",
      ].join("\n\n"),
    },
  },
  // ---------------------------------------------------------------- 5
  {
    n: 5,
    id: "emploi",
    title: "L'emploi du temps",
    from: "2027-01-22",
    to: "2027-01-31",
    pivot: "2027-01-23",
    intro:
      "Dans le carton, un emploi du temps qui n'en est pas un : pas de rendez-vous, rien que des habitudes. Les petits gestes de l'inconnue, notés heure par heure. Cette semaine, on reconstitue ses journées.",
    outro:
      "L'emploi du temps est complet, et personne ne prend de telles notes par simple curiosité. Sur la photo, les contours se dessinent.",
    piece: {
      slot: 5,
      label: "Pièce n°5 — L'objet du quotidien",
      caption: "Utilisé tous les jours. Elle ne sait pas qu'on l'a remarqué.",
      reveal: "Un objet ordinaire, photographié avec un soin extraordinaire. Il appartient à l'inconnue, aucun doute.",
      admin:
        "La photo d'un objet de son quotidien qui la résume (sa tasse, son carnet, ses lunettes, son écharpe, son trousseau de clés…), posé à plat sur un fond neutre ou sur du bois, en lumière naturelle. Elle doit le reconnaître au premier coup d'œil.",
    },
    letter: {
      id: "pli5",
      n: 5,
      day: "2027-01-22",
      title: "Heure par heure",
      ideas: [
        "trois habitudes d'elle, chacune avec une heure ; la troisième plus drôle ou plus tendre",
      ],
      text: [
        "Agent,",
        "On progresse. Dans le carton, nous avons trouvé un emploi du temps. Pas celui d'un suspect : celui de l'inconnue. Pas ses rendez-vous, non… ses habitudes. Heure par heure, de toutes petites choses que personne ne remarque. Sauf quelqu'un qui regarde vraiment.",
        "Il y a là sa façon de commencer la journée. Ce qui la met de bonne humeur, et ce qui la fait lever les yeux au ciel. Et tout en bas, d'une encre plus appuyée, une ligne qui n'a rien à faire dans un rapport. Je vous l'épargne.",
        "Vous voyez le genre. Ce n'est pas de la surveillance, Agent. On ne note pas ce genre de choses pour surveiller quelqu'un. On les note parce qu'on y tient. ~~Parce qu'on l'~~ C'est une hypothèse de travail.",
        "Dernière remarque : certaines de ces habitudes me sont étrangement familières. Je mets ça sur le compte de la fatigue.",
        "Demain, interrogatoire. Révisez vos habitudes.",
      ].join("\n\n"),
    },
  },
  // ---------------------------------------------------------------- 6
  {
    n: 6,
    id: "carnet",
    title: "Le carnet",
    from: "2027-02-01",
    to: "2027-02-07",
    pivot: "2027-02-03",
    intro:
      "Un carnet aux coins cornés, rempli d'une écriture serrée. L'auteur du dossier y parlait de l'inconnue comme on n'écrit que pour soi. Cette semaine, on lit entre les lignes — et on étudie l'écriture.",
    outro:
      "Le carnet a livré ses secrets, sauf un : le nom de son auteur. Son écriture, elle, semble de plus en plus familière. Comme la photo, de moins en moins floue.",
    piece: {
      slot: 6,
      label: "Pièce n°6 — La page du carnet",
      caption: "Cette écriture… vous l'avez déjà vue quelque part, non ?",
      reveal: "Une page du carnet, à plat sous la lampe. L'écriture est penchée, pressée — et étrangement familière.",
      admin:
        "Écris TOI-MÊME, à la main, sur une page de carnet : 5 à 8 lignes sur elle, à la 3e personne (ce que tu as remarqué au début, ce qui te faisait sourire, ce que tu n'osais pas lui dire), SANS signature. Photographie la page à plat, bien éclairée, sans ombre. Elle doit reconnaître ton écriture : c'est l'indice qui prépare l'aveu du 14 février.",
    },
    letter: {
      id: "pli6",
      n: 6,
      day: "2027-02-01",
      title: "L'écriture",
      ideas: [
        "2 ou 3 phrases que tu aurais pu écrire sur elle au tout début, à la 3e personne (à mettre à la place de la citation du carnet)",
      ],
      text: [
        "Agent,",
        "Nous avons sorti un carnet du dossier. Couverture fatiguée, coins cornés, des pages entières d'une écriture serrée. L'auteur y parlait d'elle. Pas comme on rédige un rapport : comme on écrit quand personne ne doit lire.",
        "Je vous en recopie une ligne : « Je crois qu'elle ne se rend pas compte de l'effet qu'elle fait. Je ne sais pas comment le lui dire, alors je l'écris ici. »",
        "Je dois vous avouer quelque chose. J'ai regardé cette écriture longtemps. ~~Je la connais.~~ Je pourrais même vous dire avec quel stylo elle a été tracée.",
        "~~C'est m~~",
        "Non. Pas maintenant. Le règlement m'impose de rester neutre, et je ne le suis plus tout à fait.",
        "Résolvez vos affaires. Le 14, je vous dirai tout. Promis.",
      ].join("\n\n"),
    },
  },
  // ---------------------------------------------------------------- 7
  {
    n: 7,
    id: "mobile",
    title: "Le mobile",
    from: "2027-02-08",
    to: "2027-02-14",
    pivot: "2027-02-14",
    intro:
      "Tout dossier a un mobile. Pourquoi recueillir, des années durant, les traces d'une seule personne ? Cette semaine, on cherche le pourquoi… et le qui.",
    outro:
      "Le mobile est établi, l'auteur est passé aux aveux. La photo de l'inconnue n'a presque plus rien de flou : il était temps.",
    piece: {
      slot: 7,
      label: "Pièce n°7 — Les deux",
      caption: "Pour la première fois, l'auteur du dossier apparaît dans le cadre.",
      reveal: "Une photo de vous deux. L'auteur du dossier n'est plus derrière l'objectif : il est à côté d'elle. À côté de vous.",
      admin:
        "Une photo de vous deux, ta préférée : celle où l'on voit le mieux ce que tu ressens pour elle. C'est la pièce des aveux : elle sort le 14 février, le même jour que le pli n°7.",
    },
    letter: {
      id: "pli7",
      n: 7,
      day: "2027-02-14",
      title: "Aveux complets",
      hand: true,
      ideas: [
        "commence par son prénom ou ton petit nom pour elle, à la place de « Toi, »",
        "depuis quand tu gardes des traces d'elle : le premier jour, la première semaine…",
        "le moment où tu as su que tu l'aimais, en une ou deux phrases",
        "deux ou trois petites choses que tu aimes chez elle, très concrètes",
      ],
      text: [
        "Toi,",
        "Pas « Agent ». Pas aujourd'hui. Et pas de machine à écrire non plus.",
        "Je voulais faire ça dans les règles, avec un procès-verbal et un tampon. Mais on ne passe pas aux aveux avec un tampon.",
        "Le dossier 0803, c'est moi. C'est moi qui l'ai constitué. Les photos prises de loin, les tickets, les notes, la carte et ses croix, le carnet. J'ai gardé des traces de toi et je ne l'ai dit à personne. Au début, je ne savais même pas pourquoi je le faisais.",
        "Maintenant, je sais. Le mobile, puisqu'il en faut un, est le plus vieux du monde. Je t'aime.",
        "Je serais incapable de te donner l'heure exacte où je l'ai su. Un enquêteur sérieux l'aurait notée. Moi, j'étais trop occupé à te regarder. Et depuis, chaque jour, j'ai trouvé quelque chose de nouveau à écrire sur toi.",
        "L'inconnue du dossier 0803… tu l'as compris depuis longtemps, je pense. Tu as toujours été meilleure enquêtrice que moi. C'est toi. Ça a toujours été toi.",
        "Je te dois une confession complète : je ne suis pas un très bon commissaire. Un bon commissaire reste neutre. Moi, j'ai perdu toute neutralité il y a bien longtemps.",
        "Je ne regrette rien. Ni les années de traces, ni ces semaines d'enquête, ni d'avoir fait semblant de ne pas savoir. Tu me pardonnes ?",
        "Bonne Saint-Valentin, mon amour. Il reste encore des pièces dans le carton… et une question : pourquoi le 8 mars ? Tu t'en doutes sûrement. Mais laisse-moi te le dire le moment venu.",
        "Je t'aime. Ça, tu peux le verser au dossier.",
      ].join("\n\n"),
    },
  },
  // ---------------------------------------------------------------- 8
  {
    n: 8,
    id: "portrait",
    title: "Le portrait",
    from: "2027-02-15",
    to: "2027-02-21",
    pivot: "2027-02-17",
    intro:
      "L'inconnue n'a plus de secret pour personne, mais le dossier n'a toujours pas de signalement officiel. Une honte, pour une brigade spéciale. Cette semaine, on dresse le portrait — trait par trait.",
    outro:
      "Portrait achevé, identité confirmée. La photo du dossier est presque nette : il ne lui manque plus que le 8 mars.",
    piece: {
      slot: 8,
      label: "Pièce n°8 — Le portrait",
      caption: "Signalement : voir photo. Aucune photo ne lui rend justice.",
      reveal: "Un portrait, enfin. Le tirage sort à peine du bain de révélateur : l'inconnue regarde l'objectif, et ses traits se préciseront d'affaire en affaire.",
      admin:
        "Un vrai portrait d'elle, visage bien visible : la photo d'elle que tu trouves la plus belle, ou celle qui lui ressemble le plus. Format portrait 3:4, nette, bonne lumière.",
    },
    letter: {
      id: "pli8",
      n: 8,
      day: "2027-02-15",
      title: "Signalement",
      hand: true,
      ideas: [
        "taille : à ta façon, avec humour",
        "yeux : leur couleur, et ce qu'ils font quand elle rit",
        "trois signes particuliers qui n'appartiennent qu'à elle",
        "mode opératoire : ce qu'elle fait qui te désarme à chaque fois",
      ],
      text: [
        "C'est encore moi. Ton Commissaire : démasqué, mais toujours en service.",
        "Maintenant que tout est sur la table, il faut finir le travail proprement. Le dossier 0803 n'a toujours pas de signalement officiel, alors je m'en charge.",
        "Taille : exactement la bonne.\nYeux : circonstance aggravante.\nSignes particuliers : trop nombreux pour cette fiche, voir les annexes 1 à 47.\nDangerosité : élevée. Surtout pour mon rythme cardiaque.\nMode opératoire : sourit, puis nie les faits.",
        "Cette semaine, la photo du dossier va enfin ressembler à quelque chose. Regarde-la bien. Elle ne te rend pas justice, aucune photo ne te rend justice, mais c'est un début.",
        "Fin du signalement. Lu, approuvé et signé : moi.",
      ].join("\n\n"),
    },
  },
  // ---------------------------------------------------------------- 9
  {
    n: 9,
    id: "page",
    title: "La page manquante",
    from: "2027-02-22",
    to: "2027-02-28",
    pivot: "2027-02-28",
    intro:
      "La dernière page du carnet a été arrachée. Il n'en reste qu'une souche et quelques lettres. Cette semaine, on rassemble tout ce qu'on sait… pour deviner ce qui manque.",
    outro:
      "Toutes les pièces sont au dossier, sauf une page. Elle attendra le 8 mars, comme la photo, qui n'attend plus qu'un dernier coup de netteté.",
    piece: {
      slot: 9,
      label: "Pièce n°9 — La souche",
      caption: "Page arrachée. Sur la souche, il reste « Le 8 mars, je… »",
      reveal: "Le carnet, ouvert sur une page arrachée. Sur la souche, quelques mots ont survécu à la déchirure.",
      admin:
        "Dans un carnet (le même que pour la pièce n°6, idéalement), écris « Le 8 mars, je… » tout près de la reliure (dans la marge intérieure, à la verticale si besoin), puis arrache la page en laissant une bande déchirée de 2 à 3 cm côté reliure : ces mots doivent rester lisibles sur la souche. Photographie le carnet ouvert sur la souche, à plat, bonne lumière. Garde la page arrachée : c'est la « dernière page », que tu compléteras et lui remettras le 8 mars (voir BOITE-NOEL.md, enveloppe scellée).",
    },
    letter: {
      id: "pli9",
      n: 9,
      day: "2027-02-22",
      title: "La page arrachée",
      hand: true,
      ideas: [
        "un souvenir récent avec elle : un moment ordinaire de ces dernières semaines",
      ],
      text: [
        "Dernière semaine d'enquête.",
        "Tu as dû le remarquer : il manque une page au dossier 0803. La toute dernière du carnet. Il n'en reste que la souche : un bord de papier déchiré, et quelques mots.",
        "Ne cherche pas le coupable, c'est moi qui l'ai arrachée. Pas pour la cacher. Pour la garder au chaud jusqu'au bon moment.",
        "Tu l'as sous les yeux depuis Noël : elle est dans l'enveloppe, sous le scellé n°7. Celui que tu n'as pas eu le droit d'ouvrir. Tiens bon encore un peu, et ne triche pas.",
        "Toutes les autres pages parlent du passé. Juste avant la déchirure, le carnet change de sujet. La suite ne parle plus de ce qui a été.",
        "Encore quelques affaires, et l'enquête sera bouclée. Puis viendront les scellés. Puis le 8 mars.",
        "Courage, Agent. Je dis « Agent » par habitude. Et un peu parce que ça te va bien.",
      ].join("\n\n"),
    },
  },
  // ---------------------------------------------------------------- 10
  {
    n: 10,
    id: "audience",
    title: "L'audience",
    from: "2027-03-01",
    to: "2027-03-01",
    pivot: "2027-03-01",
    intro:
      "Dernier jour d'enquête. Trois verrous, un coffre, et un dossier qui partira ce soir sous scellés. Tout ce qui n'aura pas été prouvé sera classé.",
    outro:
      "Enquête bouclée. Le coffre et le dossier 0803 restent sous scellés jusqu'à l'audience du 8 mars. La photo, elle aussi, attend ce jour-là pour être tout à fait nette.",
    piece: {
      slot: 10,
      label: "Pièce n°10 — La plus récente",
      caption: "La dernière pièce versée au dossier. Pas la dernière tout court.",
      reveal: "Dernière pièce versée avant les scellés : la plus récente de toutes. Le dossier a rejoint le présent.",
      admin:
        "La photo de vous deux la plus récente possible (prise en février, et pourquoi pas exprès pour l'occasion). Elle referme la boucle : le dossier est parti d'une silhouette floue, il arrive à aujourd'hui.",
    },
    letter: {
      id: "pli10",
      n: 10,
      day: "2027-03-01",
      title: "Dernière affaire",
      hand: true,
      ideas: [
        "son prénom ou ton petit nom pour elle",
        "ce que tu as aimé la voir faire pendant l'enquête : sa persévérance, ses cris de victoire, ses messages agacés…",
      ],
      text: [
        "C'est le jour, mon amour. La dernière affaire.",
        "Derrière trois verrous, il y a le coffre. Pendant soixante-sept jours, tu l'as rempli, affaire après affaire. Je t'ai regardée faire, et je n'en ai pas perdu une miette.",
        "Après aujourd'hui, le dossier 0803 part chez le juge. Le coffre sera placé sous scellés, et personne ne l'ouvrira avant l'audience. Tu connais la date : elle est écrite sur le carton depuis le premier jour.",
        "Je voulais te dire merci. D'avoir joué le jeu. D'avoir enquêté sur toi-même avec autant de sérieux. Et d'être, encore aujourd'hui, la personne dont j'ai le plus envie de tout noter.",
        "Va. Les trois verrous t'attendent. Je ne t'aide pas : un commissaire ne triche pas pour son agent. Enfin… pas souvent.",
        "À dans une semaine, pour l'ouverture des scellés.",
      ].join("\n\n"),
    },
  },
];

// ------------------------------------------------------------------
//  Les 67 jours : `note` = fiche épinglée au tableau de liège quand
//  l'affaire du jour est résolue. Jours de fête : `theme`, `title`,
//  `story`, `opts` (selon le jeu du jour, cf. schedule.js).
// ------------------------------------------------------------------
export const DAYS = {
  // ===== Chapitre 1 — Le carton des archives =====
  "2026-12-25": {
    note: "Le carton, entrouvert de deux doigts, laisse glisser un tirage. Une femme, floue, prise de loin. Au dos, d'une main pressée : « Elle ne s'est doutée de rien. »",
    theme: "noel",
    story: "Matin de Noël, Brigade presque déserte. En rangeant les archives, on a entrouvert un carton marqué « Dossier 0803 ». Une lettre sans signature en est tombée. Elle parle d'un Noël… et de quelqu'un que vous connaissez très bien.",
  },
  "2026-12-26": {
    note: "Le scellé de cire porte une empreinte de pouce, introuvable au fichier. Celui qui a fermé ce carton l'a fait vite, comme s'il avait peur de changer d'avis.",
  },
  "2026-12-27": {
    note: "Premier inventaire : des enveloppes kraft numérotées, adressées à personne. Chacune contient une trace de la même femme.",
  },
  "2026-12-28": {
    note: "Datation : les pièces s'étalent sur plusieurs années, ajoutées une à une. Le dossier 0803 n'a pas été constitué d'un coup. Il a grandi.",
  },
  "2026-12-29": {
    note: "Sur trois clichés, l'inconnue est prise de loin, de dos ou de trois quarts. Le photographe gardait ses distances. Par discrétion ? Par timidité ?",
  },
  "2026-12-30": {
    note: "Une petite boîte en fer, dans un coin du carton. Dedans, rien qu'un ruban de paquet cadeau, roulé avec soin. On ne garde pas un ruban par hasard.",
  },
  "2026-12-31": {
    note: "Message décrypté : « Rendez-vous à minuit. » Dans le carton, un bouchon de liège glissé dans une enveloppe. L'année est illisible. Quelqu'un a gardé ce réveillon-là.",
    theme: "reveillon",
    title: "Le télégramme de minuit",
    story: "Dernière transmission de l'année, captée sur la fréquence des archives à quelques heures des douze coups. Elle semble provenir… du carton 0803 lui-même. Décryptez-la avant minuit : quelqu'un vous donne rendez-vous.",
    opts: { word: "MINUIT", prefix: "RENDEZ VOUS A" },
  },

  // ===== Chapitre 2 — La première trace =====
  "2027-01-01": {
    note: "Tout au fond du carton : la plus ancienne pièce. Une trace du tout premier jour, gardée par quelqu'un qui ne savait pas encore pourquoi il la gardait.",
    theme: "nouvelan",
    story: "Premier interrogatoire de l'année. Le Commissaire a passé le réveillon au bureau : café froid, lampe braquée. Les questions ont été retrouvées dans le carton 0803, sans les réponses. Il paraît que vous les connaissez.",
  },
  "2027-01-02": {
    note: "Parmi les tickets du carton, un faux, glissé pour brouiller les pistes. Tous les autres sont authentiques, et tous postérieurs à la première trace.",
  },
  "2027-01-03": {
    note: "Le chemin entre la première trace et la suivante est sinueux. Rien n'était écrit d'avance : deux trajectoires qui auraient très bien pu ne jamais se croiser.",
  },
  "2027-01-04": {
    note: "Une suite de dates au crayon sur le rabat du carton. Au début, elles sont espacées. Puis elles se rapprochent, comme un cœur qui accélère.",
  },
  "2027-01-05": {
    note: "Un tiroir verrouillé dans le meuble d'où vient le carton. Dedans, le brouillon d'un premier message. Un simple « Salut », raturé trois fois.",
  },
  "2027-01-06": {
    note: "Dans la part de galette, pas de fève : un billet plié. « Elle serait reine même sans couronne. » Même écriture que sur les enveloppes du carton.",
    theme: "epiphanie",
    title: "La fève du corbeau",
    story: "À la Brigade, on tire les rois. Dans votre part, pas de fève : un billet plié dont les lettres ont été mélangées. Remettez-les dans l'ordre. Quelqu'un, ici, semble savoir qui est la reine du jour.",
    opts: { words: ["GALETTE", "COURONNE", "FEVE", "REINE"] },
  },
  "2027-01-07": {
    note: "Le détecteur est formel : la première trace n'a pas été gardée par hasard. On ne conserve pas un détail aussi minuscule quand on est indifférent.",
  },

  // ===== Chapitre 3 — Les témoins =====
  "2027-01-08": {
    note: "Premier témoin entendu. Il hésite sur la date, sur le lieu, sur la météo… mais pas sur elle. « Elle, on s'en souvient. »",
  },
  "2027-01-09": {
    note: "Dans le répertoire du carton, un nom de code revient sans cesse : « l'inconnue ». Celui qui l'écrit n'a jamais osé écrire son vrai nom.",
  },
  "2027-01-10": {
    note: "Une photo de groupe, reconstituée morceau par morceau. Les témoins sont tous là, autour d'elle. Un seul regard manque : celui de la personne derrière l'objectif.",
  },
  "2027-01-11": {
    note: "Un témoin a tenté de filer avant sa déposition. Rattrapé, il a juré n'avoir rien vu. Puis il a souri. Il en sait plus qu'il ne le dit.",
  },
  "2027-01-12": {
    note: "Les témoignages, remis dans l'ordre, dessinent une première année. Les événements s'enchaînent, et quelqu'un semble avoir été là à chaque fois.",
  },
  "2027-01-13": {
    note: "Question posée à tous les témoins : « Qui l'observait ? » Réponse unanime, et un peu trop rapide : « Personne. » Ils couvrent quelqu'un.",
  },
  "2027-01-14": {
    note: "Dépositions rangées sous scellés. Point commun : chacun la décrit à sa manière, et tous parlent d'elle avec affection.",
  },

  // ===== Chapitre 4 — Les lieux =====
  "2027-01-15": {
    note: "La photo d'un endroit désert, une croix au dos. La carte du carton porte la même croix, repassée deux fois au stylo. Quelque chose s'est passé ici.",
  },
  "2027-01-16": {
    note: "La carte dormait dans une mallette à code. Pliée en huit, usée jusqu'à la trame : quelqu'un l'a dépliée très, très souvent.",
  },
  "2027-01-17": {
    note: "Les croix ne sont pas semées au hasard : elles dessinent un itinéraire. La Brigade l'a refait, croix après croix. Partout, l'inconnue avait laissé un souvenir.",
  },
  "2027-01-18": {
    note: "Distance totale entre les croix : impossible à dire, l'échelle de la carte a été effacée. Quelques rues ou des centaines de kilomètres. Quelqu'un a fait tout le chemin.",
  },
  "2027-01-19": {
    note: "Au verso de la carte, un message chiffré, enfin lu : un nom de rue et une heure, entourés deux fois. L'auteur n'avait pas voulu oublier ce moment-là.",
  },
  "2027-01-20": {
    note: "Une croix ne correspond à aucun lieu connu. Contrefaçon ? Non : c'est un endroit où l'inconnue n'est pas encore allée. Un projet, peut-être.",
  },
  "2027-01-21": {
    note: "Remis dans l'ordre des visites, les lieux forment une boucle. Le dernier point de la carte ramène au premier.",
  },

  // ===== Chapitre 5 — L'emploi du temps =====
  "2027-01-22": {
    note: "Une grille horaire trouvée dans le carton : pas de rendez-vous, rien que des habitudes. Remplie au crayon, gommée, corrigée, remplie à nouveau.",
  },
  "2027-01-23": {
    note: "Un objet du quotidien, photographié comme une pièce à conviction. Il appartient à l'inconnue. Celui qui l'a remarqué la connaît par cœur.",
  },
  "2027-01-24": {
    note: "Derrière la serrure, des fiches classées par heure : ce qu'elle boit le matin, ce qui la fait rire, ce qui l'agace. Aucune ne figure dans un fichier de police.",
  },
  "2027-01-25": {
    note: "Mots découpés, collés en marge de la grille : « toujours », « jamais », « encore ». Quelqu'un tenait le compte de ses manies, avec une infinie tendresse.",
  },
  "2027-01-26": {
    note: "Une scène ordinaire photographiée : une table, une lumière de fin de journée. Rien d'extraordinaire. Sauf qu'elle est là.",
  },
  "2027-01-27": {
    note: "Passées au détecteur, les notes ne mentent pas : elles n'ont jamais servi à surveiller qui que ce soit. Elles servaient à ne rien oublier.",
  },
  "2027-01-28": {
    note: "Mot souligné trois fois au bas de l'emploi du temps : « dimanche ». Rien d'autre. Certains jours comptent plus que d'autres.",
  },
  "2027-01-29": {
    note: "Une case de la grille est restée vide, avec une seule mention : « imprévu ». À côté, une petite étoile. Les meilleurs moments ne se planifient pas.",
  },
  "2027-01-30": {
    note: "Une photo reconstituée : l'inconnue, saisie dans un instant banal. L'auteur du dossier a gardé ce cliché parmi des centaines. Pourquoi celui-là ?",
  },
  "2027-01-31": {
    note: "Dernière case de l'emploi du temps, au stylo cette fois : « Le soir, elle… » La suite est raturée. Par pudeur, sans doute.",
  },

  // ===== Chapitre 6 — Le carnet =====
  "2027-02-01": {
    note: "Sous la grille horaire, un carnet aux coins cornés. Couverture fatiguée, élastique détendu : il a été ouvert et refermé des centaines de fois.",
  },
  "2027-02-02": {
    note: "La boîte en fer s'ouvre sur une recette de crêpes et une pièce de monnaie. Au dos de la recette : « Pour la fortune de l'année. Et pour elle. »",
    theme: "chandeleur",
    title: "Le cadenas de la Chandeleur",
    story: "Jour de Chandeleur : la cantine de la Brigade sent le beurre et le sucre. Entre les pages du carnet 0803, on a trouvé une boîte en fer fermée par un cadenas à molettes. La tradition dit que la fortune sourit à qui fait sauter la crêpe… ici, elle sourira à qui trouve le code.",
  },
  "2027-02-03": {
    note: "Une page du carnet, à plat sous la lampe. Les grands moments y sont notés dans l'ordre, d'une écriture penchée, pressée. Cette écriture… on l'a déjà vue.",
  },
  "2027-02-04": {
    note: "Comparaison d'écriture : les « a » du carnet ressemblent beaucoup à ceux d'un rapport récent de la Brigade. Simple coïncidence. Probablement.",
  },
  "2027-02-05": {
    note: "Dans la marge, des points et des traits. Une fois traduits : un seul mot, répété sur toute la page. Le laboratoire refuse de le communiquer avant le 14.",
  },
  "2027-02-06": {
    note: "Entre deux pages, une enveloppe rouge porte-bonheur, vide. Un vœu a été écrit dessus, puis gommé. On devine encore le mot « elle ».",
    theme: "chinois",
    title: "Le faussaire des lanternes",
    story: "Lanternes rouges et pétards dans le quartier : l'année de la Chèvre commence. Un faussaire profite de la foule pour glisser des contrefaçons parmi les porte-bonheur saisis avec le carnet 0803. Démasquez-les avant le passage du dragon.",
  },
  "2027-02-07": {
    note: "Les dates du carnet s'interrompent, puis reprennent d'une autre encre, plus assurée. Entre les deux, quelque chose a changé chez l'auteur.",
  },

  // ===== Chapitre 7 — Le mobile =====
  "2027-02-08": {
    note: "Un billet de voyage glissé dans le carnet, destination effacée. Au verso : « Le trajet comptait moins que la personne assise à côté. »",
  },
  "2027-02-09": {
    note: "Sous les confettis de la loge, un loup de velours abandonné. Le suspect masqué s'est éclipsé, laissant un parfum de déjà-vu. La Brigade a des soupçons.",
    theme: "mardigras",
    title: "La loge du bal masqué",
    story: "Mardi gras : la ville entière est masquée. Un mystérieux personnage s'est enfermé dans une loge du bal costumé avec une page du dossier 0803. Crochetez la serrure avant que les confettis ne retombent.",
  },
  "2027-02-10": {
    note: "Sur une photo du dossier, un reflet dans une vitre trahit le photographe. Silhouette penchée sur l'appareil, visage caché. Trop flou pour être formel.",
  },
  "2027-02-11": {
    note: "Toutes les pistes mènent au même bâtiment. Au même bureau. Au même tiroir. Le tiroir est vide, mais il sent encore le vieux carton.",
  },
  "2027-02-12": {
    note: "Les lettres découpées forment enfin une phrase complète : « Je n'ai jamais su faire autre chose que la regarder. »",
  },
  "2027-02-13": {
    note: "Le Commissaire a demandé à passer lui-même au polygraphe. L'aiguille s'est affolée à une seule question. Procès-verbal attendu demain.",
  },
  "2027-02-14": {
    note: "Aveux complets : l'auteur du dossier 0803, c'est le Commissaire. Mobile : l'amour. Pièce jointe : une photo de vous deux. Vous n'avez jamais été seule dans le cadre.",
    theme: "valentin",
    story: "Dernière enveloppe du carnet : rouge, cachetée à la cire, adressée à « l'inconnue du dossier 0803 ». À l'intérieur, une question… et la réponse à une autre : qui a constitué ce dossier, et pourquoi. Tout est dans le pli du jour.",
  },

  // ===== Chapitre 8 — Le portrait =====
  "2027-02-15": {
    note: "Ouverture de la fiche signalétique. Case « Nom » laissée vide : désormais, toute la Brigade sait ce qu'il faudrait y écrire.",
  },
  "2027-02-16": {
    note: "Signalement, premier jet : « Insaisissable. » Barré. Corrigé à la main : « Impossible à oublier. »",
  },
  "2027-02-17": {
    note: "Un portrait reconstitué pièce par pièce, encore humide du bain de révélateur. L'inconnue regarde l'objectif. Elle ressemble à quelqu'un que vous croisez chaque matin dans le miroir.",
  },
  "2027-02-18": {
    note: "Signes particuliers relevés par le Commissaire : la liste dépasse la case prévue, déborde dans la marge et continue au verso.",
  },
  "2027-02-19": {
    note: "Le Commissaire a compté les pièces du dossier. Puis les jours depuis la première trace. Puis il a cessé de compter et noté : « Pas assez. »",
  },
  "2027-02-20": {
    note: "Message décrypté. Le décalage du chiffre était le jour de son anniversaire : depuis le début, la clé du dossier, c'est le jour où elle est née.",
  },
  "2027-02-21": {
    note: "Portrait achevé. Dangerosité : élevée. Mode opératoire : désarmer d'un regard. Statut : identifiée, et toujours activement recherchée.",
  },

  // ===== Chapitre 9 — La page manquante =====
  "2027-02-22": {
    note: "Récapitulatif avant clôture : toutes les pièces numérotées concordent. Sauf une. La dernière page du carnet a été arrachée.",
  },
  "2027-02-23": {
    note: "Rien derrière la dernière serrure du bureau. La page manquante n'a jamais quitté le carton : elle dort sous le scellé n°7, et personne n'a le droit d'y toucher.",
  },
  "2027-02-24": {
    note: "Reconstitution intégrale : de la première trace à aujourd'hui, tout s'enchaîne. La chronologie s'arrête net, au bord de la page arrachée.",
  },
  "2027-02-25": {
    note: "La page arrachée a laissé une empreinte en creux sur la suivante. Passée à la mine de plomb, elle révèle un seul mot lisible : « toujours ».",
  },
  "2027-02-26": {
    note: "Les archives ont été fouillées du sol au plafond : aucune copie de la page. L'original reste sous le scellé n°7. Le cachet est intact, et sa gardienne tient bon.",
  },
  "2027-02-27": {
    note: "Le dernier mot de passe du dossier était une date. Pas celle du premier jour : celle du prochain. Pour la première fois, le dossier regarde devant lui.",
  },
  "2027-02-28": {
    note: "Dernière pièce avant l'audience : le carnet ouvert sur la page arrachée. Sur la souche, on lit encore « Le 8 mars, je… ». La suite attend son heure.",
    story: "Veille du dernier jour. Le carton 0803 est presque vide : il ne reste que le carnet, ouvert sur une page arrachée. Sur la souche, une ultime question. Répondez-y, et demain, les trois derniers verrous vous attendront.",
  },

  // ===== Chapitre 10 — L'audience =====
  "2027-03-01": {
    note: "Les trois verrous ont cédé. Dernière pièce versée : la plus récente, le dossier a rejoint le présent. Coffre et dossier 0803 restent sous scellés jusqu'au 8 mars.",
    story: "Dernier jour de l'enquête. Ce soir, le dossier 0803 et le coffre partent sous scellés chez le juge ; tout ce qui n'aura pas été prouvé sera classé. Trois verrous vous séparent encore du coffre. Toutes les pistes mènent ici.",
  },
};

// ------------------------------------------------------------------
//  Samedi 6 mars : son anniversaire. Pendant que le coffre attend l'audience du 8,
//  une autre affaire : le dossier 0603, une vraie boîte cachée à la maison.
// ------------------------------------------------------------------
export const BIRTHDAY = {
  day: "2027-03-06",
  id: "0603",
  letter: {
    id: "pli0603",
    n: "0603",
    seal: "0603",
    day: "2027-03-06",
    title: "Une autre affaire",
    hand: true,
    surprise: true,
    ideas: [
      "son prénom ou ton petit nom pour elle",
      "si tu travailles ce jour-là : dis-lui de chercher sans toi, ou de t'attendre pour ouvrir",
    ],
    text: [
      "Tu pensais être en congé jusqu'à l'audience ? Raté.",
      "Le dossier 0803 est entre les mains du juge, et le juge ne travaille pas le samedi (article 642, j'ai vérifié). Le temps du jugement, j'ai une autre affaire à te confier. Urgente. Elle ne peut être traitée qu'aujourd'hui.",
      "Dossier 0603. Une seule pièce, une seule enquêtrice habilitée : toi. Il n'est pas aux archives. Il est chez nous, plus près de toi que tu ne le penses.",
      "L'indice est joint à ce pli. Trouve la boîte, ouvre-la, et fais-moi ton rapport.",
      "P.-S. — 0603. Le numéro ne devrait pas te poser de difficulté : tu le connais depuis toujours.",
    ].join("\n\n"),
  },
  // Tant que l'énigme de la cachette n'est pas écrite (admin → Dossier 0803 → 6 mars)
  noHint: "L'indice n'a pas été consigné par écrit : le Commissaire le garde pour lui. Interrogez-le. Il ne résistera pas longtemps.",
  // Pièce n°0 : la plus ancienne de toutes, révélée quand elle a trouvé la boîte
  piece: {
    slot: 0,
    label: "Pièce n°0 — Le commencement",
    reveal:
      "Au fond du dossier 0603, une photographie. Plus ancienne que toutes les autres : la toute première pièce.",
    caption: "6 mars. C'est ici que tout a commencé.",
    admin:
      "Une photo d'ELLE enfant (ou bébé), la plus ancienne possible : elle apparaît le 6 mars, dès qu'elle a trouvé la boîte 0603, comme la pièce qui précède toutes les autres. Glisse aussi un tirage dans la boîte. Une photo de photo papier convient très bien (le côté « archive » colle au récit) : évite juste les reflets.",
  },
};

// ------------------------------------------------------------------
//  Lundi 8 mars : ouverture des scellés
// ------------------------------------------------------------------
export const FINALE = {
  day: "2027-03-08",
  letter: {
    id: "pli11",
    n: 11,
    day: "2027-03-08",
    title: "L'ouverture des scellés",
    hand: true,
    ideas: [
      "son prénom ou ton petit nom pour elle",
      "une allusion à la semaine qui vient… sans dévoiler les cadeaux",
    ],
    text: [
      "Lundi 8 mars. Le juge est rentré de week-end. Audience d'ouverture des scellés du dossier 0803, présidée par… bon, par moi, le juge a encore piscine.",
      "Il restait une question : pourquoi le 8 mars ?",
      "Samedi, tu as eu le dossier 0603. Le 6 mars, c'est le jour où tout a commencé : pas notre histoire, la tienne. Sans ce jour-là, pas de photo floue, pas de carnet, pas de croix sur la carte. Pas de nous.",
      "Mais une journée, c'était trop court pour toi. Il me fallait un lundi, et une semaine entière derrière. La Brigade a donc tranché : cette année, ton anniversaire dure jusqu'à dimanche. Voilà pourquoi le 8.",
      "Dans le coffre, il y a ce que tu as gagné, affaire après affaire. Tu ne le toucheras pas en billets : je l'ai changé en sept scellés. Un par jour. Le premier est pour aujourd'hui.",
      "Et puis il y a la dernière page, celle que j'avais arrachée. Tu peux ouvrir l'enveloppe, maintenant : le scellé n°7 est levé. Si elle te souhaite encore un joyeux anniversaire, c'est normal : on est en plein dedans.",
      "Le dossier 0803 est officiellement clos. Enfin, non. Je mens, et c'est mon dernier mensonge : je n'arrêterai jamais d'y ajouter des pages.",
      "Affaire classée… jusqu'à demain matin.",
    ].join("\n\n"),
  },
  lastPage: {
    title: "Dossier 0803 — Dernière page",
    text: [
      "Le 8 mars, je te rends enfin cette page.",
      "Je recopie ici ce que j'ai pensé le jour où j'ai commencé ce dossier, sans savoir que c'en était un : « [ce que tu as ressenti ou pensé la première fois que tu l'as vue] ».",
      "Depuis, j'ai rempli des pages entières de toi. [deux ou trois choses que tu as découvertes chez elle et qui t'émerveillent encore].",
      "Cette page-ci, je l'ai gardée blanche longtemps, parce qu'elle ne parle pas de ce qui a été. Elle parle de ce qui vient : [ce que tu veux vivre avec elle : un voyage, un projet, une promesse, ou tous les matins ordinaires].",
      "Conclusion de l'enquête : l'inconnue du dossier 0803 est la personne la plus remarquable que j'aie jamais observée. Le dossier reste ouvert. À vie.",
      "[ta signature] — Commissaire, auteur du dossier, et suspect principal.",
    ].join("\n\n"),
  },
};

// ------------------------------------------------------------------
//  Du 8 au 14 mars : la cagnotte versée en sept scellés, un cadeau par jour
//  (texte lu en rompant le scellé, modifiable dans l'admin)
// ------------------------------------------------------------------
export const SEALS = {
  "2027-03-08": "Premier versement. Le Commissaire remet la pièce en main propre. Signature exigée, baiser accepté.",
  "2027-03-09": "Deuxième versement. L'expert-comptable de la Brigade confirme : vous l'avez bien mérité.",
  "2027-03-10": "Troisième versement. Milieu de semaine, moral des troupes à surveiller. Ceci devrait aider.",
  "2027-03-11": "Quatrième versement. Le Commissaire nie avoir hésité une heure devant celui-ci.",
  "2027-03-12": "Cinquième versement. La Brigade recommande de l'ouvrir assise, et de bonne humeur.",
  "2027-03-13": "Sixième versement. Plus qu'un après celui-ci. Aucune prolongation ne sera accordée. Enfin, ça se négocie.",
  "2027-03-14": "Septième et dernier versement. Le coffre est vide, l'anniversaire est clos. Le reste du dossier, lui, reste ouvert.",
};

// ------------------------------------------------------------------
//  Rapport hebdomadaire : note du Commissaire par défaut
//  (clé = dimanche qui termine la semaine)
// ------------------------------------------------------------------
export const WEEKLY = {
  "2027-01-03": "Première semaine de l'année, et déjà la première trace au dossier. Vous avancez vite, Agent. Plus vite que l'auteur du dossier, qui a mis des années.",
  "2027-01-10": "Les témoins parlent, et ils parlent bien de vous… pardon, d'elle. Excellent travail cette semaine.",
  "2027-01-17": "Les croix de la carte tombent une à une. Ne vous laissez pas distraire par les souvenirs, Agent : restez concentrée sur l'enquête.",
  "2027-01-24": "Emploi du temps en cours de reconstitution. Je remarque que vous aussi, vous avez vos habitudes. Je le note. Pour le dossier.",
  "2027-01-31": "Fin janvier. Le dossier s'épaissit, la photo s'éclaircit. Préparez-vous : en février, on ouvre le carnet.",
  "2027-02-07": "L'écriture du carnet m'empêche de dormir, Agent. Encore une semaine. Le 14, je vous dois des explications.",
  "2027-02-14": "Bonne Saint-Valentin, Agent. Lisez le pli du jour jusqu'au bout. Après, vous aurez le droit de m'appeler autrement.",
  "2027-02-21": "Portrait terminé, et fidèle : je le certifie. Je suis fier de toi. Plus qu'une semaine d'enquête.",
  "2027-02-28": "Dernier dimanche d'enquête. Demain, les trois verrous. Puis les scellés. Puis le 8 mars. Je suis là, à chaque étape.",
  "2027-03-07": "Veille d'audience. Le coffre dort sous scellés, la page manquante aussi. Demain, on ouvre tout. Dors bien, Agent de mon cœur.",
};
