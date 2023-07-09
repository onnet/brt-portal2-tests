import { zbrtVariables } from '@/pages/brt-portal/services/zbrt';
import { getDvaApp } from 'umi';

const BRTAccountModel = {
  namespace: 'brt_account',

  state: {},

  effects: {
    *refresh({ payload }, { call, put }) {
      const response = yield call(zbrtVariables, payload);
      yield put({
        type: 'update',
        payload: response,
      });
      getDvaApp()._store.dispatch({ type: 'authority/refresh', payload: {} });
      getDvaApp()._store.dispatch({ type: 'brt_user/debouncedRefresh', payload: {} });
      getDvaApp()._store.dispatch({ type: 'brt_unread_messages/debouncedRefresh', payload: {} });
    },
    *flush(_, { put }) {
      yield put({
        type: 'update',
        payload: {},
      });
      getDvaApp()._store.dispatch({ type: 'authority/refresh', payload: {} });
    },
  },

  reducers: {
    update(state, { payload }) {
      return { ...payload };
    },
  },
};

export default BRTAccountModel;
