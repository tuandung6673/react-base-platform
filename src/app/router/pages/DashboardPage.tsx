import { CheckCircleOutlined } from '@ant-design/icons';
import { Card, Col, Flex, Row, Statistic, Typography } from 'antd';

export function DashboardPage() {
  return (
    <Flex vertical gap={24}>
      <Typography.Title level={2} style={{ margin: 0 }}>
        Dashboard
      </Typography.Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card>
            <Statistic title="Application" value="Running" prefix={<CheckCircleOutlined />} />
          </Card>
        </Col>
      </Row>
      <Card>
        <Typography.Title level={4}>Welcome</Typography.Title>
        <Typography.Text type="secondary">Your React Base Platform is ready.</Typography.Text>
      </Card>
    </Flex>
  );
}
