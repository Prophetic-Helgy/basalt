# About this fork

This repository is a fork of [jesdga95/basalt](https://github.com/jesdga95/basalt),
the MIT-licensed local inference engine by Jesús Gulfo and contributors.

## What this fork adds

- **`client/`** — a native Windows client (C# WinForms + WebView2) that starts
  the server, shows a Basalt splash while the model loads, and embeds the
  dashboard with a complete chat layer.
- **`client/web/chat.css` and `client/web/chat.js`** — chats, search,
  pin/archive, export, streaming, images, slash commands and per-chat settings.
- **Windows helpers** — `start-basalt.bat`, `start-basalt-ui.bat`,
  `build-basalt.bat`, `update-basalt.bat` and `client/build-client.bat`, all
  relative to the repository root.
- **`basalt_config.example.json`** — a Qwen4-35B-A3B starting point.

The engine, server, API and model code are upstream Basalt. The client does not
modify `serve/web` or the server; it injects its own assets at runtime.

## Keeping up with upstream

```bat
git remote add upstream https://github.com/jesdga95/basalt
git fetch upstream
git merge upstream/main
```

or run `update-basalt.bat`, which pulls with `--rebase --autostash` and
rebuilds. If a new upstream release changes the dashboard URL or WebView2
behaviour, the client may need a matching change; the chat assets are read at
startup and do not require a rebuild.

## License

MIT, the same as upstream. See [LICENSE](LICENSE) and
[THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES).
