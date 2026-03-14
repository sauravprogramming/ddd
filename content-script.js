(() => {
  const PANEL_ID = "lcna-panel";

  const state = {
    lastUrl: location.href,
    observer: null,
    note: ""
  };

  const styleForSummary = (text, maxLen = 220) => {
    if (!text) return "";
    return text.length > maxLen ? `${text.slice(0, maxLen - 1)}…` : text;
  };

  const safeText = (selector, root = document) => {
    const el = root.querySelector(selector);
    return (el?.innerText || el?.textContent || "").trim();
  };

  const findName = () => {
    return (
      safeText("h1") ||
      safeText(".text-heading-xlarge") ||
      safeText(".pv-text-details__left-panel h1") ||
      "there"
    );
  };

  const findHeadline = () => {
    return (
      safeText(".text-body-medium.break-words") ||
      safeText(".pv-text-details__left-panel .text-body-medium") ||
      safeText("[data-field=experience_company_logo] + *") ||
      ""
    );
  };

  const findAbout = () => {
    const aboutSection = [...document.querySelectorAll("section")].find((section) => {
      const header = section.querySelector("h2, h3");
      return header && /about/i.test(header.textContent || "");
    });

    if (!aboutSection) return "";

    const aboutText =
      safeText(".display-flex.ph5.pv3", aboutSection) ||
      safeText(".inline-show-more-text", aboutSection) ||
      safeText(".pv-shared-text-with-see-more", aboutSection) ||
      safeText(".visually-hidden", aboutSection);

    return aboutText;
  };

  const isAlreadyConnected = () => {
    const connectButton = [...document.querySelectorAll("button, a")].find((el) =>
      /connect/i.test((el.textContent || "").trim())
    );

    if (connectButton) return false;

    const connectedSignals = [...document.querySelectorAll("button, a, span")].some((el) => {
      const text = (el.textContent || "").trim();
      return /message|pending|remove connection|following/i.test(text);
    });

    return connectedSignals;
  };

  const generateFormalNote = ({ name, headline, about }) => {
    const firstName = (name || "there").split(" ")[0];
    const headlineLine = headline ? `I was impressed by your work as ${headline}.` : "";
    const aboutLine = about
      ? `Your profile stood out to me, especially this: "${styleForSummary(about)}"`
      : "Your profile stood out to me and aligns with topics I actively follow.";

    return [
      `Hi ${firstName},`,
      "",
      headlineLine,
      aboutLine,
      "",
      "I would value connecting with you and learning from your perspective.",
      "",
      "Best regards,"
    ]
      .filter(Boolean)
      .join("\n");
  };

  const tryOpenConnectModal = () => {
    const connectButton = [...document.querySelectorAll("button, a")].find((el) =>
      /connect/i.test((el.textContent || "").trim())
    );
    if (connectButton) {
      connectButton.click();
      return true;
    }
    return false;
  };

  const tryAddNoteAndFill = (note) => {
    const addNoteButton = [...document.querySelectorAll("button")].find((el) =>
      /add a note/i.test((el.textContent || "").trim())
    );

    if (addNoteButton) addNoteButton.click();

    const textarea = document.querySelector("textarea#custom-message, textarea[name='message']");
    if (!textarea) return false;

    textarea.focus();
    textarea.value = note;
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    textarea.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };

  const createPanel = () => {
    let panel = document.getElementById(PANEL_ID);
    if (panel) return panel;

    panel = document.createElement("aside");
    panel.id = PANEL_ID;
    panel.innerHTML = `
      <header>
        <h3>Connection Note Assistant</h3>
        <p>One section: profile scan → note draft → fill note</p>
      </header>
      <div class="lcna-row">
        <strong>Status:</strong> <span data-role="status">Scanning profile...</span>
      </div>
      <div class="lcna-row">
        <strong>Name:</strong> <span data-role="name">-</span>
      </div>
      <div class="lcna-row">
        <strong>Bio:</strong> <span data-role="bio">-</span>
      </div>
      <textarea data-role="note" maxlength="300" placeholder="Generated note appears here"></textarea>
      <div class="lcna-actions">
        <button data-action="refresh" type="button">Refresh profile data</button>
        <button data-action="fill" type="button">Open Connect + Fill Note</button>
        <button data-action="copy" type="button">Copy Note</button>
      </div>
      <small>This tool never sends the invite automatically. Please review before sending.</small>
    `;

    document.body.appendChild(panel);

    panel.querySelector("[data-action='refresh']")?.addEventListener("click", () => refreshPanel());

    panel.querySelector("[data-action='fill']")?.addEventListener("click", () => {
      const note = panel.querySelector("[data-role='note']")?.value?.trim();
      if (!note) return;

      const opened = tryOpenConnectModal();
      setTimeout(() => {
        const filled = tryAddNoteAndFill(note);
        const statusText = filled
          ? "Note inserted into connection dialog."
          : opened
          ? "Connect dialog opened. Click Add a note, then press Fill again."
          : "Connect button not found on this profile.";
        setStatus(statusText);
      }, 400);
    });

    panel.querySelector("[data-action='copy']")?.addEventListener("click", async () => {
      const note = panel.querySelector("[data-role='note']")?.value?.trim();
      if (!note) return;
      try {
        await navigator.clipboard.writeText(note);
        setStatus("Note copied to clipboard.");
      } catch {
        setStatus("Clipboard unavailable. Please select and copy manually.");
      }
    });

    return panel;
  };

  const setStatus = (text) => {
    const panel = document.getElementById(PANEL_ID);
    if (!panel) return;
    const target = panel.querySelector("[data-role='status']");
    if (target) target.textContent = text;
  };

  const refreshPanel = () => {
    const panel = createPanel();
    const name = findName();
    const headline = findHeadline();
    const about = findAbout();
    const connected = isAlreadyConnected();

    panel.querySelector("[data-role='name']").textContent = name;
    panel.querySelector("[data-role='bio']").textContent = styleForSummary(about || headline || "Not found");

    if (connected) {
      panel.querySelector("[data-role='note']").value = "";
      panel.querySelector("[data-role='note']").placeholder = "Already connected or invite pending.";
      setStatus("Already connected or invite pending. Generation skipped.");
      return;
    }

    state.note = generateFormalNote({ name, headline, about });
    panel.querySelector("[data-role='note']").value = state.note;
    setStatus("Not connected. Personalized formal note generated.");
  };

  const handleUrlChange = () => {
    if (location.href !== state.lastUrl) {
      state.lastUrl = location.href;
      setTimeout(refreshPanel, 300);
    }
  };

  const boot = () => {
    createPanel();
    refreshPanel();

    if (!state.observer) {
      state.observer = new MutationObserver(handleUrlChange);
      state.observer.observe(document.body, { childList: true, subtree: true });
      window.addEventListener("popstate", handleUrlChange);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
