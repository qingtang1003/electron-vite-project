import {
    app,
    BrowserWindow,
    Tray,
    Menu,
    ipcMain,
    nativeImage,
    BrowserWindowConstructorOptions,
    IpcMainEvent
} from 'electron';

import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import path from 'node:path'

const require = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null
//
// function createWindow() {
//   win = new BrowserWindow({
//     width: 320,
//     height: 507,
//     frame: false,
//     maximizable: false, // 明确启用最大化
//     // transparent: true,
//     resizable: false,
//     vibrancy: 'under-window', // macOS 毛玻璃效果
//     visualEffectState: 'active', // macOS 视觉效果状态
//     backgroundMaterial: 'mica', // Windows 11 Mica效果
//     titleBarStyle: 'hidden', // 可选：隐藏标题栏但保留边框
//     titleBarOverlay: {
//       // Windows 11 标题栏覆盖
//       color: '#ffffff00',
//       symbolColor: '#333333',
//       // height: 30
//     },
//     // icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
//     webPreferences: {
//       nodeIntegration: false,
//       contextIsolation: true,
//       preload: path.join(__dirname, 'preload.mjs'),
//     },
//   })
//
//   // Test active push message to Renderer-process.
//   win.webContents.on('did-finish-load', () => {
//     win?.webContents.send('main-process-message', (new Date).toLocaleString())
//   })
//   // // 添加上下文菜单
//   // win.webContents.on('context-menu', (e, params) => {
//   //   const menu = Menu.buildFromTemplate(contextMenuTemplate);
//   //   console.log('aaa');
//   //   menu.popup({ window: win });
//   // });
//
//
//   // win.webContents.setWindowOpenHandler(({ url, frameName, features }) => {
//   //   // 拦截所有新窗口创建请求
//   //   return {
//   //     action: 'allow', // 允许创建窗口
//   //     overrideBrowserWindowOptions: {
//   //       // 在这里定义新窗口的配置
//   //       titleBarOverlay: {
//   //         // Windows 11 标题栏覆盖
//   //         color: '#ffffff00',
//   //         symbolColor: '#333333',
//   //         // height: 30
//   //       },
//   //       webPreferences: {
//   //         // 新窗口的 Web 偏好设置
//   //         nodeIntegration: false,
//   //         contextIsolation: true
//   //       }
//   //     }
//   //   }
//   // })
//
//   win.webContents.on('did-create-window', (newWindow, details) => {
//     // 在这里为这个新窗口设置菜单为null
//     newWindow.setMenu(null)
//   })
//
//   if (VITE_DEV_SERVER_URL) {
//     win.loadURL(VITE_DEV_SERVER_URL)
//   } else {
//     // win.loadFile('dist/index.html')
//     win.loadFile(path.join(RENDERER_DIST, 'index.html'))
//   }
// }
// let tray = null
//
// function createTray() {
//   // 创建托盘图标
//   const iconPath = path.join(process.env.VITE_PUBLIC, 'assets', 'test.png')
//   console.log(iconPath)
//   tray = new Tray(iconPath)
//
//   // 托盘悬停提示
//   tray.setToolTip('我的应用')
//
//   // 创建托盘上下文菜单
//   const contextMenu = Menu.buildFromTemplate([
//     {
//       label: '显示窗口',
//       click: () => {
//         // showWindow()
//       }
//     },
//     {
//       label: '退出',
//       click: () => {
//         // app.isQuitting = true
//         app.quit()
//       }
//     }
//   ])
//
//   // 设置托盘菜单
//   tray.setContextMenu(contextMenu)
//
//   // 点击托盘图标显示/隐藏窗口
//   tray.on('click', () => {
//     // toggleWindow()
//   })
//
//   // 双击托盘图标（某些平台）
//   tray.on('double-click', () => {
//     // toggleWindow()
//   })
// }
//
// // Quit when all windows are closed, except on macOS. There, it's common
// // for applications and their menu bar to stay active until the user quits
// // explicitly with Cmd + Q.
// app.on('window-all-closed', () => {
//   if (process.platform !== 'darwin') {
//     app.quit()
//     win = null
//   }
// })
//
// // app.on('browser-window-created', (event, window) => {
// //   window.setMenu(null)
// // })
//
// app.on('activate', () => {
//   if (BrowserWindow.getAllWindows().length === 0) {
//     createWindow()
//   }
// })
//
// app.whenReady().then(() => {
//
//   createWindow()
//
//   createTray()
// })

