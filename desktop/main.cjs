const { app, BrowserWindow, session, Menu } = require("electron");
const path = require("node:path");
app.setName("The Night Post");
app.commandLine.appendSwitch("disable-background-networking");
app.commandLine.appendSwitch("disable-component-update");
let win;
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  session.defaultSession.webRequest.onBeforeRequest(
    { urls: ["http://*/*", "https://*/*"] },
    (_event, respond) => respond({ cancel: true }),
  );
  win = new BrowserWindow({
    title: "The Night Post",
    backgroundColor: "#0a1824",
    width: 1456,
    height: 856,
    minWidth: 850,
    minHeight: 540,
    autoHideMenuBar: true,
    show: false,
    icon: path.join(__dirname, "night.png"),
    webPreferences: {
      autoplayPolicy: "no-user-gesture-required",
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      spellcheck: false,
      devTools: false,
    },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (evt) => evt.preventDefault());
  win.on("ready-to-show", () => {
    win.show();
    win.focus();
  });
  win.loadFile(path.join(__dirname, "index.html"));
});
app.on("window-all-closed", () => app.quit());
