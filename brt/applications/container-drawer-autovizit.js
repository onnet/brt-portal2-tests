import {
  zbrtAutovizitApplication,
  zbrtAutovizitApplications,
  zbrtContracts,
} from '@/pages/brt-portal/services/zbrt';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { DeleteOutlined, MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import {
  App,
  Button,
  Card,
  Checkbox,
  Col,
  Collapse,
  DatePicker,
  Drawer,
  Flex,
  Form,
  Input,
  Popconfirm,
  Radio,
  Row,
  Select,
  Tooltip,
} from 'antd';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import BRTCargoesDrawerAutovizit from '../cargoes/brt-cargoes-drawer-autovizit';
import BRTContainersDrawerAutovizit from '../containers/brt-containers-drawer-autovizit';
import AddContainerOrCargoes from './container-drawer-autovizit-add-cont-and-cargoes';

const ContainerDrawerAutovizitData = (props) => {
  console.log(props);
  const {
    settings,
    kz_account,
    //  selectedContainer,
    onDrawerAutovizitClose,
    isCntDrawerAutovizitVisible,
    child_account,
    selectedApplication,
    drawerLoading,
    setDrawerLoading,
    setUpdateData,
    brt_child_account,
  } = props;
  const [cntSelectedData, setCntSelectedData] = useState([]);
  const [cntSelectedIdsData, setCntSelectedIdsData] = useState([]);
  const [cntSelectedCount, setCntSelectedCount] = useState(0);
  const [cntSelectedLength, setCntSelectedLength] = useState(0);
  const [cntTableDisplay, setCntTableDisplay] = useState('none');
  const [cntCardDisplay, setCntCardDisplay] = useState('block');
  const [crgSelectedData, setCrgSelectedData] = useState([]);
  const [crgSelectedIdsData, setCrgSelectedIdsData] = useState([]);
  const [crgSelectedCount, setCrgSelectedCount] = useState();
  const [crgTableDisplay, setCrgTableDisplay] = useState('none');
  const [crgCardDisplay, setCrgCardDisplay] = useState('block');

  const { formatMessage } = useIntl();
  const { message } = App.useApp();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [comment, setComment] = useState('');
  const [autovizit, setAutovizit] = useState({});
  const [isBRTContainersDrawerAutovizitVisible, setIsBRTContainersDrawerAutovizitVisible] =
    useState(false);
  const [isBRTCargoesDrawerAutovizitVisible, setIsBRTCargoesDrawerAutovizitVisible] =
    useState(false);
  const [isApplicationRecordSelected, setIsApplicationRecordSelected] = useState(false);
  const [applicationState, setApplicationState] = useState('');
  const [timeSlotDate, setTimeSlotDate] = useState('');
  const [vizitDatetime, setVizitDatetime] = useState('');
  const [timeSlotSelectedStart, setTimeSlotSelectedStart] = useState('');
  const [timeSlotSelectedEnd, setTimeSlotSelectedEnd] = useState('');
  const [vizitId, setVizitId] = useState('');
  const [personalDataCheck, setPersonalDataCheck] = useState(false);
  const [contracts, setContracts] = useState([]);
  const [contractOptions, setContractOptions] = useState([]);
  const [contractOptionsDisabled, setContractOptionsDisabled] = useState(true);
  const [step2Show, setStepShow] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [editButtonOn, setEditButtonOn] = useState(false);
  const [vizitType, setVizitType] = useState('export');
  const [noNumberedContainer, setNoNumberedContainer] = useState(false);
  const [noNumbered2Btn, setNoNumbered2Btn] = useState(false);
  const [import2Btn, setImport2Btn] = useState(false);
  const [noNumbered2, setNoNumbered2] = useState(false);
  const [import2, setImport2] = useState(false);
  const [noNumberedCntType1, setNoNumberedCntType1] = useState('not_selected');
  const [noNumberedCntType2, setNoNumberedCntType2] = useState('not_selected');
  const [editing, setEditing] = useState(false);

  const [formAutoVizit] = Form.useForm();
  dayjs.extend(utc);
  dayjs.extend(timezone);
  dayjs.extend(duration);
  /*
1. Запрос -клиент создает, нажимает сохранить
2. Менеджер видит новую заявку, проверяет и подтверждает стоимость перевозки ('request')
3. В работе – заявка направлена клиенту на подтверждение стоимости перевозки.
4. Подтверждена – менеджер ищет перевозчика и вносит данные на водителя (или предлагает другую дату , меняет дату доставки и вносит данные на водителя)
5. Выполняется- данные на водителя появляются в таблице клиента, далее в ходе выполнения при необходимости менеджер дополняет данными о простое и доп. Адресе стоимость перевозки пересчитывается и направляется клиенту на согласование (в течении дня, данные водителя могут манятся после подтверждения заявки)
6. Выполнена- подтверждено клиентом факт перевозки и доп. расходы
7. Закрыта – выставлены и оплачены счета на перевозку, акты сдачи и ТН предоставлены.
8. Отменена заказчиком- если после 15 часов этого дня клиент отменяет заявку, ему прилетает 23.р(сумма условна , может быть другая)
9. На доработке
*/
  const stateList = ['in_work', 'commited', 'processing', 'success', 'closed', 'canceled'];

  console.log('selectedApplication: ', selectedApplication);
  console.log('cntSelectedData: ', cntSelectedData);
  console.log('crgSelectedData: ', crgSelectedData);

  useEffect(() => {
    console.log('useEffect cntSelectedCount: ', cntSelectedCount);
    // setContainersState();
    console.log(cntSelectedData);
    console.log(crgSelectedData);
  }, [cntSelectedCount, crgSelectedCount]);

  useEffect(() => {
    console.log('useEffect point change');
  }, [isApplicationRecordSelected]);

  useEffect(() => {
    console.log('useEffect setDrawerLoading');
  }, [drawerLoading]);

  useEffect(() => {
    console.log('useEffext selectedApplication: ', selectedApplication);
    console.log('useEffext isApplicationRecordSelected: ', isApplicationRecordSelected);
    //  setDataSourceLoading(true);
    if (
      selectedApplication?.account_id !== undefined &&
      selectedApplication?.id !== undefined &&
      !isApplicationRecordSelected
    ) {
      setDrawerLoading(true);
      zbrtAutovizitApplication({
        account_id: selectedApplication.account_id,
        method: 'GET',
        application_id: selectedApplication.id,
      })
        .then((resp) => {
          console.log('zbrtAutovizitApplication resp: ', resp);
          if (Array.isArray(resp.data?.containers)) {
            const newCont = resp.data?.containers.map((x, index) => {
              x.key = x.cnt_id;
              return x;
            });
            const newContIds = resp.data?.containers.map((x, index) => {
              return 'cnt-' + x.cnt_id;
            });
            setCntSelectedData(newCont);
            setCntSelectedIdsData(newContIds);
          }
          if (Array.isArray(resp.data?.cargoes)) {
            const newCarg = resp.data?.cargoes.map((x, index) => {
              x.key = x.cnt_id;
              return x;
            });
            const newCargIds = resp.data?.cargoes.map((x, index) => {
              return 'crg-' + x.cnt_id;
            });
            setCrgSelectedData(newCarg);
            setCrgSelectedIdsData(newCargIds);
          }
          if (resp.data?.cargoes && resp.data?.cargoes.length > 0) {
            setCrgTableDisplay('block');
            setCntCardDisplay('none');
          }
          if (resp.data?.containers && resp.data?.containers.length > 0) {
            setCrgCardDisplay('none');
            setCntTableDisplay('block');
          }
          if (resp.data?.nonumbered_containers && resp.data?.nonumbered_containers.length > 0) {
            setNoNumberedContainer(true);
            //  noNumbered2Btn(true);
            if (resp.data?.nonumbered_containers.length > 1) {
              setNoNumbered2(true);
            }
          }
          //          formItems.setFieldsValue({
          //            truckWeight: resp.data?.all_data?.truckWeight,
          //          });
          setApplicationState(resp.data?.application_state);
          //    console.log(formAutoVizit);
          let CompanyContract = '';
          let CompanyContractName = '';
          try {
            const doc_json = JSON.parse(selectedApplication.request_data?.values?.company_contract);
            CompanyContract = JSON.stringify(doc_json);
            CompanyContractName = doc_json.name;
            setContractOptions({
              value: CompanyContract,
              //    value: element.name,
              label: doc_json.name,
              key: 0,
            });
          } catch (e) {
            console.log('CompanyContract Parse Error: ', e);
          }
          const offset = (new Date().getTimezoneOffset() / 60) * -1;
          const slotDate = dayjs(gregorianToDate(selectedApplication.timeSlotDate)).subtract(
            dayjs.duration({ hour: offset - 3 }),
          );
          setTimeSlotDate(selectedApplication.timeSlotDate);
          setVizitDatetime(
            selectedApplication.vizitDatetime,
            //  dateToGregorian(date.add(dayjs.duration({ hour: offset - 3 })).toDate()),
          );
          setTimeSlotSelectedStart(
            slotDate
              //    .add(dayjs.duration({ hour: offset - 3 }))
              .format('DD.MM.YYYY 08:00'),
          );
          setTimeSlotSelectedEnd(
            slotDate.add(dayjs.duration({ hour: 24 })).format('DD.MM.YYYY 08:00'),
          );
          setVizitType(selectedApplication.request_data?.values.company_vizit_type);
          formAutoVizit.setFieldsValue({
            ['company_name']: selectedApplication.stakeholder_name,
            ['company_vizit_type']: selectedApplication.request_data?.values.company_vizit_type,
            ['vizit_id']: selectedApplication.id,
            ['company_contract']: CompanyContractName,
            ['driver_doc_number']: selectedApplication.request_data?.values?.driver_doc_number,
            ['driver_doc_type']: selectedApplication.request_data?.values?.driver_doc_type,
            ['driver_family']: selectedApplication.request_data?.values?.driver_family,
            ['driver_name']: selectedApplication.request_data?.values?.driver_name,
            ['personal_data_confirm']:
              selectedApplication.request_data?.values?.personal_data_confirm,
            ['truck']: selectedApplication.request_data?.values?.truck,
            ['trailer']: selectedApplication.request_data?.values?.trailer,
            ['vizit_datetime']: Number.isInteger(selectedApplication.vizitDatetime)
              ? dayjs(gregorianToDate(selectedApplication.vizitDatetime))
                  //     .subtract(dayjs.duration({ hour: offset - 3 }))
                  .tz('Europe/Moscow')
              : dayjs(selectedApplication.vizitDatetime),
          });
          if (selectedApplication.dis_containers && selectedApplication.dis_containers.length > 0) {
            selectedApplication.dis_containers.map((x, index) => {
              const index1 = index + 1;
              formAutoVizit.setFieldsValue({
                ['dis_cnt_name_' + index1]: selectedApplication.dis_containers[index]?.dis_cnt_name,
                ['dis_forwarder_name_' + index1]:
                  selectedApplication.dis_containers[index]?.dis_forwarder_name,
                ['dis_cnt_type_' + index1]: selectedApplication.dis_containers[index]?.dis_cnt_type,
                ['dis_cnt_length_' + index1]:
                  selectedApplication.dis_containers[index]?.dis_cnt_length,
                ['dis_is_empty_' + index1]: selectedApplication.dis_containers[index]?.dis_is_empty,
                ['dis_tare_weight_' + index1]:
                  selectedApplication.dis_containers[index]?.dis_tare_weight,
                ['dis_net_weight_' + index1]:
                  selectedApplication.dis_containers[index]?.dis_net_weight,
                ['dis_gross_weight_' + index1]:
                  selectedApplication.dis_containers[index]?.dis_gross_weight,
              });
            });
          }
          if (
            selectedApplication.nonumbered_containers &&
            selectedApplication.nonumbered_containers.length > 0
          ) {
            selectedApplication.nonumbered_containers.map((x, index) => {
              if (index === 0)
                setNoNumberedCntType1(
                  selectedApplication.nonumbered_containers[index]?.nonumbered_cnt_type,
                );
              if (index === 1)
                setNoNumberedCntType2(
                  selectedApplication.nonumbered_containers[index]?.nonumbered_cnt_type,
                );
              const index1 = index + 1;
              formAutoVizit.setFieldsValue({
                ['nonumbered_cnt_type_' + index1]:
                  selectedApplication.nonumbered_containers[index]?.nonumbered_cnt_type,
                ['nonumbered_cnt_length_' + index1]:
                  selectedApplication.nonumbered_containers[index]?.nonumbered_cnt_length,
              });
            });
          }
          //    formItems.resetFields();
          setIsApplicationRecordSelected(true);
          console.log('setDrawerLoading');
          setDisabled(true);
          setDrawerLoading(false);
          console.log(formAutoVizit);
        })
        .catch((e) => {
          console.log('Oops zbrtAutovizitApplications errors!', e);
          setDrawerLoading(false);
        });
      // setContainersState();
    } else if (selectedApplication === false) {
      console.log('No selectedApplication: ', selectedApplication);
      console.log('setDrawerLoading');
      setDrawerLoading(false);
    } else if (selectedApplication === undefined) {
      console.log('selectedApplication: ', selectedApplication);
      console.log('setDrawerLoading');
      setDrawerLoading(false);
    }
  }, [selectedApplication]);

  useEffect(() => {
    let isSubscribed = true;
    if (!setApplicationState.id) {
      get_contracts(isSubscribed);
    }
    return () => {
      isSubscribed = false;
    };
  }, [child_account]);

  const get_contracts = (isSubscribed) => {
    if (_.get(child_account, 'data')) {
      setContractOptionsDisabled(true);
      zbrtContracts({
        account_id: child_account.data.id,
        method: 'GET',
      })
        .then((resp) => {
          if (isSubscribed) {
            setContracts(resp);
            console.log(
              `zbrtContracts child_account.data.id: ${child_account.data.id} resp: `,
              resp,
            );
            if (resp.data.length > 0) {
              const tmpContractOptions = [];
              resp.data?.forEach((element, index) => {
                tmpContractOptions.push({
                  value: JSON.stringify({ id: element.id, name: element.name }),
                  //    value: element.name,
                  label: element.name,
                  key: index,
                });
              });
              setContractOptions(tmpContractOptions);
            }
            if (resp.data.length === 1) {
              formAutoVizit.setFieldValue(
                'company_contract',
                JSON.stringify({ id: resp.data[0].id, name: resp.data[0].name }),
              );
            }
            setContractOptionsDisabled(false);
          }
        })
        .catch((e) => console.log('Oops errors: ', e));
    }
  };

  const truckNumberTranslit = (word) => {
    let answer = '';
    const truckNumberConverter = {
      А: 'A',
      В: 'B',
      Е: 'E',
      К: 'K',
      М: 'M',
      Н: 'H',
      О: 'O',
      Р: 'P',
      С: 'C',
      Т: 'T',
      У: 'Y',
      Х: 'X',
      а: 'A',
      в: 'B',
      е: 'E',
      к: 'K',
      м: 'M',
      н: 'H',
      о: 'O',
      р: 'P',
      с: 'C',
      т: 'T',
      у: 'Y',
      х: 'X',
      r: '',
      u: '',
      s: '',
    };
    /*  var converter = {
      'а': 'a',    'б': 'b',    'в': 'v',    'г': 'g',    'д': 'd',
      'е': 'e',    'ё': 'e',    'ж': 'zh',   'з': 'z',    'и': 'i',
      'й': 'y',    'к': 'k',    'л': 'l',    'м': 'm',    'н': 'n',
      'о': 'o',    'п': 'p',    'р': 'r',    'с': 's',    'т': 't',
      'у': 'u',    'ф': 'f',    'х': 'h',    'ц': 'c',    'ч': 'ch',
      'ш': 'sh',   'щ': 'sch',  'ь': '',     'ы': 'y',    'ъ': '',
      'э': 'e',    'ю': 'yu',   'я': 'ya',

      'А': 'A',    'Б': 'B',    'В': 'V',    'Г': 'G',    'Д': 'D',
      'Е': 'E',    'Ё': 'E',    'Ж': 'Zh',   'З': 'Z',    'И': 'I',
      'Й': 'Y',    'К': 'K',    'Л': 'L',    'М': 'M',    'Н': 'N',
      'О': 'O',    'П': 'P',    'Р': 'R',    'С': 'S',    'Т': 'T',
      'У': 'U',    'Ф': 'F',    'Х': 'H',    'Ц': 'C',    'Ч': 'Ch',
      'Ш': 'Sh',   'Щ': 'Sch',  'Ь': '',     'Ы': 'Y',    'Ъ': '',
      'Э': 'E',    'Ю': 'Yu',   'Я': 'Ya'
    }; */

    for (let i = 0; i < word.length; ++i) {
      if (truckNumberConverter[word[i]] == undefined) {
        answer += word[i];
      } else {
        answer += truckNumberConverter[word[i]];
      }
    }

    return answer;
  };

  const onBRTContainersDrawerAutovizitClose = () => {
    setIsBRTContainersDrawerAutovizitVisible(false);
  };
  const onBRTCargoesDrawerAutovizitClose = () => {
    setIsBRTCargoesDrawerAutovizitVisible(false);
  };

  const drawerOnClose = () => {
    if (formAutoVizit !== null) formAutoVizit.resetFields();
    console.log('drawerOnClose', formAutoVizit);
    onDrawerAutovizitClose();
    setCntSelectedData([]);
    setCrgSelectedData([]);
    setCntSelectedIdsData([]);
    setCrgSelectedIdsData([]);
    setCntTableDisplay('none');
    setCrgTableDisplay('none');
    setCrgCardDisplay('block');
    setCntCardDisplay('block');
    setCntSelectedLength(0);
    setIsApplicationRecordSelected(false);
    setApplicationState('');
    setTimeSlotDate('');
    setVizitDatetime('');
    setTimeSlotSelectedStart('');
    setTimeSlotSelectedEnd('');
    setVizitId('');
    setPersonalDataCheck(false);
    setContracts([]);
    setContractOptions([]);
    setContractOptionsDisabled(true);
    setStepShow(true);
    setDrawerLoading(true);
    setApplicationState('');
    setDisabled(false);
    setNoNumberedContainer(false);
    setNoNumbered2(false);
    setNoNumbered2Btn(false);
    setImport2(false);
    setImport2Btn(false);
    console.log('drawerOnClose');
  };

  const onCntSelect = (e) => {
    console.log('Container: ', e);
    const data = {
      container: e.container,
      name: e.container.cnt_name,
      cnt_name: e.container.cnt_name,
      id: e.id,
      key: e.id,
      weight: e.container.brutto_weight,
      length: e.container.cnt_length,
      cnt_length: e.container.cnt_length,
      created: e.created,
      discharge_event_timestamp: e.container.discharge_event_timestamp,
    };
    let cntLengthSum = parseInt(e.container.cnt_length);
    cntSelectedData.map((x) => {
      cntLengthSum += parseInt(x.length);
    });
    console.log('cntLengthSum: ', cntLengthSum);
    if (cntLengthSum <= 40) {
      const container = cntSelectedData;
      const containerIds = cntSelectedIdsData;
      container.push(data);
      containerIds.push(e.id);
      setCntSelectedData(container);
      setCntSelectedIdsData(containerIds);
      setCntSelectedCount(cntSelectedCount + 1);
      setCntSelectedLength(cntLengthSum);
      if (container.length > 0) {
        setCntTableDisplay('block');
        setCrgCardDisplay('none');
      }
    } else {
      message.warning(
        formatMessage({
          id: 'core.Autovizit.ContainerLengthMore',
          defaultMessage: 'Container Length is 40" more',
        }) + '!',
      );
    }
  };

  const onCntUnSelect = (e) => {
    const filtered = cntSelectedData.filter((item) => item.id !== e.id);
    setCntSelectedData(filtered);
    setCntSelectedCount(cntSelectedCount + 1);
    let cntLengthSum = 0;
    filtered.map((x) => {
      cntLengthSum += parseInt(x.length);
    });
    console.log('cntLengthSum: ', cntLengthSum);
    setCntSelectedLength(cntLengthSum);
    if (filtered.length === 0) {
      setCntTableDisplay('none');
      setCrgTableDisplay('none');
      setCrgCardDisplay('block');
    }
  };

  const onCrgSelect = (e) => {
    console.log(e);
    const data = {
      name: e.container.cnt_name,
      id: e.id,
      key: e.id,
      weight: e.container.brutto_weight,
      length: e.container.cnt_length,
      created: e.created,
      discharge_event_timestamp: e.container.discharge_event_timestamp,
    };
    const cargo = crgSelectedData;
    const cargoIds = crgSelectedIdsData;
    cargo.push(data);
    cargoIds.push(e.id);
    setCrgSelectedData(cargo);
    setCrgSelectedIdsData(cargoIds);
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

  /*  const onStep1Save = () => {
    const getVizitId = 'WD1234567';
    setVizitId(getVizitId); // Получаем в ответ от запроса в ТОС????
    formAutoVizit.setFieldValue('vizit_id', getVizitId);
    setStepShow(true);
    console.log('onStep1Save');
  }; */

  const onApplicationSave = (values) => {
    console.log(values);
    formAutoVizit.validateFields().then((a) => {
      if (
        values.company_vizit_type !== 'import' &&
        cntSelectedIdsData.length === 0 &&
        crgSelectedIdsData.length === 0 &&
        !noNumberedContainer
      ) {
        message.warning(
          formatMessage({
            id: 'core.Autovizit.SelectContainer',
            defaultMessage: 'Select Container or Cargo',
          }) + '!',
        );
        return;
      }
      setDrawerLoading(true);
      const dis_containers = [];
      if (values.dis_cnt_name_1 !== '' && values.dis_cnt_name_1 !== undefined) {
        let dis_gross_weight = 0.0;
        if (values.dis_gross_weight_1 === '' || values.dis_gross_weight_1 === undefined) {
          dis_gross_weight =
            parseFloat(values.dis_tare_weight_1) + parseFloat(values.dis_net_weight_1);
        }
        dis_containers.push({
          dis_cnt_name: values.dis_cnt_name_1,
          dis_forwarder_name: values.dis_forwarder_name_1,
          dis_cnt_type: values.dis_cnt_type_1,
          dis_cnt_length: values.dis_cnt_length_1,
          dis_is_empty: values.dis_is_empty_1,
          dis_tare_weight: parseFloat(values.dis_tare_weight_1),
          dis_net_weight: parseFloat(values.dis_net_weight_1),
          dis_gross_weight: dis_gross_weight,
        });
      }
      if (values.dis_cnt_name_2 !== '' && values.dis_cnt_name_2 !== undefined) {
        let dis_gross_weight = 0;
        if (values.dis_gross_weight_2 === '' || values.dis_gross_weight_2 === undefined) {
          dis_gross_weight =
            parseFloat(values.dis_tare_weight_2) + parseFloat(values.dis_net_weight_2);
        }
        dis_containers.push({
          dis_cnt_name: values.dis_cnt_name_2,
          dis_forwarder_name: values.dis_forwarder_name_2,
          dis_cnt_type: values.dis_cnt_type_2,
          dis_cnt_length: values.dis_cnt_length_2,
          dis_is_empty: values.dis_is_empty_2,
          dis_tare_weight: parseFloat(values.dis_tare_weight_2),
          dis_net_weight: parseFloat(values.dis_net_weight_2),
          dis_gross_weight: dis_gross_weight,
        });
      }

      const nonumbered_containers = [];
      if (
        values.nonumbered_cnt_type_1 !== '' &&
        values.nonumbered_cnt_type_1 !== undefined &&
        values.nonumbered_cnt_type_1 !== 'not_selected'
      ) {
        nonumbered_containers.push({
          nonumbered_cnt_type: values.nonumbered_cnt_type_1,
          nonumbered_cnt_length: values.nonumbered_cnt_length_1,
        });
      }
      if (
        values.nonumbered_cnt_type_2 !== '' &&
        values.nonumbered_cnt_type_2 !== undefined &&
        values.nonumbered_cnt_type_2 !== 'not_selected'
      ) {
        nonumbered_containers.push({
          nonumbered_cnt_type: values.nonumbered_cnt_type_2,
          nonumbered_cnt_length: values.nonumbered_cnt_length_2,
        });
      }
      console.log('nonumbered_containers: ', nonumbered_containers);
      if (values.truck !== undefined && values.truck !== '')
        values.truck = truckNumberTranslit(values.truck);
      if (values.trailer !== undefined && values.trailer !== '')
        values.trailer = truckNumberTranslit(values.trailer);
      const applicationDataBag = {
        //   data: {
        values: values,
        account_mdm: brt_child_account.data?.mdm_stakeholder?.MDM_Key,
        containers: cntSelectedIdsData,
        cargoes: crgSelectedIdsData,
        //    timeSlotSelectedStart: timeSlotSelectedStart,
        //    timeSlotSelectedEnd: timeSlotSelectedEnd,
        timeSlotDate: timeSlotDate,
        vizitDatetime: vizitDatetime,
        dis_containers: dis_containers,
        nonumbered_containers: nonumbered_containers,
        vizit_type: values.company_vizit_type,
        //        },
      };
      console.log('selectedApplication: ', selectedApplication);
      if (!selectedApplication) {
        console.log('Create: ', applicationDataBag);
        createApplication(applicationDataBag);
      } else {
        console.log('Update: ', applicationDataBag);
        updateApplication(applicationDataBag);
      }
      //    formRef.current.submit();
    });
  };

  const updateApplication = (applicationDataBag) => {
    applicationDataBag.account_id = selectedApplication.account_id;
    /*    if (applicationState === 'request' && managerConfirmedPrice)
      applicationDataBag.application_state = 'in_work';
    else if (applicationState === 'in_work' && userConfirmedPrice)
      applicationDataBag.application_state = 'commited';
    else if (applicationState === 'canceled' && userConfirmedPrice)
      applicationDataBag.application_state = 'request';
    else applicationDataBag.application_state = applicationState;
    applicationDataBag.all_data.container = selectedApplication.all_data.container;
*/
    console.log('applicationDataBag: ', applicationDataBag);
    //    if (applicationDataBag.containers.length > 0) applicationDataBag.containers[0].income = income;
    //    if (applicationDataBag.cargoes.length > 0) applicationDataBag.cargoes[0].income = income;
    zbrtAutovizitApplication({
      account_id: selectedApplication.account_id,
      application_id: selectedApplication.id,
      method: 'POST',
      data: applicationDataBag,
    }).then((result) => {
      console.log('zbrtAutovizitApplication result: ', result);
      drawerOnClose();
      message.success(
        formatMessage({
          id: 'core.RequestSent',
          defaultMessage: 'Request Sent',
        }) + '!',
      );
      setUpdateData(true);
      setDrawerLoading(false);
      onDrawerAutovizitClose();
    });
  };

  const createApplication = (applicationDataBag) => {
    applicationDataBag.application_state = 'request';
    zbrtAutovizitApplications({
      account_id: child_account?.data?.id ? child_account?.data?.id : kz_account?.data?.id,
      method: 'PUT',
      data: applicationDataBag,
    }).then((result) => {
      console.log('zbrtAutovizitApplications result: ', result);
      drawerOnClose();
      message.success(
        formatMessage({
          id: 'core.RequestSent',
          defaultMessage: 'Request Sent',
        }) + '!',
      );
      setUpdateData(true);
      setDrawerLoading(false);
    });
  };

  const deleteApplication = () => {
    /*    if (applicationState === 'request' && managerConfirmedPrice)
      applicationDataBag.application_state = 'in_work';
    else if (applicationState === 'in_work' && userConfirmedPrice)
      applicationDataBag.application_state = 'commited';
    else if (applicationState === 'canceled' && userConfirmedPrice)
      applicationDataBag.application_state = 'request';
    else applicationDataBag.application_state = applicationState;
    applicationDataBag.all_data.container = selectedApplication.all_data.container;
*/
    //    if (applicationDataBag.containers.length > 0) applicationDataBag.containers[0].income = income;
    //    if (applicationDataBag.cargoes.length > 0) applicationDataBag.cargoes[0].income = income;
    zbrtAutovizitApplication({
      account_id: selectedApplication.account_id,
      application_id: selectedApplication.id,
      method: 'DELETE',
    }).then((result) => {
      console.log('zbrtAutovizitApplication result: ', result);
      drawerOnClose();
      message.success(
        formatMessage({
          id: 'core.RequestSent',
          defaultMessage: 'Request Sent',
        }) + '!',
      );
      setUpdateData(true);
      setDrawerLoading(false);
      onDrawerAutovizitClose();
    });
  };

  const inputStyle = { maxWidth: '100%' };
  //  const [phoneValue, setphoneValue] = useState('');

  const selectedCnt = [
    {
      title: formatMessage({ id: 'core.Name', defaultMessage: 'Name' }),
      key: 'name',
      render: (text, record) => <Tooltip title={record.id}>{record.cnt_name}</Tooltip>,
    },
    {
      title: formatMessage({ id: 'core.Length', defaultMessage: 'Length' }),
      key: 'length',
      render: (text, record) => record.cnt_length,
    },
    {
      title: '',
      key: 'delete',
      hidden:
        selectedApplication.application_state === 'deleted'
          ? /* child_account.data === undefined || selectedApplication?.id */
            true
          : false,
      render: (text, record) => (
        <Button
          icon={
            <DeleteOutlined
              onClick={() => {
                const container = cntSelectedData;
                const filtered = container.filter((item) => item.id !== record.id);
                console.log(filtered);
                let cntLengthSum = 0;
                filtered.map((x) => {
                  cntLengthSum += parseInt(x.length);
                });
                console.log('cntLengthSum: ', cntLengthSum);
                setCntSelectedLength(cntLengthSum);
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
      title: formatMessage({ id: 'core.Name', defaultMessage: 'Name' }),
      key: 'name',
      render: (text, record) => <Tooltip title={record.id}>{record.crg_name}</Tooltip>,
    },
    {
      title: formatMessage({ id: 'core.Length', defaultMessage: 'Length' }),
      key: 'length',
      render: (text, record) => record.crg_length,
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
  const date_now = dayjs();

  const typeOfVizitOptions = [
    {
      value: 'vizit_for_containers',
      label: formatMessage({
        id: 'core.Autovizit.TypeOptions0',
        defaultMessage: 'Vizit for Containers',
      }),
      key: '0',
    },
  ];

  const typeOfVizitCompanyOptions = [
    {
      value: 'not_selected',
      label: formatMessage({
        id: 'core.Autovizit.TypeCompanyOptionsNotSelected',
        defaultMessage: "Don't selected",
      }),
      key: '0',
    },
    {
      value: 'import',
      label: formatMessage({
        id: 'core.Autovizit.TypeCompanyOptionsImport',
        defaultMessage: 'Import',
      }),
      key: '1',
    },
    {
      value: 'export',
      label: formatMessage({
        id: 'core.Autovizit.TypeCompanyOptionsExport',
        defaultMessage: 'Export',
      }),
      key: '2',
    },
    {
      value: 'double',
      label: formatMessage({
        id: 'core.Autovizit.TypeCompanyOptionsDouble',
        defaultMessage: 'Double',
      }),
      key: '3',
    },
  ];

  const docTypeOptions = [
    {
      value: 'not_selected',
      label: formatMessage({
        id: 'core.Autovizit.TypeDocOptionsNotSelected',
        defaultMessage: "Don't selected",
      }),
      key: '0',
    },
    {
      value: 'internal_passport',
      label: formatMessage({
        id: 'core.Autovizit.TypeDocOptionsPassport',
        defaultMessage: 'Passport',
      }),
      key: '1',
    },
    {
      value: 'international_passport',
      label: formatMessage({
        id: 'core.Autovizit.TypeDocOptionsPassportUC',
        defaultMessage: 'Passport',
      }),
      key: '2',
    },
  ];

  const isEmpty = [
    {
      value: 'not_selected',
      label: formatMessage({
        id: 'core.Autovizit.TypeDocOptionsNotSelected',
        defaultMessage: "Don't selected",
      }),
      key: '0',
    },
    {
      value: '0',
      label: formatMessage({
        id: 'core.Autovizit.IsEmpty',
        defaultMessage: 'Empty',
      }),
      key: '1',
    },
    {
      value: '1',
      label: formatMessage({
        id: 'core.Autovizit.IsLoaded',
        defaultMessage: 'Loaded',
      }),
      key: '2',
    },
  ];

  const containerLength = [
    {
      value: 'not_selected',
      label: formatMessage({
        id: 'core.Autovizit.TypeDocOptionsNotSelected',
        defaultMessage: "Don't selected",
      }),
      key: '0',
    },
    {
      value: '40',
      label: '40',
      key: '1',
    },
    {
      value: '20',
      label: '20',
      key: '2',
    },
  ];

  const containerTypeOptions = [
    {
      value: 'not_selected',
      label: formatMessage({
        id: 'core.Autovizit.TypeDocOptionsNotSelected',
        defaultMessage: "Don't selected",
      }),
      key: '0',
    },
    {
      value: 'DC',
      label: 'DC',
      key: '1',
    },
    {
      value: 'RE',
      label: 'RE',
      key: '2',
    },
    {
      value: 'HC',
      label: 'HC',
      key: '3',
    },
    {
      value: 'insert',
      label: formatMessage({
        id: 'core.Autovizit.OtherType',
        defaultMessage: 'Other',
      }),
      key: '4',
    },
  ];

  const items_fase1 = [
    {
      key: '1',
      label: `${formatMessage({ id: 'core.Autovizit.TimeSlot', defaultMessage: 'Time Slot' })}`,
      children: (
        <Flex vertical>
          <div>
            {timeSlotSelectedStart} -- {timeSlotSelectedEnd}
          </div>
          {/*    <Form.Item
            name="time_slot_date"
            label={formatMessage({
              id: 'core.Autovizit.EnterTimeSlot',
              defaultMessage: 'Enter Time Slot (24 hour. Start/finish in 8:00)',
            })}
            rules={[{ required: true, message: 'Please, enter Time Slot!' }]}
            value={
              timeSlotDate !== ''
                ? Number.isInteger(timeSlotDate)
                  ? dayjs(gregorianToDate(timeSlotDate)).tz('Europe/Moscow')
                  : dayjs(timeSlotDate)
                : null
            }
          >
            <DatePicker
              format="YYYY-MM-DD 08:00"
              picker="date"
              showTime={false}
              mode="date"
              onChange={(date, dateString) => {
                console.log('delivery_datetime: ', dateString);
                console.log('delivery_date: ', dayjs.utc(date));
                console.log('delivery_date_toDate(): ', dayjs.utc(date).toDate());
                console.log(
                  'delivery_date_ToGregorian: ',
                  dateToGregorian(dayjs.utc(date).startOf('day').toDate()),
                );
                const time = new Date(dateString);
                console.log(time.getTime() - Date.now());
                if (time.getTime() - Date.now() > 43200) {
                  const offset = (new Date().getTimezoneOffset() / 60) * -1;
                  if (timeSlotDate === '') {
                    setTimeSlotDate(
                      dateToGregorian(
                        dayjs
                          .utc(date)
                          .add(dayjs.duration({ hour: offset })) // UTC
                          .startOf('day')
                          .toDate(),
                      ),
                    );
                    setTimeSlotSelectedStart(
                      dayjs
                        .utc(date)
                        .add(dayjs.duration({ hour: offset + 8 - 3 }))
                        .format('DD.MM.YYYY 08:00'),
                    );
                    setTimeSlotSelectedEnd(
                      dayjs
                        .utc(date)
                        .add(dayjs.duration({ hour: offset + 8 - 3 + 24 }))
                        .format('DD.MM.YYYY 08:00'),
                    );
                  } else {
                    setTimeSlotDate(
                      dateToGregorian(
                        dayjs
                          .utc(date)
                          .add(dayjs.duration({ hour: offset - 3 + 8 })) //UTC???
                          .startOf('day')
                          .toDate(),
                      ),
                    );
                    setTimeSlotSelectedStart(
                      dayjs
                        .utc(date)
                        .add(dayjs.duration({ hour: offset - 3 + 8 }))
                        .format('DD.MM.YYYY 08:00'),
                    );
                    setTimeSlotSelectedEnd(
                      dayjs
                        .utc(date)
                        .add(dayjs.duration({ hour: offset + 8 - 3 + 24 }))
                        .format('DD.MM.YYYY 08:00'),
                    );
                  }
                } else {
                  setTimeSlotDate('');
                  setTimeSlotSelectedStart('');
                  setTimeSlotSelectedEnd('');
                  formAutoVizit.setFieldValue('timeSlotDate', '');
                  console.log(this);
                }
              }}
              minDate={date_now.add(1, 'day')}
              //  showTime={{ use12Hours: false }}
              //  disabled={disabled}
            />
          </Form.Item> */}
          <Form.Item
            name="vizit_datetime"
            label={formatMessage({
              id: 'core.Autovizit.EnterTimeOfVizit',
              defaultMessage: 'Enter time of vizit',
            })}
            rules={[{ required: true, message: 'Please, enter time of vizit!' }]}
            value={
              vizitDatetime !== ''
                ? Number.isInteger(vizitDatetime)
                  ? dayjs(gregorianToDate(vizitDatetime)).tz('Europe/Moscow')
                  : dayjs(vizitDatetime)
                : null
            }
          >
            <DatePicker
              format="YYYY-MM-DD HH:mm:00"
              picker="datetime"
              showTime={false}
              mode="date"
              disabled={disabled}
              onChange={(date, dateString) => {
                const offset = (new Date().getTimezoneOffset() / 60) * -1;
                const time = new Date(dateString);
                if (time.getTime() - Date.now() > 43200) {
                  let slotDate;
                  const hourSelect = date
                    //  .add(dayjs.duration({ hour: offset - 3 }))
                    .format('HH');
                  //  const utcHour = date
                  //              .add(dayjs.duration({ hour: offset - 3 }))
                  //              .format('HH');
                  if (parseInt(hourSelect) >= 8) {
                    slotDate = date;
                  } else {
                    slotDate = date.subtract(dayjs.duration({ hour: 24 }));
                  }
                  console.log(
                    'slotDate',
                    dateToGregorian(
                      slotDate
                        .startOf('day')
                        .add(dayjs.duration({ hour: offset })) //UTC??? +8 ???
                        .toDate(),
                    ),
                  );
                  setTimeSlotDate(
                    dateToGregorian(
                      slotDate
                        .startOf('day')
                        .add(dayjs.duration({ hour: offset })) //UTC??? +8 ???
                        .toDate(),
                    ),
                  );
                  setVizitDatetime(
                    dateToGregorian(date.add(dayjs.duration({ hour: offset - 3 })).toDate()),
                  );
                  setTimeSlotSelectedStart(
                    slotDate
                      //    .add(dayjs.duration({ hour: offset - 3 }))
                      .format('DD.MM.YYYY 08:00'),
                  );
                  setTimeSlotSelectedEnd(
                    slotDate.add(dayjs.duration({ hour: 24 })).format('DD.MM.YYYY 08:00'),
                  );
                } else {
                  setTimeSlotDate('');
                  setTimeSlotSelectedStart('');
                  setTimeSlotSelectedEnd('');
                  //        formAutoVizit.setFieldValue('timeSlotDate', '');
                  formAutoVizit.setFieldValue('vizit_datetime', '');
                  console.log(this);
                }
              }}
              minDate={date_now.add(1, 'day')}
              //  showTime={{ use12Hours: false }}
              //  disabled={disabled}
            />
          </Form.Item>
        </Flex>
      ),
    },
  ];
  const items_fase2 = [
    {
      key: '2',
      label: `${formatMessage({ id: 'core.Autovizit.Company', defaultMessage: 'Company' })}`,
      children: (
        <Row gutter={24}>
          <Col span={12}>
            <Form.Item
              name="company_name"
              label={formatMessage({
                id: 'core.Autovizit.CompanyName',
                defaultMessage: 'Company Name',
              })}
              //  rules={[{ required: true, message: 'Please, enter Date/Time!' }]}
              value={
                brt_child_account?.data?.mdm_stakeholder?.name ||
                selectedApplication.stakeholder_name
              }
            >
              <Input disabled />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="company_contract"
              label={formatMessage({
                id: 'core.Autovizit.CompanyContract',
                defaultMessage: 'Company Contract',
              })}
              //  rules={[{ required: true, message: 'Please, enter Date/Time!' }]}
              //  value={brt_account?.data?.mdm_stakeholder?.name}
            >
              <Select options={contractOptions} disabled={contractOptionsDisabled || disabled} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="company_vizit_type"
              label={formatMessage({
                id: 'core.Autovizit.VizitType',
                defaultMessage: 'Type of vizit',
              })}
              rules={[
                { required: true, message: 'Please, select type of vizit!' },
                () => ({
                  validator(rule, value, callBack) {
                    console.log('Rules check: ', value);
                    if (value === 'not_selected') {
                      return Promise.reject('Please, select type of vizit');
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
              //  value={brt_account?.data?.mdm_stakeholder?.name}
            >
              <Select
                options={typeOfVizitCompanyOptions}
                disabled={disabled}
                onChange={(e) => setVizitType(e)}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            {vizitId !== '' ? (
              <Form.Item
                name="vizit_id"
                label={formatMessage({ id: 'core.Autovizit.VizitId', defaultMessage: 'Vizit Id' })}
                value={vizitId}
              >
                <Input disabled />
              </Form.Item>
            ) : (
              <></>
            )}
          </Col>
          {/*}  <Col span={24}>
            <Flex gap="large" align="center" justify="center">
              <Button
                type="primary"
                //  htmlType="submit"
                disabled={false}
                onClick={onStep1Save}
              >
                {formatMessage({
                  id: 'core.Autovizit.Next',
                  defaultMessage: 'Next',
                })}
              </Button>
            </Flex>
          </Col>
        */}
        </Row>
      ),
    },
  ];
  const items_fase3 = [
    {
      key: '3',
      label: `${formatMessage({ id: 'core.Autovizit.Transport', defaultMessage: 'Transport' })}`,
      children: (
        <Flex vertical>
          <Card>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="truck"
                  label={formatMessage({ id: 'core.Autovizit.Truck', defaultMessage: 'Truck' })}
                  rules={[
                    { required: true, message: 'Please, enter truck number!' },
                    {
                      pattern:
                        /^([авекмнорстухАВЕКМНОРСТУХabekmhopctyxABEKMHOPCTYX])\d{3}(([авекмнорстухАВЕКМНОРСТУХabekmhopctyxABEKMHOPCTYX]){2})\d{2,3}(rus)?$/,
                      message: 'Please, enter valid truck number (А123ХН177)!',
                    },
                  ]}

                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Input disabled={disabled} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="trailer"
                  label={formatMessage({ id: 'core.Autovizit.Trailer', defaultMessage: 'Trailer' })}
                  rules={[
                    //  { required: true, message: 'Please, enter truck number!' },
                    {
                      pattern:
                        /^([авекмнорстухАВЕКМНОРСТУХabekmhopctyxABEKMHOPCTYX])\d{3}(([авекмнорстухАВЕКМНОРСТУХabekmhopctyxABEKMHOPCTYX]){2})\d{2,3}(rus)?$/,
                      message: 'Please, enter valid trailer number (А123ХН177)!',
                    },
                  ]}
                  //    rules={[{ required: true, message: 'Please, enter Date/Time!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Input disabled={disabled} />
                </Form.Item>
              </Col>
            </Row>
          </Card>
          <Card title={formatMessage({ id: 'core.Autovizit.Driver', defaultMessage: 'Driver' })}>
            <Row gutter={24}>
              <Col span={8}>
                <Form.Item
                  name="driver_family"
                  label={formatMessage({
                    id: 'core.Autovizit.DriverF',
                    defaultMessage: 'Family name',
                  })}
                  rules={[{ required: true, message: 'Please, enter driver family name!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Input disabled={disabled} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="driver_name"
                  label={formatMessage({ id: 'core.Autovizit.DriverN', defaultMessage: 'Name' })}
                  rules={[{ required: true, message: 'Please, enter driver name!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Input disabled={disabled} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="driver_second_name"
                  label={formatMessage({
                    id: 'core.Autovizit.DriverS',
                    defaultMessage: 'Second Name',
                  })}
                  //    rules={[{ required: true, message: 'Please, enter Date/Time!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Input disabled={disabled} />
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  name="driver_doc_type"
                  label={formatMessage({
                    id: 'core.Autovizit.DriverDocType',
                    defaultMessage: 'Document type',
                  })}
                  rules={[
                    { required: true, message: 'Please, select driver document type!' },
                    () => ({
                      validator(rule, value, callBack) {
                        console.log('Rules check: ', value);
                        if (value === 'not_selected') {
                          return Promise.reject('Please, select driver document type!');
                        }
                        return Promise.resolve();
                      },
                    }),
                  ]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Select options={docTypeOptions} disabled={disabled} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="driver_doc_number"
                  label={formatMessage({
                    id: 'core.Autovizit.DriverDocNumber',
                    defaultMessage: 'Document number',
                  })}
                  rules={[
                    { required: true, message: 'Please, enter document number!' },
                    {
                      pattern: /^\d{2,4}( ?)\d{6,10}$/,
                      message: 'Please, enter valid passport number!',
                    },
                  ]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Input disabled={disabled} />
                </Form.Item>
              </Col>
              <Col span={8}>
                {!selectedApplication.id ? (
                  <Form.Item
                    name="personal_data_confirm"
                    label=""
                    rules={[
                      { required: true, message: 'Please, confirm personal data use!' },
                      () => ({
                        validator(rule, value, callBack) {
                          console.log('Rules check: ', personalDataCheck);
                          if (personalDataCheck) {
                            return Promise.resolve();
                          }
                          return Promise.reject('Please, confirm personal data use!');
                        },
                      }),
                    ]}
                    //    value={brt_account?.data?.mdm_stakeholder?.name}
                  >
                    <Flex gap="middle">
                      <Checkbox
                        checked={personalDataCheck}
                        disabled={disabled}
                        onChange={(e) => setPersonalDataCheck(e.target.checked)}
                      />
                      {formatMessage({
                        id: 'core.Autovizit.PersonalDataConfirm',
                        defaultMessage: 'Personal data confirm',
                      })}
                    </Flex>
                  </Form.Item>
                ) : (
                  <></>
                )}
              </Col>
            </Row>
          </Card>
        </Flex>
      ),
    },
  ];

  const items_fase98 = [
    {
      key: '98',
      label: (
        <Radio.Group
          onChange={(e) => {
            console.log(e.target.value);
            setNoNumberedContainer(e.target.value);
            formAutoVizit.setFieldsValue({
              ['nonumbered_cnt_type_1']: '',
              ['nonumbered_cnt_type_2']: '',
              ['nonumbered_cnt_length_1']: '',
            });
            setNoNumbered2(false);
          }}
          value={noNumberedContainer}
          disabled={disabled}
          options={[
            {
              value: false,
              label: formatMessage({
                id: 'core.Autovizit.SelectContainersExport',
                defaultMessage: 'Select Containers for Export',
              }),
            },
            {
              value: true,
              label: formatMessage({
                id: 'core.Autovizit.NoNumberedContainer',
                defaultMessage: 'No numbered container',
              }),
            },
          ]}
        />
      ),
      children: noNumberedContainer ? (
        <Card>
          <Row gutter={24}>
            <Col span={8}>
              <Form.Item
                name="nonumbered_cnt_type_1"
                label={formatMessage({
                  id: 'core.Autovizit.ContainerType',
                  defaultMessage: 'Container type',
                })}
                rules={[{ required: true, message: 'Please, select container type!' }]}
                //    value={brt_account?.data?.mdm_stakeholder?.name}
              >
                {noNumberedCntType1 !== 'insert' ? (
                  <Select
                    options={containerTypeOptions}
                    disabled={disabled}
                    onSelect={(e) => {
                      formAutoVizit.setFieldValue('nonumbered_cnt_type_1', '');
                      setNoNumberedCntType1(e);
                    }}
                  />
                ) : (
                  <Input
                    disabled={disabled}
                    placeholder={formatMessage({
                      id: 'core.Autovizit.EnterTypeManualy',
                      defaultMessage: 'Enter type manualy',
                    })}
                  />
                )}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="nonumbered_cnt_length_1"
                label={formatMessage({
                  id: 'core.Autovizit.ContainerLength',
                  defaultMessage: 'Container length',
                })}
                rules={[{ required: true, message: 'Please, select container length!' }]}
                //    value={brt_account?.data?.mdm_stakeholder?.name}
              >
                <Select
                  options={containerLength}
                  disabled={disabled}
                  onSelect={(e) => {
                    if (parseInt(e) === 20) {
                      setNoNumbered2Btn(true);
                    } else {
                      setNoNumbered2Btn(false);
                    }
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              {noNumbered2Btn ? (
                !noNumbered2 ? (
                  <PlusCircleOutlined
                    style={{ color: settings.primaryColor, marginLeft: '1em', fontSize: 24 }}
                    onClick={() => {
                      setNoNumbered2(true);
                      formAutoVizit.setFieldsValue({
                        ['nonumbered_cnt_length_2']: '20',
                      });
                    }}
                  />
                ) : (
                  <></>
                )
              ) : (
                <></>
              )}
            </Col>
          </Row>
          {noNumbered2 ? (
            <Row gutter={24}>
              <Col span={8}>
                <Form.Item
                  name="nonumbered_cnt_type_2"
                  label={formatMessage({
                    id: 'core.Autovizit.ContainerType',
                    defaultMessage: 'Container type',
                  })}
                  rules={[{ required: true, message: 'Please, select container type!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  {noNumberedCntType2 !== 'insert' ? (
                    <Select
                      options={containerTypeOptions}
                      disabled={disabled}
                      onSelect={(e) => {
                        formAutoVizit.setFieldValue('nonumbered_cnt_type_2', '');
                        setNoNumberedCntType2(e);
                      }}
                    />
                  ) : (
                    <Input
                      disabled={disabled}
                      placeholder={formatMessage({
                        id: 'core.Autovizit.EnterTypeManualy',
                        defaultMessage: 'Enter type manualy',
                      })}
                    />
                  )}
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="nonumbered_cnt_length_2"
                  label={formatMessage({
                    id: 'core.Autovizit.ContainerLength',
                    defaultMessage: 'Container length',
                  })}
                  //   rules={[{ required: true, message: 'Please, select container length!' }]}
                  value={'20'}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Input disabled value={'20'} placeholder="20" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <MinusCircleOutlined
                  style={{ color: settings.primaryColor, marginLeft: '1em', fontSize: 24 }}
                  onClick={() => {
                    formAutoVizit.setFieldsValue({
                      ['nonumbered_cnt_type_2']: '',
                    });
                    setNoNumbered2(false);
                  }}
                />
              </Col>
            </Row>
          ) : (
            <></>
          )}
        </Card>
      ) : (
        <AddContainerOrCargoes
          cntCardDisplay={cntCardDisplay}
          cntSelectedData={cntSelectedData}
          cntTableDisplay={cntTableDisplay}
          crgCardDisplay={crgCardDisplay}
          crgSelectedData={crgSelectedData}
          crgTableDisplay={crgTableDisplay}
          selectedApplication={selectedApplication}
          cntSelectedLength={cntSelectedLength}
          selectedCnt={selectedCnt}
          selectedCrg={selectedCrg}
          setIsBRTCargoesDrawerAutovizitVisible={setIsBRTCargoesDrawerAutovizitVisible}
          setIsBRTContainersDrawerAutovizitVisible={setIsBRTContainersDrawerAutovizitVisible}
          applicationState={applicationState}
          stateList={stateList}
        />
      ),
    },
  ];

  const items_fase99 = [
    {
      key: '99',
      label: `${formatMessage({
        id: 'core.Autovizit.SelectContainersImport',
        defaultMessage: 'Select Containers for Import',
      })}`,
      children: (
        <Flex vertical gap="middle">
          <Card>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="dis_cnt_name_1"
                  label={formatMessage({
                    id: 'core.Autovizit.ContainerName',
                    defaultMessage: 'Name',
                  })}
                  rules={[{ required: true, message: 'Please, enter contaner Name / ID!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Input disabled={disabled} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="dis_forwarder_name_1"
                  label={formatMessage({
                    id: 'core.Autovizit.ForwarderName',
                    defaultMessage: 'Forwarder Name',
                  })}
                  rules={[{ required: true, message: 'Please, enter forwarder name!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Input disabled={disabled} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="dis_cnt_type_1"
                  label={formatMessage({
                    id: 'core.Autovizit.ContainerType',
                    defaultMessage: 'Container type',
                  })}
                  rules={[{ required: true, message: 'Please, select container type!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Select options={containerTypeOptions} disabled={disabled} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="dis_cnt_length_1"
                  label={formatMessage({
                    id: 'core.Autovizit.ContainerLength',
                    defaultMessage: 'Container length',
                  })}
                  rules={[{ required: true, message: 'Please, select container length!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Select
                    options={containerLength}
                    disabled={disabled}
                    onSelect={(e) => {
                      if (parseInt(e) === 20) {
                        setImport2Btn(true);
                      } else {
                        setImport2Btn(false);
                      }
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="dis_is_empty_1"
                  label={formatMessage({
                    id: 'core.Autovizit.isEmptyisLoaded',
                    defaultMessage: 'Empty / Loaded',
                  })}
                  rules={[{ required: true, message: 'Please, enter driver family name!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Select
                    options={isEmpty}
                    disabled={disabled}
                    onChange={(e) => {
                      if (e === '0')
                        formAutoVizit.setFieldsValue({
                          ['dis_net_weight_1']: '0',
                        });
                    }}
                  />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="dis_tare_weight_1"
                  label={formatMessage({
                    id: 'core.Autovizit.TareWeight',
                    defaultMessage: 'Tare weight',
                  })}
                  rules={[{ required: true, message: 'Please, enter Tare weight!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Input disabled={disabled} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="dis_net_weight_1"
                  label={formatMessage({
                    id: 'core.Autovizit.NetWeight',
                    defaultMessage: 'Net weight',
                  })}
                  rules={[{ required: true, message: 'Please, enter net weight!' }]}
                  //    value={brt_account?.data?.mdm_stakeholder?.name}
                >
                  <Input disabled={disabled} />
                </Form.Item>
              </Col>
              <Col span={8}>
                {import2Btn ? (
                  !import2 ? (
                    <PlusCircleOutlined
                      style={{ color: settings.primaryColor, marginLeft: '1em', fontSize: 24 }}
                      onClick={() => {
                        setImport2(true);
                        formAutoVizit.setFieldsValue({
                          ['dis_cnt_length_2']: '20',
                        });
                      }}
                    />
                  ) : (
                    <></>
                  )
                ) : (
                  <></>
                )}
              </Col>
            </Row>
          </Card>
          {import2 ? (
            <Card>
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item
                    name="dis_cnt_name_2"
                    label={formatMessage({
                      id: 'core.Autovizit.ContainerName',
                      defaultMessage: 'Name',
                    })}
                    rules={[{ required: true, message: 'Please, enter contaner Name / ID!' }]}
                    //    value={brt_account?.data?.mdm_stakeholder?.name}
                  >
                    <Input disabled={disabled} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="dis_forwarder_name_2"
                    label={formatMessage({
                      id: 'core.Autovizit.ForwarderName',
                      defaultMessage: 'Forwarder Name',
                    })}
                    rules={[{ required: true, message: 'Please, enter forwarder name!' }]}
                    //    value={brt_account?.data?.mdm_stakeholder?.name}
                  >
                    <Input disabled={disabled} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="dis_cnt_type_2"
                    label={formatMessage({
                      id: 'core.Autovizit.ContainerType',
                      defaultMessage: 'Container type',
                    })}
                    rules={[{ required: true, message: 'Please, select container type!' }]}
                    //    value={brt_account?.data?.mdm_stakeholder?.name}
                  >
                    <Select options={containerTypeOptions} disabled={disabled} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="dis_cnt_length_2"
                    label={formatMessage({
                      id: 'core.Autovizit.ContainerLength',
                      defaultMessage: 'Container length',
                    })}
                    rules={[{ required: true, message: 'Please, select container length!' }]}
                    //    value={brt_account?.data?.mdm_stakeholder?.name}
                    value="20"
                  >
                    <Input disabled placeholder="20" value="20" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="dis_is_empty_2"
                    label={formatMessage({
                      id: 'core.Autovizit.isEmptyisLoaded',
                      defaultMessage: 'Empty / Loaded',
                    })}
                    rules={[{ required: true, message: 'Please, enter driver family name!' }]}
                    //    value={brt_account?.data?.mdm_stakeholder?.name}
                  >
                    <Select
                      options={isEmpty}
                      disabled={disabled}
                      onChange={(e) => {
                        if (e === '0')
                          formAutoVizit.setFieldsValue({
                            ['dis_net_weight_2']: '0',
                          });
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="dis_tare_weight_2"
                    label={formatMessage({
                      id: 'core.Autovizit.TareWeight',
                      defaultMessage: 'Tare weight',
                    })}
                    rules={[{ required: true, message: 'Please, enter Tare weight!' }]}
                    //    value={brt_account?.data?.mdm_stakeholder?.name}
                  >
                    <Input disabled={disabled} />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item
                    name="dis_net_weight_2"
                    label={formatMessage({
                      id: 'core.Autovizit.NetWeight',
                      defaultMessage: 'Net weight',
                    })}
                    rules={[{ required: true, message: 'Please, enter net weight!' }]}
                    //    value={brt_account?.data?.mdm_stakeholder?.name}
                  >
                    <Input disabled={disabled} />
                  </Form.Item>
                </Col>
                <Col span={2}>
                  <MinusCircleOutlined
                    style={{ color: settings.primaryColor, marginLeft: '1em', fontSize: 24 }}
                    onClick={() => {
                      formAutoVizit.setFieldsValue({
                        ['dis_cnt_name_2']: '',
                        ['dis_forwarder_name_2']: '',
                        ['dis_cnt_type_2']: '',
                        ['dis_is_empty_2']: '',
                        ['dis_tare_weight_2']: '',
                        ['dis_net_weight_2']: '',
                      });
                      setImport2(false);
                    }}
                  />
                </Col>
              </Row>
            </Card>
          ) : (
            <></>
          )}
        </Flex>
      ),
    },
  ];

  return (
    <>
      <Drawer
        title={
          <Flex wrap gap="middle">
            <b style={{ color: settings.primaryColor }}>
              {`${formatMessage({
                id: 'core.AutovizitApplication',
                defaultMessage: 'Autovizit application',
              })} `}
            </b>
            {/*  <b>{timeSlotDate}</b> */}
            <b>{vizitId}</b>
            <Select options={typeOfVizitOptions} defaultValue="vizit_for_containers" disabled />
          </Flex>
        }
        width={isSmallDevice ? '100%' : '75%'}
        placement="right"
        loading={drawerLoading}
        onClose={() => {
          drawerOnClose();
          //        formRef.current.resetFields();
          //        const formRefPhone = React.createRef();
          // Добавить все поля которые нужно сбросить при закрытии
        }}
        open={isCntDrawerAutovizitVisible}
      >
        <Flex vertical gap="middle">
          <Form
            form={formAutoVizit}
            onFinish={onApplicationSave}
            initialValues={{
              company_name:
                brt_child_account?.data?.mdm_stakeholder?.name ||
                selectedApplication.stakeholder_name ||
                '',
              company_vizit_type: 'not_selected',
              vizit_id: vizitId,
              driver_doc_type: 'internal_passport',
            }}
          >
            <Flex vertical gap="middle">
              {selectedApplication?.id && selectedApplication.application_state !== 'deleted' ? (
                <Flex gap="middle" wrap align="center" justify="center">
                  {!editing ? (
                    <>
                      <Button
                        type="primary"
                        //htmlType="submit"
                        disabled={false}
                        onClick={() => {
                          setEditButtonOn(true);
                          setDisabled(false);
                          get_contracts(true);
                          setEditing(true);
                        }}
                      >
                        {formatMessage({
                          id: 'core.Edit',
                          defaultMessage: 'Edit',
                        })}
                      </Button>
                      <Popconfirm
                        title={formatMessage({
                          id: 'core.Autovizit.DeleteTitle',
                          defaultMessage: 'Delete the application',
                        })}
                        description={formatMessage({
                          id: 'core.Autovizit.DeleteDescr',
                          defaultMessage: 'Are you sure to delete this Application?',
                        })}
                        onConfirm={deleteApplication}
                        //</Flex>  onCancel={cancel}
                        okText="Yes"
                        cancelText="No"
                      >
                        <Button
                          type="primary"
                          //htmlType="submit"
                          disabled={false}
                        >
                          {formatMessage({
                            id: 'core.Delete',
                            defaultMessage: 'Delete',
                          })}
                        </Button>
                      </Popconfirm>
                    </>
                  ) : (
                    <Button
                      type="primary"
                      //htmlType="submit"
                      disabled={false}
                      onClick={() => {
                        setEditButtonOn(false);
                        setDisabled(true);
                        setEditing(false);
                      }}
                    >
                      {formatMessage({
                        id: 'core.Cancel',
                        defaultMessage: 'Cancel',
                      })}
                    </Button>
                  )}
                </Flex>
              ) : (
                <></>
              )}
              <Collapse items={items_fase1} defaultActiveKey={['1']} collapsible="icon" />
              <Collapse items={items_fase2} defaultActiveKey={['2']} collapsible="icon" />
              <Collapse items={items_fase3} defaultActiveKey={['3']} collapsible="icon" />
              {vizitType === 'export' || vizitType === 'double' ? (
                <Collapse items={items_fase98} defaultActiveKey={['98']} collapsible="icon" />
              ) : (
                <></>
              )}
              {vizitType === 'import' || vizitType === 'double' ? (
                <Collapse items={items_fase99} defaultActiveKey={['99']} collapsible="icon" />
              ) : (
                <></>
              )}
              {/*    {step2Show ? <Collapse items={items_fase2} defaultActiveKey={['3']} /> : <></>} */}
              <Flex gap="large" align="center" justify="center">
                {!selectedApplication.id ? (
                  <Button
                    type="primary"
                    htmlType="submit"
                    disabled={false}
                    //onClick={onApplicationSave}
                  >
                    {formatMessage({
                      id: 'core.Save',
                      defaultMessage: 'Save',
                    })}
                  </Button>
                ) : editButtonOn ? (
                  <Flex wrap gap="middle">
                    <Button
                      type="primary"
                      //htmlType="submit"
                      disabled={false}
                      onClick={() => {
                        setEditButtonOn(false);
                        setDisabled(true);
                        setEditing(false);
                      }}
                    >
                      {formatMessage({
                        id: 'core.Cancel',
                        defaultMessage: 'Cancel',
                      })}
                    </Button>
                    <Button
                      type="primary"
                      htmlType="submit"
                      disabled={disabled}
                      //onClick={onApplicationSave}
                    >
                      {formatMessage({
                        id: 'core.Autovizit.SaveChanges',
                        defaultMessage: 'Save changes',
                      })}
                    </Button>
                  </Flex>
                ) : (
                  <></>
                )}
              </Flex>
            </Flex>
          </Form>
        </Flex>
      </Drawer>
      <Drawer
        title={
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${formatMessage({
                id: 'core.BRTContainersDrawerAutovizit',
                defaultMessage: 'Containers for Autovizit',
              })} `}
            </b>
          </>
        }
        width={isSmallDevice ? '75%' : '50%'}
        placement="right"
        onClose={onBRTContainersDrawerAutovizitClose}
        open={isBRTContainersDrawerAutovizitVisible}
      >
        <BRTContainersDrawerAutovizit
          onBRTContainersDrawerAutovizitClose={onBRTContainersDrawerAutovizitClose}
          isCntDrawerAutovizitVisible={isBRTContainersDrawerAutovizitVisible}
          cntSelectedData={cntSelectedData}
          setCntSelectedData={setCntSelectedData}
          cntSelectedCount={cntSelectedCount}
          setCntSelectedCount={setCntSelectedCount}
          onCntSelect={onCntSelect}
          cntSelectedLength={cntSelectedLength}
          onCntUnSelect={onCntUnSelect}
          selectedApplication={selectedApplication}
        />
      </Drawer>
      <Drawer
        title={
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${formatMessage({
                id: 'core.BRTCargoesDrawerAutovizit',
                defaultMessage: 'Cargoes for Autovizit',
              })} `}
            </b>
          </>
        }
        width={isSmallDevice ? '75%' : '50%'}
        placement="right"
        onClose={onBRTCargoesDrawerAutovizitClose}
        open={isBRTCargoesDrawerAutovizitVisible}
      >
        <BRTCargoesDrawerAutovizit
          onBRTCargoesDrawerAutovizitClose={onBRTCargoesDrawerAutovizitClose}
          isCrgDrawerAutovizitVisible={isBRTCargoesDrawerAutovizitVisible}
          crgSelectedData={crgSelectedData}
          setCrgSelectedData={setCrgSelectedData}
          crgSelectedCount={crgSelectedCount}
          setCrgSelectedCount={setCrgSelectedCount}
          onCrgSelect={onCrgSelect}
          onCrgUnSelect={onCrgUnSelect}
        />
      </Drawer>
    </>
  );
};

const ContainerDrawerAutovizit = (props) => {
  return (
    <App>
      <ContainerDrawerAutovizitData {...props} />
    </App>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(ContainerDrawerAutovizit);
