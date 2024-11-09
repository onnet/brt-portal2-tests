import { cardProps } from '@/pages/brt-portal/utils/props';
import {
  DeleteOutlined,
  EditOutlined,
  InfoCircleOutlined,
  PlusCircleOutlined,
  StopOutlined,
  UploadOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import {
  App,
  Button,
  Card,
  DatePicker,
  Drawer,
  Form,
  Input,
  message,
  Select,
  Table,
  Upload,
} from 'antd';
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

//const { RangePicker } = DatePicker;

const СustomsWarehouse = (props) => {
  const { settings, kz_account, child_account } = props;
  const { formatMessage } = useIntl();
  const [isCWDrawerVisible, setIsCWDrawerVisible] = useState(false);

  const [, forceUpdate] = useState();
  const [uplFile, setUplFile] = useState(false);
  const [base64, setBase64] = useState();
  const [uplSigFile, setUplSigFile] = useState(false);
  const [sigBase64, setSigBase64] = useState();
  const [form] = Form.useForm();
  const [dataSourceApp, setDataSourceApp] = useState([]);
  const [requestData, setRequestData] = useState([]);
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [isRequestDetailsDrawerVisible, setIsRequestDetailsDrawerVisible] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);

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

  const onFinish = (values) => {
    console.log('values: ', values);

    let DataBag = {
      declaration_xml_file_name: uplFile?.name,
      declaration_xml_file_type: uplFile?.type,
      declaration_xml_file_base64: base64,
      declaration_xml_sig_file_name: uplSigFile?.name,
      declaration_xml_sig_file_type: uplSigFile?.type,
      declaration_xml_sig_file_base64: sigBase64,
      values: values,
    };

    console.log('DataBag: ', DataBag);

    zbrtCustomsWarehouseApplications({
      method: 'PUT',
      account_id: child_account?.data?.id || kz_account?.data?.id,
      owner_id: kz_account?.data?.id,
      data: DataBag,
    }).then(() => {
      //    dispatch({
      //      type: 'kz_full_users/refresh',
      //      payload: { account_id: child_account.data.id, owner_id },
      //    });
      message.info(`Application with declaration XML I70 successfully sent.`);
    });
    form.resetFields();
    setIsCWDrawerVisible(false);
    setUplFile(false);
    setBase64();
    setUplSigFile(false);
    setSigBase64();
  };

  const cryptoRequests = async () => {
    const formData = new FormData();
      formData.append('document', uplFile);
  //    formData.append('filename', uplFile.name);
    const formDataSig = new FormData();
      formDataSig.append('document', uplSigFile);
  //    formDataSig.append('filename', uplSigFile.name);

  let DataBag = {
    declaration_xml_file_name: uplFile?.name,
    declaration_xml_file_type: uplFile?.type,
    declaration_xml_file_base64: base64,
    declaration_xml_sig_file_name: uplSigFile?.name,
    declaration_xml_sig_file_type: uplSigFile?.type,
    declaration_xml_sig_file_base64: sigBase64,
  };
  console.log(uplFile);
  console.log(base64);

  zbrtCustomsWarehouseCrypto({
    method: 'POST',
    account_id: child_account?.data?.id || kz_account?.data?.id,
    owner_id: kz_account?.data?.id,
    data: DataBag,
  }).then((request) => {
    console.log(request);
    //    dispatch({
    //      type: 'kz_full_users/refresh',
    //      payload: { account_id: child_account.data.id, owner_id },
    //    });
    message.info(`Application with declaration XML I70 successfully sent.`);
  });
/*
      try {
        // You can write the URL of your server or any other endpoint used for file upload
//        const result_start = await fetch('https://saas.cryptopro.ru/verifycpca/#/signature', {
//          method: 'GET',
        //  headers:{
        //    Accept: 'application/json',
        //    'Content-Type': 'application/json'
        //  },
//            mode: 'no-cors',
//            credentials: "include",
        //  body: JSON.stringify(DataBag),
//        })
 //       console.log(result_start.headers.get('Set-Cookie'));
 //       fetch('https://example.com')
 // .then(response => {
 //   const cookieHeader = response.headers.get('Set-Cookie');
 //   if (cookieHeader) {
 //     const cookies = cookieHeader.split(', ');
 //     cookies.forEach(cookie => {
  //      // do something with each cookie, e.g. set it in document.cookie
  //    });
  //  }
  //})
  //.catch(error => console.error(error));

  //      console.log(result_start);
console.log(formData);
        const result1 = await fetch('https://saas.cryptopro.ru/verifycpca/rest/api/documents/', {
          method: 'POST',
          body: formData,
          credentials: "include",
          headers: {
            'Cookie': 'ASP.NET_SessionId=zd2vbwbeeaniowvkek25ij3t',
          }
        })
        //.then((resp1) => {
          const data1 = await result1.json();
          console.log(data1.id);
          console.log(result1);
          console.log(result1.headers.getSetCookie());
          const result2 = await fetch('https://saas.cryptopro.ru/verifycpca/rest/api/documents/', {
            method: 'POST',
            headers: {
              'cookie': 'ASP.NET_SessionId=zd2vbwbeeaniowvkek25ij3t',
              'origin': 'https://saas.cryptopro.ru',
              'referer': 'https://saas.cryptopro.ru/verifycpca/'
            },
            body: formDataSig,
            credentials: "include",
          })
          //.then((resp2) => {
            console.log(result2);
            const data2 = await result2.json();
            console.log(data2.id);
            const DataBag = {
              DocumentIds: [
                data1.id,
                data2.id
              ],
              CustomParams:{"CertVerifiersPluginsIds":[1]}
            };

        //    'origin: https://saas.cryptopro.ru', 'referer: https://saas.cryptopro.ru/verifycpca/'
        // 'Content-Type: application/json'
            const result = await fetch('https://saas.cryptopro.ru/verifycpca/rest/api/signatures/package/session', {
              method: 'POST',
              headers:{
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'cookie': 'ASP.NET_SessionId=zd2vbwbeeaniowvkek25ij3t',
                'origin': 'https://saas.cryptopro.ru',
                'referer': 'https://saas.cryptopro.ru/verifycpca/'
              },
  //            mode: 'no-cors',
              credentials: "include",
              body: JSON.stringify(DataBag),
            })
            console.log(result);
            //.then((resp) => {
              const data = await result.json();
              console.log(data);
      //      });
      //    });
      //  });
      } catch (error) {
        console.error(error);
      }
        */
    }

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
                {child_account?.data !== undefined ? (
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
              <Form form={form} name="horizontal_login" layout1="inline" onFinish={onFinish}>
                <Form.Item
                  name="declaration_xml"
                  rules={[
                    {
                      required: true,
                      message: formatMessage({
                        id: 'core.customs_warehouse.declaration_xml',
                        defaultMessage: 'Please enter XML declaration I70 file',
                      }),
                    },
                  ]}
                >
                  <Upload
                    id="declaration_xml_id"
                    className={'declaration_I70_xml_class'}
                    beforeUpload={(file) => {
                  //    if (file.type === 'text/xml') {
                      if (file.type !== 'text/xml') {
                        console.log('ItIS XML');
                        setUplFile(file);
                        const reader = new FileReader();
                        reader.onload = (e) => {
                          setBase64(e.target.result.split(',')[1]);
                        };
                        reader.readAsDataURL(file);
                        return false;
                        //              parser = new DOMParser();
                        //xmlDoc = parser.parseFromString(text,"text/xml");
                      } else {
                        message.error(`${file.name} is not a XML file`);
                        return Upload.LIST_IGNORE;
                      }
                    }}
                    onRemove={(file) => {
                      setUplFile(false);
                      return false;
                    }}
                    fileList={uplFile ? [uplFile] : []}
                    {...upload_props}
                  >
                    <Button icon={<UploadOutlined />}>
                      {formatMessage({
                        id: 'core.customs_warehouse.declaration_xml',
                        defaultMessage: 'Upload XML declaration I70',
                      })}
                    </Button>
                  </Upload>
                </Form.Item>
                <Form.Item
                  name="declaration_sig_file"
                  rules={[
                    {
                      required: true,
                      message: formatMessage({
                        id: 'core.customs_warehouse.declaration_sig',
                        defaultMessage: 'Please enter signature file',
                      }),
                    },
                  ]}
                >
                  <Upload
                    id="declaration_sig_file_id"
                    className={'declaration_sig_file_class'}
                    beforeUpload={(sig_file) => {
                      const type = sig_file.name.split('.');
                      if (sig_file.type === 'text/sig' || type[type.length - 1] === 'sig') {
                        setUplSigFile(sig_file);
                        const sig_reader = new FileReader();
                        sig_reader.onload = (e) => {
                          setSigBase64(e.target.result.split(',')[1]);
                        };
                        sig_reader.readAsDataURL(sig_file);
                        return false;
                      } else {
                        message.error(`${sig_file.name} is not a Signature file`);
                        return Upload.LIST_IGNORE;
                      }
                    }}
                    onRemove={(file) => {
                      setUplSigFile(false);
                      return false;
                    }}
                    fileList={uplSigFile ? [uplSigFile] : []}
                    {...upload_props}
                  >
                    <Button icon={<UploadOutlined />}>
                      {formatMessage({
                        id: 'core.customs_warehouse.declaration_sig',
                        defaultMessage: 'Upload signature file',
                      })}
                    </Button>
                  </Upload>
                </Form.Item>
                <Form.Item shouldUpdate>
                  {() => (
                    <Button
                      type="primary"
                      disabled={
                        !uplSigFile ||
                        !uplFile
                      }
                      onClick={cryptoRequests}
                    >
                      {formatMessage({ id: 'core.checkDocument', defaultMessage: 'Check Document' })}
                    </Button>
                  )}
                </Form.Item>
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
                  name="driver"
                  label={formatMessage({
                    id: 'core.customs_warehouse.driver',
                    defaultMessage: 'Driver',
                  })}
                >
                  <Input
                    //          ref={refDatePicker}
                    onChange={(e) => {
                      console.log('Driver: ', e.target.value);
                      // Проверка, что время в будущем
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
                        !form.isFieldsTouched(true) ||
                        !uplSigFile ||
                        !uplFile ||
                        form.getFieldsError().filter(({ errors }) => errors.length).length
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
