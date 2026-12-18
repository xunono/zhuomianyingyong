"use strict";
const electron = require("electron");
const node_path = require("node:path");
const node_fs = require("node:fs");
const utils = require("@electron-toolkit/utils");
const shuJuWenJianLuJing = node_path.join(electron.app.getPath("userData"), "usydata.json");
const chuShiXiangMuShuJu = [];
function zhuceXitongIpc() {
  electron.ipcMain.handle("dialog:selectFolder", async () => {
    const jieguo = await electron.dialog.showOpenDialog({
      properties: ["openDirectory", "createDirectory"],
      title: "选择本地实训所在文件夹"
    });
    if (jieguo.canceled || jieguo.filePaths.length === 0) {
      return null;
    }
    return jieguo.filePaths[0];
  });
  electron.ipcMain.handle("shell:openFolder", async (_, mubiaoLuJing) => {
    if (!mubiaoLuJing || mubiaoLuJing === "尚未关联有效的本地项目文件夹路径！") {
      return { success: false, message: "尚未关联有效的本地项目文件夹路径！" };
    }
    try {
      const cuowuXinxi = await electron.shell.openPath(mubiaoLuJing);
      if (cuowuXinxi) {
        return { success: false, message: cuowuXinxi };
      }
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  });
  electron.ipcMain.handle("data:load", async () => {
    try {
      if (!node_fs.existsSync(shuJuWenJianLuJing)) {
        const chuShiJson = JSON.stringify(chuShiXiangMuShuJu, null, 2);
        await node_fs.promises.writeFile(shuJuWenJianLuJing, chuShiJson, "utf-8");
        return chuShiXiangMuShuJu;
      }
      const neirong = await node_fs.promises.readFile(shuJuWenJianLuJing, "utf-8");
      return JSON.parse(neirong);
    } catch (error) {
      return chuShiXiangMuShuJu;
    }
  });
  electron.ipcMain.handle("data:save", async (_, xiangmuLieBiao) => {
    try {
      const shuJuWb = JSON.stringify(xiangmuLieBiao, null, 2);
      await node_fs.promises.writeFile(shuJuWenJianLuJing, shuJuWb, "utf-8");
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  });
}
let mainWindow;
function createWindow() {
  const iconPath = node_path.join(__dirname, "../../resources/icon.png");
  const chuangkouConfig = {
    title: "Usy Project Studio",
    width: 1200,
    height: 700,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: node_path.join(__dirname, "../preload/index.js"),
      sandbox: false,
      contextIsolation: true
    }
  };
  if (node_fs.existsSync(iconPath)) {
    chuangkouConfig.icon = iconPath;
  }
  mainWindow = new electron.BrowserWindow(chuangkouConfig);
  mainWindow.on("ready-to-show", () => {
    mainWindow.show();
  });
  mainWindow.webContents.setWindowOpenHandler((details) => {
    electron.shell.openExternal(details.url);
    return { action: "deny" };
  });
  if (utils.is.dev && process.env["ELECTRON_RENDERER_URL"]) {
    mainWindow.loadURL(process.env["ELECTRON_RENDERER_URL"]);
  } else {
    mainWindow.loadFile(node_path.join(__dirname, "../renderer/index.html"));
  }
}
electron.app.setAppUserModelId("com.usy.studio");
electron.app.setName("Usy Project Studio");
zhuceXitongIpc();
electron.app.whenReady().then(createWindow);
electron.app.on("activate", () => {
  if (electron.BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    electron.app.quit();
  }
});
