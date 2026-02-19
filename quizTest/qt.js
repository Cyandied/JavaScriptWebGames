let bosses = ["Science", "Music", "Animals", "Gaming"];

shuffle(bosses);

const bossImgWrap = document.getElementById("boss-img-wrap");
const bossImg = document.getElementById("boss-img");
const bossHealth = document.getElementById("boss-health");
const bossName = document.getElementById("boss-name");
var boss;

const playerImgWrap = document.getElementById("player-img-wrap");
const playerImg = document.getElementById("player-img");
const playerHealth = document.getElementById("player-health");
const abilityHealingQuestion = document.getElementById("healing-question");
const abilitySpecialQuestion = document.getElementById("special-question");
var player;

const quizDisplay = document.getElementById("quiz-display");
const quizCount = document.getElementById("question-count");
var currentQuestionText;
var currentAnswerObjects;

var roundCount = 0;
var bossnum = -1;
var questionsInRound;

var usingHealingQuestion;
var usingSpecialQuestion;

getBossData("Science").then((bossObj) => {
    setBoss(bossObj);
    player = new Player("Default", playerImg);
    setReaction(player, "n");
    updateAbilityButtons();
});

async function getBossData(name) {
    const start = document.URL.split("/").slice(0,-1).join("/");
    const url = start + "/Bosses/" + name + "/data.json";
    try {
        const res = await fetch(url);
        if (!res.ok) {
            throw new Error("Woops");
        }
        const result = await res.json();
        return new Boss(result, bossImg);
    } catch (err) {
        console.log(err.message);
    }
}

function setBoss(newBoss, tutorial = false) {
    boss = newBoss;
    bossName.innerHTML = boss.displayName;
    setReaction(boss, "n");
    const allBossQuestions = boss.questions;
    if (!tutorial) {
        shuffle(allBossQuestions);
    }
    questionsInRound = allBossQuestions.slice(0,6);
    displayQuestion(questionsInRound[roundCount]);
    resetQuestionProgress();
}

function setReaction(target, react) {
    target.imgObj.src = target.reactions[react];
    target.imgObj.classList.add("hop");
    setTimeout(() => {
        target.imgObj.classList.remove("hop");
    }, 100)
}

function setTempReation(target, react) {
    setReaction(target, react);
    setTimeout(setReaction, 1000, target, "n")
}

function showResultInText(res) {
    if (res) {
        currentQuestionText.classList.add("correct");
        currentQuestionText.innerHTML = "KORREKT!"
    } else {
        currentQuestionText.classList.add("wrong");
        currentQuestionText.innerHTML = "FORKERT!"
    }
    setTimeout(() => {
        currentQuestionText.classList.remove("correct");
        currentQuestionText.classList.remove("wrong");
    }, 1000)
}

function displayQuestion(question) {
    quizDisplay.innerHTML = "";
    currentQuestionText = document.createElement("h3");
    currentQuestionText.innerHTML = question.question;
    quizDisplay.appendChild(currentQuestionText);
    if (question.type === "multi") {
        currentAnswerObjects = makeMultiAnswerList(question.correctAnswer, question.wrongAnswers);
    } else if (question.type === "tf") {
        currentAnswerObjects = makeTrueFalseList(question.correctAnswer)
    }
    currentAnswerObjects.forEach(an => {
        quizDisplay.appendChild(an);
    })
}

function makeMultiAnswerList(canswer, wanswers) {
    const answers = [];
    answers.push(makeCorrectAnswerButton(canswer));
    wanswers.forEach(wa => {
        answers.push(makeWrongAnswerButton(wa))
    });
    shuffle(answers);
    return answers;
}

function makeTrueFalseList(correctBool) {
    if (correctBool) {
        return [makeCorrectAnswerButton("Sandt"), makeWrongAnswerButton("Falsk")];
    }
    return [makeWrongAnswerButton("Sandt"), makeCorrectAnswerButton("Falsk")];
}

function makeCorrectAnswerButton(text) {
    const btn = document.createElement("button");
    btn.classList.add("answer");
    btn.innerHTML = text;
    const key = true;
    btn.addEventListener("click", e => {
        submitAnswer(key);
    })
    return btn;
}

function makeWrongAnswerButton(text) {
    const btn = document.createElement("button");
    btn.classList.add("answer");
    btn.innerHTML = text;
    const key = false;
    btn.addEventListener("click", e => {
        submitAnswer(key);
    })
    return btn;
}

function updateQuestionProgress(bool) {
    var type;
    if(bool) {
        type = "c"
    } else {
        type = "w"
    }
    const span = document.createElement("span");
    span.classList.add(type);
    span.innerHTML = "●";
    quizCount.appendChild(span);
}

function resetQuestionProgress() {
    quizCount.innerHTML = "";
}

function submitAnswer(bool) {
    showResultInText(bool);
    currentAnswerObjects.forEach(answer => {
        answer.classList.add("hidden");
    })
    if (usingHealingQuestion) {
        player.usedHealingQuestion = true;
    }
    if (usingSpecialQuestion) {
        player.usedSpecial = true;
    }
    if (bool) {
        correctAnswer();
    } else {
        wrongAnswer();
    }
    setTimeout(nextQuestion, 1000);
    updateAbilityButtons();
}

function correctAnswer(){
    setTempReation(boss, "d");
    setTempReation(player, "v");
    doDamage(true);
    updateQuestionProgress(true);
}

function wrongAnswer(){
    setTempReation(boss, "v");
    setTempReation(player, "d");
    doDamage(false);
    updateQuestionProgress(false);
}

