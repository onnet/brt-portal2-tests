import request from 'onnet-portal/core/utils/request_kazoo';
import {
  kzRequest,
  accountsUrl,
  timeRange,
  JSON_HEADERS,
  PDF_HEADERS,
  CSV_HEADERS,
  ANY_HEADERS,
} from 'onnet-portal/core/services/kazoo';

export function zbrtVariables(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables`, params);
}

export function zbrtUserVariables(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables/zuser/${params.zuser_id}`, params);
}

export function zbrtUser(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_users/${params.owner_id}`, params);
}

export function zbrtUserTOS(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_users/${params.owner_id}/tos_www`, params);
}

export function zbrtUserBRT(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_users/${params.user_id}/brt_www`, params);
}

export function zbrtChildren(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables/children?page_size=100000`, params);
}

export function bp1cServicesProvided(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_bp1c/services_provided${timeRange(params)}`,
    params,
  );
}

export function bp1cDocument(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_bp1c/${params.doc_id}`, params);
}

export function bp1cAttachment(params) {
  const url = `${accountsUrl(params)}/zbrt_bp1c/${params.doc_id}?accept=pdf&filename=${
    params.filename
  }`;
  return request(url, {
    method: 'GET',
    headers: PDF_HEADERS(),
    responseType: 'blob',
  });
}

export function bp1cPayments(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_bp1c/payments${timeRange(params)}`, params);
}

export function bp1cRefunds(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_bp1c/refunds${timeRange(params)}`, params);
}

export function bp1cReconciliation(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_bp1c/reconciliation${timeRange(params)}`, params);
}

export function zbrtContracts(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_contracts`, params);
}

export function zbrtContacts(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_contacts`, params);
}

export function zbrtMessages(params: FormDataTyp): Promise<any> {
  console.log('zbrtMessages params: ', params);
  console.log('zbrtMessages params.data: ', params.data);
  console.log('zbrtMessages params.headers: ', params.headers);
  if (params.method === 'PUT' || params.method === 'POST' || params.method === 'DELETE') {
    const url = `${accountsUrl(params)}/ztickets`;
    return request(url, {
      // mode: 'no-cors',
      method: params.method,
      headers: params.headers ? params.headers : JSON_HEADERS(),
      data: params.data,
    });
  }
  if (params.doc_id) {
    return kzRequest(`${accountsUrl(params)}/ztickets/${params.doc_id}`, params);
  }
  return kzRequest(`${accountsUrl(params)}/ztickets?paginate=false`, params);
}

export function zbrtMessagesComments(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/ztickets/${params.doc_id}/msg_comments`, params);
}

export function zbrtMessagesAtt(params: FormDataTyp): Promise<any> {
  if (params.method === 'PUT' || params.method === 'POST' || params.method === 'DELETE') {
    //    const url = `${accountsUrl(params)}/ztickets/${params.doc_id}/attachments?filename=${params.filename}`;
    const url = `${accountsUrl(params)}/ztickets/${params.doc_id}/attachments`;
    //    console.log('ANY_HEADERS(params): ', ANY_HEADERS(params));
    return request(url, {
      //     mode: 'no-cors',
      method: params.method,
      headers: params.headers,
      data: params.data,
    });
  }
  const url = `${accountsUrl(params)}/ztickets/${params.doc_id}/attachments?attachment_id=${
    params.attachment_id
  }&comment_id=${params.comment_id}`;
  console.log('ANY_HEADERS(params): ', ANY_HEADERS(params));
  return request(url, {
    method: 'GET',
    //   mode: 'no-cors',
    headers: ANY_HEADERS(params),
    //   headers: params.headers ? params.headers : PDF_HEADERS(),
    responseType: 'blob',
  });
}

export function zbrtContainer(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_containers/${params.cnt_id}`, params);
}

export function zbrtContainers(params: FormDataTyp): Promise<any> {
  if (params.cnt_lookup_key) {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_containers/${params.cnt_lookup_key}${timeRange(
        params,
      )}&page_size=100000`,
      params,
    );
  }
  return kzRequest(`${accountsUrl(params)}/zbrt_containers`, params);
}

export function zbrtContainersPdf(params) {
  const url = `${accountsUrl(params)}/zbrt_containers/${params.cnt_lookup_key}${timeRange(
    params,
  )}&accept=pdf&filename=${params.filename}&page_size=100000`;
  return request(url, {
    method: 'GET',
    headers: PDF_HEADERS(),
    responseType: 'blob',
  });
}

export function zbrtContainersCsv(params) {
  const url = `${accountsUrl(params)}/zbrt_containers/${params.cnt_lookup_key}${timeRange(
    params,
  )}&accept=csv&filename=${params.filename}&page_size=100000`;
  return request(url, {
    method: 'GET',
    headers: CSV_HEADERS(),
  });
}

export function zbrtContainerManualService(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_containers/${params.cnt_id}/manual_services/${params.service_id}`,
    params,
  );
}

export function zbrtContainerManualServices(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_containers/${params.cnt_id}/manual_services`,
    params,
  );
}

