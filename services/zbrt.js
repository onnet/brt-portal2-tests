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

export function zbrtVariables(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables`, params);
}

export function zbrtUserVariables(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables/zuser/${params.zuser_id}`, params);
}

export function zbrtUser(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_users/${params.owner_id}`, params);
}

export function zbrtUserTOS(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_users/${params.owner_id}/tos_www`, params);
}

export function zbrtUserBRT(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_users/${params.user_id}/brt_www`, params);
}

export function zbrtUserAllowUpdateRequests(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_users/${params.user_id}/allow_update_requests`,
    params,
  );
}

export function zbrtUserUploadMCHD64(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_users/${params.owner_id}/upload_mchd`, params);
}

export function zbrtUserUploadCPoAFileSigned(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_users/${params.owner_id}/contact_power_of_attorney_file_signed`,
    params,
  );
}

export function zbrtUserUploadCPoAFileScan(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_users/${params.owner_id}/contact_power_of_attorney_file_scan`,
    params,
  );
}

export function zbrtUserAddIPNet(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_users/${params.user_id}/add_white_ip/${encodeURIComponent(
      params.ip_addr_network,
    )}`,
    params,
  );
}

export function zbrtUserRemoveIPNet(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_users/${params.user_id}/remove_white_ip/${encodeURIComponent(
      params.ip_addr_network,
    )}`,
    params,
  );
}

export function zbrtUserAddRole(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_users/${params.user_id}/add_role/${params.role}`,
    params,
  );
}

export function zbrtUserRemoveRole(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_users/${params.user_id}/remove_role/${params.role}`,
    params,
  );
}

export function zbrtChildren(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables/children?page_size=100000`, params);
}

export async function aZbrtChildren(params) {
  return zbrtChildren(params);
}

export function bp1cServicesProvided(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_bp1c/services_provided${timeRange(params)}`,
    params,
  );
}

export function bp1cDocument(params) {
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

export function bp1cPayments(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_bp1c/payments${timeRange(params)}&page_size=100000`,
    params,
  );
}

export function bp1cRefunds(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_bp1c/refunds${timeRange(params)}&page_size=100000`,
    params,
  );
}

export function bp1cReconciliation(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_bp1c/reconciliation${timeRange(params)}&page_size=100000`,
    params,
  );
}

export function zbrtContracts(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_contracts`, params);
}

export function zbrtContract(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_contracts/${params.contract_id}`, params);
}

export function zbrtContacts(params) {
  if (params.method === 'PUT' || params.method === 'POST' || params.method === 'DELETE') {
    const url = `${accountsUrl(params)}/zbrt_contacts`;
    return request(url, {
      method: params.method,
      headers: params.headers,
      data: params.data,
    });
  } else {
    return kzRequest(
      //  `${accountsUrl(params)}/zbrt_contacts?foo[]=val1&foo[]=val2&foo[]=val3&bar=val4`,
      `${accountsUrl(params)}/zbrt_contacts`,
      params,
    );
  }
}

export function zbrtContactApplications(params) {
  if (params.method === 'PUT') {
    const url = `${accountsUrl(params)}/zbrt_contact_applications`;
    return request(url, {
      method: params.method,
      headers: JSON_HEADERS(),
      data: params.data,
    });
  }

  if (params.method === 'POST') {
    const url = `${accountsUrl(params)}/zbrt_contact_applications`;
    return request(url, {
      method: params.method,
      headers: JSON_HEADERS(),
      data: params.data,
    });
  }

  if (params.method === 'DELETE') {
    const url = `${accountsUrl(params)}/zbrt_contact_applications`;
    return request(url, {
      method: params.method,
      headers: JSON_HEADERS(),
      data: {
        data: params.data,
      },
    });
  }
  let owner_id_path = 'zbrt_contact_applications?';
  if (params.method === 'GET' && params.owner_id) {
    owner_id_path = `zbrt_contact_applications/${params.owner_id}?`;
  }
  if (params.method === 'GET' && params.load_type) {
    owner_id_path = `zbrt_contact_applications/${params.owner_id}?load_type=${params.load_type}&`;
  }
  if (params.method === 'GET' && params.contact_id) {
    return kzRequest(
      `${accountsUrl(params)}/${owner_id_path}contact_id=${params.contact_id}`,
      params,
    );
  }
  if (params.method === 'GET' && params.owner_id) {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_contact_applications/${params.owner_id}?load_type=${
        params.load_type
      }`,
      params,
    );
  }
  if (params.method === 'GET' && params.load_type) {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_contact_applications?load_type=${params.load_type}`,
      params,
    );
  }

  return kzRequest(`${accountsUrl(params)}/zbrt_contact_applications`, params);
}

