import { cardProps } from '@/pages/brt-portal/utils/props';
import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { CloseOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Checkbox,
  DatePicker,
  Drawer,
  Flex,
  Form,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Tooltip,
  message,
} from 'antd';
import dayjs from 'dayjs';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import {
  ztsCustomsWarehouseApplication,
  ztsCustomsWarehouseApplications,
} from '../../services/zbrt';
import styles from '../style.less';
//import BRTCargoesDrawerDelivery from './BRTCargoesDrawerDelivery';
//import BRTContainersDrawerDelivery from './BRTContainersDrawerDelivery';
import BRTLotListDrawerRemoval from './BRTLotListDrawerRemoval';
import SingAndFilesBlock from './sing_and_files_block';

const CWRemovalDrawer = ({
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
  settings,
}) => {
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { TextArea } = Input;

//  const [isBRTContainersDrawerDeliveryVisible, setIsBRTContainersDrawerDeliveryVisible] =
//    useState(false);
  const [isBRTLotListDrawerRemovalVisible, setIsBRTLotListDrawerRemovalVisible] = useState(false);

  const [uplFile, setUplFile] = useState(false);
  const [base64, setBase64] = useState();
  const [uplPDFFile, setUplPDFFile] = useState(false);
  const [base64PDF, setBase64PDF] = useState();
  const [uplSigFile, setUplSigFile] = useState(false);
  const [sigBase64, setSigBase64] = useState();
  const [form] = Form.useForm();
  const [lotSelectedData, setLotSelectedData] = useState([]);
  const [lotSelectedCount, setLotSelectedCount] = useState(0);
  const [lotTableDisplay, setLotTableDisplay] = useState('none');
  const [lotCardDisplay, setLotCardDisplay] = useState('block');
  const [incomeType, setIncomeType] = useState(false);
  const [zavZtu, setZavZtu] = useState(false);
  const [comment, setComment] = useState('');
  const [showAddButton, setShowAddButton] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [isSigned, setIsSigned] = useState(false);
  const [certCheckResult, setCertCheckResult] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState([]);
  const [isApplicationRecordSelected, setIsApplicationRecordSelected] = useState(false);
  const [cwDrawerLoading, setCwDrawerLoading] = useState(false);
  const [signing_on, setSigning_on] = useState(false);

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
            if (resp.data.lots) {
              setLotSelectedData(resp.data[0].lots);
              setLotSelectedCount(resp.data[0].lots.length);
              setLotTableDisplay('block');
              setLotCardDisplay('block');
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
            setCwDrawerLoading(false);
            setIsApplicationRecordSelected(true);
          } else {
            console.log('Oops ztsCustomsWarehouseApplication no data!');
          }
        })
        .catch(() => console.log('Oops ztsCustomsWarehouseApplication errors!'));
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
      lots: lotSelectedData,
      type: 'removal',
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
        setLotSelectedData([]);
        setComment('');
        setLotSelectedCount(0);
        setLotTableDisplay('none');
        setLotCardDisplay('block');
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
    console.log('selectedApplication values: ', selectedApplication.values);
    const new_values = { ...selectedApplication.values, ...values };
    console.log('new_values: ', new_values);

    //  values.date = dayjs(values.date).format('YYYY-MM-DDTHH:mm:00');

    let DataBag = {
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
        setLotSelectedData([]);
        setComment('');
        setLotSelectedCount(0);
        setLotTableDisplay('none');
        setLotCardDisplay('block');
        onisCWDrawerVisible();
        SetAppListState();
      })
      .catch((error) => {
        console.log('Oops ztsCustomsWarehouseApplication errors: ', error);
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
        setLotSelectedData([]);
        setComment('');
        setLotSelectedCount(0);
        setLotTableDisplay('none');
        setLotCardDisplay('block');
        setLotSelectedCount(0);
        setLotTableDisplay('none');
        setLotCardDisplay('block');
        onisCWDrawerVisible();
        SetAppListState();
      })
      .catch((error) => {
        console.log('Oops zbrtCustomsWarehouseApplication errors: ', error);
        message.error(`Unknown error`);
      });
  };

  function onLotSelect(e) {
    console.log(e);
    const data = {
      name: e.LotID,
      id: e._id,
      key: e.LotID,
      weight: e.Weight,
      volume: e.Volume,
      regdate: e.RegDate,
      date: e.Date,
    };
    let lots = lotSelectedData;
    lots.push(data);
    setLotSelectedData(lots);
    setLotSelectedCount(lots.length);
    console.log('lotSelectedCount: ', lotSelectedCount);
    if (lots.length > 0) {
      setLotTableDisplay('block');
    }
  };
  
  function onLotUnSelect(e) {
    const filtered = lotSelectedData.filter((item) => item.id !== e._id);
    setLotSelectedData(filtered);
    setLotSelectedCount(filtered.length);
    if (filtered.length === 0) {
      setLotTableDisplay('none');
    }
    console.log('lotSelectedCount: ', lotSelectedCount);
  };

  const onBRTLotListDrawerRemovalClose = () => {
    setIsBRTLotListDrawerRemovalVisible(false);
  };

  const selectedLot = [
    {
      title: formatMessage({ id: 'zts.RegDate', defaultMessage: 'RegDate' }),
      key: 'regdate',
      render: (text, record) => {
        return record.regdate
      },
      //  record?.customer_notification_date
    },
    {
      title: formatMessage({ id: 'core.date', defaultMessage: 'Date' }),
      key: 'date',
      render: (text, record) => {
        return record.date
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
      title: formatMessage({ id: 'zts.Volume', defaultMessage: 'Volume' }),
      key: 'volume',
      render: (text, record) => record.volume,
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
                let lot = lotSelectedData;
                const filtered = lot.filter((item) => item.LotID !== record.LotID);
                console.log(filtered);
                setLotSelectedData(filtered);
                setLotSelectedCount(filtered.length);
                if (filtered.length === 0) {
                  setLotTableDisplay('none');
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
            </Flex>
          ) : (
            <></>
          )
        }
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
              signing_on={signing_on}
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
        
              <Card
                hoverable
                className={styles.card}
                {...cardProps}
                style={{ display: lotCardDisplay, marginBottom: 20 }}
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
                          setIsBRTLotListDrawerRemovalVisible(true);
                        }}
                      >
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
                    style={{ display: lotTableDisplay }}
                    dataSource={lotSelectedData}
                    columns={selectedLot}
                    pagination={false}
                    size="small"
                  />
                </Space>
              </Card>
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
          </Form>
        </Card>
      </Drawer>
      {isBRTLotListDrawerRemovalVisible ? (
        <Drawer
          title={
            <>
              <b style={{ color: settings.primaryColor }}>
                {`${formatMessage({
                  id: 'core.BRTLotsDrawerDelivery',
                  defaultMessage: 'Lots for Delivery',
                })} `}
              </b>
            </>
          }
          width={isSmallDevice ? '75%' : '50%'}
          placement="right"
          onClose={onBRTLotListDrawerRemovalClose}
          open={isBRTLotListDrawerRemovalVisible}
        >
          <BRTLotListDrawerRemoval
            onBRTLotListDrawerRemovalClose={onBRTLotListDrawerRemovalClose}
            isLotDrawerDeliveryVisible={isBRTLotListDrawerRemovalVisible}
            lotSelectedData={lotSelectedData}
            onLotSelect={onLotSelect}
            onLotUnSelect={onLotUnSelect}
          />
        </Drawer>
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
}))(CWRemovalDrawer);
