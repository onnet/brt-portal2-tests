import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import Moment from 'react-moment';
import { getDvaApp } from 'umi';

const redux_state = getDvaApp()._store.getState();

export const columns = (
  onLotInfoDrawerOpen,
  lotSelectedData,
  onLotSelect,
  onLotUnSelect,
  formatMessage,
) => {
  const searchInSelected = (value) => {
    const filtered = lotSelectedData.filter((item) => item.id === value);
    if (filtered.length > 0) {
      return false;
    } else {
      return true;
    }
  };

  return [
    {
      title: '',
      dataIndex: 'select',
      key: 'select',
      render: (text, record) =>
        searchInSelected(record._id) ? (
          <PlusCircleOutlined style={{ color: redux_state.settings.primaryColor }} />
        ) : (
          <MinusCircleOutlined style={{ color: redux_state.settings.primaryColor }} />
        ),
      onCell: (record) => {
        return {
          onClick: () => {
            if (searchInSelected(record._id)) {
              onLotSelect(record);
              //      setLotSelectedCount(lotSelectedData.length + 1);
            } else {
              onLotUnSelect(record);
              //      setLotSelectedCount(lotSelectedData.length + 1);
            }
          },
        };
      },
    },
    {
      title: formatMessage({ id: 'core.Cargo', defaultMessage: 'Cargo' }),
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
            if (searchInSelected(record._id)) {
              onLotSelect(record);
              //      setLotSelectedCount(lotSelectedData.length + 1);
            } else {
              onLotUnSelect(record);
              //      setLotSelectedCount(lotSelectedData.length + 1);
            }
          },
        };
      },
    },
    {
      title: formatMessage({ id: 'zts.LotId', defaultMessage: 'LotId' }),
      dataIndex: 'LotID',
      key: 'LotID',
      render: (text, record) => (
        <div style={{ color: redux_state.settings.primaryColor, cursor: 'pointer' }}>
          {record.LotID}
        </div>
      ),
      onCell: (record) => {
        return {
          onClick: () => {
            onLotInfoDrawerOpen(record);
          },
        };
      },
    },
    {
      title: formatMessage({ id: 'zts.Declaration', defaultMessage: 'Declaration' }),
      key: 'declaration',
      align: 'center',
      render: (text, record) => <div>{record.Declaration}</div>,
    },
    {
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'created',
      key: 'created',
      align: 'center',
      render: (text, record) =>
        record.pvt_created ? (
          <Moment format="DD.MM.YYYY HH:mm">{gregorianToDate(record.pvt_created)}</Moment>
        ) : (
          'no_date'
        ),
      sorter: (a, b) => a.pvt_created - b.pvt_created,
    },
  ];
};

