import { zbrtContactApplications } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import { DownloadOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, Card, Drawer, Radio, Space, Table, Tooltip } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import styles from '../style.less';

const AccountPowerOfAttorneysTable = (props) => {
  const [dataSourceApp, setDataSourceApp] = useState([]);
  const [switchFinishedChecked, setSwitchFinishedChecked] = useState(false);
  const [radioTypeCheck, setRadioTypeCheck] = useState('all');
  const [isRequestDetailsDrawerVisible, setIsRequestDetailsDrawerVisible] = useState(false);
  const { formatMessage } = useIntl();
  const [requestData, setRequestData] = useState([]);
  const [loading, setLoading] = useState(false);
  const DateNow = new Date();
  const [filteredInfo, setFilteredInfo] = useState({
    application_state: ['filter'],
    created: null,
  });

  const {
    isCreateDrawerVisible,
    isFilter,
    settings,
    child_account,
    kz_account,
    owner_id,
    selectedUserId,
    load_type,
  } = props;

  let isSubscribed = true;
  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const onIsRequestDetailsDrawerVisible = () => {
    setRequestData([]);
    setIsRequestDetailsDrawerVisible(false);
  };

  const onSwitchStateChange = (checked) => {
    console.log(checked);
    if (!checked) {
      setFilteredInfo({ application_state: ['filter'], created: null });
    } else {
      setFilteredInfo({ application_state: null, created: [dateToGregorian(DateNow) - 604800] });
    }
    setSwitchFinishedChecked(checked);
  };

  useEffect(() => {
    isSubscribed = true;
    //  if (kz_account?.data?.id && isCreateDrawerVisible) {
    if (kz_account?.data?.id) {
      setDataSourceStateApp();
    }
    return () => {
      isSubscribed = false;
    };
  }, [kz_account, isCreateDrawerVisible]);

  function setDataSourceStateApp() {
    const req_data = {
      account_id: kz_account?.data?.id,
      owner_id: 'zuser-' + owner_id,
      method: 'GET',
    };
    //  if (!switchFinishedChecked) {
    //    req_data.state = "pending";
    //  }
    if (selectedUserId !== false) {
      req_data.owner_id = 'zuser-' + selectedUserId.replace('zuser-', '');
    }
    if (load_type) {
      req_data.load_type = load_type;
    }
    setLoading(true);
    zbrtContactApplications(req_data)
      .then((resp) => {
        if (isSubscribed) {
          setDataSourceApp(resp);
          console.log(
            `zbrtContactApplication kz_account.data.id: ${kz_account.data.id} resp: `,
            resp,
          );
        }
        setLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const columns_applications = [
    {
      title: '',
      key: 'type',
      render: (text, record) =>
        record.type && record.type === 'power_of_attorney_mchd'
          ? 'mchd'
          : record.type && record.type === 'power_of_attorney_file_signed'
          ? 'sign'
          : record.type && record.type === 'power_of_attorney_file_scan'
          ? 'scan'
          : null,
    },
    {
      title: formatMessage({ id: 'core.Full_name', defaultMessage: 'Full name' }),
      key: 'name',
      render: (text, record) => (
        <span style={{ color: record.delete_mark ? '#e30613' : 'black' }}>
          {record.middle_name
            ? record.last_name + ' ' + record.first_name + ' ' + record.middle_name
            : record.last_name + ' ' + record.first_name}
        </span>
      ),
      className: (text, record) => {
        return record.delete_mark ? 'textRed' : 'textBlack';
      },
    },
    {
      title: formatMessage({ id: 'core.CreatedDate', defaultMessage: 'Created' }),
      key: 'created',
      render: (text, record) => {
        return <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.created)}</Moment>;
      },
      sorter: (a, b) => a.created - b.created,
      defaultSortOrder: ['descend'],
      filteredValue: filteredInfo.created || null,
      onFilter: (value, record) => {
        if (
          (record?.application_state.includes('success') ||
            record?.application_state.includes('reject')) &&
          record?.created < value
        ) {
          return false;
        } else {
          return true;
        }
      },
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.LastEditDate', defaultMessage: 'Edited Date' }),
      key: 'modified',
      render: (text, record) =>
        record?.modified ? (
          <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.modified)}</Moment>
        ) : (
          <Moment format="YYYY-MM-DD HH:mm">{gregorianToDate(record?.created)}</Moment>
        ),
      sorter: (a, b) => a.modified - b.modified,
      align: 'center',
    },
    {
      title: '',
      key: 'files',
      align: 'center',
      render: (text, record) => {
        return (
          <div>
            {record.req_data.power_of_attorney_file_base64 ? (
              <Button type="link" style={{ color: settings.primaryColor }}>
                <Tooltip placement="topLeft" title={record.req_data.power_of_attorney_file_name}>
                  <a
                    href={
                      'data:' +
                      record.req_data.power_of_attorney_file_type +
                      ';base64,' +
                      record.req_data.power_of_attorney_file_base64
                    }
                    download={record.req_data.power_of_attorney_file_name}
                  >
                    <DownloadOutlined />
                  </a>
                </Tooltip>
              </Button>
            ) : null}
            {record.req_data.power_of_attorney_sig_file_base64 ? (
              <Button type="link" style={{ color: settings.primaryColor }}>
                <Tooltip
                  placement="topLeft"
                  title={record.req_data.power_of_attorney_sig_file_name}
                >
                  <a
                    href={
                      'data:' +
                      record.req_data.power_of_attorney_sig_file_type +
                      ';base64,' +
                      record.req_data.power_of_attorney_sig_file_base64
                    }
                    download={record.req_data.power_of_attorney_sig_file_name}
                  >
                    <DownloadOutlined />
                  </a>
                </Tooltip>
              </Button>
            ) : null}
          </div>
        );
      },
    },
    {
      title: formatMessage({ id: 'core.Application_state', defaultMessage: 'State' }),
      key: 'application_state',
      render: (text, record) => <span>{record.application_state}</span>,
      filteredValue: filteredInfo.application_state || null,
      onFilter: (value, record) => {
        return !(
          record.application_state.includes('success') ||
          record.application_state.includes('reject')
        );
      },
      align: 'center',
    },
    /*  {
      title: '',
      key: 'info',
      render: (text, record) => (
        <InfoCircleOutlined
          style={{ color: settings.primaryColor, marginLeft: '1em' }}
          onClick={() => {
            setRequestData(record);
            setIsRequestDetailsDrawerVisible(true);
          }}
        />
      ),
    }, */
  ];

  return (
    <Fragment>
      <Card
        hoverable
        className={styles.card}
        {...cardProps}
        extra={
          <Space align="center">
            <Button
              style={{ color: settings.primaryColor, marginRight: '1em' }}
              onClick={() => {
                console.log('Refresh Button click');
                setDataSourceStateApp();
              }}
              shape="circle"
              type="link"
              icon={<SyncOutlined />}
            />
            <Radio.Group
              style={{ marginLeft: 10 }}
              defaultValue={false}
              //  buttonStyle="solid"
              onChange={(e) => onSwitchStateChange(e.target.value)}
              options={[
                {
                  value: true,
                  label: formatMessage({
                    id: 'core.All',
                    defaultMessage: 'All',
                  }),
                },
                {
                  value: false,
                  label: formatMessage({
                    id: 'core.Pending',
                    defaultMessage: 'Pending',
                  }),
                },
              ]}
            />
          </Space>
        }
        title={formatMessage({
          id: 'core.Requests_dov',
          defaultMessage: 'Requests Powers of attorney',
        })}
      >
        <Card.Meta
          key="accountcontactaccountscardmeta"
          description={
            <Table
              key="accountcontactapplicationstable"
              rowKey={(record) => `contact_${record.id}`}
              dataSource={dataSourceApp?.data?.filter(isFilter())}
              columns={columns_applications}
              pagination={false}
              showHeader
              size="small"
              scroll={{ x: true }}
              loading={loading}
            />
          }
        />
      </Card>
      <Drawer
        title={
          <b style={{ color: settings.primaryColor }}>
            {requestData.middle_name
              ? requestData.last_name + ' ' + requestData.first_name + ' ' + requestData.middle_name
              : requestData.last_name + ' ' + requestData.first_name}
          </b>
        }
        width={isSmallDevice ? '100%' : '50%'}
        placement="right"
        onClose={onIsRequestDetailsDrawerVisible}
        open={isRequestDetailsDrawerVisible}
      >
        <ReactJson src={requestData} />
      </Drawer>
    </Fragment>
  );
};

export default connect(({ settings, kz_login, kz_children, child_account, kz_account }) => ({
  settings,
  kz_login,
  kz_children,
  child_account,
  kz_account,
}))(AccountPowerOfAttorneysTable);
