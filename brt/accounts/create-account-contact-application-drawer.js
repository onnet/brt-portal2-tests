import { cardProps } from '@/pages/brt-portal/utils/props';
import { DeleteOutlined, InfoCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import {
  App,
  Button,
  Card,
  Checkbox,
  Col,
  Drawer,
  Flex,
  Form,
  Input,
  Popover,
  Row,
  Select,
  Space,
  Table,
  Tabs,
  Tooltip,
} from 'antd';
import React, { useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import { zbrtContactApplications } from '../../services/zbrt';
import styles from '../style.less';
import AccountContactApplicationsTable from './account-contact-applications-table';
import AccountPowerOfAttorneysTable from './account-power-of-attorneys-table';

const CreateAccountContactApplicationDrawerData = (props) => {
  console.log(props);
  const { dispatch, isCreateDrawerVisible, setIsCreateDrawerVisible, settings, child_account } =
    props;
  const { formatMessage } = useIntl();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const formRef = React.createRef();
  const { message } = App.useApp();
  const [phoneSource, setPhoneSource] = useState([]);
  const [workPhoneSource, setWorkPhoneSource] = useState([]);
  const [addPhoneValue, setAddPhoneValue] = useState('');
  const [addPhoneOpen, setAddPhoneOpen] = useState(false);
  const [addPhoneButtonDisabled, setAddPhoneButtonDisabled] = useState(true);
  const [addWorkPhoneOpen, setAddWorkPhoneOpen] = useState(false);
  const [addWorkPhoneButtonDisabled, setAddWorkPhoneButtonDisabled] = useState(true);
  const formRefPhone = React.createRef();

  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
  };

  const onCloseCancel = () => {
    formRef.current.resetFields();
    setAddPhoneValue('');
    setWorkPhoneSource([]);
    setPhoneSource([]);
    setAddPhoneButtonDisabled(true);
    setAddWorkPhoneButtonDisabled(true);
    setIsCreateDrawerVisible(false);
  };

  const onCloseSubmit = () => {
    formRef.current.submit();
    setAddPhoneValue('');
    setAddPhoneButtonDisabled(true);
    setAddWorkPhoneButtonDisabled(true);
  };

  const onFinish = (values) => {
    console.log('Values: ', values);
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
    if (typeof values.cargo_owner_tos === 'undefined') {
      values.cargo_owner_tos = false;
    }
    if (typeof values.cargo_owner_wms === 'undefined') {
      values.cargo_owner_wms = false;
    }
    const phoneArr = [];
    const work_phoneArr = [];
    for (let i = 0; i < phoneSource.length; i++) {
      if (phoneSource[i].value != '' && phoneSource[i].value.length >= 9) {
        phoneArr.push('+' + phoneSource[i].value.replace(/\D/gi, ''));
      }
      //  phoneArr.push(phoneSource[i].value);
    }
    for (let i = 0; i < workPhoneSource.length; i++) {
      if (workPhoneSource[i].value != '' && workPhoneSource[i].value.length >= 9) {
        work_phoneArr.push('+' + workPhoneSource[i].value.replace(/\D/gi, ''));
      }
      //  work_phoneArr.push(workPhoneSource[i].value);
    }
    const userDataBag = {
      data: {
        username: values.email,
        first_name: values.first_name,
        last_name: values.last_name,
        middle_name: values.middle_name,
        work_phone: work_phoneArr,
        phone: phoneArr,
        user_id: values.user_id,
        enabled: 'true',
        brt_www: values.brt_www,
        tos_www: values.tos_www,
        operator: values.operator,
        auto_carrier: values.auto_carrier,
        cargo_owner_tos: values.cargo_owner_tos,
        cargo_owner_wms: values.cargo_owner_wms,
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
      } else {
        dispatch({
          type: 'child_account/refresh',
          payload: { account_id: child_account?.data?.id },
        });
        dispatch({
          type: 'kz_children/refresh',
          payload: { account_id: child_account?.data?.id, owner_id: uRes?.data?.id },
        });
        message.success(
          formatMessage({
            id: 'core.RequestSent',
            defaultMessage: 'Request Sent',
          }) + '!',
        );
        setIsCreateDrawerVisible(false);
      }
      setAddPhoneValue('');
      setWorkPhoneSource([]);
      setPhoneSource([]);
      setAddPhoneButtonDisabled(true);
      setAddWorkPhoneButtonDisabled(true);
      setIsCreateDrawerVisible(false);
    });
    formRef.current.resetFields();
  };

  const inputStyle = { maxWidth: '100%' };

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

  const addPhone = (phone) => {
    if (phone.substring(0, 1) !== '+' && phone.length >= 9 && phone.length <= 15) {
      phone = '+' + phone;
    }
    if (typeof phoneSource === 'undefined') {
      setPhoneSource([{ key: 'phone_0', value: phone }]);
    } else {
      setPhoneSource([...phoneSource, { key: `phone_${phoneSource.length}`, value: phone }]);
    }
    setAddPhoneValue('');
    formRefPhone.current.resetFields();
  };

  const deletePhone = (key) => {
    const newPhones = phoneSource.filter((item) => item.key !== key);
    setPhoneSource(newPhones);
  };

  const addWorkPhone = (phone) => {
    if (phone.substring(0, 1) !== '+' && phone.length === 11) {
      phone = '+' + phone;
    }
    if (typeof workPhoneSource === 'undefined') {
      setWorkPhoneSource([{ key: 'work_phone_0', value: phone }]);
    } else {
      setWorkPhoneSource([
        ...workPhoneSource,
        { key: `work_phone_${workPhoneSource.length}`, value: phone },
      ]);
    }
    setAddPhoneValue('');
    formRefPhone.current.resetFields();
  };

  const deleteWorkPhone = (key) => {
    const newPhones = workPhoneSource.filter((item) => item.key !== key);
    setWorkPhoneSource(newPhones);
  };

  const columns = [
    {
      title: (
        <Space>
          {formatMessage({
            id: 'core.Phone',
            defaultMessage: 'Phone',
          })}
          <Popover
            title={formatMessage({
              id: 'core.AddPhone',
              defaultMessage: 'Insert Phone Number',
            })}
            content={
              <Space direction="vertical">
                <Form ref={formRefPhone}>
                  <Form.Item
                    name="phone"
                    label={formatMessage({ id: 'core.Phone', defaultMessage: 'Phone' })}
                    rules={[
                      {
                        required: true,
                        message: 'Please input your phone number!',
                      },
                      {
                        min: 9,
                        message: 'Phone must be minimum 9 characters.',
                      },
                      {
                        max: 15,
                        message: 'Phone must be maximum 15 characters.',
                      },
                      {
                        pattern: new RegExp(/^[0-9]+$/),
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
                      value="{addPhoneValue}"
                    />
                  </Form.Item>
                </Form>
                <Flex gap="small" size="small" justify="flex-end">
                  <Button
                    size="small"
                    onClick={() => {
                      setAddPhoneValue('');
                      formRefPhone.current.resetFields();
                      setAddPhoneOpen(false);
                      setAddPhoneButtonDisabled(true);
                    }}
                  >
                    {formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                  </Button>
                  <Button
                    type="primary"
                    size="small"
                    onClick={() => {
                      addPhone(addPhoneValue);
                      setAddPhoneOpen(false);
                      setAddPhoneButtonDisabled(true);
                    }}
                    disabled={addPhoneButtonDisabled}
                  >
                    {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                  </Button>
                </Flex>
              </Space>
            }
            trigger="click"
            open={addPhoneOpen}
            onOpenChange={(e) => {
              setAddPhoneOpen(e);
              setAddPhoneButtonDisabled(true);
            }}
          >
            <PlusCircleOutlined style={{ color: settings.primaryColor }} />
          </Popover>
        </Space>
      ),
      key: 'phone',
      render: (text, record) => `+${record.value.replace(/[^\d.]/gi, '')}`,
    },
    {
      title: '',
      key: 'delete',
      render: (text, record) => (
        <DeleteOutlined
          style={{ color: settings.primaryColor }}
          onClick={(event) => {
            deletePhone(record.key);
          }}
        />
      ),
    },
  ];

  const work_columns = [
    {
      title: (
        <Space>
          {formatMessage({
            id: 'core.WorkPhone',
            defaultMessage: 'Work Phone',
          })}
          <Popover
            title={formatMessage({
              id: 'core.AddWorkPhone',
              defaultMessage: 'Insert Work Phone Number',
            })}
            content={
              <Space direction="vertical">
                <Form ref={formRefPhone}>
                  <Form.Item
                    name="phone"
                    label={formatMessage({ id: 'core.WorkPhone', defaultMessage: 'Work Phone' })}
                    rules={[
                      {
                        required: true,
                        message: 'Please input your work phone number!',
                      },
                      {
                        min: 9,
                        message: 'Phone must be minimum 9 characters.',
                      },
                      {
                        max: 15,
                        message: 'Phone must be maximum 15 characters.',
                      },
                      {
                        pattern: new RegExp(/^[0-9]+$/),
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
                      value={addPhoneValue}
                    />
                  </Form.Item>
                </Form>
                <Flex gap="small" size="small" justify="flex-end">
                  <Button
                    size="small"
                    onClick={() => {
                      setAddPhoneValue('');
                      formRefPhone.current.resetFields();
                      setAddWorkPhoneOpen(false);
                      setAddWorkPhoneButtonDisabled(true);
                    }}
                  >
                    {formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
                  </Button>
                  <Button
                    type="primary"
                    size="small"
                    onClick={() => {
                      addWorkPhone(addPhoneValue);
                      setAddWorkPhoneOpen(false);
                      setAddWorkPhoneButtonDisabled(true);
                    }}
                    disabled={addWorkPhoneButtonDisabled}
                  >
                    {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                  </Button>
                </Flex>
              </Space>
            }
            trigger="click"
            open={addWorkPhoneOpen}
            onOpenChange={(e) => {
              setAddWorkPhoneOpen(e);
              setAddWorkPhoneButtonDisabled(true);
            }}
          >
            <PlusCircleOutlined style={{ color: settings.primaryColor }} />
          </Popover>
        </Space>
      ),
      key: 'work_phone',
      render: (text, record) => `+${record.value.replace(/[^\d.]/gi, '')}`,
    },
    {
      title: '',
      key: 'delete',
      render: (text, record) => (
        <DeleteOutlined
          style={{ color: settings.primaryColor }}
          onClick={() => {
            deleteWorkPhone(record.key);
          }}
        />
      ),
    },
  ];

  const item1 = {
    key: '1',
    label: formatMessage({
      id: 'core.Create',
      defaultMessage: 'Create',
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
            ['role']: '53094a97-7297-11eb-b160-00155d063500',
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
              <Space direction="vertical" style={{ display: 'flex' }}>
                <Table
                  key="phone"
                  rowKey={(record) => record.key}
                  dataSource={phoneSource}
                  columns={columns}
                  pagination={false}
                  showHeader={true}
                  size="small"
                />
                <br />
              </Space>
            </Col>
            <Col span={12}>
              <Space direction="vertical" style={{ display: 'flex' }}>
                <Table
                  key="work_phone"
                  rowKey={(record) => record.key}
                  dataSource={workPhoneSource}
                  columns={work_columns}
                  pagination={false}
                  showHeader={true}
                  size="small"
                />
                <br />
              </Space>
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
                <Checkbox>
                  {formatMessage({
                    id: 'account.brt_www',
                    defaultMessage: 'Доступ в ЛК',
                  })}
                  <Tooltip
                    placement="topLeft"
                    title={formatMessage({
                      id: 'account.brt_www_tip',
                      defaultMessage: 'Определяет статус КЛа в ЛК как актиный или заблокированный.',
                    })}
                  >
                    <InfoCircleOutlined
                      style={{ color: settings.primaryColor, marginLeft: '10px' }}
                    />
                  </Tooltip>
                </Checkbox>
              </Form.Item>
              <Form.Item name="tos_www" valuePropName="checked">
                <Checkbox>
                  {formatMessage({
                    id: 'account.tos_www',
                    defaultMessage: 'Управление контейнерами ТЭО (ТОС)',
                  })}
                  <Tooltip
                    placement="topLeft"
                    title={formatMessage({
                      id: 'account.tos_www_tip',
                      defaultMessage:
                        'Совершать действия в ИС ТОС от имени контрагента по договору 12ТЭО.',
                    })}
                  >
                    <InfoCircleOutlined
                      style={{ color: settings.primaryColor, marginLeft: '10px' }}
                    />
                  </Tooltip>
                </Checkbox>
              </Form.Item>
              <Form.Item name="operator" valuePropName="checked">
                <Checkbox>
                  {formatMessage({
                    id: 'account.operator',
                    defaultMessage: 'Уполномоченный представитель',
                  })}
                  <Tooltip
                    placement="topLeft"
                    title={formatMessage({
                      id: 'account.operator_tip',
                      defaultMessage:
                        'Выполнять от имени Контрагента в Личном кабинете ТЛЦ «Белый раст» администрирование (создание, изменение, удаление) учетных записей Контактных лиц, принадлежащих этому контрагенту.',
                    })}
                  >
                    <InfoCircleOutlined
                      style={{ color: settings.primaryColor, marginLeft: '10px' }}
                    />
                  </Tooltip>
                </Checkbox>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="auto_carrier" valuePropName="checked">
                <Checkbox>
                  {formatMessage({
                    id: 'account.auto_carrier',
                    defaultMessage: 'Доступ автоперевозчика (ЛК, ТОС)',
                  })}
                  <Tooltip
                    placement="topLeft"
                    title={formatMessage({
                      id: 'account.auto_carrier_tip',
                      defaultMessage:
                        'Совершать действия от имени контрагента направленные на фомирование заявки на получение и вывоз груза в ИС ТОС (доверенность на лицо получающее груз не требуется).',
                    })}
                  >
                    <InfoCircleOutlined
                      style={{ color: settings.primaryColor, marginLeft: '10px' }}
                    />
                  </Tooltip>
                </Checkbox>
              </Form.Item>
              <Form.Item name="cargo_owner_tos" valuePropName="checked">
                <Checkbox>
                  {formatMessage({
                    id: 'account.cargo_owner_tos',
                    defaultMessage: 'Управление грузами ТЭО (ТОС)',
                  })}
                  <Tooltip
                    placement="topLeft"
                    title={formatMessage({
                      id: 'account.cargo_owner_tos_tip',
                      defaultMessage:
                        'Совершать действия от имени контрагента по договору ТЭО  направленные на получение, перевозку и доставку груза грузополучателю, в том числе право использования ИС ТЛЦ БР в части оформления заявок, регистрации ТС, оформления, получения и предоставления транспортных и иных документов.',
                    })}
                  >
                    <InfoCircleOutlined
                      style={{ color: settings.primaryColor, marginLeft: '10px' }}
                    />
                  </Tooltip>
                </Checkbox>
              </Form.Item>
              <Form.Item name="cargo_owner_wms" valuePropName="checked">
                <Checkbox>
                  {formatMessage({
                    id: 'account.cargo_owner_wms',
                    defaultMessage: 'Управление грузами ТС (WMS)',
                  })}
                  <Tooltip
                    placement="topLeft"
                    title={formatMessage({
                      id: 'account.cargo_owner_wms_tip',
                      defaultMessage:
                        'Совершать действия от имени контрагента в ИС WMS по договору 13ТС направленные на получение, перевозку и доставку груза грузополучателю, в том числе при оформлении таможенных документов, заявок, регистрации ТС, оформления, получения и предоставления иных документов.',
                    })}
                  >
                    <InfoCircleOutlined
                      style={{ color: settings.primaryColor, marginLeft: '10px' }}
                    />
                  </Tooltip>
                </Checkbox>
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
    ),
  };

  const item2 = {
    key: '2',
    label: formatMessage({
      id: 'core.Requests_app',
      defaultMessage: 'Requests User Application',
    }),
    children: (
      <AccountContactApplicationsTable
        key="AccountContactApplicationsTable"
        isCreateDrawerVisible={isCreateDrawerVisible}
        isFilter={() => (user) => {
          return !user?.type?.includes('power_of_attorney');
        }}
        selectedUserId={false}
        load_type={'client_doc'}
      />
    ),
  };

  const item3 = {
    key: '3',
    label: formatMessage({
      id: 'core.Requests_dov',
      defaultMessage: 'Requests Powers of attorney',
    }),
    children: (
      <AccountPowerOfAttorneysTable
        key="AccountPowerOfAttorneysTable"
        isCreateDrawerVisible={isCreateDrawerVisible}
        isFilter={() => (user) => {
          return user?.type?.includes('power_of_attorney');
        }}
        selectedUserId={false}
        load_type={'power_of_attorney'}
      />
    ),
  };

  const items = [item1, item2, item3];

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
      width={isSmallDevice ? '100%' : '75%'}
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
      <Tabs type="card" items={items} />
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
