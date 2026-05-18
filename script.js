const title = document.getElementById("title");
const story = document.getElementById("story");
const choices = document.getElementById("choices");
const sanityText = document.getElementById("sanity");
const mirrorTrustText = document.getElementById("mirrorTrust");
const statusMessage = document.getElementById("statusMessage");
const jumpScareOverlay = document.getElementById("jumpScareOverlay");
const jumpScareFace = document.getElementById("jumpScareFace");
const jumpScareText = document.getElementById("jumpScareText");
const jumpScareImage = document.getElementById("jumpScareImage");
const jumpScareAudio = document.getElementById("jumpScareAudio");
const sceneImage = document.getElementById("sceneImage");

function getRandomJumpScareThreshold() {
  return Math.floor(Math.random() * 16) + 55;
}

function getRandomJumpScareType() {
  const types = ["face", "text", "void"];
  const randomIndex = Math.floor(Math.random() * types.length);
  return types[randomIndex];
}

const player = {
  sanity: 100,
  mirrorTrust: 0,
  jumpScareTriggered: false,
  jumpScareThreshold: getRandomJumpScareThreshold(),
  jumpScareType: getRandomJumpScareType(),
};

const scenes = {
  start: {
    title: "Utenfor huset",
    text: "Huset står stille i regnet. Ett av vinduene i andre etasje reflekterer deg... selv om du ikke står foran det.",
    image: "images/outside.png",
    options: [
      { text: "Gå inn i huset", next: "hallway" },
      { text: "Gå vekk", next: "leaveEnding" },
    ],
  },

  hallway: {
    title: "Gangen",
    text: "Et høyt speil henger på veggen. Refleksjonen din er forsinket med et halvt sekund. Den løfter sakte hånden og peker mot en dør.",
    image: "images/hallway.png",
    options: [
      {
        text: "Se på speilet",
        next: "mirrorLook",
        effect: () => {
          player.sanity -= 10;
          player.mirrorTrust += 10;
        },
      },
      {
        text: "Ignorer speilet og gå videre",
        next: "ignoreMirror",
        effect: () => {
          player.mirrorTrust -= 5;
        },
      },
      {
        text: "Forlat huset",
        next: "leaveEnding",
      },
    ],
  },

  mirrorLook: {
    title: "En hjelpsom refleksjon",
    text: "Refleksjonen din peker mot døren til venstre. Den smiler, men denne gangen... virker rådet faktisk nyttig.",
    image: "images/mirrorLook.png",
    options: [
      {
        text: "Følg speilets råd",
        next: "safeRoom",
        effect: () => {
          player.mirrorTrust += 15;
        },
      },
      {
        text: "Gjør det motsatte",
        next: "darkRoom",
        effect: () => {
          player.mirrorTrust -= 10;
        },
      },
    ],
  },

  ignoreMirror: {
    title: "Du ser bort",
    text: "Du går forbi speilet. Et øyeblikk hører du fottrinn bak deg som ikke passer med dine egne.",
    image: "images/ignoreMirror.png",
    options: [
      {
        text: "Snu deg",
        next: "mirrorLook",
        effect: () => {
          player.sanity -= 5;
        },
      },
      {
        text: "Fortsett videre",
        next: "darkRoom",
      },
    ],
  },

  safeRoom: {
    title: "Det stille rommet",
    text: "Rommet er tomt bortsett fra en stol og en sprukket bilderamme. Ingenting angriper deg. Kanskje speilet fortalte sannheten.",
    image: "images/safeRoom.png",
    options: [
      {
        text: "Stol på speilet igjen og gå opp",
        next: "upstairsHall",
        effect: () => {
          player.mirrorTrust += 10;
        },
      },
      {
        text: "Slutt å stole på det og gå opp likevel",
        next: "upstairsHall",
        effect: () => {
          player.mirrorTrust -= 10;
        },
      },
    ],
  },

  darkRoom: {
    title: "Feil dør",
    text: "Rommet er nesten helt mørkt. I hjørnet ser du deg selv stå der allerede.",
    image: "images/darkRoom.png",
    options: [
      {
        text: "Rygg sakte unna og gå opp",
        next: "upstairsHall",
        effect: () => {
          player.sanity -= 15;
          triggerFlash();
        },
      },
      {
        text: "Gå nærmere",
        next: "upstairsHall",
        effect: () => {
          player.sanity -= 25;
          player.mirrorTrust += 10;
          triggerFlash();
        },
      },
    ],
  },

  upstairsHall: {
    title: "Andre etasje",
    text: "Trappen virker lengre enn den burde være. Oppe er veggene dekket av speil med hvite laken over. Bare ett speil er blottlagt, og refleksjonen din der inne puster ikke.",
    image: "images/upstairsHall.png",
    options: [
      { text: "Gå inn på badet", next: "bathroom" },
      { text: "Gå inn på soverommet", next: "bedroom" },
      {
        text: "Dra lakenet av et av speilene",
        next: "coveredMirror",
        effect: () => {
          player.sanity -= 10;
        },
      },
    ],
  },

  bathroom: {
    title: "Badet",
    text: "Vann drypper i vasken, men hver dråpe stiger oppover i stedet for å falle. I speilet over vasken ser du deg selv stå med ryggen til.",
    image: "images/bathroom.png",
    options: [
      {
        text: "Se nærmere i speilet",
        next: "basementEntrance",
        effect: () => {
          player.sanity -= 20;
          player.mirrorTrust += 5;
          triggerFlash();
        },
      },
      {
        text: "Forlat badet raskt",
        next: "basementEntrance",
        effect: () => {
          player.sanity -= 5;
        },
      },
    ],
  },

  bedroom: {
    title: "Soverommet",
    text: "Soverommet er ryddig, nesten urørt. På sminkebordet viser et lite speil døren bak deg vidåpen, selv om den egentlig er lukket.",
    image: "images/bedroom.png",
    options: [
      {
        text: "Stol på speilet og snu deg",
        next: "basementEntrance",
        effect: () => {
          player.mirrorTrust += 15;
          player.sanity -= 5;
        },
      },
      {
        text: "Ignorer det og let gjennom rommet",
        next: "basementEntrance",
        effect: () => {
          player.mirrorTrust -= 10;
        },
      },
      {
        text: "Knus speilet",
        next: "basementEntrance",
        effect: () => {
          player.mirrorTrust -= 15;
          player.sanity -= 10;
          triggerFlash();
        },
      },
    ],
  },

  coveredMirror: {
    title: "Bak lakenet",
    text: "Stoffet er kaldt og fuktig. Når du drar det bort, stryker hånden din mot glass... og en annen hånd presser tilbake fra den andre siden. Speilet viser ikke ansiktet ditt, men noen som prøver å ha det på seg.",
    image: "images/coveredMirror.png",
    options: [
      {
        text: "Løp til trappen",
        next: "basementEntrance",
        effect: () => {
          player.sanity -= 15;
          triggerFlash();
        },
      },
      {
        text: "Fortsett å stirre",
        next: "basementEntrance",
        effect: () => {
          player.sanity -= 25;
          player.mirrorTrust += 10;
          triggerFlash();
        },
      },
    ],
  },

  basementEntrance: {
    title: "Kjellerdøren",
    text: "Nederst i huset finner du en tung dør laget av speilglass i stedet for tre. Refleksjonen din står helt stille. Den venter på at du skal velge først.",
    image: "images/basementEntrance.png",
    options: [
      {
        text: "Åpne speildøren",
        next: "finalChoice",
        effect: () => {
          player.sanity -= 10;
        },
      },
      {
        text: "Snakk til refleksjonen",
        next: "finalChoice",
        effect: () => {
          player.mirrorTrust += 10;
          player.sanity -= 10;
        },
      },
      {
        text: "Vend deg bort og gå frem i mørket",
        next: "finalChoice",
        effect: () => {
          player.mirrorTrust -= 10;
        },
      },
    ],
  },

  jumpScareScene: {
    title: "Noe brøt sammen",
    text: "",
    options: [{ text: "Fortsett", next: "finalChoice" }],
  },

  finalChoice: {
    title: "Den siste døren",
    text: "",
    options: [
      { text: "Følg speilets utgang", next: "checkEnding" },
      { text: "Ignorer speilet og gå fremover", next: "checkEnding" },
    ],
  },

  leaveEnding: {
    title: "Slutt",
    text: "Du forlater huset før det lærer for mye om deg. Du overlever, men hver refleksjon føles litt feil etterpå.",
    options: [{ text: "Start på nytt", next: "restart" }],
  },
};

