import { Button, Result } from 'antd'
import { Link } from 'react-router-dom'

const backHome = (
  <Link to="/">
    <Button type="primary">Back to dashboard</Button>
  </Link>
)

export const ForbiddenPage = () => (
  <Result status="403" title="403" subTitle="You do not have access to this page." extra={backHome} />
)

export const NotFoundPage = () => (
  <Result status="404" title="404" subTitle="Page not found." extra={backHome} />
)

export const ComingSoonPage = ({ title }) => (
  <Result status="info" title={title} subTitle="Coming soon." />
)