export function zbrtMessages(params) {
  console.log('zbrtMessages params: ', params);
  console.log('zbrtMessages params.data: ', params.data);
  console.log('zbrtMessages params.headers: ', params.headers);
  if (params.method === 'PUT' || params.method === 'POST') {
    const url = `${accountsUrl(params)}/ztickets`;
    return request(url, {
      // mode: 'no-cors',
      method: params.method,
      headers: params.headers ? params.headers : JSON_HEADERS(),
      data: params.data,
    });
  }
  if (params.method === 'DELETE') {
    const url = `${accountsUrl(params)}/ztickets/${params.doc_id}`;
    return request(url, {
      method: params.method,
      headers: params.headers ? params.headers : JSON_HEADERS(),
      data: params.data,
    });
  }
  if (params.doc_id === 'msg_has_fresh_update') {
    return kzRequest(
      `${accountsUrl(params)}/ztickets/msg_has_fresh_update?paginate=false&user_id=${
        params.user_id
      }`,
      params,
    );
  }
  if (params.doc_id) {
    return kzRequest(`${accountsUrl(params)}/ztickets/${params.doc_id}`, params);
  }
  return kzRequest(
    `${accountsUrl(params)}/ztickets?paginate=false&user_id=${params.user_id}&show_all_messages=${
      params.show_all_messages
    }&show_closed_messages=${params.show_closed_messages}`,
    params,
  );
}

export function zbrtMessagesComments(params) {
  if (params.method === 'PUT' || params.method === 'POST') {
    const url = `${accountsUrl(params)}/ztickets/${params.doc_id}/msg_comments`;
    return request(url, {
      // mode: 'no-cors',
      method: params.method,
      headers: params.headers ? params.headers : JSON_HEADERS(),
      data: params.data,
    });
  }
  return kzRequest(`${accountsUrl(params)}/ztickets/${params.doc_id}/msg_comments`, params);
}

export function zbrtMessagesAtt(params) {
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
  }&attachment_id2=${params.attachment_id2}&attachment_id3=${params.attachment_id3}&comment_id=${
    params.comment_id
  }`;
  console.log('ANY_HEADERS(params): ', ANY_HEADERS(params));
  return request(url, {
    method: 'GET',
    //   mode: 'no-cors',
    headers: ANY_HEADERS(params),
    //   headers: params.headers ? params.headers : PDF_HEADERS(),
    responseType: 'blob',
  });
}

export function zbrtCargo(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_cargoes/${params.cargo_id}`, params);
}

export function zbrtCargoes(params) {
  if (params.cargo_lookup_key) {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargoes/${params.cargo_lookup_key}${timeRange(
        params,
      )}&page_size=100000`,
      params,
    );
  }
  return kzRequest(`${accountsUrl(params)}/zbrt_cargoes`, params);
}

export function zbrtCargoManualStartPermit(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_start_permit?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_start_permit`,
      params,
    );
  }
}

export function zbrtCargoManualSvhIsOver(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_svh_is_over?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_svh_is_over`,
      params,
    );
  }
}

export function zbrtCargoManualLatestEvent(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_latest_event?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_latest_event`,
      params,
    );
  }
}

export function zbrtCargoManualDischargeEvent(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_discharge_event?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_discharge_event`,
      params,
    );
  }
}

export function zbrtCargoManualStartStorage(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_start_storage?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_start_storage`,
      params,
    );
  }
}

export function zbrtCargoManualStorageIsOver(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_storage_is_over?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cargo_id}/manual_storage_is_over`,
      params,
    );
  }
}

export function zbrtCargoManualServicesOnly(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_cargoes/${params.cargo_id}/manual_services_only`,
    params,
  );
}

export function zbrtCargoServicesRecalc(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_cargoes/${params.cargo_id}/services_recalc`,
    params,
  );
}

export function zbrtCargoManualService(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_cargoes/${params.cargo_id}/manual_services/${params.service_id}`,
    params,
  );
}

