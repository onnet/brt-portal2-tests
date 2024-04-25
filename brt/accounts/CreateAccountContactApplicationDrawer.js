import { Col, Form, Input, Row, Card, Checkbox, Select } from 'antd';
import { connect, useIntl } from 'umi';
import React, { useState } from 'react';
import AccountContactApplicationsTable from './AccountContactApplicationsTable';
import styles from './style.less';
import { cardProps } from '@/pages/brt-portal/utils/props';

const CreateAccountContactApplicationDrawer = (props) => {
  const { formRef, onFinish, user_id="" } = props;
  const { formatMessage } = useIntl();

  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
  };

  const inputStyle = { maxWidth: '100%' };
  const [phoneValue, setValue] = useState('456');
  
  const phoneCheck = (val) => {
    console.log(val);
   
    if (val.match(/^\d{0,11}$/)) {
      setValue(val);
    } else {
      setValue(val.substring(0, val.length -1));
      console.log('Digits only, no more 11 digits' + val.substring(0, val.length -1) + " " + phoneValue);
    }
  };

  return (
    <div>
    <AccountContactApplicationsTable key="AccountContactApplicationsTable" />
    <Card hoverable className={styles.card} {...cardProps}>
      <Form
      layout="vertical"
      hideRequiredMark
      onFinish={onFinish}
      onFinishFailed={onFinishFailed}
      ref={formRef}
      initialValues={{
        remember: true,
        ["role"]: "oplk",
      }}
    >
      <Row gutter={24}>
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
              placeholder={formatMessage({ id: 'core.Middle_name', defaultMessage: 'Middle name' })}
            />
          </Form.Item>
        </Col>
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
            name="phone"
            label={formatMessage({ id: 'core.Phone', defaultMessage: 'Phone' })}
            rules={[
              {
                required: true,
                message: 'Please input your phone number!',
              },
              {
                len: 11,
                message: "11 Digits only!",
              },
              {
                pattern: /\d{0,11}$/,
                message: "Digits only!",
              },
            ]}
            hasFeedback
          >
            <Input
              style={inputStyle}
              prefix="+"
              value={phoneValue}
              placeholder={"79012345678"}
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
          <Form.Item
            name="portal"
            valuePropName="checked"
          >
            <Checkbox>
              Portal
            </Checkbox>
          </Form.Item>
          <Form.Item
            name="tos"
            valuePropName="checked"
          >
            <Checkbox>
              TOS
            </Checkbox>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="role"
            label="Роль"
          >
            <Select
            //  defaultValue="oplk"
              options={[{ value: 'oplk', label: <span>Оператор личного кабинета</span> }, { value: 'gendir', label: <span>Генеральный директор</span> }]} />
          </Form.Item>
        </Col>




      </Row>
    </Form>
    </Card>
    </div>
  );
};

export default CreateAccountContactApplicationDrawer;
