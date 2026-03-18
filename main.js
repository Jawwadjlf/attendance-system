let rolls = [];
let index = 0;

function startAttendance() {
  const fileInput = document.getElementById("fileInput");
  const file = fileInput.files[0];

  if (!file) {
    alert("Upload rolls.txt first");
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    rolls = e.target.result.split("\n").map(r => r.trim()).filter(Boolean);
    index = 0;
    callNext();
  };
  reader.readAsText(file);
}

function callNext() {
  if (index >= rolls.length) {
    alert("Attendance Complete");
    return;
  }

  const roll = rolls[index];
  speak(roll);

  listen((response) => {
    const li = document.createElement("li");
    li.textContent = roll + " - " + (response ? "Present" : "Absent");
    document.getElementById("list").appendChild(li);

    index++;
    setTimeout(callNext, 1000);
  });
}

function speak(text) {
  const utter = new SpeechSynthesisUtterance(text);
  speechSynthesis.speak(utter);
}

function listen(callback) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.start();

  let responded = false;

  recognition.onresult = function(event) {
    const text = event.results[0][0].transcript.toLowerCase();
    responded = text.includes("present") || text.includes("yes");
    recognition.stop();
    callback(responded);
  };

  setTimeout(() => {
    if (!responded) {
      recognition.stop();
      callback(false);
    }
  }, 3000);
}
