import { ydxDistanceMatrixMaps, ydxRouteMaps } from '@/pages/brt-portal/services/zbrt';
import { getDvaApp } from 'umi';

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
