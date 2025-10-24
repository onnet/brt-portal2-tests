import React, { useState, useEffect } from 'react';
import { Input, Form, Space, Button, Row, Col } from 'antd';
import { useIntl } from 'umi';

/**
 * DefaultContainer
 * Uses Ant Design Row/Col to provide a simple responsive layout.
 * Accepts custom style via the `style` prop.
 */
const DefaultContainer = ({ children, style }) => (
  <Row
    align="middle"
    justify="center"
    gutter={24}
    style={{ width: '100%', margin: 0, ...style }}
  >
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
export function LMDeliveryStepConfirmPrice(props) {
  const {
    income = '',
    setIncome,
    priceConfirm,
    Container = DefaultContainer,
    inputWidth = 200,
    formItemName = 'income',
    InputComponent = Input,
    // allow injecting additional props for the Input if desired
    inputProps = {},
    containerStyle = {},
  } = props;

  // formatMessage must come from useIntl per request
  const { formatMessage } = useIntl();

  const [value, setValue] = useState(income);

  // sync local state when incoming prop changes
  useEffect(() => {
    setValue(income);
  }, [income]);

  // handle input change
  function handleChange(e) {
    // support both controlled components that pass event and custom inputs that pass value directly
    const next =
      (e && e.target && typeof e.target.value !== 'undefined')
        ? e.target.value
        : typeof e === 'string' || typeof e === 'number'
        ? e
        : '';
    setValue(next);
    if (typeof setIncome === 'function') {
      setIncome(next);
    }
  }

  // handle confirm click
  function handleConfirm() {
    if (typeof priceConfirm === 'function') {
      priceConfirm(value);
    }
  }

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Container style={containerStyle}>
        <Space direction="vertical" size="small">
          <RateLabel formatMessage={formatMessage} />

          <Form.Item name={formItemName} style={{ margin: 0 }}>
            <InputComponent value={value} onChange={handleChange} {...inputProps} />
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
      </Container>
    </Space>
  );
}

/**
 * LMDeliveryStepConfirmOrder
 *
 * Props:
 * - orderConfirm: function called when the button is pressed
 * - Container: optional layout wrapper (defaults to DefaultContainer)
 * - buttonWidth: width for the button container
 * - ButtonComponent: optional custom button component (falls back to Antd Button)
 * - containerStyle: optional style for the Container
 */
export function LMDeliveryStepConfirmOrder(props) {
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
