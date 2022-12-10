import React from 'react';
import { getDvaApp, history } from 'umi';
import { Button } from 'antd';
import Moment from 'react-moment';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';
import { mk_seals } from '../utils/subroutines';

const redux_state = getDvaApp()._store.getState();

export const columns = (onDrawerOpen, formatMessage) => [
  {
    title: formatMessage({ id: 'core.Container', defaultMessage: 'Container' }),
    dataIndex: 'cnt_name',
    key: 'cnt_name',
    render: (text, record) => (
      <div style={{ color: redux_state.settings.primaryColor, cursor: 'pointer' }}>
        {record.container.cnt_name}
      </div>
    ),
    onCell: (record) => {
      return {
        onClick: () => {
          getDvaApp()._store.dispatch({
            type: 'child_account/refresh',
            payload: { account_id: record.account_id },
          });
          getDvaApp()._store.dispatch({
            type: 'brt_child_account/refresh',
            payload: { account_id: record.account_id },
          });
          onDrawerOpen(record);
        },
      };
    },
  },
  {
    title: formatMessage({ id: 'core.ContainerSize', defaultMessage: 'Container Size' }),
    key: 'cnt_size',
    align: 'center',
    render: (text, record) =>
      `${record.container.cnt_length}"\n
         ${record.container.cnt_type} /\n
         ${record.container.iso_code}`,
  },
  {
    title: formatMessage({ id: 'core.EmptyLoaded', defaultMessage: 'Empty/Loaded' }),
    key: 'empty_loaded',
    align: 'center',
    render: (text, record) =>
      record.container.cnt_cargo_type === 'E'
        ? formatMessage({ id: 'core.Empty', defaultMessage: 'Empty' })
        : formatMessage({ id: 'core.Loaded', defaultMessage: 'Loaded' }),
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
    sorter: (a, b) => (a.created || 0) - (b.created || 0),
  },
  {
    title: formatMessage({ id: 'core.LatestEvent', defaultMessage: 'Latest event' }),
    dataIndex: 'latest_event_ts',
    key: 'latest_event_ts',
    width: '25%',
    render: (text, record) => (
      <span>
        {formatMessage({
          id: `brt.${record.latest_event_name}`,
          defaultMessage: record.latest_event_name,
        })}{' '}
        ({text ? <Moment format="DD.MM.YYYY HH:mm">{gregorianToDate(text)}</Moment> : null})
      </span>
    ),
  },
  {
    title: formatMessage({ id: 'reseller_portal.account_name', defaultMessage: 'Account name' }),
    dataIndex: 'forwarder_name',
    key: 'forwarder_name',
    width: '25%',
    ellipsis: true,
    render: (text, record) => (
      <Button
        size="small"
        type="link"
        onClick={() => {
          console.log('IAMMM record: ', record);
          getDvaApp()._store.dispatch({
            type: 'child_account/refresh',
            payload: { account_id: record.account_id },
          });
          getDvaApp()._store.dispatch({
            type: 'brt_child_account/refresh',
            payload: { account_id: record.account_id },
          });
          history.push('/int/brt/general_info');
          window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'smooth',
          });
        }}
      >
        {record.forwarder_name ? record.forwarder_name : record.account_id}
      </Button>
    ),
  },
];
