document.addEventListener("DOMContentLoaded", () => {

  let triviaData = [];
  let deck = [];          // the filtered, shuffled questions being played
  let currentIndex = 0;
  let mode = "flash";     // "flash" or "mc"
  let right = 0;
  let answered = 0;
  let picks = new Map();  // question -> the choice that was clicked

  const $ = id => document.getElementById(id);
  const questionEl = $("question");
  const answerEl = $("flashcard-answer");
  const mcContainer = $("mc-options");
  const revealBtn = $("btn-reveal");
  const decadeSelect = $("decade");
  const categorySelect = $("category");

  async function loadTrivia() {
    try {
      const res = await fetch("trivia.json");
      if (!res.ok) throw new Error(res.status);
      triviaData = await res.json();
    } catch (err) {
      questionEl.textContent =
        "Couldn't load trivia.json. Check that it's in the same folder as index.html, that every question is separated by a comma, and that you're opening the GitHub Pages link rather than the file on your computer.";
      return;
    }
    fillSelect(decadeSelect, "decade");
    fillSelect(categorySelect, "category");
    buildDeck();
  }

  // Dropdowns are built from whatever is in trivia.json
  function fillSelect(select, key) {
    new Set(triviaData.map(q => q[key]).filter(Boolean)).forEach(value => {
      select.add(new Option(value, value));
    });
  }

  function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Filter, then shuffle, so nothing repeats until the deck runs out
  function buildDeck() {
    const decade = decadeSelect.value;
    const category = categorySelect.value;
    deck = shuffleArray(triviaData.filter(q =>
      (decade === "all" || q.decade === decade) &&
      (category === "all" || q.category === category)
    ));
    currentIndex = 0;
    renderCard();
  }

  function renderCard() {
    answerEl.classList.add("hidden");
    mcContainer.classList.add("hidden");
    mcContainer.innerHTML = "";
    revealBtn.classList.add("hidden");
    renderScore();

    if (!deck.length) {
      $("tag").textContent = "";
      $("progress").textContent = "";
      questionEl.textContent = "No questions match your filters.";
      return;
    }

    const item = deck[currentIndex];
    document.body.dataset.decade = item.decade.slice(0, 5);
    $("tag").textContent = `${item.decade} · ${item.category}`;
    questionEl.textContent = item.question;
    answerEl.textContent = item.answer;
    $("progress").textContent = `Question ${currentIndex + 1} of ${deck.length}`;

    if (mode === "flash") revealBtn.classList.remove("hidden");
    else renderChoices(item);
  }

  function renderChoices(item) {
    mcContainer.classList.remove("hidden");
    shuffleArray(item.choices).forEach(choice => {
      const btn = document.createElement("button");
      btn.className = "mc-option";
      btn.textContent = choice;
      btn.addEventListener("click", () => {
        picks.set(item, choice);
        answered++;
        if (choice === item.answer) right++;
        markChoices(item);
        renderScore();
      });
      mcContainer.appendChild(btn);
    });
    if (picks.has(item)) markChoices(item);
  }

  // Lock the card, show the right answer, and flag a wrong pick
  function markChoices(item) {
    mcContainer.querySelectorAll("button").forEach(btn => {
      btn.disabled = true;
      if (btn.textContent === item.answer) btn.classList.add("correct");
      else if (btn.textContent === picks.get(item)) btn.classList.add("incorrect");
    });
  }

  function renderScore() {
    const show = mode === "mc";
    $("score").classList.toggle("hidden", !show);
    $("btn-reset").classList.toggle("hidden", !show || !answered);
    $("score").textContent = `Score: ${right} of ${answered}`;
  }

  function step(by) {
    if (!deck.length) return;
    currentIndex = (currentIndex + by + deck.length) % deck.length;
    renderCard();
  }

  function setMode(next) {
    mode = next;
    $("mode-flash").classList.toggle("active", mode === "flash");
    $("mode-mc").classList.toggle("active", mode === "mc");
    renderCard();
  }

  revealBtn.addEventListener("click", () => {
    answerEl.classList.remove("hidden");
    revealBtn.classList.add("hidden");
  });
  $("btn-next").addEventListener("click", () => step(1));
  $("btn-prev").addEventListener("click", () => step(-1));
  $("btn-shuffle").addEventListener("click", buildDeck);
  $("btn-reset").addEventListener("click", () => {
    right = answered = 0;
    picks.clear();
    renderCard();
  });
  $("mode-flash").addEventListener("click", () => setMode("flash"));
  $("mode-mc").addEventListener("click", () => setMode("mc"));
  decadeSelect.addEventListener("change", buildDeck);
  categorySelect.addEventListener("change", buildDeck);

  loadTrivia();

  // Saves the game on the device so it plays offline
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(async () => {
      await navigator.serviceWorker.ready;
      $("offline").textContent = "Ready offline ✓";
    }).catch(() => {});
  }
});
