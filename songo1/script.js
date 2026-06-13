/* 
   SONGO — script.js   (Version 1 : Local)
  */


/* ---- 1. VARIABLES GLOBALES ---- */

// Le plateau : 14 cases. Indices 0-6 = j1, indices 7-13 = Joueur 2
var plateau = [];

// Qui joue ? 1 ou 2
var tour = 1;

// Pions capturés par chaque joueur
var scores = [0, 0];

// Pour colorier le dernier trou et les captures dans l'affichage
var dernierTrou = -1;
var trouxCaptures = [];

// true quand la partie est finie (bloque les clics)
var partieTerminee = false;

// true pendant l'animation de distribution (bloque les clics)
var animationEncours = false;


/* ---- 2. DÉMARRAGE : NOUVELLE PARTIE ---- */

function nouvellePartie() {
  // Remplir chaque trou avec 5 pions (14 * 5 = 70 pions au total)
  plateau = [5,5,5,5,5,5,5, 5,5,5,5,5,5,5];

  tour = 1;
  scores = [0, 0];
  dernierTrou = -1;
  trouxCaptures = [];
  partieTerminee = false;
  animationEncours = false;

  document.getElementById("statut").textContent =
    "Joueur 1 — choisissez un trou dans votre rangée (bas).";

  afficherPlateau();
  afficherScores();
}


/* ---- 3. JOUER UN COUP ---- */

function jouerCoup(index) {

  // Vérifications de base
  if (partieTerminee) return;
  if (plateau[index] === 0) return;
  if (proprietaireDuTrou(index) !== tour) return;
  if (animationEncours) return; // empêche de jouer pendant l'animation

  animationEncours = true;

  // Vider le tableau des captures du coup précédent
  trouxCaptures = [];

  // --- ÉTAPE A : Ramasser tous les pions du trou choisi ---
  var pionsEnMain = plateau[index];
  plateau[index] = 0; // vide complètement le trou de départ
  afficherPlateau();

  // --- ÉTAPE B : Distribuer un par un avec animation ---
  var pos   = index;
  var delai = 700; // 400ms entre chaque pion posé

  function distribuerPion() {
    if (pionsEnMain > 0) {

      pos = pos + 1;
      if (pos > 13) pos = 0;

      // Sauter le trou de départ si on fait le tour complet
      if (pos === index) {
        pos = pos + 1;
        if (pos > 13) pos = 0;
      }

      plateau[pos]++;  // déposer un pion
      pionsEnMain--;   // enlever un pion de la main

      dernierTrou = pos;
      afficherPlateau();

      // Appeler la fonction à nouveau après le délai
      setTimeout(distribuerPion, delai);

    } else {
      // Animation terminée → appliquer les captures
      finaliserLeCoup(pos);
    }
  }

  // Lancer la distribution après le premier délai
  setTimeout(distribuerPion, delai);
}


/* ---- FINALISER LE COUP (après l'animation) ---- */

function finaliserLeCoup(positionFinale) {

  // --- ÉTAPE C : Vérifier les captures en cascade ---
  var adversaire  = (tour === 1) ? 2 : 1;
  var posCapture  = positionFinale;

  // Tant que le trou appartient à l'adversaire et contient 2, 3 ou 4 pions
  while (
    proprietaireDuTrou(posCapture) === adversaire &&
    (plateau[posCapture] === 2 || plateau[posCapture] === 3 || plateau[posCapture] === 4)
  ) {
    scores[tour - 1] += plateau[posCapture]; // ajouter au score
    trouxCaptures.push(posCapture);           // mémoriser pour affichage
    plateau[posCapture] = 0;                  // vider le trou capturé

    // Reculer d'une case pour la cascade
    posCapture = posCapture - 1;
    if (posCapture < 0) posCapture = 13;
  }

  // --- ÉTAPE D : Passer au joueur suivant ---
  tour = (tour === 1) ? 2 : 1;

  // --- ÉTAPE E : Vérifier si la partie est finie ---
  if (estPartieTerminee()) {
    partieTerminee    = true;
    animationEncours  = false; // libérer le verrou
    afficherPlateau();
    afficherScores();
    setTimeout(afficherModale, 800);
    return;
  }

  // Afficher le message de tour
  var msg    = (trouxCaptures.length > 0) ? "Capture ! " : "";
  var rangee = (tour === 1) ? "bas" : "haut";
  document.getElementById("statut").textContent =
    msg + "Joueur " + tour + " — choisissez un trou (" + rangee + ").";

  // Libérer le verrou : le joueur suivant peut maintenant cliquer
  animationEncours = false;

  afficherPlateau();
  afficherScores();
}


/* ---- 4. FONCTIONS UTILITAIRES ---- */

// Retourne 1 si le trou appartient au Joueur 1, 2 sinon
function proprietaireDuTrou(index) {
  if (index <= 6) return 1;
  return 2;
}

