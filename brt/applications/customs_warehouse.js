import { reactJsonProps } from '@/pages/brt-portal/utils/props';
import ReactJson from 'react-json-view';

import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined,
  PlusCircleOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import {
  App,
  Button,
  Card,
  DatePicker,
  Drawer,
  Flex,
  Form,
  Input,
  message,
  Radio,
  Select,
  Spin,
  Table,
  Upload,
} from 'antd';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, history, useIntl } from 'umi';
//import ContainerDrawer from './components/ContainerDrawer';
//import BRTCargoes from './cargoes/cargoes_lookup';
import PageContainerExtra from '../components/PageContainerExtra';
import PageContainerSubTitle from '../components/PageContainerSubTitle';
//import { columns } from './containers/columns_lookup';
import { useMediaQuery } from 'react-responsive';
//import SelectCert from './cryptopro_sign';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import {
  zbrtCustomsWarehouseApplication,
  zbrtCustomsWarehouseApplications,
  zbrtCustomsWarehouseCrypto,
} from '../../services/zbrt';
import { ztsIM70Check } from '../../services/zts';
import styles from '../style.less';
import FileSignatureCryptoPro from './cryptopro_sign';

const { RangePicker } = DatePicker;

const СustomsWarehouse = (props) => {
  const { dispatch, settings, kz_account, child_account, brt_child_account } = props;
  const { formatMessage } = useIntl();
  const [isCWDrawerVisible, setIsCWDrawerVisible] = useState(false);

  const [, forceUpdate] = useState();
  const [uplFile, setUplFile] = useState(false);
  const [base64, setBase64] = useState();
  const [uplSigFile, setUplSigFile] = useState(false);
  const [sigBase64, setSigBase64] = useState();
  const [form] = Form.useForm();
  const [dataSourceApp, setDataSourceApp] = useState([]);
  const [dataSourceAppAll, setDataSourceAppAll] = useState([]);
  const [requestData, setRequestData] = useState([]);
  const [requestDataCount, setRequestDataCount] = useState(0);
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [isRequestDetailsDrawerVisible, setIsRequestDetailsDrawerVisible] = useState(false);
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [spinShow, setSpinShow] = useState('none');
  const [clientShow, setClientShow] = useState(false);
  const [certCheckShow, setCertCheckShow] = useState('none');
  const [certCheckResult, setCertCheckResult] = useState(false);
  //  const [methodSelected, setMethodSelected] = useState('block');
  //  const [signSelected, setSignSelected] = useState(false);
  //  const [uploadSelected, setUploadSelected] = useState(false);
  const [fileSelected, setFileSelected] = useState('none');
  const [signTypeChoose, setSignTypeChoose] = useState();
  const [browserPluginOn, setBrowserPluginOn] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(1, 'weeks').startOf('day'));
  const [createdTo, setCreatedTo] = useState(dayjs().endOf('day'));
  const [isSigned, setIsSigned] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const [im70Check, setIm70Check] = useState(false);

  useEffect(() => {
    if (kz_account.data) SetAppListState();
    if (child_account.data !== undefined) {
      setClientShow(true);
    } else {
      setClientShow(false);
    }
  }, [kz_account, child_account, createdTo, createdFrom]);

  useEffect(() => {
    form.setFieldsValue({
      purpose: requestData?.values?.purpose,
      vehicle: requestData?.values?.vehicle,
      driver: requestData?.values?.driver,
      terminal: requestData?.values?.terminal,
      //  date: requestData?.values?.date ? dayjs(requestData?.values?.date).tz('Europe/Moscow') : null,
      date: requestData?.values?.date ? dayjs(requestData?.values?.date) : null,
    });
  }, [requestDataCount, requestData]);

  useEffect(() => {
    if (
      uplFile !== false &&
      uplSigFile !== false &&
      base64 !== undefined &&
      sigBase64 !== undefined
    ) {
      cryptoRequests();
    } else {
      setCertCheckShow('none');
      setCertCheckResult(false);
    }
  }, [uplFile, uplSigFile, base64, sigBase64]);

  useEffect(() => {
    if (showAll) setDataSourceApp(dataSourceAppAll);
    else
      setDataSourceApp(
        dataSourceAppAll.filter(
          (x) => !['deleted', 'canceled', 'error', 'closed'].includes(x.application_state),
        ),
      );
  }, [showAll]);

  const inputStyle = { maxWidth: '11em' };

  const onisCWDrawerVisible = () => {
    setIsRequestDetailsDrawerVisible(false);
    setIsCWDrawerVisible(false);
    setUplFile(false);
    setBase64();
    setUplSigFile(false);
    setSigBase64();
    setCertCheckShow('none');
    setCertCheckResult(false);
    //  setMethodSelected('block');
    //  setSignSelected(false);
    //  setUploadSelected(false);
    setFileSelected('none');
    form.resetFields();
    setRequestData([]);
    setSignTypeChoose();
    setRequestDataCount(requestDataCount + 1);
    setIm70Check(false);
  };

  function SetAppListState() {
    setDataSourceLoading(true);
    zbrtCustomsWarehouseApplications({
      account_id: child_account?.data?.id || kz_account?.data?.id,
      method: 'GET',
      created_to: dateToGregorian(createdTo.toDate()),
      created_from: dateToGregorian(createdFrom.toDate()),
    })
      .then((resp) => {
        console.log('zbrtCustomsWarehouseApplications resp: ', resp);
        setRequestData(false);
        setRequestDataCount(0);
        setDataSourceAppAll(resp.data);
        setDataSourceApp(
          resp.data.filter(
            (x) => !['deleted', 'canceled', 'error', 'closed'].includes(x.application_state),
          ),
        );
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops zbrtCustomsWarehouseApplications errors!'));
  }

  function onRangeChange(value, dateString) {
    if (value) {
      setCreatedFrom(value[0]);
      setCreatedTo(value[1].endOf('day'));
    }
  }
  const onRadioSignatoryTypeChange = (e) => {
    console.log(e);
    setSignTypeChoose(e.target.value);
  };
  dayjs.extend(utc);
  dayjs.extend(timezone);

  const onFinish = (values) => {
    console.log('values: ', values);
    values.date = dayjs(values.date).format('YYYY-MM-DD HH:mm');
    let check = false;
    if (certCheckResult || isSigned) check = true;
    let DataBag = {
      declaration_xml_file_name: uplFile?.name,
      declaration_xml_file_type: uplFile?.type,
      declaration_xml_file_base64: base64,
      declaration_xml_sig_file_name: uplSigFile?.name,
      declaration_xml_sig_file_type: uplSigFile?.type,
      declaration_xml_sig_file_base64: sigBase64,
      cert_check_result: check,
      values: values,
    };
    var account_id_check = kz_account?.data?.id;
    if (child_account?.data?.id !== undefined) {
      account_id_check = child_account?.data?.id;
    }
    setDrawerLoading(true);
    zbrtCustomsWarehouseApplications({
      method: 'PUT',
      account_id: account_id_check,
      owner_id: kz_account?.data?.id,
      data: DataBag,
    })
      .then(() => {
        message.info(`Application with declaration XML I70 successfully sent.`);
        setDrawerLoading(false);
        form.resetFields();
        setIsCWDrawerVisible(false);
        setUplFile(false);
        setBase64();
        setUplSigFile(false);
        setSigBase64();
        setCertCheckShow('none');
        setCertCheckResult(false);
        setSignTypeChoose();
        setIm70Check(false);
        //    setMethodSelected('block');
        //    setSignSelected(false);
        //    setUploadSelected(false);
        setFileSelected('none');
        SetAppListState();
        setIm70Check(false);
      })
      .catch((error) => {
        console.log('Oops zbrtCustomsWarehouseApplications errors: ', error);
        message.error(`Unknown error`);
      });
  };

  const onFinishUpdate = (values) => {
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
      account_id: requestData.account_id,
    };
    setDrawerLoading(true);
    zbrtCustomsWarehouseApplication({
      method: 'POST',
      account_id: requestData.account_id,
      owner_id: kz_account?.data?.id,
      application_id: requestData.id,
      data: DataBag,
    })
      .then(() => {
        setDrawerLoading(false);
        message.info(`Application update successfully sent.`);
        form.resetFields();
        setIsCWDrawerVisible(false);
        setUplFile(false);
        setBase64();
        setUplSigFile(false);
        setSigBase64();
        setCertCheckShow('none');
        setCertCheckResult(false);
        setSignTypeChoose();
        //    setMethodSelected('block');
        //    setSignSelected(false);
        //    setUploadSelected(false);
        setFileSelected('none');
        SetAppListState();
        setIm70Check(false);
      })
      .catch((error) => {
        console.log('Oops zbrtCustomsWarehouseApplication errors: ', error);
        message.error(`Unknown error`);
      });
  };

  const checkIM70 = async (val) => {
    console.log('checkIM70 val: ', val);
    let DataBag = {
      declaration_xml_file_base64: val,
    };
    ztsIM70Check({
      method: 'PUT',
      account_id: child_account?.data?.id || kz_account?.data?.id,
      owner_id: kz_account?.data?.id,
      data: DataBag,
    }).then((response) => {
      console.log(response);
      if (response?.data) {
        setIm70Check(response?.data);
      } else {
        setIm70Check(false);
      }
      //  message.info(`Sing with declaration XML I70 successfully check.`);
    });
  };

  const cryptoRequests = async () => {
    let DataBag = {
      declaration_xml_file_name: uplFile?.name,
      declaration_xml_file_type: uplFile?.type,
      declaration_xml_file_base64: base64,
      declaration_xml_sig_file_name: uplSigFile?.name,
      declaration_xml_sig_file_type: uplSigFile?.type,
      declaration_xml_sig_file_base64: sigBase64,
    };
    setSpinShow('block');
    zbrtCustomsWarehouseCrypto({
      method: 'POST',
      account_id: child_account?.data?.id || kz_account?.data?.id,
      owner_id: kz_account?.data?.id,
      data: DataBag,
    }).then((response) => {
      console.log(response);
      if (response?.data) {
        setCertCheckResult(response.data.Results[0].VerificationResults[0].Result);
        setCertCheckShow('block');
        setSpinShow('none');
      } else {
        message.error(`Somethink went wrong!`);
        setCertCheckResult(false);
        setSpinShow('none');
      }
      //  message.info(`Sing with declaration XML I70 successfully check.`);
    });
  };

  const signReset = () => {
    setCertCheckShow('none');
    setCertCheckResult(false);
    setSignTypeChoose();
    //  setMethodSelected('block');
    //  setSignSelected(false);
    //  setUploadSelected(false);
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
      title: formatMessage({
        id: 'core.customs_warehouse.Delivery_date',
        defaultMessage: 'Arrival Time',
      }),
      key: 'date',
      render: (text, record) =>
        record?.values.date
          ? //  record?.values.date
            //      dayjs(record?.values.date).tz('Europe/Moscow').format('YYYY-MM-DD HH:mm')
            dayjs(record?.values.date).format('YYYY-MM-DD HH:mm')
          : //    : dayjs(record?.values.date).tz('Europe/Moscow').format('YYYY-MM-DD HH:mm'),
            dayjs(record?.values.date).format('YYYY-MM-DD HH:mm'),
      sorter: (a, b) => a.values.date - b.values.date,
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
          //    (record?.application_state.includes('success') ||
          //      record?.application_state.includes('reject')) &&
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
      title: formatMessage({ id: 'core.customs_warehouse.Client', defaultMessage: 'Client' }),
      key: 'stakeholder_name',
      render: (text, record) => 
        <Button
          size="small"
          type="link"
          onClick={() => {
            dispatch({
                type: 'child_account/refresh',
                payload: { account_id: record.account_id },
              });
            dispatch({
                type: 'brt_child_account/refresh',
                payload: { account_id: record.account_id },
              });
            history.push('/int/brt/applications/customs_warehouse');
            window.scrollTo({
              top: 0,
              left: 0,
              behavior: 'smooth',
            });
          }}
        >
          {record?.stakeholder_name}
        </Button>,
      hidden: clientShow,
    },
    {
      title: formatMessage({
        id: 'core.customs_warehouse.purpose',
        defaultMessage: 'Purpose of placing goods on a CW',
      }),
      key: 'purpose',
      align: 'center',
      render: (text, record) => {
        return record.values.purpose;
      },
    },
    {
      title: formatMessage({ id: 'core.customs_warehouse.vehicle', defaultMessage: 'Vehicle' }),
      key: 'vehicle',
      align: 'center',
      render: (text, record) => {
        return record.values.vehicle;
      },
    },
    {
      title: formatMessage({ id: 'core.customs_warehouse.driver', defaultMessage: 'Driver' }),
      key: 'driver',
      align: 'center',
      render: (text, record) => {
        return record.values.driver;
      },
    },
    {
      title: formatMessage({ id: 'core.customs_warehouse.terminal', defaultMessage: 'Which CWS' }),
      key: 'terminal',
      align: 'center',
      render: (text, record) => {
        return record.values.terminal;
      },
    },
    {
      title: formatMessage({ id: 'core.Application_state', defaultMessage: 'State' }),
      key: 'application_state',
      render: (text, record) => (
        <span>{record.application_state ? record.application_state : ''}</span>
      ),
      //  filteredValue: filteredInfo.application_state || null,
      //  onFilter: (value, record) => {
      //    return !(
      //      record.application_state.includes('success') ||
      //      record.application_state.includes('reject')
      //    );
      //  },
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
            console.log(record.cert_check_result);
            setCertCheckResult(record.cert_check_result);
            console.log(certCheckResult);
            setCertCheckShow('block');
            setRequestDataCount(requestDataCount + 1);
            form.resetFields();
          }}
        />
      ),
    },
  ];
  const columns_im70_lots = [
    {
      title: formatMessage({ id: 'zts.LotId', defaultMessage: 'LotID' }),
      key: 'LotID',
      align: 'center',
      hidden: true,
      render: (text, record) => <div>{record.LotID}</div>,
    },
    {
      title: formatMessage({ id: 'zts.Position', defaultMessage: 'Position' }),
      key: 'Position',
      align: 'center',
      render: (text, record) => <div>{record.Position}</div>,
    },
    {
      title: formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' }),
      key: 'Weight',
      align: 'center',
      render: (text, record) => <div>{record.Weight}</div>,
    },
    {
      title: formatMessage({ id: 'zts.Volume', defaultMessage: 'Volume' }),
      key: 'Volume',
      align: 'center',
      render: (text, record) => <div>{record.Volume}</div>,
    },
    {
      title: formatMessage({ id: 'zts.TNVED', defaultMessage: 'TNVED' }),
      key: 'TNVED',
      align: 'center',
      render: (text, record) => <div>{record.TNVED}</div>,
    },
    {
      title: formatMessage({ id: 'zts.Description', defaultMessage: 'Description' }),
      key: 'Description',
      align: 'center',
      render: (text, record) => <div>{record.Description}</div>,
    },
  ];

  return (
    <App>
      <PageContainer
        breadcrumb={false}
        title={
          brt_child_account.data
            ? brt_child_account.data.mdm_stakeholder.name
            : formatMessage({
                id: 'core.CustomsWarehouse',
                defaultMessage: 'Сustoms Warehouse',
              })
        }
        subTitle={
          brt_child_account.data ? (
            <>
              <span style={{ paddingRight: '0.7em' }}>
                {formatMessage({
                  id: 'core.CustomsWarehouse',
                  defaultMessage: 'Сustoms Warehouse',
                })}
              </span>
              <PageContainerSubTitle />
            </>
          ) : null
        }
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
                {!isSmallDevice ? (
                  <>
                    <span style={{ marginLeft: '0.5em', display: 'inline-flex' }}>
                      {`${formatMessage({
                        id: 'core.CreateDate',
                        defaultMessage: 'Create Date',
                      })}:`}
                    </span>{' '}
                    <RangePicker
                      format="DD.MM.YYYY"
                      style={{ marginLeft: '1em', display: 'inline-flex' }}
                      onChange={onRangeChange}
                      defaultValue={[createdFrom, createdTo]}
                    />
                  </>
                ) : null}
                <Radio.Group
                  style={{ marginLeft: 10 }}
                  value={showAll}
                  //  buttonStyle="solid"
                  onChange={(e) => setShowAll(e.target.value)}
                  options={[
                    {
                      value: false,
                      label: formatMessage({
                        id: 'core.Autovizit.Active',
                        defaultMessage: 'Active',
                      }),
                    },
                    {
                      value: true,
                      label: formatMessage({
                        id: 'core.Autovizit.All',
                        defaultMessage: 'All',
                      }),
                    },
                  ]}
                />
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
                  dataSource={dataSourceApp}
                  //  dataSource={dataSourceApp?.data?.filter(isFilter())}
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
            width={isSmallDevice ? '100%' : '40%'}
            placement="right"
            onClose={onisCWDrawerVisible}
            open={isCWDrawerVisible}
            loading={drawerLoading}
          >
            <Card hoverable className={styles.card} {...cardProps}>
              <Form
                form={form}
                name="horizontal_login"
                layout1="inline"
                onFinish={requestData.id ? onFinishUpdate : onFinish}
                initialValues={{
                  purpose: requestData?.values?.purpose,
                  vehicle: requestData?.values?.vehicle,
                  driver: requestData?.values?.driver,
                  terminal: requestData?.values?.terminal,
                  //      date: requestData?.values?.date ? dayjs(requestData?.values?.date).tz('Europe/Moscow') : null,
                  date: requestData?.values?.date ? dayjs(requestData?.values?.date) : null,
                }}
              >
                <Flex wrap justify="space-between" align="center" gap="small">
                  {!requestData.cert_check_result ? (
                    <Flex vertical>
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
                          style={{ maxWidth: 400 }}
                          beforeUpload={(file) => {
                            if (file.type === 'text/xml') {
                              console.log('ItIS XML');
                              setUplFile(file);
                              const reader = new FileReader();
                              reader.onload = (e) => {
                                setFileSelected('block');
                                setBase64(e.target.result.split(',')[1]);
                                checkIM70(e.target.result.split(',')[1]);
                              };
                              reader.readAsDataURL(file);
                              return false;
                            } else {
                              message.error(`${file.name} is not a XML file`);
                              return Upload.LIST_IGNORE;
                            }
                          }}
                          onRemove={(file) => {
                            setUplFile(false);
                            setBase64();
                            setSigBase64();
                            setCertCheckShow('none');
                            setCertCheckResult(false);
                            //    setMethodSelected('block');
                            //    setSignSelected(false);
                            //    setUploadSelected(false);
                            setFileSelected('none');
                            setIm70Check(false);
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
                      <div style={{ display: fileSelected }}>
                        <Form.Item name={'sign_type_choose'}>
                          <Radio.Group onChange={onRadioSignatoryTypeChange}>
                            <Radio value={'power_of_attorney_with_sign'}>
                              {formatMessage({
                                id: 'ext.power_of_attorney_with_sign',
                                defaultMessage: 'Electronically signed power of attorney',
                              })}
                            </Radio>
                            <Radio value={'power_of_attorney_signing'}>
                              {formatMessage({
                                id: 'ext.power_of_attorney_signing',
                                defaultMessage: 'Power of attorney (sign in browser)',
                              })}
                            </Radio>
                          </Radio.Group>
                        </Form.Item>
                        <Flex wrap gap="middle" justify="space-left" align="flex-start">
                          {signTypeChoose === 'power_of_attorney_with_sign' ? (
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
                                  if (
                                    sig_file.type === 'text/sig' ||
                                    type[type.length - 1] === 'sig'
                                  ) {
                                    setUplSigFile(sig_file);
                                    const sig_reader = new FileReader();
                                    sig_reader.onload = (e) => {
                                      //    setMethodSelected('none');
                                      //    setSignSelected(false);
                                      //    setUploadSelected(true);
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
                                  setSigBase64();
                                  setCertCheckShow('none');
                                  setCertCheckResult(false);
                                  //    setMethodSelected('block');
                                  //    setSignSelected(false);
                                  //    setUploadSelected(false);
                                  setFileSelected('block');
                                  setIm70Check(false);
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
                          ) : (
                            <></>
                          )}
                          {signTypeChoose === 'power_of_attorney_signing' ? (
                            <Form.Item
                              name="sing_button"
                              onClick={() => {
                                //    setMethodSelected('none');
                                if (browserPluginOn) {
                                  //      setSignSelected(true);
                                  //      setUploadSelected(false);
                                }
                              }}
                            >
                              <FileSignatureCryptoPro
                                base64={base64}
                                sigBase64={sigBase64}
                                setBase64={setBase64}
                                setSigBase64={setSigBase64}
                                uplFile={uplFile}
                                setUplFile={setUplFile}
                                showUploadButton={false}
                                fileType={['application/pdf', 'text/xml', 'application/rtf', 'any']}
                                browserPluginOn={browserPluginOn}
                                setBrowserPluginOn={setBrowserPluginOn}
                                signReset={signReset}
                                setIsSigned={setIsSigned}
                                style={{}}
                              />
                            </Form.Item>
                          ) : (
                            <></>
                          )}
                        </Flex>
                      </div>
                    </Flex>
                  ) : (
                    <></>
                  )}
                  {certCheckResult === true ? (
                    <CheckCircleOutlined
                      style={{ fontSize: 48, color: 'green', display: certCheckShow }}
                    />
                  ) : certCheckShow === 'none' ? (
                    <Spin style={{ display: spinShow }} />
                  ) : (
                    <CloseCircleOutlined
                      style={{ fontSize: 48, color: 'red', display: certCheckShow }}
                    />
                  )}
                </Flex>

                {/*  <SelectCert /> */}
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
                  />
                </Form.Item>
                <Form.Item
                  name="vehicle"
                  label={formatMessage({
                    id: 'core.customs_warehouse.vehicle',
                    defaultMessage: 'Vehicle',
                  })}
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  name="driver"
                  label={formatMessage({
                    id: 'core.customs_warehouse.driver',
                    defaultMessage: 'Driver',
                  })}
                >
                  <Input />
                </Form.Item>
                <Form.Item
                  name="terminal"
                  label={formatMessage({
                    id: 'core.customs_warehouse.terminal',
                    defaultMessage: 'Which CWS',
                  })}
                >
                  <Select options={ATW_TLC_Options} />
                </Form.Item>
                <Form.Item shouldUpdate>
                  {() => (
                    <Button
                      type="primary"
                      htmlType="submit"
                      disabled={
                        //!(certCheckResult || isSigned) ||
                        //    !form.isFieldsTouched(true) ||
                        //!(uplSigFile || isSigned || requestData) ||
                        !(uplFile || requestData) ||
                        form.getFieldsError().filter(({ errors }) => errors.length).length
                      }
                    >
                      {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                    </Button>
                  )}
                </Form.Item>
              </Form>
            </Card>
            {im70Check ? (
              <Card
                hoverable
                className={styles.card}
                {...cardProps}
                title={
                  <Fragment>
                    <span style={{ color: settings.primaryColor, marginRight: '1em' }}>
                      {im70Check.CustomsProcedure}
                      {im70Check.CustomsModeCode}
                    </span>
                    <span style={{ marginRight: '0.5em' }}>{im70Check.Declaration}</span>
                    <span>
                      <small style={{ fontWeight: 'normal' }}>({im70Check.Date})</small>
                    </span>
                    {im70Check.CustomsModeCode === '70' ? null : (
                      <span style={{ color: settings.primaryColor, marginLeft: '1em' }}>
                        !!!!! Не ИМ70 !!!!!
                      </span>
                    )}
                  </Fragment>
                }
              >
                <Table
                  key="im70_lots_table"
                  rowKey={(record) => `im70_${record.LotID}`}
                  dataSource={im70Check?.Lots}
                  columns={columns_im70_lots}
                  pagination={false}
                  size="small"
                  scroll={{ x: true }}
                />
              </Card>
            ) : null}
            {im70Check ? <ReactJson src={im70Check} {...reactJsonProps} /> : null}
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
