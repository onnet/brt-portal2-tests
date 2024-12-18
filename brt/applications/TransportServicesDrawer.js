import { cardProps } from '@/pages/brt-portal/utils/props';
import { DeleteOutlined } from '@ant-design/icons';
import { App, Button, Drawer, Tooltip, Card, Form, Input, Select, } from 'antd';
import { useEffect, useRef, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import {
  zbrtLastMileDeliveryApplication,
} from '../../services/zbrt';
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
  } = props;
  const [form] = Form.useForm();

  const { formatMessage } = useIntl();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  const Container_Empty_Options = [
    {
      value: 'not_set',
      label: "",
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
      label: "",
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
  ];

  const Container_Length_Options = [
    {
      value: 'not_set',
      label: "",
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
    console.log('values: ', values);

    let DataBag = {
      // declaration_xml_file_name: uplFile?.name,
      // declaration_xml_file_type: uplFile?.type,
      // declaration_xml_file_base64: base64,
      // declaration_xml_sig_file_name: uplSigFile?.name,
      // declaration_xml_sig_file_type: uplSigFile?.type,
      // declaration_xml_sig_file_base64: sigBase64,
      // cert_check_result: certCheckResult,
      values: values,
      account_id: selectedContainer.account_id,
    };
    zbrtLastMileDeliveryApplication({
      method: 'POST',
      account_id: selectedContainer.account_id,
      owner_id: kz_account?.data?.id,
      application_id: selectedContainer.id,
      data: DataBag,
    }).then(() => {
      message.info(`Application update successfully sent.`);
    });
    form.resetFields();
    setIsCntDrawerDeliveryContainerVisible(false);
    SetAppListState();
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
          driver: selectedApplicationContainer.driver,
          empty_load: selectedApplicationContainer.empty_load || "not_set",
          load_unload: selectedApplicationContainer.load_unload || "not_set",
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
                  return Promise.reject("Enter a valid weight. Digit only.");
                }
                return Promise.resolve();
              },
            }),
          ]}
        >
          <Input
            onChange={(e) => {
              console.log('Container weight: ', e.target.value);
            }}
          />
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
          <Select
            options={Container_Length_Options}
            onChange={(e) => {
              console.log('Container length selected: ', e);
            }}
          />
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
                if (!/^[1-9][0-9]+$/.test(value)) {
                  return Promise.reject("Enter a valid weight. Digit only.");
                }
                return Promise.resolve();
              },
            }),
          ]}
        >
          <Input
            onChange={(e) => {
              console.log('Cargo weight: ', e.target.value);
            }}
          />
        </Form.Item>
        <Form.Item
          name="truck_number"
          label={formatMessage({
            id: 'core.TruckNumber',
            defaultMessage: 'Truck #',
          })}
        >
          <Input
            onChange={(e) => {
              console.log('Truck Number: ', e.target.value);
            }}
          />
        </Form.Item>
        <Form.Item
          name="driver"
          label={formatMessage({
            id: 'core.Driver',
            defaultMessage: 'Driver',
          })}
        >
          <Input
            onChange={(e) => {
              console.log('Driver: ', e.target.value);
            }}
          />
        </Form.Item>
        <Form.Item
          name="empty_load"
          label={formatMessage({
            id: 'core.EmptyLoaded',
            defaultMessage: 'Empty/Loaded',
          })}
        >
          <Select
            options={Container_Empty_Options}
            onChange={(e) => {
              console.log('Empty selected: ', e);
            }}
          />
        </Form.Item>
        <Form.Item
          name="load_unload"
          label={formatMessage({
            id: 'core.LoadUnload',
            defaultMessage: 'Load/Unload',
          })}
        >
          <Select
            options={Container_Load_Options}
            onChange={(e) => {
              console.log('Load selected: ', e);
              // Проверка, что время в будущем
            }}
          />
        </Form.Item>
        <Form.Item shouldUpdate>
          {() => (
            <Button
              type="primary"
              htmlType="submit"
              disabled={
                form.getFieldsError().filter(({ errors }) => errors.length).length ||
                1===1
              }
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
