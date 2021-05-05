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
    debouncedRefresh: [
      function* (action, { put }) {
        yield saga.delay(2000);
        yield put({
          ...action,
          type: 'refresh',
        });
      },
      { type: 'takeLatest' },
    ],

    *refresh({ timeout }, { call, put, takeLatest }) {
      const redux_state = getDvaApp()._store.getState();
      if (!redux_state?.kz_account?.data?.id) return;
      if (!redux_state?.kz_user?.data?.id) return;
      //      if (redux_state?.kz_account?.data?.is_reseller) return;
      const response = yield call(zbrtUser, {
        account_id: redux_state?.kz_account?.data?.id,
        owner_id: redux_state?.kz_user?.data?.id,
      });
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
      yield saga.delay(timeout || 0);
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
