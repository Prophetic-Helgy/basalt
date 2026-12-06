# Нативный клиент Basalt

Оболочка для Windows: нативное окно WinForms, которое поднимает сервер
Basalt, показывает заставку с логотипом, пока грузится модель, и открывает
дашборд сервера в WebView2 с полноценным чатом.

![Клиент Basalt с чатами](docs/client.png)

Клиент не меняет сервер и `serve/web`. При старте он читает `web/chat.css` и
`web/chat.js` и внедряет их в ту же страницу дашборда. Обновление движка чат
не ломает; правка CSS/JS требует только перезапуска клиента, без пересборки.

## Что добавляется к веб-дашборду

- **Чаты:** создание (`Ctrl+N`), переключение (`Ctrl+1…9`), переименование,
  закрепление, дублирование, архив, удаление, экспорт в Markdown и JSON.
- **Интерфейс на русском и английском:** глобус в боковой панели переключает
  чат, нативные диалоги и заставку; выбор сохраняется между запусками.
- **Поиск:** `Ctrl+K` по заголовку и тексту сообщений.
- **Генерация:** SSE-стриминг, размышления модели, скорость и токены,
  остановка, очередь сообщений, повтор, ветка от ответа, цитата в поле ввода,
  копирование.
- **Настройки чата:** модель, системная инструкция, температура (0–2), лимит
  токенов ответа.
- **Изображения:** скрепка, вставка из буфера, drag-and-drop; PNG/JPEG/WebP/GIF
  сжимаются в WebP и уходят как `image_url` для vision-моделей.
- **Команды:** `/new`, `/settings`, `/model`, `/rename`, `/pin`, `/clear`,
  `/delete`, `/export`, `/json`, `/retry`, `/branch`, `/copy`, `/attach`,
  `/stop`, `/dashboard`, `/help`.
- **Нативное сохранение:** экспорт идёт через `DownloadStarting` +
  `SaveFileDialog`, потому что WebView2 теряет повторные blob-скачивания.
- **Корректное закрытие:** закрытие окна завершает дерево
  `cmd.exe → basalt.exe → Python`, освобождает порт 8080 и выгружает модель
  из VRAM.

История чатов хранится локально в профиле WebView2: IndexedDB `basalt-chat`
(хранилище `chats`), запасной вариант — `localStorage` (`basalt.chats.v1`),
активный чат — `basalt.activeChat`. Язык интерфейса — `basalt.lang`, для
нативного окна — `client\language.txt`. Сервер историю не хранит.

## Требования

- Windows 10 1903+ x64.
- Собранный движок Basalt и пак модели (см. корневой [README](../README.md)).
- .NET Framework 4.8 (есть в Windows 10/11).
- WebView2 Runtime (Evergreen). Он ставится вместе с Microsoft Edge; иначе
  установите [Evergreen runtime](https://developer.microsoft.com/microsoft-edge/webview2/).
- Для сборки клиента: Visual Studio 2022 Build Tools с workload .NET desktop
  (Roslyn `csc.exe`). .NET SDK не нужен.

## Структура

```
<корень>\
  start-basalt.bat        запуск сервера (его же запускает клиент)
  start-basalt-ui.bat     браузерный fallback без WebView2
  basalt_config.json      ваш конфиг (скопируйте пример)
  models\                 пакеты .basalt
  bin\basalt.exe          движок из CMake (или build\bin, src\bin)
  client\
    BasaltClient.exe      собранный клиент
    src\BasaltClient.cs   исходник клиента
    web\chat.css, chat.js чат-слой
    basalt.ico, basalt-256.png
    build-client.bat      сборка клиента
    get-webview2.ps1      скачивание WebView2 SDK при необходимости
    make-shortcuts.ps1    ярлыки на рабочем столе и в меню Пуск
```

`BasaltClient.exe` находит корень, поднимаясь от своей папки вверх до файла
`start-basalt.bat`. Поэтому один и тот же exe работает в `C:\Basalt`, в клоне
репозитория по любому пути и при сборке в `client\`.

## Сборка клиента

Из папки `client\`:

```bat
build-client.bat
```

Скрипт находит Roslyn `csc.exe`, при необходимости скачивает закреплённую
версию WebView2 SDK в `client\_build\nuget\pkg`, собирает
`client\BasaltClient.exe` и кладёт рядом DLL WebView2. Готовую папку можно
переносить: нужен только общий WebView2 Runtime.

Чтобы использовать уже собранный клиент, скопируйте `client\` вместе с
`BasaltClient.exe`, тремя DLL WebView2, `web\`, `basalt.ico` и
`basalt-256.png`.

## Запуск

1. Соберите движок (`build-basalt.bat` или CMake) и скачайте пак модели.
2. Скопируйте `basalt_config.example.json` в `basalt_config.json` и укажите
   путь к модели.
3. Освободите GPU: остановите Strata или другой инференс-сервер.
4. Запустите `client\BasaltClient.exe` или создайте ярлыки:
   `powershell -ExecutionPolicy Bypass -File client\make-shortcuts.ps1`.

Клиент запускает `start-basalt.bat` скрыто и пишет его вывод в `serve.log`
рядом с лаунчером. Если сервер не ответил за пять минут, окно покажет ошибку
и путь к логу.

Закрытие окна останавливает всё. `start-basalt-ui.bat` — браузерный fallback:
открывает дашборд в отдельном окне Chrome/Edge и **не** останавливает сервер
при закрытии.

## Если что-то не работает

- **CUDA 13 не найдена:** установите CUDA 13 или задайте `CUDA_PATH`;
  `start-basalt.bat` добавит `bin\x64` и `bin` в `PATH`.
- **Нет Python venv:** создайте `.venv` в корне (или `src\.venv`) и
  установите `requirements.txt`.
- **Окно висит на заставке:** смотрите `serve.log`; чаще всего неверный путь
  к модели в `basalt_config.json` или GPU занят другим процессом.
- **Чат не внедрился:** проверьте `client\chat-error.log`; рядом с exe должны
  лежать `web\chat.css` и `web\chat.js`.

## Лицензия и авторы

Клиент и чат-слой — часть этого форка
[jesdga95/basalt](https://github.com/jesdga95/basalt), лицензия MIT. Basalt —
copyright Jesús Gulfo и участники проекта; см. корневые [LICENSE](../LICENSE)
и [THIRD_PARTY_LICENSES](../THIRD_PARTY_LICENSES). Имя и логотип Basalt
принадлежат проекту Basalt.
