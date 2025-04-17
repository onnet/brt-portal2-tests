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

const EditAccountContactApplicationData = (props) => {
  console.log(props);
  const {
    dispatch,
    selectedUser,
    settings,
    child_account,
    kz_account,
    onBRTChildUserDetailsDrawerClose,
    isBRTChildUserDetailsDrawerVisible,
    edited,
    setEdited,
  } = props;
  const { formatMessage } = useIntl();
  const formRef = React.createRef();
  const formRefPhone = React.createRef();
  //  const formRefEmail = React.createRef();
  const { message } = App.useApp();
  const [phoneSource, setPhoneSource] = useState([]);
  const [workPhoneSource, setWorkPhoneSource] = useState([]);
  const [addPhoneValue, setAddPhoneValue] = useState('');
  const [addPhoneOpen, setAddPhoneOpen] = useState(false);
  const [addPhoneButtonDisabled, setAddPhoneButtonDisabled] = useState(true);
  const [addWorkPhoneOpen, setAddWorkPhoneOpen] = useState(false);
  const [addWorkPhoneButtonDisabled, setAddWorkPhoneButtonDisabled] = useState(true);
  //  const [emailChange, setEmailChange] = useState('');
  const [selectedContact, setSelectedContact] = useState(false);
  const [item1Loading, setItem1Loading] = useState(true);

  function setContactData() {
    console.log('Inside setContact selectedContactId:', selectedUser.id);
    if (selectedUser !== false) {
      setItem1Loading(true);
      const accountId = child_account?.data?.id ? child_account?.data?.id : kz_account?.data?.id;
      zbrtContactApplications({
        account_id: accountId,
        contact_id: selectedUser.id,
        method: 'GET',
      })
        .then((contact_resp) => {
          console.log('setContact zbrtContactApplications resp: ', contact_resp);
          setSelectedContact(contact_resp.data);
          setItem1Loading(false);
        })
        .catch(() => {
          console.log('Oops errors!');
          message.error(`Somethink went wrong!`);
        });
    }
  }

  useEffect(() => {
    setContactData();
  }, [selectedUser]);

  useEffect(() => {
    if (
      Array.isArray(selectedContact.contact?.phone) &&
      selectedContact.contact?.phone?.length > 0
    ) {
      let tmpPhone = [];
      for (let i = 0; i < selectedContact.contact?.phone.length; i++) {
        tmpPhone.push({ key: `phone_${i}`, value: selectedContact.contact?.phone[i] });
      }
      setPhoneSource(tmpPhone);
    }
    if (
      Array.isArray(selectedContact.contact?.work_phone) &&
      selectedContact.contact?.work_phone?.length > 0
    ) {
      let tmpWorkPhone = [];
      for (let i = 0; i < selectedContact.contact?.work_phone.length; i++) {
        tmpWorkPhone.push({
          key: `work_phone_${i}`,
          value: selectedContact.contact?.work_phone[i],
        });
      }
      setWorkPhoneSource(tmpWorkPhone);
    }
    if (formRef.current !== null) {
      formRef.current.resetFields();
    }
    setAddPhoneValue('');
    setAddPhoneButtonDisabled(true);
    setAddWorkPhoneButtonDisabled(true);
  }, [selectedContact]);

  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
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
    if (typeof values.cargo_owner_tos === 'undefined' || values.cargo_owner_tos === null) {
      values.cargo_owner_tos = false;
    }
    if (typeof values.cargo_owner_wms === 'undefined' || values.cargo_owner_wms === null) {
      values.cargo_owner_wms = false;
    }
    let phoneArr = [];
    let work_phoneArr = [];
    for (let i = 0; i < phoneSource.length; i++) {
      if (phoneSource[i].value != '' && phoneSource[i].value.length >= 9) {
        phoneArr.push('+' + phoneSource[i].value.replace(/\D/gi, ''));
      }
    }
    for (let i = 0; i < workPhoneSource.length; i++) {
      if (workPhoneSource[i].value != '' && workPhoneSource[i].value.length >= 9) {
        work_phoneArr.push('+' + workPhoneSource[i].value.replace(/\D/gi, ''));
      }
    }
    const userDataBag = {
      data: {
        username: values.email,
        first_name: values.first_name,
        last_name: values.last_name,
        middle_name: values.middle_name,
        work_phone: work_phoneArr,
        phone: phoneArr,
        user_id: selectedUser.user_id,
        enabled: 'true',
        brt_www: values.brt_www,
        tos_www: values.tos_www,
        operator: values.operator,
        auto_carrier: values.auto_carrier,
        cargo_owner_tos: values.cargo_owner_tos,
        cargo_owner_wms: values.cargo_owner_wms,
        role: values.role,
        priv_level: 'admin',
        //  email: values.email,
        contact_mdm_key: selectedContact.contact?.MDM_Key,
        id: selectedUser.id,
      },
    };

    if (checkFormValuesChange(userDataBag.data)) {
      zbrtContactApplications({
        account_id: child_account?.data?.id,
        method: 'POST',
        data: userDataBag,
      }).then((uRes) => {
        console.log('zbrtContactApplications uRes: ', uRes);
        if (uRes.data?.response === 'resource_exists') {
          message.warning(
            formatMessage({
              id: 'core.RequestExists',
              defaultMessage: 'Request exists',
            }) + '!',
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
              id: 'core.RequestOnEditSent',
              defaultMessage: 'Request on Edit sent',
            }) + '!',
          );
          //  setSelectedContact(false);
        }
      });
      //  formRef.current.resetFields();
    } else {
      message.warning(
        formatMessage({
          id: 'core.NoChanges',
          defaultMessage: "Don't have Changes",
        }) + '!',
      );
    }
    setAddPhoneValue('');
    setWorkPhoneSource([]);
    setPhoneSource([]);
    setAddPhoneButtonDisabled(true);
    setAddWorkPhoneButtonDisabled(true);
    onBRTChildUserDetailsDrawerClose();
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
    if (phone.substring(0, 1) !== '+' && phone.length >= 9 && phone.length <= 15) {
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

  const checkFormValuesChange = (newData) => {
    if (newData.username != selectedContact.contact?.email.toString()) {
      return true;
    }
    if (newData.first_name != selectedContact.contact?.first_name) {
      return true;
    }
    if (newData.last_name != selectedContact.contact?.surname) {
      return true;
    }
    if (newData.middle_name != selectedContact.contact?.patronymic) {
      return true;
    }
    if (newData.work_phone.toString() != selectedContact.contact?.work_phone?.toString()) {
      return true;
    }
    if (newData.phone.toString() != selectedContact.contact.phone?.toString()) {
      return true;
    }
    if (
      newData.brt_www.toString() != selectedContact.contact?.brt_www &&
      newData.brt_www.toString() == 'false' &&
      typeof selectedUser.contact.brt_www == undefined
    ) {
      return true;
    }
    if (
      newData.tos_www.toString() != selectedContact.contact?.tos_www &&
      newData.tos_www.toString() == 'false' &&
      typeof selectedUser.contact.tos_www == undefined
    ) {
      return true;
    }
    if (
      newData.operator.toString() != selectedContact.contact?.operator &&
      !(
        newData.operator.toString() == 'false' &&
        typeof selectedUser.contact.operator == 'undefined'
      )
    ) {
      return true;
    }
    if (
      newData.auto_carrier.toString() != selectedContact.contact?.auto_carrier &&
      !(
        newData.auto_carrier.toString() == 'false' &&
        typeof selectedUser.contact.auto_carrier == 'undefined'
      )
    ) {
      return true;
    }
    if (
      newData.cargo_owner_tos.toString() != selectedContact.contact?.cargo_owner_tos &&
      !(
        newData.cargo_owner_tos.toString() == 'false' &&
        typeof selectedUser.contact.cargo_owner_tos == 'undefined'
      )
    ) {
      return true;
    }
    if (
      newData.cargo_owner_wms.toString() != selectedContact.contact?.cargo_owner_wms &&
      !(
        newData.cargo_owner_wms.toString() == 'false' &&
        typeof selectedUser.contact?.cargo_owner_wms == 'undefined'
      )
    ) {
      return true;
    }
    if (newData.role != selectedContact.contact.roles?.MDM_Key) {
      return true;
    }
    //  if (newData.email != selectedContact.contact.email.toString()) { return true; }

    return false;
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
                      value={addPhoneValue}
                      disabled={edited}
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
            {edited ?
              <PlusCircleOutlined style={{ color: settings.primaryColor }} />
              : <></>}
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
      hidden: !edited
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
            {edited ? 
              <PlusCircleOutlined style={{ color: settings.primaryColor }} />
              : <></>}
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
      hidden: !edited
    },
  ];

  const item1 = {
    key: '1',
    label: edited ?
      formatMessage({
        id: 'core.Edit',
        defaultMessage: 'Edit',
      })
      :
      formatMessage({
        id: 'core.Info',
        defaultMessage: 'Info',
      }),
    children: (
      <Card hoverable className={styles.card} {...cardProps} loading={item1Loading}>
        <Form
          layout="vertical"
          requiredMark="false"
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
          ref={formRef}
          initialValues={{
            remember: true,
            ['role']: selectedContact.contact?.roles?.MDM_Key,
            last_name: selectedContact.contact?.surname,
            first_name: selectedContact.contact?.first_name,
            middle_name: selectedContact.contact?.patronymic,
            email: selectedContact.contact?.email,
            brt_www: selectedContact.contact?.brt_www == 'true' ? true : false,
            tos_www: selectedContact.contact?.tos_www == 'true' ? true : false,
            operator: selectedContact.contact?.operator == 'true' ? true : false,
            auto_carrier: selectedContact.contact?.auto_carrier == 'true' ? true : false,
            cargo_owner_tos: selectedContact.contact?.cargo_owner_tos == 'true' ? true : false,
            cargo_owner_wms: selectedContact.contact?.cargo_owner_wms == 'true' ? true : false,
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
                  disabled={!edited}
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
                  disabled={!edited}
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
                  disabled={!edited}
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
                  disabled={!edited}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Space direction="vertical" style={{ display: 'flex' }}>
                <Table
                  key="phone"
                  rowKey={(record) => record.key}
                  dataSource={phoneSource.filter((phone) => phone.value !== '')}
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
                  dataSource={workPhoneSource.filter((phone) => phone.value !== '')}
                  columns={work_columns}
                  pagination={false}
                  showHeader={true}
                  size="small"
                />
                <br />
              </Space>
            </Col>
            <Col span={12}>
              <Form.Item name="brt_www" valuePropName="checked">
                <Checkbox disabled={!edited}>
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
                <Checkbox disabled={!edited}>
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
                <Checkbox disabled={!edited}>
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
                <Checkbox disabled={!edited}>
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
                <Checkbox disabled={!edited}>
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
                <Checkbox disabled={!edited}>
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
        <Flex
          wrap gap='middle'
          hidden={!edited}
          justify='flex-end'
        >
            <Button onClick={() => setEdited(false)} type="primary">
              {formatMessage({
                id: 'core.Cancel',
                defaultMessage: 'Cancel',
              })}
            </Button>
            <Button onClick={onCloseSubmit} type="primary">
              {formatMessage({
                id: 'core.Save',
                defaultMessage: 'Save',
              })}
            </Button>
        </Flex>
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
        isCreateDrawerVisible={isBRTChildUserDetailsDrawerVisible}
        isFilter={() => (user) => {
          if (user.type && user.req_data)
          //  return user.req_data.id === selectedUser.id && !(user.type.includes('power_of_attorney'));
            return !(user.type.includes('power_of_attorney'));
          else false;
        }}
        selectedUserId={selectedUser.id}
        load_type={'client_doc'}
      />
    ),
  };

  const items = [item1, item2];

  return <Tabs type="card" items={items} />;
};

const EditAccountContactApplication = (props) => {
  return (
    <App>
      <EditAccountContactApplicationData {...props} />
    </App>
  );
};

export default connect(({ settings, child_account, kz_account }) => ({
  settings,
  child_account,
  kz_account,
}))(EditAccountContactApplication);
