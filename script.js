// Terminal du portfolio. La saisie n'est jamais interprétée comme du HTML :
// tout passe par textContent.
(() => {
  "use strict";

  const out = document.getElementById("sortie");
  const form = document.getElementById("saisie");
  const input = document.getElementById("commande");
  const keys = document.getElementById("raccourcis");

  const go = (id) => () => document.getElementById(id).scrollIntoView();

  const commands = new Map([
    ["help", { text: "whoami       qui je suis\nstage        ce que je cherche\nprojets      mes projets\nblast        mon outil de sécurité\njeux         mes jeux et mon moteur 3D\nparcours     études et stage\ncompetences  ce que je sais faire\ncontact      m'écrire\ncv           ouvrir le PDF\nclear        vider l'écran" }],
    ["whoami", { text: "harrison, étudiant en L4 à l'UPC, Kinshasa" }],
    ["ls", { text: "projets  jeux  parcours  competences  contact  cv" }],
    ["stage", { text: "Je cherche un stage en cybersécurité : audit, défense des systèmes ou développement sécurisé.\nDates et durée à convenir." }],
    ["blast", { text: "Moniteur de sécurité pour Linux, en Go et Python.\nProcessus, réseau, règles YARA, historique forensic.\nhttps://github.com/Lemillion24/blast" }],
    ["projets", { text: "Ouverture de la section projets.", run: go("projets") }],
    ["jeux", { text: "Ouverture de la section jeux.", run: go("jeux") }],
    ["parcours", { text: "Ouverture de la section parcours.", run: go("parcours") }],
    ["competences", { text: "Ouverture de la section compétences.", run: go("competences") }],
    ["contact", { text: "harrissonbageya85@gmail.com\nhttps://github.com/Lemillion24" }],
    ["cv", { text: "Ouverture du CV.", run: () => { window.location.href = "CV-Harrison-Bageya.pdf"; } }],
    ["sudo", { text: "harrison n'est pas dans le fichier sudoers. Un stage pourrait arranger ça." }],
  ]);

  const history = [];
  let cursor = 0;

  const print = (text, className) => {
    const line = document.createElement("p");
    if (className) line.className = className;
    line.textContent = text;
    out.append(line);
  };

  // « cd projets/ », « cat cv », « Compétences » : on garde le mot utile, sans accent.
  const parse = (raw) => {
    const words = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/\s+/);
    const word = ["cd", "cat", "open"].includes(words[0]) && words[1] ? words[1] : words[0];
    return word.replace(/^\.?\//, "").replace(/\/$/, "").replace(/\.(md|txt|pdf)$/, "");
  };

  const execute = (raw) => {
    const typed = raw.trim();
    if (!typed) return;
    history.push(typed);
    cursor = history.length;

    const name = parse(typed);
    if (name === "clear") {
      out.replaceChildren();
      return;
    }
    print(typed, "cmd");
    const command = commands.get(name);
    print(command ? command.text : `${name} : commande introuvable. Tape help pour voir la liste.`);
    out.scrollTop = out.scrollHeight;
    if (command && command.run) command.run();
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    execute(input.value);
    input.value = "";
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      cursor = Math.min(history.length, Math.max(0, cursor + (event.key === "ArrowUp" ? -1 : 1)));
      input.value = history[cursor] ?? "";
    } else if (event.key === "Tab" && !event.shiftKey && input.value) {
      // Complète seulement s'il y a un début de commande : sinon Tab change de champ.
      const matches = [...commands.keys(), "clear"].filter((name) => name.startsWith(input.value.toLowerCase()));
      if (matches.length === 1 && matches[0] !== input.value) {
        event.preventDefault();
        input.value = matches[0];
      }
    }
  });

  keys.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-cmd]");
    if (button) execute(button.dataset.cmd);
  });

  // Sans JavaScript, la saisie reste cachée et la page se lit normalement.
  form.hidden = false;
  keys.hidden = false;
})();