export function zbrtCargoManualPartiAmount(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cnt_id}/manual_amount_parti?type=${
        params.data.type
      }&comment=${params.data.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_cargo_models/${params.cnt_id}/manual_amount_parti`,
      params,
    );
  }
}

export function zbrtCargoManualServices(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_cargoes/${params.cargo_id}/manual_services`,
    params,
  );
}

export function zbrtSyncCargoWithTOS(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_cargoes/${params.cargo_id}/tos_sync_cargo`, params);
}

export function zbrtLedgersByCargo(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_ledgers/${params.cargo_id}`, params);
}

export function zbrtFeePredictionsByCargo(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_predictions/predict_fees/${params.cargo_id}?out_ts=${
      params.out_ts
    }`,
    params,
  );
}

export function zbrtLedgersPredictionsByCargo(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_predictions/predict_ledgers/${params.cargo_id}?out_ts=${
      params.out_ts
    }`,
    params,
  );
}

export function zbrtContainer(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_containers/${params.cnt_id}`, params);
}

export function zbrtContainers(params) {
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

export function zbrtContainersFiltered(params) {
  if (params.cnt_lookup_key && params.containers) {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_containers/${params.cnt_lookup_key}${timeRange(
        params,
      )}&page_size=100000&containers=${params.containers}`,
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

export function zbrtContainerManualService(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_containers/${params.cnt_id}/manual_services/${params.service_id}`,
    params,
  );
}

export function zbrtContainerManualServices(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_containers/${params.cnt_id}/manual_services`,
    params,
  );
}

export function zbrtContainerManualServicesOnly(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_containers/${params.cnt_id}/manual_services_only`,
    params,
  );
}

export function zbrtContainerServicesRecalc(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_containers/${params.cnt_id}/services_recalc`,
    params,
  );
}

export function zbrtContainerManualStartPermit(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_start_permit?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_start_permit`,
      params,
    );
  }
}

export function zbrtContainerManualSvhIsOver(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_svh_is_over?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_svh_is_over`,
      params,
    );
  }
}

export function zbrtContainerManualLatestEvent(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_latest_event?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_latest_event`,
      params,
    );
  }
}

export function zbrtContainerManualDischargeEvent(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_discharge_event?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_discharge_event`,
      params,
    );
  }
}

export function zbrtContainerManualStartStorage(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_start_storage?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_start_storage`,
      params,
    );
  }
}

export function zbrtContainerManualStorageIsOver(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_storage_is_over?type=${
        params.type
      }&comment=${params.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_storage_is_over`,
      params,
    );
  }
}

export function zbrtContainerManualMaybeGondolaCnt(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${
        params.cnt_id
      }/manual_inv_plan_car_type_code?type=${params.data.type}&comment=${params.data.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_inv_plan_car_type_code`,
      params,
    );
  }
}

export function zbrtContainerManualMaybeContTrainCnt(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_is_cont_train?type=${
        params.data.type
      }&comment=${params.data.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_is_cont_train`,
      params,
    );
  }
}

export function zbrtContainerManualMaybeContTrainOutCnt(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${
        params.cnt_id
      }/manual_is_cont_train_out?type=${params.data.type}&comment=${params.data.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_is_cont_train_out`,
      params,
    );
  }
}

export function zbrtContainerManualPartiAmount(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_amount_parti?type=${
        params.data.type
      }&comment=${params.data.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_amount_parti`,
      params,
    );
  }
}

export function zbrtContainerManualMaybeDangerousCnt(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_is_danger?type=${
        params.data.type
      }&comment=${params.data.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_is_danger`,
      params,
    );
  }
}

export function zbrtContainerManualDischargeEventName(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${
        params.cnt_id
      }/manual_discharge_event_name?type=${params.data.type}&comment=${params.data.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_discharge_event_name`,
      params,
    );
  }
}

export function zbrtContainerManualLatestEventName(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${
        params.cnt_id
      }/manual_latest_event_name?type=${params.data.type}&comment=${params.data.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/manual_latest_event_name`,
      params,
    );
  }
}

export function zbrtContainerManualNoCntArrivalServices(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${
        params.cnt_id
      }/manual_no_cnt_arrival_services?type=${params.data.type}&comment=${params.data.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${
        params.cnt_id
      }/manual_no_cnt_arrival_services`,
      params,
    );
  }
}

