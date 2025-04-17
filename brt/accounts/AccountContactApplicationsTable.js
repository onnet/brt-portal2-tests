import { zbrtContactApplications } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { dateToGregorian, gregorianToDate } from '@/pages/brt-portal/utils/subroutine';
import {
  DeleteOutlined,
  EditOutlined,
  InfoCircleOutlined,
  StopOutlined,
  SyncOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { Button, Card, Drawer, Radio, Space, Table, Tag } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import styles from '../style.less';

const AccountContactApplicationsTable = (props) => {
  const [dataSourceApp, setDataSourceApp] = useState([]);
  const [dataSourceAppAll, setDataSourceAppAll] = useState([]);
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

  const { isCreateDrawerVisible, isFilter, settings, child_account, selectedUserId, load_type } =
    props;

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

  const onRadioTypeChange = (value) => {
    console.log('dataSourceAppAll: ', dataSourceAppAll);
    console.log('value: ', value);
    setRadioTypeCheck(value);
    if (value === 'all') setDataSourceApp(dataSourceAppAll);
    else setDataSourceApp(dataSourceAppAll.filter((x) => x.type === value));
  };

  useEffect(() => {
    isSubscribed = true;
    if (child_account?.data?.id && isCreateDrawerVisible) {
      //      setDataSourceStateApp();
    }
    return () => {
      isSubscribed = false;
    };
  }, [radioTypeCheck]);

  useEffect(() => {
    isSubscribed = true;
    if (child_account?.data?.id && isCreateDrawerVisible) {
      setDataSourceStateApp();
    }
    return () => {
      isSubscribed = false;
    };
  }, [child_account, isCreateDrawerVisible]);

  function setDataSourceStateApp() {
    let req_data = {
      account_id: child_account?.data?.id,
      method: 'GET',
      doc_type: 'client_doc',
    };
    //  if (!switchFinishedChecked) {
    //    req_data.state = "pending";
    //  }
    if (radioTypeCheck !== 'all') {
      req_data.type = radioTypeCheck;
    }
    console.log('load_type: ', load_type);
    if (selectedUserId && selectedUserId !== false) {
      console.log('selectedUserId: ', 'zuser-' + selectedUserId.replace('zuser-', ''));
      req_data.owner_id = 'zuser-' + selectedUserId.replace('zuser-', '');
    }
    if (load_type) {
      req_data.load_type = load_type;
    }
    //  req_data.type = "block";
    setLoading(true);
    zbrtContactApplications(req_data)
      .then((resp) => {
        if (isSubscribed) {
          setDataSourceAppAll(resp.data);
          if (radioTypeCheck === 'all') setDataSourceApp(resp.data);
          else setDataSourceApp(resp.data.filter((x) => x.type === radioTypeCheck));
          console.log(
            `zbrtContactApplication child_account.data.id: ${child_account.data.id} resp: `,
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
        record.type && record.type === 'create' ? (
          <UserAddOutlined />
        ) : record.type && record.type === 'edit' ? (
          <EditOutlined />
        ) : record.type && record.type === 'delete' ? (
          <DeleteOutlined />
        ) : record.type && record.type === 'block' ? (
          <StopOutlined />
        ) : null,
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
        record.delete_mark ? 'textRed' : 'textBlack';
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
      title: formatMessage({ id: 'core.Email', defaultMessage: 'Email' }),
      key: 'email',
      align: 'center',
      render: (text, record) => {
        return record.email ? (
          <Tag key={record.email} color1={settings.primaryColor} style={{ marginRight: '0.5em' }}>
            <a href={`mailto:${record.email}`}>{record.email}</a>
          </Tag>
        ) : null;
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
    {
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
    },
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
            <div style={{ fontSize: 24, marginTop: -4, color: settings.primaryColor }}> | </div>
            {/*  <Switch
              key={`switch_finished`}
              checked={switchFinishedChecked}
              onChange={(checked) => {
                console.log(checked);
                onSwitchStateChange(checked);
              }}
              //  loading={expDataSourceLoading}
              //  style={{ marginLeft: '0.5em', marginTop: '0.2em' }}
              size="middle"
              checkedChildren={formatMessage({
                id: 'core.Pending',
                defaultMessage: 'Pending',
              })}
              unCheckedChildren={formatMessage({
                id: 'core.All',
                defaultMessage: 'All',
              })}
              //  disabled={!authority?.currentAuthority?.includes('allow_update_requests')}
            /> */}
            <Radio.Group onChange={(e) => onRadioTypeChange(e.target.value)} value={radioTypeCheck}>
              <Radio value="all">All</Radio>
              <Radio value="create">Create</Radio>
              <Radio value="edit">Edit</Radio>
              <Radio value="delete">Delete</Radio>
              <Radio value="block">Block</Radio>
            </Radio.Group>
          </Space>
        }
        title={formatMessage({
          id: 'core.Contact_applications_requests',
          defaultMessage: 'Contact Applications Requests',
        })}
      >
        <Card.Meta
          key="accountcontactaccountscardmeta"
          description={
            <Table
              key="accountcontactapplicationstable"
              rowKey={(record) => `contact_${record.id}`}
              dataSource={dataSourceApp?.filter(isFilter())}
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

export default connect(({ settings, kz_login, kz_children, child_account }) => ({
  settings,
  kz_login,
  kz_children,
  child_account,
}))(AccountContactApplicationsTable);
