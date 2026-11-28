# minecraft-motd-colors

Parse Minecraft colour codes and turn them into HTML, terminal colours or plain text. No dependencies, works in Node.js and the browser.

Understands `§` and `&` codes, hex colours as `&#RRGGBB` and the Spigot form `§x§R§R§G§G§B§B`, and all styles (`l` bold, `o` italic, `n` underline, `m` strikethrough, `k` obfuscated, `r` reset).

```js
const { strip, toHtml, toAnsi, gradient, parse } = require('minecraft-motd-colors');

strip('&aWelcome to &lMyServer');          // 'Welcome to MyServer'
toHtml('&6Gold &#55FFFFcyan');             // '<span style="color:#FFAA00">Gold </span><span style="color:#55FFFF">cyan</span>'
toAnsi('&cRed &r plain');                  // terminal colours
gradient('MyServer', '#55FF55', '#00AAAA'); // '&#55FF55M&#49F361y…' (one colour per character, Minecraft 1.16+)
parse('&lBold &cred');                     // [{ text, color, bold, italic, ... }]
```

ESM works too: `import { toHtml } from 'minecraft-motd-colors'`. TypeScript types are included.

## API

| Function | Result |
| --- | --- |
| `parse(text, {prefix})` | Array of segments with `text`, `color` (`#RRGGBB` or `null`) and the style flags |
| `strip(text, {prefix})` | Text without codes |
| `toHtml(text, {prefix})` | HTML with inline styles, the text is escaped |
| `toAnsi(text, {prefix})` | Text with ANSI escape codes (hex mapped to the nearest of 16 colours) |
| `gradient(text, from, to, {prefix})` | Text with one `&#RRGGBB` code per character |

`prefix` limits the code character to `"§"` or `"&"`; by default both are accepted.

## Related tools

A browser version with live preview for MOTDs, hex colours and gradients is on [ventrohosting.com/tools/minecraft-farbcodes](https://ventrohosting.com/tools/minecraft-farbcodes) (German). Maintained by [VentroHosting](https://ventrohosting.com), game server hosting.

MIT licence.

## About

[VentroHosting](https://ventrohosting.com) rents game servers (Minecraft, Valheim, Terraria and more) with a web control panel. The free tools behind this package are at [ventrohosting.com/tools](https://ventrohosting.com/tools).
