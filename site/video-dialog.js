const dialog = document.querySelector("#video-dialog");
const player = dialog.querySelector("video");
const dialogTitle = document.querySelector("#video-dialog-title");
const fullscreen = document.querySelector("#video-fullscreen");
const errorMessage = dialog.querySelector(".video-dialog-error");
const directLink = errorMessage.querySelector("a");
let clip = null;

function setExpanded(expanded) {
  dialog.classList.toggle("is-expanded", expanded);
  fullscreen.textContent = expanded ? "Exit full screen" : "Full screen";
}

function keepPlaybackInClip() {
  if (!clip || !dialog.open || player.seeking || !player.readyState) return;

  if (player.currentTime < clip.start - 0.02) {
    player.currentTime = clip.start;
  } else if (player.currentTime >= clip.end) {
    player.pause();
    player.currentTime = clip.end - 1 / 30;
  }
}

for (const link of document.querySelectorAll(".video-preview")) {
  link.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || typeof dialog.showModal !== "function") return;

    event.preventDefault();
    const source = new URL(link.href);
    const [start, end] = source.hash.startsWith("#t=") ? source.hash.slice(3).split(",").map(Number) : [];
    clip = { start: start ?? 0, end: end ?? Infinity };
    dialogTitle.textContent = link.dataset.videoTitle;
    directLink.href = source.href;
    errorMessage.hidden = true;
    source.hash = "";
    player.src = source.href;
    player.currentTime = clip.start;
    dialog.showModal();
    player.play().catch(() => {
      if (player.error && dialog.open) errorMessage.hidden = false;
    });
  });
}

player.addEventListener("loadedmetadata", keepPlaybackInClip);
player.addEventListener("timeupdate", keepPlaybackInClip);
player.addEventListener("seeked", keepPlaybackInClip);
player.addEventListener("play", () => {
  if (clip && player.readyState &&
      (player.currentTime < clip.start - 0.02 || player.currentTime >= clip.end - 1 / 30)) {
    player.currentTime = clip.start;
  }
});
player.addEventListener("error", () => {
  if (dialog.open) errorMessage.hidden = false;
});

fullscreen.addEventListener("click", async () => {
  if (dialog.classList.contains("is-expanded")) {
    setExpanded(false);
    return;
  }

  if (document.fullscreenEnabled && player.requestFullscreen) {
    try {
      await player.requestFullscreen();
      if (document.fullscreenElement === player) return;
    } catch {
    }
  }
  if (dialog.open) setExpanded(true);
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener("cancel", (event) => {
  if (dialog.classList.contains("is-expanded")) {
    event.preventDefault();
    setExpanded(false);
  }
});

dialog.addEventListener("close", () => {
  if (dialog.open) return;
  clip = null;
  setExpanded(false);
  player.pause();
  player.removeAttribute("src");
  player.load();
});