export function zbrtContainerManualNoCntOnlyAutomobileServices(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${
        params.cnt_id
      }/manual_no_cnt_only_automobile_services?type=${params.data.type}&comment=${
        params.data.comment
      }`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${
        params.cnt_id
      }/manual_no_cnt_only_automobile_services`,
      params,
    );
  }
}

export function zbrtContainerManualNoCntDepartureServices(params) {
  if (params.method === 'DELETE') {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${
        params.cnt_id
      }/manual_no_cnt_departure_services?type=${params.data.type}&comment=${params.data.comment}`,
      params,
    );
  } else {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_container_models/${
        params.cnt_id
      }/manual_no_cnt_departure_services`,
      params,
    );
  }
}

export function zbrtSyncContainerWithTOS(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_container_models/${params.cnt_id}/tos_sync_cnt`,
    params,
  );
}

export function zbrtContainerLookupByName(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_containers/lookup_by_name/${params.cnt_name}`,
    params,
  );
}

export function zbrtCargoLookupByName(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_cargoes/lookup_by_name/${params.cargo_name}`,
    params,
  );
}

export function zbrts(params) {
  if (params.doc_id) {
    return kzRequest(`${accountsUrl(params)}/zbrts/${params.doc_id}`, params);
  }
  return kzRequest(`${accountsUrl(params)}/zbrts`, params);
}

export function zbrtLedgersByCnt(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_ledgers/${params.cnt_id}`, params);
}

export function zbrtFeePredictionsByCnt(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_predictions/predict_fees/${params.cnt_id}?out_ts=${params.out_ts}`,
    params,
  );
}

export function zbrtLedgersPredictionsByCnt(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_predictions/predict_ledgers/${params.cnt_id}?out_ts=${
      params.out_ts
    }`,
    params,
  );
}

export function zbrtsDailyFee(params) {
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

export function zbrtDailyFeeToDv(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/send_to_dv`,
    params,
  );
}

export function zbrtDailyFeeBatchToDv(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_daily_fee/send_to_dv`, params);
}

export function zbrtDailyFeeTo1C(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/send_to_bp1c`,
    params,
  );
}

export function zbrtDailyFeeBatchTo1C(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_daily_fee/send_to_bp1c`, params);
}

export function zbrtDailyFeeNoOtherServicesCalc(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/no_other_services_calc`,
    params,
  );
}

export function zbrtDailyFeeNoStorageServicesCalc(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/no_storage_services_calc`,
    params,
  );
}

export function zbrtDailyFeeNoSetOfServicesCalc(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/no_set_of_services_calc`,
    params,
  );
}

export function zbrtDailyFeeManualServicesOnly(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/manual_services_only`,
    params,
  );
}

export function zbrtDailyFeeManualService(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/manual_services/${
      params.nomenclature_key
    }`,
    params,
  );
}

export function zbrtDailyFeeManualDiscount(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/manual_discount/${
      params.nomenclature_key
    }`,
    params,
  );
}

export function zbrtDailyFeeHideFromCustomers(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/hide_from_customers`,
    params,
  );
}

export function zbrtDailyFeeTOSSyncCnts(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_daily_fee/${params.daily_fee_doc_id}/tos_sync_cnts`,
    params,
  );
}

