import { Button, Col, Row } from 'antd';
import { useIntl } from 'umi';

/**
 * DefaultContainer
 * Uses Ant Design Row/Col to provide a simple responsive layout.
 * Accepts custom style via the `style` prop.
 */
const DefaultContainer = ({ children, style }) => (
  <Row align="middle" justify="center" gutter={24} style={{ width: '100%', margin: 0, ...style }}>
    <Col>{children}</Col>
  </Row>
);

/**
 * RateLabel - small presentational component
 */
const RateLabel = ({ formatMessage }) => (
  <div>{formatMessage({ id: 'core.Rate', defaultMessage: 'Rate' })}</div>
);

export default function LMDeliveryStepConfirmOrder(props) {
  const {
    orderConfirm,
    Container = DefaultContainer,
    buttonWidth = 200,
    ButtonComponent = Button,
    containerStyle = {},
  } = props;

  // formatMessage must come from useIntl per request
  const { formatMessage } = useIntl();

  function handleOrderConfirm() {
    if (typeof orderConfirm === 'function') {
      orderConfirm();
    }
  }

  return (
    <Container style={containerStyle}>
      <div style={{ width: buttonWidth }}>
        <ButtonComponent type="primary" onClick={handleOrderConfirm} block>
          {formatMessage({
            id: 'core.UserConfirmPrice',
            defaultMessage: 'Confirm order',
          })}
        </ButtonComponent>
      </div>
    </Container>
  );
}