function updateStats() {
  if (player.sanity < 0) player.sanity = 0;
  if (player.mirrorTrust < 0) player.mirrorTrust = 0;

  sanityText.textContent = player.sanity;
  mirrorTrustText.textContent = player.mirrorTrust;

  if (player.sanity <= 40) {
    statusMessage.textContent =
      "Tankene dine føles splittet. Virkeligheten blir vanskeligere å stole på.";
  } else if (player.mirrorTrust >= 30) {
    statusMessage.textContent = "Speilet føles merkelig betryggende.";
  } else if (player.mirrorTrust <= 5) {
    statusMessage.textContent = "Du holder avstand til speilet.";
  } else {
    statusMessage.textContent = "Huset følger med på valgene dine.";
  }
}

function triggerFlash() {
  document.body.classList.remove("flash");
  void document.body.offsetWidth;
  document.body.classList.add("flash");
}

function triggerShake() {
  document.body.classList.remove("screen-shake");
  void document.body.offsetWidth;
  document.body.classList.add("screen-shake");
}

function playJumpScareSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  const audioCtx = new AudioContextClass();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.type = "sawtooth";
  oscillator.frequency.setValueAtTime(180, audioCtx.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(
    900,
    audioCtx.currentTime + 0.15,
  );
  oscillator.frequency.exponentialRampToValueAtTime(
    120,
    audioCtx.currentTime + 0.45,
  );

  gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.5, audioCtx.currentTime + 0.03);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.start();
  oscillator.stop(audioCtx.currentTime + 0.5);
}

