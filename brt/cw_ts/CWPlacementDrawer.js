import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import {
  DeleteOutlined,
} from '@ant-design/icons';
import {
  Button,
  Checkbox,
  Flex,
  Form,
  Card,
  DatePicker,
  Drawer,
  Input,
  Select,
  Space,
  Table,
  Tooltip,
  message,
} from 'antd';
import {
  ztsCustomsWarehouseApplication,
  ztsCustomsWarehouseApplications,
} from '../../services/zbrt';
import Moment from 'react-moment';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { Fragment, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import styles from '../style.less';
import { connect, useIntl } from 'umi';
import dayjs from 'dayjs';
import SingAndFilesBlock from './sing_and_files_block';
import BRTCargoesDrawerDelivery from './BRTCargoesDrawerDelivery';
import BRTContainersDrawerDelivery from './BRTContainersDrawerDelivery';


const CWPlacementDrawer = ({
  requestData,
  requestDataCount,
  isCWDrawerVisible,
  setIsCWDrawerVisible,
  ATW_Target_Options,
  ATW_Income_Options,
//  setIsRequestDetailsDrawerVisible,
  onisCWDrawerVisible,
  SetAppListState,
  kz_account,
  child_account,
  settings
}) => {
  
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { TextArea } = Input;

  const [isBRTContainersDrawerDeliveryVisible, setIsBRTContainersDrawerDeliveryVisible] = useState(false);
  const [isBRTCargoesDrawerDeliveryVisible, setIsBRTCargoesDrawerDeliveryVisible] = useState(false);

  const [uplFile, setUplFile] = useState(false);
  const [base64, setBase64] = useState();
  const [uplPDFFile, setUplPDFFile] = useState(false);
  const [base64PDF, setBase64PDF] = useState();
  const [uplSigFile, setUplSigFile] = useState(false);
  const [sigBase64, setSigBase64] = useState();
  const [form] = Form.useForm();
  const [cntSelectedData, setCntSelectedData] = useState([]);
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
  const [selectedApplication, setSelectedApplication] = useState([]);
  const [isApplicationRecordSelected, setIsApplicationRecordSelected] = useState(false);
  const [cwDrawerLoading, setCwDrawerLoading] = useState(false);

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
            setSelectedApplication(resp.data);
            form.setFieldsValue({
              purpose: resp.data?.values?.purpose,
              vehicle: resp.data?.values?.vehicle,
              driver: resp.data?.values?.driver,
              terminal: resp.data?.values?.terminal,
              data_confirm: resp.data?.values?.data_confirm ? "checked" : null,
              pd_processing_confirm: resp.data?.values?.pd_processing_confirm ? "checked" : null,
              sign_type_choose: resp.data?.values?.sign_type_choose,
              comment: resp.data?.values?.comment,
              income_type: resp.data?.values?.income_type,
              aav_data: resp.data?.values?.aav_data,
              container_number: resp.data?.values?.container_number,
              date: resp.data?.values?.date ? dayjs(resp.data?.values?.date.replace('T', ' ')) : null,
            });
            setComment(resp.data?.values?.comment);
            setIncomeType(resp.data?.values?.income_type);
            setZavZtu(resp.data?.values?.zav_ztu);
            if(resp.data.containers) {
              setCntSelectedData(resp.data.containers);
              setCntSelectedCount(resp.data.containers.length);
              setCntTableDisplay('block');
              setCntCardDisplay('block');
            }
            if(resp.data.cargoes) {
              setCrgSelectedData(resp.data.cargoes);
              setCrgSelectedCount(resp.data.cargoes.length);
              setCrgTableDisplay('block');
              setCrgCardDisplay('block');
            }
            if(resp.data.id === undefined) {
              setShowAddButton(true);
              setDisabled(false);
            } else {
              setShowAddButton(false);
              setDisabled(true);
          //    setCertCheckResult(false);
              setCertCheckResult(resp.data.cert_check_result);
            }
            setCwDrawerLoading(false);
            setIsApplicationRecordSelected(true);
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
    }, [requestData, requestDataCount]);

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
      account_id: selectedApplication.account_id,
    };
    setCwDrawerLoading(true);
    ztsCustomsWarehouseApplication({
      method: 'POST',
      account_id: selectedApplication.account_id,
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
        setCrgSelectedData([]);
        setComment('');
        setCntSelectedCount(0);
        setCntTableDisplay('none');
        setCntCardDisplay('block');
        setCrgSelectedCount(0);
        setCrgTableDisplay('none');
        setCrgCardDisplay('block');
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
        hidden: child_account.data === undefined || selectedApplication?.id ? true : false,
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

  return (
    <Fragment>
      <Drawer
            title={
              <b style={{ color: settings.primaryColor }}>
                {selectedApplication?.id
                  ? selectedApplication?.id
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
            loading={cwDrawerLoading}
          >
            <Card hoverable className={styles.card} {...cardProps}>
              <Form
                form={form}
                name="horizontal_login"
                layout1="inline"
                onFinish={selectedApplication?.id ? onFinishUpdate : onFinish}
              >
                <SingAndFilesBlock 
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
                />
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
              //    layout="vertical"
              //    style={{ marginBottom: 44 }}
                  label={formatMessage({
                    id: 'core.customs_warehouse.income_type',
                    defaultMessage: 'Type of cargo arrival',
                  })}
                  rules={[{required: true,message: "Type of arrival required."}]}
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
                          rules={[{required: true,message: "Arrival time required."}]}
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
                          rules={[{required: true,message: "Vehicle required."}]}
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
                          rules={[{required: true,message: "Driver required."}]}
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
                        rules={[{required: true,message: "Data for AAV required."}]}
                      >
                        <Input
                          disabled={disabled}
                        />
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
                      rules={[{required: true,message: "Container Number required."}]}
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
                      style={{ display: cntCardDisplay, marginBottom: 20 }}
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
              //    layout="vertical"
              //    style={{ marginBottom: 44 }}
                  label={formatMessage({
                    id: 'core.customs_warehouse.purpose',
                    defaultMessage: 'Purpose of placing goods on a CW',
                  })}
                  rules={[{required: true,message: "Purpose of placing goods on a CW required."}]}
                >
                  <Select
                    disabled={disabled}
                    //          ref={refDatePicker}
                    options={ATW_Target_Options}
                  />
                </Form.Item>
                <Form.Item
                  name="comment"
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
                        !form.isFieldsTouched(true) ||
                        !(uplSigFile || isSigned || selectedApplication) ||
                        !(uplFile || selectedApplication) ||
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
          { isBRTContainersDrawerDeliveryVisible ? 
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
            : <></>
          }
          { isBRTCargoesDrawerDeliveryVisible ? 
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
            : <></>
          }
      </Fragment>
    )
}

export default connect(
  ({ kz_account, child_account, settings }) => ({
    kz_account,
    child_account,
    settings,
  }),
)(CWPlacementDrawer);