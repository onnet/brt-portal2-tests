import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import numeral from 'numeral';
import Moment from 'react-moment';
import { getDvaApp } from 'umi';

const redux_state = getDvaApp()._store.getState();

export const columns = (
  crgSelectedData,
  setCrgSelectedData,
  crgSelectedCount,
  setCrgSelectedCount,
  onCrgSelect,
  onCrgUnSelect,
  formatMessage,
) => {
  const searchInSelected = (value) => {
    const filtered = crgSelectedData.filter((item) => item.id === value);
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
        searchInSelected(record.id) ? (
          <PlusCircleOutlined style={{ color: redux_state.settings.primaryColor }} />
        ) : (
          <MinusCircleOutlined style={{ color: redux_state.settings.primaryColor }} />
        ),
      onCell: (record) => {
        return {
          onClick: () => {
            if (searchInSelected(record.id)) {
              onCrgSelect(record);
              setCrgSelectedCount(crgSelectedData.length + 1);
            } else {
              onCrgUnSelect(record);
              setCrgSelectedCount(crgSelectedData.length + 1);
            }
          },
        };
      },
    },
    {
      title: formatMessage({ id: 'core.Cargo', defaultMessage: 'Cargo' }),
      dataIndex: 'load_name',
      key: 'load_name',
      render: (text, record) => (
        <div style={{ color: redux_state.settings.primaryColor, cursor: 'pointer' }}>
          {record.load.load_name}
        </div>
      ),
      onCell: (record) => {
        return {
          onClick: () => {
            if (searchInSelected(record.id)) {
              onCrgSelect(record);
              setCrgSelectedCount(crgSelectedData.length + 1);
            } else {
              onCrgUnSelect(record);
              setCrgSelectedCount(crgSelectedData.length + 1);
            }
          },
        };
      },
    },
    {
      title: formatMessage({ id: 'core.AdmissionDate', defaultMessage: 'Admission date' }),
      dataIndex: 'created',
      key: 'created',
      align: 'center',
      render: (text, record) =>
        record.discharge_event_timestamp ? (
          <Moment format="DD.MM.YYYY HH:mm">
            {gregorianToDate(record.discharge_event_timestamp)}
          </Moment>
        ) : record.created ? (
          <Moment format="DD.MM.YYYY HH:mm">{gregorianToDate(text)}</Moment>
        ) : (
          'no_date'
        ),
      sorter: (a, b) => a.created - b.created,
    },
    {
      title: formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' }),
      // title: formatMessage({ id: 'core.GrossWeight', defaultMessage: 'Gross' }),
      align: 'center',
      key: 'gross_weight',
      render: (text, record) => numeral(record.load.gross_weight).format('0,0').replace(/,/g, ' '),
      sorter: (a, b) => a.load.gross_weight - b.load.gross_weight,
    },
    {
      title: formatMessage({ id: 'core.WaggonNumber', defaultMessage: 'Car #' }),
      key: 'nomenclature_name',
      align: 'center',
      render: (text, record) => record.load.nomenclature_name,
    },
    {
      title: formatMessage({ id: 'core.Quantity', defaultMessage: 'Qty' }),
      key: 'qty',
      align: 'center',
      render: (text, record) => record.load.qty,
    },
  ];
};