function showJumpScareOverlay() {
  jumpScareOverlay.className = "jump-scare-overlay";
  jumpScareFace.style.display = "block";
  jumpScareImage.classList.remove("hidden");

  if (player.jumpScareType === "face") {
    jumpScareOverlay.style.background =
      "radial-gradient(circle, rgba(255,0,0,0.95) 0%, rgba(30,0,0,0.98) 40%, rgba(0,0,0,1) 100%)";
    jumpScareImage.src = "images/face.png";
    jumpScareImage.alt = "Face jumpscare";
    jumpScareFace.textContent = "◉_◉";
    jumpScareText.textContent = "IKKE SE PÅ DEN";
  } else if (player.jumpScareType === "text") {
    jumpScareOverlay.style.background =
      "radial-gradient(circle, rgba(120,0,0,1) 0%, rgba(0,0,0,1) 100%)";
    jumpScareImage.src = "images/text.png";
    jumpScareImage.alt = "Text jumpscare";
    jumpScareFace.textContent = "X_X";
    jumpScareText.textContent = "DEN SER DEG";
  } else if (player.jumpScareType === "void") {
    jumpScareOverlay.style.background =
      "radial-gradient(circle, rgba(0,0,0,1) 0%, rgba(10,0,0,1) 55%, rgba(0,0,0,1) 100%)";
    jumpScareImage.src = "images/void.png";
    jumpScareImage.alt = "Void jumpscare";
    jumpScareFace.textContent = "";
    jumpScareFace.style.display = "none";
    jumpScareText.textContent = "NOE ER FEIL";
  }

  jumpScareImage.onerror = () => {
    jumpScareImage.classList.add("hidden");
  };

  triggerFlash();
  triggerShake();
  playRealJumpScareSound();
  jumpScareOverlay.classList.remove("hidden");

  setTimeout(() => {
    jumpScareOverlay.classList.add("hidden");
  }, 900);
}

function resetGame() {
  player.sanity = 100;
  player.mirrorTrust = 0;
  player.jumpScareTriggered = false;
  player.jumpScareThreshold = getRandomJumpScareThreshold();
  player.jumpScareType = getRandomJumpScareType();
  renderScene("start");
}

function goToScene(sceneName) {
  if (sceneName === "restart") {
    resetGame();
    return;
  }

  if (sceneName === "checkEnding") {
    checkEnding();
    return;
  }

  renderScene(sceneName);
}

