const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
  alert(
    "Your browser does not support Speech Recognition. Try Chrome or Edge."
  );
} else {
  const recognition = new SpeechRecognition();
  const output = document.getElementById("output");
  const micBtn = document.getElementById("mic-btn");
  const micIcon = document.getElementById("mic-icon");

  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = "en-US";

  let listening = false;
  let audioContext, analyser, dataArray, source, animationId;

  async function startListening() {
    if (output.textContent.trim() === "Click the mic and start speaking...") {
      output.textContent = "";
    }
    recognition.start();
    micBtn.classList.add("listening");

    micIcon.style.opacity = "0";
    setTimeout(() => {
      micIcon.src = "assets/stop.png";
      micIcon.style.opacity = "1";
    }, 300);

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioContext = new AudioContext();
    analyser = audioContext.createAnalyser();
    source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);
    analyser.fftSize = 512;
    dataArray = new Uint8Array(analyser.frequencyBinCount);

    const animateMic = () => {
      analyser.getByteFrequencyData(dataArray);
      const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      const scale = 1 + (avg / 255) * 0.5;
      micBtn.style.setProperty("--mic-scale", scale.toFixed(2));
      micBtn.classList.add("voice-active");
      animationId = requestAnimationFrame(animateMic);
    };
    animateMic();

    listening = true;
  }

  function stopListening() {
    recognition.stop();
    micBtn.classList.remove("listening", "voice-active");
    micBtn.style.setProperty("--mic-scale", 1);

    micIcon.style.opacity = "0";
    setTimeout(() => {
      micIcon.src = "assets/mic.png";
      micIcon.style.opacity = "1";
    }, 300);

    if (audioContext) {
      audioContext.close();
      cancelAnimationFrame(animationId);
    }F

    listening = false;
  }

  micBtn.addEventListener("click", () => {
    if (!listening) startListening();
    else stopListening();
  });

  recognition.onresult = (event) => {
    let transcript = "";
    for (let i = event.resultIndex; i < event.results.length; ++i) {
      transcript += event.results[i][0].transcript;
    }
    output.textContent = transcript;
  };

  recognition.onerror = (event) => console.error(event.error);
}
