import { zbrtContainersFiltered } from '@/pages/brt-portal/services/zbrt';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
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
import {
  ztsCustomsWarehouseApplication,
  ztsCustomsWarehouseApplications,
} from '../../services/zbrt';
import { ztsLots } from '../../services/zts';
import styles from '../style.less';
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

  const [form] = Form.useForm();
  const [incomeType, setIncomeType] = useState(false);
  const [zavZtu, setZavZtu] = useState(false);
  const [comment, setComment] = useState('');
  const [allLotsData, setAllLotsData] = useState([]);
  const [allLotsDataCount, setAllLotsDataCount] = useState(0);
  const [lotSelectedData, setLotSelectedData] = useState([]);
  const [lotSelectedDataCount, setLotSelectedDataCount] = useState(0);
  const [selectedLots, setSelectedLots] = useState([]);
  const [selectedLotsCount, setSelectedLotsCount] = useState(0);
  const [lotOptionsData, setLotoptionsData] = useState([]);
  const [disabled, setDisabled] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState([]);
  const [cwDrawerLoading, setCwDrawerLoading] = useState(false);
  const [isApplicationRecordSelected, setIsApplicationRecordSelected] = useState(false);

  const [im70Containers, setIm70Containers] = useState(false);

  const [isBRTLotListDrawerRemovalVisible, setIsBRTLotListDrawerRemovalVisible] = useState(false);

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
            form.setFieldsValue({
              comment: resp.data[0]?.values?.comment,
              income_type: resp.data[0]?.values?.income_type,
              date: resp.data[0]?.values?.date
                ? dayjs(resp.data[0]?.values?.date.replace('T', ' '))
                : null,
            });
            setComment(resp.data[0]?.values?.comment);
            setIncomeType(resp.data[0]?.values?.income_type);
            setZavZtu(resp.data[0]?.values?.zav_ztu);
            if (resp.data.lots) {
              setLotSelectedData(resp.data);
              setLotSelectedCount(resp.data.length);
            }
            setIm70Containers(resp.data[0].DeclarationCntsString);
            setCwDrawerLoading(false);
            setIsApplicationRecordSelected(true);
          } else {
            console.log('Oops ztsCustomsWarehouseApplication no data!');
          }
        })
        .catch(() => console.log('Oops ztsCustomsWarehouseApplication errors!'));
      // setContainersState();
    } else {
      console.log('No selectedApplication: ', selectedApplication);
      console.log('setDrawerLoading');
      setLotsState();
      setCwDrawerLoading(false);
    }
  }, [requestData, requestDataCount]);

  function setLotsState() {
      setLotSelectedData([]);
      setLotSelectedDataCount(0);
      ztsLots({
        account_id: child_account.data.id,
        cnt_lookup_key: 'at_cw',
        method: 'GET',
        created_from: dateToGregorian(dayjs().year(2015).month(1).date(1).toDate()),
        created_to: dateToGregorian(dayjs().toDate()),
      })
        .then((resp) => {
          console.log('zbrtContainers resp: ', resp);
          const newData = resp.data.map((lot) => {
            lot.key = lot.LotID;
            return lot;
          })
          setAllLotsData(newData);
          setAllLotsDataCount(newData.length);
          const options = resp.data.map((lot) => {
            return { key: lot.LotID, value: lot.LotID, label: lot.Declaration }
          }).filter((lot) => lot.label !== undefined && lot.label !== '');
          console.log(options);
          setLotoptionsData(options);
        })
        .catch((e) => console.log('Oops errors! ', e));
    }

  const onBRTLotListDrawerRemovalClose = () => {
    setIsBRTLotListDrawerRemovalVisible(false);
  };

  const onFinish = (values) => {
    console.log('values: ', values);
    values.date = dayjs(values.date).format('YYYY-MM-DDTHH:mm:00');
    values.zav_ztu = zavZtu;
    let check = false;
    if (certCheckResult || isSigned) check = true;
    let DataBag = {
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
        setIncomeType(false);
        setZavZtu(false);
        setLotSelectedCount(0);
        setLotTableDisplay('none');
        setLotCardDisplay('block');
        setComment('');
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
        setIncomeType(false);
        setZavZtu(false);
        setLotSelectedCount(0);
        setLotTableDisplay('none');
        setComment('');
        onisCWDrawerVisible();
        SetAppListState();
      })
      .catch((error) => {
        console.log('Oops zbrtCustomsWarehouseApplication errors: ', error);
        message.error(`Unknown error`);
      });
  };

  const columns_lots = [
    {
      title: formatMessage({ id: 'zts.LotId', defaultMessage: 'LotID' }),
      key: 'LotID',
      align: 'center',
      render: (text, record) => <div>{record.LotID}</div>,
    },
    {
      title: formatMessage({ id: 'zts.Declaration', defaultMessage: 'Declaration' }),
      key: 'Declaration',
      align: 'center',
      render: (text, record) => <div>{record.Declaration}</div>,
    },
    {
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      key: 'Date',
      align: 'center',
      render: (text, record) => <div>{record.Date}</div>,
    },
  ];

  const selectLots = (value) => {
    const filtered = allLotsData.filter((lot) => lot.LotID === value);
    setLotSelectedData(filtered);
    setLotSelectedDataCount(filtered.length)
  }

  const rowSelection = {
    onChange: (selectedRowKeys, selectedRows) => {
      console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
      setSelectedLots(selectedRows);
    },
  //  getCheckboxProps: record => ({
  //  //  disabled: record.name === 'Disabled User', // Column configuration not to be checked
  //    name: record.LotID,
  //  }),
  };

  return (
    <Fragment>
      <Drawer
        title={
          <b style={{ color: settings.primaryColor }}>
            {selectedApplication?.id
              ? selectedApplication?.id
              : formatMessage({
                  id: 'core.customs_warehouse.add_new_request_removal',
                  defaultMessage: 'Add new request removal',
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
        <Flex vertical gap="middle">
          <Card hoverable className={styles.card} {...cardProps}>
            <Form
              form={form}
              name="horizontal_login"
              layout1="inline"
              onFinish={selectedApplication?.id ? onFinishUpdate : onFinish}
            >
              <>
                <Form.Item>
                  <Select
                    options={lotOptionsData}
                    onSelect={(e) => selectLots(e)}
                  />
                </Form.Item>
                  {lotSelectedDataCount > 0 ?
                    <Card
                      hoverable
                      className={styles.card}
                      {...cardProps}
                    >
                      <Table
                        rowSelection={{ type: 'checkbox', ...rowSelection }}
                        dataSource={lotSelectedData}
                        columns={columns_lots}
                        pagination={false}
                        size="small"
                      />
                    </Card>
                    :
                    <></>
                  }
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
                            disabled={ true ||
                              !form.isFieldsTouched(true) ||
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
                            disabled={ true || 
                              //  !form.isFieldsTouched(true) ||
                              form.getFieldsError().filter(({ errors }) => errors.length).length
                            }
                          >
                            {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                          </Button>
                        )}
                  </Form.Item>
              </>
            </Form>
          </Card>
          </Flex>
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
      {isBRTLotListDrawerRemovalVisible ? (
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
