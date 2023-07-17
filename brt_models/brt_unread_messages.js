import { zbrtMessages } from '@/pages/brt-portal/services/zbrt';
import { saga } from 'dva';
import { getDvaApp } from 'umi';

const BRTUnreadMessagesModel = {
  namespace: 'brt_unread_messages',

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

    *refresh(_, { call, put }) {
      console.log('inside IAM777 brt_unread_messages');
      const redux_state = getDvaApp()._store.getState();
      if (!redux_state?.kz_account?.data?.id) return;
      const payload = {
        account_id: redux_state?.child_account.data?.id
          ? redux_state?.child_account.data?.id
          : redux_state?.kz_account.data?.id,
        user_id: redux_state?.kz_user?.data?.id,
        doc_id: 'msg_has_fresh_update',
        method: 'GET',
      };
      const response = yield call(zbrtMessages, payload);
      yield put({
        type: 'update',
        payload: response,
      });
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

export default BRTUnreadMessagesModel;
