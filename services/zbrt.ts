import { kzRequest, accountsUrl } from '@/pages/onnet-portal/core/services/kazoo';

export function zbrtVariables(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables`, params);
}

export function zbrtChildren(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/zbrt_variables/children`, params);
}

export function AccountCallflow(params: FormDataTyp): Promise<any> {
  return kzRequest(`${accountsUrl(params)}/callflows/${params.callflow_id}`, params);
}