// Retourne true si un des camps est complètement vide
function estPartieTerminee() {
  var campJ1Vide = true;
  var campJ2Vide = true;

  for (var i = 0; i <= 6; i++) {
    if (plateau[i] > 0) campJ1Vide = false;
  }
  for (var i = 7; i <= 13; i++) {
    if (plateau[i] > 0) campJ2Vide = false;
  }

  return campJ1Vide || campJ2Vide;
}


/* ---- 5. AFFICHAGE DU PLATEAU ---- */

function afficherPlateau() {
  var rangeeJ1 = document.getElementById("rangee-j1");
  var rangeeJ2 = document.getElementById("rangee-j2");

  rangeeJ1.innerHTML = "";
  rangeeJ2.innerHTML = "";

  // Rangée Joueur 2 : trous 13 → 7 (miroir)
  for (var i = 13; i >= 7; i--) {
    rangeeJ2.appendChild(creerTrou(i));
  }

  // Rangée Joueur 1 : trous 0 → 6
  for (var i = 0; i <= 6; i++) {
    rangeeJ1.appendChild(creerTrou(i));
  }
}

// Crée et retourne l'élément HTML d'un trou
function creerTrou(index) {
  var div = document.createElement("div");
  div.className = "trou";

  var nb     = plateau[index];
  var proprio = proprietaireDuTrou(index);

  // Un trou est jouable si c'est mon tour, qu'il m'appartient et n'est pas vide
  var jouable = !partieTerminee && !animationEncours && proprio === tour && nb > 0;

  // Appliquer les classes visuelles
  if (jouable)                       div.classList.add("jouable");
  if (index === dernierTrou)         div.classList.add("dernier");
  if (trouxCaptures.includes(index)) div.classList.add("capture");

  // Clic → jouer ce trou
  if (jouable) {
    div.addEventListener("click", function() { jouerCoup(index); });
  }

  // --- Numéro du trou ---
  var num = document.createElement("div");
  num.className   = "numero";
  num.textContent = "T" + (index + 1);

  // --- Nombre de pions (chiffre) ---
  var pEl = document.createElement("div");
  pEl.className   = "pions";
  pEl.textContent = nb;

  // --- Points visuels (max 9 affichés) ---
  var dots      = document.createElement("div");
  dots.className = "points";
  var afficher  = Math.min(nb, 9);
  var classeDot = (proprio === 1) ? "point j1" : "point j2";

  for (var k = 0; k < afficher; k++) {
    var d = document.createElement("div");
    d.className = classeDot;
    dots.appendChild(d);
  }

  div.appendChild(num);
  div.appendChild(pEl);
  div.appendChild(dots);

  return div;
}


/* ---- 6. AFFICHAGE DES SCORES ---- */

function afficherScores() {
  document.getElementById("pts-j1").textContent = scores[0];
  document.getElementById("pts-j2").textContent = scores[1];

  document.getElementById("bloc-j1").classList.toggle("actif", tour === 1 && !partieTerminee);
  document.getElementById("bloc-j2").classList.toggle("actif", tour === 2 && !partieTerminee);
}


/* ---- 7. MODALE FIN DE PARTIE ---- */

function afficherModale() {
  document.getElementById("fin-j1").textContent = scores[0];
  document.getElementById("fin-j2").textContent = scores[1];

  // Règle officielle : il faut PLUS DE 35 pions pour gagner
  if (scores[0] > 35) {
    document.getElementById("icone").textContent     = "WINNER";
    document.getElementById("titre-fin").textContent = "Joueur 1 gagne !";
    document.getElementById("texte-fin").textContent =
      scores[0] + " pions capturés — plus de 35 ! Bravo !";
  } else if (scores[1] > 35) {
    document.getElementById("icone").textContent     = "WINNER";
    document.getElementById("titre-fin").textContent = "Joueur 2 gagne !";
    document.getElementById("texte-fin").textContent =
      scores[1] + " pions capturés — plus de 35 ! Bravo !";
  } else if (scores[0] === 35 && scores[1] === 35) {
    document.getElementById("icone").textContent     = "(..)";
    document.getElementById("titre-fin").textContent = "Égalité !";
    document.getElementById("texte-fin").textContent = "35 pions chacun. Match nul !";
  } else {
    document.getElementById("icone").textContent     = "(**)";
    document.getElementById("titre-fin").textContent = "Partie nulle !";
    document.getElementById("texte-fin").textContent = "Aucun joueur n'a dépassé 35 pions.";
  }

  document.getElementById("overlay").style.display = "flex";
}

function fermerModale() {
  document.getElementById("overlay").style.display = "none";
}

function confirmerQuitter() {
  document.getElementById("overlay-quitter").style.display = "flex";
}


/* ---- LANCEMENT AU CHARGEMENT DE LA PAGE ---- */
nouvellePartie();
