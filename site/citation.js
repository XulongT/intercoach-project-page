const copyButton = document.querySelector("#copy-bibtex");
const citation = document.querySelector("#bibtex");
let resetLabel;

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(citation.textContent);
    copyButton.textContent = "Copied";
  } catch {
    copyButton.textContent = "Copy failed";
  }

  clearTimeout(resetLabel);
  resetLabel = setTimeout(() => {
    copyButton.textContent = "Copy BibTeX";
  }, 1800);
});
