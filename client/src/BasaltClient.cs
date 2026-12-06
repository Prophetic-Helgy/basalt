using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Globalization;
using System.IO;
using System.Net;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Basalt.Client
{
    internal static class Program
    {
        private const string AppUserModelId = "Basalt.Qwen4.Client";

        [STAThread]
        private static void Main()
        {
            bool created;
            using (var mutex = new Mutex(true, AppUserModelId, out created))
            {
                if (!created)
                {
                    MessageBox.Show(
                        Ui.T("Basalt уже запущен.", "Basalt is already running."), "Basalt",
                        MessageBoxButtons.OK, MessageBoxIcon.Information);
                    return;
                }

                try { SetCurrentProcessExplicitAppUserModelID(AppUserModelId); }
                catch { }

                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Application.ApplicationExit += delegate { BasaltServer.Stop(); };

                using (var form = new MainForm())
                {
                    Application.Run(form);
                }

                BasaltServer.Stop();
                GC.KeepAlive(mutex);
            }
        }

        [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
        private static extern int SetCurrentProcessExplicitAppUserModelID(string appId);
    }

    // Native strings follow the language chosen in the chat UI; the file
    // sits next to the executable so the choice survives restarts.
    internal static class Ui
    {
        private static readonly string LanguageFile =
            Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "language.txt");
        private static bool _russian = DetectRussian();

        public static bool Russian { get { return _russian; } }

        public static string T(string ru, string en)
        {
            return _russian ? ru : en;
        }

        public static void SetLanguage(string code)
        {
            if (code != "ru" && code != "en") return;
            _russian = code == "ru";
            try { File.WriteAllText(LanguageFile, code + Environment.NewLine); }
            catch { }
        }

        private static bool DetectRussian()
        {
            try
            {
                if (File.Exists(LanguageFile))
                {
                    var code = File.ReadAllText(LanguageFile).Trim().ToLowerInvariant();
                    if (code == "en") return false;
                    if (code == "ru") return true;
                }
            }
            catch { }
            return CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "ru";
        }
    }

    // Exposed to chat.js through WebView2.AddHostObjectToScript so the
    // language toggle also updates native dialogs and the splash screen.
    [ComVisible(true)]
    [ClassInterface(ClassInterfaceType.AutoDual)]
    public sealed class BasaltHost
    {
        public string GetLanguage()
        {
            return Ui.Russian ? "ru" : "en";
        }

        public void SetLanguage(string language)
        {
            Ui.SetLanguage(language);
        }
    }

    internal static class BasaltServer
    {
        private static readonly string BaseDir = ResolveBaseDir();
        private static readonly string ServerLog = Path.Combine(BaseDir, "serve.log");
        private static readonly object Gate = new object();

        public static string LogPath { get { return ServerLog; } }
        private static Process _root;
        private static bool _stopped;

        // The client lives in <root>\client, next to start-basalt.bat; the
        // same layout works for C:\Basalt and for a clone of this repository.
        // Walk up a few levels so a build output in client\bin also finds it.
        private static string ResolveBaseDir()
        {
            var exeDir = AppDomain.CurrentDomain.BaseDirectory.TrimEnd(
                Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
            var dir = new DirectoryInfo(exeDir);
            for (var level = 0; level < 4 && dir != null; level++, dir = dir.Parent)
            {
                if (File.Exists(Path.Combine(dir.FullName, "start-basalt.bat")))
                    return dir.FullName;
            }

            var parent = Directory.GetParent(exeDir);
            return parent != null ? parent.FullName : exeDir;
        }

        public static bool IsUp()
        {
            try
            {
                var request = (HttpWebRequest)WebRequest.Create("http://127.0.0.1:8080/");
                request.Method = "GET";
                request.Timeout = 1500;
                request.ReadWriteTimeout = 1500;
                using (var response = (HttpWebResponse)request.GetResponse())
                    return (int)response.StatusCode >= 200 && (int)response.StatusCode < 400;
            }
            catch
            {
                return false;
            }
        }

        public static void EnsureStarted()
        {
            if (IsUp()) return;

            var script = Path.Combine(BaseDir, "start-basalt.bat");
            if (!File.Exists(script))
                throw new InvalidOperationException(
                    Ui.T("Не найден start-basalt.bat в ", "start-basalt.bat was not found in ") +
                    BaseDir + ".");

            try { File.WriteAllText(ServerLog, string.Empty); } catch { }

            var psi = new ProcessStartInfo
            {
                FileName = Path.Combine(Environment.SystemDirectory, "cmd.exe"),
                Arguments = "/d /c \"" + script + "\"",
                WorkingDirectory = BaseDir,
                UseShellExecute = false,
                CreateNoWindow = true,
                WindowStyle = ProcessWindowStyle.Hidden,
                RedirectStandardOutput = true,
                RedirectStandardError = true
            };

            try
            {
                var process = new Process { StartInfo = psi };
                process.OutputDataReceived += delegate(object s, DataReceivedEventArgs e)
                {
                    AppendServerLog(e.Data);
                };
                process.ErrorDataReceived += delegate(object s, DataReceivedEventArgs e)
                {
                    AppendServerLog(e.Data);
                };
                process.Start();
                process.BeginOutputReadLine();
                process.BeginErrorReadLine();
                _root = process;
            }
            catch (Exception ex)
            {
                throw new InvalidOperationException(
                    Ui.T("Не удалось запустить сервер Basalt: ",
                         "Could not start the Basalt server: ") + ex.Message, ex);
            }
        }

        private static void AppendServerLog(string line)
        {
            if (line == null) return;
            try
            {
                lock (Gate)
                    File.AppendAllText(ServerLog, line + Environment.NewLine);
            }
            catch { }
        }

        public static bool WaitUntilUp(int timeoutMs)
        {
            var deadline = DateTime.UtcNow.AddMilliseconds(timeoutMs);
            while (DateTime.UtcNow < deadline)
            {
                if (IsUp()) return true;
                Thread.Sleep(500);
            }
            return false;
        }

        public static void Stop()
        {
            lock (Gate)
            {
                if (_stopped) return;
                _stopped = true;

                try
                {
                    if (_root != null && !_root.HasExited)
                        RunTaskkill("/PID " + _root.Id + " /T /F");
                }
                catch { }

                // Kills both the `basalt.exe serve` front end and its engine child.
                RunTaskkill("/IM basalt.exe /T /F");

                // Covers a server started outside this client where the serve
                // front end is already gone but its Python listener is not.
                KillPortOwner();
            }
        }

        private static void KillPortOwner()
        {
            try
            {
                var psi = new ProcessStartInfo
                {
                    FileName = Path.Combine(Environment.SystemDirectory, "netstat.exe"),
                    Arguments = "-ano -p tcp",
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    RedirectStandardOutput = true,
                    RedirectStandardError = true
                };

                using (var p = Process.Start(psi))
                {
                    var text = p.StandardOutput.ReadToEnd();
                    p.WaitForExit(3000);

                    foreach (var raw in text.Split('\n'))
                    {
                        var line = raw.Trim();
                        if (line.IndexOf(":8080", StringComparison.Ordinal) < 0 ||
                            line.IndexOf("LISTENING", StringComparison.OrdinalIgnoreCase) < 0)
                            continue;

                        var parts = line.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries);
                        int pid;
                        if (parts.Length >= 5 &&
                            int.TryParse(parts[parts.Length - 1], out pid) &&
                            pid > 0)
                        {
                            RunTaskkill("/PID " + pid + " /T /F");
                        }
                    }
                }
            }
            catch { }
        }

        private static void RunTaskkill(string arguments)
        {
            try
            {
                var psi = new ProcessStartInfo
                {
                    FileName = Path.Combine(Environment.SystemDirectory, "taskkill.exe"),
                    Arguments = arguments,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    RedirectStandardOutput = true,
                    RedirectStandardError = true
                };
                using (var p = Process.Start(psi))
                {
                    p.StandardOutput.ReadToEnd();
                    p.WaitForExit(8000);
                }
            }
            catch { }
        }
    }

    internal sealed class MainForm : Form
    {
        private readonly WebView2 _web;
        private readonly Panel _splash;
        private readonly Image _logo;
        private static readonly string ChatErrorLog =
            Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "chat-error.log");
        private bool _closing;
        private bool _chatInjected;
        private bool _chatInjecting;
        private string _status = Ui.T("Запуск сервера…", "Starting server…");

        public MainForm()
        {
            Text = "Basalt — Qwen4-35B-A3B";
            BackColor = Color.FromArgb(14, 17, 22);
            ForeColor = Color.FromArgb(235, 238, 242);
            ClientSize = new Size(1440, 900);
            MinimumSize = new Size(900, 600);
            StartPosition = FormStartPosition.CenterScreen;
            ShowIcon = true;
            Icon = LoadIcon();

            _logo = LoadLogo();
            _web = new WebView2
            {
                Dock = DockStyle.Fill,
                Visible = false,
                BackColor = Color.FromArgb(14, 17, 22)
            };
            _splash = new Panel
            {
                Dock = DockStyle.Fill,
                BackColor = Color.FromArgb(14, 17, 22)
            };
            _splash.Paint += DrawSplash;

            Controls.Add(_web);
            Controls.Add(_splash);
            _splash.BringToFront();

            FormClosing += OnFormClosing;
            Shown += async delegate { await BeginStartup(); };
        }

        private void OnFormClosing(object sender, FormClosingEventArgs e)
        {
            if (_closing) return;
            _closing = true;
            UseWaitCursor = true;
            try { _web.Dispose(); } catch { }
            BasaltServer.Stop();
        }

        private async Task BeginStartup()
        {
            try
            {
                BasaltServer.EnsureStarted();
                SetStatus(Ui.T("Загрузка модели Qwen4… 23 ГБ в VRAM",
                               "Loading Qwen4… 23 GB into VRAM"));
                var up = await Task.Run(() => BasaltServer.WaitUntilUp(300000));
                if (_closing) return;
                if (!up)
                {
                    MessageBox.Show(this,
                        Ui.T("Сервер Basalt не ответил за 5 минут.\n\n",
                             "The Basalt server did not respond within 5 minutes.\n\n") +
                        Ui.T("Лог: ", "Log: ") + BasaltServer.LogPath + "\n" +
                        Ui.T("Проверьте, что карта свободна (Strata не запущена) и модель на месте.",
                             "Check that the GPU is free (Strata is not running) " +
                             "and that the model is in place."),
                        "Basalt", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    Close();
                    return;
                }

                SetStatus(Ui.T("Открытие интерфейса…", "Opening the interface…"));
                await _web.EnsureCoreWebView2Async(null);
                if (_closing) return;

                var settings = _web.CoreWebView2.Settings;
                settings.AreDefaultContextMenusEnabled = false;
                settings.AreDevToolsEnabled = false;
                settings.IsStatusBarEnabled = false;

                try
                {
                    _web.CoreWebView2.AddHostObjectToScript("basaltHost", new BasaltHost());
                }
                catch (Exception ex)
                {
                    LogChatError("Could not expose basaltHost: " + ex.Message);
                }

                _web.CoreWebView2.NewWindowRequested += OnNewWindowRequested;
                _web.CoreWebView2.DownloadStarting += OnDownloadStarting;
                _web.CoreWebView2.NavigationStarting += delegate
                {
                    _chatInjected = false;
                    _chatInjecting = false;
                };
                _web.CoreWebView2.NavigationCompleted += OnNavigationCompleted;

                _web.Visible = true;
                _splash.Visible = false;
                _web.Source = new Uri("http://127.0.0.1:8080/");
            }
            catch (Exception ex)
            {
                if (_closing) return;
                MessageBox.Show(this,
                    Ui.T("Не удалось открыть окно Basalt.\n\n",
                         "Could not open the Basalt window.\n\n") + ex.Message +
                    Ui.T("\n\nЛог сервера: ", "\n\nServer log: ") + BasaltServer.LogPath,
                    "Basalt", MessageBoxButtons.OK, MessageBoxIcon.Error);
                Close();
            }
        }

        private void OnNewWindowRequested(object sender, CoreWebView2NewWindowRequestedEventArgs e)
        {
            // Links to other sites belong in the normal browser, not in the app.
            try
            {
                var uri = new Uri(e.Uri);
                if (uri.Host != "127.0.0.1" && uri.Host != "localhost")
                {
                    e.Handled = true;
                    Process.Start(new ProcessStartInfo(e.Uri) { UseShellExecute = true });
                }
            }
            catch { }
        }

        private void OnDownloadStarting(object sender, CoreWebView2DownloadStartingEventArgs e)
        {
            // WebView2 drops silent blob downloads after the first one, so every
            // export goes through a native Save dialog instead.
            try
            {
                var suggested = string.IsNullOrWhiteSpace(e.ResultFilePath)
                    ? "basalt-export"
                    : Path.GetFileName(e.ResultFilePath);
                if (string.IsNullOrWhiteSpace(suggested)) suggested = "basalt-export";

                using (var dialog = new SaveFileDialog())
                {
                    dialog.Title = Ui.T("Сохранить файл", "Save file");
                    dialog.FileName = suggested;
                    dialog.Filter = Ui.T(
                        "Markdown (*.md)|*.md|JSON (*.json)|*.json|Все файлы (*.*)|*.*",
                        "Markdown (*.md)|*.md|JSON (*.json)|*.json|All files (*.*)|*.*");
                    dialog.FilterIndex = suggested.EndsWith(".json", StringComparison.OrdinalIgnoreCase) ? 2 : 1;
                    if (dialog.ShowDialog(this) != DialogResult.OK)
                    {
                        e.Cancel = true;
                        return;
                    }
                    e.Handled = true;
                    e.ResultFilePath = dialog.FileName;
                }
            }
            catch
            {
                // Fall back to WebView2's default download handling.
            }
        }

        private async void OnNavigationCompleted(object sender, CoreWebView2NavigationCompletedEventArgs e)
        {
            if (_closing || _chatInjected || _chatInjecting || !e.IsSuccess || _web.CoreWebView2 == null)
                return;

            string path;
            try { path = new Uri(_web.CoreWebView2.Source).AbsolutePath; }
            catch { return; }
            if (path != "/" && path.Length != 0) return;

            _chatInjecting = true;
            try
            {
                var webDir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "web");
                var cssPath = Path.Combine(webDir, "chat.css");
                var jsPath = Path.Combine(webDir, "chat.js");
                if (!File.Exists(cssPath) || !File.Exists(jsPath))
                {
                    LogChatError("Chat assets not found: " + cssPath + " / " + jsPath);
                    return;
                }

                var css = File.ReadAllText(cssPath);
                var js = File.ReadAllText(jsPath);
                var installStyle =
                    "(function(){var s=document.getElementById('bchat-style');" +
                    "if(!s){s=document.createElement('style');s.id='bchat-style';" +
                    "(document.head||document.documentElement).appendChild(s);}" +
                    "s.textContent=" + JsonString(css) + ";})();";

                await _web.CoreWebView2.ExecuteScriptAsync(installStyle);
                await _web.CoreWebView2.ExecuteScriptAsync(js);
                _chatInjected = true;
            }
            catch (Exception ex)
            {
                LogChatError(ex.ToString());
            }
            finally
            {
                _chatInjecting = false;
            }
        }

        private static void LogChatError(string text)
        {
            try
            {
                File.AppendAllText(ChatErrorLog,
                    DateTime.Now.ToString("s") + " " + text + Environment.NewLine);
            }
            catch { }
        }

        private static string JsonString(string value)
        {
            var sb = new StringBuilder(value.Length + 16);
            sb.Append('"');
            foreach (var c in value)
            {
                switch (c)
                {
                    case '\\': sb.Append("\\\\"); break;
                    case '"': sb.Append("\\\""); break;
                    case '\n': sb.Append("\\n"); break;
                    case '\r': sb.Append("\\r"); break;
                    case '\t': sb.Append("\\t"); break;
                    default:
                        if (c < ' ')
                            sb.Append("\\u").Append(((int)c).ToString("x4"));
                        else
                            sb.Append(c);
                        break;
                }
            }
            sb.Append('"');
            return sb.ToString();
        }

        private void SetStatus(string text)
        {
            _status = text;
            if (!IsDisposed) _splash.Invalidate();
        }

        private void DrawSplash(object sender, PaintEventArgs e)
        {
            var g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;
            g.TextRenderingHint = System.Drawing.Text.TextRenderingHint.ClearTypeGridFit;
            var w = _splash.ClientSize.Width;
            var h = _splash.ClientSize.Height;

            if (_logo != null)
            {
                var size = 128;
                g.DrawImage(_logo, (w - size) / 2, h / 2 - 190, size, size);
            }

            using (var title = new Font("Segoe UI", 30f, FontStyle.Bold))
            using (var sub = new Font("Segoe UI", 12f, FontStyle.Regular))
            using (var note = new Font("Segoe UI", 10f, FontStyle.Regular))
            using (var white = new SolidBrush(Color.FromArgb(238, 241, 245)))
            using (var ember = new SolidBrush(Color.FromArgb(242, 102, 43)))
            using (var muted = new SolidBrush(Color.FromArgb(124, 136, 147)))
            {
                var titleFormat = new StringFormat { Alignment = StringAlignment.Center };
                var subFormat = new StringFormat { Alignment = StringAlignment.Center };
                var noteFormat = new StringFormat { Alignment = StringAlignment.Center };

                g.DrawString("Basalt", title, white,
                    new RectangleF(0, h / 2 - 42, w, 64), titleFormat);
                g.DrawString("Qwen4-35B-A3B", sub, ember,
                    new RectangleF(0, h / 2 + 28, w, 32), subFormat);
                g.DrawString(_status, note, muted,
                    new RectangleF(0, h / 2 + 76, w, 28), noteFormat);
            }
        }

        private static Icon LoadIcon()
        {
            var path = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "basalt.ico");
            if (File.Exists(path))
            {
                try { return new Icon(path); }
                catch { }
            }
            try { return Icon.ExtractAssociatedIcon(Application.ExecutablePath); }
            catch { return SystemIcons.Application; }
        }

        private static Image LoadLogo()
        {
            var path = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "basalt-256.png");
            if (!File.Exists(path)) return null;
            try
            {
                using (var img = Image.FromFile(path))
                    return new Bitmap(img);
            }
            catch { return null; }
        }

        protected override void OnHandleCreated(EventArgs e)
        {
            base.OnHandleCreated(e);
            try
            {
                var dark = 1;
                // DWMWA_USE_IMMERSIVE_DARK_MODE (20 on recent builds, 19 on older Windows 10)
                if (DwmSetWindowAttribute(Handle, 20, ref dark, sizeof(int)) != 0)
                    DwmSetWindowAttribute(Handle, 19, ref dark, sizeof(int));
            }
            catch { }
        }

        [DllImport("dwmapi.dll")]
        private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);
    }
}
