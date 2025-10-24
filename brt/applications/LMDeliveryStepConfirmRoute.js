import { Button, Flex } from 'antd';
import { useIntl } from 'umi';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  MinusCircleOutlined,
  PlusCircleOutlined,
} from '@ant-design/icons';

const LMDeliveryStepConfirmRoute = (props) => {
  const { route, deliveryCalc, routeConfirm, setAvoidTolls, calculateResultShow } = props;
  const { formatMessage } = useIntl();

  return (
    <Flex vertical gap="large" align="left" justify="space-between">
      <Flex gap="large" align="center" justify="flex-start">
        <Button onClick={deliveryCalc} type="primary">
          {formatMessage({
            id: 'core.Delivery_calc',
            defaultMessage: 'Check',
          })}
        </Button>
        {route?.id !== undefined ? (
          <CheckCircleOutlined style={{ fontSize: 32, color: 'green' }} />
        ) : !calculateResultShow ? (
          <></>
        ) : (
          <CloseCircleOutlined style={{ fontSize: 32, color: 'red' }} />
        )}
      </Flex>
      <Flex gap="large" align="center" justify="center">
        <Button type="primary" disabled={!calculateResultShow} onClick={routeConfirm}>
          {formatMessage({
            id: 'core.transport_services.SaveRoute',
            defaultMessage: 'Save route',
          })}
        </Button>
      </Flex>
    </Flex>
  );
};

export default LMDeliveryStepConfirmRoute;
