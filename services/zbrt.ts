import { kzRequest, accountsUrl, timeRange } from '@/pages/onnet-portal/core/services/kazoo';

export function zbrtVariables(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables`, params);
}

export function zbrtChildren(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables/children`, params);
}

export function bp1cServicesProvided(params: FormDataTyp): Promise<any> {
  return kzRequest(
    `${accountsUrl(params)}/zbrt_bp1c/services_provided${timeRange(params)}`,
    params,
  );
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

export function zbrtContainers(params: FormDataTyp): Promise<any> {
  if (params.forwarder_id) {
    return kzRequest(`${accountsUrl(params)}/zbrt_containers/${params.forwarder_id}`, params);
  }
  return kzRequest(`${accountsUrl(params)}/zbrt_containers`, params);
}

export function zbrts(params: FormDataTyp): Promise<any> {
  if (params.doc_id) {
    return kzRequest(`${accountsUrl(params)}/zbrts/${params.doc_id}`, params);
  }
  return kzRequest(`${accountsUrl(params)}/zbrts`, params);
}
