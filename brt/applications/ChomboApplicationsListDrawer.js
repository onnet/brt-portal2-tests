import { Fragment, useState, useEffect } from 'react';
import { reactJsonProps } from '@/pages/brt-portal/utils/props';
import { Switch, Card, Drawer, Spin, Table } from 'antd';
import ReactJson from 'react-json-view';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';
import Moment from 'react-moment';
import HeaderSearch from '@/pages/brt-portal/components/HeaderSearch';

import { cardProps } from '@/pages/brt-portal/utils/props';
import styles from '../style.less';
import gh_styles from '@/pages/brt-portal/components/HeaderSearch/globhead.less';

const DetailsDrawer = (props) => {
  const { settings, details, title, onDetailsDrawerClose, isDetailsDrawerVisible } = props;
  const [isPaginated, setIsPaginated] = useState({ position: 'bottom' });

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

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
  ];

  return (
    <Drawer
      title={
        details ? (
          <>
            <b style={{ color: settings.primaryColor }}>{title}</b>
          </>
        ) : null
      }
      width={isSmallDevice ? '100%' : '70%'}
      placement="right"
      onClose={onDetailsDrawerClose}
      open={isDetailsDrawerVisible}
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
                  dataSource={details}
                  columns={columns}
                  size="small"
              rowKey={(record) => record.id}
              pagination={isPaginated}
                />
          }
          />
	  </Card>
	  <Card hoverable className={styles.card} {...cardProps}>
	  {details ? <ReactJson src={details} {...reactJsonProps} /> : <Spin size="large" />}
	  </Card>
	  </>
    </Drawer>
  );
};

export default connect(({ settings }) => ({
  settings,
}))(DetailsDrawer);
