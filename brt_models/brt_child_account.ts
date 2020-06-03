import { Effect, Reducer, getDvaApp } from 'umi';
import { zbrtVariables } from '@/pages/brt-portal/services/zbrt';

export interface ModelType {
  namespace: string;
  state: {};
  effects: {
    refreshAccountState: Effect;
  };
  reducers: {
    update: Reducer<{}>;
    flush: Reducer<{}>;
  };
}

const Model: ModelType = {
  namespace: 'brt_child_account',

  state: {},

  effects: {
    *refresh({ payload }, { call, put }) {
      const response = yield call(zbrtVariables, payload);
      yield put({
        type: 'update',
        payload: response,
      });
      getDvaApp()._store.dispatch({
        type: 'child_brief_users/refresh',
        payload,
      });
      getDvaApp()._store.dispatch({ type: 'authority/refresh', payload: {} });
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

export default Model;
