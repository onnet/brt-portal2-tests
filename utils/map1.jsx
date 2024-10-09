import { EnvironmentOutlined } from '@ant-design/icons';
import React, { useEffect, useMemo, useState } from 'react';
import * as ReactDOM from 'react-dom';
//import {features, location} from './helpers'

async function fetchRoute(ymaps, location, type = 'truck') {
  let truck;
  if (type === 'truck') {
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
  let routes = [];

  if (points[0]) {
    routes = await ymaps.route({
      points: points, // Start and end points of the route LngLat[]
      type, // Type of the route
      bounds: true, // Flag indicating whether to include route boundaries in the response
      truck,
    });
  }
  console.log('routes: ', routes);

  // Check if a route was found
  if (!routes[0]) return;
  console.log('routes: ', routes);
  // Convert the received route to a RouteFeature object.
  const route = routes[0].toRoute();
  console.log('route: ', route);

  // Check if a route has coordinates
  if (route.geometry.coordinates.length == 0) return;

  return route;
}

function Map(props) {
  const { terminalPoint, point1, point2, point3, point4, route } = props;
  const [data, setData] = useState();
  const [YMaps, setYMaps] = useState();
  const [location, setLocation] = useState({
    center: terminalPoint.split(','),
    zoom: 9,
  });
  // const [{ YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapDefaultMarker }, setYMaps] = useState();

  useMemo(() => {
    if (!data?.ymaps && !window.ymaps3) {
      const script = document.createElement('script');
      document.body.appendChild(script);
      script.type = 'text/javascript';
      script.src =
        'https://api-maps.yandex.ru/v3/?apikey=1015371d-ef54-46df-884d-cb707b7cb9c0&lang=ru_RU';
      script.onload = async () => {
        const ymaps = window.ymaps3;
        await ymaps.ready;
        ymaps.getDefaultConfig().setApikeys({ router: '2773d2c7-ed62-4f19-a901-991ccfd0a93b' });
        const ymaps3Reactify = await ymaps.import('@yandex/ymaps3-reactify');
        const reactify = ymaps3Reactify.reactify.bindTo(React, ReactDOM);

        setData({
          reactify,
          ymaps,
        });
        /*
      and other logic which is not connected with rendering
      to load ymap modules like YMapDefaultMarker
      */
      };
    }
  }, []);

  useEffect(() => {
    if (data?.ymaps) {
      if (point1.ll === '' && point4.ll === '') {
        setLocation({
          //center: location.center,
          center: terminalPoint.split(','),
          zoom: location.zoom,
        });
      }
      if (point1.ll !== '' && point4.ll === '') {
        setLocation({
          //center: location.center,
          center: terminalPoint.split(','),
          zoom: location.zoom,
          point1: point1.ll.split(','),
        });
      }
      if (point1.ll !== '' && point4.ll !== '' && point2.ll === '' && point3.ll === '') {
        setLocation({
          //center: location.center,
          center: terminalPoint.split(','),
          zoom: location.zoom,
          point1: point1.ll.split(','),
          point2: point4.ll.split(','),
        });
      }
      if (point1.ll !== '' && point4.ll !== '' && point2.ll !== '' && point3.ll === '') {
        setLocation({
          //center: location.center,
          center: terminalPoint.split(','),
          zoom: location.zoom,
          point1: point1.ll.split(','),
          point2: point2.ll.split(','),
          point3: point4.ll.split(','),
        });
      }
      if (point1.ll !== '' && point4.ll !== '' && point2.ll !== '' && point3.ll !== '') {
        setLocation({
          //center: location.center,
          center: terminalPoint.split(','),
          zoom: location.zoom,
          point1: point1.ll.split(','),
          point2: point2.ll.split(','),
          point3: point3.ll.split(','),
          point4: point4.ll.split(','),
        });
      }
    }
  }, [terminalPoint, point1, point2, point3, point4]);

  useEffect(() => {
    if (data?.reactify) {
      setYMaps(data?.reactify.module(data.ymaps));
    }
  }, [data]);

  if (!YMaps) {
    return null;
  } else {
    console.log('data: ', data);
    console.log('YMaps: ', YMaps);
    console.log('location: ', location);
    if (location.point1 !== '' && location.point4 !== '') {
      const routes = fetchRoute(data.ymaps, location);
      console.log(routes);
    }
    const YMap = YMaps.YMap;
    const YMapDefaultSchemeLayer = YMaps.YMapDefaultSchemeLayer;
    const YMapDefaultFeaturesLayer = YMaps.YMapDefaultFeaturesLayer;
    const YMapMarker = YMaps.YMapMarker;
    //  const YMapLocationRequest = YMaps.YMapLocationRequest;
    return (
      <div style={{ width: '100%', height: '50vh' }}>
        <YMap location={data.reactify.useDefault(location, location)}>
          <YMapDefaultSchemeLayer />
          <YMapDefaultFeaturesLayer />
          <YMapMarker coordinates={location.center} />
          {location.point1 ? (
            <YMapMarker coordinates={location.point1}>
              <section>
                <div style={{ marginTop: -33, marginLeft: -17 }}>
                  <EnvironmentOutlined style={{ color: 'red', fontSize: 32, fontWeight: 1200 }} />
                </div>
              </section>
            </YMapMarker>
          ) : (
            <></>
          )}
          {location.point2 ? (
            <YMapMarker coordinates={location.point2}>
              <div style={{ marginTop: -33, marginLeft: -17 }}>
                <EnvironmentOutlined style={{ color: 'red', fontSize: 32, fontWeight: 1200 }} />
              </div>
            </YMapMarker>
          ) : (
            <></>
          )}
          {location.point3 ? (
            <YMapMarker coordinates={location.point3}>
              <div style={{ marginTop: -33, marginLeft: -17 }}>
                <EnvironmentOutlined style={{ color: 'red', fontSize: 32, fontWeight: 1200 }} />
              </div>
            </YMapMarker>
          ) : (
            <></>
          )}
          {location.point4 ? (
            <YMapMarker coordinates={location.point4}>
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
