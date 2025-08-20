import {
  accountsUrl,
  ANY_HEADERS,
  CSV_HEADERS,
  JSON_HEADERS,
  kzRequest,
  PDF_HEADERS,
  timeRange,
} from '../../brt-portal/services/kazoo';
import request from '../../brt-portal/utils/request_kazoo';

export function ztsLots(params) {
  return kzRequest(`${accountsUrl(params)}/zts_lots`, params);
}

export function ztsLot(params) {
  return kzRequest(`${accountsUrl(params)}/zts_lots/${params.lot_id}`, params);
}

