import {
  ydxDistanceMatrixMaps,
  ydxGeocodeMaps,
  ydxRouteMaps,
  ydxSuggestMaps,
  zbrtLastMileDeliveryApplication,
  zbrtLastMileDeliveryApplications,
  zbrtLastMileDeliveryApplicationRoute,
  zbrtLastMileDeliveryApplicationRoutes,
} from '@/pages/brt-portal/services/zbrt';
import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { DeleteOutlined } from '@ant-design/icons';
import { App, Button, Drawer, Form, Tooltip } from 'antd';
import { useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import BRTCargoesDrawerDelivery from '../cargoes/BRTCargoesDrawerDelivery';
import BRTContainersDrawerDelivery from '../containers/BRTContainersDrawerDelivery';
import Items from './ContainerDrawerDeliveryItems';

const ContainerDrawerDeliveryData = (props) => {
  console.log(props);
  const {
    settings,
    kz_account,
    selectedContainer,
    onDrawerDeliveryClose,
    isCntDrawerDeliveryVisible,
    child_account,
    selectedApplication,
    drawerLoading,
    setDrawerLoading,
    setUpdateData,
  } = props;
  const [cntSelectedData, setCntSelectedData] = useState([]);
  const [cntSelectedCount, setCntSelectedCount] = useState(0);
  const [cntTableDisplay, setCntTableDisplay] = useState('none');
  const [cntCardDisplay, setCntCardDisplay] = useState('block');
  const [crgSelectedData, setCrgSelectedData] = useState([]);
  const [crgSelectedCount, setCrgSelectedCount] = useState();
  const [crgTableDisplay, setCrgTableDisplay] = useState('none');
  const [crgCardDisplay, setCrgCardDisplay] = useState('block');

  const { formatMessage } = useIntl();
  const terminalBRFull =
    'Контейнерный терминал · Белый Раст, Белый Раст, 112с9, Терминально-логистический центр Белый Раст';
  const terminalPoint = '37.437244,56.134545';
  const terminalPointM = '56.134545,37.437244';
  const { message } = App.useApp();
  const [autoCompleteValue1, setAutoCompleteValue1] = useState(terminalBRFull);
  const [autoCompleteOptions1, setAutoCompleteOptions1] = useState([]);
  const [autoCompleteDisabled1, setAutoCompleteDisabled1] = useState(true);
  const [autoCompleteValue2, setAutoCompleteValue2] = useState('');
  const [autoCompleteOptions2, setAutoCompleteOptions2] = useState([]);
  const [autoCompleteDisabled2, setAutoCompleteDisabled2] = useState(false);
  const [autoCompleteValue3, setAutoCompleteValue3] = useState('');
  const [autoCompleteOptions3, setAutoCompleteOptions3] = useState([]);
  const [autoCompleteDisabled3, setAutoCompleteDisabled3] = useState(false);
  const [autoCompleteValue4, setAutoCompleteValue4] = useState(terminalBRFull);
  //  const [autoCompleteValue4, setAutoCompleteValue4] = useState('');
  const [autoCompleteOptions4, setAutoCompleteOptions4] = useState([]);
  const [autoCompleteDisabled4, setAutoCompleteDisabled4] = useState(true);
  //  const [autoCompleteDisabled4, setAutoCompleteDisabled4] = useState(false);
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const [deliveryMode, setDeliveryMode] = useState('truck');
  const [avoidTolls, setAvoidTolls] = useState(true);
  const [timeStart, setTimeStart] = useState('');
  const [truckWeight, setTruckWeight] = useState(20);
  const [truckLength, setTruckLength] = useState(40);
  const [point1, setPoint1] = useState({
    value: terminalBRFull,
    ll: terminalPoint,
    llm: terminalPointM,
  });
  const [isPoint1TlcBR, setIsPoint1TlcBR] = useState(true);
  const [contactNamePoint1, setContactNamePoint1] = useState('');
  const [contactPhonePoint1, setContactPhonePoint1] = useState('');
  const [downtimePoint1, setDowntimePoint1] = useState(0);
  const [point2, setPoint2] = useState({ value: '', ll: '', llm: '' });
  const [isPoint2TlcBR, setIsPoint2TlcBR] = useState(false);
  const [point2Visible, setPoint2Visible] = useState('block');
  const [contactNamePoint2, setContactNamePoint2] = useState('');
  const [contactPhonePoint2, setContactPhonePoint2] = useState('');
  const [downtimePoint2, setDowntimePoint2] = useState(0);
  const [point3, setPoint3] = useState({ value: '', ll: '', llm: '' });
  const [isPoint3TlcBR, setIsPoint3TlcBR] = useState(false);
  const [point3Visible, setPoint3Visible] = useState('none');
  const [contactNamePoint3, setContactNamePoint3] = useState('');
  const [contactPhonePoint3, setContactPhonePoint3] = useState('');
  const [downtimePoint3, setDowntimePoint3] = useState(0);
  const [point4, setPoint4] = useState({
    value: terminalBRFull,
    ll: terminalPoint,
    llm: terminalPointM,
  });
  const [isPoint4TlcBR, setIsPoint4TlcBR] = useState(true);
  //  const [point4, setPoint4] = useState({ value: '', ll: '', llm: '' });
  //  const [isPoint4TlcBR, setIsPoint4TlcBR] = useState(false);
  const [contactNamePoint4, setContactNamePoint4] = useState('');
  const [contactPhonePoint4, setContactPhonePoint4] = useState('');
  const [downtimePoint4, setDowntimePoint4] = useState(0);
  const [comment, setComment] = useState('');
  const [route, setRoute] = useState({});
  const [routes, setRoutes] = useState({});
  const [matrix, setMatrix] = useState({ rows: [] });
  const [allData, setAllData] = useState({});
  const [delivery, setDelivery] = useState({});
  const [routeShow, setRouteShow] = useState(false);
  const [isBRTContainersDrawerDeliveryVisible, setIsBRTContainersDrawerDeliveryVisible] =
    useState(false);
  const [isBRTCargoesDrawerDeliveryVisible, setIsBRTCargoesDrawerDeliveryVisible] = useState(false);
  const [isApplicationRecordSelected, setIsApplicationRecordSelected] = useState(false);
  const [applicationState, setApplicationState] = useState('');
  const [calculateResultShow, setCalculateResultShow] = useState(false);
  const [income, setIncome] = useState(0);
  const [managerConfirmedPrice, setManagerConfirmedPrice] = useState(false);
  const [userConfirmedPrice, setUserConfirmedPrice] = useState(false);

  const [formItems] = Form.useForm();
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

  useEffect(() => {
    console.log('useEffect cntSelectedCount: ', cntSelectedCount);
    // setContainersState();
    console.log(cntSelectedData);
    console.log(crgSelectedData);
    console.log(cntSelectedData?.length, parseInt(cntSelectedData[0]?.weight));
    if (cntSelectedData?.length > 0 && parseInt(cntSelectedData[0]?.weight) >= 0) {
      console.log(truckWeight);
      setTruckWeight(parseInt(cntSelectedData[0].weight) / 1000);
      formItems.setFieldsValue({
        truckWeight: parseInt(cntSelectedData[0].weight) / 1000,
      });
      console.log(truckWeight);
    } else if (crgSelectedData.length > 0 && parseInt(crgSelectedData[0].weight) >= 0) {
      setTruckWeight(parseInt(crgSelectedData[0].weight) / 1000);
      formItems.setFieldsValue({
        truckWeight: parseInt(crgSelectedData[0].weight) / 1000,
      });
    } else {
      setTruckWeight(20);
      formItems.setFieldsValue({
        truckWeight: 20,
      });
    }
    let length = 40;
    if (cntSelectedData.length > 0 && parseInt(cntSelectedData[0].length) >= 0) {
      if (parseInt(cntSelectedData[0].length) <= 20) length = 20;
      else if (parseInt(cntSelectedData[0].length) <= 40) length = 40;
      setTruckLength(length);
      formItems.setFieldsValue({
        truckLength: length,
      });
    } else if (crgSelectedData.length > 0 && parseInt(crgSelectedData[0].length) >= 0) {
      if (parseInt(crgSelectedData[0].length) <= 20) length = 20;
      else if (parseInt(crgSelectedData[0].length) <= 40) length = 40;
      setTruckLength(length);
      formItems.setFieldsValue({
        truckLength: length,
      });
    } else {
      setTruckLength(40);
      formItems.setFieldsValue({
        truckLength: 40,
      });
    }
  }, [cntSelectedCount, crgSelectedCount]);

  useEffect(() => {
    console.log('useEffect point change');
  }, [point1?.ll, point2?.ll, point3?.ll, point4?.ll, isApplicationRecordSelected]);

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
      zbrtLastMileDeliveryApplication({
        account_id: selectedApplication.account_id,
        method: 'GET',
        application_id: selectedApplication.id,
      })
        .then((resp) => {
          console.log('zbrtLastMileDeliveryApplication resp: ', resp);
          setComment(resp.data?.all_data?.comment);
          setAutoCompleteValue1(resp.data?.all_data?.point1?.name);
          if (resp.data?.all_data?.point1?.name !== '') setAutoCompleteDisabled1(true);
          setAutoCompleteValue2(resp.data?.all_data?.point2?.name);
          if (resp.data?.all_data?.point2?.name !== '') setAutoCompleteDisabled2(true);
          setAutoCompleteValue3(resp.data?.all_data?.point3?.name);
          if (resp.data?.all_data?.point3?.name !== '') setAutoCompleteDisabled3(true);
          setAutoCompleteValue4(resp.data?.all_data?.point4?.name);
          if (resp.data?.all_data?.point4?.name !== '') setAutoCompleteDisabled4(true);
          setDeliveryMode(resp.data?.all_data?.deliveryMode);
          setAvoidTolls(resp.data?.all_data?.avoidTolls);
          setCntSelectedData(resp.data?.containers);
          setCrgSelectedData(resp.data?.cargoes);
          if (resp.data?.containers.length > 0) setCntTableDisplay('block');
          if (resp.data?.cargoes.length > 0) setCrgTableDisplay('block');
          if (resp.data?.cargoes.length > 0) setCntCardDisplay('none');
          if (resp.data?.containers.length > 0) setCrgCardDisplay('none');
          setTruckWeight(resp.data?.all_data?.truckWeight);
          formItems.setFieldsValue({
            truckWeight: resp.data?.all_data?.truckWeight,
          });
          setTruckLength(resp.data?.all_data?.truckLength);
          formItems.setFieldsValue({
            truckLength: resp.data?.all_data?.truckLength,
          });
          setTimeStart(resp.data?.all_data?.timeStart);
          setPoint1(resp.data?.all_data?.point1?.point);
          if (resp.data?.all_data?.point1?.point.ll === '37.437244,56.134545')
            setIsPoint1TlcBR(true);
          setContactNamePoint1(resp.data?.all_data?.point1?.contactName);
          setContactPhonePoint1(resp.data?.all_data?.point1?.contactPhone);
          setDowntimePoint1(resp.data?.all_data?.point1?.downtime);
          setPoint2(resp.data?.all_data?.point2?.point);
          if (resp.data?.all_data?.point2?.point.ll === '37.437244,56.134545')
            setIsPoint2TlcBR(true);
          if (resp.data?.all_data?.point2?.name !== '') setPoint2Visible('block');
          setContactNamePoint2(resp.data?.all_data?.point2?.contactName);
          setContactPhonePoint2(resp.data?.all_data?.point2?.contactPhone);
          setDowntimePoint2(resp.data?.all_data?.point2?.downtime);
          setPoint3(resp.data?.all_data?.point3?.point);
          if (resp.data?.all_data?.point3?.point.ll === '37.437244,56.134545')
            setIsPoint3TlcBR(true);
          if (resp.data?.all_data?.point3?.name !== '') setPoint3Visible('block');
          setContactNamePoint3(resp.data?.all_data?.point3?.contactName);
          setContactPhonePoint3(resp.data?.all_data?.point3?.contactPhone);
          setDowntimePoint3(resp.data?.all_data?.point3?.downtime);
          setPoint4(resp.data?.all_data?.point4?.point);
          if (resp.data?.all_data?.point4?.point.ll === '37.437244,56.134545')
            setIsPoint4TlcBR(true);
          setContactNamePoint4(resp.data?.all_data?.point4?.contactName);
          setContactPhonePoint4(resp.data?.all_data?.point4?.contactPhone);
          setDowntimePoint4(resp.data?.all_data?.point4?.downtime);
          setMatrix(resp.data?.matrix);
          setAllData(resp.data?.all_data);
          setDelivery(resp.data?.delivery);
          setApplicationState(resp.data?.application_state);
          setRouteShow(true);
          console.log(formItems);
          //    formItems.setFieldValue("truckWeight", "25");
          //    formItems.resetFields();
          setIsApplicationRecordSelected(true);
          console.log('setDrawerLoading');
          setDrawerLoading(false);
          if (resp.data?.containers.length > 0) setIncome(resp.data?.containers[0].income);
          else if (resp.data?.cargoes.length > 0) setIncome(resp.data?.cargoes[0].income);
          else setIncome(0);
          console.log(formItems);
        })
        .then((resp) => {
              zbrtLastMileDeliveryApplicationRoute({
                account_id: selectedApplication.account_id,
                method: 'GET',
                application_id: selectedApplication.id,
              })
            .then((resp) => {
		    console.log("zbrtLastMileDeliveryApplicationRoute resp: ", resp);
                    setRoute(resp.data?.route);
             });
              zbrtLastMileDeliveryApplicationRoutes({
                account_id: selectedApplication.account_id,
                method: 'GET',
                application_id: selectedApplication.id,
              })
            .then((resp) => {
		    console.log("zbrtLastMileDeliveryApplicationRoutes resp: ", resp);
                    setRoutes(resp.data?.routes);
             });
        })
        .catch(() => console.log('Oops zbrtLastMileDeliveryApplications errors!'));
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
    if (selectedContainer?.container !== undefined) {
      onCntSelect(selectedContainer);
      setTruckWeight(selectedContainer?.container?.weight / 1000);
      setTruckLength((selectedContainer?.container?.length * 30) / 100);
    }
  }, [selectedContainer]);

  useEffect(() => {
    //    console.log('Points changed: ', terminalPoint, point1, point2, point3, point4);
    console.log('Matrix: ', matrix);
    let result = {};
    if (matrix?.rows?.length > 0) {
      let distSum = 0;
      let durSum = 0;
      const matrixLen = matrix.rows.length;
      for (let i = 0; i < matrix.rows.length; i++) {
        if (matrix.rows[i].elements[i]?.status === 'OK') {
          matrix.rows[i].element;
          let newJson = {};
          newJson = {
            dest: matrix.rows[i].elements[i].distance?.value,
            dur: matrix.rows[i].elements[i].duration?.value,
          };
          distSum += parseInt(matrix.rows[i].elements[i].distance?.value);
          durSum += parseInt(matrix.rows[i].elements[i].duration?.value);
          if (matrixLen === 1) {
            newJson['from'] = allData.point1;
            newJson['to'] = allData.point4;
          }
          if (matrixLen === 2 && i === 0) {
            newJson['from'] = allData.point1;
            newJson['to'] = allData.point2;
          }
          if (matrixLen === 2 && i === 1) {
            newJson['from'] = allData.point2;
            newJson['to'] = allData.point4;
          }
          if (matrixLen === 3 && i === 0) {
            newJson['from'] = allData.point1;
            newJson['to'] = allData.point2;
          }
          if (matrixLen === 3 && i === 1) {
            newJson['from'] = allData.point2;
            newJson['to'] = allData.point3;
          }
          if (matrixLen === 3 && i === 2) {
            newJson['from'] = allData.point3;
            newJson['to'] = allData.point4;
          }
          //  j = i+1;
          result['route' + (i + 1)] = newJson;
        }
      }
      const DowntimeSum =
        (allData?.point1?.downtime || 0) +
        (allData?.point2?.downtime || 0) +
        (allData?.point3?.downtime || 0) +
        (allData?.point4?.downtime || 0);
      result['sum'] = {
        dest: distSum,
        dur: durSum,
        from: allData.point1,
        to: allData.point4,
        downtime: DowntimeSum,
      };
    }

    if (allData !== undefined) {
      let matAllData = allData;
      matAllData.result = result;
      setAllData(matAllData);
    }
    console.log('Matrix Result: ', result);
    //  }, [terminalPoint, point1, point2, point3, point4, matrix]);
  }, [matrix]);

  const onBRTContainersDrawerDeliveryClose = () => {
    setIsBRTContainersDrawerDeliveryVisible(false);
  };
  const onBRTCargoesDrawerDeliveryClose = () => {
    setIsBRTCargoesDrawerDeliveryVisible(false);
  };

  const drawerOnClose = () => {
    if (formItems !== null) formItems.resetFields();
    console.log('drawerOnClose', formItems);
    onDrawerDeliveryClose();
    setAutoCompleteValue1(terminalBRFull);
    setAutoCompleteOptions1([]);
    setAutoCompleteDisabled1(true);
    setAutoCompleteValue2('');
    setAutoCompleteOptions2([]);
    setAutoCompleteDisabled2(false);
    setAutoCompleteValue3('');
    setAutoCompleteOptions3([]);
    setAutoCompleteDisabled3(false);
    setAutoCompleteValue4(terminalBRFull);
    setAutoCompleteOptions4([]);
    setAutoCompleteDisabled4(true);
    setDeliveryMode('truck');
    setAvoidTolls(true);
    setPoint1({
      value: terminalBRFull,
      ll: terminalPoint,
      llm: terminalPointM,
    });
    setCntSelectedData([]);
    setCrgSelectedData([]);
    setCntTableDisplay('none');
    setCrgTableDisplay('none');
    setCrgCardDisplay('block');
    setCntCardDisplay('block');
    setTruckWeight(20);
    setTruckLength(40);
    setTimeStart('');
    setIsPoint1TlcBR(true);
    setContactNamePoint1('');
    setContactPhonePoint1('');
    setDowntimePoint1(0);
    setPoint2({ value: '', ll: '', llm: '' });
    setIsPoint2TlcBR(false);
    setPoint2Visible('block');
    setContactNamePoint2('');
    setContactPhonePoint2('');
    setDowntimePoint2(0);
    setPoint3({ value: '', ll: '', llm: '' });
    setIsPoint3TlcBR(false);
    setPoint3Visible('none');
    setComment('');
    setContactNamePoint3('');
    setContactPhonePoint3('');
    setDowntimePoint3(0);
    setPoint4({
      value: terminalBRFull,
      ll: terminalPoint,
      llm: terminalPointM,
    });
    setIsPoint4TlcBR(true);
    setContactNamePoint4('');
    setContactPhonePoint4('');
    setDowntimePoint4(0);
    setRoute({});
    setRoutes({});
    setMatrix({ rows: [] });
    setAllData({});
    setRouteShow(false);
    setIsApplicationRecordSelected(false);
    setDrawerLoading(true);
    setApplicationState('');
    setCalculateResultShow(false);
    setIncome(0);
    console.log('drawerOnClose');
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
      cargo_type: 'cnt',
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
      name: e.load.load_name,
      id: e.id,
      key: e.id,
      weight: e.load.gross_weight,
      qty: e.load.qty,
      created: e.created,
      discharge_event_timestamp: e.discharge_event_timestamp,
      cargo_type: 'cargo',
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

  const addressChange = (searchText, num) => {
    console.log(searchText);
    const options = []; //Давать ли пользователю вводить ненайденный адрес?
    if (
      searchText.length >= 5 &&
      ((num == 1 && !isPoint1TlcBR) ||
        (num === 2 && !isPoint2TlcBR) ||
        (num === 3 && !isPoint3TlcBR) ||
        (num === 4 && !isPoint4TlcBR))
    ) {
      console.log('value: ', searchText);
      const query_string =
        'll=37.620941%2C55.753575&spn=0.1,0.1&attrs=uri' +
        '&results=100&text=' +
        encodeURIComponent(searchText);
      ydxSuggestMaps({
        account_id: kz_account.data?.id,
        method: 'GET',
        query_string,
      })
        .then((json) => {
          console.log('Response: ', json);
          if (json.data.results && json.data.results?.length > 0) {
            if (json.data.results?.length < 30) {
              for (let i = 0; i < json.data.results?.length; i++) {
                const value = json.data.results[i].subtitle?.text
                  ? json.data.results[i].subtitle.text + ', ' + json.data.results[i].title?.text
                  : json.data.results[i].title.text;
                if (json.data.results[i].distance.value < 3000000) {
                  options.push({
                    key: json.data.results[i].uri,
                    //    url: json.results[i].uri,
                    value,
                  });
                }
                //    console.log();
                //     options.push(value);
              }
              console.log('Options', options);
              if (num === 1) {
                setAutoCompleteOptions1(options);
              }
              if (num === 2) {
                setAutoCompleteOptions2(options);
              }
              if (num === 3) {
                setAutoCompleteOptions3(options);
              }
              if (num === 4) {
                setAutoCompleteOptions4(options);
              }
            } else {
              if (num === 1) {
                setAutoCompleteOptions1([]);
              }
              if (num === 2) {
                setAutoCompleteOptions2([]);
              }
              if (num === 3) {
                setAutoCompleteOptions3([]);
              }
              if (num === 4) {
                setAutoCompleteOptions4([]);
              }
            }
          }
        })
        .catch((error) => {
          console.error(error);
          if (num === 1) {
            setAutoCompleteOptions1([]);
          }
          if (num === 2) {
            setAutoCompleteOptions2([]);
          }
          if (num === 3) {
            setAutoCompleteOptions3([]);
          }
          if (num === 4) {
            setAutoCompleteOptions4([]);
          }
        });
    } else {
      if (num === 1) {
        setAutoCompleteOptions1([]);
      }
      if (num === 2) {
        setAutoCompleteOptions2([]);
      }
      if (num === 3) {
        setAutoCompleteOptions3([]);
      }
      if (num === 4) {
        setAutoCompleteOptions4([]);
      }
    }
    //return !searchText ? [] : [{value: "test"}, mockVal(searchText, 2), mockVal(searchText, 3)];
    //  setOptions(options);
  };

  const onAutoCompleteSelect = (data, option, num) => {
    setRouteShow(false);
    console.log('onSelect', data, option.key);
    //  const query_string = 'sco=latlong' + '&format=json' + '&uri=' + option.key;
    const query_string = 'format=json&uri=' + option.key;
    !option?.key || typeof option?.key === 'undefined'
      ? console.log("don't have uri")
      : ydxGeocodeMaps({
          account_id: kz_account.data?.id,
          method: 'GET',
          query_string,
        })
          .then((json) => {
            console.log('Response: ', json?.data);
            //  json.response.GeoObjectCollection?.featureMember[0]?.GeoObject?.metaDataProperty?.Point
            if (
              json?.data?.response &&
              json?.data?.response?.GeoObjectCollection?.featureMember.length > 0
            ) {
              let point = json?.data?.response.GeoObjectCollection?.featureMember[0]?.GeoObject
                ?.Point
                ? json?.data?.response.GeoObjectCollection?.featureMember[0]?.GeoObject?.Point?.pos
                : '';
              console.log(point);
              if (num === 1) {
                setPoint1({
                  value: option?.key,
                  ll: point.replace(' ', ','),
                  llm: point.split(' ').reverse().toString(),
                });
              }
              if (num === 2) {
                setPoint2({
                  value: option?.key,
                  ll: point.replace(' ', ','),
                  llm: point.split(' ').reverse().toString(),
                });
              }
              if (num === 3) {
                setPoint3({
                  value: option?.key,
                  ll: point.replace(' ', ','),
                  llm: point.split(' ').reverse().toString(),
                });
              }
              if (num === 4) {
                setPoint4({
                  value: option?.key,
                  ll: point.replace(' ', ','),
                  llm: point.split(' ').reverse().toString(),
                });
              }
            }
          })
          .catch((error) => {
            console.error(error);
            if (num === 1) {
              setPoint1({ value: '', ll: '', llm: '' });
            }
            if (num === 2) {
              setPoint2({ value: '', ll: '', llm: '' });
            }
            if (num === 3) {
              setPoint3({ value: '', ll: '', llm: '' });
            }
            if (num === 4) {
              setPoint4({ value: '', ll: '', llm: '' });
            }
          });
  };

  const deliveryCalc = () => {
    formItems
      .validateFields()
      .then((a) => {
        console.log(a);
        setDrawerLoading(true);
        //  console.log(point1.ll !== "" && typeof(point1.ll) !== "undefined" && point4.ll !== "" && typeof(point4.ll) !== "undefined");
        console.log('deliveryCalc2');
        console.log(
          'point1: ',
          point1.llm,
          'point2: ',
          point2.llm,
          'point3: ',
          point3.llm,
          'point4: ',
          point4.llm,
        );
        if (
          point1.llm !== '' &&
          point1.llm !== undefined &&
          point4.llm !== '' &&
          point4.llm !== undefined
        ) {
          console.log('In IF point1: ', point1.llm);
          let origin = point1.llm;
          let destinations = point4.llm;
          let waypoints = point1.llm + '|' + point4.llm;
          if (point2.llm !== '' && point2.llm !== undefined && point3.llm === '') {
            console.log('point2: ', point2.ll);
            origin = point1.llm + '|' + point2.llm;
            destinations = point2.llm + '|' + point4.llm;
            if (point4.llm === point1.llm) {
              const point4_correct =
                toString(parseFloat(point4.llm.split(',')[0]) + 0.01) +
                ',' +
                toString(parseFloat(point4.llm.split(',')[1]) + 0.01);
              console.log(point4_correct);
              waypoints = point1.llm + '|' + point2.llm + '|' + point4.llm;
              //      waypoints = point1.llm + '|' + point2.llm + '|' + point4_correct;
            } else {
              waypoints = point1.llm + '|' + point2.llm + '|' + point4.llm;
            }
          }
          if (
            point2.llm !== '' &&
            point2.llm !== undefined &&
            point3.llm !== '' &&
            point3.llm !== undefined
          ) {
            origin = point1.llm + '|' + point2.llm + '|' + point3.llm;
            destinations = point2.llm + '|' + point3.llm + '|' + point4.llm;
            if (point4.llm === point1.llm) {
              const point4_correct =
                (parseFloat(point4.llm.split(',')[0]) + 0.01).toString() +
                ',' +
                (parseFloat(point4.llm.split(',')[1]) + 0.01).toString();
              waypoints = point1.llm + '|' + point2.llm + '|' + point3.llm + '|' + point4_correct;
            } else {
              waypoints = point1.llm + '|' + point2.llm + '|' + point3.llm + '|' + point4.llm;
            }
          }
          // Origin: Из каждой начальной точки строятся маршруты во все конечные точки.
          // Waypoints: Точки маршрутов, указанные в десятичных градусах
          console.log('Destination: ', destinations);
          console.log('origin: ', origin);

          const allData = {
            comment: comment,
            deliveryMode: deliveryMode,
            timeStart: timeStart,
            truckWeight: truckWeight,
            truckLength: truckLength,
            avoidTolls: avoidTolls,
            point1: {
              point: point1,
              name: autoCompleteValue1,
              contactName: contactNamePoint1,
              contactPhone: contactPhonePoint1,
              downtime: downtimePoint1,
            },
            point2: {
              point: point2,
              name: autoCompleteValue2,
              contactName: contactNamePoint2,
              contactPhone: contactPhonePoint2,
              downtime: downtimePoint2,
            },
            point3: {
              point: point3,
              name: autoCompleteValue3,
              contactName: contactNamePoint3,
              contactPhone: contactPhonePoint3,
              downtime: downtimePoint3,
            },
            point4: {
              point: point4,
              name: autoCompleteValue4,
              contactName: contactNamePoint4,
              contactPhone: contactPhonePoint4,
              downtime: downtimePoint4,
            },
          };

          console.log(allData);
          setAllData(allData);

          let matrix_qs =
            'origins=' +
            origin +
            '&destinations=' +
            destinations + // "25.225335,55.254270|25.230278,55.261586"
            '&mode=' +
            deliveryMode;
          let route_qs = 'waypoints=' + waypoints + '&mode=' + deliveryMode;
          if (timeStart !== '' && Date.parse(timeStart) > Date.now() + 3600) {
            console.log('timeStart: ', timeStart);
            console.log(Date.parse(timeStart));
            const departureTimeUnix = Math.floor(Date.parse(timeStart) / 1000);
            console.log('departure_time_unix: ', departureTimeUnix);
            matrix_qs += '&departure_time=' + departureTimeUnix;
            route_qs += '&departure_time=' + departureTimeUnix;
          }
          if (avoidTolls) {
            matrix_qs += '&avoid_tolls=true';
            route_qs += '&avoid_tolls=true';
          }
          if (deliveryMode === 'truck' && truckWeight !== '' && truckWeight < 20) {
            //      matrix_qs += '&weight=' + truckWeight;
            //      route_qs += '&weight=' + truckWeight;
            matrix_qs += '&weight=20';
            route_qs += '&weight=20';
          }
          if (deliveryMode === 'truck' && truckWeight !== '' && truckWeight >= 20) {
            matrix_qs += '&weight=' + truckWeight;
            route_qs += '&weight=' + truckWeight;
          }
          if (deliveryMode === 'truck' && truckLength !== '' && truckLength > 0) {
            matrix_qs += '&length=' + truckLength;
            route_qs += '&length=' + truckLength;
          }
          //      fetch(matrix_url)
          //        .then((response) => response.json())
          //        .then((json) => {
          ydxDistanceMatrixMaps({
            account_id: kz_account.data?.id,
            method: 'GET',
            query_string: matrix_qs,
          })
            .then((json) => {
              console.log('Response: ', json);
              setMatrix(json.data);
              setRouteShow(true);
            })
            .catch((error) => {
              console.error(error);
            });

          //      fetch(route_url)
          //        .then((response) => response.json())
          //        .then((json) => {
          ydxRouteMaps({
            account_id: kz_account.data?.id,
            method: 'GET',
            query_string: route_qs,
          })
            .then((json) => {
              console.log('Response: ', json);
              const legs = json.data.route?.legs || [];
              let routes_req = {
                route1_dur: 0.0,
                route1_dest: 0.0,
                route2_dur: 0.0,
                route2_dest: 0.0,
                route3_dur: 0.0,
                route3_dest: 0.0,
                routeall_dur: 0.0,
                routeall_dest: 0.0,
                minl1: 360.0,
                minl2: 360.0,
                maxl1: 0.0,
                maxl2: 0.0,
                suml1: 0.0,
                suml2: 0.0,
                coordinates: [],
                count: 0,
              };
              for (let i = 0; i < legs.length; i++) {
                if (legs[0].status === 'OK') {
                  const steps = legs[i].steps;
                  for (let j = 0; j < steps.length; j++) {
                    if (i === 0) {
                      routes_req.route1_dur = routes_req.route1_dur + parseFloat(steps[j].duration);
                      routes_req.route1_dest = routes_req.route1_dest + parseFloat(steps[j].length);
                    }
                    if (i === 1) {
                      routes_req.route2_dur = routes_req.route2_dur + parseFloat(steps[j].duration);
                      routes_req.route2_dest = routes_req.route2_dest + parseFloat(steps[j].length);
                    }
                    if (i === 2) {
                      routes_req.route3_dur = routes_req.route3_dur + parseFloat(steps[j].duration);
                      routes_req.route3_dest = routes_req.route3_dest + parseFloat(steps[j].length);
                    }
                    routes_req.routeall_dur =
                      routes_req.routeall_dur + parseFloat(steps[j].duration);
                    routes_req.routeall_dest =
                      routes_req.routeall_dest + parseFloat(steps[j].length);
                    const points = steps[j].polyline.points;
                    let newPoints = [];
                    for (let k = 0; k < points.length; k++) {
                      const p = points[k].reverse();
                      if (p[0] < routes_req.minl1) {
                        routes_req.minl1 = p[0];
                      }
                      if (p[1] < routes_req.minl2) {
                        routes_req.minl2 = p[1];
                      }
                      if (p[0] > routes_req.maxl1) {
                        routes_req.maxl1 = p[0];
                      }
                      if (p[1] > routes_req.maxl2) {
                        routes_req.maxl2 = p[1];
                      }
                      routes_req.suml1 += p[0];
                      routes_req.suml2 += p[1];
                      newPoints.push(p);
                    }
                    routes_req.coordinates = routes_req.coordinates.concat(newPoints);
                  }
                }
              }
              routes_req.count = routes_req.coordinates.length;
              routes_req.center = [
                (routes_req.suml1 / routes_req.count).toString(),
                (routes_req.suml2 / routes_req.count).toString(),
              ];
              console.log(routes_req);
              setRoutes(routes_req);

              const routeFeature = {
                type: 'Feature',
                id: 'ymaps3x0-route-truck-feature-0',
                geometry: {
                  type: 'LineString',
                  coordinates: routes_req.coordinates,
                },
                properties: {
                  flags: {
                    hasTolls: avoidTolls,
                    hasNonTransactionalTolls: avoidTolls,
                  },
                  bounds: [
                    [routes_req.minl1, routes_req.minl2],
                    [routes_req.maxl1, routes_req.maxl2],
                  ],
                },
              };
              console.log(routeFeature);
              setRoute(routeFeature);
              setCalculateResultShow(true);
              //  setRoute(json);
            })
            .catch((a) => {
              console.log(a);
            });
        }
        setDrawerLoading(false);
      })
      .catch((error) => {
        console.error(error);
      });
  };

  const onApplicationSave = () => {
    console.log('a');
    if (timeStart === '' || truckWeight === 0 || truckLength === 0) {
      console.log(timeStart === '', truckWeight === 0, truckLength === 0);
      message.error(
        formatMessage({
          id: 'core.DeliveryFormNotEnter',
          defaultMessage: 'All fields have to be enter!',
        }) + '!',
      );
      return;
    }
    setDrawerLoading(true);
    formItems.validateFields().then((a) => {
      console.log(applicationState);
      //  if(applicationState === undefined || applicationState === 'request') deliveryCalc();
      setDrawerLoading(true);
      let allDataCheck = allData;
      if (allData.point1 === undefined) {
        allDataCheck = {
          comment: comment,
          deliveryMode: deliveryMode,
          timeStart: timeStart,
          truckWeight: truckWeight,
          truckLength: truckLength,
          avoidTolls: avoidTolls,
          result: allData.result,
          point1: {
            point: point1,
            name: autoCompleteValue1,
            contactName: contactNamePoint1,
            contactPhone: contactPhonePoint1,
            downtime: downtimePoint1,
          },
          point2: {
            point: point2,
            name: autoCompleteValue2,
            contactName: contactNamePoint2,
            contactPhone: contactPhonePoint2,
            downtime: downtimePoint2,
          },
          point3: {
            point: point3,
            name: autoCompleteValue3,
            contactName: contactNamePoint3,
            contactPhone: contactPhonePoint3,
            downtime: downtimePoint3,
          },
          point4: {
            point: point4,
            name: autoCompleteValue4,
            contactName: contactNamePoint4,
            contactPhone: contactPhonePoint4,
            downtime: downtimePoint4,
          },
        };
      }
      //  const dateDelivery = new Date(timeStart);
      const applicationDataBag = {
        //   data: {
        all_data: allDataCheck,
        delivery: delivery,
        routes: routes,
        route: route,
        matrix: matrix,
        containers: cntSelectedData,
        cargoes: crgSelectedData,
        delivery_date: timeStart,
        //  delivery_date: dateToGregorian(dateDelivery),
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
    ['in_work', 'commited', 'processing', 'success', 'closed', 'canceled'];
    if (applicationState === 'request' && managerConfirmedPrice)
      applicationDataBag.application_state = 'in_work';
    else if (applicationState === 'in_work' && userConfirmedPrice)
      applicationDataBag.application_state = 'commited';
    else if (applicationState === 'canceled' && userConfirmedPrice)
      applicationDataBag.application_state = 'request';
    else applicationDataBag.application_state = applicationState;
    applicationDataBag.all_data.container = selectedApplication.all_data.container;
    console.log('applicationDataBag: ', applicationDataBag);
    if (applicationDataBag.containers.length > 0) applicationDataBag.containers[0].income = income;
    if (applicationDataBag.cargoes.length > 0) applicationDataBag.cargoes[0].income = income;
    zbrtLastMileDeliveryApplication({
      account_id: selectedApplication.account_id,
      application_id: selectedApplication.id,
      method: 'POST',
      data: applicationDataBag,
    }).then((result) => {
      console.log('zbrtLastMileDeliveryApplication result: ', result);
      formItems.resetFields();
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

  const createApplication = (applicationDataBag) => {
    applicationDataBag.application_state = 'request';
    zbrtLastMileDeliveryApplications({
      account_id: child_account?.data?.id ? child_account?.data?.id : kz_account?.data?.id,
      method: 'PUT',
      data: applicationDataBag,
    }).then((result) => {
      console.log('zbrtLastMileDeliveryApplications result: ', result);
      formItems.resetFields();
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

  const inputStyle = { maxWidth: '100%' };
  //  const [phoneValue, setphoneValue] = useState('');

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
    <>
      <Drawer
        title={
          <>
            <b style={{ color: settings.primaryColor }}>
              {`${formatMessage({
                id: 'core.LastMileDeliveryApplication',
                defaultMessage: 'Last mile delivery application',
              })} `}
            </b>
          </>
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
        open={isCntDrawerDeliveryVisible}
      >
        <Items
          formItems={formItems}
          addressChange={addressChange}
          autoCompleteDisabled1={autoCompleteDisabled1}
          autoCompleteDisabled2={autoCompleteDisabled2}
          autoCompleteDisabled3={autoCompleteDisabled3}
          autoCompleteDisabled4={autoCompleteDisabled4}
          autoCompleteOptions1={autoCompleteOptions1}
          autoCompleteOptions2={autoCompleteOptions2}
          autoCompleteOptions3={autoCompleteOptions3}
          autoCompleteOptions4={autoCompleteOptions4}
          autoCompleteValue1={autoCompleteValue1}
          autoCompleteValue2={autoCompleteValue2}
          autoCompleteValue3={autoCompleteValue3}
          autoCompleteValue4={autoCompleteValue4}
          avoidTolls={avoidTolls}
          cntCardDisplay={cntCardDisplay}
          cntSelectedData={cntSelectedData}
          cntTableDisplay={cntTableDisplay}
          comment={comment}
          contactNamePoint1={contactNamePoint1}
          contactNamePoint2={contactNamePoint2}
          contactNamePoint3={contactNamePoint3}
          contactNamePoint4={contactNamePoint4}
          contactPhonePoint1={contactPhonePoint1}
          contactPhonePoint2={contactPhonePoint2}
          contactPhonePoint3={contactPhonePoint3}
          contactPhonePoint4={contactPhonePoint4}
          crgCardDisplay={crgCardDisplay}
          crgSelectedData={crgSelectedData}
          crgTableDisplay={crgTableDisplay}
          deliveryCalc={deliveryCalc}
          deliveryMode={deliveryMode}
          downtimePoint1={downtimePoint1}
          downtimePoint2={downtimePoint2}
          downtimePoint3={downtimePoint3}
          downtimePoint4={downtimePoint4}
          isPoint1TlcBR={isPoint1TlcBR}
          isPoint2TlcBR={isPoint2TlcBR}
          isPoint3TlcBR={isPoint3TlcBR}
          isPoint4TlcBR={isPoint4TlcBR}
          income={income}
          onAutoCompleteSelect={onAutoCompleteSelect}
          onApplicationSave={onApplicationSave}
          point1={point1}
          point2={point2}
          point3={point3}
          point2Visible={point2Visible}
          point3Visible={point3Visible}
          point4={point4}
          route={route}
          routes={routes}
          routeShow={routeShow}
          selectedApplication={selectedApplication}
          selectedCnt={selectedCnt}
          selectedCrg={selectedCrg}
          setAutoCompleteDisabled1={setAutoCompleteDisabled1}
          setAutoCompleteDisabled2={setAutoCompleteDisabled2}
          setAutoCompleteDisabled3={setAutoCompleteDisabled3}
          setAutoCompleteDisabled4={setAutoCompleteDisabled4}
          setAutoCompleteValue1={setAutoCompleteValue1}
          setAutoCompleteValue2={setAutoCompleteValue2}
          setAutoCompleteValue3={setAutoCompleteValue3}
          setAutoCompleteValue4={setAutoCompleteValue4}
          setAvoidTolls={setAvoidTolls}
          setComment={setComment}
          setContactNamePoint1={setContactNamePoint1}
          setContactNamePoint2={setContactNamePoint2}
          setContactNamePoint3={setContactNamePoint3}
          setContactNamePoint4={setContactNamePoint4}
          setContactPhonePoint1={setContactPhonePoint1}
          setContactPhonePoint2={setContactPhonePoint2}
          setContactPhonePoint3={setContactPhonePoint3}
          setContactPhonePoint4={setContactPhonePoint4}
          //  setDeliveryMode={setDeliveryMode}
          setDowntimePoint1={setDowntimePoint1}
          setDowntimePoint2={setDowntimePoint2}
          setDowntimePoint3={setDowntimePoint3}
          setDowntimePoint4={setDowntimePoint4}
          setIncome={setIncome}
          setIsBRTCargoesDrawerDeliveryVisible={setIsBRTCargoesDrawerDeliveryVisible}
          setIsBRTContainersDrawerDeliveryVisible={setIsBRTContainersDrawerDeliveryVisible}
          setIsPoint1TlcBR={setIsPoint1TlcBR}
          setIsPoint2TlcBR={setIsPoint2TlcBR}
          setIsPoint3TlcBR={setIsPoint3TlcBR}
          setIsPoint4TlcBR={setIsPoint4TlcBR}
          setPoint1={setPoint1}
          setPoint2={setPoint2}
          setPoint2Visible={setPoint2Visible}
          setPoint3={setPoint3}
          setPoint3Visible={setPoint3Visible}
          setPoint4={setPoint4}
          setRouteShow={setRouteShow}
          setTimeStart={setTimeStart}
          setTruckLength={setTruckLength}
          setTruckWeight={setTruckWeight}
          terminalBRFull={terminalBRFull}
          terminalPoint={terminalPoint}
          terminalPointM={terminalPointM}
          timeStart={timeStart}
          truckLength={truckLength}
          truckWeight={truckWeight}
          applicationState={applicationState}
          calculateResultShow={calculateResultShow}
          setCalculateResultShow={setCalculateResultShow}
          managerConfirmedPrice={managerConfirmedPrice}
          setManagerConfirmedPrice={setManagerConfirmedPrice}
          userConfirmedPrice={userConfirmedPrice}
          setUserConfirmedPrice={setUserConfirmedPrice}
          stateList={stateList}
        />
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
          selectedApplication={selectedApplication}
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
    </>
  );
};

const ContainerDrawerDelivery = (props) => {
  return (
    <App>
      <ContainerDrawerDeliveryData {...props} />
    </App>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(ContainerDrawerDelivery);
