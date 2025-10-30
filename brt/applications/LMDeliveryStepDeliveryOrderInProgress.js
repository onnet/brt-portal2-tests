import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';


import { cardProps } from '@/pages/brt-portal/utils/props';
import { InfoCircleOutlined } from '@ant-design/icons';
import {
  App, Button, Col, Row,
  Card,
  Divider,
  Drawer,
  Flex,
  Form,
  Input,
  List,
  Select,
  Space,
  Typography,
  message,
} from 'antd';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useMediaQuery } from 'react-responsive';
import { chomboApiApplication, zbrtLastMileDeliveryApplication } from '../../services/zbrt';
import styles from '../style.less';

const LMDeliveryStepDeliveryOrderInProgress = (props) => {
  const {
    buttonWidth = 200,
    ButtonComponent = Button,
    containerStyle = {},
    sesctedApplicationId,
    selectedApplication,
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
    chomboStatusList,
    drawerLoading,
    setDrawerLoading,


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



  const [form_trans] = Form.useForm();
  const [form_delivery_service] = Form.useForm();

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [formDisabled, setFormDisabled] = useState(true);

  dayjs.extend(utc);
  dayjs.extend(timezone);

  useEffect(() => {
    console.log(selectedContainer);
    console.log(selectedApplicationContainer);
    if (selectedContainer) {
      form_delivery_service.setFieldsValue({
        delivery: selectedContainer.delivery?.name || 'chombo',
      });
    }
    if (deliveryAgentApplication) {
      form_trans.setFieldsValue({
        weight: deliveryAgentApplication?.cargo?.weight,
        length: deliveryAgentApplication?.cargo?.type,
        cargo_name: deliveryAgentApplication?.cargo?.container,
        cargo_cost: selectedApplicationContainer?.cargo_cost,
        truck_number: deliveryAgentApplication?.vehicle?.number,
        driver_fio: `${deliveryAgentApplication?.driver?.lastName} ${deliveryAgentApplication?.driver?.firstName} ${deliveryAgentApplication?.driver?.secondName}`,
        driver_phone: `${deliveryAgentApplication?.driver?.phone?.code}${deliveryAgentApplication?.driver?.phone?.number}`,
        driver_data: selectedApplicationContainer?.driver_data,
        delivery_company: selectedApplicationContainer?.delivery_company,
      });
    }
  }, [deliveryAgentApplication]);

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

  const Delivery_Services = [
    {
      value: 'chombo',
      label: formatMessage({ id: 'core.Chombo', defaultMessage: 'Chombo' }),
      key: 'chombo',
    },
  ];

  const onFinish = (values) => {
    console.log('selectedContainer: ', selectedContainer);
    console.log('selectedApplicationContainer: ', selectedApplicationContainer);
    console.log('values: ', values);
    const containers = selectedContainer.containers;
    let container = containers.find((x) => x.id === selectedApplicationContainer.id);
    if (container) {
      let DataBag = {
        containers: containers,
        account_id: selectedContainer.account_id,
        //    delivery_data: deliveryData,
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
          form_trans.resetFields();
          message.info('Application update successfully sent.');
          SetAppListState();
        })
        .catch((error) => {
          console.log('Oops zbrtLastMileDeliveryApplication errors: ', error);
          message.error('Unknown error');
        });
    } else {
      message.error("Unknown error. Container don't found");
    }
  };


  return (
        <Flex vertical>
          <div style={{ textAlign: 'center', width: '100%', marginBottom: 20 }}>
            {formatMessage({
              id: 'core.transport_services.ChomboStatus',
              defaultMessage: 'Chombo delivery status',
            })}
            :
            <span style={{ fontWeight: 900, marginLeft: 10, color: settings.primaryColor }}>
              {deliveryAgentApplication?.status}
            </span>
          </div>
          <Form
            form={form_trans}
            name="container"
            layout1="inline"
            onFinish={onFinish}
            initialValues={{
              weight: selectedApplicationContainer?.weight,
              length: selectedApplicationContainer?.length,
              cargo_name: selectedApplicationContainer?.cargo_name,
              cargo_cost: selectedApplicationContainer?.cargo_cost,
              truck_number: selectedApplicationContainer?.truck_number,
              driver_fio: selectedApplicationContainer?.driver_fio,
              driver_phone: selectedApplicationContainer?.driver_phone,
              driver_data: selectedApplicationContainer?.driver_data,
              delivery_company: selectedApplicationContainer?.delivery_company,
            }}
          >
            <Form.Item
              name="delivery_company"
              label={formatMessage({
                id: 'core.transport_services.DeliveryCompany',
                defaultMessage: 'Delivery Company',
              })}
            >
              <Select options={Delivery_Services} disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="driver_fio"
              label={formatMessage({
                id: 'core.transport_services.DriverFIO',
                defaultMessage: 'Driver FIO',
              })}
            >
              <Input disabled={formDisabled} />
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
              <Input disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="driver_data"
              label={formatMessage({
                id: 'core.transport_services.DriverData',
                defaultMessage: 'Driver Data',
              })}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="truck_number"
              label={formatMessage({
                id: 'core.TruckNumber',
                defaultMessage: 'Truck #',
              })}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="payment_order"
              label={formatMessage({
                id: 'core.PaymentOrder',
                defaultMessage: 'Payment Order #',
              })}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            {/*          <Form.Item
            name="load_unload"
            label={formatMessage({
              id: 'core.LoadUnload',
              defaultMessage: 'Load/Unload',
            })}
          >
            <Select options={Container_Load_Options} disabled={formDisabled} />
          </Form.Item>
          <Form.Item
            name="empty_load"
            label={formatMessage({
              id: 'core.EmptyLoaded',
              defaultMessage: 'Empty/Loaded',
            })}
          >
            <Select options={Container_Empty_Options} />
          </Form.Item> */}
            <Form.Item
              name="weight"
              label={formatMessage({
                id: 'core.DWeight',
                defaultMessage: 'Weight',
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
              <Input disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="length"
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
              <Select options={Container_Length_Options} disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="cargo_name"
              label={formatMessage({
                id: 'core.DeliveryCargoName',
                defaultMessage: 'Cargo Name',
              })}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
            <Form.Item
              name="cargo_cost"
              label={formatMessage({
                id: 'core.DeliveryCargoCost',
                defaultMessage: 'Cargo Cost',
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
                      return Promise.reject('Enter a valid cost. Digit only.');
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input disabled={formDisabled} />
            </Form.Item>
          </Form>
        </Flex>

  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(LMDeliveryStepDeliveryOrderInProgress);

