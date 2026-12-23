(() => {
  "use strict";

  const audio = document.getElementById("pm-audio");
  const button = document.getElementById("pm-toggle");
  const label = document.getElementById("pm-label");
  const icon = document.getElementById("pm-icon");
  const message = document.getElementById("pm-message");

  if (!audio || !button || !label || !icon || !message) return;

  audio.volume = 0.18;
  const preferenceKey = "portfolio-music-paused";
  let userPaused = false;
  let pending = false;

  // A deliberate pause is remembered for the current browser tab.
  try { userPaused = sessionStorage.getItem(preferenceKey) === "yes"; }
  catch (error) { /* Playback works even when browser storage is unavailable. */ }

  function rememberPaused(paused) {
    userPaused = paused;
    try {
      if (paused) sessionStorage.setItem(preferenceKey, "yes");
      else sessionStorage.removeItem(preferenceKey);
    } catch (error) { /* Storage is optional. */ }
  }

  function updateButton() {
    const playing = !audio.paused && !audio.ended;
    button.classList.toggle("is-playing", playing);
    button.setAttribute("aria-label", playing ? "Pause background music" : "Play background music");
    label.textContent = playing ? "Pause" : "Sound";
    icon.textContent = playing ? "❚❚" : "▶";
  }

  function disarmAutoStart() {
    document.removeEventListener("click", firstInteraction, true);
  }

  async function playMusic() {
    if (pending) return;
    pending = true;
    message.textContent = "";

    try {
      // Keep play() inside the actual click handler's execution.
      await audio.play();
    } catch (error) {
      message.textContent = error.name === "NotAllowedError"
        ? "Tap Sound to start music."
        : "Music unavailable. Check the MP3 file.";
    } finally {
      pending = false;
      updateButton();
    }
  }

  function firstInteraction(event) {
    // Let the music button handle its own click; don't trigger playback twice.
    if (button.contains(event.target)) return;
    disarmAutoStart();
    if (!userPaused) void playMusic();
  }

  button.addEventListener("click", () => {
    disarmAutoStart();
    if (!audio.paused) {
      audio.pause();
      rememberPaused(true);
      message.textContent = "";
    } else {
      rememberPaused(false);
      void playMusic();
    }
    updateButton();
  });

  audio.addEventListener("play", updateButton);
  audio.addEventListener("pause", updateButton);
  audio.addEventListener("ended", updateButton);
  audio.addEventListener("error", () => {
    message.textContent = "Music unavailable. Check the MP3 file.";
    updateButton();
  });

  if (!userPaused) {
    document.addEventListener("click", firstInteraction, true);
  }
  updateButton();
})();
