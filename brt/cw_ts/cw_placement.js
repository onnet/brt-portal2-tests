import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
  PlusCircleOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import {
  App,
  Button,
  Card,
  Checkbox,
  DatePicker,
  Drawer,
  Flex,
  Form,
  Input,
  message,
  Radio,
  Select,
  Space,
  Spin,
  Table,
  Tooltip,
  Upload,
} from 'antd';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';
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
  ztsCustomsWarehouseApplication,
  ztsCustomsWarehouseApplications,
  zbrtCustomsWarehouseCrypto,
} from '../../services/zbrt';
import styles from '../style.less';
import BRTCargoesDrawerDelivery from './BRTCargoesDrawerDelivery';
import BRTContainersDrawerDelivery from './BRTContainersDrawerDelivery';
import FileSignatureCryptoPro from './cryptopro_sign';

const { TextArea } = Input;
const { RangePicker } = DatePicker;

const cw_placement = (props) => {
  const { settings, kz_account, child_account, brt_child_account } = props;
  const { formatMessage } = useIntl();
  const [isCWDrawerVisible, setIsCWDrawerVisible] = useState(false);

  const [, forceUpdate] = useState();
  const [uplFile, setUplFile] = useState(false);
  const [uplPDFFile, setUplPDFFile] = useState(false);
  const [base64, setBase64] = useState();
  const [base64PDF, setBase64PDF] = useState();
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
  const [certCheckShow, setCertCheckShow] = useState('none');
  const [certCheckResult, setCertCheckResult] = useState(false);
  const [fileSelected, setFileSelected] = useState('none');
  const [filePDFSelected, setFilePDFSelected] = useState('none');
  const [signTypeChoose, setSignTypeChoose] = useState();
  const [browserPluginOn, setBrowserPluginOn] = useState(false);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [createdFrom, setCreatedFrom] = useState(dayjs().subtract(1, 'weeks').startOf('day'));
  const [createdTo, setCreatedTo] = useState(dayjs().endOf('day'));
  const [isSigned, setIsSigned] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [incomeType, setIncomeType] = useState(false);
  const [zavZtu, setZavZtu] = useState(false);
  const [comment, setComment] = useState('');
  const [showAddButton, setShowAddButton] = useState(true);
  const [disabled, setDisabled] = useState(false);

  const [cntSelectedData, setCntSelectedData] = useState([]);
  const [cntSelectedCount, setCntSelectedCount] = useState(0);
  const [cntTableDisplay, setCntTableDisplay] = useState('none');
  const [cntCardDisplay, setCntCardDisplay] = useState('block');
  const [crgSelectedData, setCrgSelectedData] = useState([]);
  const [crgSelectedCount, setCrgSelectedCount] = useState();
  const [crgTableDisplay, setCrgTableDisplay] = useState('none');
  const [crgCardDisplay, setCrgCardDisplay] = useState('block');
  const [isBRTContainersDrawerDeliveryVisible, setIsBRTContainersDrawerDeliveryVisible] =
    useState(false);
  const [isBRTCargoesDrawerDeliveryVisible, setIsBRTCargoesDrawerDeliveryVisible] = useState(false);

  useEffect(() => {
    if (kz_account.data) SetAppListState();
  }, [kz_account, child_account, createdTo, createdFrom]);

  useEffect(() => {
    console.log('UseEffect requestData: ', requestData);
    form.setFieldsValue({
      purpose: requestData?.values?.purpose,
      vehicle: requestData?.values?.vehicle,
      driver: requestData?.values?.driver,
      terminal: requestData?.values?.terminal,
      data_confirm: requestData?.values?.data_confirm ? "checked" : null,
      pd_processing_confirm: requestData?.values?.pd_processing_confirm ? "checked" : null,
      sign_type_choose: requestData?.values?.sign_type_choose,
      comment: requestData?.values?.comment,
      income_type: requestData?.values?.income_type,
      aav_data: requestData?.values?.aav_data,
      container_number: requestData?.values?.container_number,
      date: requestData?.values?.date ? dayjs(requestData?.values?.date.replace('T', ' ')) : null,
    });
    setComment(requestData?.values?.comment);
    setIncomeType(requestData?.values?.income_type);
    setZavZtu(requestData?.values?.zav_ztu);
    if(requestData.containers) {
      setCntSelectedData(requestData.containers);
      setCntSelectedCount(requestData.containers.length);
      setCntTableDisplay('block');
      setCntCardDisplay('block');
    }
    if(requestData.cargoes) {
      setCrgSelectedData(requestData.cargoes);
      setCrgSelectedCount(requestData.cargoes.length);
      setCrgTableDisplay('block');
      setCrgCardDisplay('block');
    }
    if(requestData.id === undefined) {
      setShowAddButton(true);
      setDisabled(false);
    } else {
      setShowAddButton(false);
      setDisabled(true)
    }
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
    let container = cntSelectedData;
    container.push(data);
    setCntSelectedData(container);
    setCntSelectedCount(cntSelectedCount + 1);
    if (container.length > 0) {
      setCntTableDisplay('block');
      setCrgCardDisplay('none');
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
    let cargo = crgSelectedData;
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
      hidden: child_account.data === undefined || requestData?.id ? true : false,
      render: (text, record) => (
        <Button
          icon={
            <DeleteOutlined
              onClick={() => {
                let container = cntSelectedData;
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
      hidden: child_account.data === undefined || requestData?.id ? true : false,
      render: (text, record) => (
        <Button
          icon={
            <DeleteOutlined
              onClick={() => {
                let container = crgSelectedData;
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

  const onBRTContainersDrawerDeliveryClose = () => {
    setIsBRTContainersDrawerDeliveryVisible(false);
  };
  const onBRTCargoesDrawerDeliveryClose = () => {
    setIsBRTCargoesDrawerDeliveryVisible(false);
  };

  const onisCWDrawerVisible = () => {
    setIsRequestDetailsDrawerVisible(false);
    setIsCWDrawerVisible(false);
    setUplFile(false);
    setUplPDFFile(false);
    setBase64();
    setBase64PDF();
    setUplSigFile(false);
    setSigBase64();
    setCertCheckShow('none');
    setCertCheckResult(false);
    //  setMethodSelected('block');
    //  setSignSelected(false);
    //  setUploadSelected(false);
    setFileSelected('none');
    setFilePDFSelected('none');
    form.resetFields();
    setRequestData([]);
    setSignTypeChoose();
    setCntSelectedData([]);
    setCrgSelectedData([]);
    setIncomeType(false);
    setCntSelectedCount(0);
    setCntTableDisplay('none');
    setCntCardDisplay('block');
    setCrgSelectedCount(0);
    setCrgTableDisplay('none');
    setCrgCardDisplay('block');
    setZavZtu(false);
    setComment('');
    setRequestDataCount(0);
  };

  function SetAppListState() {
    setDataSourceLoading(true);
    ztsCustomsWarehouseApplications({
      account_id: child_account?.data?.id || kz_account?.data?.id,
      method: 'GET',
      created_to: dateToGregorian(createdTo.toDate()),
      created_from: dateToGregorian(createdFrom.toDate()),
      type: 'placement'
    })
      .then((resp) => {
        console.log('zbrtCustomsWarehouseApplications resp: ', resp);
        setRequestData(false);
        setRequestDataCount(0);
        setDataSourceAppAll(resp.data);
/*        setCntSelectedData(resp.data.containers || []);
        setCrgSelectedData(resp.data.cargoes || []);
        setIncomeType(resp.data?.values?.income_type);
        setCntSelectedData(resp.data.containers || []);
        setCntSelectedCount(resp.data.containers ? requestData.containers.length : 0);
        setCntTableDisplay(resp.data.containers ? 'block' : 'none');
        setCntCardDisplay(resp.data.containers ? 'none' : 'block');
        setCrgSelectedData(resp.data.cargoes || []);
        setCrgSelectedCount(resp.data.cargoes ? requestData.cargoes.length : 0);
        setCrgTableDisplay(resp.data.cargoes ? 'block' : 'none');
        setCrgCardDisplay(resp.data.cargoes ? 'none' : 'block'); */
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
    values.date = dayjs(values.date).format('YYYY-MM-DDTHH:mm:00');
    values.zav_ztu = zavZtu;
    let check = false;
    if (certCheckResult || isSigned) check = true;
    let DataBag = {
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
      containers:  cntSelectedData,
      cargoes:  crgSelectedData,
      type: 'placement'
    };
    var account_id_check = kz_account?.data?.id;
    if (child_account?.data?.id !== undefined) {
      account_id_check = child_account?.data?.id;
    }
    setDrawerLoading(true);
    ztsCustomsWarehouseApplications({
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
        setUplPDFFile(false);
        setBase64();
        setBase64PDF();
        setUplSigFile(false);
        setSigBase64();
        setCertCheckShow('none');
        setCertCheckResult(false);
        setSignTypeChoose();
        //    setMethodSelected('block');
        //    setSignSelected(false);
        //    setUploadSelected(false);
        setFileSelected('none');
        setFilePDFSelected('none');
        setIncomeType(false);
        setZavZtu(false);
        setCntSelectedData([]);
        setCrgSelectedData([]);
        setComment('');
        setRequestData([]);
        setCntSelectedCount(0);
        setCntTableDisplay('none');
        setCntCardDisplay('block');
        setCrgSelectedCount(0);
        setCrgTableDisplay('none');
        setCrgCardDisplay('block');
        setRequestDataCount(0);
        SetAppListState();
      })
      .catch((error) => {
        console.log('Oops zbrtCustomsWarehouseApplications errors: ', error);
        message.error(`Unknown error`);
      });
  };

  const onFinishUpdate = (values) => {
    console.log('values: ', values);
    values.date = dayjs(values.date).format('YYYY-MM-DDTHH:mm:00');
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
    ztsCustomsWarehouseApplication({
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
        setUplPDFFile(false);
        setBase64();
        setBase64PDF();
        setUplSigFile(false);
        setSigBase64();
        setCertCheckShow('none');
        setCertCheckResult(false);
        setSignTypeChoose();
        setFileSelected('none');
        setFilePDFSelected('none');
        setIncomeType(false);
        setZavZtu(false);
        setCntSelectedData([]);
        setCrgSelectedData([]);
        setComment('');
        setRequestData([]);
        setCntSelectedCount(0);
        setCntTableDisplay('none');
        setCntCardDisplay('block');
        setCrgSelectedCount(0);
        setCrgTableDisplay('none');
        setCrgCardDisplay('block');
        setRequestDataCount(0);
        SetAppListState();
      })
      .catch((error) => {
        console.log('Oops zbrtCustomsWarehouseApplication errors: ', error);
        message.error(`Unknown error`);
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
      value: 'long_storage',
      label: formatMessage({
        id: 'core.customs_warehouse.long_storage',
        defaultMessage: 'Long-term storage',
      }),
      key: 'long_storage',
    },
    {
      value: 'operations',
      label: formatMessage({
        id: 'core.customs_warehouse.operations',
        defaultMessage: 'Conducting warehouse operations',
      }),
      key: 'operations',
    },
    {
      value: 'preparing_goods',
      label: formatMessage({
        id: 'core.customs_warehouse.preparing_goods',
        defaultMessage: 'Preparing goods for further procedure',
      }),
      key: 'preparing_goods',
    },
    {
      value: 'change_of_owner',
      label: formatMessage({
        id: 'core.customs_warehouse.Change_of_owner',
        defaultMessage: 'Change of ownership',
      }),
      key: 'change_of_owner',
    },
  ];

  const ATW_Income_Options = [
    {
      value: 'moving_from_covw_tsw',
      label: formatMessage({
        id: 'core.customs_warehouse.moving_from_covw_tsw',
        defaultMessage: 'Moving from a covered warehouse TSW',
      }),
      key: 'moving_from_covw_tsw',
    },
    {
      value: 'unloading',
      label: formatMessage({
        id: 'core.customs_warehouse.unloading',
        defaultMessage: 'Unloading from a container TSW',
      }),
      key: 'unloading',
    },
    {
      value: 'moving_container_from_tsw',
      label: formatMessage({
        id: 'core.customs_warehouse.moving_container_from_tsw',
        defaultMessage: 'Moving a container from a TSW',
      }),
      key: 'moving_container_from_tsw',
    },
    {
      value: 'by_container_ship',
      label: formatMessage({
        id: 'core.customs_warehouse.by_container_ship',
        defaultMessage: 'Arrival by container ship (auto visit)',
      }),
      key: 'by_container_ship',
    },
    {
      value: 'by_truck',
      label: formatMessage({
        id: 'core.customs_warehouse.by_truck',
        defaultMessage: 'Arrival by truck (auto visit)',
      }),
      key: 'by_truck',
    },
    /*    {
      value: 'by_rail',
      label: formatMessage({
        id: 'core.customs_warehouse.by_rail',
        defaultMessage: 'Arrival by Rail',
      }),
      key: 'by_rail',
    }, */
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
      title: formatMessage({
        id: 'core.customs_warehouse.income_type',
        defaultMessage: 'Type of cargo arrival',
      }),
      key: 'income_type',
      align: 'center',
      render: (text, record) => {
    //    let localATW_Income_Options = ATW_Income_Options;
        const localATW_Income_Options = ATW_Income_Options.filter((val) => val.key === record.values.income_type);
        if(localATW_Income_Options.length>0)
          return localATW_Income_Options[0].label;
        else
          return record.values.income_type;
      },
    },
    {
      title: formatMessage({
        id: 'core.customs_warehouse.purpose',
        defaultMessage: 'Purpose of placing goods on a CW',
      }),
      key: 'purpose',
      align: 'center',
      render: (text, record) => {
        ATW_Target_Options
        const localATW_Target_Options = ATW_Target_Options.filter((val) => val.key === record.values.purpose);
        if(localATW_Target_Options.length>0)
        return localATW_Target_Options[0].label;
      else
        return record.values.purpose;
      },
    },
/*    {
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
    }, */
    {
      title: formatMessage({ id: 'core.Comment', defaultMessage: 'Comment' }),
      key: 'comment',
      render: (text, record) => {
        return record.values.comment;
      },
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
            width={isSmallDevice ? '100%' : '70%'}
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
//                initialValues={{
//                  data_confirm: requestData?.values?.data_confirm ? "checked" : null,
//                  sign_type_choose: requestData?.values?.sign_type_choose,
//                  comment: requestData?.values?.comment,
//                  purpose: requestData?.values?.purpose,
//                  income_type: requestData?.values?.income_type,
//                  vehicle: requestData?.values?.vehicle,
//                  driver: requestData?.values?.driver,
//                  terminal: requestData?.values?.terminal,
//                  //      date: requestData?.values?.date ? dayjs(requestData?.values?.date).tz('Europe/Moscow') : null,
//                  date: requestData?.values?.date ? dayjs(requestData?.values?.date) : null,
//                }}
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
                          style={{ maxWidth: 400 }}
                          beforeUpload={(file) => {
                            if (file.type === 'text/xml') {
                              //    if (file.type !== 'text/xml') {
                              console.log('ItIS XML');
                              setUplFile(file);
                              const reader = new FileReader();
                              reader.onload = (e) => {
                                setFileSelected('block');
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
                            setBase64();
                            setSigBase64();
                            setCertCheckShow('none');
                            setCertCheckResult(false);
                            //    setMethodSelected('block');
                            //    setSignSelected(false);
                            //    setUploadSelected(false);
                            setFileSelected('none');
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
                      <Form.Item
                        name="declaration_pdf"
                        rules={[
                          {
                            required: true,
                            message: formatMessage({
                              id: 'core.customs_warehouse.declaration_pdf',
                              defaultMessage: 'Please enter PDF declaration I70 file',
                            }),
                          },
                        ]}
                      >
                        <Upload
                          id="declaration_pdf_id"
                          style={{ maxWidth: 400 }}
                          beforeUpload={(file) => {
                            if (file.type === 'application/pdf') {
                              console.log('ItIS PDF');
                              setUplPDFFile(file);
                              const reader = new FileReader();
                              reader.onload = (e) => {
                                setFilePDFSelected('block');
                                setBase64PDF(e.target.result.split(',')[1]);
                              };
                              reader.readAsDataURL(file);
                              return false;
                            } else {
                              console.log('ItIS not PDF', file.type);
                              message.error(`${file.name} is not a PDF file`);
                              return Upload.LIST_IGNORE;
                            }
                          }}
                          onRemove={(file) => {
                            setUplPDFFile(false);
                            setBase64PDF();
                            setFilePDFSelected('none');
                            return false;
                          }}
                          fileList={uplPDFFile ? [uplPDFFile] : []}
                          {...upload_props}
                        >
                          <Button icon={<UploadOutlined />}>
                            {formatMessage({
                              id: 'core.customs_warehouse.declaration_pdf',
                              defaultMessage: 'Upload PDF declaration I70',
                            })}
                          </Button>
                        </Upload>
                      </Form.Item>
                      <Form.Item
                        name="data_confirm"
                        valuePropName="checked"
                        rules={[
                          {
                            validator: async (_, checked) => {
                              if (!checked) {
                                return Promise.reject(
                                  new Error(
                                    formatMessage({
                                      id: 'core.customs_warehouse.confirm_error',
                                      defaultMessage:
                                        'You must confirm that the data provided is accurate.',
                                    }),
                                  ),
                                );
                              }
                            },
                          },
                        ]}
                      >
                        <Checkbox>
                          {formatMessage({
                            id: 'core.customs_warehouse.data_confirm',
                            defaultMessage: 'I confirm the provided data',
                          })}
                        </Checkbox>
                      </Form.Item>
                    </Flex>
                  ) : (
                    <Flex vertical justify='flex-start'>
                      <Button
                        type='link'
                        style={{textAlign: 'left', display: 'block'}}
                      //  href={`data:${requestData.declaration_xml_file_type};base64,${requestData.declaration_xml_file_base64}`}
                        onClick={() => {
                          var a = document.createElement("a"); //Create <a>
                          a.href = `data:${requestData.declaration_xml_file_type};base64,${requestData.declaration_xml_file_base64}`; //Image Base64 Goes here
                          a.download = requestData.declaration_xml_file_name; //File name Here
                          a.click();
                        }}
                      >
                        {requestData.declaration_xml_file_name}
                      </Button>
                      <Button
                        type='link'
                        style={{textAlign: 'left', display: 'block'}}
                      //  href={`data:${requestData.declaration_pdf_file_type};base64,${requestData.declaration_pdf_file_base64}`}
                        onClick={() => {
                          var a = document.createElement("a"); //Create <a>
                          a.href = `data:${requestData.declaration_pdf_file_type};base64,${requestData.declaration_pdf_file_base64}`; //Image Base64 Goes here
                          a.download = requestData.declaration_pdf_file_name; //File name Here
                          a.click();
                        }}
                      >
                        {requestData.declaration_pdf_file_name}
                      </Button>
                    </Flex>
                  )}
                  {certCheckResult === true ? (
                    <CheckCircleOutlined
                      style={{ fontSize: 48, color: 'green', display: certCheckShow, marginBottom: 20 }}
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
                
                {/*                <Form.Item name="data_processing_confirm" valuePropName="checked"
                    rules={[
                      {
                        validator: async (_, checked) => {
                          if (!checked) {
                            return Promise.reject(
                              new Error(formatMessage({
                                id: 'core.customs_warehouse.data_processing_confirm_error',
                                defaultMessage: 'You must agree to the processing of the data provided.',
                              })),
                            );
                          }
                        },
                      },
                    ]}
                >
                  <Checkbox>{formatMessage({
                      id: 'core.customs_warehouse.data_processing_confirm',
                      defaultMessage: 'Consent to the processing of the provided data.',
                    })}
                  </Checkbox>
                </Form.Item> */}
                <Form.Item
                  name="income_type"
                  layout="vertical"
                  style={{ marginBottom: 44 }}
                  label={formatMessage({
                    id: 'core.customs_warehouse.income_type',
                    defaultMessage: 'Type of cargo arrival',
                  })}
                >
                  <Select
                    //          ref={refDatePicker}
                    disabled={disabled}
                    options={ATW_Income_Options}
                    onChange={(e) => {
                      setIncomeType(e);
                      setCntSelectedData([]);
                      setCntSelectedCount(0);
                      setCntTableDisplay('none');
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
                    style={{ display: crgCardDisplay }}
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
                  <>
                    <Flex justify="center" gap="middle">
                      <Button
                        disabled={disabled}
                        type="primary"
                        style={{ marginBottom: 20 }}
                        onClick={() => setZavZtu('zav')}
                        hidden={requestData.id && zavZtu === 'ztu'}
                      >
                        ЗАВ
                      </Button>
                      <Button
                        disabled={disabled}
                        type="primary"
                        style={{ marginBottom: 20 }}
                        onClick={() => setZavZtu('ztu')}
                        hidden={requestData.id && zavZtu === 'zav'}
                      >
                        ЗТУ
                      </Button>
                    </Flex>
                    {zavZtu === 'zav' ? (
                      <>
                        <Form.Item
                          name="date"
                          label={formatMessage({
                            id: 'core.customs_warehouse.Delivery_date',
                            defaultMessage: 'Arrival time',
                          })}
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
                        >
                          <Input
                            disabled={disabled}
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
                            disabled={disabled}
                          />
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
                          <Checkbox
                            disabled={disabled}
                          >
                            {formatMessage({
                              id: 'core.customs_warehouse.pd_processing_confirm',
                              defaultMessage: 'Consent to the processing of the personal data.',
                            })}
                          </Checkbox>
                        </Form.Item>
                      </>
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
                      >
                        <Input
                          disabled={disabled}
                        />
                      </Form.Item>
                    ) : (
                      <></>
                    )}
                  </>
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
                    >
                      <Input
                        disabled={disabled}
                      />
                    </Form.Item>
                  ) : (
                    <Card
                      hoverable
                      className={styles.card}
                      {...cardProps}
                      style={{ display: cntCardDisplay }}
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
                  layout="vertical"
                  style={{ marginBottom: 44 }}
                  label={formatMessage({
                    id: 'core.customs_warehouse.purpose',
                    defaultMessage: 'Purpose of placing goods on a CW',
                  })}
                >
                  <Select
                    disabled={disabled}
                    //          ref={refDatePicker}
                    options={ATW_Target_Options}
                  />
                </Form.Item>
                <Form.Item
                  name="comment"
                  //    layout="vertical"
                  //  style={{marginBottom: 44}}
                  //    label={formatMessage({
                  //      id: 'core.customs_warehouse.comment',
                  //      defaultMessage: 'Comment',
                  //    })}
                >
                  <Flex vertical gap="small">
                    {formatMessage({
                      id: 'core.customs_warehouse.comment',
                      defaultMessage: 'Comment',
                    })}
                    <TextArea
                      disabled={disabled}
                      value={comment}
                      onChange={(e) => {
                      console.log(e);
                      setComment(e.target.value);
                    }}
                  />
                  </Flex>
                </Form.Item>
                <Form.Item shouldUpdate>
                  {() => (
                    <Button
                      type="primary"
                      htmlType="submit"
                      disabled={
                        !(certCheckResult || isSigned) ||
                        //    !form.isFieldsTouched(true) ||
                        !(uplSigFile || isSigned || requestData) ||
                        !(uplFile || requestData) ||
                        !uplPDFFile ||
                        form.getFieldsError().filter(({ errors }) => errors.length).length ||
                        disabled
                      }
                    >
                      {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                    </Button>
                  )}
                </Form.Item>
              </Form>
            </Card>
          </Drawer>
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
              selectedApplication={requestData}
            />
          </Drawer>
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
)(cw_placement);
