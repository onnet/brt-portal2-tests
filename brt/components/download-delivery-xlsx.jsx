import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { FileExcelOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { Excel } from 'antd-table-saveas-excel';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { useState } from 'react';
import { useIntl } from 'umi';

const DownloadDeliveryXLSX = (props) => {
  const [isLoading, setIsLoading] = useState(false);
  const { formatMessage } = useIntl();
  const { dataSourceApp, orderBy } = props;

  const [filteredInfo, setFilteredInfo] = useState({
    application_state: ['filter'],
    created: null,
  });

  dayjs.extend(utc);
  dayjs.extend(timezone);

  const downloadDoc = () => {
    setIsLoading(true);

    const columns = [
      {
        title: formatMessage({
          id: 'core.transport_services.CreatedDate',
          defaultMessage: 'Created',
        }),
        key: 'created',
        dataIndex: 'created',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return record?.type === 'application'
            ? {
                children: record?.timeStart
                  ? Number.isInteger(record?.timeStart)
                    ? dayjs(gregorianToDate(record?.timeStart))
                        .tz('Europe/Moscow')
                        .format('YYYY-MM-DD')
                    : record?.timeStart.split(' ')[0]
                  : dayjs(gregorianToDate(record?.created))
                      .tz('Europe/Moscow')
                      .format('YYYY-MM-DD'),
                props: {
                  colSpan: 7,
                },
                __style__: {
                  bold: true,
                  h: 'center',
                  v: 'center',
                },
              }
            : {
                children: record?.created ? (
                  dayjs(gregorianToDate(record?.created)).tz('Europe/Moscow').format('YYYY-MM-DD')
                ) : (
                  <></>
                ),
                props: { rowSpan: row_span },
                __style__: {
                  h: 'center',
                  v: 'center',
                },
              };
        },
        align: 'center',
      },
      {
        title: formatMessage({
          id: 'core.transport_services.Application_state',
          defaultMessage: 'State',
        }),
        key: 'application_state',
        dataIndex: 'application_state',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return {
            children: record.application_state || 'created',
            props: { rowSpan: row_span },
            __style__: {
              h: 'center',
              v: 'center',
            },
          };
        },
        align: 'center',
      },
      {
        title: formatMessage({
          id: 'core.transport_services.Delivery_date',
          defaultMessage: 'Delivery Date',
        }),
        key: 'delivery_date',
        dataIndex: 'delivery_date',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return {
            children: record.timeStart
              ? Number.isInteger(record?.timeStart)
                ? dayjs(gregorianToDate(record?.timeStart)).tz('Europe/Moscow').format('YYYY-MM-DD')
                : record.timeStart.split(' ')[0]
              : record.timeStart,
            props: { rowSpan: row_span },
            __style__: {
              h: 'center',
              v: 'center',
            },
          };
        },
        align: 'center',
      },
      {
        title: formatMessage({ id: 'core.transport_services.Client', defaultMessage: 'Client' }),
        key: 'stakeholder_name',
        dataIndex: 'stakeholder_name',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return {
            children: record.stakeholder_name || 'created',
            props: { rowSpan: row_span },
            __style__: {
              h: 'center',
              v: 'center',
            },
          };
        },
      },
      {
        title: formatMessage({
          id: 'core.transport_services.DeliveryCompany',
          defaultMessage: 'Delivery Company',
        }),
        key: 'delivery_company',
        dataIndex: 'delivery_company',
        render: (text, record) => ({
          children: record.delivery_company,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({
          id: 'core.transport_services.DriverFIO',
          defaultMessage: 'Driver FIO',
        }),
        key: 'driver_fio',
        render: (text, record) => ({
          children: record.driver_fio || '',
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({
          id: 'core.transport_services.DriverPhone',
          defaultMessage: 'Driver Phone',
        }),
        key: 'driver_phone',
        render: (text, record) => ({
          children: record.driver_phone || '',
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({
          id: 'core.transport_services.DriverData',
          defaultMessage: 'Driver Data',
        }),
        key: 'driver_data',
        render: (text, record) => ({
          children: record.driver_data || '',
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.TruckNumber', defaultMessage: 'Truck #' }),
        key: 'truck_number',
        render: (text, record) => ({
          children: record.truck_number || '',
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      /*      {
        title: formatMessage({ id: 'core.PaymentOrder', defaultMessage: 'Payment Order #' }),
        key: 'payment_order',
        render: (text, record) => ({
          children: record.payment_order || '',
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.LoadUnload', defaultMessage: 'Load/Unload' }),
        key: 'load_unload',
        dataIndex: 'load_unload',
        render: (text, record) => ({
          children: record.load_unload,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      }, */
      {
        title: formatMessage({ id: 'core.ContainerDLength', defaultMessage: 'Container Length' }),
        key: 'cnt_length',
        dataIndex: 'cnt_length',
        render: (text, record) => ({
          children: record.cnt_length,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.Container', defaultMessage: 'Container' }),
        key: 'cnt_name',
        dataIndex: 'cnt_name',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return record?.type === 'application'
            ? {
                children: '',
                props: {
                  colSpan: 15,
                },
                __style__: {
                  h: 'center',
                  v: 'center',
                },
              }
            : {
                children: record.cnt_name,
                props: {},
                __style__: {
                  h: 'center',
                  v: 'center',
                },
              };
        },
      },
      {
        title: formatMessage({
          id: 'core.transport_services.ProductionAddress',
          defaultMessage: 'Production address',
        }),
        key: 'production_address',
        dataIndex: 'production_address',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return {
            children:
              record.production_address?.point?.ll === '37.437244,56.134545'
                ? formatMessage({
                    id: 'core.transport_services.TLCBeliyRast',
                    defaultMessage: 'TLC Beliy Rast',
                  })
                : record.production_address?.name,
            props: { rowSpan: row_span },
            __style__: {
              h: 'center',
              v: 'center',
            },
          };
        },
      },
      {
        title: formatMessage({
          id: 'core.transport_services.UnloadingAddress',
          defaultMessage: 'Unloading address',
        }),
        key: 'unloading_address',
        dataIndex: 'unloading_address',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return {
            children:
              record.unloading_address?.point?.ll === '37.437244,56.134545'
                ? formatMessage({
                    id: 'core.transport_services.TLCBeliyRast',
                    defaultMessage: 'TLC Beliy Rast',
                  })
                : record.unloading_address?.name,
            props: { rowSpan: row_span },
            __style__: {
              h: 'center',
              v: 'center',
            },
          };
        },
      },
      {
        title: formatMessage({
          id: 'core.transport_services.ContainerDeliveryAddress',
          defaultMessage: 'Container delivery address',
        }),
        key: 'container_delivery_address',
        dataIndex: 'container_delivery_address',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return {
            children: record.container_delivery_address?.name,
            props: { rowSpan: row_span },
            __style__: {
              h: 'center',
              v: 'center',
            },
          };
        },
      },
      {
        title: formatMessage({
          id: 'core.transport_services.ContainerDeliveryStok',
          defaultMessage: 'Container delivery Stok',
        }),
        key: 'container_delivery_stok_name',
        dataIndex: 'container_delivery_stok_name',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return {
            children:
              record.container_delivery_address?.point?.ll === '37.437244,56.134545'
                ? formatMessage({
                    id: 'core.transport_services.TLCBeliyRast',
                    defaultMessage: 'TLC Beliy Rast',
                  })
                : record.container_delivery_address?.name,
            props: { rowSpan: row_span },
            __style__: {
              h: 'center',
              v: 'center',
            },
          };
        },
      },
      {
        title: formatMessage({ id: 'core.PaymentOrder', defaultMessage: 'Payment Order #' }),
        key: 'payment_order',
        render: (text, record) => ({
          children: record.payment_order || '',
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.LoadUnload', defaultMessage: 'Load/Unload' }),
        key: 'load_unload',
        dataIndex: 'load_unload',
        render: (text, record) => ({
          children: record.load_unload,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({
          id: 'core.transport_services.SubmissionTime',
          defaultMessage: 'Submission Time',
        }),
        key: 'timeStart',
        dataIndex: 'timeStart',
        render: (text, record) => ({
          children: record.timeStart
            ? Number.isInteger(record?.timeStart)
              ? dayjs(gregorianToDate(record?.timeStart)).tz('Europe/Moscow').format('HH:mm')
              : record.timeStart.split(' ')[1]
              ? record.timeStart.split(' ')[1]
              : record.timeStart
            : record.timeStart,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
        align: 'center',
      },
      {
        title: formatMessage({ id: 'core.DeliveryCargoName', defaultMessage: 'Cargo Name' }),
        key: 'cargo_name',
        dataIndex: 'cargo_name',
        render: (text, record) => ({
          children: record.cargo_name,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.DeliveryCargoCost', defaultMessage: 'Cargo Cost' }),
        key: 'cargo_cost',
        dataIndex: 'cargo_cost',
        render: (text, record) => ({
          children: record.cargo_cost,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.EmptyLoaded', defaultMessage: 'Empty/Loaded' }),
        key: 'empty_load',
        dataIndex: 'empty_load',
        render: (text, record) => ({
          children: record.empty_load,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({
          id: 'core.DeliveryContainerWeight',
          defaultMessage: 'Container/Cargo Weight',
        }),
        key: 'cnt_weight',
        dataIndex: 'cnt_weight',
        render: (text, record) => ({
          children: record.cargo_weight !== '' ? record.cargo_weight : record.cnt_weight,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.Bid', defaultMessage: 'Bid' }),
        key: 'bid',
        dataIndex: 'bid',
        render: (text, record) => ({
          children: record.bid,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.DowntimeHour', defaultMessage: 'Downtime Hours' }),
        key: 'downtime_hour',
        dataIndex: 'downtime_hour',
        render: (text, record) => ({
          children: record.downtime_hour,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
        colSpan: 2,
      },
      {
        title: formatMessage({ id: 'core.DowntimeSumm', defaultMessage: 'Downtime Summ' }),
        key: 'downtime_summ',
        dataIndex: 'downtime_summ',
        render: (text, record) => ({
          children: record.downtime_summ,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
        colSpan: 0,
      },
      {
        title: formatMessage({ id: 'core.Overload', defaultMessage: 'Overload' }),
        key: 'overload',
        dataIndex: 'overload',
        render: (text, record) => ({
          children: record.overload,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
        colSpan: 2,
      },
      {
        title: formatMessage({ id: 'core.OverloadSumm', defaultMessage: 'Overload Summ' }),
        key: 'overload_summ',
        dataIndex: 'overload_summ',
        render: (text, record) => ({
          children: record.overload_summ,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
        colSpan: 0,
      },
      {
        title: formatMessage({
          id: 'core.transport_services.AdvancedDeliveryAddress',
          defaultMessage: 'Advanced unloading address',
        }),
        key: 'adv_container_delivery_address',
        dataIndex: 'adv_container_delivery_address',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return {
            children: record.adv_container_delivery_address?.name,
            props: { rowSpan: row_span },
          };
        },
      },
      {
        title: formatMessage({
          id: 'core.AdvAddressSumm',
          defaultMessage: 'Advanced Address Summ',
        }),
        key: 'adv_address_summ',
        dataIndex: 'adv_address_summ',
        render: (text, record) => ({
          children: record.adv_address_summ,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.Income', defaultMessage: 'Income' }),
        key: 'income',
        dataIndex: 'income',
        render: (text, record) => ({
          children: record.income,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.Consumption', defaultMessage: 'Consumption' }),
        key: 'consumption',
        dataIndex: 'consumption',
        render: (text, record) => ({
          children: record.consumption,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.Invoice', defaultMessage: 'Invoice #' }),
        key: 'invoice',
        dataIndex: 'invoice',
        render: (text, record) => ({
          children: record.invoice,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.UPDDate', defaultMessage: 'UPD, Date' }),
        key: 'upd_date',
        dataIndex: 'upd_date',
        render: (text, record) => ({
          children: record.upd_date,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.Profit', defaultMessage: 'Profit' }),
        key: 'profit',
        dataIndex: 'profit',
        render: (text, record) => ({
          children: record.profit,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({
          id: 'core.Comment',
          defaultMessage: 'Comment',
        }),
        key: 'comment',
        dataIndex: 'comment',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return {
            children: record?.cnt_position === 'first' ? record.app_comment : '',
            props: { rowSpan: row_span },
            __style__: {
              h: 'center',
              v: 'center',
            },
          };
        },
      },
      /*      {
        title: formatMessage({ id: 'core.Comment', defaultMessage: 'Comment' }),
        key: 'comment',
        dataIndex: 'comment',
        render: (text, record) => ({
          children: record.comment,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      }, */
      {
        title: formatMessage({
          id: 'core.transport_services.LastEditDate',
          defaultMessage: 'Edited Date',
        }),
        key: 'modified',
        dataIndex: 'modified',
        render: (text, record) => ({
          children: record?.modified ? (
            dayjs(gregorianToDate(record?.modified)).tz('Europe/Moscow').format('YYYY-MM-DD HH:mm')
          ) : record?.created ? (
            dayjs(gregorianToDate(record?.created)).tz('Europe/Moscow').format('YYYY-MM-DD HH:mm')
          ) : (
            <></>
          ),
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
        align: 'center',
      },
      {
        title: formatMessage({ id: 'core.ContainerId', defaultMessage: 'Container Id' }),
        key: 'cnt_id',
        dataIndex: 'cnt_id',
        render: (text, record) => ({
          children: record.cnt_id,
          props: {},
          __style__: {
            h: 'center',
            v: 'center',
          },
        }),
      },
      {
        title: formatMessage({ id: 'core.ApplicationId', defaultMessage: 'Application Id' }),
        key: 'id',
        dataIndex: 'id',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          //  if (record?.type === 'application') {
          return {
            children: record.id,
            props: {
              rowSpan: row_span,
            },
            __style__: {
              h: 'center',
              v: 'center',
            },
          };
          //  }
          //  return ""
        },
      },
    ];
    //  const dataSourceApp1 = Object.entries(dataSourceApp).sort((a, b) => b[1] - a[1]);
    dataSourceApp.sort(function (a, b) {
      return b[orderBy] - a[orderBy];
    });
    //  console.log(dataSourceApp1);

    const data = [];
    for (let i = 0; i < dataSourceApp.length; i++) {
      if (
        i === 0 ||
        (i > 0 && dataSourceApp[i].all_data?.timeStart !== dataSourceApp[i - 1].all_data?.timeStart)
      ) {
        let profit_sum = 0.0;
        let downtime_summ = 0.0;
        let overload_summ = 0.0;
        let income = 0.0;
        let consumption = 0.0;
        let adv_address_summ = 0.0;
        if (dataSourceApp[i].containers) {
          for (let k = 0; k < dataSourceApp[i].containers.length; k++) {
            if (!isNaN(parseFloat(dataSourceApp[i].containers[k].profit))) {
              profit_sum += parseFloat(dataSourceApp[i].containers[k].profit);
            }
            if (!isNaN(parseFloat(dataSourceApp[i].containers[k].downtime_summ))) {
              downtime_summ += parseFloat(dataSourceApp[i].containers[k].downtime_summ);
            }
            if (!isNaN(parseFloat(dataSourceApp[i].containers[k].overload_summ))) {
              overload_summ += parseFloat(dataSourceApp[i].containers[k].overload_summ);
            }
            if (!isNaN(parseFloat(dataSourceApp[i].containers[k].income))) {
              income += parseFloat(dataSourceApp[i].containers[k].income);
            }
            if (!isNaN(parseFloat(dataSourceApp[i].containers[k].consumption))) {
              consumption += parseFloat(dataSourceApp[i].containers[k].consumption);
            }
            if (!isNaN(parseFloat(dataSourceApp[i].containers[k].adv_address_summ))) {
              adv_address_summ += parseFloat(dataSourceApp[i].containers[k].adv_address_summ);
            }
          }
        }
        console.log('ProfitSumm: ', profit_sum);
        /*    data.push({
          type: 'application',
          application_state: dataSourceApp[i].application_state || 'state',
          created: dataSourceApp[i].created,
          modified: dataSourceApp[i].modified,
          delivery_date: dataSourceApp[i].all_data?.timeStart,
          stakeholder_name: dataSourceApp[i].stakeholder_name,
          production_address: dataSourceApp[i].all_data?.point1,
          unloading_address: dataSourceApp[i].all_data?.point2,
          timeStart: dataSourceApp[i].all_data?.timeStart,
          container_delivery_address: dataSourceApp[i].all_data?.point4,
          id: dataSourceApp[i].id,
          adv_container_delivery_address: dataSourceApp[i].all_data?.point3 || '',
          truck_weight: dataSourceApp[i].all_data?.truckWeight || '',
          truck_length: dataSourceApp[i].all_data?.truckLength || '',
          cnt_count: dataSourceApp[i].containers.length,
          comment: dataSourceApp[i].all_data?.comment || '',
          downtime_summ: downtime_summ,
          overload_summ: overload_summ,
          income: income,
          consumption: consumption,
          adv_address_summ: adv_address_summ,
          profit: profit_sum,
        });  */
      }
      if (dataSourceApp[i].containers) {
        for (let j = 0; j < dataSourceApp[i].containers.length; j++) {
          let position = '';
          if (j === 0) position = 'first';
          if (j === dataSourceApp[i].containers.length - 1) position = 'last';
          data.push({
            type: 'container',
            cnt_count: dataSourceApp[i].containers.length,
            cnt_position: position,
            application_state: dataSourceApp[i].application_state || 'state',
            created: dataSourceApp[i].created,
            modified: dataSourceApp[i].modified,
            delivery_date: dataSourceApp[i].all_data?.timeStart,
            stakeholder_name: dataSourceApp[i].stakeholder_name,
            production_address: dataSourceApp[i].all_data?.point1,
            unloading_address: dataSourceApp[i].all_data?.point2,
            timeStart: dataSourceApp[i].all_data?.timeStart,
            container_delivery_address: dataSourceApp[i].all_data?.point4,
            container_delivery_stok: '',
            id: dataSourceApp[i].id,
            truck_weight: dataSourceApp[i].all_data?.truckWeight || '',
            truck_length: dataSourceApp[i].all_data?.truckLength || '',
            adv_container_delivery_address: dataSourceApp[i].all_data?.point3 || '',
            cnt_weight: dataSourceApp[i].containers[j].weight || '',
            cnt_length: dataSourceApp[i].containers[j].length || '',
            delivery_company: dataSourceApp[i].containers[j].delivery_company || '',
            driver_fio: dataSourceApp[i].containers[j].driver_fio || '',
            driver_phone: dataSourceApp[i].containers[j].driver_phone || '',
            driver_data: dataSourceApp[i].containers[j].driver_data || '',
            truck_number: dataSourceApp[i].containers[j].truck_number || '',
            empty_load: dataSourceApp[i].containers[j].empty_load || '',
            cnt_id: dataSourceApp[i].containers[j].id,
            load_unload: dataSourceApp[i].containers[j].load_unload || '',
            cnt_name: dataSourceApp[i].containers[j].name,
            bid: dataSourceApp[i].containers[j].bid,
            downtime_hour: dataSourceApp[i].containers[j].downtime_hour,
            downtime_summ: dataSourceApp[i].containers[j].downtime_summ,
            overload: dataSourceApp[i].containers[j].overload,
            overload_summ: dataSourceApp[i].containers[j].overload_summ,
            income: dataSourceApp[i].containers[j].income,
            consumption: dataSourceApp[i].containers[j].consumption,
            adv_address_summ: dataSourceApp[i].containers[j].adv_address_summ,
            invoice: dataSourceApp[i].containers[j].invoice,
            upd_date: dataSourceApp[i].containers[j].upd_date,
            profit: dataSourceApp[i].containers[j].profit,
            comment: dataSourceApp[i].containers[j].comment,
            payment_order: dataSourceApp[i].containers[j].payment_order,
            cargo_name: '',
            cargo_cost: '',
            cargo_weight: '',
            app_comment: dataSourceApp[i].all_data?.comment || '',
          });
        }
      }
    }
    if (data.length > 0) {
      const excel = new Excel();
      excel
        .addSheet('delivery')
        .addColumns(columns)
        .addDataSource(data, {
          //    str2Percent: true,
        })
        .saveAs('DownloadDelivery.xlsx');
    } else {
      console.log('No dataSourceApp Data: ', dataSourceApp);
    }
    setIsLoading(false);
  };

  return (
    <Button
      type="link"
      shape="circle"
      icon={<FileExcelOutlined />}
      loading={isLoading}
      onClick={() => downloadDoc()}
    />
  );
};

export default DownloadDeliveryXLSX;
