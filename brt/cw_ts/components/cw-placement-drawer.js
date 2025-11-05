import styles from '@/pages/brt-portal/brt/style.less';
import { zbrtContainersFiltered } from '@/pages/brt-portal/services/zbrt';
import {
  ztsCustomsWarehouseApplication,
  ztsCustomsWarehouseApplications,
  ztsIM70Check,
} from '@/pages/brt-portal/services/zts';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { CloseOutlined, DeleteOutlined, EditOutlined, InfoCircleOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Checkbox,
  DatePicker,
  Drawer,
  Flex,
  Form,
  Input,
  message,
  Popconfirm,
  Select,
  Space,
  Spin,
  Table,
  Tooltip,
} from 'antd';
import dayjs from 'dayjs';
import { Fragment, useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import BRTCargoesDrawerDelivery from './brt-cargoes-drawer-delivery';
import BRTContainersDrawerDelivery from './brt-containers-drawer-delivery';
import CWLogDrawer from './cw-log-drawer';
import SingAndFilesUploadBtn from './sing-and-files-upload-btn';

const CWPlacementDrawer = ({
  requestData,
  isCWDrawerVisible,
  setIsCWDrawerVisible,
  ATWTargetOptions,
  ATWIncomeOptions,
  //  setIsRequestDetailsDrawerVisible,
  onisCWDrawerVisible,
  SetAppListState,
  isCWLogDrawerVisible,
  setIsCWLogDrawerVisible,
  onisCWLogDrawerVisible,
  kz_account,
  child_account,
  settings,
}) => {
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { TextArea } = Input;

  const [isBRTContainersDrawerDeliveryVisible, setIsBRTContainersDrawerDeliveryVisible] =
    useState(false);
  const [isBRTCargoesDrawerDeliveryVisible, setIsBRTCargoesDrawerDeliveryVisible] = useState(false);

  const [uplFile, setUplFile] = useState(false);
  const [base64, setBase64] = useState();
  const [uplPDFFile, setUplPDFFile] = useState(false);
  const [base64PDF, setBase64PDF] = useState();
  const [uplSigFile, setUplSigFile] = useState(false);
  const [sigBase64, setSigBase64] = useState();
  const [form] = Form.useForm();
  const [cntSelectedData, setCntSelectedData] = useState([]);
  const [cntSelectedDataIm70, setCntSelectedDataIm70] = useState([]);
  const [crgSelectedData, setCrgSelectedData] = useState([]);
  const [incomeType, setIncomeType] = useState(false);
  const [zavZtu, setZavZtu] = useState(false);
  const [comment, setComment] = useState('');
  const [cntSelectedCount, setCntSelectedCount] = useState(0);
  const [cntTableDisplay, setCntTableDisplay] = useState('none');
  const [cntCardDisplay, setCntCardDisplay] = useState('block');
  const [crgSelectedCount, setCrgSelectedCount] = useState();
  const [crgTableDisplay, setCrgTableDisplay] = useState('none');
  const [crgCardDisplay, setCrgCardDisplay] = useState('block');
  const [showAddButton, setShowAddButton] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [isSigned, setIsSigned] = useState(false);
  const [certCheckResult, setCertCheckResult] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState({});
  const [isApplicationRecordSelected, setIsApplicationRecordSelected] = useState(false);
  const [cwDrawerLoading, setCwDrawerLoading] = useState(false);
  const [signing_on, setSigning_on] = useState(false);

  const [im70Check, setIm70Check] = useState(false);
  const [im70Containers, setIm70Containers] = useState(false);
  const [im70CheckLoader, setIm70CheckLoader] = useState(false);
  const [notFoundContainers, setNotFoundContainers] = useState('');

  const { formatMessage } = useIntl();

  useEffect(() => {
    console.log('useEffext selectedApplication: ', selectedApplication);
    console.log('useEffext isApplicationRecordSelected: ', isApplicationRecordSelected);
    if (
      requestData?.account_id !== undefined &&
      requestData?.id !== undefined &&
      !isApplicationRecordSelected
    ) {
      setCwDrawerLoading(true);
      ztsCustomsWarehouseApplication({
        account_id: requestData.account_id,
        method: 'GET',
        application_id: requestData.id,
      })
        .then((resp) => {
          console.log('ztsCustomsWarehouseApplication resp: ', resp);
          if (resp.data.length > 0) {
            setSelectedApplication(resp.data[0]);
            form.setFieldsValue({
              purpose: resp.data[0]?.values?.purpose,
              vehicle: resp.data[0]?.values?.vehicle,
              driver: resp.data[0]?.values?.driver,
              terminal: resp.data[0]?.values?.terminal,
              data_confirm: resp.data[0]?.values?.data_confirm ? 'checked' : null,
              pd_processing_confirm: resp.data[0]?.values?.pd_processing_confirm ? 'checked' : null,
              sign_type_choose: resp.data[0]?.values?.sign_type_choose,
              comment: resp.data[0]?.values?.comment,
              income_type: resp.data[0]?.values?.income_type,
              aav_data: resp.data[0]?.values?.aav_data,
              container_number: resp.data[0]?.values?.container_number,
              date: resp.data[0]?.values?.date
                ? dayjs(resp.data[0]?.values?.date.replace('T', ' '))
                : null,
            });
            setComment(resp.data[0]?.values?.comment);
            setIncomeType(resp.data[0]?.values?.income_type);
            setZavZtu(resp.data[0]?.values?.zav_ztu);
            if (resp.data[0].containers) {
              setCntSelectedData(resp.data[0].containers);
              setCntSelectedCount(resp.data[0].containers.length);
              setCntTableDisplay('block');
              setCntCardDisplay('block');
            }
            if (resp.data.cargoes) {
              setCrgSelectedData(resp.data[0].cargoes);
              setCrgSelectedCount(resp.data[0].cargoes.length);
              setCrgTableDisplay('block');
              setCrgCardDisplay('block');
            }
            if (resp.data[0].id === undefined) {
              setShowAddButton(true);
              setDisabled(false);
            } else {
              setShowAddButton(false);
              setDisabled(true);
              //  setCertCheckResult(false);
              setCertCheckResult(resp.data[0].cert_check_result);
            }
            setIm70Containers(resp.data[0].DeclarationCntsString);
            setCwDrawerLoading(false);
            setIsApplicationRecordSelected(true);
          } else {
            console.log('Oops zbrtLastMileDeliveryApplications no data!');
          }
        })
        .catch(() => console.log('Oops zbrtLastMileDeliveryApplications errors!'));
      // setContainersState();
    } else if (selectedApplication === false) {
      console.log('No selectedApplication: ', selectedApplication);
      console.log('setDrawerLoading');
      setCwDrawerLoading(false);
    } else if (selectedApplication === undefined) {
      console.log('selectedApplication: ', selectedApplication);
      console.log('setDrawerLoading');
      setCwDrawerLoading(false);
    }
    if (!signing_on) {
      setIsSigned(true);
      setCertCheckResult(true);
    }
  }, [requestData]);

  const checkIM70 = async (val) => {
    // console.log('checkIM70 val: ', val);
    const DataBag = {
      declaration_xml_file_base64: val,
    };
    setIm70CheckLoader(true);
    ztsIM70Check({
      method: 'PUT',
      account_id: child_account?.data?.id || kz_account?.data?.id,
      owner_id: kz_account?.data?.id,
      data: DataBag,
    }).then((response) => {
      //      console.log(response);
      if (response?.data) {
        setIm70Check(response?.data);
        setIm70Containers(response?.data.DeclarationCntsString || '');
        setContainersState(response?.data.DeclarationCntsString);
      } else {
        message.error(`It's not IM70 File`);
        setUplFile(false);
        setBase64();
        setIm70Check(false);
        setIm70CheckLoader(false);
      }
      //  message.info(`Sing with declaration XML I70 successfully check.`);
    });
  };

  function setContainersState(Cnts) {
    setIm70CheckLoader(true);
    zbrtContainersFiltered({
      account_id: child_account?.data?.id ? child_account.data.id : selectedApplication?.account_id,
      cnt_lookup_key: 'at_terminal_filtered',
      method: 'GET',
      created_from: dateToGregorian(dayjs().year(2015).month(1).date(1).toDate()),
      created_to: dateToGregorian(dayjs().toDate()),
      containers: Cnts,
    })
      .then((resp) => {
        console.log('zbrtContainersFiltered resp: ', resp);
        if (resp.data) {
          console.log('containers: ', Cnts);
          Cnts = Cnts.split(',');
          resp.data.map((Cnt) => {
            onCntSelect(Cnt);
            if (Cnts.includes(Cnt.container.cnt_name)) {
              Cnts = Cnts.filter((item) => {
                item !== Cnt.container.cnt_name;
              });
            }
          });
          const regex = new RegExp(',', 'g');
          setNotFoundContainers(Cnts.toString().replace(regex, ', '));
        }
        setIm70CheckLoader(false);
      })
      .catch((e) => {
        console.log('Oops errors! ', e);
        setIm70CheckLoader(false);
      });
  }

  const onFinish = (values) => {
    console.log('values: ', values);
    values.date = dayjs(values.date).format('YYYY-MM-DDTHH:mm:00');
    values.zav_ztu = zavZtu;
    let check = false;
    if (certCheckResult || isSigned) check = true;
    const DataBag = {
      declaration_xml_file_name: uplFile?.name,
      declaration_xml_file_type: uplFile?.type,
      declaration_xml_file_base64: base64,
      declaration_pdf_file_name: uplPDFFile?.name,
      declaration_pdf_file_type: uplPDFFile?.type,
      declaration_pdf_file_base64: base64PDF,
      declaration_xml_sig_file_name: uplSigFile?.name,
      declaration_xml_sig_file_type: uplSigFile?.type,
      declaration_xml_sig_file_base64: sigBase64,
      cert_check_result: check,
      values: values,
      containers: cntSelectedData,
      cargoes: crgSelectedData,
      application_type: 'placement',
      im70Containers: im70Containers,
    };
    let account_id_check = kz_account?.data?.id;
    if (child_account?.data?.id !== undefined) {
      account_id_check = child_account?.data?.id;
    }
    setCwDrawerLoading(true);
    ztsCustomsWarehouseApplications({
      method: 'PUT',
      account_id: account_id_check,
      owner_id: kz_account?.data?.id,
      data: DataBag,
    })
      .then(() => {
        message.info(`Application with declaration XML I70 successfully sent.`);
        setCwDrawerLoading(false);
        form.resetFields();
        setIsCWDrawerVisible(false);
        setUplFile(false);
        setUplPDFFile(false);
        setBase64();
        setBase64PDF();
        setUplSigFile(false);
        setSigBase64();
        //      setFileSelected('none');
        setIncomeType(false);
        setZavZtu(false);
        setCntSelectedData([]);
        setCrgSelectedData([]);
        setComment('');
        setCntSelectedCount(0);
        setCntTableDisplay('none');
        setCntCardDisplay('block');
        setCrgSelectedCount(0);
        setCrgTableDisplay('none');
        setCrgCardDisplay('block');
        onisCWDrawerVisible();
        setNotFoundContainers('');
        SetAppListState();
      })
      .catch((error) => {
        console.log('Oops zbrtCustomsWarehouseApplications errors: ', error);
        message.error(`Unknown error`);
      });
  };

  const onFinishUpdate = (values) => {
    console.log('values: ', values);
    console.log('selectedApplication values: ', selectedApplication.values);
    const new_values = { ...selectedApplication.values, ...values };
    console.log('new_values: ', new_values);

    //  values.date = dayjs(values.date).format('YYYY-MM-DDTHH:mm:00');

    const DataBag = {
      // declaration_xml_file_name: uplFile?.name,
      // declaration_xml_file_type: uplFile?.type,
      // declaration_xml_file_base64: base64,
      // declaration_xml_sig_file_name: uplSigFile?.name,
      // declaration_xml_sig_file_type: uplSigFile?.type,
      // declaration_xml_sig_file_base64: sigBase64,
      // cert_check_result: certCheckResult,
      values: new_values,
      account_id: selectedApplication.account_id,
    };
    setCwDrawerLoading(true);
    ztsCustomsWarehouseApplication({
      method: 'POST',
      account_id: requestData.account_id,
      owner_id: kz_account?.data?.id,
      application_id: selectedApplication.id,
      data: DataBag,
    })
      .then(() => {
        setCwDrawerLoading(false);
        message.info(`Application update successfully sent.`);
        form.resetFields();
        setIsCWDrawerVisible(false);
        setUplFile(false);
        setUplPDFFile(false);
        setBase64();
        setBase64PDF();
        setUplSigFile(false);
        setSigBase64();
        //      setFileSelected('none');
        setIncomeType(false);
        setZavZtu(false);
        setCntSelectedData([]);
        setCntSelectedDataIm70([]);
        setCrgSelectedData([]);
        setComment('');
        setCntSelectedCount(0);
        setCntTableDisplay('none');
        setCntCardDisplay('block');
        setCrgSelectedCount(0);
        setCrgTableDisplay('none');
        setCrgCardDisplay('block');
        onisCWDrawerVisible();
        setNotFoundContainers();
        SetAppListState();
      })
      .catch((error) => {
        console.log('Oops zbrtCustomsWarehouseApplication errors: ', error);
        message.error(`Unknown error`);
      });
  };

  const onDelete = () => {
    console.log('Delete: ', selectedApplication.id);
    setCwDrawerLoading(true);
    ztsCustomsWarehouseApplication({
      method: 'DELETE',
      account_id: requestData.account_id,
      owner_id: kz_account?.data?.id,
      application_id: selectedApplication.id,
      //  data: DataBag,
    })
      .then(() => {
        setCwDrawerLoading(false);
        message.info(`Application delete successfully sent.`);
        form.resetFields();
        setIsCWDrawerVisible(false);
        setUplFile(false);
        setUplPDFFile(false);
        setBase64();
        setBase64PDF();
        setUplSigFile(false);
        setSigBase64();
        //      setFileSelected('none');
        setIncomeType(false);
        setZavZtu(false);
        setCntSelectedData([]);
        setCntSelectedDataIm70([]);
        setCrgSelectedData([]);
        setComment('');
        setCntSelectedCount(0);
        setCntTableDisplay('none');
        setCntCardDisplay('block');
        setCrgSelectedCount(0);
        setCrgTableDisplay('none');
        setCrgCardDisplay('block');
        setNotFoundContainers();
        onisCWDrawerVisible();
        SetAppListState();
      })
      .catch((error) => {
        console.log('Oops zbrtCustomsWarehouseApplication errors: ', error);
        message.error(`Unknown error`);
      });
  };

  const onCntSelect = (e) => {
    const data = {
      name: e.container.cnt_name,
      id: e.id,
      key: e.id,
      weight: e.container.brutto_weight,
      length: e.container.cnt_length,
      created: e.created,
      discharge_event_timestamp: e.container.discharge_event_timestamp,
    };
    const container = cntSelectedData;
    const filtered = cntSelectedData.filter((item) => item.id === e.id);
    if (filtered.length === 0) {
      container.push(data);
      setCntSelectedData(container);
      setCntSelectedDataIm70(container);
      setCntSelectedCount(cntSelectedCount + 1);
    }
    if (container.length > 0) {
      setCntTableDisplay('block');
      setCrgCardDisplay('none');
      console.log('cntTableDisplay: ', cntTableDisplay);
    }
  };

  const onCntUnSelect = (e) => {
    const filtered = cntSelectedData.filter((item) => item.id !== e.id);
    setCntSelectedData(filtered);
    setCntSelectedCount(cntSelectedCount + 1);
    if (filtered.length === 0) {
      setCntTableDisplay('none');
      setCrgTableDisplay('none');
      setCrgCardDisplay('block');
    }
  };

  const onCrgSelect = (e) => {
    console.log(e);
    const data = {
      name: e.load.cnt_name,
      id: e.id,
      key: e.id,
      weight: e.load.gross_weight,
      qty: e.load.qty,
      created: e.created,
      discharge_event_timestamp: e.discharge_event_timestamp,
    };
    const cargo = crgSelectedData;
    cargo.push(data);
    setCrgSelectedData(cargo);
    setCrgSelectedCount(crgSelectedCount + 1);
    if (cargo.length > 0) {
      setCrgTableDisplay('block');
      setCntCardDisplay('none');
    }
  };

  const onCrgUnSelect = (e) => {
    const filtered = crgSelectedData.filter((item) => item.id !== e.id);
    setCrgSelectedData(filtered);
    setCrgSelectedCount(crgSelectedCount + 1);
    if (filtered.length === 0) {
      setCrgTableDisplay('none');
      setCntTableDisplay('none');
      setCntCardDisplay('block');
    }
  };

  const onBRTContainersDrawerDeliveryClose = () => {
    setIsBRTContainersDrawerDeliveryVisible(false);
  };
  const onBRTCargoesDrawerDeliveryClose = () => {
    setIsBRTCargoesDrawerDeliveryVisible(false);
  };

  const selectedCnt = [
    {
      title: formatMessage({
        id: 'core.ContainerAdmissionDate',
        defaultMessage: 'Container Admission Date',
      }),
      key: 'date',
      render: (text, record) => {
        return record.discharge_event_timestamp ? (
          <Moment format="DD.MM.YYYY HH:mm">
            {gregorianToDate(record.discharge_event_timestamp)}
          </Moment>
        ) : record.created ? (
          <Moment format="DD.MM.YYYY HH:mm">{gregorianToDate(record.created)}</Moment>
        ) : (
          'no_date'
        );
      },
      //  record?.customer_notification_date
    },
    {
      title: formatMessage({ id: 'core.Name', defaultMessage: 'Name' }),
      key: 'name',
      render: (text, record) => <Tooltip title={record.id}>{record.name}</Tooltip>,
    },
    {
      title: formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' }),
      key: 'weight',
      render: (text, record) => record.weight,
    },
    {
      title: formatMessage({ id: 'core.Length', defaultMessage: 'Length' }),
      key: 'length',
      render: (text, record) => record.length,
    },
    {
      title: '',
      key: 'delete',
      hidden: child_account.data === undefined || selectedApplication?.id ? true : false,
      render: (text, record) => (
        <Button
          icon={
            <DeleteOutlined
              onClick={() => {
                const container = cntSelectedData;
                const filtered = container.filter((item) => item.id !== record.id);
                console.log(filtered);
                setCntSelectedData(filtered);
                setCntSelectedCount(filtered.length);
                if (filtered.length === 0) {
                  setCntTableDisplay('none');
                  setCrgTableDisplay('none');
                  setCrgCardDisplay('block');
                }
              }}
            />
          }
        />
      ),
    },
  ];

  const selectedCrg = [
    {
      title: formatMessage({ id: 'core.date', defaultMessage: 'Date' }),
      key: 'date',
      render: (text, record) => {
        return record.discharge_event_timestamp ? (
          <Moment format="DD.MM.YYYY HH:mm">
            {gregorianToDate(record.discharge_event_timestamp)}
          </Moment>
        ) : record.created ? (
          <Moment format="DD.MM.YYYY HH:mm">{gregorianToDate(record.created)}</Moment>
        ) : (
          'no_date'
        );
      },
      //  record?.customer_notification_date
    },
    {
      title: formatMessage({ id: 'core.Name', defaultMessage: 'Name' }),
      key: 'name',
      render: (text, record) => <Tooltip title={record.id}>{record.name}</Tooltip>,
    },
    {
      title: formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' }),
      key: 'weight',
      render: (text, record) => record.weight,
    },
    {
      title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
      key: 'qty',
      render: (text, record) => record.qty,
    },
    {
      title: '',
      key: 'delete',
      hidden: child_account.data === undefined || selectedApplication?.id ? true : false,
      render: (text, record) => (
        <Button
          icon={
            <DeleteOutlined
              onClick={() => {
                const container = crgSelectedData;
                const filtered = container.filter((item) => item.id !== record.id);
                console.log(filtered);
                setCrgSelectedData(filtered);
                setCrgSelectedCount(filtered.length);
                if (filtered.length === 0) {
                  setCrgTableDisplay('none');
                  setCntTableDisplay('none');
                  setCntCardDisplay('block');
                }
              }}
            />
          }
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
    <Fragment>
      <Drawer
        title={
          <b style={{ color: settings.primaryColor }}>
            {selectedApplication?.id
              ? selectedApplication?.id
              : formatMessage({
                  id: 'core.customs_warehouse.add_new_request_placement',
                  defaultMessage: 'Add new request placement',
                })}
          </b>
        }
        width={isSmallDevice ? '100%' : '70%'}
        placement="right"
        onClose={onisCWDrawerVisible}
        open={isCWDrawerVisible}
        loading={cwDrawerLoading}
        extra={
          selectedApplication.id ? (
            <Flex gap="middle">
              {disabled ? (
                <Tooltip
                  title={formatMessage({
                    id: 'core.Edit',
                    defaultMessage: 'Edit',
                  })}
                >
                  <Button
                    type="link"
                    icon={<EditOutlined />}
                    onClick={() => {
                      console.log('Set Disabled');
                      setDisabled(false);
                    }}
                  />
                </Tooltip>
              ) : (
                <Tooltip
                  title={formatMessage({
                    id: 'core.Cancel',
                    defaultMessage: 'Cancel',
                  })}
                >
                  <Button
                    type="link"
                    icon={<CloseOutlined />}
                    onClick={() => {
                      console.log('Set Disabled');
                      setDisabled(true);
                    }}
                  />
                </Tooltip>
              )}
              <Popconfirm
                title={formatMessage({
                  id: 'core.customs_warehouse.deleteTitle',
                  defaultMessage:
                    'Confirm deletion of the applicationAre you sure you want to delete this request',
                })}
                description={formatMessage({
                  id: 'core.customs_warehouse.deleteDescription',
                  defaultMessage: 'Are you sure for delete this Application?',
                })}
                okText="Yes"
                cancelText="No"
                onConfirm={onDelete}
              >
                <Tooltip
                  title={formatMessage({
                    id: 'core.Delete',
                    defaultMessage: 'Delete',
                  })}
                >
                  <Button type="link" icon={<DeleteOutlined />} />
                </Tooltip>
              </Popconfirm>
              {selectedApplication?.id ? (
                <Tooltip
                  title={formatMessage({
                    id: 'core.Details',
                    defaultMessage: 'Details',
                  })}
                >
                  <InfoCircleOutlined
                    style={{ color: settings.primaryColor, marginLeft: '1em' }}
                    onClick={() => {
                      setIsCWLogDrawerVisible(true);
                    }}
                  />
                </Tooltip>
              ) : (
                <></>
              )}
            </Flex>
          ) : (
            <></>
          )
        }
      >
        <Flex vertical gap="middle">
          <Card hoverable className={styles.card} {...cardProps}>
            <Form
              form={form}
              name="horizontal_login"
              layout1="inline"
              onFinish={selectedApplication?.id ? onFinishUpdate : onFinish}
            >
              <SingAndFilesUploadBtn
                setIsSigned={setIsSigned}
                certCheckResult={certCheckResult}
                setCertCheckResult={setCertCheckResult}
                uplFile={uplFile}
                setUplFile={setUplFile}
                base64={base64}
                setBase64={setBase64}
                uplSigFile={uplSigFile}
                setUplSigFile={setUplSigFile}
                sigBase64={sigBase64}
                setSigBase64={setSigBase64}
                uplPDFFile={uplPDFFile}
                setUplPDFFile={setUplPDFFile}
                setBase64PDF={setBase64PDF}
                selectedApplication={selectedApplication}
                signing_on={signing_on}
                checkDocument={checkIM70}
                btnName={'IM70'}
              />
              {im70CheckLoader ? (
                <Spin size="large" />
              ) : (
                <>
                  <Form.Item
                    name="income_type"
                    //    layout="vertical"
                    //    style={{ marginBottom: 44 }}
                    label={formatMessage({
                      id: 'core.customs_warehouse.income_type',
                      defaultMessage: 'Type of cargo arrival',
                    })}
                    rules={[{ required: true, message: 'Type of arrival required.' }]}
                  >
                    <Select
                      //          ref={refDatePicker}
                      disabled={disabled}
                      options={ATWIncomeOptions}
                      onChange={(e) => {
                        setIncomeType(e);
                        console.log('cntSelectedDataIm70: ', cntSelectedDataIm70);
                        console.log('cntSelectedDataIm70 Length: ', cntSelectedDataIm70.length);
                        if (cntSelectedDataIm70.length > 0) {
                          setCntSelectedData(cntSelectedDataIm70);
                          setCntSelectedCount(cntSelectedDataIm70.length);
                          setCntTableDisplay('block');
                        } else {
                          setCntSelectedData([]);
                          setCntSelectedCount(0);
                          setCntTableDisplay('none');
                        }
                        setCntCardDisplay('block');
                        setCrgSelectedData([]);
                        setCrgSelectedCount();
                        setCrgTableDisplay('none');
                        setCrgCardDisplay('block');
                        setShowAddButton(true);
                      }}
                    />
                  </Form.Item>
                  {incomeType === 'moving_from_covw_tsw' ? (
                    <Card
                      hoverable
                      className={styles.card}
                      {...cardProps}
                      style={{ display: crgCardDisplay, marginBottom: 20 }}
                    >
                      <Space direction="vertical">
                        {child_account.data && showAddButton ? (
                          <Space.Compact>
                            <Button
                              disabled={disabled}
                              type="primary"
                              style={{ height: 40 }}
                              hidden={!showAddButton}
                              onClick={() => {
                                setIsBRTCargoesDrawerDeliveryVisible(true);
                              }}
                            >
                              {
                                //    onClick={setContainersState}>
                              }
                              {formatMessage({
                                id: 'core.Delivery.add_cargoes',
                                defaultMessage: 'Add Cargoes',
                              })}
                            </Button>
                          </Space.Compact>
                        ) : (
                          <></>
                        )}
                        <Table
                          style={{ display: crgTableDisplay }}
                          dataSource={crgSelectedData}
                          columns={selectedCrg}
                          pagination={false}
                          size="small"
                        />
                      </Space>
                    </Card>
                  ) : (
                    <></>
                  )}
                  {incomeType === 'by_container_ship' || incomeType === 'by_truck' ? (
                    <Form.Item>
                      <Flex justify="center" gap="middle">
                        <Button
                          disabled={disabled}
                          type="primary"
                          //    style={{ marginBottom: 20 }}
                          onClick={() => setZavZtu('zav')}
                          hidden={selectedApplication?.id && zavZtu === 'ztu'}
                        >
                          ЗАВ
                        </Button>
                        <Button
                          disabled={disabled}
                          type="primary"
                          //    style={{ marginBottom: 20 }}
                          onClick={() => setZavZtu('ztu')}
                          hidden={selectedApplication?.id && zavZtu === 'zav'}
                        >
                          ЗТУ
                        </Button>
                      </Flex>
                      {zavZtu === 'zav' ? (
                        <Form.Item>
                          <Form.Item
                            name="date"
                            label={formatMessage({
                              id: 'core.customs_warehouse.Delivery_date',
                              defaultMessage: 'Arrival time',
                            })}
                            rules={[{ required: true, message: 'Arrival time required.' }]}
                          >
                            <DatePicker
                              disabled={disabled}
                              //          ref={refDatePicker}
                              format="YYYY-MM-DD HH:mm"
                              showTime
                              //    showTime={{ use12Hours: false }}
                            />
                          </Form.Item>
                          <Form.Item
                            name="vehicle"
                            label={formatMessage({
                              id: 'core.customs_warehouse.vehicle',
                              defaultMessage: 'Vehicle',
                            })}
                            rules={[{ required: true, message: 'Vehicle required.' }]}
                          >
                            <Input disabled={disabled} />
                          </Form.Item>
                          <Form.Item
                            name="driver"
                            label={formatMessage({
                              id: 'core.customs_warehouse.driver',
                              defaultMessage: 'Driver',
                            })}
                            rules={[{ required: true, message: 'Driver required.' }]}
                          >
                            <Input disabled={disabled} />
                          </Form.Item>
                          <Form.Item
                            name="pd_processing_confirm"
                            valuePropName="checked"
                            rules={[
                              {
                                validator: async (_, checked) => {
                                  if (!checked) {
                                    return Promise.reject(
                                      new Error(
                                        formatMessage({
                                          id: 'core.customs_warehouse.pd_processing_confirm_error',
                                          defaultMessage:
                                            'You must agree to the processing of the personal data.',
                                        }),
                                      ),
                                    );
                                  }
                                },
                              },
                            ]}
                          >
                            <Checkbox disabled={disabled}>
                              {formatMessage({
                                id: 'core.customs_warehouse.pd_processing_confirm',
                                defaultMessage: 'Consent to the processing of the personal data.',
                              })}
                            </Checkbox>
                          </Form.Item>
                        </Form.Item>
                      ) : (
                        <></>
                      )}
                      {zavZtu === 'ztu' ? (
                        <Form.Item
                          name="aav_data"
                          label={formatMessage({
                            id: 'core.customs_warehouse.aav_data',
                            defaultMessage: 'Data for AAV',
                          })}
                          rules={[{ required: true, message: 'Data for AAV required.' }]}
                        >
                          <Input disabled={disabled} />
                        </Form.Item>
                      ) : (
                        <></>
                      )}
                    </Form.Item>
                  ) : (
                    <></>
                  )}
                  {incomeType === 'unloading' ||
                  incomeType === 'by_container_ship' ||
                  incomeType === 'by_rail' ||
                  incomeType === 'moving_container_from_tsw' ? (
                    incomeType === 'by_container_ship' ? (
                      <Form.Item
                        name="container_number"
                        label={formatMessage({
                          id: 'core.customs_warehouse.container_number',
                          defaultMessage: 'Container Number',
                        })}
                        rules={[{ required: true, message: 'Container Number required.' }]}
                      >
                        <Input disabled={disabled} />
                      </Form.Item>
                    ) : (
                      <Card
                        hoverable
                        className={styles.card}
                        {...cardProps}
                        style={{ display: cntCardDisplay, marginBottom: 20 }}
                        hidden={false}
                      >
                        <Space direction="vertical">
                          {child_account.data && showAddButton ? (
                            <Space.Compact>
                              <Button
                                disabled={disabled}
                                type="primary"
                                style={{ height: 40 }}
                                hidden={!showAddButton}
                                onClick={() => {
                                  setIsBRTContainersDrawerDeliveryVisible(true);
                                }}
                              >
                                {
                                  //    onClick={setContainersState}>
                                }
                                {formatMessage({
                                  id: 'core.Delivery.add_container',
                                  defaultMessage: 'Add Container',
                                })}
                              </Button>
                            </Space.Compact>
                          ) : (
                            <></>
                          )}
                          {notFoundContainers != '' ? (
                            <div>
                              <span style={{ fontWeight: 600 }}>
                                {`${formatMessage({
                                  id: 'zts.notFoundContainers',
                                  defaultMessage: 'Containers not found in the CW:',
                                })} `}
                              </span>
                              {notFoundContainers}
                            </div>
                          ) : (
                            <></>
                          )}
                          <Table
                            style={{ display: cntTableDisplay }}
                            dataSource={cntSelectedData}
                            columns={selectedCnt}
                            pagination={false}
                            size="small"
                          />
                        </Space>
                      </Card>
                    )
                  ) : (
                    <></>
                  )}
                  <Form.Item
                    name="purpose"
                    //    layout="vertical"
                    //    style={{ marginBottom: 44 }}
                    label={formatMessage({
                      id: 'core.customs_warehouse.purpose',
                      defaultMessage: 'Purpose of placing goods on a CW',
                    })}
                    rules={[
                      { required: true, message: 'Purpose of placing goods on a CW required.' },
                    ]}
                  >
                    <Select
                      disabled={disabled}
                      //          ref={refDatePicker}
                      options={ATWTargetOptions}
                    />
                  </Form.Item>
                  <Form.Item name="comment">
                    <Flex vertical gap="small">
                      {formatMessage({
                        id: 'core.customs_warehouse.comment',
                        defaultMessage: 'Comment',
                      })}
                      <TextArea
                        disabled={disabled}
                        value={comment}
                        onChange={(e) => {
                          setComment(e.target.value);
                        }}
                      />
                    </Flex>
                  </Form.Item>
                  <Form.Item shouldUpdate>
                    {disabled
                      ? () => (
                          <Button
                            type="primary"
                            htmlType="submit"
                            disabled={
                              !(certCheckResult || isSigned) ||
                              !form.isFieldsTouched(true) ||
                              !(uplSigFile || isSigned || selectedApplication) ||
                              !(uplFile || selectedApplication) ||
                              !uplPDFFile ||
                              form.getFieldsError().filter(({ errors }) => errors.length).length
                            }
                          >
                            {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                          </Button>
                        )
                      : () => (
                          <Button
                            type="primary"
                            htmlType="submit"
                            disabled={
                              //  !form.isFieldsTouched(true) ||
                              form.getFieldsError().filter(({ errors }) => errors.length).length
                            }
                          >
                            {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                          </Button>
                        )}
                  </Form.Item>
                </>
              )}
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
        </Flex>
      </Drawer>
      {isBRTContainersDrawerDeliveryVisible ? (
        <Drawer
          title={
            <>
              <b style={{ color: settings.primaryColor }}>
                {`${formatMessage({
                  id: 'core.BRTContainersDrawerDelivery',
                  defaultMessage: 'Containers for Delivery',
                })} `}
              </b>
            </>
          }
          width={isSmallDevice ? '75%' : '50%'}
          placement="right"
          onClose={onBRTContainersDrawerDeliveryClose}
          open={isBRTContainersDrawerDeliveryVisible}
        >
          <BRTContainersDrawerDelivery
            onBRTContainersDrawerDeliveryClose={onBRTContainersDrawerDeliveryClose}
            isCntDrawerDeliveryVisible={isBRTContainersDrawerDeliveryVisible}
            cntSelectedData={cntSelectedData}
            setCntSelectedData={setCntSelectedData}
            cntSelectedCount={cntSelectedCount}
            setCntSelectedCount={setCntSelectedCount}
            onCntSelect={onCntSelect}
            onCntUnSelect={onCntUnSelect}
            selectedApplication={selectedApplication}
          />
        </Drawer>
      ) : (
        <></>
      )}
      {isBRTCargoesDrawerDeliveryVisible ? (
        <Drawer
          title={
            <>
              <b style={{ color: settings.primaryColor }}>
                {`${formatMessage({
                  id: 'core.BRTCargoesDrawerDelivery',
                  defaultMessage: 'Cargoes for Delivery',
                })} `}
              </b>
            </>
          }
          width={isSmallDevice ? '75%' : '50%'}
          placement="right"
          onClose={onBRTCargoesDrawerDeliveryClose}
          open={isBRTCargoesDrawerDeliveryVisible}
        >
          <BRTCargoesDrawerDelivery
            onBRTCargoesDrawerDeliveryClose={onBRTCargoesDrawerDeliveryClose}
            isCrgDrawerDeliveryVisible={isBRTCargoesDrawerDeliveryVisible}
            crgSelectedData={crgSelectedData}
            setCrgSelectedData={setCrgSelectedData}
            crgSelectedCount={crgSelectedCount}
            setCrgSelectedCount={setCrgSelectedCount}
            onCrgSelect={onCrgSelect}
            onCrgUnSelect={onCrgUnSelect}
          />
        </Drawer>
      ) : (
        <></>
      )}
      {isCWLogDrawerVisible ? (
        <CWLogDrawer
          requestData={selectedApplication}
          isCWLogDrawerVisible={isCWLogDrawerVisible}
          onisCWLogDrawerVisible={onisCWLogDrawerVisible}
        />
      ) : (
        <></>
      )}
    </Fragment>
  );
};

export default connect(({ kz_account, child_account, settings }) => ({
  kz_account,
  child_account,
  settings,
}))(CWPlacementDrawer);
