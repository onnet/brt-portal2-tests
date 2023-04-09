import { JSON_HEADERS } from 'onnet-portal/core/services/kazoo';
import request from 'onnet-portal/core/utils/request_kazoo';
import { getDvaApp } from 'umi';

export function isugdpNsi(params: FormDataTyp): Promise<any> {
  const redux_state = getDvaApp()._store.getState();
  const API_URL_V2 = redux_state.settings.crossbarUrlV2;
  const url = redux_state.kz_account.data.superduper_admin
    ? `${API_URL_V2}/isugdp/nsi`
    : `${API_URL_V2}/accounts/${params.account_id}/isugdp/nsi`;
  return request(url, {
    method: 'POST',
    headers: JSON_HEADERS(),
    data: params,
  });
}

export function isugdpNsiMeta(params): Promise<any> {
  const redux_state = getDvaApp()._store.getState();
  const API_URL_V2 = redux_state.settings.crossbarUrlV2;
  const url = redux_state.kz_account.data.superduper_admin
    ? `${API_URL_V2}/isugdp/nsi_meta`
    : `${API_URL_V2}/accounts/${params.account_id}/isugdp/nsi_meta`;
  return request(url, {
    method: 'GET',
    headers: JSON_HEADERS(),
  });
}

export function isugdpCalculationControlCardList(params): Promise<any> {
  const redux_state = getDvaApp()._store.getState();
  const API_URL_V2 = redux_state.settings.crossbarUrlV2;
  const url = redux_state.kz_account.data.superduper_admin
    ? `${API_URL_V2}/isugdp/calc_control_card_list`
    : `${API_URL_V2}/accounts/${params.account_id}/isugdp/calc_control_card_list`;
  return request(url, {
    method: 'GET',
    headers: JSON_HEADERS(),
  });
}

export function isugdpCalculationControlCard(params): Promise<any> {
  const redux_state = getDvaApp()._store.getState();
  const API_URL_V2 = redux_state.settings.crossbarUrlV2;
  const url = redux_state.kz_account.data.superduper_admin
    ? `${API_URL_V2}/isugdp/calc_control_card_list`
    : `${API_URL_V2}/accounts/${params.account_id}/isugdp/calc_control_card/${params.card_id}`;
  return request(url, {
    method: 'GET',
    headers: JSON_HEADERS(),
  });
}

export function isugdpDeliveryRemoveStatementList(params: FormDataTyp): Promise<any> {
  const redux_state = getDvaApp()._store.getState();
  const API_URL_V2 = redux_state.settings.crossbarUrlV2;
  const url = redux_state.kz_account.data.superduper_admin
    ? `${API_URL_V2}/isugdp/delivery_remove_statement_list`
    : `${API_URL_V2}/accounts/${params.account_id}/isugdp/delivery_remove_statement_list`;
  return request(url, {
    method: 'POST',
    headers: JSON_HEADERS(),
    data: params,
  });
}

export function isugdpInvoiceList(params): Promise<any> {
  const redux_state = getDvaApp()._store.getState();
  const API_URL_V2 = redux_state.settings.crossbarUrlV2;
  const url = redux_state.kz_account.data.superduper_admin
    ? `${API_URL_V2}/isugdp/invoice_list`
    : `${API_URL_V2}/accounts/${params.account_id}/isugdp/invoice_list`;
  return request(url, {
    method: 'POST',
    headers: JSON_HEADERS(),
    data: params,
  });
}

export function isugdpInvoice(params): Promise<any> {
  const redux_state = getDvaApp()._store.getState();
  const API_URL_V2 = redux_state.settings.crossbarUrlV2;
  const url = redux_state.kz_account.data.superduper_admin
    ? `${API_URL_V2}/isugdp/invoice/${params.invoice_id}`
    : `${API_URL_V2}/accounts/${params.account_id}/isugdp/invoice/${params.invoice_id}`;
  return request(url, {
    method: 'GET',
    headers: JSON_HEADERS(),
  });
}
