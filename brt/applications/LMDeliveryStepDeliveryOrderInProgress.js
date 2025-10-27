import { App, Button, Col, Row } from 'antd';
import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import { chomboApiApplication } from '../../services/zbrt';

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

const LMDeliveryStepDeliveryOrderInProgress = (props) => {
  const {
    Container = DefaultContainer,
    buttonWidth = 200,
    ButtonComponent = Button,
    containerStyle = {},
    sesctedApplicationId,
    selectedApplication,
    settings,
  } = props;
  const { message } = App.useApp();

  const [deliveryAgentApplication, setDeliveryAgentApplication] = useState(false);

  useEffect(() => {
    chomboApiApplication({
      method: 'GET',
      account_id: selectedApplication.account_id,
      application_id: sesctedApplicationId,
    })
      .then((resp) => {
        console.log('chomboApiApplication GET resp: ', resp);
        setDeliveryAgentApplication(resp?.data);
        message.info('Application update successfully sent.');
        //   SetAppListState();
      })
      .catch((error) => {
        console.log('Oops zbrtLastMileDeliveryApplication errors: ', error);
        message.error('Unknown error');
      });
  }, [selectedApplication]);

  // formatMessage must come from useIntl per request
  const { formatMessage } = useIntl();

  function handleOrderConfirm() {
    if (typeof orderConfirm === 'function') {
      orderConfirm();
    }
  }

  return (
    <div style={{ width: buttonWidth, color: settings.primaryColor }}>
      Status: {deliveryAgentApplication?.status}
    </div>
  );
};

export default connect(({ settings }) => ({
  settings,
}))(LMDeliveryStepDeliveryOrderInProgress);
