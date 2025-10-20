import { zbrtContainersFiltered } from '@/pages/brt-portal/services/zbrt';
import { cardProps, reactJsonProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import {
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  SaveOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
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
  Typography,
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
} from '../../services/zts';
import { ztsLots } from '../../services/zts';
import styles from '../style.less';
import BRTLotListDrawerRemoval from './BRTLotListDrawerRemoval';
import PdfUploadBtn from './pdf_upload_btn';
import CWLogDrawer from './CWLogDrawer';

const EditableCell = ({
  editing,
  dataIndex,
  title,
  inputType,
  record,
  index,
  children,
  ...restProps
}) => {
  const inputNode = inputType === 'number' ? <InputNumber /> : <Input />;
  return (
    <td {...restProps}>
      {editing ? (
        <Form.Item
          name={dataIndex}
          style={{ margin: 0 }}
          rules={[
            {
              required: true,
              message: `Please Input ${title}!`,
            },
          ]}
        >
          {inputNode}
        </Form.Item>
      ) : (
        children
      )}
    </td>
  );
};

const CWRemovalDrawer = ({
  requestData,
  isCWDrawerVisible,
  setIsCWDrawerVisible,
  ATW_Target_Options,
  ATW_Income_Options,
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

  const [form] = Form.useForm();
  const [form_ex] = Form.useForm();
  const [incomeType, setIncomeType] = useState(false);
  const [uplPDFFile, setUplPDFFile] = useState(false);
  const [base64PDF, setBase64PDF] = useState();
  const [zavZtu, setZavZtu] = useState('zav');
  const [comment, setComment] = useState('');
  const [allLotsData, setAllLotsData] = useState([]);
  const [allLotsDataCount, setAllLotsDataCount] = useState([]);
  const [allLotsDataOriginal, setAllLotsDataOriginal] = useState([]);
  const [allLotsDataOriginalCount, setAllLotsDataOriginalCount] = useState(0);
  const [selectedDeclaration, setSelectedDeclaration] = useState('');
  const [lotSelectedData, setLotSelectedData] = useState([]);
  const [lotSelectedDataCount, setLotSelectedDataCount] = useState(0);
  const [userSelectedLots, setUserSelectedLots] = useState({});
  const [userSelectedLotsCount, setUserSelectedLotsCount] = useState(0);
  const [userSelectedGoodsKeys, setUserSelectedGoodsKeys] = useState({});
  const [userSelectedGoodsKeysCount, setUserSelectedGoodsKeysCount] = useState(0);
  const [lotOptionsData, setLotoptionsData] = useState([]);
  const [disabled, setDisabled] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState({});
  const [selectedApplicationCount, setSelectedApplicationCount] = useState(0);
  const [cwDrawerLoading, setCwDrawerLoading] = useState(false);
  const [lotsLoading, setLotsLoading] = useState(false);
  const [isApplicationRecordSelected, setIsApplicationRecordSelected] = useState(false);

  const [isBRTLotListDrawerRemovalVisible, setIsBRTLotListDrawerRemovalVisible] = useState(false);

  const [editingKey, setEditingKey] = useState('');
  const isEditing = record => record.key === editingKey;
  const [data, setData] = useState([]);

  const { formatMessage } = useIntl();

  useEffect(() => {
  //  console.log('useEffect userSelectedLots: ', userSelectedLots, userSelectedLotsCount)
  }, [userSelectedLots, userSelectedLotsCount])

  useEffect(() => {
    console.log('useEffect selectedApplication: ', selectedApplication, selectedApplicationCount)
    if(selectedApplication?.declaration)
      setLotsStateApplication(selectedApplication?.declaration);
  }, [setSelectedApplication, selectedApplicationCount])

  useEffect(() => {
  //  console.log('useEffect lotSelectedData: ', lotSelectedData, lotSelectedDataCount);
}, [lotSelectedData, lotSelectedDataCount])

  useEffect(() => {
    console.log('useEffect allLotsData: ', allLotsData, allLotsDataCount);
}, [allLotsData, allLotsDataCount])

useEffect(() => {
    //  console.log('useEffect userSelectedGoodsKeys: ', userSelectedGoodsKeys, userSelectedGoodsKeysCount);
    let localLots = userSelectedLots;
    Object.keys(localLots).map((lot_key) => {
      if(Object.keys(localLots[lot_key]).length === 0 ){
        delete localLots[lot_key];
      }
    })
    setUserSelectedLots(localLots);
    setUserSelectedLotsCount(userSelectedLotsCount + 1);
  }, [userSelectedGoodsKeys, userSelectedGoodsKeysCount])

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
            setComment(resp.data[0]?.values?.comment);
            setIncomeType(resp.data[0]?.values?.income_type);
            setZavZtu(resp.data[0]?.values?.zav_ztu || 'zav');
            setSelectedApplication(resp.data[0]);
            setIsApplicationRecordSelected(true);
            setUserSelectedLots(resp.data[0].lots);
            setUserSelectedLotsCount(userSelectedLots + 1);
            let Good = new Object();
            if(resp.data[0].lots) {
              Object.keys(resp.data[0].lots).map((lot) => {
                Object.assign(Good, resp.data[0].lots[lot])
              })
            }
            setUserSelectedGoodsKeys(Good);
            setUserSelectedGoodsKeysCount(Object.keys(Good).length);
            setDisabled(true);
            form.setFieldsValue({
              comment: resp.data[0]?.values?.comment,
              income_type: resp.data[0]?.values?.income_type,
              driver: resp.data[0]?.values?.driver,
              vehicle: resp.data[0]?.values?.vehicle,
              pd_processing_confirm: resp.data[0]?.values?.pd_processing_confirm,
              date: resp.data[0]?.values?.date
              ? dayjs(resp.data[0]?.values?.date.replace('T', ' '))
              : null,
            });
            setSelectedApplicationCount(selectedApplicationCount + 1);
            setCwDrawerLoading(false);
          } else {
            console.log('Oops ztsCustomsWarehouseApplication no data!');
          }
        })
        .catch((e) => console.log('Oops ztsCustomsWarehouseApplication errors!', e));
      // setContainersState();
    } else if (isApplicationRecordSelected) {
      console.log('selectedApplication: ', selectedApplication);
      if (selectedApplication?.id) {
        setComment(selectedApplication?.values?.comment);
        setIncomeType(selectedApplication?.values?.income_type);
        setZavZtu(selectedApplication?.values?.zav_ztu || 'zav');
        setIsApplicationRecordSelected(true);
        setUserSelectedLots(selectedApplication?.lots);
        setUserSelectedLotsCount(userSelectedLots + 1);
        let Good = new Object();
        Object.keys(selectedApplication?.lots).map((lot) => {
          Object.assign(Good, selectedApplication?.lots[lot])
        })
        setUserSelectedGoodsKeys(Good);
        setUserSelectedGoodsKeysCount(Object.keys(Good).length);
        setDisabled(true);
        form.setFieldsValue({
          comment: selectedApplication?.values?.comment,
          income_type: selectedApplication?.values?.income_type,
          driver: selectedApplication?.values?.driver,
          vehicle: selectedApplication?.values?.vehicle,
          date: selectedApplication?.values?.date
            ? dayjs(selectedApplication?.values?.date.replace('T', ' '))
            : null,
        });
        setSelectedApplicationCount(selectedApplicationCount + 1);
      }
      setCwDrawerLoading(false);
    } else {
      console.log('setDrawerLoading');
      setLotsState();
      setCwDrawerLoading(false);
    }
  }, [requestData]);

    function setLotsStateApplication(declaration) {
      setLotSelectedData([]);
      setLotSelectedDataCount(0);
      setLotsLoading(true);
      console.log('zbrtContainers resp: ', selectedApplication?.lots);
        //  let lots = new Array();
      const newData = Object.keys(selectedApplication?.lots).map((lotKey) => {
        const lot = selectedApplication?.lots[lotKey];
        lot.key = lotKey;
        lot.LotID = lotKey;
        if (lot.lotInfo) {
          lot.ReceiptType = lot.lotInfo?.ReceiptType;
        } else {
          lot.ReceiptType = '';
        }
        lot.Declaration = declaration;
        let goods = new Array();
        Object.keys(lot).map((good) => {
          if (lot[good] && lot[good].key)
            goods.push(lot[good]);
        })
        lot.Goods = goods
        return lot;
      })
      setAllLotsData(newData);
      setAllLotsDataCount(allLotsDataCount + 1);
      const options = [{ key: 0, value: declaration, label: declaration }];
      setLotoptionsData(options);
      setLotsLoading(false);
      selectLots(declaration, newData);
    }

  function setLotsState() {
      setLotSelectedData([]);
      setLotSelectedDataCount(0);
      setLotsLoading(true);
      ztsLots({
        account_id: child_account?.data?.id || requestData.account_id,
        cnt_lookup_key: 'at_cw',
        method: 'GET',
        created_from: dateToGregorian(dayjs().year(2015).month(1).date(1).toDate()),
        created_to: dateToGregorian(dayjs().toDate()),
      })
        .then((resp) => {
          console.log('zbrtContainers resp: ', resp);
          const newData = resp.data.map((lot) => {
            lot.key = lot.LotID;
            lot.Goods = lot.Goods.map((good) => {
              if(selectedApplication?.id && selectedApplication?.lots[lot.LotID]) {
                good.key = Object.keys(selectedApplication?.lots[lot.LotID])[0];
              } else {
                const Rand = Math.random()
                good.key = good.Tovar + Rand;
              }
              return good;
            });
            return lot;
          })
          setAllLotsData(newData);
          setAllLotsDataCount(newData.length);
          setAllLotsDataOriginal(newData);
          setAllLotsDataOriginalCount(newData.length);
          const options = resp.data.map((lot, index) => {
            return { key: index, value: lot.Declaration, label: lot.Declaration }
          }).filter((lot, index, self) => {
            return self.findIndex(o => o.value === lot.value) === index
              && lot.label !== undefined && lot.label !== ''
          });
          setLotoptionsData(options);
          setLotsLoading(false);
        })
        .catch((e) => console.log('Oops errors! ', e));
    }

  const onBRTLotListDrawerRemovalClose = () => {
    setIsBRTLotListDrawerRemovalVisible(false);
  };

  const edit = record => {
    console.log("Edit record: ", record);
    form_ex.setFieldsValue({
      tnved: record.tnved,
      gtin: record.gtin,
      article: record.article,
      kiz: record.kiz,
      ean13: record.ean13,
      ...record });
    setEditingKey(record.key);
  };

  const cancel = () => {
    setEditingKey('');
  };
  const save = async record => {
    const key = record.key;
  //  const editedLot = lotSelectedData.filter(lot => lot.LotID === key);
    try {
      const row = await form_ex.validateFields();
      const newData = [...lotSelectedData];

      const index = newData.findIndex(item => key === item.LotID);
      if (index > -1) {
        const item = newData[index];
        row.key = key;
        delete row.comment;
        newData[index].lotInfo.Advanced = [row];
    //    setData(newData);
        setEditingKey('');
      } else {
        console.log("Save Error: ", newData)
      }
      if (userSelectedLots[key]) {
        userSelectedLots[key].lotInfo.Advanced = [row]
      }
    } catch (errInfo) {
      console.log('Validate Failed:', errInfo);
    }
    console.log("Save lotSelectedData: ", lotSelectedData);
  };

  const onFinish = (values) => {
    console.log('values: ', values);
    values.date = dayjs(values.date).format('YYYY-MM-DDTHH:mm:00');
    values.zav_ztu = zavZtu;
    values.comment = comment;
//    let check = false;
//    if (certCheckResult || isSigned) check = true;
    let DataBag = {
      values: values,
      lots: userSelectedLots,
      declaration: selectedDeclaration,
      declaration_pdf_file_name: uplPDFFile?.name,
      declaration_pdf_file_type: uplPDFFile?.type,
      declaration_pdf_file_base64: base64PDF,
      application_type: 'removal',
    };
    console.log('DataBag: ', DataBag);
    var account_id_check = kz_account?.data?.id;
    if (child_account?.data?.id !== undefined) {
      account_id_check = child_account?.data?.id;
    }
    setCwDrawerLoading(true);
    ztsCustomsWarehouseApplications({
      method: 'PUT',
      account_id: account_id_check,
      owner_id: kz_account?.data?.id,
      application_type: 'removal',
      data: DataBag,
    })
      .then(() => {
        message.info(`Application successfully sent.`);
        setCwDrawerLoading(false);
        form.resetFields();
        setIsCWDrawerVisible(false);
//        setIncomeType(false);
        setZavZtu(false);
        setLotSelectedDataCount(0);
//        setLotTableDisplay('none');
//        setLotCardDisplay('block');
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
    console.log('selectedApplication values: ', selectedApplication?.values);
    const new_values = { ...selectedApplication?.values, ...values };
    console.log('new_values: ', new_values);

    //  values.date = dayjs(values.date).format('YYYY-MM-DDTHH:mm:00');
    let DataBag = {
      values: new_values,
      account_id: selectedApplication?.account_id,
    };
    console.log('DataBag', DataBag);
    setCwDrawerLoading(true);
    ztsCustomsWarehouseApplication({
      method: 'POST',
      account_id: requestData.account_id,
      owner_id: kz_account?.data?.id,
      application_id: selectedApplication?.id,
      data: DataBag,
    })
      .then(() => {
        setCwDrawerLoading(false);
        message.info(`Application update successfully sent.`);
        form.resetFields();
        setIsCWDrawerVisible(false);
        setIncomeType(false);
        setZavZtu(false);
        setLotSelectedDataCount(0);
        setComment('');
        onisCWDrawerVisible();
        SetAppListState();
      })
      .catch((error) => {
        console.log('Oops zbrtCustomsWarehouseApplication errors: ', error);
        message.error(`Unknown error`);
      });
  };

  const onDelete = () => {
    console.log('Delete: ', selectedApplication?.id);
    setCwDrawerLoading(true);
    ztsCustomsWarehouseApplication({
      method: 'DELETE',
      account_id: requestData.account_id,
      owner_id: kz_account?.data?.id,
      application_id: selectedApplication?.id,
      //  data: DataBag,
    })
      .then(() => {
        setCwDrawerLoading(false);
        message.info(`Application delete successfully sent.`);
        form.resetFields();
        setIsCWDrawerVisible(false);
        setUplPDFFile(false);
        setBase64PDF();
        setLotSelectedDataCount(0);
        //      setFileSelected('none');
        setZavZtu(false);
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
      title: formatMessage({ id: 'core.Name', defaultMessage: 'Name' }),
      key: 'name',
      align: 'center',
      render: (text, record) => <div>{record.ReceiptType}</div>,
    },
    {
      title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
      key: 'Quantity',
      align: 'center',
      render: (text, record) => {
        let Count = 0
        let CountOriginal = 0
        record.Goods.map((good) => {
          if(good.Count) {
            Count = Count + parseInt(good.Count);
            CountOriginal = CountOriginal + parseInt(good.CountOriginal);
          }
        })
        if (Count === 0 && record.GoodsSum) {
          record.GoodsSum.map((good) => {
          if(good.Count) {
            Count = Count + parseFloat(good.Count);
          }
        })}
        return CountOriginal > Count ? `${Count} из ${CountOriginal}` : Count;
      },
    },
    {
      title: formatMessage({ id: 'core.GrossWeight', defaultMessage: 'GrossWeight' }),
      key: 'GrossWeight',
      align: 'center',
      render: (text, record) => {
        let brutto = 0.0;
        let bruttoOriginal = 0.0;
        record.Goods.map((good) => {
          if(good.Brutto) {
            brutto = brutto + parseFloat(good.Brutto);
            bruttoOriginal = bruttoOriginal + parseFloat(good.Original);
          }
        })
        if (brutto === 0.0 && record.GoodsSum) {
          record.GoodsSum.map((good) => {
          if(good.BruttoSum) {
            brutto = brutto + parseFloat(good.BruttoSum);
          }
        })}
        return bruttoOriginal > brutto ? `${brutto} из ${bruttoOriginal}` : brutto;
      },
    },
  ];

  const columns_goods = [
    {
      title: formatMessage({ id: 'zts.Pallet', defaultMessage: 'Pallet' }),
      key: 'Pallet',
      align: 'center',
      render: (text, record) => <div>{record.Pallet}</div>,
      hide: true
    },
    {
      title: formatMessage({ id: 'zts.Box', defaultMessage: 'Box' }),
      key: 'Box',
      align: 'center',
      render: (text, record) => <div>{record.Box || ''}</div>,
    },
    {
      title: formatMessage({ id: 'zts.Cell', defaultMessage: 'Cell' }),
      key: 'Cell',
      align: 'center',
      render: (text, record) => <div>{record.Box || ''}</div>,
    },
    {
      title: formatMessage({ id: 'zts.Zone', defaultMessage: 'Zone' }),
      key: 'Zone',
      align: 'center',
      render: (text, record) => <div>{record.Zone || ''}</div>,
    },
    {
      title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
      key: 'Quantity',
      align: 'center',
      render: (text, record) => 
        <Flex gap='middle'>
          <Input defaultValue={record.Count} id={record.key} disabled />
          {record.CountOriginal ? ` из ${record.CountOriginal}` : ''}
          {record.Unit ? record.Unit : ''}
          {!disabled ?
            <Flex>
              <EditOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  let Class = document.getElementById(record.key).className;
                  document.getElementById(record.key).disabled = false;
                  document.getElementById(record.key).className = Class.replace('ant-input-disabled', '');
                }}
              />  
              <SaveOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  const elementById = document.getElementById(record.key);
                  let Class = elementById.className;
                  elementById.disabled = true;
                  elementById.className = Class + ' ant-input-disabled';
                  const currentLot = allLotsData.filter((lot) => lot.LotID === record.LotID);
                  const currentGoods = currentLot[0].Goods.filter((good) => good.key === record.key)
                  const currentCount = currentGoods[0].Count;
                  const currentBrutto = allLotsData.filter((lot) => lot.LotID === record.LotID)[0].Goods.filter((good) => good.key === record.key)[0].Brutto;
                  let weight = 0.0;
                  if (parseFloat(currentBrutto) > 0 && parseFloat(currentCount) > 0) {
                    weight = parseFloat(currentBrutto) / parseFloat(currentCount);
                  }
                  const editedCount = elementById.value;
                  if (parseInt(currentCount) > parseInt(editedCount)) {
                    let allLotsDataLocal = allLotsData;
                    allLotsDataLocal.map((lot) => {
                      let goodsLocal = new Array();
                      if (lot.LotID === record.LotID)
                        goodsLocal = lot.Goods;
                        goodsLocal.map((good) => {
                          if (good.key === record.key) {
                            good.Count = editedCount;
                            good.CountOriginal = currentCount;
                            if (!Number.isNaN(weight) && weight > 0) {
                              good.Brutto = (parseInt(editedCount) * weight).toString();
                              good.BruttoOriginal = currentBrutto;
                            }
                          }
                        });
                    })
                    setAllLotsData(allLotsDataLocal);
                    setAllLotsDataCount(allLotsDataCount + 1);  

                  }
                  if (userSelectedLots[record.LotID]) 
                    console.log('Save userSelectedLots: ', userSelectedLots[record.LotID][record.key]);
                }}
              />
            </Flex>
            : <></>
          }
        </Flex>,
    },
    {
      title: formatMessage({ id: 'core.GrossWeight', defaultMessage: 'GrossWeight' }),
      key: 'GrossWeight',
      align: 'center',
      render: (text, record) =>
        <div>
          {record.BruttoOriginal ? `${record.Brutto} из ${record.BruttoOriginal}` : record.Brutto}
        </div>,
    },
  ];

  const expand_row = [
    {
      title: 'tnved',
      dataIndex: 'tnved',
      width: '25%',
      editable: true,
    },
    {
      title: 'gtin',
      dataIndex: 'gtin',
      width: '15%',
      editable: true,
    },
    {
      title: 'article',
      dataIndex: 'article',
      width: '40%',
      editable: true,
    },
    {
      title: 'kiz',
      dataIndex: 'kiz',
      width: '15%',
      editable: true,
    },
    {
      title: 'ean13',
      dataIndex: 'ean13',
      width: '40%',
      editable: true,
    },
    {
      title: 'operation',
      dataIndex: 'operation',
      hidden: selectedApplication?.id,
      render: (_, record) => {
        const editable = isEditing(record);
        return editable ? (
          <span>
            <SaveOutlined
              style={{ color: settings.primaryColor, marginLeft: '1em' }}
              onClick={() => save(record)} />
            <Popconfirm title="Sure to cancel?" onConfirm={cancel}>
              <CloseOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
              />
            </Popconfirm>
          </span>
        ) : (
          <EditOutlined
            style={{ color: settings.primaryColor, marginLeft: '1em' }}
            disabled={editingKey !== ''} onClick={() => edit(record)}
          />
        );
      },
    },
  ];

  const mergedColumns = expand_row.map(col => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: record => ({
        record,
        inputType: col.dataIndex === 'age' ? 'number' : 'text', // Изменить в зависимости от типа значения
        dataIndex: col.dataIndex,
        title: col.title,
        editing: isEditing(record),
      }),
    };
  });

  const selectLots = (value, allLotsDataLocal) => {
    const filtered = allLotsDataLocal.filter((lot) => lot.Declaration === value);
    const advancedFiltered = filtered.map((lot) => {
      if(!lot.lotInfo) {
        lot.lotInfo = new Object();
      }
      if(!lot.lotInfo.Advanced) {
        lot.lotInfo.Advanced = [{
          "key": lot.LotID,
          "tnved": "",
          "gtin": "",
          "article": "",
          "kiz": "",
          "ean13": ""
        }]
      }
      return lot;
    })
    setSelectedDeclaration(value);
    setLotSelectedData(advancedFiltered);
    setLotSelectedDataCount(advancedFiltered.length);
    if (!requestData.id) {
      setUserSelectedLots({});
      setUserSelectedLotsCount(0);
      setUserSelectedGoodsKeys({});
      setUserSelectedGoodsKeysCount(0)
    }
  }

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
          selectedApplication?.id ? (
            <Flex gap="middle">
              {/*disabled ? (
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
              )*/}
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
              {selectedApplication?.id ?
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
                : <></>
              }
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
              initialValues={{
                comment: selectedApplication?.values?.comment,
                income_type: selectedApplication?.values?.income_type,
                driver: selectedApplication?.values?.driver,
                vehicle: selectedApplication?.values?.vehicle,
                pd_processing_confirm: selectedApplication?.values?.pd_processing_confirm,
                date: selectedApplication?.values?.date
                  ? dayjs(selectedApplication?.values?.date.replace('T', ' '))
                  : null,
              }}
            >
              <>
                <PdfUploadBtn
                  uplPDFFile={uplPDFFile}
                  setUplPDFFile={setUplPDFFile}
                  setBase64PDF={setBase64PDF}
                  selectedApplication={selectedApplication}
                  btnName={'IM40'}
                />
                <Form.Item
                  label={formatMessage({
                    id: 'zts.Declaration',
                    defaultMessage: 'Declaration',
                  })}
                >
                  {selectedApplication?.id ? 
                    <Input
                      value={selectedApplication?.declaration}
                      disabled={true}
                    />      
                    :
                    <Select
                      showSearch
                      loading={lotsLoading}
                      disabled={disabled}
                      placeholder="Select a Declaration"
                      optionFilterProp="label"
                    //  onChange={onChange}
                    //  onSearch={onSearch}
                      options={lotOptionsData}
                    //  mode="tags"
                      onSelect={(e) => selectLots(e, allLotsData)}
                    />
                  }
                </Form.Item>
                  {lotSelectedDataCount > 0 ?
                    <Card
                      hoverable
                      className={styles.card}
                      {...cardProps}
                    >
                      <Table
                        rowSelection={{
                          getCheckboxProps: () => ({
                            disabled: selectedApplication?.id ? true : false,
                          }),
                          type: 'checkbox',
                          onSelect: (record, selected) => {
                            let localUserSelectedLots = userSelectedLots;
                            let localUserSelectedGoodsKeys = userSelectedGoodsKeys;
                            if(selected === true) {
                              let goodsObj = {};
                              record.Goods.map((good) => {
                                localUserSelectedGoodsKeys[good.key] = good;
                                goodsObj[good.key] = good;
                              })
                              goodsObj.lotInfo = {
                                "ReceiptType": record.ReceiptType,
                                "GoodsSum": record.GoodsSum,
                                "Advanced": record.lotInfo?.Advanced
                              }
                              localUserSelectedLots[record.LotID] = goodsObj;
                              setUserSelectedLots(localUserSelectedLots);
                              setUserSelectedLotsCount(userSelectedLotsCount + 1);
                              setUserSelectedGoodsKeys(localUserSelectedGoodsKeys);
                              setUserSelectedGoodsKeysCount(userSelectedGoodsKeysCount + 1)
                            } else {
                              delete localUserSelectedLots[record.LotID];
                              record.Goods.map((good) => {
                                delete localUserSelectedGoodsKeys[good.key];
                              })
                              setUserSelectedLots(localUserSelectedLots);
                              setUserSelectedLotsCount(userSelectedLotsCount + 1);
                              setUserSelectedGoodsKeys(localUserSelectedGoodsKeys);
                              setUserSelectedGoodsKeysCount(userSelectedGoodsKeysCount + 1)
                            }
                          //    setUserSelectedLots(selectedRows);
                            console.log('userSelectedLots: ', userSelectedLots);
                          },
                          onSelectAll: (selected, selectedRows, changeRows) => {
                            let localUserSelectedLots = userSelectedLots;
                            let localUserSelectedGoodsKeys = userSelectedGoodsKeys;
                            changeRows.map((record) => {
                              if(selected === true) {
                                let goodsObj = {};
                                record.Goods.map((good) => {
                                  localUserSelectedGoodsKeys[good.key] = good;
                                  goodsObj[good.key] = good;
                                })
                                goodsObj.lotInfo = {
                                  "ReceiptType": record.ReceiptType,
                                  "GoodsSum": record.GoodsSum,
                                  "Advanced": record.lotInfo.Advanced
                                }
                                localUserSelectedLots[record.LotID] = goodsObj;
                              } else {
                                delete localUserSelectedLots[record.LotID];
                                record.Goods.map((good) => {
                                  delete localUserSelectedGoodsKeys[good.key];
                                })
                              }
                              //    setUserSelectedLots(selectedRows);
                            });
                            setUserSelectedLots(localUserSelectedLots);
                            setUserSelectedLotsCount(userSelectedLotsCount + 1);
                            setUserSelectedGoodsKeys(localUserSelectedGoodsKeys);
                            setUserSelectedGoodsKeysCount(userSelectedGoodsKeysCount + 1)
                            console.log('userSelectedLots: ', userSelectedLots);
                          },
                          selectedRowKeys: Object.keys(userSelectedLots)
                        }}
                        dataSource={lotSelectedData}
                        columns={columns_lots}
                        pagination={false}
                        size="small"
                        expandable={{
                          defaultExpandAllRows: selectedApplication?.id ? true : false,
                          expandedRowRender: record =>
                            <Flex vertical>
                            {/*  <Form form={form_ex} component={false}>
                                <Table
                                  components={{
                                    body: { cell: EditableCell },
                                  }}
                                  bordered
                                  dataSource={record.lotInfo.Advanced}
                                  columns={mergedColumns}
                                  pagination={false}
                                  size="small"
                                  rowClassName="editable-row"
                                  style={{marginLeft: 40}}
                                />,
                              </Form> */}
                              <Table
                                rowSelection={{
                                  getCheckboxProps: () => ({
                                    disabled: selectedApplication?.id ? true : false,
                                  }),
                                  type: 'checkbox',
                                  onSelect: (record, selected) => {
                                    let localUserSelectedLots = userSelectedLots;
                                    let localUserSelectedGoodsKeys = userSelectedGoodsKeys;
                                    if(selected === true) {
                                      if(localUserSelectedLots[record.LotID] === undefined) {
                                        localUserSelectedLots[record.LotID] = {};
                                      }
                                      localUserSelectedLots[record.LotID][record.key] = record;
                                      const lotInfo = allLotsData.filter((lot) => lot.lotID = record.LotID);
                                      if (lotInfo.length > 0) {
                                        localUserSelectedLots[record.LotID].lotInfo = {
                                          "ReceiptType": lotInfo[0].ReceiptType,
                                          "GoodsSum": lotInfo[0].GoodsSum,
                                        }
                                        const lotFiltered = lotSelectedData.filter(lot => lot.LotID === record.LotID);
                                        if (lotFiltered.length > 0) {
                                          localUserSelectedLots[record.LotID].lotInfo.Advanced = lotFiltered[0].lotInfo.Advanced
                                        } 
                                      }
                                      localUserSelectedGoodsKeys[record.key] = record;
                                      setUserSelectedLots(localUserSelectedLots);
                                      setUserSelectedLotsCount(userSelectedLotsCount + 1);
                                      setUserSelectedGoodsKeys(localUserSelectedGoodsKeys);
                                      setUserSelectedGoodsKeysCount(userSelectedGoodsKeysCount + 1)
                                    } else {
                                      delete localUserSelectedLots[record.LotID][record.key];
                                      delete localUserSelectedGoodsKeys[record.key];
                                      setUserSelectedLots(localUserSelectedLots);
                                      setUserSelectedLotsCount(userSelectedLotsCount + 1);
                                      setUserSelectedGoodsKeys(localUserSelectedGoodsKeys);
                                      setUserSelectedGoodsKeysCount(userSelectedGoodsKeysCount + 1)
                                    }
                                  },
                                  onSelectAll: (selected, selectedRows, changeRows) => {
                                    let localUserSelectedLots = userSelectedLots;
                                    let localUserSelectedGoodsKeys = userSelectedGoodsKeys;
                                    if(selected === true) {
                                      if(localUserSelectedLots[record.LotID] === undefined) {
                                        localUserSelectedLots[record.LotID] = {};
                                      }
                                      const lotInfo = allLotsData.filter((lot) => lot.LotID === record.LotID);
                                      if (lotInfo.length > 0) {
                                        localUserSelectedLots[record.LotID].lotInfo = {
                                          "ReceiptType": lotInfo[0].ReceiptType,
                                          "GoodsSum": lotInfo[0].GoodsSum,
                                        }
                                        const lotFiltered = lotSelectedData.filter(lot => lot.LotID === record.LotID);
                                        if (lotFiltered.length > 0) {
                                          localUserSelectedLots[record.LotID].lotInfo.Advanced = lotFiltered[0].lotInfo.Advanced
                                        } 
                                      }
                                      changeRows.map((record) => {
                                        localUserSelectedLots[record.LotID][record.key] = record;
                                        localUserSelectedGoodsKeys[record.key] = record;
                                      })
                                    } else {
                                      changeRows.map((record) => {
                                        delete localUserSelectedLots[record.LotID][record.key];
                                        delete localUserSelectedGoodsKeys[record.key];
                                      })
                                    }
                                    setUserSelectedLots(localUserSelectedLots);
                                    setUserSelectedLotsCount(userSelectedLotsCount + 1);
                                    setUserSelectedGoodsKeys(localUserSelectedGoodsKeys);
                                    setUserSelectedGoodsKeysCount(userSelectedGoodsKeysCount + 1)
                                  },
                                  selectedRowKeys: Object.keys(userSelectedGoodsKeys)
                                }}
                                dataSource={record.Goods || []}
                                columns={columns_goods}
                                pagination={false}
                                style={{marginLeft: 40}}
                                size="small"
//                                expandable={{
//                                  expandedRowRender: record_ex =>
//                                    <Form form={form_ex} component={false}>
//                                      <Table
//                                        components={{
//                                          body: { cell: EditableCell },
//                                        }}
//                                        bordered
//                                        dataSource={record.advanced}
//                                        columns={mergedColumns}
//                                        pagination={false}
//                                        size="small"
//                                        rowClassName="editable-row"
//                                      />,
//                                    </Form>
//                          //  rowExpandable: record => record.name !== 'Not Expandable',
//                                }}
                              />
                            </Flex>
                        //  rowExpandable: record => record.name !== 'Not Expandable',
                        }}
                      />
                    </Card>
                    :
                    <></>
                  }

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
                {/*        <Button
                          disabled={disabled}
                          type="primary"
                          //    style={{ marginBottom: 20 }}
                          onClick={() => setZavZtu('ztu')}
                          hidden={selectedApplication?.id && zavZtu === 'zav'}
                        >
                          ЗТУ
                        </Button> */}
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
                              !form.isFieldsTouched(true) ||
                              userSelectedLotsCount === 0 ||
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
                              userSelectedLotsCount === 0 ||
                              !(uplPDFFile || selectedApplication) ||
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
}))(CWRemovalDrawer);
