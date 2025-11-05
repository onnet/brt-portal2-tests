import { Button, Col, Form, Input, Row, Space } from 'antd';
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

/**
 * LMDeliveryStepConfirmPrice
 *
 * Props (all optional except formatMessage which comes from useIntl):
 * - income: initial input value
 * - setIncome: optional external setter called on change
 * - priceConfirm: function called with current value when Confirm clicked
 * - Container: optional layout wrapper component (defaults to DefaultContainer)
 * - inputWidth: width for the button column
 * - formItemName: Form.Item name
 * - InputComponent: optional custom input component (falls back to Antd Input)
 */
export default function LMDeliveryStepConfirmPrice(props) {
  const {
    income,
    setIncome,
    priceConfirm,
    _Container = DefaultContainer,
    inputWidth = 200,
    formItemName = 'income',
    InputComponent = Input,
  } = props;

  // formatMessage must come from useIntl per request
  const { formatMessage } = useIntl();

  // handle input change
  function handleChange(e) {
    // support both controlled components that pass event and custom inputs that pass value directly
    const next =
      e && e.target && typeof e.target.value !== 'undefined'
        ? e.target.value
        : typeof e === 'string' || typeof e === 'number'
        ? e
        : '';
    setIncome(next);
  }

  // handle confirm click
  function handleConfirm(value) {
    if (typeof priceConfirm === 'function') {
      priceConfirm(value);
    }
  }

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Space direction="vertical" size="small">
        <RateLabel formatMessage={formatMessage} />

        <Form.Item name={formItemName} style={{ margin: 0 }}>
          <InputComponent value={income} onChange={handleChange} />
        </Form.Item>
      </Space>

      <div style={{ width: inputWidth }}>
        <Button type="primary" onClick={handleConfirm} block>
          {formatMessage({
            id: 'core.ManagerConfirmPrice',
            defaultMessage: 'Confirm Price',
          })}
        </Button>
      </div>
    </Space>
  );
}
