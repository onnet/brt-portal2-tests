import { accountsUrl, kzRequest } from '../../brt-portal/services/kazoo';

export function ztsLots(params) {
  return kzRequest(`${accountsUrl(params)}/zts_lots`, params);
}

export function ztsLot(params) {
  return kzRequest(`${accountsUrl(params)}/zts_lots/${params.lot_id}`, params);
}
