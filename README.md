# Original Footnote Numbers for Obsidian

Show footnotes in Reading view with the numbers (or names) you actually wrote, instead of automatic 1, 2, 3 numbering.

[한국어](README.ko.md)

## Key features

- **Original labels in the text**: `[^7]` is shown as `[7]`.
- **Matching footnote list**: the list at the bottom uses the same label (`7.`).
- **Named footnotes**: `[^source]` is shown as `[source]`.
- **Non-destructive**: your Markdown files are never modified. Disabling the plugin restores the default numbering.

## Example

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

- Only Reading view is affected.
- Inline footnotes (`^[...]`) keep their default numbering because they have no label.
- The plugin relies on the `data-footref` attribute in Obsidian's rendered HTML, so an Obsidian update could break it.
- This is an early release. Please report problems in the repository's issues.

## License

[MIT](LICENSE)
