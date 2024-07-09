import { cardProps } from '@/pages/brt-portal/utils/props';
import { App, Button, Card, Checkbox, Col, Drawer, Form, Input, Row, Select } from 'antd';
import React, { useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import { zbrtContactApplications } from '../../services/zbrt';
import styles from './style.less';

const EditAccountContactApplicationDrawerData = (props) => {
  console.log(props);
  const {
    dispatch,
    isEditDrawerVisible,
    setIsEditDrawerVisible,
    isEditUser,
    setIsEditUser,
    settings,
    child_account
  } = props;
  const { formatMessage } = useIntl();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const formRef = React.createRef();
  const { message } = App.useApp();

  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
  };

  const onCloseCancel = () => {
    formRef.current.resetFields();
    setIsEditDrawerVisible(false);
    setIsEditUser([]);
  };

  const onCloseSubmit = () => {
    formRef.current.submit();
  };

  const onFinish = (values) => {
    console.log(values);
    if (typeof values.brt_www === 'undefined' || values.brt_www === null) {
      values.brt_www = false;
    }
    if (typeof values.tos_www === 'undefined' || values.tos_www === null) {
      values.tos_www = false;
    }
    if (typeof values.operator === 'undefined' || values.operator === null) {
      values.operator = false;
    }
    if (typeof values.auto_carrier === 'undefined' || values.auto_carrier === null) {
      values.auto_carrier = false;
    }
    if (typeof values.cargo_owner === 'undefined' || values.cargo_owner === null) {
      values.cargo_owner = false;
    }
    if (typeof values.transportation_organizer === 'undefined' || values.transportation_organizer === null) {
      values.transportation_organizer = false;
    }
    const userDataBag = {
      data: {
        username: values.email,
        first_name: values.first_name,
        last_name: values.last_name,
        middle_name: values.middle_name,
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
        mdm: isEditUser.contact?.MDM_Key,
        id: isEditUser.id
      },
    };

    zbrtContactApplications({
      account_id: child_account?.data?.id,
      method: 'POST',
      data: userDataBag,
    }).then((uRes) => {
      console.log('zbrtContactApplications uRes: ', uRes);
    //  if (uRes.data?.response === 'resource_exists') {
        message.warning(
          formatMessage({
            id: 'core.RequestSent',
            defaultMessage: 'Request Sent',
          }) + '!',
        );
   //     setIsEditDrawerVisible(false);
   //   } else {
        dispatch({
          type: 'child_account/refresh',
          payload: { account_id: child_account?.data?.id },
        });
        dispatch({
          type: 'kz_children/refresh',
          payload: { account_id: child_account?.data?.id, owner_id: uRes?.data?.id },
        });
        setIsEditDrawerVisible(false);
    //  }
    });
    formRef.resetFields();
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

  console.log(isEditUser);

  return (
    <Drawer
      title={
        <b style={{ color: settings.primaryColor }}>
          {formatMessage({
            id: 'core.EditUser',
            defaultMessage: 'Edit user',
          })}
        </b>
      }
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onCloseCancel}
      open={isEditDrawerVisible}
      //     bodyStyle={{ paddingBottom: 80 }}
      styles={{
        body: {
          paddingBottom: 80,
        },
      }}
      footer={
        <div
          style={{
            textAlign: 'right',
          }}
        >
          <Button onClick={onCloseSubmit} type="primary">
            {formatMessage({
              id: 'core.Edit',
              defaultMessage: 'Edit',
            })}
          </Button>
        </div>
      }
    >
      <Card hoverable className={styles.card} {...cardProps}>
        <Form
          layout="vertical"
          requiredMark="false"
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
          ref={formRef}
          initialValues={{
            remember: true,
            ['role']: isEditUser.contact?.roles?.MDM_Key,
            last_name: isEditUser.contact?.surname,
            first_name: isEditUser.contact?.first_name,
            middle_name: isEditUser.contact?.patronymic,
            work_phone: isEditUser.contact?.phone.length > 0 ?
              isEditUser.contact?.phone[0].replace(/[^\d.]/ig, '')
              :
              null,
            email: isEditUser.contact?.email,
            confirm_email: isEditUser.contact?.email,
            brt_www: isEditUser.contact?.brt_www ?
                true
                :
                false,
            tos_www: isEditUser.contact?.tos_www ?
                true
                :
                false,
            operator: isEditUser.contact?.operator ?
                true
                :
                false,
            auto_carrier: isEditUser.contact?.auto_carrier ?
                true
                :
                false,
            cargo_owner: isEditUser.contact?.cargo_owner ?
                true
                :
                false,
            auto_carrier: isEditUser.contact?.auto_carrier ?
                true
                :
                false,
            transportation_organizer: isEditUser.contact?.transportation_organizer ?
                true
                :
                false          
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
              <Form.Item
                name="work_phone"
                label={formatMessage({ id: 'core.Phone', defaultMessage: 'Phone' })}
                value={
                  isEditUser.contact?.phone.length > 0 ?
                    isEditUser.contact?.phone[0].replace(/[^\d.]/ig, '')
                    :
                    null
                  }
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
          </Row>
        </Form>
      </Card>
    </Drawer>
  );
};

const EditAccountContactApplicationDrawer = (props) => {
  return (
    <App>
      <EditAccountContactApplicationDrawerData {...props} />
    </App>
  );
};

export default connect(({ settings, child_account }) => ({ settings, child_account }))(
  EditAccountContactApplicationDrawer,
);
