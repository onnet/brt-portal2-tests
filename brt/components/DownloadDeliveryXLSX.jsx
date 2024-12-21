import { FileExcelOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import download from 'downloadjs';
import { useState } from 'react';
import { zbrtsDailyFeeCsv } from '../../services/zbrt';
import { Excel } from 'antd-table-saveas-excel';
import { useIntl } from 'umi';
import Moment from 'react-moment';
import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import dayjs from 'dayjs';

const DownloadDeliveryXLSX = (props) => {
  const [isLoading, setIsLoading] = useState(false);
  const { formatMessage } = useIntl();
  const { dataSourceApp } = props;

  const [filteredInfo, setFilteredInfo] = useState({
    application_state: ['filter'],
    created: null,
  });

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
          return record?.type === 'application' ? (
            {
              children: record?.timeStart ? (
                record?.timeStart.split(' ')[0]
              ) : dayjs(gregorianToDate(record?.created)).format("YYYY-MM-DD"),
              props: {
                colSpan: 7,
              },
              __style__: {
                bold: true,
                h: 'center',
                v: 'center', 
              },
            })
            :
            ({
              children: record?.created ? (
                dayjs(gregorianToDate(record?.created)).format("YYYY-MM-DD")
              ) : <></>,
              props: { rowSpan: row_span, },
              __style__: {
                h: 'center',
                v: 'center', 
              },
            })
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
          return ({
            children: record.application_state || 'created',
            props: { rowSpan: row_span, },
            __style__: {
              h: 'center',
              v: 'center', 
            },
          })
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
          return ({
            children: record.timeStart ?
              record.timeStart.split(' ')[0]
              : record.timeStart,
              props: { rowSpan: row_span, },
              __style__: {
                h: 'center',
                v: 'center', 
              },
          })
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
          return ({
            children: record.stakeholder_name || 'created',
            props: { rowSpan: row_span, },
            __style__: {
              h: 'center',
              v: 'center', 
            },
          })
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
          return ({
            children: record.production_address?.point?.ll === '37.437244,56.134545' ?
              formatMessage({
                id: 'core.transport_services.TLCBeliyRast',
                defaultMessage: 'TLC Beliy Rast',
              })
              : record.production_address?.name,
              props: { rowSpan: row_span, },
              __style__: {
                h: 'center',
                v: 'center', 
              },
          })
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
          return ({
            children: record.unloading_address?.point?.ll === '37.437244,56.134545' ?
              formatMessage({
                id: 'core.transport_services.TLCBeliyRast',
                defaultMessage: 'TLC Beliy Rast',
              })
              : record.unloading_address?.name,
              props: { rowSpan: row_span, },
              __style__: {
                h: 'center',
                v: 'center', 
              },
          })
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
          return ({
            children: record.container_delivery_address?.point?.ll === '37.437244,56.134545' ?
              formatMessage({
                id: 'core.transport_services.TLCBeliyRast',
                defaultMessage: 'TLC Beliy Rast',
              })
              : record.container_delivery_address?.name,
              props: { rowSpan: row_span, },
              __style__: {
                h: 'center',
                v: 'center', 
              },
          })
        },
      },
      {
        title: formatMessage({ id: 'core.Container', defaultMessage: 'Container' }),
        key: 'cnt_name',
        dataIndex: 'cnt_name',
        render: (text, record) => {
          let row_span = 0;
          if (record?.cnt_position === 'first') row_span = record?.cnt_count;
          return record?.type === 'application' ? (
            {
              children: '',
              props: {
                colSpan: 17,
              },
              __style__: {
                h: 'center',
                v: 'center', 
              },
            })
            :
            {
              children: record.cnt_name,
              props: {},
              __style__: {
                h: 'center',
                v: 'center', 
              },
            }
        },
      },
      {
        title: formatMessage({ id: 'core.transport_services.DeliveryCompany', defaultMessage: 'Delivery Company' }),
        key: 'delivery_company',
        dataIndex: 'delivery_company',
        render: (text, record) => (
          {
            children: record.delivery_company,
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
      },
      {
        title: formatMessage({ id: 'core.transport_services.DriverFIO', defaultMessage: 'Driver FIO' }),
        key: 'driver_fio',
        render: (text, record) => (
          {
            children: record.driver_fio || '',
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
      },
      {
        title: formatMessage({ id: 'core.transport_services.DriverPhone', defaultMessage: 'Driver Phone' }),
        key: 'driver_phone',
        render: (text, record) => (
          {
            children: record.driver_phone || '',
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
      },
      {
        title: formatMessage({ id: 'core.transport_services.DriverData', defaultMessage: 'Driver Data' }),
        key: 'driver_data',
        render: (text, record) => (
          {
            children: record.driver_data || '',
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
      },
      {
        title: formatMessage({ id: 'core.TruckNumber', defaultMessage: 'Truck #' }),
        key: 'truck_number',
        render: (text, record) => (
          {
            children: record.truck_number || '',
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
      },
      {
        title: formatMessage({
          id: 'core.transport_services.SubmissionTime',
          defaultMessage: 'Submission Time',
        }),
        key: 'timeStart',
        dataIndex: 'timeStart',
        render: (text, record) => (
          {
            children: record.timeStart
              ? record.timeStart.split(' ')[1]
              ? record.timeStart.split(' ')[1]
              : record.timeStart
              : record.timeStart,
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        ),
        align: 'center',
      },
      {
        title: formatMessage({ id: 'core.Delivery_truck_weight', defaultMessage: 'Truck Weight' }),
        key: 'truck_weight',
        dataIndex: 'truck_weight',
        render: (text, record) => (
          {
            children: record.truckWeight,
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
      },
      {
        title: formatMessage({ id: 'core.Delivery_truck_length', defaultMessage: 'Truck Length' }),
        key: 'truck_length',
        dataIndex: 'truck_length',
        render: (text, record) => (
          {
            children: record.truckLength,
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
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
          return ({
            children: record.adv_container_delivery_address?.name,
            props: { rowSpan: row_span, }
          })
        },
      },
      {
        title: formatMessage({ id: 'core.ContainerDWeight', defaultMessage: 'Container Weight' }),
        key: 'cnt_weight',
        dataIndex: 'cnt_weight',
        render: (text, record) => (
          {
            children: record.cnt_weight,
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
      },
      {
        title: formatMessage({ id: 'core.ContainerDLength', defaultMessage: 'Container Length' }),
        key: 'cnt_length',
        dataIndex: 'cnt_length',
        render: (text, record) => (
          {
            children: record.cnt_length,
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
      },
      {
        title: formatMessage({ id: 'core.EmptyLoaded', defaultMessage: 'Empty/Loaded' }),
        key: 'empty_load',
        dataIndex: 'empty_load',
        render: (text, record) => (
          {
            children: record.empty_load,
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
      },
      {
        title: formatMessage({ id: 'core.LoadUnload', defaultMessage: 'Load/Unload' }),
        key: 'load_unload',
        dataIndex: 'load_unload',
        render: (text, record) => (
          {
            children: record.load_unload,
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
      },
      {
        title: formatMessage({
          id: 'core.transport_services.LastEditDate',
          defaultMessage: 'Edited Date',
        }),
        key: 'modified',
        dataIndex: 'modified',
        render: (text, record) => (
          {
            children: record?.modified ? (
                dayjs(gregorianToDate(record?.modified)).format("YYYY-MM-DD HH:mm")
              ) : record?.created ? (
                dayjs(gregorianToDate(record?.created)).format("YYYY-MM-DD HH:mm")
              ) : <></>,
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        ),
        align: 'center',
      },
      {
        title: formatMessage({ id: 'core.ContainerId', defaultMessage: 'Container Id' }),
        key: 'cnt_id',
        dataIndex: 'cnt_id',
        render: (text, record) => (
          {
            children: record.cnt_id,
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        )
      },
      {
        title: formatMessage({ id: 'core.ApplicationId', defaultMessage: 'Application Id' }),
        key: 'id',
        dataIndex: 'id',
        render: (text, record) => (
          {
            children: record.id,
            props: {},
            __style__: {
              h: 'center',
              v: 'center', 
            },
          }
        ),
      },
    ];
  //  const dataSourceApp1 = Object.entries(dataSourceApp).sort((a, b) => b[1] - a[1]);
    dataSourceApp.sort(function(a,b) {
      return b.created - a.created;
  });
  //  console.log(dataSourceApp1);

    let data=[];
    for(let i=0;i<dataSourceApp.length; i++) {
      if(i===0 || (i>0 && dataSourceApp[i].all_data?.timeStart !== dataSourceApp[i - 1].all_data?.timeStart)) {
        data.push({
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
        });
      }
      if(dataSourceApp[i].containers) {
        for (let j=0; j<dataSourceApp[i].containers.length;j++) {
          let position = '';
          if (j === 0 ) position = 'first';
          if (j === dataSourceApp[i].containers.length - 1 ) position = 'last';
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
            id: dataSourceApp[i].id,
            truck_weight: dataSourceApp[i].all_data?.truckWeight || '',
            truck_length: dataSourceApp[i].all_data?.truckLength || '',
            adv_container_delivery_address: dataSourceApp[i].all_data?.point3 || '',
            cnt_weight: dataSourceApp[i].containers[j].cnt_weight || '',
            cnt_length: dataSourceApp[i].containers[j].cnt_length || '',
            delivery_company: dataSourceApp[i].containers[j].delivery_company || '',
            driver_fio: dataSourceApp[i].containers[j].driver_fio || '',
            driver_phone: dataSourceApp[i].containers[j].driver_phone || '',
            driver_data: dataSourceApp[i].containers[j].driver_data || '',
            truck_number: dataSourceApp[i].containers[j].truck_number || '',
            empty_load: dataSourceApp[i].containers[j].empty_load || '',
            cnt_id: dataSourceApp[i].containers[j].id,
            load_unload: dataSourceApp[i].containers[j].load_unload || '',
            cnt_name: dataSourceApp[i].containers[j].name,
          })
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
      console.log("No dataSourceApp Data: ", dataSourceApp);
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
