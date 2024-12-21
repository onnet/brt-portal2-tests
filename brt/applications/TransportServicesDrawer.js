import { cardProps } from '@/pages/brt-portal/utils/props';
import { App, Button, Card, Drawer, Form, Input, Select, message } from 'antd';
import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import { zbrtLastMileDeliveryApplication } from '../../services/zbrt';
import styles from '../style.less';

const TransportServicesDrawerData = (props) => {
  console.log(props);
  const {
    settings,
    kz_account,
    selectedContainer,
    onDrawerDeliveryContainerClose,
    isCntDrawerDeliveryContainerVisible,
    setIsCntDrawerDeliveryContainerVisible,
    child_account,
    selectedApplicationContainer,
    drawerContainerLoading,
    setDrawerContainerLoading,
    setUpdateContainerData,
    SetAppListState,
  } = props;
  const [form] = Form.useForm();

  const { formatMessage } = useIntl();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [drawerLoading, setDrawerLoading] = useState(false);

  useEffect(() => {
    //  console.log(selectedApplicationContainerCount);
    console.log(selectedApplicationContainer);
    if (selectedApplicationContainer) {
      form.setFieldsValue({
        brutto_weight: selectedApplicationContainer.brutto_weight,
        cnt_length: selectedApplicationContainer.cnt_length,
        cargo_weight: selectedApplicationContainer.cargo_weight,
        truck_number: selectedApplicationContainer.truck_number,
        driver_fio: selectedApplicationContainer.driver_fio,
        driver_phone: selectedApplicationContainer.driver_phone,
        driver_data: selectedApplicationContainer.driver_data,
        delivery_company: selectedApplicationContainer.delivery_company,
        empty_load: selectedApplicationContainer.empty_load || 'not_set',
        load_unload: selectedApplicationContainer.load_unload || 'not_set',
      });
    }
  }, [/*selectedApplicationContainerCount, */ selectedApplicationContainer]);

  const Container_Empty_Options = [
    {
      value: 'not_set',
      label: '',
      key: 'not_set',
    },
    {
      value: 'empty',
      label: formatMessage({
        id: 'core.Empty',
        defaultMessage: 'Empty',
      }),
      key: 'empty',
    },
    {
      value: 'loaded',
      label: formatMessage({
        id: 'core.Loaded',
        defaultMessage: 'Loaded',
      }),
      key: 'loaded',
    },
  ];

  const Container_Load_Options = [
    {
      value: 'not_set',
      label: '',
      key: 'not_set',
    },
    {
      value: 'load',
      label: formatMessage({
        id: 'core.Load',
        defaultMessage: 'Load',
      }),
      key: 'load',
    },
    {
      value: 'unload',
      label: formatMessage({
        id: 'core.Unload',
        defaultMessage: 'Unload',
      }),
      key: 'unload',
    },
    {
      value: 'transfer',
      label: formatMessage({
        id: 'core.Transfer',
        defaultMessage: 'Transfer',
      }),
      key: 'unload',
    },
  ];

  const Container_Length_Options = [
    {
      value: 'not_set',
      label: '',
      key: 'not_set',
    },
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

  const onFinish = (values) => {
    console.log('selectedContainer: ', selectedContainer);
    console.log('selectedApplicationContainer: ', selectedApplicationContainer);
    console.log('values: ', values);
    let containers = selectedContainer.containers;
    let container = containers.find((x) => x.id === selectedApplicationContainer.id);
    if (container) {
      const keys = Object.keys(values);
      for (let i = 0; i < keys.length; i++) {
        container[keys[i]] = values[keys[i]];
      }
      console.log('New Containers: ', containers);
      let DataBag = {
        containers: containers,
        account_id: selectedContainer.account_id,
      };
      setDrawerLoading(true);
      zbrtLastMileDeliveryApplication({
        method: 'POST',
        account_id: selectedContainer.account_id,
        owner_id: kz_account?.data?.id,
        application_id: selectedContainer.id,
        data: DataBag,
      })
        .then(() => {
          setDrawerLoading(false);
          setIsCntDrawerDeliveryContainerVisible(false);
          form.resetFields();
          message.info(`Application update successfully sent.`);
          SetAppListState();
        })
        .catch((error) => {
          console.log('Oops zbrtLastMileDeliveryApplication errors: ', error);
          message.error(`Unknown error`);
        });
    } else {
      message.error(`Unknown error. Container don't found`);
    }
  };

  return (
    <Drawer
      title={
        <>
          <b style={{ color: settings.primaryColor }}>
            {`${formatMessage({
              id: 'core.Container',
              defaultMessage: 'Container',
            })} ${selectedApplicationContainer.name} (${selectedApplicationContainer.id})`}
          </b>
        </>
      }
      width={isSmallDevice ? '75%' : '50%'}
      placement="right"
      onClose={onDrawerDeliveryContainerClose}
      open={isCntDrawerDeliveryContainerVisible}
      loading={drawerLoading}
    >
      <Card hoverable className={styles.card} {...cardProps}>
        <Form
          form={form}
          name="container"
          layout1="inline"
          onFinish={onFinish}
          initialValues={{
            brutto_weight: selectedApplicationContainer.brutto_weight,
            cnt_length: selectedApplicationContainer.cnt_length,
            cargo_weight: selectedApplicationContainer.cargo_weight,
            truck_number: selectedApplicationContainer.truck_number,
            driver_fio: selectedApplicationContainer.driver_fio,
            driver_phone: selectedApplicationContainer.driver_phone,
            driver_data: selectedApplicationContainer.driver_data,
            delivery_company: selectedApplicationContainer.delivery_company,
            empty_load: selectedApplicationContainer.empty_load || 'not_set',
            load_unload: selectedApplicationContainer.load_unload || 'not_set',
            //  date: dayjs(requestData.values.date).tz('Europe/Moscow'),
          }}
        >
          <Form.Item
            name="brutto_weight"
            label={formatMessage({
              id: 'core.ContainerDWeight',
              defaultMessage: 'Container weight',
            })}
            rules={[
              () => ({
                validator(rule, value, callBack) {
                  if (!value) {
                    return Promise.resolve();
                  }
                  if (!/^[1-9][0-9]+$/.test(value)) {
                    return Promise.reject('Enter a valid weight. Digit only.');
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="cnt_length"
            label={formatMessage({
              id: 'core.ContainerDLength',
              defaultMessage: 'Container length',
            })}
          >
            {/* <Input
            onChange={(e) => {
              console.log('Container length: ', e.target.value);
            }}
          /> */}
            <Select options={Container_Length_Options} />
          </Form.Item>
          <Form.Item
            name="cargo_weight"
            label={formatMessage({
              id: 'core.CargoWeight',
              defaultMessage: 'Cargo weight',
            })}
            rules={[
              () => ({
                validator(rule, value, callBack) {
                  if (!value) {
                    return Promise.resolve();
                  }
                  if (value === '0') {
                    return Promise.resolve();
                  }
                  if (!/^[1-9][0-9]+$/.test(value)) {
                    return Promise.reject('Enter a valid weight. Digit only.');
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="driver_fio"
            label={formatMessage({
              id: 'core.transport_services.DriverFIO',
              defaultMessage: 'Driver FIO',
            })}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="driver_phone"
            label={formatMessage({
              id: 'core.transport_services.DriverPhone',
              defaultMessage: 'Driver Phone',
            })}
            rules={[
              () => ({
                validator(rule, value, callBack) {
                  if (!value) {
                    return Promise.resolve();
                  }
                  if (!/^[7]\d{10}$/.test(value)) {
                    return Promise.reject('Enter a valid phone. 11 digit only. First digit is 7');
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="driver_data"
            label={formatMessage({
              id: 'core.transport_services.DriverData',
              defaultMessage: 'Driver Data',
            })}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="truck_number"
            label={formatMessage({
              id: 'core.TruckNumber',
              defaultMessage: 'Truck #',
            })}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="delivery_company"
            label={formatMessage({
              id: 'core.transport_services.DeliveryCompany',
              defaultMessage: 'Delivery Company',
            })}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="empty_load"
            label={formatMessage({
              id: 'core.EmptyLoaded',
              defaultMessage: 'Empty/Loaded',
            })}
          >
            <Select options={Container_Empty_Options} />
          </Form.Item>
          <Form.Item
            name="load_unload"
            label={formatMessage({
              id: 'core.LoadUnload',
              defaultMessage: 'Load/Unload',
            })}
          >
            <Select options={Container_Load_Options} />
          </Form.Item>
          <Form.Item shouldUpdate>
            {() => (
              <Button
                type="primary"
                htmlType="submit"
                disabled={form.getFieldsError().filter(({ errors }) => errors.length).length}
              >
                {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
              </Button>
            )}
          </Form.Item>
        </Form>
      </Card>
    </Drawer>
  );
};

const TransportServicesDrawer = (props) => {
  return (
    <App>
      <TransportServicesDrawerData {...props} />
    </App>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(TransportServicesDrawer);
