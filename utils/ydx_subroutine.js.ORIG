import {
  ydxDistanceMatrixMaps,
  ydxGeocodeMaps,
  ydxRouteMaps,
  ydxSuggestMaps,
} from '@/pages/brt-portal/services/zbrt';
import { getDvaApp } from 'umi';

export function ydx_build_matrix_qs(props) {
  const { origin, destinations, deliveryMode, timeStart, avoidTolls, truckWeight, truckLength } =
    props;
  let matrix_qs =
    'origins=' +
    origin +
    '&destinations=' +
    destinations + // "25.225335,55.254270|25.230278,55.261586"
    '&mode=' +
    deliveryMode;

  if (timeStart !== '' && Date.parse(timeStart) > Date.now() + 3600) {
    const departureTimeUnix = Math.floor(Date.parse(timeStart) / 1000);
    matrix_qs += '&departure_time=' + departureTimeUnix;
  }
  if (avoidTolls) {
    matrix_qs += '&avoid_tolls=true';
  }
  if (deliveryMode === 'truck' && truckWeight !== '' && truckWeight < 20) {
    matrix_qs += '&weight=20';
  }
  if (deliveryMode === 'truck' && truckWeight !== '' && truckWeight >= 20) {
    matrix_qs += '&weight=' + truckWeight;
  }
  if (deliveryMode === 'truck' && truckLength !== '' && truckLength > 0) {
    matrix_qs += '&length=' + truckLength;
  }
  return matrix_qs;
}

export function ydx_build_route_qs(props) {
  const { waypoints, deliveryMode, timeStart, avoidTolls, truckWeight, truckLength } = props;
  let route_qs = 'waypoints=' + waypoints + '&mode=' + deliveryMode;
  if (timeStart !== '' && Date.parse(timeStart) > Date.now() + 3600) {
    const departureTimeUnix = Math.floor(Date.parse(timeStart) / 1000);
    route_qs += '&departure_time=' + departureTimeUnix;
  }
  if (avoidTolls) {
    route_qs += '&avoid_tolls=true';
  }
  if (deliveryMode === 'truck' && truckWeight !== '' && truckWeight < 20) {
    route_qs += '&weight=20';
  }
  if (deliveryMode === 'truck' && truckWeight !== '' && truckWeight >= 20) {
    route_qs += '&weight=' + truckWeight;
  }
  if (deliveryMode === 'truck' && truckLength !== '' && truckLength > 0) {
    route_qs += '&length=' + truckLength;
  }
  return route_qs;
}

export function ydx_distance_matrix_maps(props) {
  const { matrix_qs, setMatrix, setRouteShow } = props;
  const redux_state = getDvaApp()._store.getState();

  ydxDistanceMatrixMaps({
    account_id: redux_state.kz_account.data?.id,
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
}

export function ydx_route_maps(props) {
  const { avoidTolls, route_qs, setRoutes, setRoute, setCalculateResultShow } = props;
  const redux_state = getDvaApp()._store.getState();

  ydxRouteMaps({
    account_id: redux_state.kz_account.data?.id,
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

export function ydx_suggest_maps(props) {
  const {
    setAutoCompleteOptions1,
    setAutoCompleteOptions2,
    setAutoCompleteOptions3,
    setAutoCompleteOptions4,
    query_string,
    num,
    options,
  } = props;
  const redux_state = getDvaApp()._store.getState();

  ydxSuggestMaps({
    account_id: redux_state.kz_account.data?.id,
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
                value,
              });
            }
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
}

export function ydx_geocode_maps(props) {
  const { query_string, num, option, setPoint1, setPoint2, setPoint3, setPoint4 } = props;
  const redux_state = getDvaApp()._store.getState();

  ydxGeocodeMaps({
    account_id: redux_state.kz_account.data?.id,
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
        let point = json?.data?.response.GeoObjectCollection?.featureMember[0]?.GeoObject?.Point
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
}
