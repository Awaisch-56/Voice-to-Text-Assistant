const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SpeechRecognition) {
  alert("Your browser does not support Speech Recognition. Try Chrome or Edge.");
} else {
  let recognition;
  const output = document.getElementById("output");
  const micBtn = document.getElementById("mic-btn");
  const micIcon = document.getElementById("mic-icon");

  let listening = false;
  let manuallyStopped = false;
  let audioContext, analyser, dataArray, source, animationId;

  async function startListening() {
    recognition = new SpeechRecognition();
    recognition.continuous = false; 
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        transcript += event.results[i][0].transcript;
      }
      output.textContent = transcript;
    };

    recognition.onerror = (event) => {
      console.error("Speech error:", event.error);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        stopListening(true); // force stop on permission error
      }
    };

    recognition.onend = () => {
      // Auto-restart if user didn’t stop manually
      if (!manuallyStopped) {
        console.log("Restarting speech recognition...");
        recognition.start();
      } else {
        console.log("Stopped manually");
        micBtn.classList.remove("listening", "voice-active");
        micBtn.style.setProperty("--mic-scale", 1);
        micIcon.style.opacity = "0";
        setTimeout(() => {
          micIcon.src = "assets/mic.png";
          micIcon.style.opacity = "1";
        }, 300);
      }
    };

    recognition.start();

    // Mic button UI updates
    micBtn.classList.add("listening");
    micIcon.style.opacity = "0";
    setTimeout(() => {
      micIcon.src = "assets/stop.png";
      micIcon.style.opacity = "1";
    }, 300);

    // Mic animation (audio visualization)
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
    manuallyStopped = false;
  }

  function stopListening(force = false) {
    manuallyStopped = true;

    if (recognition) recognition.stop();
    if (audioContext) audioContext.close();
    cancelAnimationFrame(animationId);

    listening = false;

    if (force) {
      micBtn.classList.remove("listening", "voice-active");
      micBtn.style.setProperty("--mic-scale", 1);
      micIcon.style.opacity = "0";
      setTimeout(() => {
        micIcon.src = "assets/mic.png";
        micIcon.style.opacity = "1";
      }, 300);
    }
  }

  micBtn.addEventListener("click", () => {
    if (!listening) startListening();
    else stopListening();
  });
}
