import {
  ydxDistanceMatrixMaps,
  ydxGeocodeMaps,
  ydxRouteMaps,
  ydxSuggestMaps,
} from '@/pages/brt-portal/services/zbrt';
import { getDvaApp } from 'umi';

const buildQueryString = (params) => {
  const { mode, timeStart, avoidTolls, truckWeight, truckLength } = params;
  let queryString = `mode=${mode}`;

  if (timeStart && Date.parse(timeStart) > Date.now() + 3600) {
    const departureTimeUnix = Math.floor(Date.parse(timeStart) / 1000);
    queryString += `&departure_time=${departureTimeUnix}`;
  }
  if (avoidTolls) {
    queryString += '&avoid_tolls=true';
  }
  if (mode === 'truck') {
    queryString += `&weight=${truckWeight && truckWeight < 20 ? 20 : truckWeight}`;
    if (truckLength > 0) {
      queryString += `&length=${truckLength}`;
    }
  }
  return queryString;
};

export function ydx_build_matrix_qs(props) {
  const { origin, destinations, deliveryMode } = props;
  return `origins=${origin}&destinations=${destinations}&${buildQueryString({
    mode: deliveryMode,
    ...props,
  })}`;
}

export function ydx_build_route_qs(props) {
  const { waypoints, deliveryMode } = props;
  return `waypoints=${waypoints}&${buildQueryString({ mode: deliveryMode, ...props })}`;
}

const handleResponse = (json, setMatrix, setRouteShow) => {
  console.log('Response: ', json);
  setMatrix(json.data);
  setRouteShow(true);
};

const handleError = (error) => {
  console.error(error);
};

export function ydx_distance_matrix_maps(props) {
  const { matrix_qs, setMatrix, setRouteShow } = props;
  const redux_state = getDvaApp()._store.getState();

  ydxDistanceMatrixMaps({
    account_id: redux_state.kz_account.data?.id,
    method: 'GET',
    query_string: matrix_qs,
  })
    .then((json) => handleResponse(json, setMatrix, setRouteShow))
    .catch(handleError);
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
      const routes_req = {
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

      legs.forEach((leg, i) => {
        if (leg.status === 'OK') {
          leg.steps.forEach((step) => {
            const duration = parseFloat(step.duration);
            const length = parseFloat(step.length);
            routes_req.routeall_dur += duration;
            routes_req.routeall_dest += length;
            routes_req.coordinates.push(...step.polyline.points.map((p) => p.reverse()));

            if (i === 0) {
              routes_req.route1_dur += duration;
              routes_req.route1_dest += length;
            } else if (i === 1) {
              routes_req.route2_dur += duration;
              routes_req.route2_dest += length;
            } else if (i === 2) {
              routes_req.route3_dur += duration;
              routes_req.route3_dest += length;
            }
          });
        }
      });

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
    })
    .catch(handleError);
}

const handleSuggestResponse = (json, setAutoCompleteOptions, num) => {
  console.log('Response: ', json);
  const options = [];
  if (json.data.results && json.data.results.length > 0) {
    json.data.results.forEach((result) => {
      const value = result.subtitle?.text
        ? `${result.subtitle.text}, ${result.title?.text}`
        : result.title.text;
      if (result.distance.value < 3000000) {
        options.push({ key: result.uri, value });
      }
    });
    setAutoCompleteOptions(options);
  } else {
    setAutoCompleteOptions([]);
  }
};

export function ydx_suggest_maps(props) {
  const {
    query_string,
    num,
    setAutoCompleteOptions1,
    setAutoCompleteOptions2,
    setAutoCompleteOptions3,
    setAutoCompleteOptions4,
  } = props;
  const redux_state = getDvaApp()._store.getState();

  ydxSuggestMaps({
    account_id: redux_state.kz_account.data?.id,
    method: 'GET',
    query_string,
  })
    .then((json) => {
      const setAutoCompleteOptions = [
        setAutoCompleteOptions1,
        setAutoCompleteOptions2,
        setAutoCompleteOptions3,
        setAutoCompleteOptions4,
      ][num - 1];
      handleSuggestResponse(json, setAutoCompleteOptions, num);
    })
    .catch((error) => {
      console.error(error);
      const setAutoCompleteOptions = [
        setAutoCompleteOptions1,
        setAutoCompleteOptions2,
        setAutoCompleteOptions3,
        setAutoCompleteOptions4,
      ][num - 1];
      setAutoCompleteOptions([]);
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
      const point =
        json?.data?.response?.GeoObjectCollection?.featureMember[0]?.GeoObject?.Point?.pos || '';
      const setPoint = [setPoint1, setPoint2, setPoint3, setPoint4][num - 1];
      if (point) {
        setPoint({
          value: option?.key,
          ll: point.replace(' ', ','),
          llm: point.split(' ').reverse().toString(),
        });
      }
    })
    .catch((error) => {
      console.error(error);
      const setPoint = [setPoint1, setPoint2, setPoint3, setPoint4][num - 1];
      setPoint({ value: '', ll: '', llm: '' });
    });
}
