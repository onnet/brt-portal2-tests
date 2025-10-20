import { accountsUrl, kzRequest } from '../../brt-portal/services/kazoo';

export function ztsLots(params) {
  return kzRequest(`${accountsUrl(params)}/zts_lots`, params);
}

export function ztsLot(params) {
  return kzRequest(`${accountsUrl(params)}/zts_lots/${params.lot_id}`, params);
}

export function ztsIM70Check(params) {
  return kzRequest(`${accountsUrl(params)}/zts_im/im70_check`, params);
}

export function ztsCustomsWarehouseApplications(params) {
  if (params.method === 'PUT' || params.method === 'POST') {
    if (params.application_type === 'removal') {
      return kzRequest(`${accountsUrl(params)}/zts_customs_warehouse_applications/removal`, params);
    } else {
      return kzRequest(`${accountsUrl(params)}/zts_customs_warehouse_applications`, params);
    }
  }
  if (params.created_to && params.created_from && params.application_type /* && params.order_by */) {
    //  return kzRequest(`${accountsUrl(params)}/zbrt_customs_warehouse_applications?created_to=${params.created_to}&created_from=${params.created_from}&order_by=${params.order_by}`, params);
    return kzRequest(
      `${accountsUrl(params)}/zts_customs_warehouse_applications?created_to=${
        params.created_to
      }&created_from=${params.created_from}&application_type=${params.application_type}`,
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

export function ztsApplicationLog(params) {
  return kzRequest(`${accountsUrl(params)}/zts_customs_warehouse_applications/log/${params.application_id}`, params);
}

export function ztsCustomsWarehouseApplicationAttachment(params) {
  return kzRequest(
    `${accountsUrl(params)}/zts_customs_warehouse_applications/${params.application_id}?filename=${
      params.filename
    }`,
    params,
  );
}
