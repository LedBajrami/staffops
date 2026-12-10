import { Alert, Button, Card, Form, Input } from 'antd'
import { useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'
import { useLoginMutation } from '../api/authApi'
import { selectToken } from '../store/authSlice'

export default function LoginPage() {
  const token = useSelector(selectToken)
  const location = useLocation()
  const [login, { isLoading, error }] = useLoginMutation()

  // Logged in (now or already) -> go back to where the user came from.
  if (token) return <Navigate to={location.state?.from?.pathname ?? '/'} replace />

  const message = error && (error.data?.errors?.email?.[0] ?? error.data?.message ?? 'Could not reach the server.')

  return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 120 }}>
      <Card title="StaffOps login" style={{ width: 360 }}>
        {message && <Alert type="error" message={message} style={{ marginBottom: 16 }} />}
        <Form layout="vertical" onFinish={login}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input autoFocus />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true }]}>
            <Input.Password />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={isLoading} block>
            Log in
          </Button>
        </Form>
      </Card>
    </div>
  )
}
