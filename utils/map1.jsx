import { ydxAPIMaps } from '@/pages/brt-portal/services/zbrt';
import { getDvaApp } from 'umi';

import { EnvironmentOutlined } from '@ant-design/icons';
import React, { useEffect, useMemo, useState } from 'react';
import * as ReactDOM from 'react-dom';
//import {features, location} from './helpers'
/*
const fetchRoute = async (ymaps, location, setRoute, car_type = 'truck') => {
  let truck;
  if (car_type === 'truck') {
    // set truck with trailer by default
    truck = {
      weight: 40,
      maxWeight: 40,
      axleWeight: 10,
      payload: 20,
      height: 4,
      width: 2.5,
      length: 16,
      ecoClass: 4,
      hasTrailer: true,
    };
  }

  let points = [];
  console.log('location: ', location);
  console.log('car_type: ', car_type);
  if (location.point1 && location.point2) {
    points.push(location.point1);
    points.push(location.point2);
    if (location.point3) {
      points.push(location.point3);
    }
    if (location.point4) {
      points.push(location.point4);
    }
  }
  console.log('points: ', points);
  // Request a route from the Router API with the specified parameters.

  if (points[0]) {
    await ymaps
      .route({
        points: points, // Start and end points of the route LngLat[]
        type: 'truck', // Type of the route
        bounds: true, // Flag indicating whether to include route boundaries in the response
        truck,
      })
      .then((routes) => {
        if (!routes[0]) {
          setRoute({});
          return {};
        }
        console.log('routes: ', routes);
        // Convert the received route to a RouteFeature object.
        const route = routes[0].toRoute();
        console.log('route: ', route);
        // Check if a route has coordinates
        if (route.geometry.coordinates.length == 0) {
          setRoute({});
          return;
        }
        setRoute(route);
        return route;
      });
  }

  // Check if a route was found
};
*/
function Map(props) {
  const { terminalPoint, point1, point2, point3, point4, routeShow, route, center } = props;
  //console.log(props);
  const [data, setData] = useState();
  const [centerCheck, setCenterCheck] = useState();
  //  const [YMaps, setYMaps] = useState();
  //  const [route, setRoute] = useState({});
  //console.log('center', center);
  let centerMemo = terminalPoint.split(',');
  const zoom = 10;
  const points = [0, 0, 0];
  if (center !== undefined) {
    centerMemo = center;
  }
  //console.log('centerMemo', centerMemo);
  const location = {
    //center: location.center,
    center: centerMemo,
    zoom: zoom,
    duration: 300,
    point1: terminalPoint.split(','),
  };
  if (point1.ll !== '') {
    location.point1 = point1.ll.split(',');
    points[0] = points[0] + parseFloat(point1.ll.split(',')[0]);
    points[1] = points[1] + parseFloat(point1.ll.split(',')[1]);
    points[2] = points[2] + 1;
  }
  if (point2.ll !== '' && point2.ll !== point1.ll) {
    location.point2 = point2.ll.split(',');
    points[0] = points[0] + parseFloat(point2.ll.split(',')[0]);
    points[1] = points[1] + parseFloat(point2.ll.split(',')[1]);
    points[2] = points[2] + 1;
  }
  if (point3.ll !== '' && point3.ll !== point1.ll && point3.ll !== point2.ll) {
    location.point3 = point3.ll.split(',');
    points[0] = points[0] + parseFloat(point3.ll.split(',')[0]);
    points[1] = points[1] + parseFloat(point3.ll.split(',')[1]);
    points[2] = points[2] + 1;
  }
  if (
    point4.ll !== '' &&
    point4.ll !== point1.ll &&
    point4.ll !== point2.ll &&
    point4.ll !== point3.ll
  ) {
    location.point4 = point4.ll.split(',');
    points[0] = points[0] + parseFloat(point4.ll.split(',')[0]);
    points[1] = points[1] + parseFloat(point4.ll.split(',')[1]);
    points[2] = points[2] + 1;
  }
  const center1 = [0, 0];
  center1[0] = (points[0] / points[2]).toString();
  center1[1] = (points[1] / points[2]).toString();
  //console.log(center1[0], center1[1]);
  location.center = center1;
  if (location.center !== center1) setCenterCheck(center1);
  //    setLocation(locationMemo);
  //console.log('location', location);
  // const [{ YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapDefaultMarker }, setYMaps] = useState();

  const lineStyle = {
    fillRule: 'nonzero',
    fill: '#333',
    fillOpacity: 0.9,
    stroke: [
      { width: 6, color: '#007afce6' },
      { width: 10, color: '#fff' },
    ],
  };

  const initYmap = () => {
    //  console.log('IAM1', window?.ymaps3);
    //  console.log('initYmap', data?.ymaps, window.ymaps3);
    if (data === undefined || data.ymaps === undefined) {
      //  console.log('IAM2', window?.ymaps3);
      //  console.log('initYmap', data?.ymaps, window.ymaps3);
      //  if(window.ymaps3) {
      //    delete window.ymaps3;
      //  }
      //if (window.ymaps3 === undefined) {
      if (!window.ymaps3) {
        //    console.log('IAM3', window?.ymaps3);
        ydxAPIMaps({
          account_id: getDvaApp()._store.getState().kz_account.data?.id,
          method: 'GET',
          query_string: 'lang=ru_RU',
        }).then((json) => {
          //  console.log('Response!!!!!!!!!!!!!!!!! data: ', json.data);
          //      console.log('IAM4', window?.ymaps3);
          const script = document.createElement('script');
          //      console.log('IAM5', window?.ymaps3);
          script.type = 'text/javascript';
          script.innerHTML = json.data;
          //      console.log('IAM6', window?.ymaps3);
          if (!window.ymaps3) {
            document.body.appendChild(script);
            //        console.log('IAM7', window?.ymaps3);
            window.ymaps3?.ready?.then(() => {
              //          console.log('IAM8', window?.ymaps3);
              //          try {
              //            window.ymaps3
              //              .getDefaultConfig()
              //              .setApikeys({ router: '2773d2c7-...........' });
              //            console.log('useMemo', data?.ymaps, window.ymaps3);
              //          } catch (error) {
              //            console.log(error);
              //          }

              window.ymaps3.import('@yandex/ymaps3-reactify').then((ymaps3Reactify) => {
                const reactify = ymaps3Reactify.reactify.bindTo(React, ReactDOM);
                const ymaps = window.ymaps3;
                //            console.log(reactify, ymaps);
                setData({
                  reactify,
                  ymaps,
                });
              });
            });
          }
        });
      } else {
        //    console.log('window.ymaps3', window.ymaps3);
        const updateYmap = async () => {
          //      console.log('useMemo', data?.ymaps, window.ymaps3);
          await window.ymaps3.ready;
          //      console.log('useMemo', data?.ymaps, window.ymaps3);
          //      try {
          //        window.ymaps3
          //          .getDefaultConfig()
          //          .setApikeys({ router: '2773d2c7-.........' });
          //        console.log('useMemo', data?.ymaps, window.ymaps3);
          //      } catch (error) {
          //        console.log(error);
          //      }

          const ymaps3Reactify = await window.ymaps3.import('@yandex/ymaps3-reactify');
          //    console.log('useMemo', data?.ymaps, window.ymaps3);

          const reactify = ymaps3Reactify.reactify.bindTo(React, ReactDOM);
          //    console.log('useMemo', data?.ymaps, window.ymaps3);
          const ymaps = window.ymaps3;
          setData({
            reactify,
            ymaps,
          });
        };
        updateYmap();
      }
    }
  };

  useMemo(() => {
    //  console.log('useMemo', data?.ymaps, window.ymaps3);
    initYmap();
  }, [data]);

  useMemo(() => {
    //  console.log('useMemo', data?.ymaps, window.ymaps3);
  }, [route]);

  useEffect(() => {
    //  console.log('useMemo1', data?.ymaps);
  }, [point1?.ll, point2?.ll, point3?.ll, point4?.ll, centerCheck]);

  //  useEffect(() => {
  //    console.log("useEffect: route", route);
  //  }, [route]);

  if (!data?.reactify?.module(data?.ymaps)) {
    //  console.log('No YMaps');
    //  console.log('data', data);
    initYmap();
    //  setDataCheck(1);
    return null;
  } else {
    //  console.log('data: ', data);
    //  console.log('YMaps: ', data?.reactify?.module(data.ymaps));
    //  console.log('location: ', location);

    const YMap = data?.reactify?.module(data.ymaps).YMap;
    const YMapDefaultSchemeLayer = data?.reactify?.module(data.ymaps).YMapDefaultSchemeLayer;
    const YMapDefaultFeaturesLayer = data?.reactify?.module(data.ymaps).YMapDefaultFeaturesLayer;
    const YMapMarker = data?.reactify?.module(data.ymaps).YMapMarker;
    const YMapFeature = data?.reactify?.module(data.ymaps).YMapFeature;
    const newLocation = location;
    if (route?.properties?.bounds) {
      newLocation.bounds = route.properties?.bounds;
      //  console.log(newLocation);
    }
    //  console.log('route', route);
    //  console.log('route length', route?.type);
    //  const YMapLocationRequest = YMaps.YMapLocationRequest;
    return (
      <div style={{ width: '100%', height: '50vh' }}>
        <YMap location={data.reactify.useDefault(newLocation, newLocation)}>
          <YMapDefaultSchemeLayer />
          <YMapDefaultFeaturesLayer />
          {route?.type === 'Feature' ? <YMapFeature {...route} style={lineStyle} /> : <></>}
          {newLocation.point1 ? (
            <YMapMarker coordinates={newLocation.point1}>
              <section>
                <div style={{ marginTop: -33, marginLeft: -17 }}>
                  <EnvironmentOutlined style={{ color: 'red', fontSize: 32, fontWeight: 1200 }} />
                </div>
              </section>
            </YMapMarker>
          ) : (
            <></>
          )}
          {newLocation.point2 ? (
            <YMapMarker coordinates={newLocation.point2}>
              <div style={{ marginTop: -33, marginLeft: -17 }}>
                <EnvironmentOutlined style={{ color: 'red', fontSize: 32, fontWeight: 1200 }} />
              </div>
            </YMapMarker>
          ) : (
            <></>
          )}
          {newLocation.point3 ? (
            <YMapMarker coordinates={newLocation.point3}>
              <div style={{ marginTop: -33, marginLeft: -17 }}>
                <EnvironmentOutlined style={{ color: 'red', fontSize: 32, fontWeight: 1200 }} />
              </div>
            </YMapMarker>
          ) : (
            <></>
          )}
          {newLocation.point4 ? (
            <YMapMarker coordinates={newLocation.point4}>
              <section>
                <div style={{ marginTop: -33, marginLeft: -17 }}>
                  <EnvironmentOutlined style={{ color: 'red', fontSize: 32, fontWeight: 1200 }} />
                </div>
              </section>
            </YMapMarker>
          ) : (
            <></>
          )}
        </YMap>
      </div>
    );
  }
}

export default Map;
