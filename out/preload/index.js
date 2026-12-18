"use strict";
const electron = require("electron");
const preload = require("@electron-toolkit/preload");
const api = {
  // 1. 调用原生文件夹选择窗口
  selectFolder: () => electron.ipcRenderer.invoke("dialog:selectFolder"),
  // 2. 唤起资源管理器打开指定目录
  openFolder: (mubiaoLuJing) => electron.ipcRenderer.invoke("shell:openFolder", mubiaoLuJing),
  // 3. 读取本地持久化数据
  loadData: () => electron.ipcRenderer.invoke("data:load"),
  // 4. 保存项目列表
  saveData: (xiangmuLieBiao) => electron.ipcRenderer.invoke("data:save", xiangmuLieBiao)
};
if (process.contextIsolated) {
  try {
    electron.contextBridge.exposeInMainWorld("electron", preload.electronAPI);
    electron.contextBridge.exposeInMainWorld("api", api);
  } catch (error) {
    console.error(error);
  }
} else {
  window.electron = preload.electronAPI;
  window.api = api;
}
