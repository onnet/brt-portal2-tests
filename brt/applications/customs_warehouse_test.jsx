import { cardProps } from '@/pages/brt-portal/utils/props';
import {
  DeleteOutlined,
  EditOutlined,
  InfoCircleOutlined,
  PlusCircleOutlined,
  StopOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { App, Button, Card, DatePicker, Drawer, Form, Input, message, Select, Table } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';
//import ContainerDrawer from './components/ContainerDrawer';
//import BRTCargoes from './cargoes/cargoes_lookup';
import PageContainerExtra from '../components/PageContainerExtra';
//import { columns } from './containers/columns_lookup';
import { useMediaQuery } from 'react-responsive';
import { zbrtCustomsWarehouseApplications, zbrtCustomsWarehouseCrypto } from '../../services/zbrt';
import styles from '../style.less';
import FileSignatureCryptoPro from './cryptopro_sign';

//const { RangePicker } = DatePicker;

const СustomsWarehouse = (props) => {
  const { settings, kz_account, child_account } = props;
  const { formatMessage } = useIntl();
  const [isCWDrawerVisible, setIsCWDrawerVisible] = useState(false);

  const [, forceUpdate] = useState();
  const [uplFile, setUplFile] = useState(false);
  const [uplSigFile, setUplSigFile] = useState(false);
  const [base64, setBase64] = useState();
  const [sigBase64, setSigBase64] = useState();
  const [form_test] = Form.useForm();
  const [dataSourceApp, setDataSourceApp] = useState([]);
  const [requestData, setRequestData] = useState([]);
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [isRequestDetailsDrawerVisible, setIsRequestDetailsDrawerVisible] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [browserPluginOn, setBrowserPluginOn] = useState(false);
  const [isSigned, setIsSigned] = useState(false);

  useEffect(() => {
    if (kz_account.data) SetAppListState();
  }, [kz_account, child_account]);

  function SetAppListState() {
    setDataSourceLoading(true);
    zbrtCustomsWarehouseApplications({
      account_id: child_account?.data?.id || kz_account?.data?.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtCustomsWarehouseApplications resp: ', resp);
        setDataSourceApp(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops zbrtCustomsWarehouseApplications errors!'));
  }

  const signReset = () => {};

  const onFinish = (values) => {
    console.log('values: ', values);

    const DataBag = {
      declaration_xml_file_name: uplFile?.name,
      declaration_xml_file_type: uplFile?.type,
      declaration_xml_file_base64: base64,
      declaration_xml_sig_file_name: uplFile?.name + '.sig',
      declaration_xml_sig_file_type: '',
      declaration_xml_sig_file_base64: sigBase64,
      values: values,
    };

    zbrtCustomsWarehouseApplications({
      method: 'PUT',
      account_id: child_account?.data?.id || kz_account?.data?.id,
      owner_id: kz_account?.data?.id,
      data: DataBag,
    }).then(() => {
      message.info(`Application with declaration XML I70 successfully sent.`);
    });
    form_test.resetFields();
    setIsCWDrawerVisible(false);
    setUplFile(false);
    setBase64();
    setUplSigFile(false);
    setSigBase64();
  };

  const cryptoRequests = async () => {
    const DataBag = {
      declaration_xml_file_name: uplFile?.name,
      declaration_xml_file_type: uplFile?.type,
      declaration_xml_file_base64: base64,
      declaration_xml_sig_file_name: uplSigFile?.name,
      declaration_xml_sig_file_type: uplSigFile?.type,
      declaration_xml_sig_file_base64: sigBase64,
    };

    zbrtCustomsWarehouseCrypto({
      method: 'POST',
      account_id: child_account?.data?.id || kz_account?.data?.id,
      owner_id: kz_account?.data?.id,
      data: DataBag,
    }).then((response) => {
      console.log(response);
      message.info(`Sing with declaration XML I70 successfully check.`);
    });
  };

  const inputStyle = { maxWidth: '11em' };

  const onisCWDrawerVisible = () => {
    setRequestData([]);
    setIsRequestDetailsDrawerVisible(false);
    setIsCWDrawerVisible(false);
    setUplFile(false);
    setBase64();
    setUplSigFile(false);
    setSigBase64();
  };

  const upload_props = {
    listType: 'picture',
    maxCount: '1',
  };

  const ATW_Target_Options = [
    {
      value: 'marking',
      label: formatMessage({
        id: 'core.customs_warehouse.Marking',
        defaultMessage: 'Marking',
      }),
      key: '0',
    },
    {
      value: 'change_of_owner',
      label: formatMessage({
        id: 'core.customs_warehouse.Change_of_owner',
        defaultMessage: 'Change of owner',
      }),
      key: '1',
    },
    {
      value: 'storage',
      label: formatMessage({
        id: 'core.customs_warehouse.Storage',
        defaultMessage: 'Storage',
      }),
      key: '2',
    },
  ];

  const ATW_TLC_Options = [
    {
      value: 'tlc',
      label: formatMessage({
        id: 'core.customs_warehouse.Tlc',
        defaultMessage: 'CSW of TLC',
      }),
      key: '0',
    },
    {
      value: 'custom',
      label: formatMessage({
        id: 'core.customs_warehouse.Custom',
        defaultMessage: 'Custom CSW',
      }),
      key: '1',
    },
  ];

  const DateNow = new Date();
  const [filteredInfo, setFilteredInfo] = useState({
    application_state: ['filter'],
    created: null,
  });

  const columns_applications = [
    {
      title: '',
      key: 'type',
      render: (text, record) =>
        record.type && record.type === 'create' ? (
          <UserAddOutlined />
        ) : record.type && record.type === 'edit' ? (
          <EditOutlined />
        ) : record.type && record.type === 'delete' ? (
          <DeleteOutlined />
        ) : record.type && record.type === 'block' ? (
          <StopOutlined />
        ) : null,
    },
    {
      title: formatMessage({
        id: 'core.customs_warehouse.Delivery_date',
        defaultMessage: 'Arrival Time',
      }),
      key: 'name',
      render: (text, record) => (
        <span style={{ color: record.delete_mark ? '#e30613' : 'black' }}>
          {record.middle_name
            ? record.last_name + ' ' + record.first_name + ' ' + record.middle_name
            : record.last_name + ' ' + record.first_name}
        </span>
      ),
      className: (text, record) => {
        record.delete_mark ? 'textRed' : 'textBlack';
      },
    },
    {
      title: formatMessage({ id: 'core.CreatedDate', defaultMessage: 'Created' }),
      key: 'created',
      render: (text, record) => {
        return <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.created)}</Moment>;
      },
      sorter: (a, b) => a.created - b.created,
      defaultSortOrder: ['descend'],
      filteredValue: filteredInfo.created || null,
      onFilter: (value, record) => {
        if (
          (record?.application_state.includes('success') ||
            record?.application_state.includes('reject')) &&
          record?.created < value
        ) {
          return false;
        } else {
          return true;
        }
      },
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.LastEditDate', defaultMessage: 'Edited Date' }),
      key: 'modified',
      render: (text, record) =>
        record?.modified ? (
          <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.modified)}</Moment>
        ) : (
          <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.created)}</Moment>
        ),
      sorter: (a, b) => a.modified - b.modified,
      align: 'center',
    },
    {
      title: formatMessage({
        id: 'core.customs_warehouse.purpose',
        defaultMessage: 'Purpose of placing goods on a CW',
      }),
      key: 'purpose',
      align: 'center',
      render: (text, record) => {
        record.purpose;
      },
    },
    {
      title: formatMessage({ id: 'core.customs_warehouse.vehicle', defaultMessage: 'Vehicle' }),
      key: 'vehicle',
      align: 'center',
      render: (text, record) => {
        record.vehicle;
      },
    },
    {
      title: formatMessage({ id: 'core.customs_warehouse.driver', defaultMessage: 'Driver' }),
      key: 'driver',
      align: 'center',
      render: (text, record) => {
        record.driver;
      },
    },
    {
      title: formatMessage({ id: 'core.customs_warehouse.terminal', defaultMessage: 'Which CWS' }),
      key: 'terminal',
      align: 'center',
      render: (text, record) => {
        record.terminal;
      },
    },
    {
      title: formatMessage({ id: 'core.Application_state', defaultMessage: 'State' }),
      key: 'application_state',
      render: (text, record) => <span>{record.application_state}</span>,
      filteredValue: filteredInfo.application_state || null,
      onFilter: (value, record) => {
        return !(
          record.application_state.includes('success') ||
          record.application_state.includes('reject')
        );
      },
      align: 'center',
    },
    {
      title: '',
      key: 'info',
      render: (text, record) => (
        <InfoCircleOutlined
          style={{ color: settings.primaryColor, marginLeft: '1em' }}
          onClick={() => {
            setRequestData(record);
            setIsCWDrawerVisible(true);
          }}
        />
      ),
    },
  ];

  return (
    <App>
      <PageContainer
        breadcrumb={false}
        title={formatMessage({
          id: 'menu.accounts.applications.customs_warehouse',
          defaultMessage: 'Сustoms Warehouse',
        })}
        extra={<PageContainerExtra />}
        key="pagewrapper"
      >
        <Fragment>
          <Card
            hoverable
            className={styles.card}
            {...cardProps}
            title={
              <Fragment>
                {formatMessage({
                  id: 'core.customs_warehouse.requests',
                  defaultMessage: 'Сustoms Warehouse Requests',
                })}
                {child_account?.data !== undefined || 1 === 1 ? (
                  <PlusCircleOutlined
                    style={{ color: settings.primaryColor, marginLeft: '1em' }}
                    onClick={() => {
                      setIsCWDrawerVisible(true);
                    }}
                  />
                ) : (
                  <></>
                )}
              </Fragment>
            }
          >
            <Card.Meta
              key="customs_warehouse_card_meta"
              description={
                <Table
                  key="customs_warehouse_table"
                  rowKey={(record) => `request_${record.id}`}
                  dataSource={dataSourceApp?.data?.filter(isFilter())}
                  columns={columns_applications}
                  loading={dataSourceLoading}
                  pagination={false}
                  showHeader
                  size="small"
                  scroll={{ x: true }}
                />
              }
            />
          </Card>
          <Drawer
            title={
              <b style={{ color: settings.primaryColor }}>
                {requestData.id
                  ? requestData.id
                  : formatMessage({
                      id: 'core.customs_warehouse.add_new_request',
                      defaultMessage: 'Add new request',
                    })}
              </b>
            }
            width={isSmallDevice ? '100%' : '30%'}
            placement="right"
            onClose={onisCWDrawerVisible}
            open={isCWDrawerVisible}
          >
            <Card hoverable className={styles.card} {...cardProps}>
              <Form form={form_test} name="horizontal_login" onFinish={onFinish}>
                <FileSignatureCryptoPro
                  base64={base64}
                  sigBase64={sigBase64}
                  setBase64={setBase64}
                  setSigBase64={setSigBase64}
                  uplFile={uplFile}
                  setUplFile={setUplFile}
                  showUploadButton={true}
                  fileType={['application/pdf', 'text/xml', 'application/rtf', 'any']}
                  browserPluginOn={browserPluginOn}
                  setIsSigned={setIsSigned}
                  setBrowserPluginOn={setBrowserPluginOn}
                  signReset={signReset}
                />
                <Form.Item
                  name="date"
                  label={formatMessage({
                    id: 'core.customs_warehouse.Delivery_date',
                    defaultMessage: 'Arrival time',
                  })}
                >
                  <DatePicker
                    //          ref={refDatePicker}
                    format="YYYY-MM-DD hh:mm"
                    onChange={(date, dateString) => {
                      console.log('delivery_datetime: ', dateString);
                      // Проверка, что время в будущем
                    }}
                    showTime={{ use12Hours: false }}
                  />
                </Form.Item>
                <Form.Item
                  name="purpose"
                  label={formatMessage({
                    id: 'core.customs_warehouse.purpose',
                    defaultMessage: 'Target',
                  })}
                >
                  <Select
                    //          ref={refDatePicker}
                    options={ATW_Target_Options}
                    onChange={(e) => {
                      console.log('Purpose selected: ', e);
                      // Проверка, что время в будущем
                    }}
                  />
                </Form.Item>
                <Form.Item
                  name="vehicle"
                  label={formatMessage({
                    id: 'core.customs_warehouse.vehicle',
                    defaultMessage: 'Vehicle',
                  })}
                >
                  <Input
                    //          ref={refDatePicker}
                    onChange={(e) => {
                      console.log('Vehicle: ', e.target.value);
                    }}
                  />
                </Form.Item>
                <Form.Item
                  name="terminal"
                  label={formatMessage({
                    id: 'core.customs_warehouse.terminal',
                    defaultMessage: 'Which CWS',
                  })}
                >
                  <Select
                    //          ref={refDatePicker}
                    options={ATW_TLC_Options}
                    onChange={(e) => {
                      console.log('TLC selected: ', e);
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
                        !form_test.isFieldsTouched(true) ||
                        !sigBase64 === undefined ||
                        !base64 === undefined ||
                        !uplFile ||
                        form_test.getFieldsError().filter(({ errors }) => errors.length).length
                      }
                    >
                      {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                    </Button>
                  )}
                </Form.Item>
              </Form>
            </Card>
          </Drawer>
        </Fragment>
      </PageContainer>
    </App>
  );
};

export default connect(
  ({ kz_login, kz_account, kz_children, child_account, brt_child_account, settings }) => ({
    kz_login,
    kz_account,
    kz_children,
    child_account,
    brt_child_account,
    settings,
  }),
)(СustomsWarehouse);
