import { Effect, Reducer, getDvaApp } from 'umi';
import { zbrtUser } from '@/pages/brt-portal/services/zbrt';

export interface BRTUserModelType {
  namespace: 'brt_user';
  state: {};
  effects: {
    refresh: Effect;
    flush: Effect;
  };
  reducers: {
    update: Reducer<{}>;
  };
}

const BRTUserModel: BRTUserModelType = {
  namespace: 'brt_user',

  state: {},

  effects: {
    *refresh({ payload }, { call, put }) {
      const response = yield call(zbrtUser, payload);
      if (response.status === 'success') {
        yield put({
          type: 'update',
          payload: response.data,
        });
      } else {
        yield put({
          type: 'update',
          payload: {},
        });
      }
      getDvaApp()._store.dispatch({ type: 'authority/refresh', payload: {} });
    },
    *flush(_, { put }) {
      yield put({
        type: 'update',
        payload: {},
      });
    },
  },

  reducers: {
    update(state, { payload }) {
      return { ...payload };
    },
  },
};

export default BRTUserModel;
