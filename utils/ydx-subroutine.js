import {
  ydxDistanceMatrixMaps,
  ydxGeocodeMaps,
  ydxRouteMaps,
  ydxSuggestMaps,
} from '@/pages/brt-portal/services/zbrt';
import { getDvaApp } from 'umi';

const buildQueryString = (params) => {
  const { mode, timeStart, avoidTolls, truckWeight, truckLength } = params;
  const qs = new URLSearchParams();
  if (mode) qs.set('mode', mode);

  if (timeStart && Date.parse(timeStart) > Date.now() + 3600) {
    const departureTimeUnix = Math.floor(Date.parse(timeStart) / 1000);
    qs.set('departure_time', String(departureTimeUnix));
  }

  if (avoidTolls) {
    qs.set('avoid_tolls', 'true');
  }

  if (mode === 'truck') {
    if (typeof truckWeight === 'number') {
      qs.set('weight', String(truckWeight < 20 ? 20 : truckWeight));
    }
    if (typeof truckLength === 'number' && truckLength > 0) {
      qs.set('length', String(truckLength));
    }
  }
  return qs.toString();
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
  console.log('ydx_distance_matrix_maps handleResponse Response: ', json);
  setMatrix(json?.data);
  setRouteShow(true);
  return json?.data;
};

const handleError = (error) => {
  console.error(error);
};

