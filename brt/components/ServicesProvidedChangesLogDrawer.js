import { gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { Drawer, Space, Table } from 'antd';
import { useEffect, useState } from 'react';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

const ServicesProvidedChangesLogDrawer = (props) => {
  const [fees, setFees] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const {
    settings,
    kz_account,
    child_account,
    isContactChangesLogVisible,
    setIsContactChangesLogVisible,
    dataSourceContact,
  } = props;

  const { formatMessage } = useIntl();

  const labelsForEvents = [
    {
      value: 'reductionTerminalFault',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.ReductionTerminalFault',
        defaultMessage: "Reduction of storage days due to the terminal's fault",
      }),
    },
    {
      value: 'reductionSVHFault',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.ReductionSVHFault',
        defaultMessage: 'Reduction of storage days due to the fault of the SVH (customs)',
      }),
    },
    {
      value: 'reductionStorage',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.ReductionStorage',
        defaultMessage: 'Reduction of storage days by agreement of the parties',
      }),
    },
    {
      value: 'increasedShelf',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.IncreasedShelf',
        defaultMessage: "Increased shelf life due to the customer's fault",
      }),
    },
    {
      value: 'adjustmentBatches',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.AdjustmentBatches',
        defaultMessage: 'Adjustment of product batches. Specify the reason and whose fault it is',
      }),
    },
    {
      value: 'conclusionDS',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.ConclusionDS',
        defaultMessage: 'Conclusion of the DS',
      }),
    },
    {
      value: 'exportKPVAT',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.ExportKPVAT',
        defaultMessage: 'Export KP VAT 0',
      }),
    },
    {
      value: 'other',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.Other',
        defaultMessage: 'Other. Specify the reason',
      }),
    },
    {
      value: 'adjustmentCancel',
      label: formatMessage({
        id: 'core.optionsForSwitchCheck.AdjustmentCancel',
        defaultMessage: 'Adjustment cancel',
      }),
    },
  ];

  const isDate = (value) => {
    return value instanceof Date;
  };

  useEffect(() => {
    if (kz_account.data) {
      if (dataSourceContact.adjustments_history) {
        const NewHistory = [];
        for (const key in dataSourceContact.adjustments_history) {
          const record = dataSourceContact.adjustments_history[key];
          record['create_date'] = key;
          //  work_data = [create_date, username, reason, reason_value, type, comment];
          const work_data = [];
          work_data['create_date'] = gregorianToDate(record.create_date);
          work_data['username'] = record.username;
          work_data['reason'] = formatMessage({
            id: 'core.' + record.reason,
            defaultMessage: record.reason,
          });
          work_data['param'] = record.req_data[record.reason];
          console.log(work_data['param']);
          work_data['type'] = (
            labelsForEvents.find(({ value }) => value === record.req_data.type) || {
              label: 'non existent label',
            }
          ).label;
          work_data['comment'] = record.req_data.comment;
          record['work_data'] = work_data;
          NewHistory.push(record);
        }
        setFees(NewHistory);
      }
    }
  }, [kz_account, child_account, dataSourceContact]);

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
      render: (text, record) => record.work_data.reason,
    },
    {
      title: formatMessage({ id: 'core.Value', defaultMessage: 'Value' }),
      dataIndex: 'reason_value',
      key: 'reason_value',
      align: 'center',
      render: (text, record) => {
        return (
          <span>
            {record.work_data.param ? (
              <CheckOutlined style={{ color: '#e30613' }} />
            ) : (
              <CloseOutlined style={{ color: '#e30613' }} />
            )}
          </span>
        );
      },
    },
  ];

  const onCloseCancel = () => {
    setIsContactChangesLogVisible(false);
  };

  return (
    <Drawer
      title="Contact Changes Log"
      width={isSmallDevice ? '100%' : '50%'}
      placement="right"
      onClose={onCloseCancel}
      open={isContactChangesLogVisible}
    >
      <Table
        rowKey={(record) => record.create_date}
        dataSource={fees}
        loading={servicesLoading}
        columns={columns}
        pagination={false}
        showHeader
        size="small"
        expandable={{
          expandedRowRender: (record) => (
            <Space direction="vertical">
              <span style={{ margin: 0 }}>{record.work_data.type}</span>
              <span style={{ margin: 0 }}>{record.work_data.comment}</span>
            </Space>
          ),
          rowExpandable: (record) => record.work_data.create_date !== 'Not Expandable',
        }}
      />
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(ServicesProvidedChangesLogDrawer);
