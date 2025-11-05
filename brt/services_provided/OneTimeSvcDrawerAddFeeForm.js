import { zbrtDailyFeeManualService } from '@/pages/brt-portal/services/zbrt';
import { Button, Checkbox, DatePicker, Form, InputNumber, Radio } from 'antd';
import { useEffect } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

const OneTimeSvcDrawerAddFeeForm = (props) => {
  const {
    child_account,
    today,
    setDataSourceLoading,
    selectedService,
    setLedgersState,
    SetSalesState,
    setSelectedService,
    createdFrom,
    createdTo,
    dailyFeeDocId,
    dailyFeeDocDate,
  } = props;

  const [form] = Form.useForm();

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    console.log('Inside Form useEffect 2');
  }, [today]);

  const handleSubmit = (values) => {
    console.log('Submit values: ', values);
    console.log(
      'Submit blank df doc id: ',
      `${values.feedate.format('YYYYMMDD')}-dailyfee-00000000000000000000000000000000`,
    );
    setDataSourceLoading(true);
    zbrtDailyFeeManualService({
      method: 'POST',
      account_id: child_account.data?.id,
      daily_fee_doc_id: dailyFeeDocId
        ? dailyFeeDocId
        : `${values.feedate.format('YYYYMMDD')}-dailyfee-00000000000000000000000000000000`,
      nomenclature_key: selectedService.nomenclature_key,
      data: {
        nomenclature_key: selectedService.nomenclature_key,
        quantity: values.quantity,
        source_service: values.source_service ? values.source_service : 'manual_addons',
        rate_jobj: selectedService,
        maybe_discount_addon: values.maybe_discount,
      },
    })
      //    zbrtLedgersDebit({
      //      method: 'PUT',
      //      account_id: child_account.data?.id,
      //      data: {
      //        amount: selectedService.rate * values.quantity,
      //        description: selectedService.nomenclature_key,
      //        metadata: {
      //          rate_jobj: selectedService,
      //        },
      //        source: {
      //          service: 'manual_addons',
      //          id: selectedService.nomenclature_key,
      //        },
      //        usage: {
      //          type: 'manual_addon',
      //          quantity: values.quantity,
      //          unit: 'unit',
      //        },
      //        period: {
      //          start: dateToGregorian(values.feedate.toDate()),
      //        },
      //      },
      //    })
      .then((res) => {
        //      console.log('zberLedgersDebit res: ', res);
        console.log('zbrtDailyFeeManualService res: ', res);
        setLedgersState();
        SetSalesState();
        setDataSourceLoading(false);
        form.resetFields();
      });
    form.resetFields();
    setSelectedService(false);
  };

  const handleReset = () => {
    form.resetFields();
    setSelectedService(false);
  };

  return (
    <Form
      form={form}
      name="horizontal_login"
      layout="horizontal"
      onFinish={handleSubmit}
      initialValues={{ maybe_discount: false, quantity: 1, feedate: today }}
    >
      <Form.Item
        style={{ display: 'none' }}
        name="maybe_discount"
        valuePropName="checked"
        label={<span>{formatMessage({ id: 'core.Discount', defaultMessage: 'Discount' })}</span>}
      >
        <Checkbox />
      </Form.Item>
      <Form.Item
        name="feedate"
        label={<span>{formatMessage({ id: 'core.FeeDate', defaultMessage: 'Fee date' })}</span>}
      >
        <DatePicker
          format="DD.MM.YYYY"
          style={{ marginLeft: '1em', display: 'inline-flex' }}
          disabled={dailyFeeDocId ? true : false}
          disabledDate={(current) => {
            return createdFrom >= current || createdTo <= current;
          }}
        />
      </Form.Item>
      <Form.Item
        name="quantity"
        label={<span>{formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' })}</span>}
      >
        <InputNumber min={1} max={10000} />
      </Form.Item>

      <Form.Item
        name="source_service"
        label={
          <span>
            {formatMessage({
              id: 'core.RegistryType',
              defaultMessage: 'Registry type',
            })}
          </span>
        }
      >
        <Radio.Group defaultValue={'manual_addons'}>
          <Radio value="manual_addons">
            {formatMessage({
              id: 'core.OtherServicesRegistry',
              defaultMessage: 'Other services registry',
            })}
          </Radio>
          <Radio value="cnt_storage_services">
            {formatMessage({
              id: 'core.StorageRegistry',
              defaultMessage: 'Storage registry',
            })}
          </Radio>
        </Radio.Group>
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" style={{ marginRight: '1em' }}>
          {formatMessage({ id: 'core.AddFee', defaultMessage: 'Add fee' })}
        </Button>
        <Button type="primary" onClick={handleReset}>
          {formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
        </Button>
      </Form.Item>
    </Form>
  );
};

export default connect(({ child_account }) => ({
  child_account,
}))(OneTimeSvcDrawerAddFeeForm);
