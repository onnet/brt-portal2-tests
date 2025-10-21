import { Fragment, useState, useEffect } from 'react';
import { reactJsonProps } from '@/pages/brt-portal/utils/props';
import { Switch, Card, Drawer, Spin, Table, Tooltip, Popconfirm, message } from 'antd';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import Moment from 'react-moment';
import HeaderSearch from '@/pages/brt-portal/components/HeaderSearch';
import { chomboApiApplication, chomboApiApplicationsList, zbrtLastMileDeliveryApplication } from '@/pages/brt-portal/services/zbrt';
import {
  CloseCircleOutlined,
  EditOutlined,
  InfoCircleOutlined,
  PercentageOutlined,
  PlusCircleOutlined,
  TruckOutlined,
  DeleteOutlined,
} from '@ant-design/icons';

import { cardProps } from '@/pages/brt-portal/utils/props';
import styles from '../style.less';
import gh_styles from '@/pages/brt-portal/components/HeaderSearch/globhead.less';

const ChomboApplicationsListDrawer = (props) => {
  const { settings, kz_account, child_account, title, onDetailsDrawerClose, isDetailsDrawerVisible } = props;
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });
  const [dataSourceLoading, setDataSourceLoading] = useState(false);
  const [chomboApplicationsList, setChomboApplicationsList] = useState(false);

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  function UpdateChomboApplicationsList() {
	  console.log("UpdateChomboApplicationsList run !!!!!!!!!!!!!!!!");
    chomboApiApplicationsList({
      account_id: child_account?.data?.id || kz_account?.data?.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('chomboApiApplicationsList resp: ', resp);
        if (resp.status === 'success') {
                    console.log('chomboApiApplicationsListDrawer resp.data: ', resp.data);
                    setChomboApplicationsList(resp?.data);
        } else {
          //          setDataSourceApp([]);
        }
        setDataSourceLoading(false);
      })
      .catch(() => {
        console.log('Oops chomboApiApplicationsList errors!');
      });
  }

  const handlePagination = (e) => {
    if (e) {
      setIsPaginated({ position: 'bottom' });
    } else {
      setIsPaginated(false);
    }
  };

  const columns = [
    {     
      title: 'order_date',
      key: 'order_date',
      defaultSortOrder: ['descend'],
      sorter: (a, b) => {
        if (new Date(a.order_date) < new Date(b.order_date)) return -1;
        if (new Date(a.order_date) > new Date(b.order_date)) return 1;
        return 0;
      },
      render: (text, record) => (
	      <Moment format="YYYY-MM-DD HH:mm">{record.order_date}</Moment>
      ),
    },
    {     
      title: 'status',
      key: 'status',
      sorter: (a, b) => a.status?.localeCompare(b.status),
      render: (text, record) => (
	      <span>{record.status}</span>
      ),
    },
    {     
      title: 'departure_terminal',
      key: 'departure_terminal',
      render: (text, record) => (
	      <span>{record.route?.departure_terminal?.name }</span>
      ),
      ellipsis: true,
    },
    {     
      title: 'delivery',
      key: 'delivery',
      render: (text, record) => (
	      <span>{record.route?.delivery?.consignee_name }</span>
      ),
      ellipsis: true,
    },
    {     
      title: 'application_syncid',
      key: 'application_syncid',
      render: (text, record) => (
	      <span>{(typeof record.application_syncid) === "string" ? record.application_syncid : record.id}</span>
      ),
    },
    {
      key: 'delete',
      render: (text, record) => (
          <Tooltip
            title={formatMessage({
              id: 'core.transport_services.DeleteApp',
              defaultMessage: 'Delete Application',
            })}
          >
            <Popconfirm
              title={formatMessage({
                id: 'core.transport_services.DeleteApp',
                defaultMessage: 'Delete Application',
              })}
              description={formatMessage({
                id: 'core.transport_services.DeleteAppConfirm',
                defaultMessage: 'Are you ',
              })}
              onConfirm={() => deleteApplication(record)}
              okText={formatMessage({
                id: 'core.transport_services.Delete',
                defaultMessage: 'Yes, Delete!',
              })}
              cancelText={formatMessage({
                id: 'core.No',
                defaultMessage: 'No',
              })}
            >
              <DeleteOutlined
                style={{ color: settings.primaryColor, marginLeft: '1em' }}
              />
            </Popconfirm>
          </Tooltip>
      ),
      hidden: false,
    },
  ];

  const deleteApplication = (application) => {
    console.log('Delete applicationDataBag: ', application);
    console.log('Delete applicationDataBag application.application_syncid: ', application.application_syncid);
    setDataSourceLoading(true);
    chomboApiApplication({
      account_id: child_account?.data?.id || kz_account?.data?.id,
      method: 'DELETE',
      application_id: application.application_syncid,
    }).then((result) => {
      console.log('chomboApiApplication result: ', result);
      message.success(
        formatMessage({
          id: 'core.RequestSent', 
          defaultMessage: 'Request Sent',
        }) + '!',
      );
      UpdateChomboApplicationsList();
    }); 
  };

  const onDrawerCloseChomboApplicationsList = () => {
    setChomboApplicationsList(false);
    onDetailsDrawerClose();
  };    

  const onFfterOpenChange = () => {
      console.log("onFfterOpenChange !!!!!!!!!!!!!!!! isDetailsDrawerVisible", isDetailsDrawerVisible);
	  if (isDetailsDrawerVisible) UpdateChomboApplicationsList();
  }

  return (
    <Drawer
      title={
        chomboApplicationsList ? (
          <>
            <b style={{ color: settings.primaryColor }}>{title}</b>
          </>
        ) : null
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onDrawerCloseChomboApplicationsList}
      open={isDetailsDrawerVisible}
      afterOpenChange={onFfterOpenChange}
    >
	  <>
	  <Card hoverable className={styles.card} {...cardProps}>
	  <Card.Meta
          title={
            <Fragment>
              {!isSmallDevice
                ? formatMessage({
                    id: 'core.ChomoRegisteredApplications',
                    defaultMessage: 'Chombo registered applications',
                  })
                : null}

              <p style={{ float: 'right', display: 'inline-flex' }}>
                {!isSmallDevice
                  ? `${formatMessage({
                      id: 'core.pagination',
                      defaultMessage: 'pagination',
                    })}: `
                  : null}
                <Switch
                  style={{ marginLeft: '1em', marginTop: '0.4em' }}
                  checked={!!isPaginated}
                  onChange={handlePagination}
                  size="small"
                />
              </p>
            </Fragment>
          }
          description={
                 <Table
                  dataSource={chomboApplicationsList}
		  loading={dataSourceLoading}
                  columns={columns}
                  size="small"
              rowKey={(record) => record.id}
              pagination={isPaginated}
                />
          }
          />
	  </Card>
	  <Card hoverable className={styles.card} {...cardProps}>
	  {chomboApplicationsList ? <ReactJson src={chomboApplicationsList} {...reactJsonProps} /> : <Spin size="large" />}
	  </Card>
	  </>
    </Drawer>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account
}))(ChomboApplicationsListDrawer);
