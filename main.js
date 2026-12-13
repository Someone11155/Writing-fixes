const { Plugin } = require("obsidian");

const REF = "a.footnote-link[data-footref]";
const ITEM = "li[data-footnote-id], section.footnotes li[id]";

module.exports = class OriginalFootnoteNumbers extends Plugin {
  onload() {
    this.labels = new Map();   // 각주 내부 ID -> 원문 이름
    this.changed = new Map();  // 바꾼 요소 -> 원래 값 (끌 때 복원)
    this.frame = null;

    // 섹션이 렌더될 때 이름을 먼저 수집
    this.registerMarkdownPostProcessor((el) => {
      this.apply(el);
      this.schedule();
    });

    // 스크롤 등으로 나중에 붙는 요소도 처리
    this.observer = new MutationObserver(() => this.schedule());
    this.observer.observe(document.body, { childList: true, subtree: true });

    this.app.workspace.onLayoutReady(() => this.schedule());
  }

  schedule() {
    if (this.frame !== null) return;
    this.frame = window.requestAnimationFrame(() => {
      this.frame = null;
      this.apply(document.body);
    });
  }

  apply(root) {
    root.querySelectorAll(REF).forEach((a) => {
      const label = a.getAttribute("data-footref");
      if (!label || label.startsWith("[")) return; // 인라인 각주 제외
      const id = (a.getAttribute("href") || "").slice(1);
      if (id) this.labels.set(id, label);

      const text = `[${label}]`;
      if (a.textContent !== text) {
        if (!this.changed.has(a)) this.changed.set(a, a.textContent);
        a.textContent = text;
      }
    });

    root.querySelectorAll(ITEM).forEach((li) => {
      const label =
        this.labels.get(li.getAttribute("data-footnote-id")) ||
        this.labels.get(li.id);
      if (!label || this.changed.has(li)) return;
      this.changed.set(li, li.style.listStyleType);
      li.style.listStyleType = JSON.stringify(`${label}. `);
    });
  }

  onunload() {
    this.observer.disconnect();
    if (this.frame !== null) window.cancelAnimationFrame(this.frame);
    this.changed.forEach((original, el) => {
      if (el.tagName === "A") el.textContent = original;
      else el.style.listStyleType = original;
    });
    this.changed.clear();
    this.labels.clear();
  }
};
