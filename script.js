// Set this when you have chosen the puzzle password.
// This client-side gate is for a playful puzzle experience, not private data.
const PUZZLE_PASSWORD = "";

const nameScreen = document.querySelector("#name-screen");
const passwordScreen = document.querySelector("#password-screen");
const nameForm = document.querySelector("#name-form");
const nameInput = document.querySelector("#name-input");
const nameFeedback = document.querySelector("#name-feedback");
const passwordForm = document.querySelector("#password-form");
const passwordInput = document.querySelector("#password-input");
const passwordFeedback = document.querySelector("#password-feedback");
const lavenderTransition = document.querySelector("#lavender-transition");
const lavenderGarden = document.querySelector("#lavender-garden");
let transitionTimers = [];

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function growRandomLavender() {
  const palettes = [
    ["#f3ddff", "#bd82e2", "#603581"],
    ["#f7e1ff", "#a968d0", "#542c7d"],
    ["#ead0ff", "#c18be8", "#704397"],
    ["#ffe7fa", "#ad77d2", "#5d347f"]
  ];
  const edges = ["from-bottom", "from-top", "from-left", "from-right"];
  lavenderGarden.replaceChildren();

  for (let index = 0; index < 20; index += 1) {
    const edge = edges[index % edges.length];
    const stem = document.createElement("div");
    const length = edge === "from-left" || edge === "from-right"
      ? `${Math.round(randomBetween(58, 105))}vw`
      : `${Math.round(randomBetween(70, 118))}vh`;
    const tilt = edge === "from-left"
      ? randomBetween(68, 103)
      : edge === "from-right"
        ? randomBetween(-103, -68)
        : edge === "from-top"
          ? randomBetween(-15, 15)
          : randomBetween(-22, 22);
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    const floretCount = Math.round(randomBetween(11, 15));
    const position = edge === "from-left" || edge === "from-right"
      ? `${randomBetween(2, 100).toFixed(1)}%`
      : `${randomBetween(1, 99).toFixed(1)}%`;

    stem.className = `lavender-stem ${edge}`;
    stem.style.setProperty("--sprig-length", length);
    stem.style.setProperty("--sprig-position", position);
    stem.style.setProperty("--sprig-tilt", `${tilt.toFixed(1)}deg`);
    stem.style.setProperty("--sprig-delay", `${randomBetween(0, 0.22).toFixed(2)}s`);
    stem.style.setProperty("--lavender-light", palette[0]);
    stem.style.setProperty("--lavender-mid", palette[1]);
    stem.style.setProperty("--lavender-dark", palette[2]);
    stem.style.zIndex = String(Math.round(randomBetween(1, 8)));

    for (let floretIndex = 0; floretIndex < floretCount; floretIndex += 1) {
      const floret = document.createElement("i");
      const clusterLevel = Math.floor(Math.max(0, floretIndex - 1) / 2);
      floret.style.top = floretIndex === 0 ? "0.5%" : `${(5 + clusterLevel * 4.1 + randomBetween(-.7, .7)).toFixed(1)}%`;
      floret.style.setProperty("--floret-delay", `${randomBetween(.18, .48).toFixed(2)}s`);
      floret.style.setProperty("--floret-width", `${Math.round(randomBetween(14, 21))}px`);
      floret.style.setProperty("--floret-height", `${Math.round(randomBetween(21, 30))}px`);
      stem.append(floret);
    }
    lavenderGarden.append(stem);
  }
}

function transitionTo(screen) {
  transitionTimers.forEach(window.clearTimeout);
  transitionTimers = [];
  growRandomLavender();
  lavenderTransition.classList.remove("playing");
  void lavenderTransition.offsetWidth;
  lavenderTransition.classList.add("playing");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const swapDelay = reducedMotion ? 20 : 680;
  const finishDelay = reducedMotion ? 50 : 1800;
  transitionTimers.push(window.setTimeout(() => {
    const goingToPassword = screen === passwordScreen;
    nameScreen.hidden = goingToPassword;
    nameScreen.classList.toggle("active", !goingToPassword);
    passwordScreen.hidden = !goingToPassword;
    passwordScreen.classList.toggle("active", goingToPassword);
    document.querySelector('meta[name="theme-color"]').content = goingToPassword ? "#d5bd91" : "#050505";
  }, swapDelay));
  transitionTimers.push(window.setTimeout(() => {
    lavenderTransition.classList.remove("playing");
    (screen === passwordScreen ? passwordInput : nameInput).focus();
  }, finishDelay));
}

nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const normalizedName = nameInput.value.normalize("NFKC").trim().toLocaleLowerCase().replace(/[\s.'’_-]+/g, "");
  if (normalizedName === "amani") {
    nameFeedback.textContent = "";
    transitionTo(passwordScreen);
  } else {
    nameFeedback.textContent = "That name doesn’t open this page. Try again.";
    nameInput.select();
  }
});

passwordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!PUZZLE_PASSWORD) {
    passwordFeedback.textContent = "The password clue is still being prepared. Check back soon.";
    return;
  }
  if (passwordInput.value === PUZZLE_PASSWORD) {
    passwordFeedback.textContent = "That’s it. The next clue is on its way.";
    passwordInput.disabled = true;
    passwordForm.querySelector("button").disabled = true;
  } else {
    passwordFeedback.textContent = "Not quite. Give it another try.";
    passwordInput.select();
  }
});

document.querySelector("#back-button").addEventListener("click", () => transitionTo(nameScreen));
