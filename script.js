const card = document.querySelector('.card');
const wordDisplayFront = document.getElementById('word-display-front');
const wordDisplayBack = document.getElementById('word-display-back');
const nextBtn = document.getElementById('next-btn');

const pageTitle = document.getElementById('page-title');
const langBtnDe = document.getElementById('lang-de');
const langBtnPl = document.getElementById('lang-pl');

const counterDisplay = document.getElementById('counter-display');
const restartBtn = document.getElementById('restart-btn');
const correctBtn = document.getElementById('correct-btn');

const translations = {
    de: {
        title: "Deutsch-Polnisch Karteikarten",
        nextButton: "Nächste Karte",
        restartButton: "Neustarten",
        correctButton: "Richtig gewusst",
        correctText: "Richtig",
        ofText: "von",
        doneFront: "Fertig!",
        doneBack: "Super gemacht!"
    },
    pl: {
        title: "Niemiecko-Polskie Fiszki",
        nextButton: "Następna Karta",
        restartButton: "Zacznij od nowa",
        correctButton: "Dobrze wiedziałem",
        correctText: "Poprawnie",
        ofText: "z",
        doneFront: "Koniec!",
        doneBack: "Świetnie!"
    }
};

let currentLang = 'de';
let vokabeln = [];
let currentWordIndex = 0;
let correctCount = 0;

function setLanguage(lang) {
    currentLang = lang;
    pageTitle.textContent = translations[lang].title;
    nextBtn.textContent = translations[lang].nextButton;
    restartBtn.textContent = translations[lang].restartButton;
    correctBtn.textContent = translations[lang].correctButton;
    updateCounter();

    if (lang === 'de') {
        langBtnDe.classList.add('active');
        langBtnPl.classList.remove('active');
    } else {
        langBtnPl.classList.add('active');
        langBtnDe.classList.remove('active');
    }
}

langBtnDe.addEventListener('click', () => setLanguage('de'));
langBtnPl.addEventListener('click', () => setLanguage('pl'));

async function loadVocabulary() {
    try {
        const response = await fetch('vokabeln.csv');
        const daten = await response.text();
        const zeilen = daten.trim().split('\n');

        zeilen.shift();

        vokabeln = zeilen
            .filter(zeile => zeile.trim() !== '')
            .map(zeile => {
                const werte = zeile.split(';');
                return { deutsch: werte[0].trim(), polnisch: werte[1].trim() };
            });

        shuffleVocabulary();

        if (vokabeln.length === 0) {
            wordDisplayFront.textContent = "Keine Vokabeln gefunden!";
            return;
        }

        startGame();
    } catch (error) {
        console.error("Fehler beim Laden der Vokabeln:", error);
        wordDisplayFront.textContent = "Fehler!";
    }
}

function shuffleVocabulary() {
    for (let i = vokabeln.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [vokabeln[i], vokabeln[j]] = [vokabeln[j], vokabeln[i]];
    }
}

function startGame() {
    currentWordIndex = 0;
    correctCount = 0;

    shuffleVocabulary();

    updateCounter();
    card.addEventListener('click', flipCard);
    displayNextWord();
}

function displayNextWord() {
    if (currentWordIndex >= vokabeln.length) {
        wordDisplayFront.textContent = translations[currentLang].doneFront;
        wordDisplayBack.textContent = translations[currentLang].doneBack;
        card.removeEventListener('click', flipCard);
        return;
    }

    card.classList.remove('is-flipped');

    setTimeout(() => {
        const aktuelleVokabel = vokabeln[currentWordIndex];
        wordDisplayFront.textContent = aktuelleVokabel.deutsch;
        wordDisplayBack.textContent = aktuelleVokabel.polnisch;
    }, 250);
}

function flipCard() {
    card.classList.toggle('is-flipped');
}

function markCorrect() {
    correctCount++;
    nextWord();
}

function nextWord() {
    currentWordIndex++;
    updateCounter();
    displayNextWord();
}

function updateCounter() {
    counterDisplay.textContent = `${translations[currentLang].correctText}: ${correctCount} ${translations[currentLang].ofText} ${vokabeln.length}`;
}

card.addEventListener('click', flipCard);
nextBtn.addEventListener('click', nextWord);
restartBtn.addEventListener('click', startGame);
correctBtn.addEventListener('click', markCorrect);

loadVocabulary();
setLanguage('de');
