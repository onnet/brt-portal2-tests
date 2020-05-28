import { useIntl, getDvaApp } from 'umi';
import { Tag, Space } from 'antd';
import Moment from 'react-moment';
import { gregorianToDate } from 'onnet-portal/core/utils/subroutine';

const redux_state = getDvaApp()._store.getState();

function mk_seals(record, index, RRegEx) {
  if (_.get(record, 'container.seal_list.seal')) {
    let seals = _.get(record, 'container.seal_list.seal');
    return _.isArray(seals) ?
      seals.map(seal => (
        RegExp(RRegEx).test(seal) ? 
        <Space
          key={`${index}spacekey${seal.replace(/[^A-Za-z0-9]/g, '')}`}
        >
          <Tag
            key={`${index}tagkey${seal.replace(/[^A-Za-z0-9]/g, '')}`}
            color1={redux_state.settings.primaryColor}
            style={{ marginRight: '0.5em' }}
          >
            {seal}
          </Tag>
        </Space> : null
     ))
    :
	RegExp(RRegEx).test(seals) ? 
        <Space
          key={`${index}spacekey${seals.replace(/[^A-Za-z0-9]/g, '')}`}
        >
          <Tag
            key={`${index}tagkey${seals.replace(/[^A-Za-z0-9]/g, '')}`}
            color1={redux_state.settings.primaryColor}
            style={{ marginRight: '0.5em' }}
          >
            {seals}
          </Tag>
        </Space> : null;
  }
}

export const columns = onDrawerOpen => [
    {
      title: useIntl().formatMessage({ id: 'core.Container', defaultMessage: 'Container' }),
      dataIndex: 'cnt_name',
      key: 'cnt_name',
      render: (text, record) => (
        <div
          style={{ color: redux_state.settings.primaryColor,
                   cursor: 'pointer' }}
        >
          {record.container.cnt_name}
        </div>),
      onCell: (record, rowIndex) => {
          return {
                  onClick: event => {
                      onDrawerOpen(record);
                  },
          };
      },

    },
    {
      title: useIntl().formatMessage({ id: 'core.ContainerSize', defaultMessage: 'Container Size' }),
      key: 'cnt_size',
      align: 'center',
      render: (text, record) => 
        `${record.container.cnt_length}"\n
         ${record.container.cnt_type} /\n
         ${record.container.iso_code}`,
      sorter: (a, b) => a.container.cnt_length - b.container.cnt_length,
    },
    {
      title: useIntl().formatMessage({ id: 'core.AdmissionDate', defaultMessage: 'Admission date' }),
      dataIndex: 'created',
      key: 'created',
      align: 'center',
      render: text => <Moment format="DD.MM.YYYY">{gregorianToDate(text)}</Moment>,
      sorter: (a, b) => a.created - b.created,
    },
    {
      title: useIntl().formatMessage({ id: 'core.DepartureDate', defaultMessage: 'Departure date' }),
      dataIndex: 'modified',
      key: 'modified',
      render: text => <Moment format="DD.MM.YYYY">{gregorianToDate(text)}</Moment>,
      sorter: (a, b) => a.modified - b.modified,
    },
    {
      title: useIntl().formatMessage({ id: 'core.Weight', defaultMessage: 'Weight' }),
      align: 'center',
      children: [
        {
          title: useIntl().formatMessage({ id: 'core.ContainerWeight',
                                 defaultMessage: 'Container'
                               }),
          key: 'tare_weight',
          align: 'center',
          render: (text, record) => (record.container.tare_weight),
          sorter: (a, b) => a.container.tare_weight - b.container.tare_weight,
        },
        {
          title: useIntl().formatMessage({ id: 'core.NetWeight',
                                 defaultMessage: 'Net'
                               }),
          key: 'net_weight',
          align: 'center',
          render: (text, record) =>
            (record.container.brutto_weight - record.container.tare_weight),
          sorter: (a, b) =>
            (a.container.brutto_weight - a.container.tare_weight)
            -
            (b.container.brutto_weight - b.container.tare_weight),
        },
        {
          title: useIntl().formatMessage({ id: 'core.GrossWeight',
                                 defaultMessage: 'Gross'
                               }),
          key: 'gross_weight',
          align: 'center',
          render: (text, record) => (record.container.brutto_weight),
          sorter: (a, b) => a.container.brutto_weight - b.container.brutto_weight,
        },

      ],
    },
    {
      title: useIntl().formatMessage({ id: 'core.WaggonNumber',
	                     defaultMessage: 'Car #'
                           }),
      key: 'aggon_number',
      align: 'center',
      render: (text, record) => (record.waggon_number),
      sorter: (a, b) =>
        (a.waggon_number || 0)
          -
        (b.waggon_number || 0),
    },
    {
      title: useIntl().formatMessage({ id: 'core.TruckNumber',
	                     defaultMessage: 'Truck #'
                           }),
      key: 'truck_number',
      align: 'center',
      render: (text, record) =>
        record.car_number || record.container.car_number,
    },
    {
      title: useIntl().formatMessage({ id: 'core.Driver',
	                     defaultMessage: 'Driver'
                           }),
      key: 'truck_driver',
      align: 'center',
      render: (text, record) => (record.driver_name),
    },
    {
      title: useIntl().formatMessage({ id: 'core.Seals', defaultMessage: 'Seals' }),
      align: 'center',
      children: [
        {
          title: useIntl().formatMessage({ id: 'core.CustomerSeal',
                                 defaultMessage: 'Customer'
                               }),
          key: 'customer_seal',
          align: 'center',
          render: (text, record, index) => mk_seals(record, index, '^(?!.*(R))'),
        },
        {
          title: useIntl().formatMessage({ id: 'core.TerminalSeal',
                                 defaultMessage: 'Terminal'
                               }),
          key: 'terminal_seal',
          align: 'center',
          render: (text, record, index) => mk_seals(record, index, '^(.*(R))'),
        },
      ],
    },
    {
      title: useIntl().formatMessage({ id: 'core.EmptyLoaded',
	                     defaultMessage: 'Empty/Loaded'
                           }),
      key: 'empty_loaded',
      align: 'center',
      render: (text, record) => 
	    (record.container.cnt_cargo_type == "E") ?
              useIntl().formatMessage({ id: 'core.Empty', defaultMessage: 'Empty' })
            : useIntl().formatMessage({ id: 'core.Loaded', defaultMessage: 'Loaded' }),
      filters: [
        {
          text: useIntl().formatMessage({ id: 'core.Loaded', defaultMessage: 'Loaded' }),
          value: 'F',
        },
        {
          text: useIntl().formatMessage({ id: 'core.Empty', defaultMessage: 'Empty' }),
          value: 'E',
        },
      ],
      onFilter: (value, record) => record.container.cnt_cargo_type.indexOf(value) === 0,
    },
    {
      title: useIntl().formatMessage({ id: 'core.Destination',
	                     defaultMessage: 'Destination'
                           }),
      key: 'destination',
      align: 'center',
      render: (text, record) => (record.container.destination),
    },
  ];

