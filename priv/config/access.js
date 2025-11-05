/**
 * @see https://umijs.org/zh-CN/plugins/plugin-access
 * */

import check from '@/pages/brt-portal/components/authorized/check-permissions';
import { getAuthority } from '@/pages/brt-portal/utils/authority';

export default function access(initialState) {
  //  console.log("access initialState: ", initialState);
  //  console.log("access getAuthority: ", getAuthority());
  const { currentUser } = initialState ?? {};
  return {
    canAdmin: currentUser && currentUser.access === 'admin',
    canInt: (vals) => {
      console.log('access initialState: ', initialState);
      console.log('access getAuthority: ', getAuthority());
      console.log('canInt vals: ', vals);
      const check_result = check(vals?.authority, true, false);
      console.log('canInt check_result: ', check_result);
      return check_result;
      //   return true;
    },
  };
}