function doDamage(wasCorrect) {
    const dmg = questionsInRound[roundCount].dmg === 0 ? 0 : 10;
    if (wasCorrect && usingHealingQuestion) {
        player.removeHealth(-dmg);
    } else if (wasCorrect) {
        boss.removeHealth(usingSpecialQuestion ? dmg * 2 : dmg);
    } else {
        player.removeHealth(usingSpecialQuestion ? dmg * 2 : dmg);
    }
    usingHealingQuestion = false;
    usingSpecialQuestion = false;
}

abilityHealingQuestion.addEventListener("click", e => {
    toggleHealingQuestion();
})

abilitySpecialQuestion.addEventListener("click", e => {
    toggleSpecialQuestion();
})

function toggleHealingQuestion() {
    if (player.usedHealingQuestion) {
        return;
    }
    usingHealingQuestion = !usingHealingQuestion;
    usingSpecialQuestion = false;
    updateAbilityButtons()
}

function toggleSpecialQuestion() {
    if (player.usedSpecial) {
        return;
    }
    usingHealingQuestion = false;
    usingSpecialQuestion = !usingSpecialQuestion;
    updateAbilityButtons()
}

function updateAbilityButtons() {
    if (player.usedHealingQuestion) {
        abilityHealingQuestion.disabled = true;
    }
    if (player.usedSpecial) {
        abilitySpecialQuestion.disabled = true;
    }
    if (usingHealingQuestion) {
        abilityHealingQuestion.classList.add("active");
    } else {
        abilityHealingQuestion.classList.remove("active");
    }
    if (usingSpecialQuestion) {
        abilitySpecialQuestion.classList.add("active");
    } else {
        abilitySpecialQuestion.classList.remove("active");
    }
    updateQuizBackground();
}

function updateQuizBackground() {
    if (usingHealingQuestion) {
        quizDisplay.classList.add("healing-active");
    } else {
        quizDisplay.classList.remove("healing-active");
    }
    if (usingSpecialQuestion) {
        quizDisplay.classList.add("special-active");
    } else {
        quizDisplay.classList.remove("special-active");
    }
}

function nextQuestion() {
    checkStatus();
    if (roundCount + 1 >= questionsInRound.length) {
        resetPlayer();
        nextBoss();
        return;
    }
    roundCount++;
    displayQuestion(questionsInRound[roundCount]);
}

function resetPlayer() {
    player.usedHealingQuestion = false;
    player.usedSpecial = false;
}

function checkStatus() {
    if (boss.hp <= 0) {
        nextBoss();
        return;
    }
    if (player.hp <= 0) {
        defeat();
        return;
    }
}

function nextBoss() {
    if (bossnum + 1 >= bosses.length) {
        return;
    }
    if (bossnum === -1) {
        player.health = 50;
        player.removeHealth(0);
    }
    bossnum++;
    getBossData(bosses[bossnum]).then(bossObj => {
        setBoss(bossObj);
    })
}

function defeat() {
    return;
}

function win() {
    return;
}

function shuffle(array) {
  let currentIndex = array.length;

  // While there remain elements to shuffle...
  while (currentIndex != 0) {

    // Pick a remaining element...
    let randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }
}

function getLineString(len) {
    var str = "";
    return str.padEnd(len, ".");
}

class Boss {
    name;
    displayName;
    questions;
    reactions;
    path;
    imgObj;
    hp;

    constructor(json, imgObj) {
        this.name = json["name"];
        this.displayName = json["displayname"];
        this.path = "Bosses/"+this.name+"/"
        this.reactions = {
            "n":this.path + "n.png",
            "v":this.path + "v.png",
            "d":this.path + "d.png",
            "vb":this.path + "vb.png",
            "db":this.path + "db.png",
        }
        this.hp = json["health"];
        const questions = [];
        json["questions"].forEach(q => {
            questions.push(new Question(q));
        });
        this.questions = questions;
        this.imgObj = imgObj;
        this.removeHealth(0)
    }

    removeHealth(newhp) {
        this.hp -= newhp;
        var rest = 50 - this.hp;
        var span = document.createElement("span");
        span.innerHTML = getLineString(rest);
        bossHealth.innerHTML = getLineString(this.hp);
        bossHealth.appendChild(span);
    }
}

class Player {
    name;
    reactions;
    hp = 50;
    usedHealingQuestion = false;
    usedSpecial = false;
    path;
    imgObj;

    constructor(name, imgObj) {
        this.name = name;
        this.path = "Players/"+this.name+"/"
        this.reactions = {
            "n":this.path + "n.png",
            "v":this.path + "v.png",
            "d":this.path + "d.png",
            "vb":this.path + "vb.png",
            "db":this.path + "db.png",
        }
        this.imgObj = imgObj;
        this.removeHealth(0);
    }

    removeHealth(newhp) {
        this.hp -= newhp;
        if (this.hp > 50) {
            this.hp = 50;
        }
        var rest = 50 - this.hp;
        var span = document.createElement("span");
        span.innerHTML = getLineString(rest);
        playerHealth.innerHTML = getLineString(this.hp);
        playerHealth.appendChild(span);
    }
}

class Question {
    type;
    question;
    correctAnswer;
    wrongAnswers;
    dmg;

    constructor(json) {
        this.type = json["type"];
        this.question = json["question"];
        this.correctAnswer = json["canswer"];
        this.dmg = json["dmg"];
        if (this.type === "multi"){
            this.wrongAnswers = json["wanswers"];
        }
    }
}