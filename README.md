# Writing Fixes for Obsidian

Small fixes for writing in Obsidian: footnotes keep the numbers (or names) you actually wrote, broken references in callouts and tables are repaired, and typing a closing quote no longer adds an extra one.

*Formerly named Original Footnote Numbers.*

[한국어](README.ko.md)

## Key features

### Footnotes

- **Original labels in the text**: `[^7]` is shown as `[7]`.
- **Matching footnote list**: the list at the bottom uses the same label (`7.`).
- **Named footnotes**: `[^source]` is shown as `[source]`.
- **Callouts and tables in Live Preview**: references that lose their formatting are restored as gray superscript `[^7]`, matching footnotes in the body text.
- **Display only**: the footnote features never modify your Markdown files. Disabling the plugin restores the default numbering.

### Quotes

- **No duplicated closing quote**: after Korean (IME) input, typing `'` or `"` next to the auto-paired quote moves the cursor past it instead of inserting another one.

## Footnote example (Reading view)

```markdown
First claim.[^7] Second claim.[^source]

[^7]: A numbered footnote.
[^source]: A named footnote.
```

| | In the text | In the footnote list |
|---|---|---|
| Obsidian default | `[1]` `[2]` | `1.` `2.` |
| With this plugin | `[7]` `[source]` | `7.` `source.` |

## Installation

### With BRAT

1. Install and enable the **BRAT** community plugin.
2. Run **BRAT: Add a beta plugin for testing**.
3. Enter `Someone11155/original-footnote-numbers`.

### Manual

1. Download `main.js` and `manifest.json` from the latest release.
2. Put them in `<vault>/.obsidian/plugins/original-footnote-numbers/`.
3. Restart Obsidian and enable the plugin under **Settings → Community plugins**.

## Limitations

- The quote fix works only while **Auto pair brackets** is enabled, and only checks for an opening quote on the same line.
- References restored in Live Preview callouts and tables are display only and not clickable links.
- In Live Preview, a reference at the very start of a line, or right after complex formatting such as a link, may not be restored.
- Obsidian 1.16.0 (early access) fixes the plain-text rendering itself and changes how footnotes look. This plugin has not been checked against it.
- Inline footnotes (`^[...]`) keep their default numbering because they have no label.
- The plugin relies on the `data-footref` attribute in Obsidian's rendered HTML, so an Obsidian update could break it.
- This is an early release. Please report problems in the repository's issues.

## License

[MIT](LICENSE)
