import { getDvaApp } from 'umi';
import request from '@/pages/onnet-portal/core/utils/request_kazoo';
import { JSON_HEADERS } from '@/pages/onnet-portal/core/services/kazoo';

function ordersUrl(params) {
  const redux_state = getDvaApp()._store.getState();
  const API_URL_V2 = redux_state.settings.crossbarUrlV2;
  const url = `${API_URL_V2}/accounts/${params.account_id}/deltransmsk/orders`;
  console.log(url);
  return url;
}

export function createOrder(params: FormDataTyp): Promise<any> {
  const url = ordersUrl(params);
  return request(url, {
    method: 'POST',
    headers: JSON_HEADERS(),
    data: params,
  });
}

export function listOrders(params: FormDataTyp): Promise<any> {
  let url;
  if (params.id) {
    url = `${ordersUrl(params)}?id=${params.id}`;
  } else {
    url = `${ordersUrl(params)}?id=all`;
  }
  return request(url, {
    method: 'GET',
    headers: JSON_HEADERS(),
  });
}