export function zbrtsAPPI(params) {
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

export function zbrtsIssImg(params) {
  const url = `${accountsUrl(params)}/zbrts/ziss_img?img_path=${params.img_path}`;
  console.log('ANY_HEADERS(params): ', ANY_HEADERS(params));
  return request(url, {
    method: 'GET',
    headers: ANY_HEADERS(params),
    responseType: 'blob',
  });
}

export function ledgers(params) {
  return kzRequest(`${accountsUrl(params)}/ledgers${timeRange(params)}`, params);
}

export function ledgers_by_source(params) {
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

export function zbrtLedgers(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_ledgers/${params.ledger_id}`, params);
}

export function zbrt_system_monitor(params) {
  if (params.doc_id) {
    return kzRequest(`${accountsUrl(params)}/zbrt_system_monitor/${params.doc_id}`, params);
  }
  return kzRequest(`${accountsUrl(params)}/zbrt_system_monitor`, params);
}

export function zbrtLateDailyFeeRebilds(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_aux/daily_fee?paginate=false`, params);
}

export function zbrtCustomsInside(params) {
  return kzRequest(`${accountsUrl(params)}/customs/inside?paginate=false`, params);
}

export function zbrtCustomsJdPodacha(params) {
  return kzRequest(`${accountsUrl(params)}/customs/jd_podacha?paginate=false`, params);
}

export function zbrtCustomsJdPodachaRaw(params) {
  return kzRequest(`${accountsUrl(params)}/customs/jd_podacha_raw?paginate=false`, params);
}

export function zbrtCustomsDeparturePlan(params) {
  return kzRequest(`${accountsUrl(params)}/customs/departure_plan?paginate=false`, params);
}

export function zbrtDailyFeesState(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_aux_modb/daily_fee${timeRange(
      params,
    )}&paginate=false&should_paginate=false&page_size=infinity`,
    params,
  );
}

export function zbrtDailyFeesStatePdf(params) {
  const url = `${accountsUrl(params)}/zbrt_aux_modb/daily_fee${timeRange(
    params,
  )}&accept=pdf&filename=${
    params.filename
  }&paginate=false&should_paginate=false&page_size=infinity`;
  return request(url, {
    method: 'GET',
    headers: PDF_HEADERS(),
    responseType: 'blob',
  });
}

export function zbrtDailyFeesStateCsv(params) {
  const url = `${accountsUrl(params)}/zbrt_aux_modb/daily_fee${timeRange(
    params,
  )}&accept=csv&filename=${
    params.filename
  }&paginate=false&should_paginate=false&page_size=infinity`;
  return request(url, {
    method: 'GET',
    headers: CSV_HEADERS(),
  });
}

export function zbrtNewApplications(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_new_applications/new_applications${timeRange(
      params,
    )}&paginate=false`,
    params,
  );
}

export function zbrtNewApplicationAttachment(params) {
  const url = `${accountsUrl(params)}/zbrt_new_applications/new_application/${params.doc_id}/${
    params.attachment_id
  }`;
  console.log('ANY_HEADERS(params): ', ANY_HEADERS(params));
  return request(url, {
    method: 'GET',
    headers: ANY_HEADERS(params),
    responseType: 'blob',
  });
}

//export function zbrtNewStakeholderApplications(params) {
//  return kzRequest(
//    `${accountsUrl(params)}/zbrt_aux_modb/new_applications${timeRange(params)}&paginate=false`,
//    params,
//  );
//}

//export function zbrtNewStakeholderAttachment(params) {
//  const url = `${accountsUrl(params)}/zbrt_aux_modb/new_application/${params.doc_id}/${
//    params.attachment_id
//  }`;
//  console.log('ANY_HEADERS(params): ', ANY_HEADERS(params));
//  return request(url, {
//    method: 'GET',
//    headers: ANY_HEADERS(params),
//    responseType: 'blob',
//  });
//}

export function ydxSuggestMaps(params) {
  return kzRequest(`${accountsUrl(params)}/ydx/suggest?${params.query_string}`, params);
}

export function ydxGeocodeMaps(params) {
  return kzRequest(`${accountsUrl(params)}/ydx/geocode?${params.query_string}`, params);
}

export function ydxDistanceMatrixMaps(params) {
  return kzRequest(`${accountsUrl(params)}/ydx/distancematrix?${params.query_string}`, params);
}

export function ydxRouteMaps(params) {
  return kzRequest(`${accountsUrl(params)}/ydx/route?${params.query_string}`, params);
}

export function ydxAPIMaps(params) {
  return kzRequest(`${accountsUrl(params)}/ydx/apimaps?${params.query_string}`, params);
}

export function zbrtLastMileDeliveryApplications(params) {
  if (params.method === 'PUT' || params.method === 'POST') {
    return kzRequest(`${accountsUrl(params)}/zbrt_last_mile_delivery_applications`, params);
  }
  if (params.created_to && params.created_from && params.order_by) {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_last_mile_delivery_applications?created_to=${
        params.created_to
      }&created_from=${params.created_from}&order_by=${params.order_by}`,
      params,
    );
  }
}

export function zbrtLastMileDeliveryApplication(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_last_mile_delivery_applications/${params.application_id}`,
    params,
  );
}

export function zbrtLastMileDeliveryApplicationDelivery(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_last_mile_delivery_applications/${
      params.application_id
    }/send_request_to_chombo`,
    params,
  );
}

export function zbrtLastMileDeliveryApplicationDeliveryGet(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_last_mile_delivery_applications/${
      params.application_id
    }/send_request_to_chombo_get`,
    params,
  );
}

