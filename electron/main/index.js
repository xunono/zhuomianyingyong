import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'node:path'
import { promises as fs, existsSync } from 'node:fs'
import { is } from '@electron-toolkit/utils'

// --------- 用户数据持久化 ---------
const shuJuWenJianLuJing = join(app.getPath('userData'), 'usydata.json')

// 初始项目数据（空，用户自行创建）
const chuShiXiangMuShuJu = []

// --------- 注册系统 IPC 通信 ---------
function zhuceXitongIpc() {
  // 1. 原生文件夹选择窗口
  ipcMain.handle('dialog:selectFolder', async () => {
    const jieguo = await dialog.showOpenDialog({
      properties: ['openDirectory', 'createDirectory'],
      title: '选择本地实训所在文件夹'
    })
    if (jieguo.canceled || jieguo.filePaths.length === 0) {
      return null
    }
    return jieguo.filePaths[0]
  })

  // 2. 唤起资源管理器打开指定目录
  ipcMain.handle('shell:openFolder', async (_, mubiaoLuJing) => {
    if (!mubiaoLuJing || mubiaoLuJing === '尚未关联有效的本地项目文件夹路径！') {
      return { success: false, message: '尚未关联有效的本地项目文件夹路径！' }
    }
    try {
      const cuowuXinxi = await shell.openPath(mubiaoLuJing)
      if (cuowuXinxi) {
        return { success: false, message: cuowuXinxi }
      }
      return { success: true }
    } catch (error) {
      return { success: false, message: error.message }
    }
  })

  // 3. 从本地磁盘读取项目与任务数据
  ipcMain.handle('data:load', async () => {
    try {
      if (!existsSync(shuJuWenJianLuJing)) {
        const chuShiJson = JSON.stringify(chuShiXiangMuShuJu, null, 2)
        await fs.writeFile(shuJuWenJianLuJing, chuShiJson, 'utf-8')
        return chuShiXiangMuShuJu
      }
      const neirong = await fs.readFile(shuJuWenJianLuJing, 'utf-8')
      return JSON.parse(neirong)
    } catch (error) {
      return chuShiXiangMuShuJu
    }
  })

  // 4. 将最新的项目与任务数据保存到电脑上
  ipcMain.handle('data:save', async (_, xiangmuLieBiao) => {
    try {
      const shuJuWb = JSON.stringify(xiangmuLieBiao, null, 2)
      await fs.writeFile(shuJuWenJianLuJing, shuJuWb, 'utf-8')
      return { success: true }
    } catch (error) {
      return { success: false, message: error.message }
    }
  })
}

// --------- 窗口创建 ---------
let mainWindow

function createWindow() {
  const iconPath = join(__dirname, '../../resources/icon.png')
  const chuangkouConfig = {
    title: 'Usy Project Studio',
    width: 1200,
    height: 700,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  }
  if (existsSync(iconPath)) {
    chuangkouConfig.icon = iconPath
  }
  mainWindow = new BrowserWindow(chuangkouConfig)

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  // 外部链接用系统浏览器打开
  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // 开发环境加载 dev server，生产环境加载构建产物
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// Windows 下设置 AppUserModelId（任务栏图标归属）
app.setAppUserModelId('com.usy.studio')
app.setName('Usy Project Studio')

// 注册 IPC（必须在 app.whenReady 之前）
zhuceXitongIpc()

app.whenReady().then(createWindow)

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
