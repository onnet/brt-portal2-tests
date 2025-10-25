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

import {
  zbrtLastMileDeliveryApplication,
  zbrtLastMileDeliveryApplicationConfirm,
  zbrtLastMileDeliveryApplicationRoute,
  zbrtLastMileDeliveryApplicationRoutes,
  zbrtLastMileDeliveryApplications,
} from '@/pages/brt-portal/services/zbrt';
import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import {
  ydx_build_matrix_qs,
  ydx_build_route_qs,
  ydx_distance_matrix_maps,
  ydx_geocode_maps,
  ydx_route_maps,
  ydx_suggest_maps,
} from '@/pages/brt-portal/utils/ydx_subroutine';
import { DeleteOutlined } from '@ant-design/icons';
import { App, Button, Drawer, Form, Tooltip } from 'antd';
import parsePhoneNumber from 'libphonenumber-js';
import { useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import BRTCargoesDrawerDelivery from '../cargoes/BRTCargoesDrawerDelivery';
import BRTContainersDrawerDelivery from '../containers/BRTContainersDrawerDelivery';
import Items from './ContainerDrawerDeliveryItems';

const TERMINAL_FULL =
  'Контейнерный терминал · Белый Раст, Белый Раст, 112№9, Терминальный-логистический центр Белый Раст';
const TERMINAL_POINT = '37.437244,56.134545';
const TERMINAL_POINT_M = '56.134545,37.437244';
const STATE_LIST = ['in_work', 'commited', 'processing', 'success', 'closed', 'canceled'];

const ContainerDrawerDeliveryData = (props) => {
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

  const { formatMessage } = useIntl();
  const { message } = App.useApp();
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });

  const [formItems] = Form.useForm();

  // Selected items
  const [cntSelectedData, setCntSelectedData] = useState([]);
  const [cntSelectedCount, setCntSelectedCount] = useState(0);
  const [crgSelectedData, setCrgSelectedData] = useState([]);
  const [crgSelectedCount, setCrgSelectedCount] = useState(0);

  // UI toggles
  const [cntTableDisplay, setCntTableDisplay] = useState('none');
  const [cntCardDisplay, setCntCardDisplay] = useState('block');
  const [crgTableDisplay, setCrgTableDisplay] = useState('none');
  const [crgCardDisplay, setCrgCardDisplay] = useState('block');

  // Autocomplete
  const [autoCompleteValue1, setAutoCompleteValue1] = useState(TERMINAL_FULL);
  const [autoCompleteOptions1, setAutoCompleteOptions1] = useState([]);
  const [autoCompleteDisabled1, setAutoCompleteDisabled1] = useState(true);

  const [autoCompleteValue2, setAutoCompleteValue2] = useState('');
  const [autoCompleteOptions2, setAutoCompleteOptions2] = useState([]);
  const [autoCompleteDisabled2, setAutoCompleteDisabled2] = useState(false);

  const [autoCompleteValue3, setAutoCompleteValue3] = useState('');
  const [autoCompleteOptions3, setAutoCompleteOptions3] = useState([]);
  const [autoCompleteDisabled3, setAutoCompleteDisabled3] = useState(false);

  const [autoCompleteValue4, setAutoCompleteValue4] = useState(TERMINAL_FULL);
  const [autoCompleteOptions4, setAutoCompleteOptions4] = useState([]);
  const [autoCompleteDisabled4, setAutoCompleteDisabled4] = useState(true);

  // Delivery params
  const [deliveryMode, setDeliveryMode] = useState('truck');
  const [avoidTolls, setAvoidTolls] = useState(true);
  const [timeStart, setTimeStart] = useState('');
  const [truckWeight, setTruckWeight] = useState(20);
  const [truckLength, setTruckLength] = useState(40);

  // Points
  const defaultPoint = { value: TERMINAL_FULL, ll: TERMINAL_POINT, llm: TERMINAL_POINT_M };
  const emptyPoint = { value: '', ll: '', llm: '' };

  const [point1, setPoint1] = useState(defaultPoint);
  const [isPoint1TlcBR, setIsPoint1TlcBR] = useState(true);
  const [contactNamePoint1, setContactNamePoint1] = useState('');
  const [contactPhonePoint1, setContactPhonePoint1] = useState('');
  const [downtimePoint1, setDowntimePoint1] = useState(0);

  const [point2, setPoint2] = useState(emptyPoint);
  const [isPoint2TlcBR, setIsPoint2TlcBR] = useState(false);
  const [point2Visible, setPoint2Visible] = useState('block');
  const [contactNamePoint2, setContactNamePoint2] = useState('');
  const [contactPhonePoint2, setContactPhonePoint2] = useState('');
  const [downtimePoint2, setDowntimePoint2] = useState(0);

  const [point3, setPoint3] = useState(emptyPoint);
  const [isPoint3TlcBR, setIsPoint3TlcBR] = useState(false);
  const [point3Visible, setPoint3Visible] = useState('none');
  const [contactNamePoint3, setContactNamePoint3] = useState('');
  const [contactPhonePoint3, setContactPhonePoint3] = useState('');
  const [downtimePoint3, setDowntimePoint3] = useState(0);

  const [point4, setPoint4] = useState(defaultPoint);
  const [isPoint4TlcBR, setIsPoint4TlcBR] = useState(true);
  const [contactNamePoint4, setContactNamePoint4] = useState('');
  const [contactPhonePoint4, setContactPhonePoint4] = useState('');
  const [downtimePoint4, setDowntimePoint4] = useState(0);

  // Calculation & route
  const [comment, setComment] = useState('');
  const [route, setRoute] = useState({});
  const [routes, setRoutes] = useState({});
  const [matrix, setMatrix] = useState({ rows: [] });
  const [allData, setAllData] = useState({});
  const [delivery, setDelivery] = useState({});
  const [routeShow, setRouteShow] = useState(false);
  const [calculateResultShow, setCalculateResultShow] = useState(false);

  // Drawer & modals
  const [isBRTContainersDrawerDeliveryVisible, setIsBRTContainersDrawerDeliveryVisible] =
    useState(false);
  const [isBRTCargoesDrawerDeliveryVisible, setIsBRTCargoesDrawerDeliveryVisible] = useState(false);

  // Application state
  const [isApplicationRecordSelected, setIsApplicationRecordSelected] = useState(false);
  const [applicationState, setApplicationState] = useState('');
  const [income, setIncome] = useState(0);
  const [managerConfirmedPrice, setManagerConfirmedPrice] = useState(false);
  const [userConfirmedPrice, setUserConfirmedPrice] = useState(false);

  // Keep truck params in sync when selection changes
  useEffect(() => {
    const firstCnt = cntSelectedData[0];
    const firstCrg = crgSelectedData[0];

    if (firstCnt?.weight >= 0) {
      const w = parseInt(firstCnt.weight, 10) / 1000;
      setTruckWeight(w);
      formItems.setFieldsValue({ truckWeight: w });
    } else if (firstCrg?.weight >= 0) {
      const w = parseInt(firstCrg.weight, 10) / 1000;
      setTruckWeight(w);
      formItems.setFieldsValue({ truckWeight: w });
    } else {
      setTruckWeight(20);
      formItems.setFieldsValue({ truckWeight: 20 });
    }

    let length = 40;
    if (firstCnt?.length >= 0) {
      const parsed = parseInt(firstCnt.length, 10);
      length = parsed <= 20 ? 20 : 40;
      setTruckLength(length);
      formItems.setFieldsValue({ truckLength: length });
    } else if (firstCrg?.length >= 0) {
      const parsed = parseInt(firstCrg.length, 10);
      length = parsed <= 20 ? 20 : 40;
      setTruckLength(length);
      formItems.setFieldsValue({ truckLength: length });
    } else {
      setTruckLength(40);
      formItems.setFieldsValue({ truckLength: 40 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cntSelectedCount, crgSelectedCount]);

  useEffect(() => {
    // recompute matrix-derived summary when matrix changes
    if (!matrix?.rows?.length) return;

    let distSum = 0;
    let durSum = 0;
    const result = {};

    const rows = matrix.rows;
    const len = rows.length;

    rows.forEach((row, i) => {
      const element = row.elements?.[i];
      if (element?.status === 'OK') {
        const segment = {
          dest: element.distance?.value || 0,
          dur: element.duration?.value || 0,
        };
        distSum += Number(element.distance?.value || 0);
        durSum += Number(element.duration?.value || 0);

        if (len === 1) {
          segment.from = allData.point1;
          segment.to = allData.point4;
        } else if (len === 2) {
          if (i === 0) {
            segment.from = allData.point1;
            segment.to = allData.point2;
          } else {
            segment.from = allData.point2;
            segment.to = allData.point4;
          }
        } else if (len === 3) {
          if (i === 0) {
            segment.from = allData.point1;
            segment.to = allData.point2;
          } else if (i === 1) {
            segment.from = allData.point2;
            segment.to = allData.point3;
          } else {
            segment.from = allData.point3;
            segment.to = allData.point4;
          }
        }

        result[`route${i + 1}`] = segment;
      }
    });

    const downtimeSum =
      (allData?.point1?.downtime || 0) +
      (allData?.point2?.downtime || 0) +
      (allData?.point3?.downtime || 0) +
      (allData?.point4?.downtime || 0);

    result.sum = {
      dest: distSum,
      dur: durSum,
      from: allData.point1,
      to: allData.point4,
      downtime: downtimeSum,
    };

    setAllData((prev) => ({ ...prev, result }));
  }, [matrix, allData.point1, allData.point2, allData.point3, allData.point4]);

  // When a selected application is provided - load it
  useEffect(() => {
    if (!selectedApplication || isApplicationRecordSelected) {
      if (selectedApplication === false || selectedApplication === undefined)
        setDrawerLoading(false);
      return;
    }

    const { account_id, id } = selectedApplication;
    if (account_id === undefined || id === undefined) {
      setDrawerLoading(false);
      return;
    }

    updateSelectedApplicationIdState();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedApplication]);

  useEffect(() => {
    if (selectedContainer?.container) {
      onCntSelect(selectedContainer);
      setTruckWeight(selectedContainer.container.weight / 1000);
      setTruckLength((selectedContainer.container.length * 30) / 100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedContainer]);

  const updateSelectedApplicationIdState = () => {
    const { account_id, id } = selectedApplication;

    setDrawerLoading(true);

    zbrtLastMileDeliveryApplication({
      account_id,
      method: 'GET',
      application_id: id,
    })
      .then((resp) => {
        const data = resp.data || {};
        const ad = data.all_data || {};

        setComment(ad.comment || '');
        setAutoCompleteValue1(ad.point1?.name || TERMINAL_FULL);
        setAutoCompleteDisabled1(Boolean(ad.point1?.name));
        setAutoCompleteValue2(ad.point2?.name || '');
        setAutoCompleteDisabled2(Boolean(ad.point2?.name));
        setAutoCompleteValue3(ad.point3?.name || '');
        setAutoCompleteDisabled3(Boolean(ad.point3?.name));
        setAutoCompleteValue4(ad.point4?.name || TERMINAL_FULL);
        setAutoCompleteDisabled4(Boolean(ad.point4?.name));

        setDeliveryMode(ad.deliveryMode || 'truck');
        setAvoidTolls(Boolean(ad.avoidTolls));

        setCntSelectedData(resp.data.containers || []);
        setCrgSelectedData(resp.data.cargoes || []);
        setCntTableDisplay((resp.data.containers || []).length ? 'block' : 'none');
        setCrgTableDisplay((resp.data.cargoes || []).length ? 'block' : 'none');
        setCrgCardDisplay((resp.data.cargoes || []).length ? 'block' : 'none');
        setCntCardDisplay((resp.data.containers || []).length ? 'block' : 'none');

        setTruckWeight(ad.truckWeight || 20);
        formItems.setFieldsValue({ truckWeight: ad.truckWeight || 20 });

        setTruckLength(ad.truckLength || 40);
        formItems.setFieldsValue({ truckLength: ad.truckLength || 40 });

        setTimeStart(ad.timeStart || '');

        setPoint1(ad.point1?.point || defaultPoint);
        setIsPoint1TlcBR(ad.point1?.point?.ll === TERMINAL_POINT);

        setContactNamePoint1(ad.point1?.contactName || '');
        setContactPhonePoint1(ad.point1?.contactPhone || '');
        setDowntimePoint1(ad.point1?.downtime || 0);

        setPoint2(ad.point2?.point || emptyPoint);
        setIsPoint2TlcBR(ad.point2?.point?.ll === TERMINAL_POINT);
        if (ad.point2?.name) setPoint2Visible('block');

        setContactNamePoint2(ad.point2?.contactName || '');
        setContactPhonePoint2(ad.point2?.contactPhone || '');
        setDowntimePoint2(ad.point2?.downtime || 0);

        setPoint3(ad.point3?.point || emptyPoint);
        setIsPoint3TlcBR(ad.point3?.point?.ll === TERMINAL_POINT);
        if (ad.point3?.name) setPoint3Visible('block');

        setContactNamePoint3(ad.point3?.contactName || '');
        setContactPhonePoint3(ad.point3?.contactPhone || '');
        setDowntimePoint3(ad.point3?.downtime || 0);

        setPoint4(ad.point4?.point || defaultPoint);
        setIsPoint4TlcBR(ad.point4?.point?.ll === TERMINAL_POINT);

        setContactNamePoint4(ad.point4?.contactName || '');
        setContactPhonePoint4(ad.point4?.contactPhone || '');
        setDowntimePoint4(ad.point4?.downtime || 0);

        setMatrix(resp.data.matrix || { rows: [] });
        setAllData(ad || {});
        setDelivery(resp.data.delivery || {});
        setApplicationState(resp.data.application_state || '');
        setRouteShow(resp.data.matrix?.rows ? rtue : false);
        setIsApplicationRecordSelected(true);

        setIncome(resp.data.containers?.[0]?.income ?? resp.data.cargoes?.[0]?.income ?? 0);
      })
      .catch(() => {
        // load error
      })
      .finally(() => {
        // fetch route and routes in parallel
        zbrtLastMileDeliveryApplicationRoute({
          account_id: selectedApplication.account_id,
          method: 'GET',
          application_id: selectedApplication.id,
        }).then((r) => setRoute(r.data?.route || {}));

        zbrtLastMileDeliveryApplicationRoutes({
          account_id: selectedApplication.account_id,
          method: 'GET',
          application_id: selectedApplication.id,
        }).then((r) => setRoutes(r.data?.routes || {}));

        setDrawerLoading(false);
      });
  };

  const drawerOnClose = () => {
    formItems.resetFields();
    onDrawerDeliveryClose();

    // reset relevant states
    setAutoCompleteValue1(TERMINAL_FULL);
    setAutoCompleteOptions1([]);
    setAutoCompleteDisabled1(true);

    setAutoCompleteValue2('');
    setAutoCompleteOptions2([]);
    setAutoCompleteDisabled2(false);

    setAutoCompleteValue3('');
    setAutoCompleteOptions3([]);
    setAutoCompleteDisabled3(false);

    setAutoCompleteValue4(TERMINAL_FULL);
    setAutoCompleteOptions4([]);
    setAutoCompleteDisabled4(true);

    setDeliveryMode('truck');
    setAvoidTolls(true);

    setPoint1(defaultPoint);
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

    setPoint2(emptyPoint);
    setIsPoint2TlcBR(false);
    setPoint2Visible('block');
    setContactNamePoint2('');
    setContactPhonePoint2('');
    setDowntimePoint2(0);

    setPoint3(emptyPoint);
    setIsPoint3TlcBR(false);
    setPoint3Visible('none');
    setComment('');
    setContactNamePoint3('');
    setContactPhonePoint3('');
    setDowntimePoint3(0);

    setPoint4(defaultPoint);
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
  };

  // Selection handlers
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
    setCntSelectedData((prev) => {
      const next = [...prev, data];
      if (next.length) {
        setCntTableDisplay('block');
        setCrgCardDisplay('none');
      }
      return next;
    });
    setCntSelectedCount((c) => c + 1);
  };

  const onCntUnSelect = (e) => {
    setCntSelectedData((prev) => {
      const filtered = prev.filter((item) => item.id !== e.id);
      if (!filtered.length) {
        setCntTableDisplay('none');
        setCrgTableDisplay('none');
        setCrgCardDisplay('block');
      }
      return filtered;
    });
    setCntSelectedCount((c) => c + 1);
  };

  const onCrgSelect = (e) => {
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
    setCrgSelectedData((prev) => {
      const next = [...prev, data];
      if (next.length) {
        setCrgTableDisplay('block');
        setCntCardDisplay('none');
      }
      return next;
    });
    setCrgSelectedCount((c) => c + 1);
  };

  const onCrgUnSelect = (e) => {
    setCrgSelectedData((prev) => {
      const filtered = prev.filter((item) => item.id !== e.id);
      if (!filtered.length) {
        setCrgTableDisplay('none');
        setCntTableDisplay('none');
        setCntCardDisplay('block');
      }
      return filtered;
    });
    setCrgSelectedCount((c) => c + 1);
  };

  // Address autocomplete
  const addressChange = (searchText, num) => {
    const options = [];
    const shouldSuggest =
      searchText.length >= 5 &&
      ((num === 1 && !isPoint1TlcBR) ||
        (num === 2 && !isPoint2TlcBR) ||
        (num === 3 && !isPoint3TlcBR) ||
        (num === 4 && !isPoint4TlcBR));

    if (!shouldSuggest) {
      if (num === 1) setAutoCompleteOptions1([]);
      if (num === 2) setAutoCompleteOptions2([]);
      if (num === 3) setAutoCompleteOptions3([]);
      if (num === 4) setAutoCompleteOptions4([]);
      return;
    }

    const query_string =
      'll=37.620941%2C55.753575&spn=0.1,0.1&attrs=uri&results=100&text=' +
      encodeURIComponent(searchText);

    ydx_suggest_maps({
      setAutoCompleteOptions1,
      setAutoCompleteOptions2,
      setAutoCompleteOptions3,
      setAutoCompleteOptions4,
      query_string,
      num,
      options,
    });
  };

  const onAutoCompleteSelect = (value, option, num) => {
    setRouteShow(false);
    if (!option?.key) return;
    const query_string = 'format=json&uri=' + option.key;
    ydx_geocode_maps({ query_string, num, option, setPoint1, setPoint2, setPoint3, setPoint4 });
  };

  // Calculate delivery: build matrix and routes
  const deliveryCalc = () => {
    formItems
      .validateFields()
      .then(() => {
        setDrawerLoading(true);

        if (!point1.llm || !point4.llm) {
          setDrawerLoading(false);
          return;
        }

        // Build origin/destinations/waypoints depending on points present
        let origin = point1.llm;
        let destinations = point4.llm;
        let waypoints = `${point1.llm}|${point4.llm}`;

        if (point2.llm && !point3.llm) {
          origin = `${point1.llm}|${point2.llm}`;
          destinations = `${point2.llm}|${point4.llm}`;

          if (point4.llm === point1.llm) {
            // avoid identical points (tiny offset)
            waypoints = `${point1.llm}|${point2.llm}|${point4.llm}`;
          } else {
            waypoints = `${point1.llm}|${point2.llm}|${point4.llm}`;
          }
        }

        if (point2.llm && point3.llm) {
          origin = `${point1.llm}|${point2.llm}|${point3.llm}`;
          destinations = `${point2.llm}|${point3.llm}|${point4.llm}`;
          waypoints = `${point1.llm}|${point2.llm}|${point3.llm}|${point4.llm}`;
          if (point4.llm === point1.llm) {
            // small offset to avoid degenerate waypoint
            const p4 = `${(parseFloat(point4.llm.split(',')[0]) + 0.01).toString()},${(
              parseFloat(point4.llm.split(',')[1]) + 0.01
            ).toString()}`;
            waypoints = `${point1.llm}|${point2.llm}|${point3.llm}|${p4}`;
          }
        }

        const allDataPayload = {
          comment,
          deliveryMode,
          timeStart,
          truckWeight,
          truckLength,
          avoidTolls,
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

        setAllData(allDataPayload);

        const matrix_qs = ydx_build_matrix_qs({
          origin,
          destinations,
          deliveryMode,
          timeStart,
          avoidTolls,
          truckWeight,
          truckLength,
        });

        const route_qs = ydx_build_route_qs({
          waypoints,
          deliveryMode,
          timeStart,
          avoidTolls,
          truckWeight,
          truckLength,
        });

        ydx_distance_matrix_maps({ matrix_qs, setMatrix, setRouteShow });
        ydx_route_maps({ route_qs, setRoutes, setRoute, setCalculateResultShow, avoidTolls });

        setDrawerLoading(false);
      })
      .catch((error) => {
        console.error(error);
      });
  };

  // Save / create application
  const onApplicationSave = () => {
    if (!timeStart || !truckWeight || !truckLength) {
      message.error(
        `${formatMessage({
          id: 'core.DeliveryFormNotEnter',
          defaultMessage: 'All fields have to be enter!',
        })}!`,
      );
      return;
    }

    if (!!formItems.getFieldsError().filter(({ errors }) => errors.length).length) {
      console.log(
        'iformItems.getFieldsError: ',
        formItems.getFieldsError().filter(({ errors }) => errors.length),
      );
      message.error(
        `${formatMessage({
          id: 'core.CheckFormFieldsErrors',
          defaultMessage: 'Check form fields errors!',
        })}!`,
      );
      return;
    }

    const contactPhonePoint2Obj = parsePhoneNumber(contactPhonePoint2, 'RU');

    if (!contactPhonePoint2Obj?.isValid()) {
      message.error(
        `${formatMessage({
          id: 'core.CheckFormFieldsErrors',
          defaultMessage: 'Check form contactPhonePoint2Obj errors!',
        })}!`,
      );
      return;
    }

    setDrawerLoading(true);

    formItems.validateFields().then(() => {
      let payloadAllData = allData;
      if (!allData.point1) {
        payloadAllData = {
          comment,
          deliveryMode,
          timeStart,
          truckWeight,
          truckLength,
          avoidTolls,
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
            contactPhone: contactPhonePoint2Obj.number,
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

      const applicationDataBag = {
        all_data: payloadAllData,
        delivery,
        //  routes,
        //  route,
        //  matrix,
        containers: cntSelectedData,
        cargoes: crgSelectedData,
        delivery_date: timeStart,
      };

      if (!selectedApplication) createApplication(applicationDataBag);
      else updateApplication(applicationDataBag);
    });
  };

  const updateApplication = (applicationDataBag) => {
    applicationDataBag.account_id = selectedApplication.account_id;

    if (applicationState === 'request' && managerConfirmedPrice)
      applicationDataBag.application_state = 'in_work';
    else if (applicationState === 'in_work' && userConfirmedPrice)
      applicationDataBag.application_state = 'commited';
    else if (applicationState === 'canceled' && userConfirmedPrice)
      applicationDataBag.application_state = 'request';
    else applicationDataBag.application_state = applicationState;

    applicationDataBag.all_data.container = selectedApplication.all_data?.container;

    if (applicationDataBag.containers?.length) applicationDataBag.containers[0].income = income;
    if (applicationDataBag.cargoes?.length) applicationDataBag.cargoes[0].income = income;

    zbrtLastMileDeliveryApplication({
      account_id: selectedApplication.account_id,
      application_id: selectedApplication.id,
      method: 'POST',
      data: applicationDataBag,
    }).then(() => {
      formItems.resetFields();
      drawerOnClose();
      message.success(
        `${formatMessage({ id: 'core.RequestSent', defaultMessage: 'Request Sent' })}!`,
      );
      setUpdateData(true);
      setDrawerLoading(false);
    });
  };

  const createApplication = (applicationDataBag) => {
    applicationDataBag.application_state = 'weight_to_confirm';
    const accountId = child_account?.data?.id ?? kz_account?.data?.id;
    zbrtLastMileDeliveryApplications({
      account_id: accountId,
      method: 'PUT',
      data: applicationDataBag,
    }).then(() => {
      formItems.resetFields();
      drawerOnClose();
      message.success(
        `${formatMessage({ id: 'core.RequestSent', defaultMessage: 'Request Sent' })}!`,
      );
      setUpdateData(true);
      setDrawerLoading(false);
    });
  };

  const routeConfirm = () => {
    console.log('inside routeConfirm');
    const dataBag = {
      routes,
      route,
      matrix,
    };

    zbrtLastMileDeliveryApplicationConfirm({
      account_id: selectedApplication.account_id,
      application_id: selectedApplication.id,
      request_token: 'confirm_route',
      method: 'POST',
      data: dataBag,
    }).then(() => {
      message.success(
        `${formatMessage({ id: 'core.RequestSent', defaultMessage: 'Request Sent' })}!`,
      );
      updateSelectedApplicationIdState();
    });
  };

  const weightConfirm = () => {
    const dataBag = {
      weight: truckWeight,
      length: truckLength,
    };

    zbrtLastMileDeliveryApplicationConfirm({
      account_id: selectedApplication.account_id,
      application_id: selectedApplication.id,
      request_token: 'confirm_weight',
      method: 'POST',
      data: dataBag,
    }).then(() => {
      message.success(
        `${formatMessage({ id: 'core.RequestSent', defaultMessage: 'Request Sent' })}!`,
      );
      updateSelectedApplicationIdState();
    });
  };

  const priceConfirm = () => {
    const dataBag = {
      income: income,
    };

    zbrtLastMileDeliveryApplicationConfirm({
      account_id: selectedApplication.account_id,
      application_id: selectedApplication.id,
      request_token: 'confirm_price',
      method: 'POST',
      data: dataBag,
    }).then(() => {
      message.success(
        `${formatMessage({ id: 'core.RequestSent', defaultMessage: 'Request Sent' })}!`,
      );
      updateSelectedApplicationIdState();
    });
  };

  const orderConfirm = () => {
    const dataBag = {};

    zbrtLastMileDeliveryApplicationConfirm({
      account_id: selectedApplication.account_id,
      application_id: selectedApplication.id,
      request_token: 'confirm_order',
      method: 'POST',
      data: dataBag,
    }).then(() => {
      message.success(
        `${formatMessage({ id: 'core.RequestSent', defaultMessage: 'Request Sent' })}!`,
      );
      updateSelectedApplicationIdState();
    });
  };

  const selectedCnt = [
    {
      title: formatMessage({
        id: 'core.ContainerAdmissionDate',
        defaultMessage: 'Container Admission Date',
      }),
      key: 'date',
      render: (text, record) =>
        record.discharge_event_timestamp ? (
          <Moment format="DD.MM.YYYY HH:mm">
            {gregorianToDate(record.discharge_event_timestamp)}
          </Moment>
        ) : record.created ? (
          <Moment format="DD.MM.YYYY HH:mm">{gregorianToDate(record.created)}</Moment>
        ) : (
          'no_date'
        ),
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
                setCntSelectedData((prev) => {
                  const filtered = prev.filter((item) => item.id !== record.id);
                  setCntSelectedCount(filtered.length);
                  if (filtered.length === 0) {
                    setCntTableDisplay('none');
                    setCrgTableDisplay('none');
                    setCrgCardDisplay('block');
                  }
                  return filtered;
                });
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
      render: (text, record) =>
        record.discharge_event_timestamp ? (
          <Moment format="DD.MM.YYYY HH:mm">
            {gregorianToDate(record.discharge_event_timestamp)}
          </Moment>
        ) : record.created ? (
          <Moment format="DD.MM.YYYY HH:mm">{gregorianToDate(record.created)}</Moment>
        ) : (
          'no_date'
        ),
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
                setCrgSelectedData((prev) => {
                  const filtered = prev.filter((item) => item.id !== record.id);
                  setCrgSelectedCount(filtered.length);
                  if (filtered.length === 0) {
                    setCrgTableDisplay('none');
                    setCntTableDisplay('none');
                    setCntCardDisplay('block');
                  }
                  return filtered;
                });
              }}
            />
          }
        />
      ),
    },
  ];

  const onBRTContainersDrawerDeliveryClose = () => setIsBRTContainersDrawerDeliveryVisible(false);
  const onBRTCargoesDrawerDeliveryClose = () => setIsBRTCargoesDrawerDeliveryVisible(false);

  return (
    <>
      <Drawer
        title={
          <b style={{ color: settings.primaryColor }}>
            {formatMessage({
              id: 'core.LastMileDeliveryApplication',
              defaultMessage: 'Last mile delivery application',
            })}{' '}
          </b>
        }
        width={isSmallDevice ? '100%' : '75%'}
        placement="right"
        loading={drawerLoading}
        onClose={() => drawerOnClose()}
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
          terminalBRFull={TERMINAL_FULL}
          terminalPoint={TERMINAL_POINT}
          terminalPointM={TERMINAL_POINT_M}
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
          stateList={STATE_LIST}
          weightConfirm={weightConfirm}
          priceConfirm={priceConfirm}
          orderConfirm={orderConfirm}
          routeConfirm={routeConfirm}
        />
      </Drawer>

      <Drawer
        title={
          <b style={{ color: settings.primaryColor }}>
            {formatMessage({
              id: 'core.BRTContainersDrawerDelivery',
              defaultMessage: 'Containers for Delivery',
            })}{' '}
          </b>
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
          <b style={{ color: settings.primaryColor }}>
            {formatMessage({
              id: 'core.BRTCargoesDrawerDelivery',
              defaultMessage: 'Cargoes for Delivery',
            })}{' '}
          </b>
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

const ContainerDrawerDelivery = (props) => (
  <App>
    <ContainerDrawerDeliveryData {...props} />
  </App>
);

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(ContainerDrawerDelivery);