// 定义窗口类型
type WindowType = 'main' | 'settings' | 'secondary' | string;

// 窗口选项接口
interface WindowOptions {
    title?: string;
    url?: string;
    loadURL?: string;
    width?: number;
    height?: number;
    show?: boolean;

    [key: string]: any; // 允许其他选项
}

// 自定义菜单项
interface MenuItem {
    id: number;
    label: string;
}

// 窗口元数据
interface WindowMetadata {
    id: number;
    type: WindowType;
    title: string;
}

// 窗口管理器类
class WindowManager {
    private windows: Map<number, BrowserWindow> = new Map();
    private windowMetadata: Map<number, WindowMetadata> = new Map();
    private nextWindowId: number = 1;
    private trayControllerWindowId: number | null = null;
    private tray: Tray | null = null;
    private appQuitting: boolean = false;

    // 初始化应用
    public init(): void {
        app.on('ready', () => {

            this.createTray();
            // this.createWindow('main', {
            //     width: 1030,
            //     height: 830,
            //     show: false,
            //     movable: true,
            //     resizable: true,
            //     // frame: false,
            //     titleBarStyle: 'hidden', // 可选：隐藏标题栏但保留边框
            //     // transparent: true,
            //     titleBarOverlay: {
            //         color: '#ffffff00',
            //         symbolColor: '#333333',
            //     },
            //     loadURL: VITE_DEV_SERVER_URL + 'main/chat'
            // })

            this.createWindow('login',
                {
                    width: 320,
                    height: 507,
                    frame: false,
                    maximizable: false, // 明确启用最大化
                    // transparent: true,
                    resizable: false,
                    vibrancy: 'under-window', // macOS 毛玻璃效果
                    visualEffectState: 'active', // macOS 视觉效果状态
                    backgroundMaterial: 'mica', // Windows 11 Mica效果
                    titleBarStyle: 'hidden', // 可选：隐藏标题栏但保留边框
                    titleBarOverlay: {
                        // Windows 11 标题栏覆盖
                        color: '#ffffff00',
                        symbolColor: '#333333',
                        // height: 30
                    },
                    // icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
                    loadURL: VITE_DEV_SERVER_URL ? VITE_DEV_SERVER_URL : '',
                    url: VITE_DEV_SERVER_URL ? '' : path.join(RENDERER_DIST, 'index.html')
                });
        });

        app.on('window-all-closed', () => {
            // 不退出应用，保持托盘运行
            if (process.platform !== 'darwin') {
                // 不调用 app.quit()
            }
        });

        app.on('before-quit', () => {
            this.appQuitting = true;
        });

        this.setupIPC();
    }

    // 创建托盘
    private createTray(): void {
        const iconPath = path.join(process.env.VITE_PUBLIC, 'assets', 'test.png')
        const trayIcon = nativeImage.createFromPath(iconPath);

        this.tray = new Tray(trayIcon.resize({width: 16, height: 16}));
        this.updateTrayMenu();

        // 点击托盘图标显示/隐藏窗口
        this.tray.on('click', () => {
            if (this.trayControllerWindowId) {
                const win = this.windows.get(this.trayControllerWindowId);
                if (win) {
                    if (win.isVisible()) {
                        win.hide();
                    } else {
                        if (win.isMinimized()) win.restore();
                        win.show();
                    }
                }
            }
        });
    }

