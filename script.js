// Le phare (jour / nuit) et le mode terminal.
// La saisie du terminal n'est jamais interprétée comme du HTML : tout passe par textContent.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);

  // Phare
  const root = document.documentElement;
  const switcher = $("interrupteur");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const setLight = (on) => {
    root.dataset.phare = on ? "nuit" : "jour";
    switcher.textContent = on ? "Revenir au jour" : "Allumer le phare";
    themeColor.content = on ? "#08123b" : "#5d84bb";
  };
  const toggleLight = () => setLight(root.dataset.phare !== "nuit");
  switcher.addEventListener("click", toggleLight);
  switcher.hidden = false;

  // Terminal
  const dialog = $("terminal");
  const out = $("sortie");
  const form = $("saisie");
  const input = $("commande");

  const go = (id) => () => {
    dialog.close();
    $(id).scrollIntoView();
  };

  const commands = new Map([
    ["help", { text: "whoami     qui je suis\nstage      ce que je cherche\nblast      mon outil de sécurité\nprojets    ce que j'ai construit\njeux       mes jeux\nparcours   études et stage\nskills     mes compétences techniques\ncontact    m'écrire\ncv         ouvrir le PDF\nphare      allumer ou éteindre le phare\nclear      vider l'écran\nexit       fermer" }],
    ["whoami", { text: "harrison, étudiant en sécurité informatique, Kinshasa" }],
    ["ls", { text: "projets  jeux  parcours  skills  contact  cv" }],
    ["stage", { text: "Je cherche un stage en cybersécurité : audit, défense des systèmes ou développement sécurisé.\nDates et durée à convenir." }],
    ["blast", { text: "Moniteur de sécurité pour Linux, en Go et Python.\nProcessus, réseau, règles YARA, historique forensic.\nhttps://github.com/Lemillion24/blast" }],
    ["skills", { text: "sécurité   pentest en CTF, YARA, surveillance réseau, forensic\nsystèmes   Linux (Arch), Active Directory, GPO, Docker\nlangages   Python, Go, TypeScript, JavaScript, PHP, C++, GDScript\nweb        FastAPI, React, PostgreSQL, SQLite" }],
    ["projets", { text: "Ouverture des réalisations.", run: go("realisations") }],
    ["jeux", { text: "Ouverture des jeux.", run: go("jeux") }],
    ["parcours", { text: "Ouverture du parcours.", run: go("parcours") }],
    ["contact", { text: "harrissonbageya85@gmail.com\nhttps://github.com/Lemillion24" }],
    ["cv", { text: "Ouverture du CV.", run: () => { window.location.href = "CV-Harrison-Bageya.pdf"; } }],
    ["phare", { text: "Le phare change d'état. Tape exit pour le voir.", run: toggleLight }],
    ["exit", { text: "À bientôt.", run: () => dialog.close() }],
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

  // « cd projets/ », « cat cv.pdf », « Parcours » : on garde le mot utile, sans accent.
  const parse = (raw) => {
    const words = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/\s+/);
    const word = ["cd", "cat", "open"].includes(words[0]) && words[1] ? words[1] : words[0];
    return word.replace(/^\.?\//, "").replace(/\/$/, "").replace(/\.(md|txt|pdf)$/, "");
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const typed = input.value.trim();
    input.value = "";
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
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      cursor = Math.min(history.length, Math.max(0, cursor + (event.key === "ArrowUp" ? -1 : 1)));
      input.value = history[cursor] ?? "";
    } else if (event.key === "Tab" && !event.shiftKey && input.value) {
      // Complète seulement un début de commande : sinon Tab change de champ.
      const matches = [...commands.keys(), "clear"].filter((name) => name.startsWith(input.value.toLowerCase()));
      if (matches.length === 1 && matches[0] !== input.value) {
        event.preventDefault();
        input.value = matches[0];
      }
    }
  });

  const opener = $("ouvrir-terminal");
  opener.addEventListener("click", () => {
    dialog.showModal();
    input.focus();
  });
  $("fermer-terminal").addEventListener("click", () => dialog.close());
  opener.hidden = false;
})();