export function zbrtContainerManualServicesOnly(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_containers/${params.cnt_id}/manual_services_only`,
    params,
  );
}

export function zbrtContainerManualStartPermit(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_start_permit`,
    params,
  );
}

export function zbrtContainerManualSvhIsOver(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_svh_is_over`,
    params,
  );
}

export function zbrtContainerManualLatestEvent(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_latest_event`,
    params,
  );
}

export function zbrtContainerManualDischargeEvent(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_discharge_event`,
    params,
  );
}

export function zbrtContainerManualMaybeGondolaCnt(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_inv_plan_car_type_code`,
    params,
  );
}

export function zbrtContainerManualMaybeContTrainCnt(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_is_cont_train`,
    params,
  );
}

export function zbrtContainerManualPartiAmount(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_amount_parti`,
    params,
  );
}

export function zbrtContainerManualMaybeDangerousCnt(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_is_danger`,
    params,
  );
}

export function zbrtSyncContainerWithTOS(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/tos_sync_cnt`,
    params,
  );
}

export function zbrtContainerLookupByName(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_containers/lookup_by_name/${params.cnt_name}`,
    params,
  );
}

export function zbrts(params: FormDataTyp): Promise<any> {
  if (params.doc_id) {
    return kzRequest(`${accountsUrl(params)}/zbrts/${params.doc_id}`, params);
  }
  return kzRequest(`${accountsUrl(params)}/zbrts`, params);
}

export function zbrtLedgersByCnt(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_ledgers/${params.cnt_id}`, params);
}

export function zbrtsDailyFee(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee${timeRange(params)}&paginate=false`,
    params,
  );
}

export function zbrtsDailyFeeDoc(params) {
  if (params.method === 'PUT' || params.method === 'POST' || params.method === 'DELETE') {
    const url = `${accountsUrl(params)}/zbrt_daily_fee/${params.doc_id}`;
    return kzRequest(url, params);
  }
  const url = `${accountsUrl(params)}/zbrt_daily_fee/${params.doc_id}?accept=pdf&filename=${
    params.filename
  }`;
  return request(url, {
    method: 'GET',
    headers: PDF_HEADERS(),
    responseType: 'blob',
  });
}

export function zbrtsDailyFeeCsv(params) {
  const url = `${accountsUrl(params)}/zbrt_daily_fee/${params.doc_id}?accept=csv&registry_type=${
    params.registry_type
  }&filename=${params.filename}&page_size=100000`;
  return request(url, {
    method: 'GET',
    headers: CSV_HEADERS(),
  });
}

export function zbrtDailyFeeToDv(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/send_to_dv`,
    params,
  );
}

export function zbrtDailyFeeBatchToDv(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_daily_fee/send_to_dv`, params);
}

export function zbrtDailyFeeTo1C(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/send_to_bp1c`,
    params,
  );
}

export function zbrtDailyFeeBatchTo1C(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_daily_fee/send_to_bp1c`, params);
}

export function zbrtDailyFeeManualServicesOnly(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/manual_services_only`,
    params,
  );
}

export function zbrtDailyFeeManualService(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/manual_services/${
      params.nomenclature_key
    }`,
    params,
  );
}

export function zbrtDailyFeeHideFromCustomers(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/hide_from_customers`,
    params,
  );
}

export function zbrtsAPPI(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrts/appi${timeRange(params)}`, params);
}

export function zbrtsAPPIDoc(params) {
  const url = `${accountsUrl(params)}/zbrts/appi/${params.doc_id}?accept=pdf`;
  return request(url, {
    method: 'GET',
    headers: PDF_HEADERS(),
    responseType: 'blob',
  });
}

export function ledgers(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/ledgers${timeRange(params)}`, params);
}

export function ledgers_by_source(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/ledgers/${params.ledgers_source}${timeRange(params)}`,
    params,
  );
}

export function ledgersDebit(params) {
  const url = `${accountsUrl(params)}/ledgers/debit`;
  return request(url, {
    method: 'PUT',
    headers: JSON_HEADERS(),
    data: params,
  });
}

export function zbrtLedgersDebit(params) {
  const url = `${accountsUrl(params)}/zbrt_ledgers/debit`;
  return request(url, {
    method: 'PUT',
    headers: JSON_HEADERS(),
    data: params,
  });
}

export function zbrtLedgers(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_ledgers/${params.ledger_id}`, params);
}

export function zbrt_system_monitor(params: FormDataTyp): Promise<any> {
  if (params.doc_id) {
    return kzRequest(`${accountsUrl(params)}/zbrt_system_monitor/${params.doc_id}`, params);
  }
  return kzRequest(`${accountsUrl(params)}/zbrt_system_monitor`, params);
}

export function zbrtLateDailyFeeRebilds(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_aux/daily_fee?paginate=false`, params);
}

export function zbrtDailyFeesState(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_aux_modb/daily_fee${timeRange(params)}&paginate=false`,
    params,
  );
}

export function zbrtNewStakeholderApplications(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_aux_modb/new_stakeholder_applications${timeRange(
      params,
    )}&paginate=false`,
    params,
  );
}
