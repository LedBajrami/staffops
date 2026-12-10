import { Button, Layout, Menu, Space, Typography } from 'antd'
import { useDispatch, useSelector } from 'react-redux'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { baseApi } from '../api/baseApi'
import { useLogoutMutation } from '../api/authApi'
import { canSee, pages } from '../menu'
import { logout, selectUser } from '../store/authSlice'

const { Header, Sider, Content } = Layout

export default function AppLayout() {
  const user = useSelector(selectUser)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [logoutRequest] = useLogoutMutation()

  const items = pages
    .filter((page) => canSee(page, user))
    .map((page) => ({ key: page.path, label: page.label }))

  const handleLogout = async () => {
    await logoutRequest()
    dispatch(logout())
    dispatch(baseApi.util.resetApiState())
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="light">
        <Typography.Title level={4} style={{ margin: 16 }}>
          StaffOps
        </Typography.Title>
        <Menu
          mode="inline"
          items={items}
          selectedKeys={[pathname]}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', textAlign: 'right' }}>
          <Space>
            <span>
              {user.name} ({user.role.name})
            </span>
            <Button onClick={handleLogout}>Log out</Button>
          </Space>
        </Header>
        <Content style={{ margin: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
