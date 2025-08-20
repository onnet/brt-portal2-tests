import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { TruckOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import numeral from 'numeral';
import Moment from 'react-moment';
import { getDvaApp } from 'umi';
import { mk_seals } from '../utils/subroutines';

const redux_state = getDvaApp()._store.getState();

export const columns = (onDrawerOpen, onDrawerDeliveryOpen, setDrawerLoading, formatMessage) => [
  {
    title: formatMessage({ id: 'core.Container', defaultMessage: 'Container' }),
    dataIndex: '_id',
    key: '_id',
    render: (text, record) => (
      <div style={{ color: redux_state.settings.primaryColor, cursor: 'pointer' }}>
        {record.LotID}
      </div>
    ),
    onCell: (record) => {
      return {
        onClick: () => {
          onDrawerOpen(record);
        },
      };
    },
  },
  {
    title: formatMessage({ id: 'zts.Declaration', defaultMessage: 'Declaration' }),
    key: 'declaration',
    align: 'center',
    render: (text, record) => (
	    <div>
      {record.Declaration}
	    </div>
      ),
  },
  {
    title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
    dataIndex: 'created',
    key: 'created',
    align: 'center',
    render: (text, record) =>
      record.pvt_created ? (
        <Moment format="DD.MM.YYYY HH:mm">
          {gregorianToDate(record.pvt_created)}
        </Moment>
      ) : (
        'no_date'
      ),
    sorter: (a, b) => a.pvt_created - b.pvt_created,
  },
];
