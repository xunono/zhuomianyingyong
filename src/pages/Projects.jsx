import { useState } from 'react'
import { Card, Row, Col, Button, Modal, Form, Input, Tag, Empty, message } from 'antd'
import {
  PlusOutlined,
  FolderOutlined,
  FolderOpenOutlined,
  EditOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons'

export default function Projects({
  projectList = [],
  onAddProject,
  onEditProject,
  onDeleteProject
}) {
  // 新建弹窗
  const [addOpen, setAddOpen] = useState(false)
  const [addForm] = Form.useForm()

  // 编辑弹窗
  const [editOpen, setEditOpen] = useState(false)
  const [editForm] = Form.useForm()
  const [editingId, setEditingId] = useState(null)

  // 删除确认弹窗
  const [delOpen, setDelOpen] = useState(false)
  const [deletingProject, setDeletingProject] = useState(null)

  // ---- 新建 ----
  const handleAdd = () => {
    addForm.resetFields()
    setAddOpen(true)
  }

  const handleAddSubmit = (values) => {
    const newProject = {
      id: `p-${Date.now()}`,
      name: values.name,
      course: values.course,
      description: values.description || '暂无简介',
      folderPath: values.folderPath || '尚未关联本地文件夹',
      createdAt: new Date().toISOString().split('T')[0]
    }
    onAddProject?.(newProject)
    setAddOpen(false)
    addForm.resetFields()
  }

  // ---- 编辑 ----
  const handleEdit = (project) => {
    setEditingId(project.id)
    editForm.setFieldsValue({
      name: project.name,
      course: project.course,
      folderPath: project.folderPath,
      description: project.description
    })
    setEditOpen(true)
  }

  const handleEditSubmit = (values) => {
    onEditProject?.(editingId, {
      name: values.name,
      course: values.course,
      folderPath: values.folderPath,
      description: values.description
    })
    setEditOpen(false)
    setEditingId(null)
    editForm.resetFields()
    message.success('项目信息已更新')
  }

  // ---- 删除 ----
  const handleDeleteClick = (project) => {
    setDeletingProject(project)
    setDelOpen(true)
  }

  const handleDeleteConfirm = () => {
    onDeleteProject?.(deletingProject.id)
    setDelOpen(false)
    setDeletingProject(null)
    message.success('项目已移除')
  }

  // ---- 打开目录 ----
  const handleOpenFolder = async (folderPath) => {
    if (!folderPath || folderPath === '尚未关联本地文件夹') {
      message.warning('请先编辑项目，关联本地文件夹')
      return
    }
    try {
      const result = await window.api.openFolder(folderPath)
      if (!result.success) {
        message.error(result.message || '打开目录失败')
      }
    } catch {
      message.error('调用系统接口失败')
    }
  }

  // ---- 选择文件夹 ----
  const handleSelectFolder = async (form) => {
    try {
      const folder = await window.api.selectFolder()
      if (folder) {
        form.setFieldValue('folderPath', folder)
      }
    } catch {
      message.error('选择文件夹失败')
    }
  }

  return (
    <div className="xiangmuguanli">
      {/* 顶部操作栏 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: 0 }}>我的教学项目</h2>
          <span style={{ color: '#8c8c8c', fontSize: 13 }}>
            共 {projectList.length} 个进行中的实训项目
          </span>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增项目
        </Button>
      </div>

      {/* 项目卡片列表 */}
      {projectList.length === 0 ? (
        <Empty
          style={{ marginTop: 60 }}
          description="还没有教学项目，点击右上角【新增项目】开始创建"
        />
      ) : (
        <Row gutter={[16, 16]}>
          {projectList.map((item) => (
            <Col xs={24} sm={12} lg={8} key={item.id}>
              <Card
                hoverable
                title={<span style={{ fontWeight: 'bold' }}>{item.name}</span>}
                extra={<Tag color="blue">{item.course}</Tag>}
                style={{ height: '100%' }}
                actions={[
                  <Button key="edit" type="text" icon={<EditOutlined />} onClick={() => handleEdit(item)}>
                    编辑
                  </Button>,
                  <Button key="del" type="text" danger icon={<DeleteOutlined />} onClick={() => handleDeleteClick(item)}>
                    删除
                  </Button>
                ]}
              >
                {/* 项目简介 */}
                <p style={{ color: '#595959', minHeight: 42, lineHeight: '21px', margin: '0 0 12px 0' }}>
                  {item.description}
                </p>

                {/* 本地目录 */}
                <div style={{ fontSize: 12, color: '#8c8c8c', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
                  <FolderOutlined />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.folderPath}
                  </span>
                </div>

                {/* 打开目录按钮 */}
                <Button
                  type="link"
                  size="small"
                  icon={<FolderOpenOutlined />}
                  onClick={() => handleOpenFolder(item.folderPath)}
                >
                  打开目录
                </Button>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* ===== 新建项目弹窗 ===== */}
      <Modal
        title="新建教学实训项目"
        open={addOpen}
        onCancel={() => { setAddOpen(false); addForm.resetFields() }}
        onOk={() => addForm.submit()}
        okText="创建"
        cancelText="取消"
      >
        <Form form={addForm} onFinish={handleAddSubmit} layout="vertical">
          <Form.Item name="name" label="项目名称" rules={[{ required: true, message: '请输入项目名称' }]}>
            <Input placeholder="例如：金融数据上链存证系统" />
          </Form.Item>
          <Form.Item name="course" label="所属课程" rules={[{ required: true, message: '请输入课程名称' }]}>
            <Input placeholder="例如：区块链技术原理及应用" />
          </Form.Item>
          <Form.Item name="folderPath" label="本地项目目录">
            <Input
              placeholder="点击下方按钮选择文件夹"
              readOnly
              addonAfter={
                <Button size="small" onClick={() => handleSelectFolder(addForm)}>选择文件夹</Button>
              }
            />
          </Form.Item>
          <Form.Item name="description" label="项目简介">
            <Input.TextArea rows={3} placeholder="简要描述项目的核心目标、技术栈或成果要求" />
          </Form.Item>
        </Form>
      </Modal>

      {/* ===== 编辑项目弹窗 ===== */}
      <Modal
        title="编辑实训项目"
        open={editOpen}
        onCancel={() => { setEditOpen(false); setEditingId(null); editForm.resetFields() }}
        onOk={() => editForm.submit()}
        okText="保存修改"
        cancelText="取消"
      >
        <Form form={editForm} onFinish={handleEditSubmit} layout="vertical">
          <Form.Item name="name" label="项目名称" rules={[{ required: true, message: '请输入项目名称' }]}>
            <Input placeholder="请输入项目名称" />
          </Form.Item>
          <Form.Item name="course" label="所属课程" rules={[{ required: true, message: '请输入课程名称' }]}>
            <Input placeholder="请输入课程名称" />
          </Form.Item>
          <Form.Item name="folderPath" label="本地项目目录">
            <Input
              placeholder="点击下方按钮选择文件夹"
              readOnly
              addonAfter={
                <Button size="small" onClick={() => handleSelectFolder(editForm)}>选择文件夹</Button>
              }
            />
          </Form.Item>
          <Form.Item name="description" label="项目简介">
            <Input.TextArea rows={3} placeholder="简要描述项目的核心目标、技术栈或成果要求" />
          </Form.Item>
        </Form>
      </Modal>

      {/* ===== 删除确认弹窗 ===== */}
      <Modal
        title={
          <span>
            <ExclamationCircleOutlined style={{ color: '#faad14', marginRight: 8 }} />
            确认移除项目记录
          </span>
        }
        open={delOpen}
        onCancel={() => { setDelOpen(false); setDeletingProject(null) }}
        onOk={handleDeleteConfirm}
        okText="确定移除"
        cancelText="取消"
        okButtonProps={{ danger: true }}
      >
        <p>
          确定要从工作台移除项目「<strong>{deletingProject?.name}</strong>」吗？
        </p>
        <p style={{ color: '#8c8c8c', fontSize: 13 }}>
          仅从工作台删除记录（含名下任务），不会删除电脑上的真实文件夹。
        </p>
      </Modal>
    </div>
  )
}
