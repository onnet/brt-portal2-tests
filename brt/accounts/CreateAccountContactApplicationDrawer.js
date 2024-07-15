import { cardProps } from '@/pages/brt-portal/utils/props';
import { App, Button, Card, Checkbox, Col, Drawer, Form, Input, Row, Select, Tabs } from 'antd';
import React, { useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import { zbrtContactApplications } from '../../services/zbrt';
import AccountContactApplicationsTable from './AccountContactApplicationsTable';
import styles from './style.less';

const CreateAccountContactApplicationDrawerData = (props) => {
  console.log(props);
  const { dispatch, isCreateDrawerVisible, setIsCreateDrawerVisible, settings, child_account } =
    props;
  const { formatMessage } = useIntl();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const formRef = React.createRef();
  const { message } = App.useApp();

  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
  };

  const onCloseCancel = () => {
    formRef.current.resetFields();
    setIsCreateDrawerVisible(false);
  };

  const onCloseSubmit = () => {
    formRef.current.submit();
  };

  const onFinish = (values) => {
    if (typeof values.brt_www === 'undefined') {
      values.brt_www = false;
    }
    if (typeof values.tos_www === 'undefined') {
      values.tos_www = false;
    }
    if (typeof values.operator === 'undefined') {
      values.operator = false;
    }
    if (typeof values.auto_carrier === 'undefined') {
      values.auto_carrier = false;
    }
    if (typeof values.cargo_owner === 'undefined') {
      values.cargo_owner = false;
    }
    if (typeof values.transportation_organizer === 'undefined') {
      values.transportation_organizer = false;
    }
    const userDataBag = {
      data: {
        username: values.email,
        first_name: values.first_name,
        last_name: values.last_name,
        middle_name: values.middle_name,
        phone: values.phone,
        work_phone: values.work_phone,
        user_id: values.user_id,
        enabled: 'true',
        brt_www: values.brt_www,
        tos_www: values.tos_www,
        operator: values.operator,
        auto_carrier: values.auto_carrier,
        cargo_owner: values.cargo_owner,
        transportation_organizer: values.transportation_organizer,
        role: values.role,
        priv_level: 'admin',
        email: values.email,
      },
    };
    zbrtContactApplications({
      account_id: child_account?.data?.id,
      method: 'PUT',
      data: userDataBag,
    }).then((uRes) => {
      console.log('zbrtContactApplications uRes: ', uRes);
      if (uRes.data?.response === 'resource_exists') {
        message.warning(
          formatMessage({
            id: 'core.ContactExists',
            defaultMessage: 'This contact exists',
          }) + '!!!',
        );
        setIsCreateDrawerVisible(false);
      } else {
        dispatch({
          type: 'child_account/refresh',
          payload: { account_id: child_account?.data?.id },
        });
        dispatch({
          type: 'kz_children/refresh',
          payload: { account_id: child_account?.data?.id, owner_id: uRes?.data?.id },
        });
        setIsCreateDrawerVisible(false);
      }
    });
    formRef.current.resetFields();
  };

  const inputStyle = { maxWidth: '100%' };
  const [phoneValue, setphoneValue] = useState('');

  const phoneCheck = (val) => {
    if (val.match(/^\d{0,11}$/)) {
      setphoneValue(val);
    } else {
      setphoneValue(val.substring(0, val.length - 1));
      console.log(
        'Digits only, no more 11 digits' + val.substring(0, val.length - 1) + ' ' + phoneValue,
      );
    }
  };

  const item1={
    key: '1',
    label: 'Create',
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
            ['role']: '53094a97-7297-11eb-b160-00155d063500',
            work_phone: phoneValue,
          }}
        >
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="last_name"
                label={formatMessage({ id: 'core.Last_name', defaultMessage: 'Last name' })}
                rules={[
                  {
                    required: true,
                    message: 'Please input your Surname!',
                  },
                ]}
                hasFeedback
              >
                <Input
                  style={inputStyle}
                  placeholder={formatMessage({ id: 'Surname', defaultMessage: 'Surname' })}
                />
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
            <Col span={12}>
              <Form.Item name="role" label="Роль">
                <Select
                  //  defaultValue="53094a97-7297-11eb-b160-00155d063500"
                  options={[
                    {
                      value: '53094a97-7297-11eb-b160-00155d063500',
                      label: <span>Оператор личного кабинета</span>,
                    },
                    {
                      value: '8948c391-bf56-11ea-b15c-00155d063500',
                      label: <span>Главный бухгалтер</span>,
                    },
                    {
                      value: '28ba08e9-bf59-11ea-b15c-00155d063500',
                      label: <span>Руководитель</span>,
                    },
                    {
                      value: '3f21749d-7db4-11eb-b160-00155d063500',
                      label: <span>Контактное лицо</span>,
                    },
                    {
                      value: '21bb8879-bf59-11ea-b15c-00155d063500',
                      label: <span>Главный менеджер</span>,
                    },
                    {
                      value: '79c1578f-7f66-11ec-b167-00155d063500',
                      label: <span>Подписант</span>,
                    },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="phone"
                label={formatMessage({ id: 'core.Phone', defaultMessage: 'Phone' })}
                rules={[
                  {
                    required: true,
                    message: 'Please input your phone number!',
                  },
                  {
                    len: 11,
                    message: '11 Digits only!',
                  },
                  {
                    pattern: /\d{0,11}$/,
                    message: 'Digits only!',
                  },
                ]}
                hasFeedback
              >
                <Input
                  style={inputStyle}
                  prefix="+"
                  placeholder={'79012345678'}
                  onChange={(e) => phoneCheck(e.target.value)}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="work_phone"
                label={formatMessage({ id: 'core.WorkPhone', defaultMessage: 'Work Phone' })}
                rules={[
                  {
                    required: true,
                    message: 'Please input your phone number!',
                  },
                  {
                    len: 11,
                    message: '11 Digits only!',
                  },
                  {
                    pattern: /\d{0,11}$/,
                    message: 'Digits only!',
                  },
                ]}
                hasFeedback
              >
                <Input
                  style={inputStyle}
                  prefix="+"
                  placeholder={'79012345678'}
                  onChange={(e) => phoneCheck(e.target.value)}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="email"
                label={formatMessage({ id: 'core.Email', defaultMessage: 'Email' })}
                rules={[
                  {
                    type: 'email',
                    message: 'The input is not valid E-mail!',
                  },
                  {
                    required: true,
                    message: 'Please input your email!',
                  },
                ]}
                hasFeedback
              >
                <Input
                  style={inputStyle}
                  placeholder={formatMessage({
                    id: 'core.email_address',
                    defaultMessage: 'Email address',
                  })}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="confirm_email"
                label={formatMessage({
                  id: 'core.confirm_email_address',
                  defaultMessage: 'Confirm email',
                })}
                dependencies={['email']}
                hasFeedback
                rules={[
                  {
                    type: 'email',
                    message: 'The input is not valid E-mail!',
                  },
                  {
                    required: true,
                    message: 'Please confirm your E-mail!',
                  },
                  ({ getFieldValue }) => ({
                    validator(rule, value) {
                      if (!value || getFieldValue('email') === value) {
                        return Promise.resolve();
                      }

                      return Promise.reject(new Error('No match!'));
                    },
                  }),
                ]}
              >
                <Input
                  style={inputStyle}
                  placeholder={formatMessage({
                    id: 'core.confirm_email_address',
                    defaultMessage: 'Confirm email',
                  })}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="brt_www" valuePropName="checked">
                <Checkbox>Portal</Checkbox>
              </Form.Item>
              <Form.Item name="tos_www" valuePropName="checked">
                <Checkbox>TOS</Checkbox>
              </Form.Item>
              <Form.Item name="operator" valuePropName="checked">
                <Checkbox>Уполномоченный оператор заказчика</Checkbox>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="auto_carrier" valuePropName="checked">
                <Checkbox>Автоперевозчик</Checkbox>
              </Form.Item>
              <Form.Item name="cargo_owner" valuePropName="checked">
                <Checkbox>Грузовладелец</Checkbox>
              </Form.Item>
              <Form.Item name="transportation_organizer" valuePropName="checked">
                <Checkbox>Организатор перевозки</Checkbox>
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
              id: 'core.Create_contact_application',
              defaultMessage: 'Create contact application',
            })}
          </Button>
        </div>
      </Card>
    )
  }

  const item2={
    key: '2',
    label: 'Requests',
    children: (
      <AccountContactApplicationsTable
        key="AccountContactApplicationsTable"
        isCreateDrawerVisible={isCreateDrawerVisible}
      />
    )
  } 

  const items = [item1, item2];

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {formatMessage({
            id: 'core.Create_contact_application',
            defaultMessage: 'Create contact application',
          })}
        </b>
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onCloseCancel}
      open={isCreateDrawerVisible}
      //     bodyStyle={{ paddingBottom: 80 }}
      styles={{
        body: {
          paddingBottom: 80,
        },
      }}
    >
      <Tabs
        type="card"
        items={items}
      />
    </Drawer>
  );
};

const CreateAccountContactApplicationDrawer = (props) => {
  return (
    <App>
      <CreateAccountContactApplicationDrawerData {...props} />
    </App>
  );
};

export default connect(({ settings, child_account }) => ({ settings, child_account }))(
  CreateAccountContactApplicationDrawer,
);