export function ydx_distance_matrix_maps(props) {
  const { matrix_qs, setMatrix, setRouteShow } = props;
  const redux_state = getDvaApp()._store.getState();

  console.log('ydx_distance_matrix_maps matrix_qs: ', matrix_qs);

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
      const legs = json?.data?.route?.legs || [];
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
        if (leg?.status === 'OK') {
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
  const results = json?.data?.results || [];
  if (results.length > 0) {
    const options = results
      .filter((r) => (r?.distance?.value ?? Infinity) < 3000000)
      .map((result) => {
        const value = result?.subtitle?.text
          ? `${result.subtitle.text}, ${result?.title?.text}`
          : result?.title?.text;
        return { key: result?.uri, value };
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

  const setAutoCompleteOptions = [
    setAutoCompleteOptions1,
    setAutoCompleteOptions2,
    setAutoCompleteOptions3,
    setAutoCompleteOptions4,
  ][num - 1];

  ydxSuggestMaps({
    account_id: redux_state.kz_account.data?.id,
    method: 'GET',
    query_string,
  })
    .then((json) => {
      handleSuggestResponse(json, setAutoCompleteOptions, num);
    })
    .catch((error) => {
      console.error(error);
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
        json?.data?.response?.GeoObjectCollection?.featureMember?.[0]?.GeoObject?.Point?.pos || '';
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

export function recompute_matrix(props) {
  const { allData, setAllData, matrix } = props;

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

  return result;

  //    setAllData((prev) => ({ ...prev, result }));
}

//using es6+ calculate distance and duration of 3 points yandex distance matrix object
/**
 * Summarize distances and durations for a route with up to 4 points (1..4),
 * based on a Yandex Distance Matrix object.
 *
 * Expected matrix format:
 * {
 *   rows: [
 *     { elements: [{ status: 'OK', distance: { value: <meters> }, duration: { value: <sec> } }, ...] },
 *     ...
 *   ]
 * }
 *
 * The function infers segments according to rows.length:
 * - rows.length === 1: segment 1 = point1 -> point4
 * - rows.length === 2: segment1 = point1->point2, segment2 = point2->point4
 * - rows.length === 3: segment1 = point1->point2, segment2 = point2->point3, segment3 = point3->point4
 *
 * points param: an object with optional point1..point4 metadata to include in segments.
 *
 * Returns:
 * {
 *   routes: {
 *     route1: { from, to, distanceMeters, durationSeconds },
 *     ...
 *   },
 *   totals: { distanceMeters, durationSeconds, downtimeSeconds? },
 *   ok: boolean   // true if at least one segment had status 'OK'
 * }
 */
export function summarizeYandexDistanceMatrix(matrix = { rows: [] }, points = {}) {
  const safeNum = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };

  const rows = Array.isArray(matrix.rows) ? matrix.rows : [];
  const len = rows.length;

  const result = { routes: {}, totals: { distanceMeters: 0, durationSeconds: 0 }, ok: false };

  // helper to attach from/to based on index and len
  const segmentEndpoints = (idx) => {
    if (len === 1) return { from: points.point1 || null, to: points.point4 || null };
    if (len === 2) {
      return idx === 0
        ? { from: points.point1 || null, to: points.point2 || null }
        : { from: points.point2 || null, to: points.point4 || null };
    }
    if (len === 3) {
      if (idx === 0) return { from: points.point1 || null, to: points.point2 || null };
      if (idx === 1) return { from: points.point2 || null, to: points.point3 || null };
      return { from: points.point3 || null, to: points.point4 || null };
    }
    // fallback for unexpected lengths: pair i -> i+1 if possible
    return { from: points[`point${idx + 1}`] || null, to: points[`point${idx + 2}`] || null };
  };

  rows.forEach((row, i) => {
    const element = Array.isArray(row.elements) ? row.elements[i] : undefined;
    const routeKey = `route${i + 1}`;

    if (!element || element.status !== 'OK') {
      result.routes[routeKey] = {
        ...segmentEndpoints(i),
        distanceMeters: 0,
        durationSeconds: 0,
        status: element ? element.status : 'MISSING',
      };
      return;
    }

    const distanceMeters = safeNum(element.distance?.value);
    const durationSeconds = safeNum(element.duration?.value);

    result.routes[routeKey] = {
      ...segmentEndpoints(i),
      distanceMeters,
      durationSeconds,
      status: 'OK',
    };

    result.totals.distanceMeters += distanceMeters;
    result.totals.durationSeconds += durationSeconds;
    result.ok = true;
  });

  return result;
}

/* Example usage:

import { summarizeYandexDistanceMatrix } from './distanceUtils';
*/

export function matrix_test1() {
  const matrixResponse = {
    rows: [
      {
        elements: [
          { status: 'OK', distance: { value: 1200 }, duration: { value: 300 } },
          { status: 'OK' },
        ],
      },
      { elements: [{}, { status: 'OK', distance: { value: 5000 }, duration: { value: 900 } }] },
      { elements: [{}, {}, { status: 'OK', distance: { value: 2000 }, duration: { value: 600 } }] },
    ],
  };

  const points = {
    point1: { name: 'A' },
    point2: { name: 'B' },
    point3: { name: 'C' },
    point4: { name: 'D' },
  };

  const summary = summarizeYandexDistanceMatrix(matrixResponse, points);
  console.log(summary);
}

/**/

export function matrix_test2() {
  const points = {
    point1: { name: 'A', coords: '56.134545,37.437244' },
    point2: { name: 'B', coords: '56.140000,37.450000' },
    point3: { name: 'C', coords: '56.150000,37.460000' },
    point4: { name: 'D', coords: '56.160000,37.470000' },
  };

  const matrixResponse = {
    rows: [
      {
        // row 0: element[0] => segment point1 -> point2
        elements: [
          {
            status: 'OK',
            distance: { value: 1200 }, // meters
            duration: { value: 300 }, // seconds
          },
          // other elements may exist but we use diagonal element
        ],
      },
      {
        // row 1: element[1] => segment point2 -> point3
        elements: [
          {}, // element[0]
          {
            status: 'OK',
            distance: { value: 5000 },
            duration: { value: 900 },
          },
        ],
      },
      {
        // row 2: element[2] => segment point3 -> point4
        elements: [
          {},
          {},
          {
            status: 'OK',
            distance: { value: 2000 },
            duration: { value: 600 },
          },
        ],
      },
    ],
  };

  console.log('points: ', points);
  console.log('matrixResponse: ', matrixResponse);
  const summary = summarizeYandexDistanceMatrix(matrixResponse, points);
  console.log('summary: ', summary);
  console.log('summary.totals: ', summary.totals);
  console.log('summary.totals.distanceMeters: ', summary.totals.distanceMeters);
  return summary;
}

/**
 * Parse a pipe-separated coordinate string into a points object:
 * "lat1,lng1|lat2,lng2|lat3,lng3" -> { point1: {...}, point2: {...}, ... }
 *
 * - names are assigned sequential letters: A, B, C, ...
 * - coords are kept in the same "lat,lng" format
 * - invalid entries are skipped
 */

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function parseCoordsToPoints(coordString = '') {
  if (typeof coordString !== 'string' || !coordString.trim()) return {};

  const parts = coordString
    .split('|')
    .map((p) => p.trim())
    .filter(Boolean);

  const points = parts.reduce((acc, part, idx) => {
    // accept "lat,lng" where both lat & lng can be parsed as numbers
    const [latStr, lngStr] = part.split(',').map((s) => (s || '').trim());
    const lat = Number(latStr);
    const lng = Number(lngStr);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return acc; // skip invalid

    const name = LETTERS[idx] || `P${idx + 1}`; // fallback name if beyond Z
    acc[`point${idx + 1}`] = { name, coords: `${latStr},${lngStr}` };
    return acc;
  }, {});

  return points;
}

/* Example usage */
const input = '56.134545,37.437244|59.722336,30.416767|56.134545,37.437244';
const points = parseCoordsToPoints(input);
console.log(points);

/* Output:
{
  point1: { name: 'A', coords: '56.134545,37.437244' },
  point2: { name: 'B', coords: '59.722336,30.416767' },
  point3: { name: 'C', coords: '56.134545,37.437244' }
}
*/
