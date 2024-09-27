import styles from '@/pages/brt-portal/style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { DeleteOutlined, InfoCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import {
  App,
  Button,
  Card,
  Checkbox,
  Col,
  Flex,
  Form,
  Input,
  Popover,
  Row,
  Drawer,
  Select,
  Space,
  Table,
  Tabs,
  Tooltip,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import { zbrtContactApplications } from '../../services/zbrt';
import AccountContactApplicationsTable from '../accounts/AccountContactApplicationsTable';
import { useMediaQuery } from 'react-responsive';
import Map from '../../utils/map';

const ContainerDrawerDeliveryData = (props) => {
  console.log(props);
  const {
    dispatch,
    settings,
    child_account,
    selectedContainer,
    onDrawerDeliveryClose,
    isCntDrawerDeliveryVisible
  } = props;
  const { formatMessage } = useIntl();
  const formRef = React.createRef();
  const { message } = App.useApp();
  const [addressOptions, setAddressOptions] = useState([]);
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  useEffect(() => {
    console.log(useEffect);
  }, [address1, address2]);

  const addressChange = (text, count) => {
    if (text.length > 3) {
      console.log("value: ", text);
      const url = "https://suggest-maps.yandex.ru/v1/suggest" + 
        "?ll=37.620941%2C55.753575&spn=0.5,0.5&attrs=uri" + 
        "&apikey=4a8a3aba-0ff8-4e64-bafa-a7601b7404b6&results=100&text=" + text;
      fetch(url)
      .then(response => response.json())
      .then((json) => {
        console.log("Response: ", json);
        if (json.result && json.result?.length > 0) {
          const options = [];
          for (let i = 0; i < json.result?.length; i++) {
            const value = `${json.result[i].title.text}, ${json.result[i].subtitle.text}`;
            options.push({
              label: value,
              value,
              disabled: i === 10,
            });
          }
          setAddressOptions()
        }
      })
      .catch(error => console.error(error));
    } else {
      if(count === 1) {
        setAddress1(value);
      } else if (count === 2) {
        setAddress2(value)
      } else {
        console.log("count = ", count)
      }
    }
  }

  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
  };

  const onCloseSubmit = () => {
    formRef.current.submit();
  };

  const onFinish = (values) => {
    console.log(values);
    //  formRef.current.resetFields();
  };

  const inputStyle = { maxWidth: '100%' };
  //  const [phoneValue, setphoneValue] = useState('');

  const phoneCheck = (val) => {
    if (val.match(/^\d{0,15}$/)) {
      setAddPhoneValue(val);
      if (val.length >= 9 && val.length <= 15) {
        setAddPhoneButtonDisabled(false);
        setAddWorkPhoneButtonDisabled(false);
      } else {
        setAddPhoneButtonDisabled(true);
        setAddWorkPhoneButtonDisabled(true);
      }
    } else {
      setAddPhoneValue(val.substring(0, val.length - 1));
      setAddPhoneButtonDisabled(true);
      setAddWorkPhoneButtonDisabled(true);
      console.log(
        'Digits only, no more 15 digits' + val.substring(0, val.length - 1) + ' ' + addPhoneValue,
      );
    }
  };

  const item1 = {
    key: '1',
    label: formatMessage({
      id: 'core.Edit',
      defaultMessage: 'Edit',
    }),
    children: (
      <Card hoverable className={styles.card} {...cardProps}>
        <Form
          layout="vertical"
          requiredMark="false"
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
          ref={formRef}
          initialValues={{
            remember: true,
          }}
        >
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item
                name="address"
                label={formatMessage({ id: 'core.Address_delivery', defaultMessage: 'Address for Delivery' })}
                rules={[
                  {
                    required: true,
                    message: 'Please input 3 letters of your Address minimum!',
                  },
                ]}
                hasFeedback
              >
                {address1.length > 3 && addressOptions.length > 0 ?
                  <Select
                    onChange={(e) => {addressChange(e.target.value, 1)}}
                    options={addressOptions}
                  />
                  :
                  <Input
                    style={inputStyle}
                    placeholder={formatMessage({ id: 'core.AddressDeliveryPlaceholder', defaultMessage: 'Insert 3 letters of Address' })}
                    value={address1}
                    onChange={(e) => {addressChange(e.target.value, 1)}}
                  />
                }
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="first_name"
                label={formatMessage({ id: 'core.First_name', defaultMessage: 'First name' })}
                rules={[
                  {
                    required: true,
                    message: 'Please input your Name!',
                  },
                ]}
                hasFeedback
              >
                <Input
                  style={inputStyle}
                  placeholder={formatMessage({ id: 'Name', defaultMessage: 'Name' })}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="middle_name"
                label={formatMessage({ id: 'core.Middle_name', defaultMessage: 'Middle name' })}
                rules={[
                  {
                    required: false,
                    message: 'Please input your Middle name!',
                  },
                ]}
                hasFeedback
              >
                <Input
                  style={inputStyle}
                  placeholder={formatMessage({
                    id: 'core.Middle_name',
                    defaultMessage: 'Middle name',
                  })}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
        <div
          style={{
            textAlign: 'right',
          }}
        >
          <Button onClick={onCloseSubmit} type="primary">
            {formatMessage({
              id: 'core.Save',
              defaultMessage: 'Save',
            })}
          </Button>
        </div>
        <Map />
      </Card>
    ),
  };

  const item2 = {
    key: '2',
    label: formatMessage({
      id: 'core.Requests',
      defaultMessage: 'Requests',
    }),
    children: (
      <AccountContactApplicationsTable
        key="AccountContactApplicationsTable"
        isCreateDrawerVisible={isCntDrawerDeliveryVisible}
        isFilter={() => (user) => {
          return user.req_data.id === selectedContainer.id && !user.type.includes("power_of_attorney");
        }
        }
      />
    ),
  };

  const items = [item1, item2];

  return (
    <Drawer
      title={
        selectedContainer ? (
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${formatMessage({ id: 'core.Container', defaultMessage: 'Container' })}: `}
              {`${selectedContainer?.container?.cnt_name} (${selectedContainer?.container?.iso_code})`}
            </b>
          </>
        ) : (
          <span>null</span>
        )
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onDrawerDeliveryClose}
      open={isCntDrawerDeliveryVisible}
    >
      <Tabs type="card" items={items} />
    </Drawer>
  )
};

const ContainerDrawerDelivery = (props) => {
  return (
    <App>
      <ContainerDrawerDeliveryData {...props} />
    </App>
  );
};

export default connect(({ settings, child_account }) => ({ settings, child_account }))(
    ContainerDrawerDelivery,
);