export function zbrtLastMileDeliveryApplicationDeliveryCurrent(params) {
  return kzRequest(
    `${accountsUrl(
      params,
    )}/zbrt_last_mile_delivery_applications/send_request_to_chombo_get_current`,
    params,
  );
}

export function zbrtTgbot(params) {
  if (params.method === 'PUT')
    return kzRequest(`${accountsUrl(params)}/ztgbot/send_add_chat_to_telegram`, params);
  else {
    return kzRequest(`${accountsUrl(params)}/ztgbot`, params);
  }
}

export function zbrtCustomsWarehouseApplications(params) {
  if (params.method === 'PUT' || params.method === 'POST') {
    return kzRequest(`${accountsUrl(params)}/zbrt_customs_warehouse_applications`, params);
  }
  if (params.created_to && params.created_from /* && params.order_by */) {
    //  return kzRequest(`${accountsUrl(params)}/zbrt_customs_warehouse_applications?created_to=${params.created_to}&created_from=${params.created_from}&order_by=${params.order_by}`, params);
    return kzRequest(
      `${accountsUrl(params)}/zbrt_customs_warehouse_applications?created_to=${
        params.created_to
      }&created_from=${params.created_from}`,
      params,
    );
  } else {
    return kzRequest(`${accountsUrl(params)}/zbrt_customs_warehouse_applications`, params);
  }
}

export function zbrtCustomsWarehouseApplication(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_customs_warehouse_applications/${params.application_id}`,
    params,
  );
}

export function ztsCustomsWarehouseApplications(params) {
  if (params.method === 'PUT' || params.method === 'POST') {
    return kzRequest(`${accountsUrl(params)}/zts_customs_warehouse_applications`, params);
  }
  if (params.created_to && params.created_from && params.type /* && params.order_by */) {
    //  return kzRequest(`${accountsUrl(params)}/zbrt_customs_warehouse_applications?created_to=${params.created_to}&created_from=${params.created_from}&order_by=${params.order_by}`, params);
    return kzRequest(
      `${accountsUrl(params)}/zts_customs_warehouse_applications?created_to=${
        params.created_to
      }&created_from=${params.created_from}&type=${params.type}`,
      params,
    );
  } else if (params.created_to && params.created_from /* && params.order_by */) {
    return kzRequest(
      `${accountsUrl(params)}/zts_customs_warehouse_applications?created_to=${
        params.created_to
      }&created_from=${params.created_from}`,
      params,
    );
  } else {
    return kzRequest(`${accountsUrl(params)}/zts_customs_warehouse_applications`, params);
  }
}

export function ztsCustomsWarehouseApplication(params) {
  return kzRequest(
    `${accountsUrl(params)}/zts_customs_warehouse_applications/${params.application_id}`,
    params,
  );
}

export function ztsCustomsWarehouseApplicationAttachment(params) {
  return kzRequest(
    `${accountsUrl(params)}/zts_customs_warehouse_applications/${params.application_id}?filename=${
      params.filename
    }`,
    params,
  );
}

export function zbrtCustomsWarehouseCrypto(params) {
  return kzRequest(`${accountsUrl(params)}/zcrypto/crypto`, params);
}

export function zbrtAutovizitApplications(params) {
  if (params.method === 'PUT' || params.method === 'POST') {
    return kzRequest(`${accountsUrl(params)}/zbrt_autovizit_applications`, params);
  }
  if (params.created_to && params.created_from && params.order_by) {
    return kzRequest(
      `${accountsUrl(params)}/zbrt_autovizit_applications?created_to=${
        params.created_to
      }&created_from=${params.created_from}&order_by=${params.order_by}`,
      params,
    );
  }
}

export function zbrtAutovizitApplication(params) {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_autovizit_applications/${params.application_id}`,
    params,
  );
}

export function isugdpDislocation(params) {
  return kzRequest(`${accountsUrl(params)}/isugdp/cnt_dislocation/${params.cnt_id}`, params);
}

export function zbrtCorrections(params) {
  return kzRequest(`${accountsUrl(params)}/zbrt_corrections/${params.doc_id}`, params);
}

export function zbrtCorrectionsAttachment(params) {
  const url = `${accountsUrl(params)}/zbrt_corrections/${params.doc_id}?accept=pdf&filename=${
    params.filename
  }`;
  return request(url, {
    method: 'GET',
    headers: PDF_HEADERS(),
    responseType: 'blob',
  });
}
