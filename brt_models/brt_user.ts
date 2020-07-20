import { Effect, Reducer, getDvaApp } from 'umi';
import { saga } from 'dva';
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
      if (!payload.owner_id) return;
      const redux_state = getDvaApp()._store.getState();
      if (redux_state?.kz_account?.data?.is_reseller) return;
      const response = yield call(zbrtUser, payload);
      if (response?.status === 'success') {
        yield put({
          type: 'update',
          payload: response?.data,
        });
      } else {
        yield put({
          type: 'update',
          payload: {},
        });
      }
      getDvaApp()._store.dispatch({ type: 'authority/refresh', payload: {} });
    },
    *flush({ timeout }, { call, put }) {
      yield call(saga.delay, timeout || 0);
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

export default BRTUserModel;
