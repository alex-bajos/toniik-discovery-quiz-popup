// TONIIK Discovery Quiz. Edit these rules and publish to the main branch.
(() => {
  const rules = {
    enabled: true,
    dismissForDays: 30,
    hideAfterCompletion: true
  };

  const day = 86400000;
  const quizUrl = new URL("https://api.leadconnectorhq.com/widget/survey/lMCZ54t528k8G1KK2WUX?toniikPopup=1");
  const prefix = "toniik.quiz.lMCZ54t528k8G1KK2WUX.";
  const completed = prefix + "completed";
  const dismissedUntil = prefix + "dismissedUntil";
  const dismissedAt = prefix + "dismissedAt";

  function suppressed() {
    try {
      if (rules.hideAfterCompletion && localStorage.getItem(completed) === "1") return true;
      const oldExpiry = Number(localStorage.getItem(dismissedUntil));
      // The original inline embed stored a deadline exactly 30 days after dismissal.
      const lastDismissal = Number(localStorage.getItem(dismissedAt)) ||
        (oldExpiry ? oldExpiry - 30 * day : 0);
      return lastDismissal > 0 && Date.now() < lastDismissal + rules.dismissForDays * day;
    } catch {
      return true;
    }
  }

  function remember(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Storage unavailable. */ }
  }

  function openQuiz() {
    if (!rules.enabled || window.self !== window.top || suppressed() ||
        document.getElementById("toniik-quiz-popup")) return;

    const popup = document.createElement("dialog");
    if (typeof popup.showModal !== "function") return;
    popup.id = "toniik-quiz-popup";
    popup.setAttribute("aria-label", "TONIIK Discovery Quiz");

    const style = document.createElement("style");
    style.textContent = `
  #toniik-quiz-popup {
    position: fixed;
    inset: 0;
    box-sizing: border-box;
    width: min(680px, calc(100vw - 16px));
    height: min(calc(var(--quiz-content-height, 600px) + 44px), calc(100vh - 16px));
    height: min(calc(var(--quiz-content-height, 600px) + 44px), calc(100dvh - 16px));
    max-width: none;
    max-height: none;
    margin: auto;
    padding: 0;
    border: 0;
    background: #f7f4ee;
    color: #383737;
    overflow: hidden;
  }
  #toniik-quiz-popup:not([open]) { display: none; }
  #toniik-quiz-popup[open] {
    display: grid;
    grid-template-rows: 44px minmax(0, 1fr);
  }
  #toniik-quiz-popup::backdrop { background: rgb(0 0 0 / 55%); }
  #toniik-quiz-popup button {
    justify-self: end;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: 28px/1 Arial, sans-serif;
    cursor: pointer;
  }
  #toniik-quiz-popup button:focus-visible { outline-offset: -4px; }
  #toniik-quiz-popup iframe {
    display: block;
    width: 100%;
    height: 100%;
    border: 0;
  }
  html:has(#toniik-quiz-popup[open]) { overflow: hidden; }
`;
    document.head.append(style);

    const close = document.createElement("button");
    close.type = "button";
    close.setAttribute("aria-label", "Close quiz");
    close.autofocus = true;
    close.textContent = "×";

    const frame = document.createElement("iframe");
    frame.title = "TONIIK Discovery Quiz";
    popup.append(close, frame);
    document.body.append(popup);

    window.addEventListener("message", event => {
      if (event.origin !== quizUrl.origin || event.source !== frame.contentWindow) return;
      if (event.data?.type === prefix + "height" && Number.isFinite(event.data.height) && event.data.height > 0) {
        popup.style.setProperty("--quiz-content-height", Math.ceil(event.data.height) + "px");
      }
      if (event.data === completed) {
        remember(completed, "1");
      }
    });

    function dismiss() {
      const now = Date.now();
      remember(dismissedUntil, String(now + rules.dismissForDays * day));
      remember(dismissedAt, String(now));
      popup.close();
    }

    close.addEventListener("click", dismiss);
    popup.addEventListener("cancel", event => {
      event.preventDefault();
      dismiss();
    });

    function syncPreference() {
      if (popup.open && suppressed()) popup.close();
    }
    window.addEventListener("storage", syncPreference);
    window.addEventListener("pageshow", event => {
      if (event.persisted) syncPreference();
    });

    popup.showModal();
    frame.src = quizUrl.href;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", openQuiz, { once: true });
  } else {
    openQuiz();
  }
})();