function renderScene(sceneName) {
  if (
    player.sanity <= player.jumpScareThreshold &&
    !player.jumpScareTriggered &&
    sceneName !== "jumpScareScene"
  ) {
    player.jumpScareTriggered = true;
    showJumpScareOverlay();

    setTimeout(() => {
      renderActualScene("jumpScareScene");
    }, 950);

    return;
  }

  renderActualScene(sceneName);
}

function renderActualScene(sceneName) {
  const scene = scenes[sceneName];
  let sceneText = scene.text;
  title.textContent = scene.title;
  story.textContent = sceneText;
  choices.innerHTML = "";

  if (scene.image) {
    sceneImage.src = scene.image;
    sceneImage.alt = scene.title;
    sceneImage.classList.remove("hidden");
  } else {
    sceneImage.classList.add("hidden");
  }

  sceneImage.onerror = () => {
    sceneImage.classList.add("hidden");
  };

  if (sceneName === "jumpScareScene") {
    if (player.jumpScareType === "face") {
      sceneText =
        "Refleksjonen kaster seg plutselig frem. Ansiktet dens smeller mot innsiden av glasset før alt blir svart.";
    } else if (player.jumpScareType === "text") {
      sceneText =
        "Ordene dukker opp overalt rundt deg. På veggene. I speilet. Bak øynene dine. DEN SER DEG.";
    } else if (player.jumpScareType === "void") {
      sceneText =
        "I et øyeblikk forsvinner refleksjonen helt. Det som stirrer tilbake er ikke et ansikt, men et tomrom som kjenner deg igjen.";
    }
  }

  if (sceneName === "finalChoice") {
    if (player.mirrorTrust >= 40) {
      sceneText =
        "Innerst i korridoren peker refleksjonen rolig bak deg. Utgangen i speilet ser varm, trygg og sikker ut... nesten for trygg.";
    } else if (player.sanity <= 40) {
      sceneText =
        "Korridoren bøyer seg på måter som ikke gir mening. Speilet viser en utgang, men det gjør mørket foran deg også. Du er ikke lenger sikker på hva som er ekte.";
    } else {
      sceneText =
        "Innerst i korridoren viser speilet en utgang bak deg. Noe med den føles iscenesatt. Den virkelige gangen foran deg forsvinner inn i mørket.";
    }
  }

  title.textContent = scene.title;
  story.textContent = sceneText;
  choices.innerHTML = "";

  scene.options.forEach((option) => {
    const button = document.createElement("button");
    button.textContent = option.text;

    button.addEventListener("click", () => {
      if (option.effect) {
        option.effect();
        updateStats();
      }
      goToScene(option.next);
    });

    choices.appendChild(button);
  });

  updateStats();
}

function checkEnding() {
  if (player.sanity <= 40) {
    title.textContent = "Slutt: Mistet forstanden";
    story.textContent =
      "Du klarer ikke lenger å vite hvilken korridor som er ekte. Du fortsetter å gå til huset er det eneste som finnes igjen. Et sted bak deg hvisker refleksjonen at dette var ditt valg.";
  } else if (player.mirrorTrust >= 45) {
    title.textContent = "Slutt: Erstattet";
    story.textContent =
      "Du følger speilet én siste gang. Utgangen åpner seg... men bare for refleksjonen din. Den går ut i verden med ansiktet ditt. Du blir igjen bak glasset og prøver fortsatt å puste.";
  } else {
    title.textContent = "Slutt: Flukt";
    story.textContent =
      "Du slutter å stole på det som vil lede deg. Ved å velge usikkerhet framfor falsk trygghet finner du den virkelige veien ut. Når du ser tilbake på huset, er alle vinduene tomme.";
  }

  choices.innerHTML = "";

  const restartButton = document.createElement("button");
  restartButton.textContent = "Start på nytt";
  restartButton.addEventListener("click", resetGame);

  choices.appendChild(restartButton);
}

renderScene("start");
function playRealJumpScareSound() {
  if (!jumpScareAudio) return;

  jumpScareAudio.currentTime = 0;
  jumpScareAudio.volume = 1;

  jumpScareAudio.play().catch(() => {
    // fallback hvis nettleser blokkerer lyd
    playJumpScareSound();
  });
}