    // 更新托盘菜单
    private updateTrayMenu(): void {
        if (!this.tray) return;

        const template: Electron.MenuItemConstructorOptions[] = [
            {
                label: '显示主窗口',
                click: () => {
                    if (this.trayControllerWindowId) {
                        const win = this.windows.get(this.trayControllerWindowId);
                        if (win) {
                            if (win.isMinimized()) win.restore();
                            win.show();
                        }
                    }
                }
            },
            {type: 'separator'}
        ];

        // 添加窗口列表
        this.windows.forEach((win, id) => {
            const metadata = this.windowMetadata.get(id);
            if (metadata) {
                template.push({
                    label: `${metadata.title} ${id === this.trayControllerWindowId ? '(托盘控制)' : ''}`,
                    click: () => {
                        if (win.isMinimized()) win.restore();
                        win.show();
                    }
                });
            }
        });

        template.push({type: 'separator'});

        // 创建子菜单
        const submenu: Electron.MenuItemConstructorOptions[] = [];
        this.windows.forEach((win, id) => {
            const metadata = this.windowMetadata.get(id);
            if (metadata) {
                submenu.push({
                    label: metadata.title,
                    type: 'radio',
                    checked: id === this.trayControllerWindowId,
                    click: () => this.setTrayController(id)
                });
            }
        });

        template.push({
            label: '设置托盘控制器',
            submenu: submenu
        });

        template.push({type: 'separator'});

        template.push({
            label: '退出',
            click: () => {
                this.appQuitting = true;
                app.quit();
            }
        });

        const contextMenu = Menu.buildFromTemplate(template);
        this.tray.setContextMenu(contextMenu);
    }

    // 创建新窗口
    public createWindow(type: WindowType, options: WindowOptions = {}): number {
        const windowId = this.nextWindowId++;
        const winOptions: BrowserWindowConstructorOptions = {
            width: options.width || 800,
            height: options.height || 600,
            ...options,
            webPreferences: {
                // nodeIntegration: true,
                // contextIsolation: false,
                nodeIntegration: false,
                contextIsolation: true,
                preload: path.join(__dirname, 'preload.mjs'),
            }
        };

        const win = new BrowserWindow(winOptions);
        const title = options.title || `窗口 ${windowId}`;
        // win.webContents.openDevTools()

        // 设置窗口标题
        win.setTitle(title);

        // 存储元数据
        this.windowMetadata.set(windowId, {
            id: windowId,
            type: type,
            title: title
        });

        // 添加到窗口管理器
        this.windows.set(windowId, win);

        // 加载URL
        if (options.url || options.route) {
            if(options.route){
                win.loadFile(path.join(RENDERER_DIST, 'index.html'), { hash: options.route });
            } else win.loadFile(options.url);
        } else if (options.loadURL) {
            win.loadURL(options.loadURL);
        }
        // 窗口事件处理
        win.on('close', (event: Electron.Event) => {
            if (!this.appQuitting) {
                event.preventDefault();
                win.hide();
                this.updateTrayMenu();
            }
        });

        win.on('closed', () => {
            this.windows.delete(windowId);
            this.windowMetadata.delete(windowId);

            // 如果关闭的是托盘控制器，选择新的控制器
            if (windowId === this.trayControllerWindowId && this.windows.size > 0) {
                const firstWindowId = Array.from(this.windows.keys())[0];
                this.setTrayController(firstWindowId);
            }

            this.updateTrayMenu();
        });

        win.webContents.on('did-finish-load', () => {
            win?.webContents.send('main-process-message', (new Date).toLocaleString())
            // 如果是第一个窗口，设置为托盘控制器
            if (this.windows.size === 1) {
                this.setTrayController(windowId);
            }
            if(!options.menu) win.setMenu(null)
            if(!options.show) win.show();
            this.updateTrayMenu();
        });

        return windowId;
    }

