let questions = [];
let timerInterval = null;

async function loadQuiz() {
  const response = await fetch('data/questions2.json');
  questions = await response.json();
  const form = document.getElementById('quiz-form');

  questions.forEach((q, index) => {
    const div = document.createElement('div');
    div.className = 'question';
    div.id = q.id;

    div.innerHTML = `
      <p><strong>Pytanie ${index + 1}:</strong> ${q.question}</p>
      ${Object.entries(q.options).map(([key, value]) => `
        <div class="option-line">
          <input type="radio" name="${q.id}" value="${key}" id="${q.id}_${key}" />
          <label for="${q.id}_${key}">${key}) ${value}</label>
        </div>
      `).join('')}
      <p class="feedback" id="fb_${q.id}"></p>
    `;

    form.appendChild(div);
  });

  // Renderuj LaTeX po dodaniu wszystkich pytań
  if (window.MathJax) {
    MathJax.typesetPromise();
  }

  startTimer(questions.length * 2 * 60); // 2 minuty na pytanie

  document.getElementById('send-button').disabled = false;
}

function calculateScore(questions) {
  let score = 0;
  questions.forEach(q => {
    const selected = document.querySelector(`input[name="${q.id}"]:checked`);
    if (selected && selected.value === q.correct) {
      score++;
    }
  });
  return score;
}

function ocenaZaWynik(score, total) {
  const procent = (score / total) * 100;

  if (procent === 100) return "6";
  if (procent >= 95) return "5";
  if (procent >= 85) return "4";
  if (procent >= 70) return "3";
  if (procent >= 50) return "2";
  return "1";
}

function submitQuiz() {
  clearInterval(timerInterval);
  document.getElementById('send-button').disabled = true;

  const score = calculateScore(questions);
  const ocena = ocenaZaWynik(score, questions.length);

  questions.forEach(q => {
    const selected = document.querySelector(`input[name="${q.id}"]:checked`);
    const feedback = document.getElementById(`fb_${q.id}`);
    if (selected && selected.value === q.correct) {
      feedback.textContent = "✅ Dobra odpowiedź!";
      feedback.className = "correct";
    } else {
      feedback.textContent = "❌ Zła odpowiedź.";
      feedback.className = "incorrect";
    }
  });

  const result = document.getElementById('result');
  result.textContent = `Twój wynik: ${score} / ${questions.length} 🧠 Ocena: ${ocena}`;
  result.scrollIntoView({ behavior: 'smooth' });
}

function startTimer(seconds) {
  const timeDisplay = document.getElementById("time-left");
  let remaining = seconds;

  timerInterval = setInterval(() => {
    const min = Math.floor(remaining / 60);
    const sec = remaining % 60;
    timeDisplay.textContent = `Czas: ${min}:${sec.toString().padStart(2, '0')}`;
    remaining--;

    if (remaining < 0) {
      clearInterval(timerInterval);
      alert("⏰ Czas minął! Quiz został zakończony.");
      submitQuiz();
    }
  }, 1000);
}

loadQuiz();
