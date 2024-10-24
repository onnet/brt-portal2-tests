import {
    ydxDistanceMatrixMaps,
    ydxGeocodeMaps,
    ydxRouteMaps,
    ydxSuggestMaps,
    zbrtLastMileDeliveryApplication,
    zbrtContainers,
    zbrtCargoes,
  } from '@/pages/brt-portal/services/zbrt';
  import styles from '@/pages/brt-portal/style.less';
  import { cardProps } from '@/pages/brt-portal/utils/props';
  import { MinusCircleOutlined, PlusCircleOutlined, DeleteOutlined } from '@ant-design/icons';
  import dayjs from 'dayjs';
  import {
    App,
    AutoComplete,
    Button,
    Card,
    Checkbox,
    Col,
    DatePicker,
    Drawer,
    Flex,
    Input,
    Row,
    Select,
    Space,
    Tabs,
    Table,
  } from 'antd';
  import React, { useEffect, useState } from 'react';
  import { useMediaQuery } from 'react-responsive';
  import { connect, useIntl } from 'umi';
  import Map from '../../utils/map1';
  import AccountContactApplicationsTable from '../accounts/AccountContactApplicationsTable';
  import { dateToGregorian } from '@/pages/brt-portal/utils/subroutine';
  
  
  const ContainerDrawerDeliveryData = (props) => {
    console.log(props);
    const {
      dispatch,
      settings,
      kz_account,
      selectedContainer,
      onDrawerDeliveryClose,
      isCntDrawerDeliveryVisible,
      child_account,
    } = props;
    const [cntDataSource, setCntDataSource] = useState([]);
    const [cntDataSourceLoading, setCntDataSourceLoading] = useState(false);
    const [cntSelectOptions, setCntSelectOptions] = useState([]);
    const [cntAutoOptions, setCntAutoOptions] = useState([]);
    const [cntAutoValue, setCntAutoValue] = useState();
    const [cntSelectedData, setCntSelectedData] = useState([]);
    const [cntSelectedCount, setCntSelectedCount] = useState();
    const [cntTableDisplay, setCntTableDisplay] = useState('none');
    const [crgSelectOptions, setCrgSelectOptions] = useState([]);
    const [crgAutoOptions, setCrgAutoOptions] = useState([]);
    const [crgSelectedData, setCrgSelectedData] = useState([]);
    const [crgDataSource, setCrgDataSource] = useState([]);
    const [crgDataSourceLoading, setCrgDataSourceLoading] = useState(false);
    const { formatMessage } = useIntl();
    const formRef = React.createRef();
    const terminalBR = 'Terminal BR';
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
    const [autoCompleteValue4, setAutoCompleteValue4] = useState('');
    const [autoCompleteOptions4, setAutoCompleteOptions4] = useState([]);
    const [autoCompleteDisabled4, setAutoCompleteDisabled4] = useState(false);
    const isSmallDevice = useMediaQuery({ maxWidth: 991 });
    const [deliveryMode, setDeliveryMode] = useState('truck');
    const [avoidTolls, setAvoidTolls] = useState(false);
    const [timeStart, setTimeStart] = useState('');
    const [truckWeight, setTruckWeight] = useState(0);
    const [truckLength, setTruckLength] = useState(0);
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
    const [point2Visible, setPoint2Visible] = useState('none');
    const [contactNamePoint2, setContactNamePoint2] = useState('');
    const [contactPhonePoint2, setContactPhonePoint2] = useState('');
    const [downtimePoint2, setDowntimePoint2] = useState(0);
    const [point3, setPoint3] = useState({ value: '', ll: '', llm: '' });
    const [isPoint3TlcBR, setIsPoint3TlcBR] = useState(false);
    const [point3Visible, setPoint3Visible] = useState('none');
    const [contactNamePoint3, setContactNamePoint3] = useState('');
    const [contactPhonePoint3, setContactPhonePoint3] = useState('');
    const [downtimePoint3, setDowntimePoint3] = useState(0);
    const [point4, setPoint4] = useState({ value: '', ll: '', llm: '' });
    const [isPoint4TlcBR, setIsPoint4TlcBR] = useState(false);
    const [contactNamePoint4, setContactNamePoint4] = useState('');
    const [contactPhonePoint4, setContactPhonePoint4] = useState('');
    const [downtimePoint4, setDowntimePoint4] = useState(0);
    const [route, setRoute] = useState({});
    const [routes, setRoutes] = useState({});
    const [matrix, setMatrix] = useState({ rows: [] });
    const [allData, setAllData] = useState({});
    const [routeShow, setRouteShow] = useState(false);
  
    console.log("cntSelectedData: ", cntSelectedData);
    console.log('Weight', selectedContainer?.container?.brutto_weight);
    console.log('Length', selectedContainer?.container?.cnt_length);
  
    useEffect(() => {
     // setContainersState();
     console.log("cntSelectedData: ", cntSelectedData);
    },[cntSelectedCount])
  
    const onCntSelect = (e) => {
      console.log(cntDataSource);
      console.log(cntDataSource[e]);
      console.log(e);
      const data={
        name: cntDataSource[e].container.cnt_name,
        id: e,
        key: e,
        brutto_weight: cntDataSource[e].container.brutto_weight,
        cnt_length: cntDataSource[e].container.cnt_length,
      };
      console.log("Data: ", data);
      let container = cntSelectedData;
      container.push(data);
      console.log(container);
      setCntSelectedData(container);
      setCntSelectedCount(container.length);
      setCntAutoOptions([]);
      setCntAutoValue('');
      if(container.length > 0){
        setCntTableDisplay('block');
      } else {
        setCntTableDisplay('none');
      }
    }
  
    const cntSearch = (value) => {
      if(value) {
        let options = cntSelectOptions;
        const filtered = options.filter(item => item.label.includes(value));
        console.log(filtered);
        setCntAutoOptions(filtered);
      }
    };
  
    function setContainersState() {
      setCntDataSourceLoading(true);
  //    setDataCnts([]);
  //    setDataCntsQty(0);
      setCntDataSource([]);
      if(child_account.data !== undefined) {
        zbrtContainers({
          account_id: child_account.data.id,
          cnt_lookup_key: 'at_terminal',
          method: 'GET',
          created_from: dateToGregorian(dayjs().year(2015).month(1).date(1).toDate()),
          created_to: dateToGregorian(dayjs().toDate()),
        })
          .then((resp) => {
            console.log('zbrtContainers resp: ', resp);
  //          setDataCnts(resp.data);
  //          setDataCntsQty(resp.data.length);
  //          setCntDataSource(resp.data);
            setCntDataSourceLoading(false);
            let options = [];
            let containers = [];
            for(let i = 0; i< resp.data.length; i++){
              options.push(
                {
                  key: resp.data[i].id,
                  value: resp.data[i].id,
                  label: resp.data[i].container.cnt_name
                }
              );
              containers[resp.data[i].id] = resp.data[i];
            }
            setCntSelectOptions(options);
            setCntDataSource(containers);
            console.log(options);
            console.log(containers);
          })
          .catch((e) => console.log('Oops errors: ', e));
      }
    }
  
    function setCargoesState() {
      setCrgDataSourceLoading(true);
  //    setDataCnts([]);
  //    setDataCntsQty(0);
      setCrgDataSource([]);
      if(child_account.data !== undefined) {
        zbrtCargoes({
          account_id: child_account.data.id,
          cnt_lookup_key: 'at_terminal',
          method: 'GET',
          created_from: dateToGregorian(dayjs().year(2015).month(1).date(1).toDate()),
          created_to: dateToGregorian(dayjs().toDate()),
        })
          .then((resp) => {
            console.log('zbrtContainers resp: ', resp);
  //          setDataCnts(resp.data);
  //          setDataCntsQty(resp.data.length);
            setCrgDataSource(resp.data);
            setCrgDataSourceLoading(false);
            let options = [];
            for(let i = 0; i< resp.data.length; i++){
              options.push(
                {
                  key: resp.data[i].id,
                  value: resp.data[i].id,
                  label: resp.data[i].id
                }
              )
            }
            setCrgSelectOptions(options);
          })
          .catch(() => console.log('Oops errors!'));
      }
    }
  
    useEffect(() => {
      setTruckWeight(selectedContainer?.container?.brutto_weight);
      setTruckLength(selectedContainer?.container?.cnt_length);
    }, [selectedContainer]);
  
    useEffect(() => {
      console.log('Points changed: ', terminalPoint, point1, point2, point3, point4);
      console.log('Matrix: ', matrix);
      let result = {};
      if (matrix.rows) {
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
        result['sum'] = {
          dest: distSum,
          dur: durSum,
          from: allData.point1,
          to: allData.point4,
        };
      }
      console.log('Matrix Result: ', result);
      setAllData((allData['result'] = result));
      console.log('Matrix allData: ', allData);
    }, [terminalPoint, point1, point2, point3, point4, matrix]);
  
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
          'apikey=4a8a3aba-0ff8-4e64-bafa-a7601b7404b6' +
          '&ll=37.620941%2C55.753575&spn=0.1,0.1&attrs=uri' +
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
      //  console.log(point1.ll !== "" && typeof(point1.ll) !== "undefined" && point4.ll !== "" && typeof(point4.ll) !== "undefined");
      console.log(point1.llm, point2.llm, point3.llm, point4.llm);
      if (
        point1.llm !== '' &&
        point1.llm !== undefined &&
        point4.llm !== '' &&
        point4.llm !== undefined
      ) {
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
            waypoints = point1.llm + '|' + point2.llm + '|' + point4_correct;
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
              toString(parseFloat(point4.llm.split(',')[0]) + 0.01) +
              ',' +
              toString(parseFloat(point4.llm.split(',')[1]) + 0.01);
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
  
        // Нужно смотреть по результатам. Возможно, нужно будет считать каждый из трех маршрутов отдельно и потом складывать. Или выдавать параметр "origins" или "waypoints" списком нескольких точек.
        //  https://api.routing.yandex.net/v2/route?waypoints=54.55854415584025%2C36.12372269794301%7C56.31112%2C38.130492%7C54.41112%2C39.230492&apikey=79140fc9-4dd1-44f8-bc71-a2d91e56d631&mode=driving
        //    let matrix_url =
        //      'https://api.routing.yandex.net/v2/distancematrix?origins=' +
        let matrix_qs =
          'origins=' +
          origin +
          '&destinations=' +
          destinations + // "25.225335,55.254270|25.230278,55.261586"
          //      '&apikey=2773d2c7-ed62-4f19-a901-991ccfd0a93b' +
          '&mode=' +
          deliveryMode;
        //    let route_url =
        //      'https://api.routing.yandex.net/v2/route?waypoints=' +
        let route_qs =
          'waypoints=' +
          waypoints +
          //      '&apikey=2773d2c7-ed62-4f19-a901-991ccfd0a93b' +
          '&mode=' +
          deliveryMode;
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
        if (deliveryMode === 'truck' && truckWeight !== '') {
          matrix_qs += '&weight=' + truckWeight;
          route_qs += '&weight=' + truckWeight;
        }
        if (deliveryMode === 'truck' && truckWeight !== '') {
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
            setMatrix(json);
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
                  routes_req.routeall_dur = routes_req.routeall_dur + parseFloat(steps[j].duration);
                  routes_req.routeall_dest = routes_req.routeall_dest + parseFloat(steps[j].length);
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
            routes_req.center =
              toString(routes_req.suml1 / routes_req.count) +
              ',' +
              toString(routes_req.suml2 / routes_req.count);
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
  
            //  setRoute(json);
          })
          .catch((error) => {
            console.error(error);
          });
      }
    };
  
    const downtimeOptions = [
      {
        value: 0,
        label: '0',
        key: '0',
      },
      {
        value: 1,
        label: '1',
        key: '1',
      },
      {
        value: 2,
        label: '2',
        key: '2',
      },
      {
        value: 3,
        label: '3',
        key: '3',
      },
      {
        value: 4,
        label: '4',
        key: '4',
      },
      {
        value: 5,
        label: '5',
        key: '5',
      },
    ];
    const carOptions = [
      {
        value: 'truck',
        label: 'Truck',
        key: 'truck',
      },
      {
        value: 'driving',
        label: 'Car',
        key: 'driving',
      },
    ];
  
    const onApplicationSave = () => {
      const applicationDataBag = {
        data: {
          all_data: allData,
          routes: routes,
          route: route,
          matrix: matrix
        },
      };
      zbrtLastMileDeliveryApplication({
        account_id: kz_account?.data?.id,
        method: 'PUT',
        data: applicationDataBag,
      }).then((result) => {
        console.log('zbrtLastMileDeliveryApplication result: ', result);
      });
  
      //    formRef.current.submit();
    };
  
    const inputStyle = { maxWidth: '100%' };
    //  const [phoneValue, setphoneValue] = useState('');
  
    const selectedCnt = [
      {
        title: formatMessage({ id: 'core.Id', defaultMessage: 'Id' }),
        key: 'id',
        render: (text, record) => (
          record.id
        )
      },
      {
        title: formatMessage({ id: 'core.Name', defaultMessage: 'Name' }),
        key: 'name',
        render: (text, record) => (
          record.name
        )
      },
      {
        title: formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' }),
        key: 'brutto_weight',
        render: (text, record) => (
          record.brutto_weight
        )
      },
      {
        title: formatMessage({ id: 'core.Length', defaultMessage: 'Length' }),
        key: 'cnt_length',
        render: (text, record) => (
          record.cnt_length
        )
      },
      {
        title: "",
        key: 'delete',
        render: (text, record) => (
          <Button icon={<DeleteOutlined onClick={() => {
              let container = cntSelectedData;
              const filtered = container.filter(item => item.id !== record.id);
              console.log(filtered);
              setCntSelectedData(filtered);
              setCntSelectedCount(filtered.length);
              if(filtered.length > 0){
                setCntTableDisplay('block');
              } else {
                setCntTableDisplay('none');
              }
            }}
          />} />
        )
      }
    ];
  
    const selectedCrg = [
      {
        title: formatMessage({ id: 'core.Id', defaultMessage: 'Id' }),
        key: 'id',
        render: (text, record) => (
          record.id
        )
      },
      {
        title: formatMessage({ id: 'core.Name', defaultMessage: 'Name' }),
        key: 'name',
        render: (text, record) => (
          record.container.cnt_name
        )
      }
    ];
  
    const item1 = {
      key: '1',
      label: formatMessage({
        id: 'core.Edit',
        defaultMessage: 'Edit',
      }),
      children: (
        <Space
          direction="vertical"
          style={{
            width: '100%',
            minWidth: 200,
          }}
        >
          <Row gutter={24}>
            <Col span={24}>
              <Card hoverable className={styles.card} {...cardProps}>
                <Space direction="vertical">
                  <Space.Compact>
                    <Button type='primary'
                      style={{height: 40}}
                      onClick={setContainersState}>
                      {formatMessage({ id: 'core.Delivery.add_container', defaultMessage: 'Add Container' })}
                    </Button>
                    <AutoComplete
                      popupMatchSelectWidth={252}
                      style={{ width: 300 }}
                      options={cntAutoOptions}
                      onSelect={onCntSelect}
                      onSearch={cntSearch}
                      size="small"
                      value={cntAutoValue}
                    >
                      <Input.Search size="large" placeholder="input container name here" loading={cntDataSourceLoading} enterButton />
                    </AutoComplete>
                  </Space.Compact>
                  <Table style={{display: cntTableDisplay}} dataSource={cntSelectedData} columns={selectedCnt} pagination={false} size="small" />
                </Space>
              </Card>
            </Col>
            <Col span={24}>
              <Card hoverable className={styles.card} {...cardProps}>
              <Button type='primary'
                style={{height: 40}}
                onClick={setCargoesState}>
                {formatMessage({ id: 'core.Delivery.add_cargo', defaultMessage: 'Add Cargo' })}
              </Button>
              <Select
                style={{ width: 120 }}
                loading={crgDataSourceLoading}
                options={crgSelectOptions}
              />
              </Card>
            </Col>
            <Col span={24}>
              <Card hoverable className={styles.card} {...cardProps}>
                <Flex wrap justify="space-between" align="center">
                  <Space direction="vertical" style={{ width: '20%' }}>
                    {formatMessage({ id: 'core.Delivery_mode', defaultMessage: 'Car type' })}
                    <Select
                      options={carOptions}
                      onChange={(e) => {
                        console.log('deliveryMode: ', e);
                        setDeliveryMode(e);
                      }}
                      value={deliveryMode}
                      style={{ width: '100%' }}
                    />
                  </Space>
                  <Space direction="vertical" style={{ width: '20%' }}>
                    {formatMessage({
                      id: 'core.Delivery_truck_weight',
                      defaultMessage: 'Truck Weight',
                    })}
                    <Input
                      //  defaultValue={truckWeight}
                      value={truckWeight}
                      onChange={(e) => {
                        console.log('truck_weight: ', e.target.value.replace(',', '.'));
                        setTruckWeight(e.target.value);
                      }}
                    />
                  </Space>
                  <Space direction="vertical" style={{ width: '20%' }}>
                    {formatMessage({
                      id: 'core.Delivery_truck_length',
                      defaultMessage: 'Truck length',
                    })}
                    <Input
                      //  defaultValue={truckLength}
                      value={truckLength}
                      onChange={(e) => {
                        console.log('truck_length: ', e.target.value.replace(',', '.'));
                        setTruckLength(e.target.value);
                      }}
                    />
                  </Space>
                </Flex>
              </Card>
            </Col>
            <Col span={24}>
              <Card hoverable className={styles.card} {...cardProps}>
                <Space direction="vertical" style={{ width: '100%', marginTop: 10 }}>
                  <div>
                    {formatMessage({
                      id: 'core.delivery.start_point',
                      defaultMessage: 'Container delivery address',
                    })}
                  </div>
                  <Flex wrap justify="space-between" align="center">
                    <AutoComplete
                      value={autoCompleteValue1}
                      options={autoCompleteOptions1}
                      style={{
                        width: 'calc(100% - 170px)',
                        minWidth: 200,
                      }}
                      onSelect={(text, option) => {
                        onAutoCompleteSelect(text, option, 1);
                      }}
                      onSearch={(text) => addressChange(text, 1)}
                      onChange={(text) => setAutoCompleteValue1(text)}
                      placeholder={formatMessage({
                        id: 'core.delivery.start_point',
                        defaultMessage: 'Container delivery address',
                      })}
                      disabled={autoCompleteDisabled1}
                    />
                    <Checkbox
                      onChange={(e) => {
                        console.log('point1 is TLCBR: ', e.target.checked);
                        if (e.target.checked) {
                          setPoint1({
                            value: terminalBRFull,
                            ll: terminalPoint,
                            llm: terminalPointM,
                          });
                          setAutoCompleteValue1(terminalBRFull);
                          setAutoCompleteDisabled1(true);
                        } else {
                          setPoint1({ value: '', ll: '', llm: '' });
                          setAutoCompleteValue1('');
                          setAutoCompleteDisabled1(false);
                        }
                        setIsPoint1TlcBR(e.target.checked);
                      }}
                      checked={isPoint1TlcBR}
                    >
                      Terminal BR
                    </Checkbox>
                    {point2Visible !== 'none' ? (
                      <></>
                    ) : (
                      <Button
                        onClick={() => {
                          setPoint2Visible('block');
                        }}
                        icon={<PlusCircleOutlined />}
                      />
                    )}
                  </Flex>
                  <Flex wrap justify="space-between" align="center">
                    <Space direction="vertical" style={{ width: '40%' }}>
                      {formatMessage({
                        id: 'core.Delivery_contact_name',
                        defaultMessage: 'Contact Name',
                      })}
                      <Input
                        //  defaultValue={truckWeight}
                        value={contactNamePoint1}
                        onChange={(e) => {
                          setContactNamePoint1(e.target.value);
                        }}
                      />
                    </Space>
                    <Space direction="vertical" style={{ width: '40%' }}>
                      {formatMessage({
                        id: 'core.Delivery_contact_phone',
                        defaultMessage: 'Contact Phone',
                      })}
                      <Input
                        //  defaultValue={truckWeight}
                        value={contactPhonePoint1}
                        onChange={(e) => {
                          setContactPhonePoint1(e.target.value);
                        }}
                      />
                    </Space>
                    <Space direction="vertical" style={{ width: '20%' }}>
                      {formatMessage({ id: 'core.Delivery_downtime', defaultMessage: 'Downtime' })}
                      <Select
                        options={downtimeOptions}
                        onChange={(e) => {
                          console.log('deliveryMode: ', e);
                          setDowntimePoint1(e);
                        }}
                        value={downtimePoint1}
                        style={{ width: '100%' }}
                      />
                    </Space>
                  </Flex>
                </Space>
              </Card>
            </Col>
            <Col span={24}>
              <Card hoverable className={styles.card} {...cardProps}>
                <Space style={{ width: '100%' }}>
                  {formatMessage({ id: 'core.Delivery_date', defaultMessage: 'Date/Time' })}
                  <DatePicker
                    //          ref={refDatePicker}
                    format="YYYY-MM-DD hh:mm"
                    onChange={(date, dateString) => {
                      console.log('delivery_datetime: ', dateString);
                      setTimeStart(dateString);
                    }}
                    showTime={{ use12Hours: false }}
                  />
                </Space>
              </Card>
            </Col>
            <Col span={24}>
              {point2Visible === 'none' ? (
                <></>
              ) : (
                <Card hoverable className={styles.card} {...cardProps}>
                  <Space direction="vertical" style={{ width: '100%', marginTop: 15 }}>
                    <div>
                      {formatMessage({
                        id: 'core.delivery.middle_point_1',
                        defaultMessage: 'Unloading/loading address of cargo',
                      })}
                    </div>
                    <Flex wrap justify="space-between" align="center">
                      <AutoComplete
                        value={autoCompleteValue2}
                        options={autoCompleteOptions2}
                        style={{
                          width: 'calc(100% - 200px)',
                          minWidth: 200,
                        }}
                        onSelect={(text, option) => {
                          onAutoCompleteSelect(text, option, 2);
                        }}
                        onSearch={(text) => addressChange(text, 2)}
                        onChange={(text) => setAutoCompleteValue2(text)}
                        placeholder={formatMessage({
                          id: 'core.delivery.middle_point_1',
                          defaultMessage: 'Unloading/loading address of cargo',
                        })}
                        disabled={autoCompleteDisabled2}
                      />
                      <Checkbox
                        onChange={(e) => {
                          console.log('point1 is TLCBR: ', e.target.checked);
                          if (e.target.checked) {
                            setPoint2({
                              value: terminalBRFull,
                              ll: terminalPoint,
                              llm: terminalPointM,
                            });
                            setAutoCompleteValue2(terminalBRFull);
                            setAutoCompleteDisabled2(true);
                          } else {
                            setPoint2({ value: '', ll: '', llm: '' });
                            setAutoCompleteValue2('');
                            setAutoCompleteDisabled2(false);
                          }
                          setIsPoint2TlcBR(e.target.checked);
                        }}
                        checked={isPoint2TlcBR}
                      >
                        Terminal BR
                      </Checkbox>
                      <Button
                        onClick={() => {
                          setPoint2Visible('none');
                          setAutoCompleteValue2('');
                          setIsPoint2TlcBR(false);
                          setPoint3Visible('none');
                          setAutoCompleteValue3('');
                          setIsPoint3TlcBR(false);
                        }}
                        icon={<MinusCircleOutlined />}
                        />
                      {point3Visible !== 'none' ? (
                        <></>
                      ) : (
                        <Button
                        onClick={() => {
                          setPoint3Visible('block');
                        }}
                        icon={<PlusCircleOutlined />}
                        />
                      )}
                    </Flex>
                    <Flex wrap justify="space-between" align="center">
                      <Space direction="vertical" style={{ width: '40%' }}>
                        {formatMessage({
                          id: 'core.Delivery_contact_name',
                          defaultMessage: 'Contact Name',
                        })}
                        <Input
                          //  defaultValue={truckWeight}
                          value={contactNamePoint2}
                          onChange={(e) => {
                              setContactNamePoint2(e.target.value);
                          }}
                        />
                      </Space>
                      <Space direction="vertical" style={{ width: '40%' }}>
                        {formatMessage({
                          id: 'core.Delivery_contact_phone',
                          defaultMessage: 'Contact Phone',
                        })}
                        <Input
                          //  defaultValue={truckWeight}
                          value={contactPhonePoint2}
                          onChange={(e) => {
                            setContactPhonePoint2(e.target.value);
                          }}
                        />
                      </Space>
                      <Space direction="vertical" style={{ width: '20%' }}>
                        {formatMessage({
                          id: 'core.Delivery_downtime',
                          defaultMessage: 'Downtime',
                        })}
                        <Select
                          options={downtimeOptions}
                          onChange={(e) => {
                            console.log('deliveryMode: ', e);
                            setDowntimePoint2(e);
                          }}
                          value={downtimePoint2}
                          style={{ width: '100%' }}
                        />
                      </Space>
                    </Flex>
                  </Space>
                </Card>
              )}
            </Col>
            <Col span={24}>
              {point3Visible === 'none' ? (
                <></>
              ) : (
                <Card hoverable className={styles.card} {...cardProps}>
                  <Space direction="vertical" style={{ width: '100%', marginTop: 15 }}>
                    <div>
                      {formatMessage({
                        id: 'core.delivery.middle_point_2',
                        defaultMessage: 'Unloading/loading address of cargo',
                      })}
                    </div>
                    <Flex wrap justify="space-between" align="center">
                      <AutoComplete
                        value={autoCompleteValue3}
                        options={autoCompleteOptions3}
                        style={{
                          width: 'calc(100% - 200px)',
                          minWidth: 200,
                        }}
                        onSelect={(text, option) => {
                          onAutoCompleteSelect(text, option, 3);
                        }}
                        onSearch={(text) => addressChange(text, 3)}
                        onChange={(text) => setAutoCompleteValue3(text)}
                        placeholder={formatMessage({
                          id: 'core.delivery.middle_point_2',
                          defaultMessage: 'Unloading/loading address of cargo',
                        })}
                        disabled={autoCompleteDisabled3}
                      />
                      <Checkbox
                        onChange={(e) => {
                          console.log('point1 is TLCBR: ', e.target.checked);
                          if (e.target.checked) {
                            setPoint3({
                              value: terminalBRFull,
                              ll: terminalPoint,
                              llm: terminalPointM,
                            });
                            setAutoCompleteValue3(terminalBRFull);
                            setAutoCompleteDisabled3(true);
                          } else {
                            setPoint3({ value: '', ll: '', llm: '' });
                            setAutoCompleteValue3('');
                            setAutoCompleteDisabled3(false);
                          }
                          setIsPoint3TlcBR(e.target.checked);
                        }}
                        checked={isPoint3TlcBR}
                      >
                        Terminal BR
                      </Checkbox>
                      <Button
                        onClick={() => {
                          setPoint3Visible('none');
                          setAutoCompleteValue3('');
                          setIsPoint3TlcBR(false);
                        }}
                        icon={<MinusCircleOutlined />}
                      />
                    </Flex>
                    <Flex wrap justify="space-between" align="center">
                      <Space direction="vertical" style={{ width: '40%' }}>
                        {formatMessage({
                          id: 'core.Delivery_contact_name',
                          defaultMessage: 'Contact Name',
                        })}
                        <Input
                          //  defaultValue={truckWeight}
                          value={contactNamePoint3}
                          onChange={(e) => {
                            setContactNamePoint3(e.target.value);
                          }}
                        />
                      </Space>
                      <Space direction="vertical" style={{ width: '40%' }}>
                        {formatMessage({
                          id: 'core.Delivery_contact_phone',
                          defaultMessage: 'Contact Phone',
                        })}
                        <Input
                          //  defaultValue={truckWeight}
                          value={contactPhonePoint3}
                          onChange={(e) => {
                            setContactPhonePoint3(e.target.value);
                          }}
                        />
                      </Space>
                      <Space direction="vertical" style={{ width: '20%' }}>
                        {formatMessage({ id: 'core.Delivery_downtime', defaultMessage: 'Downtime' })}
                        <Select
                          options={downtimeOptions}
                          onChange={(e) => {
                            console.log('deliveryMode: ', e);
                            setDowntimePoint3(e);
                          }}
                          value={downtimePoint3}
                          style={{ width: '100%' }}
                        />
                      </Space>
                    </Flex>
                  </Space>
                </Card>
              )}
            </Col>
            <Col span={24}>
              <Card hoverable className={styles.card} {...cardProps}>
                <Space direction="vertical" style={{ width: '100%', marginTop: 15 }}>
                  <div>
                    {formatMessage({
                      id: 'core.delivery.finish_point',
                      defaultMessage: 'Container delivery address',
                    })}
                  </div>
                  <Flex wrap justify="space-between" align="center">
                    <AutoComplete
                      value={autoCompleteValue4}
                      options={autoCompleteOptions4}
                      style={{
                        width: 'calc(100% - 170px)',
                        minWidth: 200,
                      }}
                      onSelect={(text, option) => {
                        onAutoCompleteSelect(text, option, 4);
                      }}
                      onSearch={(text) => addressChange(text, 4)}
                      onChange={(text) => setAutoCompleteValue4(text)}
                      placeholder={formatMessage({
                        id: 'core.delivery.finish_point',
                        defaultMessage: 'Container delivery address',
                      })}
                      disabled={autoCompleteDisabled4}
                    />
                    <Checkbox
                      onChange={(e) => {
                        console.log('point4 is TLCBR: ', e.target.checked);
                        if (e.target.checked) {
                          setPoint4({
                            value: terminalBRFull,
                            ll: terminalPoint,
                            llm: terminalPointM,
                          });
                          setAutoCompleteValue4(terminalBRFull);
                          setAutoCompleteDisabled4(true);
                        } else {
                          setPoint4({ value: '', ll: '', llm: '' });
                          setAutoCompleteValue4('');
                          setAutoCompleteDisabled4(false);
                        }
                        setIsPoint4TlcBR(e.target.checked);
                      }}
                      checked={isPoint4TlcBR}
                    >
                      Terminal BR
                    </Checkbox>
                  </Flex>
                  <Flex wrap justify="space-between" align="center">
                    <Space direction="vertical" style={{ width: '40%' }}>
                      {formatMessage({
                        id: 'core.Delivery_contact_name',
                        defaultMessage: 'Contact Name',
                      })}
                      <Input
                        //  defaultValue={truckWeight}
                        value={contactNamePoint4}
                        onChange={(e) => {
                          setContactNamePoint4(e.target.value);
                        }}
                      />
                    </Space>
                    <Space direction="vertical" style={{ width: '40%' }}>
                      {formatMessage({
                        id: 'core.Delivery_contact_phone',
                        defaultMessage: 'Contact Phone',
                      })}
                      <Input
                        //  defaultValue={truckWeight}
                        value={contactPhonePoint4}
                        onChange={(e) => {
                          setContactPhonePoint4(e.target.value);
                        }}
                      />
                    </Space>
                    <Space direction="vertical" style={{ width: '20%' }}>
                      {formatMessage({ id: 'core.Delivery_downtime', defaultMessage: 'Downtime' })}
                      <Select
                        options={downtimeOptions}
                        onChange={(e) => {
                          console.log('deliveryMode: ', e);
                          setDowntimePoint4(e);
                        }}
                        value={downtimePoint4}
                        style={{ width: '100%' }}
                      />
                    </Space>
                  </Flex>
                </Space>
              </Card>
            </Col>
            <Col span={24}>
              <Card hoverable className={styles.card} {...cardProps}>
                <Flex justify="space-around" style={{ width: '100%', marginTop: 15 }}>
                  <Space>
                    {formatMessage({
                      id: 'core.Delivery_avoid_tolls',
                      defaultMessage: "Don't use Toll roads?",
                    })}
                    <Checkbox
                      onChange={(e) => {
                        console.log('avoid_tolls: ', e.target.checked);
                        setAvoidTolls(e.target.checked);
                      }}
                      checked={avoidTolls}
                    />
                  </Space>
                  <Button onClick={deliveryCalc} type="primary" style={{ marginTop: 15 }}>
                    {formatMessage({
                      id: 'core.Delivery_calc',
                      defaultMessage: 'Calculate',
                    })}
                  </Button>
                </Flex>
              </Card>
            </Col>
          </Row>
          <div
            style={{
              textAlign: 'right',
            }}
          >
            <Button onClick={onApplicationSave} type="primary">
              {formatMessage({
                id: 'core.Save',
                defaultMessage: 'Save',
              })}
            </Button>
          </div>
          {point1?.ll ? (
            <Map
              terminalPoint={terminalPoint}
              point1={point1}
              point2={point2}
              point3={point3}
              point4={point4}
              routeShow={routeShow}
              setRouteShow={setRouteShow}
              route={route}
              center={routes.center}
            />
          ) : (
            <></>
          )}
        </Space>
      ),
    };
  
    const item2 = {
      key: '2',
      label: formatMessage({
        id: 'core.Requests',
        defaultMessage: 'Requests',
      }),
      children: (
        <AccountContactApplicationsTable
          key="AccountContactApplicationsTable"
          isCreateDrawerVisible={isCntDrawerDeliveryVisible}
          isFilter={() => (user) => {
            return (
              user.req_data.id === selectedContainer.id && !user.type.includes('power_of_attorney')
            );
          }}
        />
      ),
    };
  
    const items = [item1, item2];
  
    return (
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
        width={isSmallDevice ? '100%' : '50%'}
        placement="right"
        onClose={onDrawerDeliveryClose}
        open={isCntDrawerDeliveryVisible}
      >
        <Tabs type="card" items={items} />
      </Drawer>
    );
  };
  
  const ContainerDrawerDelivery = (props) => {
    return (
      <App>
        <ContainerDrawerDeliveryData {...props} />
      </App>
    );
  };
  
  export default connect(({ settings, kz_account, child_account }) => ({ settings, kz_account, child_account }))(
    ContainerDrawerDelivery,
  );
  