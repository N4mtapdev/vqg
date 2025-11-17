const hangmanImage = document.querySelector(".hangman-box img");
const wordDisplay = document.querySelector(".word-display");
const guessesText = document.querySelector(".guesses-text b");
const keyboardDiv = document.querySelector(".keyboard");
const gameModal = document.querySelector(".game-modal");
const playAgainBtn = document.querySelector(".play-again");

let currentWord, correctLetters, wrongGuessCount, timer, currentImage;
const maxGuesses = 6;

const removeDiacritics = (str) => str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");

const resetGame = () => {
    clearInterval(timer);
    correctLetters = [];
    wrongGuessCount = 0;
    hangmanImage.src = `images/hangman-${wrongGuessCount}.svg`;
    guessesText.innerText = `${wrongGuessCount} / ${maxGuesses}`;
    keyboardDiv.querySelectorAll("button").forEach(btn => btn.disabled = false);
    wordDisplay.innerHTML = currentWord.split("").map(ch =>
        ch === " " ? `<li class="space"></li>` : `<li class="letter"></li>`
    ).join("");
    gameModal.classList.remove("show");
    startTimer();
    adjustAllSizes();
    updateHintImage();
};

const getRandomWord = () => {
    const { word, hint, image } = wordList[Math.floor(Math.random() * wordList.length)];
    currentWord = word.toLowerCase();
    currentImage = image;
    console.log(word,"|",image);
    document.querySelector(".hint-text b").innerText = hint;
    resetGame();
};

function updateHintImage() {
    let hintBox = document.querySelector(".hint-image-box .hint-placeholder");
    if (!hintBox) return;
    hintBox.innerHTML = currentImage ?
        `<img src="${currentImage}" alt="Hình gợi ý">` :
        `<p style="font-size:0.85rem; color:#777;">Không có hình gợi ý</p>`;
}

const gameOver = (isVictory) => {
    clearInterval(timer);
    setTimeout(() => {
        const modalText = isVictory ? `Bạn đã đoán đúng:` : `Từ đúng là:`;
        gameModal.querySelector("img").src = `images/${isVictory ? "victory" : "lost"}.gif`;
        gameModal.querySelector("h4").innerText = isVictory ? "Chiến thắng!" : "Thua rồi!";
        gameModal.querySelector("p").innerHTML = `${modalText} <b>${currentWord}</b>`;
        gameModal.classList.add("show");
        adjustAllSizes();
    }, 300);
};

function startTimer() {
    const timerText = document.querySelector(".timer b");
    let time = currentWord.length <= 5 ? 20 : currentWord.length <= 10 ? 30 : 45;
    timerText.innerText = `${time}s`;
    
    timer = setInterval(() => {
        time--;
        timerText.innerText = `${time}s`;
        if (time <= 0) {
            clearInterval(timer);
            gameOver(false);
        }
    }, 1000);
}

const initGame = (button, clickedLetter) => {
    const cleanWord = removeDiacritics(currentWord);
    const cleanLetter = removeDiacritics(clickedLetter);
    
    if (cleanWord.includes(cleanLetter)) {
        [...currentWord].forEach((letter, index) => {
            if (removeDiacritics(letter) === cleanLetter) {
                correctLetters.push(letter);
                const li = wordDisplay.querySelectorAll("li")[index];
                li.innerText = letter;
                li.classList.add("guessed");
            }
        });
    } else {
        wrongGuessCount++;
        hangmanImage.src = `assets/svg/hangman-${wrongGuessCount}.svg`;
    }
    
    button.disabled = true;
    guessesText.innerText = `${wrongGuessCount} / ${maxGuesses}`;
    adjustAllSizes();
    
    if (wrongGuessCount === maxGuesses) return gameOver(false);
    const revealed = wordDisplay.querySelectorAll(".guessed").length;
    const totalLetters = [...currentWord].filter(ch => ch !== " ").length;
    if (revealed === totalLetters) return gameOver(true);
};

const vietnameseLetters = [
    "A", "Ă", "Â", "B", "C", "D", "Đ", "E", "Ê", "G", "H", "I", "K", "L", "M", "N",
    "O", "Ô", "Ơ", "P", "Q", "R", "S", "T", "U", "Ư", "V", "X", "Y"
];

keyboardDiv.innerHTML = "";
vietnameseLetters.forEach(letter => {
    const button = document.createElement("button");
    button.innerText = letter;
    keyboardDiv.appendChild(button);
    button.addEventListener("click", e => initGame(e.target, letter.toLowerCase()));
});

function adjustAllSizes() {
    const container = document.querySelector(".container");
    const modal = document.querySelector(".game-modal .content");
    const letters = currentWord.replace(/\s/g, "").length;
    
    let fontSize = 2.8;
    if (letters > 21) fontSize = 1.0;
    else if (letters > 15) fontSize = 1.4;
    else if (letters > 10) fontSize = 1.8;
    else if (letters > 6) fontSize = 2.2;
    wordDisplay.style.fontSize = `${fontSize}rem`;
    
    container.style.width = "auto";
    container.style.height = "auto";
    
    if (modal) {
        modal.style.width = "fit-content";
        modal.style.height = "fit-content";
        modal.style.maxWidth = "10vw";
    }
}

getRandomWord();
playAgainBtn.addEventListener("click", getRandomWord);
