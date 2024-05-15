import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { Table, Space, Flex } from 'antd';
import numeral from 'numeral';
import { useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';
import {
    CloseOutlined,
    PlusCircleOutlined,
  } from '@ant-design/icons';

const ContainerChangesLog = (props) => {
  const [fees, setFees] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);

  const {
    settings,
    kz_account,
    child_account,
    selectedContainer,
    expDataSourceLoading,
  } = props;

  const { formatMessage } = useIntl();

  const labelsForEvents = [
    {
      value: "reductionTerminalFault",
      label: formatMessage({ id: 'core.optionsForSwitchCheck.ReductionTerminalFault', defaultMessage: 'Reduction of storage days due to the terminal\'s fault' }),
    },
    {
      value: "reductionSVHFault",
      label: formatMessage({ id: 'core.optionsForSwitchCheck.ReductionSVHFault', defaultMessage: 'Reduction of storage days due to the fault of the SVH (customs)' }),
    },
    {
      value: "reductionStorage",
      label: formatMessage({ id: 'core.optionsForSwitchCheck.ReductionStorage', defaultMessage: 'Reduction of storage days by agreement of the parties' }),
    },
    {
      value: "increasedShelf",
      label: formatMessage({ id: 'core.optionsForSwitchCheck.IncreasedShelf', defaultMessage: 'Increased shelf life due to the customer\'s fault' }),
    },
    {
      value: "adjustmentBatches",
      label: formatMessage({ id: 'core.optionsForSwitchCheck.AdjustmentBatches', defaultMessage: 'Adjustment of product batches. Specify the reason and whose fault it is' }),
    },
    {
      value: "conclusionDS",
      label: formatMessage({ id: 'core.optionsForSwitchCheck.ConclusionDS', defaultMessage: 'Conclusion of the DS' }),
    },
    {
      value: "exportKPVAT",
      label: formatMessage({ id: 'core.optionsForSwitchCheck.ExportKPVAT', defaultMessage: 'Export KP VAT 0' }),
    },
    {
      value: "other",
      label: formatMessage({ id: 'core.optionsForSwitchCheck.Other', defaultMessage: 'Other. Specify the reason' }),
    },
    {
      value: "adjustmentCancel",
      label: formatMessage({ id: 'core.optionsForSwitchCheck.AdjustmentCancel', defaultMessage: 'Adjustment cancel' }),
    },
    {
        value: "manual_discharge_event_ts",
        label: formatMessage({ id: 'core.manual_discharge_event_ts', defaultMessage: 'НАЧАЛО ОБРАБОТКИ КТК' }),
    },
    {
        value: "manual_latest_event_ts",
        label: formatMessage({ id: 'core.manual_latest_event_ts', defaultMessage: 'ЗАВЕРШЕНИЕ ОБРАБОТКИ КТК' }),
    },
    {
        value: "manual_start_permit_ts",
        label: formatMessage({ id: 'core.manual_start_permit_ts', defaultMessage: 'РАЗРЕШЕНИЕ ПОМЕЩЕНИЯ НА ВХ' }),
    },
    {
        value: "manual_svh_is_over_ts",
        label: formatMessage({ id: 'core.manual_svh_is_over_ts', defaultMessage: 'ВЫПУСК ПОСЛЕДНЕЙ ПАРТИИ ТОВАРА' }),
    },
    {
        value: "manual_start_storage_ts",
        label: formatMessage({ id: 'core.manual_start_storage_ts', defaultMessage: 'НАЧАЛО ХРАНЕНИЯ КТК' }),
    },
    {
        value: "manual_storage_is_over_ts",
        label: formatMessage({ id: 'core.manual_storage_is_over_ts', defaultMessage: 'ЗАВЕРШЕНИЕ ХРАНЕНИЯ КТК' }),
    },
    {
        value: "manual_amount_parti",
        label: formatMessage({ id: 'core.manual_amount_parti', defaultMessage: 'КОЛИЧЕСТВО ВЫПУЩЕННЫХ ПАРТИЙ' }),
    },
    {
        value: "manual_is_cont_train",
        label: formatMessage({ id: 'core.manual_is_cont_train', defaultMessage: 'КОНТЕЙНЕРНЫЙ ПОЕЗД / ВАГОНЫ ГРУППАМИ' }),
    },
    {
        value: "manual_is_danger",
        label: formatMessage({ id: 'core.manual_is_danger', defaultMessage: 'Dangerous goods' }),
    },
    {
        value: "manual_inv_plan_car_type_code",
        label: formatMessage({ id: 'core.manual_inv_plan_car_type_code', defaultMessage: 'Fitting platform / Gondola rail car' }),
    },
    {
      value: 'manual_is_cont_train.f',
      label: 'wagon group',
    },
    {
      value: 'manual_is_cont_train.t',
      label: 'container train',
    },
    {
      value: 'manual_is_danger.0',
      label: 'ordinary',
    },
    {
      value: 'manual_is_danger.1',
      label: 'dangerous',
    },
    {
      value: 'manual_inv_plan_car_type_code.60',
      label: 'gondola',
    },
    {
      value: 'manual_inv_plan_car_type_code.96',
      label: 'platform',
    },
  ];

  const isDate = (value) => {
    return value instanceof Date;
  };

  useEffect(() => {
    if (kz_account.data) {
      if (selectedContainer.adjustments_history) {
        const NewHistory = [];
        for (let key in selectedContainer.adjustments_history) {
          let record = selectedContainer.adjustments_history[key];
          record["create_date"] = key;
        //  work_data = [create_date, username, reason, reason_value, type, comment];
          let work_data = [];
          work_data["create_date"] = gregorianToDate(record.create_date);
          work_data["username"] = record.username;
          work_data["reason"] = formatMessage({
            id: 'core.' + record.reason,
            defaultMessage: record.reason
          });
          if(record["req_verb"] !== "DELETE") {
            const param = record.req_data[record.reason];
            console.log(record.reason);
            switch(record.reason) {
              case "manual_amount_parti":
                work_data["param"] = param;
                console.log(work_data["param"]);
                break;
              case "manual_discharge_event_ts":
              case "manual_latest_event_ts":
              case "manual_start_permit_ts":
              case "manual_svh_is_over_ts":
              case "manual_start_storage_ts":
              case "manual_storage_is_over_ts":
                  console.log(param);
                  work_data["param"] = gregorianToDate(param);
                  console.log(work_data["param"]);
                break;
              case "manual_is_cont_train":
              case "manual_is_danger":
              case "manual_inv_plan_car_type_code":
                  console.log(record.reason + "." + param);
                  work_data["param"] = labelsForEvents.find(({ value }) => value === record.reason + "." + param).label;
                  console.log(work_data["param"]);
                  break;
              default:
                console.log( "Default: " + param);
                work_data["param"] = record.req_data[record.reason];
            }
            work_data["type"] = labelsForEvents.find(({ value }) => value === record.req_data.type).label;
            work_data["comment"] = record.req_data.comment;
            record["work_data"] = work_data;
          } else {
            work_data["param"] = "";
            work_data["type"] = labelsForEvents.find(({ value }) => value === record.query_string.type).label;
            work_data["comment"] = record.query_string.comment;
            record["work_data"] = work_data;
          }
          NewHistory.push(record);
          console.log(NewHistory);
        }
        setFees(NewHistory);
      }
    }
  }, [kz_account, child_account, selectedContainer ]);

  const columns = [
    {
      title: formatMessage({ id: 'core.Date', defaultMessage: 'Date' }),
      dataIndex: 'create_date',
      key: 'create_date',
      align: 'center',
      render: (text, record) =>
        record?.create_date ? (
          <Moment format="DD.MM.YYYY">{record.work_data.create_date}</Moment>
        ) : (
          <Moment format="DD.MM.YYYY">{record.work_data.create_date}</Moment>
        ),
    },
    {
        title: formatMessage({ id: 'core.User', defaultMessage: 'User' }),
        dataIndex: 'username',
        key: 'username',
        align: 'center',
        render: (text, record) => record.work_data.username,
      },
    {
      title: formatMessage({ id: 'core.Reason', defaultMessage: 'Reason' }),
      dataIndex: 'reason',
      key: 'reason',
      align: 'center',
      render: (text, record) => record.work_data.reason
    },
    {
        title: formatMessage({ id: 'core.Value', defaultMessage: 'Value' }),
        dataIndex: 'reason_value',
        key: 'reason_value',
        align: 'center',
        render: (text, record) => {
          return (
            <span>
                {record.req_verb === "DELETE" ?
                    <CloseOutlined />
                    :
                    isDate(record.work_data.param) ?
                      <Moment format="DD.MM.YYYY">{record.work_data.param}</Moment>
                      :
                      record.work_data.param
                }
            </span>
          )
        }
    },
  ];

  return (
    <Table
      rowKey={(record) => record.create_date}
      dataSource={fees}
      loading={servicesLoading || expDataSourceLoading}
      columns={columns}
      pagination={false}
      showHeader
      size="small"
      expandable={{
        expandedRowRender: (record) => (
          <Space direction="vertical">
            <span style={{ margin: 0 }}>
              {record.work_data.type}
            </span>
            <span style={{ margin: 0 }}>
              {record.work_data.comment}
            </span>
          </Space>
        ),
        rowExpandable: (record) => record.work_data.create_date !== 'Not Expandable',
      }}
    />
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(ContainerChangesLog);
