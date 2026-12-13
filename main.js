const { Plugin } = require("obsidian");
const { EditorView } = require("@codemirror/view");
const { Prec } = require("@codemirror/state");

const REF = "a.footnote-link[data-footref]";
const ITEM = "li[data-footnote-id], section.footnotes li[id]";

module.exports = class OriginalFootnoteNumbers extends Plugin {
  onload() {
    // 한글 조합 뒤 닫는 따옴표를 치면 따옴표가 하나 더 생기는 문제 보정
    this.registerEditorExtension(
      Prec.highest(EditorView.inputHandler.of((view, from, to, text) => this.skipQuote(view, from, to, text)))
    );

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

  skipQuote(view, from, to, text) {
    const quote = text.slice(-1);
    if ((quote !== "'" && quote !== '"') || text.length > 2) return false;
    if (this.app.vault.getConfig("autoPairBrackets") === false) return false;
    const { doc } = view.state;
    if (doc.sliceString(to, to + 1) !== quote) return false; // 바로 뒤에 같은 따옴표가 있을 때만

    const rest = text.slice(0, -1); // 조합 중이던 글자가 함께 들어온 경우
    // 앞쪽에 닫히지 않은 따옴표가 있는지 확인 (영어 아포스트로피는 제외)
    const before = (doc.sliceString(doc.lineAt(from).from, from) + rest)
      .replace(/(?<=[A-Za-z])'(?=[A-Za-z])/g, "");
    if ((before.split(quote).length - 1) % 2 === 0) return false;

    view.dispatch({
      changes: { from, to, insert: rest },
      selection: { anchor: from + rest.length + 1 },
      userEvent: "input.type",
    });
    return true;
  }

  schedule() {
    if (this.frame !== null) return;
    this.frame = window.requestAnimationFrame(() => {
      this.frame = null;
      this.apply(document.body);
      this.applyLive();
    });
  }

  // 편집 모드(라이브 프리뷰)의 콜아웃·표: 각주가 글자만 남으므로 원문을 보고 복원
  applyLive() {
    this.app.workspace.getLeavesOfType("markdown").forEach(({ view }) => {
      const cm = view.editor && view.editor.cm;
      if (!cm) return;
      view.containerEl.querySelectorAll(".cm-callout, .cm-table-widget").forEach((widget) => {
        if (widget.querySelector("sup.ofn-ref")) return;
        const doc = cm.state.doc;
        const first = doc.lineAt(cm.posAtDOM(widget)).number;
        const belongs = widget.classList.contains("cm-callout") ? /^\s*>/ : /\|/;
        const lines = [];
        for (let n = first; n <= doc.lines && belongs.test(doc.line(n).text); n++) {
          lines.push(doc.line(n).text);
        }
        this.restore(widget, lines);
      });
    });
  }

  restore(widget, lines) {
    const walker = widget.ownerDocument.createTreeWalker(widget, 4 /* 텍스트 노드 */);
    const nodes = [];
    let full = "";
    while (walker.nextNode()) {
      const node = walker.currentNode;
      nodes.push({ node, start: full.length });
      full += node.data;
    }

    const found = [];
    let from = 0;
    lines.forEach((line) => {
      for (const m of line.matchAll(/\[\^([^\]\s]+)\](?!:)/g)) {
        // 각주 바로 앞의 글자 최대 4개를 위치 단서로 사용
        const before = line.slice(0, m.index)
          .replace(/\[\^([^\]\s]+)\]/g, "$1")
          .split("|").pop()
          .replace(/[*_~`=]/g, "")
          .slice(-4).trimStart();
        if (!before) continue; // 단서가 없으면 잘못 바꿀 수 있어 건너뜀
        const at = full.indexOf(before + m[1], from);
        if (at < 0) continue;
        found.push({ pos: at + before.length, label: m[1] });
        from = at + before.length + m[1].length;
      }
    });

    // 뒤에서부터 바꿔야 앞쪽 위치가 유지됨
    found.reverse().forEach(({ pos, label }) => {
      const hit = nodes.findLast((n) => n.start <= pos);
      const offset = pos - hit.start;
      if (offset + label.length > hit.node.data.length) return;
      // 이미 각주로 렌더된 곳과 표 셀 편집기는 건드리지 않음
      const parent = hit.node.parentElement;
      const inner = parent.closest(".cm-editor");
      if (parent.closest("sup, a, code") || (inner && widget.contains(inner))) return;
      const target = hit.node.splitText(offset);
      target.splitText(label.length);
      const sup = widget.ownerDocument.createElement("sup");
      sup.className = "ofn-ref";
      sup.textContent = `[^${label}]`; // 편집 모드의 본문 각주와 같은 모양
      sup.style.color = "var(--text-faint)";
      target.replaceWith(sup);
      this.changed.set(sup, label);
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
      if (el.classList.contains("ofn-ref")) el.replaceWith(original);
      else if (el.tagName === "A") el.textContent = original;
      else el.style.listStyleType = original;
    });
    this.changed.clear();
    this.labels.clear();
  }
};
