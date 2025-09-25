var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { app, nativeImage, Tray, Menu, BrowserWindow, ipcMain } from "electron";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
process.env.APP_ROOT = path.join(__dirname, "..");
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
const MAIN_DIST = path.join(process.env.APP_ROOT, "dist-electron");
const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, "public") : RENDERER_DIST;
class WindowManager {
  constructor() {
    __publicField(this, "windows", /* @__PURE__ */ new Map());
    __publicField(this, "windowMetadata", /* @__PURE__ */ new Map());
    __publicField(this, "nextWindowId", 1);
    __publicField(this, "trayControllerWindowId", null);
    __publicField(this, "tray", null);
    __publicField(this, "appQuitting", false);
  }
  // 初始化应用
  init() {
    app.on("ready", () => {
      this.createTray();
      this.createWindow(
        "login",
        {
          width: 320,
          height: 507,
          frame: false,
          maximizable: false,
          // 明确启用最大化
          // transparent: true,
          resizable: false,
          vibrancy: "under-window",
          // macOS 毛玻璃效果
          visualEffectState: "active",
          // macOS 视觉效果状态
          backgroundMaterial: "mica",
          // Windows 11 Mica效果
          titleBarStyle: "hidden",
          // 可选：隐藏标题栏但保留边框
          titleBarOverlay: {
            // Windows 11 标题栏覆盖
            color: "#ffffff00",
            symbolColor: "#333333"
            // height: 30
          },
          // icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
          loadURL: VITE_DEV_SERVER_URL ? VITE_DEV_SERVER_URL : "",
          url: VITE_DEV_SERVER_URL ? "" : path.join(RENDERER_DIST, "index.html")
        }
      );
    });
    app.on("window-all-closed", () => {
      if (process.platform !== "darwin") ;
    });
    app.on("before-quit", () => {
      this.appQuitting = true;
    });
    this.setupIPC();
  }
  // 创建托盘
  createTray() {
    const iconPath = path.join(process.env.VITE_PUBLIC, "assets", "test.png");
    const trayIcon = nativeImage.createFromPath(iconPath);
    this.tray = new Tray(trayIcon.resize({ width: 16, height: 16 }));
    this.updateTrayMenu();
    this.tray.on("click", () => {
      if (this.trayControllerWindowId) {
        const win2 = this.windows.get(this.trayControllerWindowId);
        if (win2) {
          if (win2.isVisible()) {
            win2.hide();
          } else {
            if (win2.isMinimized()) win2.restore();
            win2.show();
          }
        }
      }
    });
  }
  // 更新托盘菜单
  updateTrayMenu() {
    if (!this.tray) return;
    const template = [
      {
        label: "显示主窗口",
        click: () => {
          if (this.trayControllerWindowId) {
            const win2 = this.windows.get(this.trayControllerWindowId);
            if (win2) {
              if (win2.isMinimized()) win2.restore();
              win2.show();
            }
          }
        }
      },
      { type: "separator" }
    ];
    this.windows.forEach((win2, id) => {
      const metadata = this.windowMetadata.get(id);
      if (metadata) {
        template.push({
          label: `${metadata.title} ${id === this.trayControllerWindowId ? "(托盘控制)" : ""}`,
          click: () => {
            if (win2.isMinimized()) win2.restore();
            win2.show();
          }
        });
      }
    });
    template.push({ type: "separator" });
    const submenu = [];
    this.windows.forEach((win2, id) => {
      const metadata = this.windowMetadata.get(id);
      if (metadata) {
        submenu.push({
          label: metadata.title,
          type: "radio",
          checked: id === this.trayControllerWindowId,
          click: () => this.setTrayController(id)
        });
      }
    });
    template.push({
      label: "设置托盘控制器",
      submenu
    });
    template.push({ type: "separator" });
    template.push({
      label: "退出",
      click: () => {
        this.appQuitting = true;
        app.quit();
      }
    });
    const contextMenu = Menu.buildFromTemplate(template);
    this.tray.setContextMenu(contextMenu);
  }
  // 创建新窗口
  createWindow(type, options = {}) {
    const windowId = this.nextWindowId++;
    const winOptions = {
      width: options.width || 800,
      height: options.height || 600,
      ...options,
      webPreferences: {
        // nodeIntegration: true,
        // contextIsolation: false,
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, "preload.mjs")
      }
    };
    const win2 = new BrowserWindow(winOptions);
    const title = options.title || `窗口 ${windowId}`;
    win2.setTitle(title);
    this.windowMetadata.set(windowId, {
      id: windowId,
      type,
      title
    });
    this.windows.set(windowId, win2);
    if (options.url || options.route) {
      if (options.route) {
        win2.loadFile(path.join(RENDERER_DIST, "index.html"), { hash: options.route });
      } else win2.loadFile(options.url);
    } else if (options.loadURL) {
      win2.loadURL(options.loadURL);
    }
    win2.on("close", (event) => {
      if (!this.appQuitting) {
        event.preventDefault();
        win2.hide();
        this.updateTrayMenu();
      }
    });
    win2.on("closed", () => {
      this.windows.delete(windowId);
      this.windowMetadata.delete(windowId);
      if (windowId === this.trayControllerWindowId && this.windows.size > 0) {
        const firstWindowId = Array.from(this.windows.keys())[0];
        this.setTrayController(firstWindowId);
      }
      this.updateTrayMenu();
    });
    win2.webContents.on("did-finish-load", () => {
      win2 == null ? void 0 : win2.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
      if (this.windows.size === 1) {
        this.setTrayController(windowId);
      }
      if (!options.menu) win2.setMenu(null);
      if (!options.show) win2.show();
      this.updateTrayMenu();
    });
    return windowId;
  }
  // 设置托盘控制器
  setTrayController(windowId) {
    const win2 = this.windows.get(windowId);
    if (!win2) return;
    if (this.trayControllerWindowId !== null && this.windows.has(this.trayControllerWindowId)) {
      const oldController = this.windows.get(this.trayControllerWindowId);
      if (oldController && !oldController.isDestroyed()) {
        oldController.webContents.send("tray-control-changed", false);
      }
    }
    this.trayControllerWindowId = windowId;
    win2.webContents.send("tray-control-changed", true);
    this.updateTrayMenu();
  }
  // 关闭窗口
  closeWindow(windowId) {
    const win2 = this.windows.get(windowId);
    if (win2) {
      win2.close();
    }
  }
  // 获取窗口
  getWindow(windowId) {
    return this.windows.get(windowId);
  }
  // 获取窗口元数据
  getWindowMetadata(windowId) {
    return this.windowMetadata.get(windowId);
  }
  // 获取所有窗口
  getAllWindows() {
    return Array.from(this.windows.values());
  }
  // 获取所有窗口元数据
  getAllWindowMetadata() {
    return Array.from(this.windowMetadata.values());
  }
  // 设置IPC通信
  setupIPC() {
    ipcMain.handle("create-window", (event, type, options) => {
      return this.createWindow(type, options);
    });
    ipcMain.on("open-new-window", (event, type, options) => {
      this.createWindow(type, options);
    });
    ipcMain.on("window-control", (event, action) => {
      const win2 = BrowserWindow.fromWebContents(event.sender);
      switch (action) {
        case "minimize":
          win2.minimize();
          break;
        case "maximize":
          if (win2.isMaximized()) {
            win2.unmaximize();
          } else {
            win2.maximize();
          }
          break;
        case "close":
          win2.close();
          break;
      }
    });
    ipcMain.on("request-close-window", (event) => {
      const win2 = BrowserWindow.fromWebContents(event.sender);
      if (win2) {
        win2.close();
      }
    });
    ipcMain.handle("close-window", (event, windowId) => {
      this.closeWindow(windowId);
    });
    ipcMain.handle("get-window-id", (event) => {
      const win2 = BrowserWindow.fromWebContents(event.sender);
      if (!win2) return null;
      for (const [id, window] of this.windows.entries()) {
        if (window === win2) {
          return id;
        }
      }
      return null;
    });
    ipcMain.handle("is-tray-controller", (event) => {
      const win2 = BrowserWindow.fromWebContents(event.sender);
      if (!win2) return false;
      for (const [id, window] of this.windows.entries()) {
        if (window === win2) {
          return id === this.trayControllerWindowId;
        }
      }
      return false;
    });
    ipcMain.on("update-tray-menu", (event, menuItems) => {
      const win2 = BrowserWindow.fromWebContents(event.sender);
      if (!win2) return;
      let windowId = null;
      for (const [id, window] of this.windows.entries()) {
        if (window === win2) {
          windowId = id;
          break;
        }
      }
      if (windowId !== null && windowId === this.trayControllerWindowId) {
        this.updateTrayMenuWithItems(menuItems);
      }
    });
    ipcMain.on("set-tray-icon", (event, iconPath) => {
      const win2 = BrowserWindow.fromWebContents(event.sender);
      if (!win2) return;
      let windowId = null;
      for (const [id, window] of this.windows.entries()) {
        if (window === win2) {
          windowId = id;
          break;
        }
      }
      if (windowId !== null && windowId === this.trayControllerWindowId && this.tray) {
        try {
          const trayIcon = nativeImage.createFromPath(iconPath);
          this.tray.setImage(trayIcon.resize({ width: 16, height: 16 }));
        } catch (error) {
          console.error("设置托盘图标失败:", error);
        }
      }
    });
    ipcMain.on("set-tray-tooltip", (event, tooltip) => {
      const win2 = BrowserWindow.fromWebContents(event.sender);
      if (!win2) return;
      let windowId = null;
      for (const [id, window] of this.windows.entries()) {
        if (window === win2) {
          windowId = id;
          break;
        }
      }
      if (windowId !== null && windowId === this.trayControllerWindowId && this.tray) {
        this.tray.setToolTip(tooltip);
      }
    });
    ipcMain.on("request-tray-control", (event) => {
      const win2 = BrowserWindow.fromWebContents(event.sender);
      if (!win2) return;
      let windowId = null;
      for (const [id, window] of this.windows.entries()) {
        if (window === win2) {
          windowId = id;
          break;
        }
      }
      if (windowId !== null) {
        this.setTrayController(windowId);
      }
    });
  }
  // 使用自定义项更新托盘菜单
  updateTrayMenuWithItems(menuItems) {
    if (!this.tray) return;
    const template = [
      {
        label: "显示主窗口",
        click: () => {
          if (this.trayControllerWindowId) {
            const win2 = this.windows.get(this.trayControllerWindowId);
            if (win2) {
              if (win2.isMinimized()) win2.restore();
              win2.show();
            }
          }
        }
      },
      { type: "separator" }
    ];
    menuItems.forEach((item) => {
      template.push({
        label: item.label,
        click: () => {
          if (this.trayControllerWindowId) {
            const controller = this.windows.get(this.trayControllerWindowId);
            if (controller) {
              controller.webContents.send("tray-menu-click", item.id);
            }
          }
        }
      });
    });
    template.push({ type: "separator" });
    this.windows.forEach((win2, id) => {
      const metadata = this.windowMetadata.get(id);
      if (metadata) {
        template.push({
          label: `${metadata.title} ${id === this.trayControllerWindowId ? "(托盘控制)" : ""}`,
          click: () => {
            if (win2.isMinimized()) win2.restore();
            win2.show();
          }
        });
      }
    });
    template.push({ type: "separator" });
    template.push({
      label: "退出",
      click: () => {
        this.appQuitting = true;
        app.quit();
      }
    });
    const contextMenu = Menu.buildFromTemplate(template);
    this.tray.setContextMenu(contextMenu);
  }
}
const windowManager = new WindowManager();
windowManager.init();
export {
  MAIN_DIST,
  RENDERER_DIST,
  VITE_DEV_SERVER_URL
};
