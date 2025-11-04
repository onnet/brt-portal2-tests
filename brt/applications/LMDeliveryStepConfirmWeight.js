import { App, Button, Checkbox, Flex, Form, Input, Select, Space } from 'antd';
import { useIntl } from 'umi';

const weightRegex = /^([1-9]\d*(\.\d{1,2})?|0(\.\d{1,2})?)$/;

const LMDeliveryStepConfirmWeight = ({
  avoidTolls,
  setAvoidTolls,
  truckWeight,
  setTruckWeight,
  truckLength,
  setTruckLength,
  weightConfirm,
}) => {
  const { formatMessage } = useIntl();
  const { message } = App.useApp();

  const carLengthOptions = [
    {
      value: '40',
      label: '40',
      key: '40',
    },
    {
      value: '20',
      label: '20',
      key: '20',
    },
  ];

  const handleWeightChange = (e) => {
    // Allow only up to 2 decimal places via input but keep as string to maintain cursor
    const { value } = e.target;
    // Prevent input longer than 5 chars (keeps legacy behavior)
    if (value.length > 5) return;
    setTruckWeight(value);
  };

  const validateWeight = () => ({
    validator(_, value) {
      if (value === undefined || value === '' || value === null) {
        return Promise.reject(
          new Error(
            formatMessage({ id: 'core.EnterTruckWeight', defaultMessage: 'Enter truck weight' }),
          ),
        );
      }
      if (!weightRegex.test(String(value))) {
        return Promise.reject(
          new Error(
            formatMessage({
              id: 'core.DigitsOnly',
              defaultMessage: 'Enter digits only (max 2 decimals)',
            }),
          ),
        );
      }
      return Promise.resolve();
    },
  });

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Flex wrap justify="center" align="center" gap="large">
        <Form>
          <Space direction="vertical" style={{ width: '20%' }}>
            <label>
              {formatMessage({
                id: 'core.Delivery_truck_weight',
                defaultMessage: 'Truck Weight (tonn)',
              })}
            </label>
            <Form.Item
              name="truckWeight"
              rules={[
                {
                  required: true,
                  message: formatMessage({
                    id: 'core.PleaseInputTruckWeight',
                    defaultMessage: 'Please input truck weight!',
                  }),
                },
                validateWeight(),
              ]}
            >
              <Input
                value={truckWeight}
                onChange={handleWeightChange}
                maxLength={5}
                placeholder={formatMessage({
                  id: 'core.WeightPlaceholder',
                  defaultMessage: 'e.g. 12.50',
                })}
              />
            </Form.Item>
          </Space>

          <Space direction="vertical" style={{ width: '20%' }}>
            <label>
              {formatMessage({
                id: 'core.Delivery_truck_length',
                defaultMessage: 'Truck length (m.)',
              })}
            </label>
            <Form.Item name="truckLength">
              <Select
                options={carLengthOptions}
                value={truckLength}
                onChange={setTruckLength}
                placeholder={formatMessage({
                  id: 'core.SelectLength',
                  defaultMessage: 'Select length',
                })}
              />
            </Form.Item>
          </Space>

          <Space style={{ display: 'none' }}>
            <label>
              {formatMessage({
                id: 'core.Delivery_avoid_tolls',
                defaultMessage: "Don't use Toll roads?",
              })}
            </label>
            <Checkbox checked={avoidTolls} onChange={(e) => setAvoidTolls(e.target.checked)} />
          </Space>

          <Space direction="vertical" style={{ width: '20%' }}>
            <Button type="primary" onClick={weightConfirm}>
              {formatMessage({
                id: 'core.Save',
                defaultMessage: 'Save',
              })}
            </Button>
          </Space>
        </Form>
      </Flex>
    </Space>
  );
};

export default LMDeliveryStepConfirmWeight;
