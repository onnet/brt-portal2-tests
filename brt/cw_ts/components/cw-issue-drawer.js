import styles from '@/pages/brt-portal/brt/style.less';
import {
  ztsCustomsWarehouseApplication,
  ztsCustomsWarehouseApplications,
  ztsLots,
} from '@/pages/brt-portal/services/zts';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian } from '@/pages/brt-portal/utils/subroutine';
import {
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  InfoCircleOutlined,
  PlusCircleOutlined,
  SaveOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  DatePicker,
  Drawer,
  Flex,
  Form,
  Input,
  message,
  Popconfirm,
  Select,
  Table,
  Tooltip,
  Upload,
} from 'antd';
import dayjs from 'dayjs';
import { Fragment, useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import * as XLSX from 'xlsx';
import CWLogDrawer from './cw-log-drawer';

const CWIssueDrawer = ({
  requestData,
  isCWDrawerVisible,
  setIsCWDrawerVisible,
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
  const [articleOptions, setArticleOptions] = useState([]);
  const [kizEditing, setKizEditing] = useState([]);
  const [kizEditingFileName, setKizEditingFileName] = useState('');
  const [isBRTLotListDrawerRemovalVisible, setIsBRTLotListDrawerRemovalVisible] = useState(false);

  const [editingKey, setEditingKey] = useState('');
  const isEditing = (record) => record.key === editingKey;

  const { formatMessage } = useIntl();

  useEffect(() => {
    console.log('useEffect userSelectedLots: ', userSelectedLots, userSelectedLotsCount);
  }, [userSelectedLots, userSelectedLotsCount]);

  useEffect(() => {
    console.log('useEffect selectedApplication: ', selectedApplication, selectedApplicationCount);
    if (selectedApplication?.declaration) setLotsStateApplication(selectedApplication?.declaration);
  }, [setSelectedApplication, selectedApplicationCount]);

  useEffect(() => {
    console.log('useEffect lotSelectedData: ', lotSelectedData, lotSelectedDataCount);
  }, [lotSelectedData, lotSelectedDataCount]);

  useEffect(() => {
    console.log('useEffect allLotsData: ', allLotsData, allLotsDataCount);
  }, [allLotsData, allLotsDataCount]);

  useEffect(() => {
    console.log(
      'useEffect userSelectedGoodsKeys: ',
      userSelectedGoodsKeys,
      userSelectedGoodsKeysCount,
    );
    const localLots = { ...userSelectedLots };
    Object.keys(localLots).map((lot_key) => {
      if (Object.keys(localLots[lot_key]).length === 0) {
        delete localLots[lot_key];
      }
    });
    setUserSelectedLots(localLots);
    setUserSelectedLotsCount(userSelectedLotsCount + 1);
  }, [userSelectedGoodsKeys, userSelectedGoodsKeysCount]);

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
            const Good = new Object();
            if (resp.data[0].lots) {
              Object.keys(resp.data[0].lots).map((lot) => {
                Object.assign(Good, resp.data[0].lots[lot]);
              });
            }
            setUserSelectedGoodsKeys(Good);
            setUserSelectedGoodsKeysCount(Object.keys(Good).length);
            setDisabled(true);
            form.setFieldsValue({
              comment: resp.data[0]?.values?.comment,
              //      income_type: resp.data[0]?.values?.income_type,
              //      driver: resp.data[0]?.values?.driver,
              //      vehicle: resp.data[0]?.values?.vehicle,
              //      pd_processing_confirm: resp.data[0]?.values?.pd_processing_confirm,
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
        const Good = new Object();
        Object.keys(selectedApplication?.lots).map((lot) => {
          Object.assign(Good, selectedApplication?.lots[lot]);
        });
        setUserSelectedGoodsKeys(Good);
        setUserSelectedGoodsKeysCount(Object.keys(Good).length);
        setDisabled(true);
        form.setFieldsValue({
          comment: selectedApplication?.values?.comment,
          //    income_type: selectedApplication?.values?.income_type,
          //    driver: selectedApplication?.values?.driver,
          //    vehicle: selectedApplication?.values?.vehicle,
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
            rules={
              title === 'Article_tmp'
                ? [
                    {
                      required: true,
                      message: `Please Input ${title}!`,
                    },
                  ]
                : []
            }
          >
            {title === 'Article' ? <Select options={articleOptions} /> : inputNode}
          </Form.Item>
        ) : (
          children
        )}
      </td>
    );
  };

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
        if (lot.lotInfo.GoodsSum) {
          lot.GoodsSum = lot.lotInfo.GoodsSum;
        } else {
          lot.GoodsSum = [];
        }
      } else {
        lot.ReceiptType = '';
        lot.GoodsSum = [];
      }
      lot.Declaration = declaration;
      const goods = [];
      Object.keys(lot).map((good) => {
        if (lot[good] && lot[good].key) goods.push(lot[good]);
      });
      lot.Goods = goods;
      return lot;
    });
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
            if (selectedApplication?.id && selectedApplication?.lots[lot.LotID]) {
              good.key = Object.keys(selectedApplication?.lots[lot.LotID])[0];
            } else {
              const Rand = Math.random();
              good.key = good.Tovar + Rand;
            }
            return good;
          });
          lot.GoodsSum = lot.GoodsSum.map((goodsum, index) => {
            if (selectedApplication?.id && selectedApplication?.lots[lot.LotID]) {
              goodsum.key = Object.keys(selectedApplication?.lots[lot.LotID])[0];
            } else {
              const Rand = Math.random();
              goodsum.key = goodsum.Tovar + Rand;
            }
            return goodsum;
          });
          const articles = new Set();
          if (lot.GroupDescription) {
            lot.GroupDescription = lot.GroupDescription.map((gooddescr, index) => {
              if (selectedApplication?.id && selectedApplication?.lots[lot.LotID]) {
                gooddescr.key = Object.keys(selectedApplication?.lots[lot.LotID])[0];
              } else {
                //  const Rand = Math.random();
                gooddescr.key = index;
              }
              const article = gooddescr.GoodsGroupInformation?.GoodsMarking;
              if (article) articles.add(article);
              return gooddescr;
            });
            lot.articles = articles;
          }
          return lot;
        });
        setAllLotsData(newData);
        setAllLotsDataCount(newData.length);
        setAllLotsDataOriginal(newData);
        setAllLotsDataOriginalCount(newData.length);
        const options = resp.data
          .map((lot, index) => {
            return { key: index, value: lot.Declaration, label: lot.Declaration };
          })
          .filter((lot, index, self) => {
            return (
              self.findIndex((o) => o.value === lot.value) === index &&
              lot.label !== undefined &&
              lot.label !== ''
            );
          });
        setLotoptionsData(options);
        setLotsLoading(false);
      })
      .catch((e) => console.log('Oops errors! ', e));
  }

  const selectLots = (value, allLotsDataLocal) => {
    const filtered = allLotsDataLocal.filter((lot) => lot.Declaration === value);
    const addonsFiltered = filtered.map((lot) => {
      if (!lot.lotInfo) {
        lot.lotInfo = new Object();
      }
      if (!lot.lotInfo.Addons) {
        lot.lotInfo.Addons = [
          {
            key: `${lot.LotID}-0`,
            LotID: lot.LotID,
            tnved: '',
            gtin: '',
            article: '',
            kiz: [],
            ean13: '',
          },
        ];
      }
      return lot;
    });
    setSelectedDeclaration(value);
    setLotSelectedData(addonsFiltered);
    setLotSelectedDataCount(addonsFiltered.length);
    if (!requestData.id) {
      setUserSelectedLots({});
      setUserSelectedLotsCount(0);
      setUserSelectedGoodsKeys({});
      setUserSelectedGoodsKeysCount(0);
    }
  };

  const edit = (record) => {
    form_ex.setFieldsValue({
      tnved: record.tnved,
      gtin: record.gtin,
      article: record.article,
      kiz: record.kiz,
      ean13: record.ean13,
      ...record,
    });
    const lot = lotSelectedData.filter((lot) => record.LotID === lot.LotID);
    if (lot[0].articles) {
      const articles = [];
      lot[0].articles.forEach((article) => {
        articles.push({
          key: article,
          value: article,
        });
      });
      setArticleOptions(articles);
    }
    setEditingKey(record.key);
  };

  const cancel = () => {
    setEditingKey('');
    setKizEditing([]);
    setKizEditingFileName('');
    setArticleOptions([]);
  };

  const save = async (record) => {
    const key = record.key;
    //  const editedLot = lotSelectedData.filter(lot => lot.LotID === key);
    try {
      const row = await form_ex.validateFields();
      if (
        row.tnved != '' ||
        row.gtin != '' ||
        row.article != '' ||
        kizEditing.length > 0 ||
        row.ean13 != ''
      ) {
        const newData = [...lotSelectedData];
        const index = newData.findIndex((item) => record.LotID === item.LotID);
        if (index > -1) {
          //  const item = newData[index];
          row.key = key;
          row.LotID = record.LotID;
          row.kiz = kizEditing;
          delete row.comment;
          let indexAdv = newData[index].lotInfo.Addons.findIndex((item) => key === item.key);
          if (indexAdv < 0 && newData[index].lotInfo.Addons.length === 0) {
            indexAdv = 0;
          } else if (indexAdv < 0) {
            indexAdv = newData[index].lotInfo.Addons.length;
          }
          newData[index].lotInfo.Addons[indexAdv] = row;
          setLotSelectedData(newData);
          setLotSelectedDataCount(lotSelectedDataCount + 1);
          setEditingKey('');
        } else {
          console.log('Save Error: ', newData);
        }
        if (userSelectedLots[record.LotID]) {
          const localUserSelectedLots = { ...userSelectedLots };
          let index_adv = userSelectedLots[record.LotID].lotInfo.Addons.findIndex(
            (item) => key === item.key,
          );
          if (index_adv < 0 && userSelectedLots[record.LotID].lotInfo.Addons.length === 0)
            index_adv = 0;
          else if (index_adv < 0) index_adv = userSelectedLots[record.LotID].lotInfo.Addons.length;
          row.key = key;
          row.LotID = record.LotID;
          row.kiz = kizEditing;
          delete row.comment;
          localUserSelectedLots[record.LotID].lotInfo.Addons[index_adv] = row;
          setUserSelectedLots(localUserSelectedLots);
          setUserSelectedLotsCount(userSelectedLotsCount + 1);
        }
        setKizEditing([]);
        setKizEditingFileName('');
        setArticleOptions([]);
        add_addons_row(record);
      } else {
        message.warning(
          formatMessage({
            id: 'zts.NotFilledAnyFields',
            defaultMessage: 'You have not filled in any fields',
          }),
        );
      }
    } catch (errInfo) {
      console.log('Validate Failed:', errInfo);
    }
  };

  const saveFile = (LotID, data) => {
    try {
      const newData = [...lotSelectedData];
      const index = newData.findIndex((item) => LotID === item.LotID);
      if (index > -1) {
        //  const item = newData[index];
        newData[index].lotInfo.Addons = data;
        setLotSelectedData(newData);
        setLotSelectedDataCount(lotSelectedDataCount + 1);
        setEditingKey('');
      } else {
        console.log('Save Error: ', newData);
      }
      if (userSelectedLots[LotID]) {
        const localUserSelectedLots = { ...userSelectedLots };
        localUserSelectedLots[LotID].lotInfo.Addons = data;
        setUserSelectedLots(localUserSelectedLots);
        setUserSelectedLotsCount(userSelectedLotsCount + 1);
      }
    } catch (errInfo) {
      console.log('Validate Failed:', errInfo);
    }
  };

  const onFinish = (values) => {
    console.log('values: ', values);
    values.date = dayjs(values.date).format('YYYY-MM-DDTHH:mm:00');
    values.zav_ztu = zavZtu;
    values.comment = comment;
    //    let check = false;
    //    if (certCheckResult || isSigned) check = true;
    const checkedUserSelectedLots = { ...userSelectedLots };
    if (Object.keys(checkedUserSelectedLots).length > 0) {
      Object.keys(checkedUserSelectedLots).map((lot) => {
        const checkedAddons = [];
        const checkLot = checkedUserSelectedLots[lot];
        checkLot.lotInfo.Addons.map((addons) => {
          if (
            addons.tnved != '' ||
            addons.gtin != '' ||
            addons.article != '' ||
            addons.kiz != '' ||
            addons.ean13 != ''
          )
            checkedAddons.push(addons);
        });
        checkLot.lotInfo.Addons = checkedAddons;
        const goodsKeys = Object.keys(checkLot);
        goodsKeys.map((good, index) => {
          const newGood = new Object();
          if (index === 0) {
            let Count = 0;
            checkLot.lotInfo.GoodsSum.map((goodSum) => {
              Count += parseInt(goodSum.Count);
            });
            newGood.Addons = checkedAddons;
            newGood.Tovar = checkLot[good].Tovar;
            newGood.Code = checkLot[good].Code;
            newGood.LotID = checkLot[good].LotID;
            newGood.LotNumber = checkLot[good].LotNumber;
            newGood.Unit = checkLot[good].Unit;
            newGood.Count = Count.toString();
            userSelectedLots[lot][good] = newGood;
          } else if (good !== 'lotInfo') {
            delete userSelectedLots[lot][good];
          }
        });
      });
    }
    console.log('userSelectedLots: ', userSelectedLots);
    const DataBag = {
      values: values,
      lots: checkedUserSelectedLots,
      declaration: selectedDeclaration,
      declaration_pdf_file_name: uplPDFFile?.name,
      declaration_pdf_file_type: uplPDFFile?.type,
      declaration_pdf_file_base64: base64PDF,
      application_type: 'issue',
    };
    console.log('DataBag: ', DataBag);
    let account_id_check = kz_account?.data?.id;
    if (child_account?.data?.id !== undefined) {
      account_id_check = child_account?.data?.id;
    }
    setCwDrawerLoading(true);
    ztsCustomsWarehouseApplications({
      method: 'PUT',
      account_id: account_id_check,
      owner_id: kz_account?.data?.id,
      application_type: 'issue',
      data: DataBag,
    })
      .then(() => {
        message.info(`Application successfully sent.`);
        setCwDrawerLoading(false);
        form.resetFields();
        setIsCWDrawerVisible(false);
        //        setIncomeType(false);
        //        setZavZtu(false);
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
    const DataBag = {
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
        //      setIncomeType(false);
        //      setZavZtu(false);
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
        //      setZavZtu(false);
        setComment('');
        onisCWDrawerVisible();
        SetAppListState();
      })
      .catch((error) => {
        console.log('Oops zbrtCustomsWarehouseApplication errors: ', error);
        message.error(`Unknown error`);
      });
  };

  const add_addons_row = (record) => {
    const localLotSelected = lotSelectedData.filter((lot) => lot.LotID === record.LotID);
    console.log('localLotSelected: ', localLotSelected);
    if (
      localLotSelected.length > 0 &&
      localLotSelected[0].lotInfo &&
      localLotSelected[0].lotInfo.Addons
    ) {
      const filteredAdv = localLotSelected[0].lotInfo.Addons.filter(
        (item) =>
          item.tnved === '' &&
          item.gtin === '' &&
          item.article === '' &&
          item.kiz.length === 0 &&
          item.ean13 === '',
      );
      filteredAdv.map((item) => {
        const indexAdv = localLotSelected[0].lotInfo.Addons.findIndex(
          (lotItem) => lotItem.key === item.key,
        );
        localLotSelected[0].lotInfo.Addons.splice(indexAdv, 1);
      });

      const newRecord = new Object({
        key: `${record.LotID}-${localLotSelected[0].lotInfo.Addons.length}`,
        LotID: record.LotID,
        tnved: '',
        gtin: '',
        article: '',
        kiz: [],
        ean13: '',
      });
      localLotSelected[0].lotInfo.Addons.push(newRecord);
      edit(newRecord);
    }
    const index = lotSelectedData.findIndex((item) => record.LotID === item.LotID);
    const newLotSelectedData = [...lotSelectedData];
    newLotSelectedData[index] = localLotSelected[0];
    setLotSelectedData(newLotSelectedData);
    setLotSelectedDataCount(lotSelectedDataCount + 1);
  };

  const delete_addons_row = (record) => {
    const localLotSelected = lotSelectedData.filter((lot) => lot.LotID === record.LotID);
    if (
      localLotSelected.length > 0 &&
      localLotSelected[0].lotInfo &&
      localLotSelected[0].lotInfo.Addons
    ) {
      const index = localLotSelected[0].lotInfo.Addons.findIndex((item) => record.key === item.key);
      localLotSelected[0].lotInfo.Addons.splice(index, 1);
      localLotSelected[0].lotInfo.Addons.map((lot, index) => {
        lot.key = `${record.LotID}-${index}`;
      });
    }
    const index = lotSelectedData.findIndex((item) => record.LotID === item.LotID);
    const newLotSelectedData = [...lotSelectedData];
    newLotSelectedData[index] = localLotSelected[0];
    setLotSelectedData(newLotSelectedData);
    setLotSelectedDataCount(lotSelectedDataCount + 1);
    if (userSelectedLots[record.LotID]) {
      const localUserSelectedLots = { ...userSelectedLots };
      const index_adv = userSelectedLots[record.LotID].lotInfo.Addons.findIndex(
        (item) => record.key === item.key,
      );
      localUserSelectedLots[record.LotID].lotInfo.Addons.splice(index_adv, 1);
      setUserSelectedLots(localUserSelectedLots);
      setUserSelectedLotsCount(userSelectedLotsCount + 1);
    }
    setKizEditing([]);
    setKizEditingFileName('');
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
      hidden: selectedApplication.id ? true : false,
      render: (text, record) => {
        if (selectedApplication.id) {
          return (
            <Flex vertical>
              {record.GoodsSum.map((good) => {
                CountOrig ? (
                  <div>
                    `${good.Count} из ${good.CountOrig}`
                  </div>
                ) : (
                  <div>good.Count</div>
                );
              })}
            </Flex>
          );
        } else {
          const Count = 0;
          const CountOriginal = 0;
          if (record.GoodsSum) {
            return (
              <Flex vertical>
                {record.GoodsSum.map((good, index) => (
                  <Flex>
                    {/*  <Input defaultValue={good.Count} id={`${record.key}-${index}`} disabled /> */}
                    <Input
                      defaultValue={good.Count}
                      id={good.key}
                      disabled
                      style={{ width: good.Count.length + 4 + 'ch', minWidth: '7ch' }}
                    />
                    <EditOutlined
                      id={`${good.key}_${index}_edit`}
                      style={{ color: settings.primaryColor, marginLeft: '1em' }}
                      onClick={() => {
                        const Class = document.getElementById(good.key).className;
                        document.getElementById(good.key).disabled = false;
                        document.getElementById(good.key).className = Class.replace(
                          'ant-input-disabled',
                          '',
                        );
                        document.getElementById(`${good.key}_${index}_save`).style.display =
                          'inline-flex';
                        document.getElementById(`${good.key}_${index}_edit`).style.display = 'none';
                      }}
                    />
                    <SaveOutlined
                      id={`${good.key}_${index}_save`}
                      style={{ color: settings.primaryColor, marginLeft: '1em', display: 'none' }}
                      onClick={() => {
                        document.getElementById(`${good.key}_${index}_save`).style.display = 'none';
                        document.getElementById(`${good.key}_${index}_edit`).style.display =
                          'inline-flex';
                        const elementById = document.getElementById(good.key);
                        const Class = elementById.className;
                        elementById.disabled = true;
                        elementById.className = Class + ' ant-input-disabled';
                        const editedCount = elementById.value;
                        const editData = allLotsData
                          .filter((lot) => lot.key === record.key)[0]
                          .GoodsSum.filter((goodFilter) => goodFilter.key === good.key)[0];
                        const count = editData.Count;
                        if (parseFloat(count) > parseFloat(editedCount)) {
                          const brutto = editData.BruttoSum || '0';
                          const weightEd = parseFloat(brutto) / parseFloat(count);
                          const bruttoNew = parseFloat(editedCount) * weightEd;
                          editData.CountOrig = count;
                          editData.BruttoSumOrig = brutto;
                          editData.WeightEd = weightEd;
                          editData.Count = editedCount;
                          editData.BruttoSum = Math.round(bruttoNew).toString();
                          const GoodsSum = lotSelectedData.filter(
                            (lot) => lot.key === record.key,
                          )[0].GoodsSum;
                          const indexGoods = GoodsSum.findIndex(
                            (goodFilter) => goodFilter.key === good.key,
                          );
                          GoodsSum[indexGoods] = editData;
                          const localLotSelectedData = [...lotSelectedData];
                          const index = localLotSelectedData.findIndex(
                            (lot) => lot.key === record.key,
                          );
                          localLotSelectedData[index].GoodsSum = GoodsSum;
                          setLotSelectedData(localLotSelectedData);
                          setLotSelectedDataCount(lotSelectedDataCount + 1);
                          if (userSelectedLots[record.key]) {
                            const localUserSelectedLots = { ...userSelectedLots };
                            localUserSelectedLots[record.key].lotInfo.GoodsSum = GoodsSum;
                            setUserSelectedLots(localUserSelectedLots);
                            setUserSelectedLotsCount(userSelectedLotsCount + 1);
                          }
                        } else {
                          message.warning(
                            formatMessage({
                              id: 'zts.CountIncorrect',
                              defaultMessage: 'The quantity is incorrectly specified',
                            }),
                          );
                          elementById.value = good.Count;
                        }
                      }}
                    />
                  </Flex>
                ))}
              </Flex>
            );
          }
        }
      },
    },
    {
      title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' }),
      key: 'QuantityAll',
      align: 'center',
      render: (text, record) => {
        let Count = 0;
        let CountOrig = 0;
        //    record.Goods.map((good) => {
        //      if (good.Count) {
        //        Count = Count + parseInt(good.Count);
        //        CountOriginal = CountOriginal + parseInt(good.CountOriginal);
        //      }
        //    });
        if (Count === 0 && record.GoodsSum) {
          record.GoodsSum.map((good) => {
            if (good.Count) {
              Count = Count + parseFloat(good.Count);
            }
            if (good.CountOrig) {
              CountOrig = CountOrig + parseFloat(good.CountOrig);
            } else {
              CountOrig = CountOrig + parseFloat(good.Count);
            }
          });
        }
        return `${CountOrig > Count ? `${Count} из ${CountOrig}` : Count}
          ${
            record.GoodsSum.length > 0 && record.GoodsSum[0].Unit && record.GoodsSum[0].Unit != ''
              ? ' ' + record.GoodsSum[0].Unit
              : ''
          }`;
      },
    },
    {
      title: formatMessage({ id: 'core.GrossWeight', defaultMessage: 'GrossWeight' }),
      key: 'GrossWeightOr',
      align: 'center',
      render: (text, record) => {
        let brutto = 0.0;
        let bruttoSumOrig = 0.0;
        if (brutto === 0.0 && record.GoodsSum) {
          record.GoodsSum.map((good) => {
            if (good.BruttoSum) {
              brutto = brutto + parseFloat(good.BruttoSum);
            }
            if (good.BruttoSumOrig) {
              bruttoSumOrig = bruttoSumOrig + parseFloat(good.BruttoSumOrig);
            } else {
              bruttoSumOrig = bruttoSumOrig + parseFloat(good.BruttoSum);
            }
          });
        }
        return bruttoSumOrig > brutto ? `${brutto} из ${bruttoSumOrig}` : brutto;
      },
    },
  ];

  const columns_goods = [
    {
      title: formatMessage({ id: 'zts.Pallet', defaultMessage: 'Pallet' }),
      key: 'Pallet',
      align: 'center',
      render: (text, record) => <div>{record.Pallet}</div>,
      hide: true,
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
      render: (text, record) => (
        <Flex gap="middle">
          <Input defaultValue={record.Count} id={record.key} disabled />
          {record.CountOriginal ? ` из ${record.CountOriginal}` : ''}
          {record.Unit ? record.Unit : ''}
          {!disabled ? (
            <Flex>
              <EditOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  const Class = document.getElementById(record.key).className;
                  document.getElementById(record.key).disabled = false;
                  document.getElementById(record.key).className = Class.replace(
                    'ant-input-disabled',
                    '',
                  );
                }}
              />
              <SaveOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
                onClick={() => {
                  const elementById = document.getElementById(record.key);
                  const Class = elementById.className;
                  elementById.disabled = true;
                  elementById.className = Class + ' ant-input-disabled';
                  const currentLot = allLotsData.filter((lot) => lot.LotID === record.LotID);
                  const currentGoods = currentLot[0].Goods.filter(
                    (good) => good.key === record.key,
                  );
                  const currentCount = currentGoods[0].Count;
                  const currentBrutto = allLotsData
                    .filter((lot) => lot.LotID === record.LotID)[0]
                    .Goods.filter((good) => good.key === record.key)[0].Brutto;
                  let weight = 0.0;
                  if (parseFloat(currentBrutto) > 0 && parseFloat(currentCount) > 0) {
                    weight = parseFloat(currentBrutto) / parseFloat(currentCount);
                  }
                  const editedCount = elementById.value;
                  if (parseInt(currentCount) > parseInt(editedCount)) {
                    const allLotsDataLocal = [...allLotsData];
                    allLotsDataLocal.map((lot) => {
                      let goodsLocal = [];
                      if (lot.LotID === record.LotID) goodsLocal = lot.Goods;
                      goodsLocal.map((good) => {
                        if (good.key === record.key) {
                          good.Count = editedCount;
                          good.CountOriginal = currentCount;
                          if (!Number.isNaN(weight) && weight > 0) {
                            good.Brutto = (parseInt(editedCount) * weight).toString();
                            good.BruttoOriginal = currentBrutto;
                          } else {
                            good.Brutto = '0';
                            good.BruttoOriginal = currentBrutto;
                          }
                        }
                      });
                    });
                    setAllLotsData(allLotsDataLocal);
                    setAllLotsDataCount(allLotsDataCount + 1);
                  }
                  if (userSelectedLots[record.LotID])
                    console.log(
                      'Save userSelectedLots: ',
                      userSelectedLots[record.LotID][record.key],
                    );
                }}
              />
            </Flex>
          ) : (
            <></>
          )}
        </Flex>
      ),
    },
    {
      title: formatMessage({ id: 'core.GrossWeight', defaultMessage: 'GrossWeight' }),
      key: 'GrossWeight',
      align: 'center',
      render: (text, record) => (
        <div>
          {record.BruttoOriginal ? `${record.Brutto} из ${record.BruttoOriginal}` : record.Brutto}
        </div>
      ),
    },
  ];

  const readFile = (file, record) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const workbook = XLSX.read(e.target.result, { type: 'array' });
      // Обработка данных из workbook
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(worksheet);
      const dataArray = [];
      data.map((part, index) => {
        //  {TNVed: 1, GTIN: 2, Article: 3, KIZ: 4, EAN13: 5, …}
        const newRecord = new Object();
        part.TNVed ? (newRecord.tnved = part.TNVed.toString()) : (newRecord.tnved = '');
        part.GTIN ? (newRecord.gtin = part.GTIN.toString()) : (newRecord.gtin = '');
        newRecord.article = '';
        newRecord.kiz = [];
        part.EAN13 ? (newRecord.ean13 = part.EAN13.toString()) : (newRecord.ean13 = '');
        newRecord.key = `${record.LotID}-${index}`;
        newRecord.LotID = record.LotID;
        dataArray.push(newRecord);
      });
      saveFile(record.LotID, dataArray);
    };
    reader.readAsArrayBuffer(file);
  };

  const readFileKiz = (file, record) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const workbook = XLSX.read(e.target.result, { type: 'array' });
      // Обработка данных из workbook
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json(worksheet);
      console.log('KIZ: ', data);
      const kizs = data.map((kiz) => {
        return kiz.KIZ;
      });
      console.log('KIZ: ', kizs);
      console.log('KIZ File: ', file);
      setKizEditing(kizs);
      setKizEditingFileName(file.name);
      message.info(`File with KIZs successfully download.`);
      //  saveFile(record.LotID, dataArray);
    };
    reader.readAsArrayBuffer(file);
  };

  const expand_row = [
    {
      title: 'TNVed',
      dataIndex: 'tnved',
      editable: true,
      align: 'center',
      ellipsis: true,
    },
    {
      title: 'GTIN',
      dataIndex: 'gtin',
      editable: true,
      align: 'center',
      ellipsis: true,
    },
    {
      title: 'Article',
      dataIndex: 'article',
      editable: true,
      align: 'center',
      ellipsis: true,
    },
    {
      title: 'KIZ',
      dataIndex: 'kiz',
      align: 'center',
      editable: false,
      render: (_, record) =>
        record.kiz && Array.isArray(record.kiz) ? (
          <Flex vertical justify="center">
            {editingKey === record.key ? (
              <Flex gap="middle" justify="center">
                <Upload
                  id="addons_add"
                  style={{ maxWidth: 400 }}
                  showUploadList={false}
                  beforeUpload={(file) => {
                    if (file.type !== 'application/pdf') {
                      console.log('ItIS ', file.type);
                      readFileKiz(file, record);
                    } else {
                      console.log('ItIS not XLSX', file.type);
                      message.error(`${file.name} is not a PDF file`);
                      return Upload.LIST_IGNORE;
                    }
                  }}
                >
                  <UploadOutlined style={{ color: settings.primaryColor }} />
                </Upload>
                {kizEditingFileName}
              </Flex>
            ) : (
              <></>
            )}
            {record.kiz.length > 0 ? (
              <Tooltip title={`${record.kiz.join(', ')}`}>{`${record.kiz.join(', ')}`}</Tooltip>
            ) : (
              <></>
            )}
          </Flex>
        ) : (
          <></>
        ),
      ellipsis: true,
    },
    {
      title: 'EAN13',
      dataIndex: 'ean13',
      editable: true,
      align: 'center',
      ellipsis: true,
    },
    {
      title: '',
      dataIndex: 'operation',
      align: 'center',
      width: '120px',
      hidden: selectedApplication?.id,
      render: (_, record) => {
        const editable = isEditing(record);
        return (
          <Flex gap="small" justify="center">
            {editable ? (
              <Flex gap="small" justify="center">
                <SaveOutlined
                  style={{ color: settings.primaryColor }}
                  onClick={() => save(record)}
                />
                <CloseOutlined style={{ color: settings.primaryColor }} onClick={cancel} />
              </Flex>
            ) : (
              <EditOutlined
                style={{ color: settings.primaryColor }}
                disabled={editingKey !== ''}
                onClick={() => edit(record)}
              />
            )}
            {record.key.split('-')[record.key.split('-').length - 1] === '0' ? (
              <Flex gap="small" justify="center">
                <PlusCircleOutlined
                  style={{ color: settings.primaryColor }}
                  onClick={() => add_addons_row(record)}
                />
                <Upload
                  id="addons_add"
                  style={{ maxWidth: 400 }}
                  showUploadList={false}
                  beforeUpload={(file) => {
                    if (file.type !== 'application/pdf') {
                      console.log('ItIS ', file.type);
                      readFile(file, record);
                    } else {
                      console.log('ItIS not PDF', file.type);
                      message.error(`${file.name} is not a PDF file`);
                      return Upload.LIST_IGNORE;
                    }
                  }}
                >
                  <UploadOutlined style={{ color: settings.primaryColor }} />
                </Upload>
              </Flex>
            ) : (
              <DeleteOutlined
                style={{ color: settings.primaryColor }}
                onClick={() => delete_addons_row(record)}
              />
            )}
          </Flex>
        );
      },
    },
  ];

  const mergedColumns = expand_row.map((col) => {
    if (!col.editable) {
      return col;
    }
    return {
      ...col,
      onCell: (record) => ({
        record,
        inputType: col.dataIndex === 'age' ? 'number' : 'text', // Изменить в зависимости от типа значения
        dataIndex: col.dataIndex,
        title: col.title,
        editing: isEditing(record),
      }),
    };
  });

  return (
    <Fragment>
      <Drawer
        title={
          <b style={{ color: settings.primaryColor }}>
            {selectedApplication?.id
              ? selectedApplication?.id
              : formatMessage({
                  id: 'core.customs_warehouse.add_new_request_issue',
                  defaultMessage: 'Add new request issue',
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
                {/*            <PdfUploadBtn
                  uplPDFFile={uplPDFFile}
                  setUplPDFFile={setUplPDFFile}
                  setBase64PDF={setBase64PDF}
                  selectedApplication={selectedApplication}
                  btnName={'IM40'}
                /> */}
                <Form.Item
                  label={formatMessage({
                    id: 'zts.Declaration',
                    defaultMessage: 'Declaration',
                  })}
                >
                  {selectedApplication?.id ? (
                    <Input value={selectedApplication?.declaration} disabled={true} />
                  ) : (
                    <Select
                      showSearch
                      loading={lotsLoading}
                      disabled={disabled}
                      placeholder="Select a Declaration"
                      optionFilterProp="label"
                      //  onChange={onChange}
                      //  onSearch={onSearch}
                      options={lotOptionsData}
                      onSelect={(e) => selectLots(e, allLotsData)}
                    />
                  )}
                </Form.Item>
                {lotSelectedDataCount > 0 ? (
                  <Card hoverable className={styles.card} {...cardProps}>
                    <Table
                      rowSelection={{
                        getCheckboxProps: () => ({
                          disabled: selectedApplication?.id ? true : false,
                        }),
                        type: 'checkbox',
                        onSelect: (record, selected) => {
                          const localUserSelectedLots = { ...userSelectedLots };
                          const localUserSelectedGoodsKeys = { ...userSelectedGoodsKeys };
                          if (selected === true) {
                            const goodsObj = {};
                            record.Goods.map((good) => {
                              localUserSelectedGoodsKeys[good.key] = good;
                              goodsObj[good.key] = good;
                            });
                            console.log('Addons: ', record.lotInfo?.Addons);
                            goodsObj.lotInfo = {
                              ReceiptType: record.ReceiptType,
                              GoodsSum: record.GoodsSum,
                              Addons: record.lotInfo?.Addons,
                            };
                            localUserSelectedLots[record.LotID] = goodsObj;
                            setUserSelectedLots(localUserSelectedLots);
                            setUserSelectedLotsCount(userSelectedLotsCount + 1);
                            setUserSelectedGoodsKeys(localUserSelectedGoodsKeys);
                            setUserSelectedGoodsKeysCount(userSelectedGoodsKeysCount + 1);
                          } else {
                            delete localUserSelectedLots[record.LotID];
                            record.Goods.map((good) => {
                              delete localUserSelectedGoodsKeys[good.key];
                            });
                            setUserSelectedLots(localUserSelectedLots);
                            setUserSelectedLotsCount(userSelectedLotsCount + 1);
                            setUserSelectedGoodsKeys(localUserSelectedGoodsKeys);
                            setUserSelectedGoodsKeysCount(userSelectedGoodsKeysCount + 1);
                          }
                          console.log('userSelectedLots: ', userSelectedLots);
                          console.log('lotSelectedData', lotSelectedData);
                        },
                        onSelectAll: (selected, selectedRows, changeRows) => {
                          const localUserSelectedLots = { ...userSelectedLots };
                          const localUserSelectedGoodsKeys = { ...userSelectedGoodsKeys };
                          changeRows.map((record) => {
                            if (selected === true) {
                              const goodsObj = {};
                              record.Goods.map((good) => {
                                localUserSelectedGoodsKeys[good.key] = good;
                                goodsObj[good.key] = good;
                              });
                              console.log('Addons: ', record.lotInfo?.Addons);
                              goodsObj.lotInfo = {
                                ReceiptType: record.ReceiptType,
                                GoodsSum: record.GoodsSum,
                                Addons: record.lotInfo?.Addons,
                              };
                              localUserSelectedLots[record.LotID] = goodsObj;
                            } else {
                              delete localUserSelectedLots[record.LotID];
                              record.Goods.map((good) => {
                                delete localUserSelectedGoodsKeys[good.key];
                              });
                            }
                          });
                          setUserSelectedLots(localUserSelectedLots);
                          setUserSelectedLotsCount(userSelectedLotsCount + 1);
                          setUserSelectedGoodsKeys(localUserSelectedGoodsKeys);
                          setUserSelectedGoodsKeysCount(userSelectedGoodsKeysCount + 1);
                          console.log('userSelectedLots: ', userSelectedLots);
                          console.log('lotSelectedData', lotSelectedData);
                        },
                        selectedRowKeys: Object.keys(userSelectedLots),
                      }}
                      dataSource={lotSelectedData}
                      columns={columns_lots}
                      pagination={false}
                      size="small"
                      expandable={{
                        defaultExpandAllRows: selectedApplication?.id ? true : false,
                        expandedRowRender: (record) => (
                          <Flex vertical>
                            <Form form={form_ex} component={false}>
                              <Table
                                components={{
                                  body: { cell: EditableCell },
                                }}
                                bordered
                                dataSource={record.lotInfo?.Addons}
                                columns={mergedColumns}
                                pagination={false}
                                size="small"
                                rowClassName="editable-row"
                                style={{ marginLeft: 40 }}
                              />
                            </Form>
                          </Flex>
                        ),
                      }}
                    />
                  </Card>
                ) : (
                  <></>
                )}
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
                            Object.keys(userSelectedLots).length === 0 ||
                            form.getFieldsError().filter(({ errors }) => errors.length).length
                          }
                        >
                          {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                        </Button>
                      )
                    : () => {
                        const checkedUserSelectedLots = { ...userSelectedLots };
                        if (Object.keys(checkedUserSelectedLots).length > 0) {
                          Object.keys(checkedUserSelectedLots).map((lot) => {
                            const checkedAddons = [];
                            checkedUserSelectedLots[lot].lotInfo.Addons.map((addons) => {
                              if (
                                addons.tnved != '' ||
                                addons.gtin != '' ||
                                addons.article != '' ||
                                addons.kiz.length > 0 ||
                                addons.ean13 != ''
                              )
                                checkedAddons.push(addons);
                            });
                            checkedUserSelectedLots[lot].lotInfo.Addons = checkedAddons;
                          });
                        }
                        let checkAddonsData = false;
                        if (Object.keys(checkedUserSelectedLots).length > 0) {
                          Object.keys(checkedUserSelectedLots).map((lot) => {
                            if (
                              !checkedUserSelectedLots[lot].lotInfo ||
                              !checkedUserSelectedLots[lot].lotInfo.Addons ||
                              checkedUserSelectedLots[lot].lotInfo.Addons.length === 0 ||
                              (checkedUserSelectedLots[lot].lotInfo.Addons[0].tnved === '' &&
                                checkedUserSelectedLots[lot].lotInfo.Addons[0].gtin === '' &&
                                checkedUserSelectedLots[lot].lotInfo.Addons[0].article === '' &&
                                checkedUserSelectedLots[lot].lotInfo.Addons[0].kiz.length === 0 &&
                                checkedUserSelectedLots[lot].lotInfo.Addons[0].ean13 === '')
                            ) {
                              checkAddonsData = true;
                            }
                          });
                        }
                        return (
                          <Button
                            type="primary"
                            htmlType="submit"
                            disabled={
                              !form.isFieldsTouched(true) ||
                              Object.keys(checkedUserSelectedLots).length === 0 ||
                              !(uplPDFFile || selectedApplication) ||
                              checkAddonsData ||
                              form.getFieldsError().filter(({ errors }) => errors.length).length
                            }
                          >
                            {formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
                          </Button>
                        );
                      }}
                </Form.Item>
              </>
            </Form>
          </Card>
        </Flex>
      </Drawer>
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
}))(CWIssueDrawer);