    // 设置托盘控制器
    private setTrayController(windowId: number): void {
        const win = this.windows.get(windowId);
        if (!win) return;

        // 通知旧控制器失去控制权
        if (this.trayControllerWindowId !== null && this.windows.has(this.trayControllerWindowId)) {
            const oldController = this.windows.get(this.trayControllerWindowId);
            if (oldController && !oldController.isDestroyed()) {
                oldController.webContents.send('tray-control-changed', false);
            }
        }

        // 设置新控制器
        this.trayControllerWindowId = windowId;
        win.webContents.send('tray-control-changed', true);

        this.updateTrayMenu();
    }

    // 关闭窗口
    public closeWindow(windowId: number): void {
        const win = this.windows.get(windowId);
        if (win) {
            win.close();
        }
    }

    // 获取窗口
    public getWindow(windowId: number): BrowserWindow | undefined {
        return this.windows.get(windowId);
    }

    // 获取窗口元数据
    public getWindowMetadata(windowId: number): WindowMetadata | undefined {
        return this.windowMetadata.get(windowId);
    }

    // 获取所有窗口
    public getAllWindows(): BrowserWindow[] {
        return Array.from(this.windows.values());
    }

    // 获取所有窗口元数据
    public getAllWindowMetadata(): WindowMetadata[] {
        return Array.from(this.windowMetadata.values());
    }

