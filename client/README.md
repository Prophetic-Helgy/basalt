# Basalt native client

A Windows desktop shell for Basalt: a native WinForms window that starts the
server, shows a Basalt splash while the model loads, then opens the server UI
in WebView2 with a full chat layer injected on top.

![The Basalt client with several chats](docs/client.png)

The client does not modify the server or `serve/web`. It reads `web/chat.css`
and `web/chat.js` at startup and injects them into the same origin as the
dashboard. Updating Basalt therefore does not break the chat; editing the CSS
or JS only needs a client restart, not a rebuild.

## What it adds over the web dashboard

- **Chats:** create (`Ctrl+N`), switch (`Ctrl+1…9`), rename, pin, duplicate,
  archive, delete, and export to Markdown or JSON.
- **English and Russian UI:** the sidebar globe switches the chat, native
  dialogs and splash screen; the choice survives restarts.
- **Search:** `Ctrl+K` filters by title and message text.
- **Generation:** SSE streaming, visible reasoning, token/speed stats, stop,
  queued messages, retry, branch from an answer, quote into the composer, copy.
- **Per-chat settings:** model, system prompt, temperature (0–2) and a reply
  token limit.
- **Images:** attach with the paperclip, paste or drag and drop; PNG/JPEG/WebP/GIF
  are compressed to WebP and sent as `image_url` for vision models.
- **Slash commands:** `/new`, `/settings`, `/model`, `/rename`, `/pin`, `/clear`,
  `/delete`, `/export`, `/json`, `/retry`, `/branch`, `/copy`, `/attach`,
  `/stop`, `/dashboard`, `/help`.
- **Native save dialog:** exports go through `DownloadStarting` + `SaveFileDialog`,
  because WebView2 drops repeated silent blob downloads.
- **Clean shutdown:** closing the window kills the `cmd.exe → basalt.exe →
  Python` tree, frees port 8080 and unloads the model from VRAM.

Chats are stored locally in the WebView2 profile: IndexedDB `basalt-chat`
(store `chats`), with `localStorage` (`basalt.chats.v1`) as a fallback; the
active chat id is `basalt.activeChat`. The UI language is `basalt.lang`, with
`client\language.txt` for the native window. The server keeps no history.

## Requirements

- Windows 10 1903+ x64.
- A built Basalt engine and a model pack (see the root [README](../README.md)).
- .NET Framework 4.8 (part of Windows 10/11).
- WebView2 Runtime (Evergreen). It ships with Microsoft Edge; otherwise install
  the [Evergreen runtime](https://developer.microsoft.com/microsoft-edge/webview2/).
- To build the client: Visual Studio 2022 Build Tools with the .NET desktop
  workload (Roslyn `csc.exe`). No .NET SDK is needed.

## Layout

```
<root>\
  start-basalt.bat        server launcher (also used by the client)
  start-basalt-ui.bat     browser fallback without WebView2
  basalt_config.json      your config (copy the example)
  models\                 .basalt model packs
  bin\basalt.exe          engine built by CMake (or build\bin, src\bin)
  client\
    BasaltClient.exe      built client
    src\BasaltClient.cs   client source
    web\chat.css, chat.js chat layer
    basalt.ico, basalt-256.png
    build-client.bat      compiles the client
    get-webview2.ps1      downloads the WebView2 SDK when missing
    make-shortcuts.ps1    desktop and Start menu shortcuts
```

`BasaltClient.exe` finds the root by walking up from its own folder until it
sees `start-basalt.bat`. The same build works in `C:\Basalt`, in a clone with
another path, and with the client output kept in `client\`.

## Build the client

From `client\`:

```bat
build-client.bat
```

The script finds Roslyn `csc.exe`, downloads the pinned WebView2 SDK NuGet
package into `client\_build\nuget\pkg` if needed, compiles
`client\BasaltClient.exe`, and copies the WebView2 DLLs next to it. The result
is a self-contained folder apart from the shared WebView2 Runtime.

To use an already-built client, copy `client\` with `BasaltClient.exe`, the
three WebView2 DLLs, `web\`, `basalt.ico` and `basalt-256.png`.

## Run

1. Build the engine (`build-basalt.bat` or CMake) and download a model pack.
2. Copy `basalt_config.example.json` to `basalt_config.json` and point it at
   your model.
3. Make sure the GPU is free (stop Strata or another inference server).
4. Run `client\BasaltClient.exe`, or create shortcuts with
   `powershell -ExecutionPolicy Bypass -File client\make-shortcuts.ps1`.

The client starts `start-basalt.bat` hidden and writes its output to
`serve.log` next to the launcher. If the server does not answer within five
minutes, the window shows the error and the log path.

Close the window to stop everything. `start-basalt-ui.bat` remains the browser
fallback; it opens the dashboard in a Chrome/Edge app window and does **not**
stop the server when closed.

## Troubleshooting

- **CUDA 13 not found:** install CUDA 13 or set `CUDA_PATH`; `start-basalt.bat`
  adds `bin\x64` and `bin` to `PATH`.
- **Python venv missing:** create `.venv` in the root (or `src\.venv`) and
  install `requirements.txt`.
- **The window stays on the splash:** read `serve.log`; the usual cause is a
  model path in `basalt_config.json` or another process holding the GPU.
- **Chat assets not injected:** check `client\chat-error.log`; the client needs
  `web\chat.css` and `web\chat.js` next to the exe.

## Credits and license

The client and chat layer are part of this fork of
[jesdga95/basalt](https://github.com/jesdga95/basalt) and are released under
the same MIT license. Basalt is copyright Jesús Gulfo and its contributors;
see the root [LICENSE](../LICENSE) and [THIRD_PARTY_LICENSES](../THIRD_PARTY_LICENSES).
The Basalt name and logo belong to the Basalt project.
