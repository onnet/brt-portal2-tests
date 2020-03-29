import { kzRequest, accountsUrl } from '@/pages/onnet-portal/core/services/kazoo';

export function zbrtVariables(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables`, params);
}

export function zbrtChildren(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables/children`, params);
}

export function zbrtContainers(params: FormDataTyp): Promise<any> {
  if (params.forwarder_id) {
    return kzRequest(`${accountsUrl(params)}/zbrt_containers/${params.forwarder_id}`, params);
  }
  return kzRequest(`${accountsUrl(params)}/zbrt_containers`, params);
}

export function AccountCallflow(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/callflows/${params.callflow_id}`, params);
}