    // 设置IPC通信
    private setupIPC(): void {
        // 窗口控制
        ipcMain.handle('create-window', (event: IpcMainEvent, type: WindowType, options: WindowOptions) => {
            return this.createWindow(type, options);
        });

        ipcMain.on('open-new-window', (event: IpcMainEvent, type: WindowType, options: WindowOptions) => {
            this.createWindow(type, options)
        });

        // // 处理窗口控制事件
        ipcMain.on('window-control', (event: IpcMainEvent, action:string) => {
            const win: BrowserWindow = BrowserWindow.fromWebContents(event.sender);

            switch (action) {
                case 'minimize':
                    win.minimize();
                    break;
                case 'maximize':
                    if (win.isMaximized()) {
                        win.unmaximize();
                    } else {
                        win.maximize();
                    }
                    break;
                case 'close':
                    win.close();
                    break;
            }
        });


        ipcMain.on('request-close-window', (event: IpcMainEvent) => {
            const win = BrowserWindow.fromWebContents(event.sender);
            if (win) {
                win.close();
            }
        });


        ipcMain.handle('close-window', (event: IpcMainEvent, windowId: number) => {
            this.closeWindow(windowId);
        });

        ipcMain.handle('get-window-id', (event: IpcMainEvent) => {
            const win = BrowserWindow.fromWebContents(event.sender);
            if (!win) return null;

            // 通过查找元数据来获取窗口ID
            for (const [id, window] of this.windows.entries()) {
                if (window === win) {
                    return id;
                }
            }
            return null;
        });

        ipcMain.handle('is-tray-controller', (event: IpcMainEvent) => {
            const win = BrowserWindow.fromWebContents(event.sender);
            if (!win) return false;

            // 通过查找元数据来获取窗口ID
            for (const [id, window] of this.windows.entries()) {
                if (window === win) {
                    return id === this.trayControllerWindowId;
                }
            }
            return false;
        });

        // 托盘控制
        ipcMain.on('update-tray-menu', (event: IpcMainEvent, menuItems: MenuItem[]) => {
            const win = BrowserWindow.fromWebContents(event.sender);
            if (!win) return;

            // 通过查找元数据来获取窗口ID
            let windowId: number | null = null;
            for (const [id, window] of this.windows.entries()) {
                if (window === win) {
                    windowId = id;
                    break;
                }
            }

            // 只有托盘控制器可以更新菜单
            if (windowId !== null && windowId === this.trayControllerWindowId) {
                this.updateTrayMenuWithItems(menuItems);
            }
        });

        ipcMain.on('set-tray-icon', (event: IpcMainEvent, iconPath: string) => {
            const win = BrowserWindow.fromWebContents(event.sender);
            if (!win) return;

            // 通过查找元数据来获取窗口ID
            let windowId: number | null = null;
            for (const [id, window] of this.windows.entries()) {
                if (window === win) {
                    windowId = id;
                    break;
                }
            }

            // 只有托盘控制器可以设置图标
            if (windowId !== null && windowId === this.trayControllerWindowId && this.tray) {
                try {
                    const trayIcon = nativeImage.createFromPath(iconPath);
                    this.tray.setImage(trayIcon.resize({width: 16, height: 16}));
                } catch (error) {
                    console.error('设置托盘图标失败:', error);
                }
            }
        });

        ipcMain.on('set-tray-tooltip', (event: IpcMainEvent, tooltip: string) => {
            const win = BrowserWindow.fromWebContents(event.sender);
            if (!win) return;

            // 通过查找元数据来获取窗口ID
            let windowId: number | null = null;
            for (const [id, window] of this.windows.entries()) {
                if (window === win) {
                    windowId = id;
                    break;
                }
            }

            // 只有托盘控制器可以设置提示
            if (windowId !== null && windowId === this.trayControllerWindowId && this.tray) {
                this.tray.setToolTip(tooltip);
            }
        });

        // 控制器请求
        ipcMain.on('request-tray-control', (event: IpcMainEvent) => {
            const win = BrowserWindow.fromWebContents(event.sender);
            if (!win) return;

            // 通过查找元数据来获取窗口ID
            let windowId: number | null = null;
            for (const [id, window] of this.windows.entries()) {
                if (window === win) {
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
    private updateTrayMenuWithItems(menuItems: MenuItem[]): void {
        if (!this.tray) return;

        const template: Electron.MenuItemConstructorOptions[] = [
            {
                label: '显示主窗口',
                click: () => {
                    if (this.trayControllerWindowId) {
                        const win = this.windows.get(this.trayControllerWindowId);
                        if (win) {
                            if (win.isMinimized()) win.restore();
                            win.show();
                        }
                    }
                }
            },
            {type: 'separator'}
        ];

        // 添加自定义菜单项
        menuItems.forEach(item => {
            template.push({
                label: item.label,
                click: () => {
                    if (this.trayControllerWindowId) {
                        const controller = this.windows.get(this.trayControllerWindowId);
                        if (controller) {
                            controller.webContents.send('tray-menu-click', item.id);
                        }
                    }
                }
            });
        });

        template.push({type: 'separator'});

        // 添加窗口列表
        this.windows.forEach((win, id) => {
            const metadata = this.windowMetadata.get(id);
            if (metadata) {
                template.push({
                    label: `${metadata.title} ${id === this.trayControllerWindowId ? '(托盘控制)' : ''}`,
                    click: () => {
                        if (win.isMinimized()) win.restore();
                        win.show();
                    }
                });
            }
        });

        template.push({type: 'separator'});

        template.push({
            label: '退出',
            click: () => {
                this.appQuitting = true;
                app.quit();
            }
        });

        const contextMenu = Menu.buildFromTemplate(template);
        this.tray.setContextMenu(contextMenu);
    }
}

// 创建窗口管理器实例
const windowManager = new WindowManager();
windowManager.init();


//
// ipcMain.handle('open-child-window', async (event, url) => {
//     // 获取父窗口
//     const parentWindow = BrowserWindow.fromWebContents(event.sender)
//
//     // 创建子窗口
//     const childWindow = new BrowserWindow({
//         width: 600,
//         height: 400,
//         parent: parentWindow, // 关键：设置父窗口
//         modal: true,          // 设置为模态窗口
//         show: false,
//         webPreferences: {
//             nodeIntegration: true,
//             contextIsolation: false
//         }
//     })
//
//     // 加载内容
//     await childWindow.loadURL(url)
//
//     // 显示窗口
//     childWindow.show()
//
//     // 返回窗口ID或其他标识
//     return childWindow.id
// })

