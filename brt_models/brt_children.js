import { zbrtChildren } from '@/pages/brt-portal/services/zbrt';

const BRTChildrenModel = {
  namespace: 'brt_children',

  state: {},

  effects: {
    *refresh({ payload }, { call, put }) {
      const response = yield call(zbrtChildren, payload);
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

export default BRTChildrenModel;
