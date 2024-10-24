import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { TruckOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import numeral from 'numeral';
import Moment from 'react-moment';
import { getDvaApp } from 'umi';
import { mk_seals } from '../utils/subroutines';
import { MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { useEffect, useState } from 'react';

const redux_state = getDvaApp()._store.getState();

export const columns = (cntSelectedData, setCntSelectedData, cntSelectedCount, setCntSelectedCount, onCntSelect, onCntUnSelect, formatMessage) => {
  
  const searchInSelected = (value) => {
    const filtered = cntSelectedData.filter(item => item.id === value);
    if(filtered.length > 0) {
      return false;
    } else {
      return true;
    }
  }

  return (
    [
      {
        title: "",
        dataIndex: 'select',
        key: 'select',
        render: (text, record) => 
            searchInSelected(record.id) ? (
              <PlusCircleOutlined 
                style={{ color: redux_state.settings.primaryColor}}
              />
            )
              : (
              <MinusCircleOutlined
                style={{ color: redux_state.settings.primaryColor}}
              />
              ),
        onCell: (record) => {
          return {
            onClick: () => {
              if(searchInSelected(record.id)) {
                onCntSelect(record);
                setCntSelectedCount(cntSelectedData.length + 1);
              } else {
                onCntUnSelect(record);
                setCntSelectedCount(cntSelectedData.length + 1);
              }
            },
          };
        },
      },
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
              if(searchInSelected(record.id)) {
                onCntSelect(record);
                setCntSelectedCount(cntSelectedData.length + 1);
              } else {
                onCntUnSelect(record);
                setCntSelectedCount(cntSelectedData.length + 1);
              }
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
        sorter: (a, b) => a.container.cnt_length - b.container.cnt_length,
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
        align: 'center',
        children: [
          {
            title: formatMessage({ id: 'core.ContainerWeight', defaultMessage: 'Container' }),
            key: 'tare_weight',
            align: 'center',
            render: (text, record) =>
              numeral(record.container.tare_weight).format('0,0').replace(/,/g, ' '),
            sorter: (a, b) => a.container.tare_weight - b.container.tare_weight,
          },
          {
            title: formatMessage({ id: 'core.NetWeight', defaultMessage: 'Net' }),
            key: 'net_weight',
            align: 'center',
            render: (text, record) =>
              numeral(record.container.brutto_weight - record.container.tare_weight)
                .format('0,0')
                .replace(/,/g, ' '),
            sorter: (a, b) =>
              a.container.brutto_weight -
              a.container.tare_weight -
              (b.container.brutto_weight - b.container.tare_weight),
          },
          {
            title: formatMessage({ id: 'core.GrossWeight', defaultMessage: 'Gross' }),
            key: 'gross_weight',
            align: 'center',
            render: (text, record) =>
              numeral(record.container.brutto_weight).format('0,0').replace(/,/g, ' '),
            sorter: (a, b) => a.container.brutto_weight - b.container.brutto_weight,
          },
        ],
      },
      {
        title: formatMessage({ id: 'core.WaggonNumber', defaultMessage: 'Car #' }),
        key: 'waggon_number',
        align: 'center',
        render: (text, record) => record.waggon_number,
        sorter: (a, b) => (a.waggon_number || 0) - (b.waggon_number || 0),
      },
      {
        title: formatMessage({ id: 'core.TruckNumber', defaultMessage: 'Truck #' }),
        key: 'truck_number',
        align: 'center',
        render: (text, record) => record.car_number || record.container.car_number,
      },
      {
        title: formatMessage({ id: 'core.Driver', defaultMessage: 'Driver' }),
        key: 'truck_driver',
        align: 'center',
        render: (text, record) => record.driver_name,
      },
      {
        title: formatMessage({ id: 'core.Seals', defaultMessage: 'Seals' }),
        align: 'center',
        children: [
          {
            title: formatMessage({ id: 'core.CustomerSeal', defaultMessage: 'Customer' }),
            key: 'customer_seal',
            align: 'center',
            render: (text, record, index) => mk_seals(record, index, '^(?!.*(R))'),
          },
          {
            title: formatMessage({ id: 'core.TerminalSeal', defaultMessage: 'Terminal' }),
            key: 'terminal_seal',
            align: 'center',
            render: (text, record, index) => mk_seals(record, index, '^(.*(R))'),
          },
        ],
      },
      {
        title: formatMessage({ id: 'core.EmptyLoaded', defaultMessage: 'Empty/Loaded' }),
        key: 'empty_loaded',
        align: 'center',
        render: (text, record) =>
          record.container.is_empty === 't'
            ? formatMessage({ id: 'core.Empty', defaultMessage: 'Empty' })
            : formatMessage({ id: 'core.Loaded', defaultMessage: 'Loaded' }),
        filters: [
          {
            text: formatMessage({ id: 'core.Loaded', defaultMessage: 'Loaded' }),
            value: 'f',
          },
          {
            text: formatMessage({ id: 'core.Empty', defaultMessage: 'Empty' }),
            value: 't',
          },
        ],
        onFilter: (value, record) =>
          record.container?.is_empty ? record.container?.is_empty?.indexOf(value) === 0 : false,
  },
  {
        title: formatMessage({ id: 'core.Destination', defaultMessage: 'Destination' }),
        key: 'destination',
        align: 'center',
        render: (text, record) => record.container.destination,
  },
  {
        title: '',
        key: 'delivery',
        align: 'center',
        render: (text, record) => (
          <Button
            onClick={() => {
              onDrawerDeliveryOpen(record);
            }}
          >
            <TruckOutlined />
          </Button>
        ),
        hidden: !redux_state.kz_account?.data?.is_reseller,
  },
])
}
