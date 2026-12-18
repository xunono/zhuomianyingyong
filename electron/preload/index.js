import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// --------- 暴露给渲染进程的自定义 API ---------
const api = {
  // 1. 调用原生文件夹选择窗口
  selectFolder: () => ipcRenderer.invoke('dialog:selectFolder'),

  // 2. 唤起资源管理器打开指定目录
  openFolder: (mubiaoLuJing) => ipcRenderer.invoke('shell:openFolder', mubiaoLuJing),

  // 3. 读取本地持久化数据
  loadData: () => ipcRenderer.invoke('data:load'),

  // 4. 保存项目列表
  saveData: (xiangmuLieBiao) => ipcRenderer.invoke('data:save', xiangmuLieBiao)
}

// Use 'contextBridge' API to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
