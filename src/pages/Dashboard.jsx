import { Card, Row, Col, Statistic, Progress, Tag, List, Empty, Button, Space } from 'antd'
import {
  ProjectOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  RiseOutlined,
  RightOutlined
} from '@ant-design/icons'
import './Dashboard.css'

export default function Dashboard({ projectList = [], onNavigate }) {
  const totalProjects = projectList.length
  const allTasks = projectList.flatMap((project) =>
    (project.tasks || []).map((task) => ({ ...task, projectName: project.name }))
  )
  const totalTasks = allTasks.length
  const completedTasks = allTasks.filter((task) => task.completed).length
  const pendingTasks = allTasks.filter((task) => !task.completed)
  const percent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100)

  const tongjiKa = [
    { key: 'projects', title: '教学项目', value: totalProjects, suffix: '个', icon: <ProjectOutlined />, color: '#1677ff' },
    { key: 'tasks', title: '任务总数', value: totalTasks, suffix: '项', icon: <RiseOutlined />, color: '#722ed1' },
    { key: 'completed', title: '已完成任务', value: completedTasks, suffix: '项', icon: <CheckCircleOutlined />, color: '#52c41a' },
    { key: 'pending', title: '待推进任务', value: pendingTasks.length, suffix: '项', icon: <ClockCircleOutlined />, color: '#faad14' }
  ]

  return (
    <div className="gongzuotai">
      {/* 标题区 */}
      <div className="daohangbiaoti">
        <h2>工作台首页</h2>
        <p>教学项目与实训任务的整体完成情况一览</p>
      </div>

      {/* 顶部数据统计卡片 */}
      <Row gutter={[16, 16]} className="tongjixing">
        {tongjiKa.map((item) => (
          <Col xs={24} sm={12} lg={6} key={item.key}>
            <Card bodyStyle={{ padding: '20px' }}>
              <Statistic
                title={
                  <span className="tongjika-title">
                    <span className="tongjika-icon" style={{ color: item.color }}>{item.icon}</span>
                    {item.title}
                  </span>
                }
                value={item.value}
                suffix={<span className="tongjika-suffix">{item.suffix}</span>}
                valueStyle={{ fontSize: '28px', fontWeight: 'bold', color: '#262626' }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        {/* 各项目完成进度 */}
        <Col xs={24} lg={14}>
          <Card
            title="项目完成进度"
            style={{ height: '100%' }}
            extra={
              onNavigate && (
                <Button type="link" size="small" onClick={() => onNavigate('projects')}>
                  全部项目 <RightOutlined />
                </Button>
              )
            }
          >
            {totalProjects === 0 ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="还没有教学项目，先去【项目管理】创建一个吧" />
            ) : (
              <Space direction="vertical" size={20} style={{ width: '100%' }}>
                {projectList.map((project) => {
                  const tasks = project.tasks || []
                  const done = tasks.filter((task) => task.completed).length
                  const rate = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100)
                  return (
                    <div key={project.id}>
                      <div className="xiangmu-jindu-hang">
                        <span className="xiangmu-jindu-name">{project.name}</span>
                        <span className="xiangmu-jindu-shuzi">{done} / {tasks.length} 项已完成</span>
                      </div>
                      <Progress
                        percent={rate}
                        size="small"
                        status={rate >= 100 ? 'success' : 'active'}
                        strokeColor={{ '0%': '#108ee9', '100%': '#52c41a' }}
                      />
                    </div>
                  )
                })}
              </Space>
            )}
          </Card>
        </Col>

        {/* 待办任务清单 */}
        <Col xs={24} lg={10}>
          <Card
            title="待推进任务"
            style={{ height: '100%' }}
            extra={
              onNavigate && (
                <Button type="link" size="small" onClick={() => onNavigate('tasks')}>
                  去处理 <RightOutlined />
                </Button>
              )
            }
          >
            {pendingTasks.length === 0 ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无待推进任务，所有实训任务都已完成" />
            ) : (
              <List
                size="small"
                dataSource={pendingTasks}
                renderItem={(task) => (
                  <List.Item>
                    <div className="daiyuan-xiangmu-hang">
                      <span className="daiyuan-renwu-title">{task.title}</span>
                      <Tag color="blue" style={{ marginRight: 0 }}>{task.projectName}</Tag>
                    </div>
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* 整体完成率 */}
      <Card className="wanzhenglv-kapian" bodyStyle={{ padding: '20px' }}>
        <div className="wanzhenglv-hang">
          <span className="wanzhenglv-biaoti">整体实训任务完成率</span>
          <span className="wanzhenglv-shuzi">{completedTasks} / {totalTasks} 项</span>
        </div>
        <Progress
          percent={percent}
          status={percent >= 100 ? 'success' : 'active'}
          strokeColor={{ '0%': '#108ee9', '100%': '#52c41a' }}
        />
      </Card>
    </div>
  )
}
