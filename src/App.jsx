import { useState, useEffect } from 'react'
import { Layout } from 'antd'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import Tasks from './pages/Tasks'
import './App.css'
const { Header, Content } = Layout

export default function App() {
  const [current, setCurrent] = useState('dashboard')
  const [projects, setProjects] = useState([])
  const [dataLoaded, setDataLoaded] = useState(false)

  // 启动时从本地文件加载数据
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await window.api.loadData()
        setProjects(data || [])
      } catch {
        setProjects([])
      }
      setDataLoaded(true)
    }
    loadData()
  }, [])

  // 数据变化时自动保存到本地
  useEffect(() => {
    if (dataLoaded) {
      window.api.saveData(projects)
    }
  }, [projects, dataLoaded])

  // 新增项目
  const handleAddProject = (newProject) => {
    const projectWithTasks = { ...newProject, tasks: newProject.tasks || [] }
    setProjects([projectWithTasks, ...projects])
  }

  // 编辑项目
  const handleEditProject = (projectId, updates) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, ...updates } : p))
    )
  }

  // 删除项目（含名下任务）
  const handleDeleteProject = (projectId) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId))
  }

  // 新增任务
  const handleAddTask = (projectId, taskTitle) => {
    const newTask = { id: `t_${Date.now()}`, title: taskTitle, completed: false }
    setProjects((prev) =>
      prev.map((item) => {
        if (item.id === projectId) {
          return { ...item, tasks: [...(item.tasks || []), newTask] }
        }
        return item
      })
    )
  }

  // 切换任务完成状态
  const handleToggleTask = (projectId, taskId) => {
    setProjects((prev) =>
      prev.map((item) => {
        if (item.id === projectId) {
          return {
            ...item,
            tasks: (item.tasks || []).map((task) =>
              task.id === taskId ? { ...task, completed: !task.completed } : task
            )
          }
        }
        return item
      })
    )
  }

  // 删除任务
  const handleDeleteTask = (projectId, taskId) => {
    setProjects((prev) =>
      prev.map((item) => {
        if (item.id === projectId) {
          return { ...item, tasks: (item.tasks || []).filter((task) => task.id !== taskId) }
        }
        return item
      })
    )
  }

  const handleMenuChange = (key) => { setCurrent(key) }

  return (
    <Layout className="zhuomianbianju">
      <Sidebar current={current} onMenuChange={handleMenuChange} />
      <Layout>
        <Header className="dingbutoubu">
          <span>USY 项目制教学桌面工作平台</span>
        </Header>
        <Content className="neirongquyu">
          {current === 'dashboard' && (
            <Dashboard projectList={projects} onNavigate={handleMenuChange} />
          )}
          {current === 'projects' && (
            <Projects
              projectList={projects}
              onAddProject={handleAddProject}
              onEditProject={handleEditProject}
              onDeleteProject={handleDeleteProject}
            />
          )}
          {current === 'tasks' && (
            <Tasks
              projectList={projects}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}
        </Content>
      </Layout>
    </Layout>
  )
}
