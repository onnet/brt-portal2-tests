import { zbrtContactApplications } from '@/pages/brt-portal/services/zbrt';
import { cardProps } from '@/pages/brt-portal/utils/props';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { Card, Table, Tag } from 'antd';
import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import styles from './style.less';
import { reduce } from 'lodash';

const AccountContactApplicationsTable = (props) => {
  const [dataSourceApp, setDataSourceApp] = useState([]);
  const { formatMessage } = useIntl();

  const { isCreateDrawerVisible, settings, child_account } = props;

  let isSubscribed = true;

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
    zbrtContactApplications({
      account_id: child_account?.data?.id,
      method: 'GET',
    })
      .then((resp) => {
        if (isSubscribed) {
          setDataSourceApp(resp);
          console.log(
            `zbrtContactApplication child_account.data.id: ${child_account.data.id} resp: `,
            resp,
          );
        }
      })
      .catch(() => console.log('Oops errors!'));
  }

  const columns_applications = [
    {
      title: formatMessage({ id: 'core.Full_name', defaultMessage: 'Full name' }),
      key: 'name',
      render: (text, record) => (
        <span
          style={{color: 
            record.delete_mark ?
              '#e30613'
            :
              'black'
          }}>
          {record.middle_name
            ? record.last_name + ' ' + record.first_name + ' ' + record.middle_name
            : record.last_name + ' ' + record.first_name}
        </span>
      ),
      className: (text, record) => {
        record.delete_mark ?
        "textRed"
        :
        "textBlack"
      }
    },
    {
      title: formatMessage({ id: 'core.Position', defaultMessage: 'Position' }),
      key: 'position',
      render: (text, record) => <span>{record.position}</span>,
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Phone', defaultMessage: 'Phone' }),
      key: 'work_phone',
      render: (text, record) => {
        return record.work_phone ? (
          <Tag
            key={record.work_phone}
            color1={settings.primaryColor}
            style={{ marginRight: '0.5em' }}
          >
            {record.work_phone}
          </Tag>
        ) : null;
      },
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Email', defaultMessage: 'Email' }),
      key: 'email',
      align: 'center',
      render: (text, record) => {
        return email ? (
          <Tag key={record.email} color1={settings.primaryColor} style={{ marginRight: '0.5em' }}>
            <a href={`mailto:${record.email}`}>{record.email}</a>
          </Tag>
        ) : null;
      },
      align: 'center',
    },
    {
      title: formatMessage({ id: 'core.Portal', defaultMessage: 'Portal' }),
      key: 'brt_www',
      align: 'center',
      render: (text, record) =>
        record.brt_www ? (
          <CheckOutlined style={{ color: settings.primaryColor }} />
        ) : (
          <CloseOutlined style={{ color: settings.primaryColor }} />
        ),
    },
    {
      title: formatMessage({ id: 'core.TOS', defaultMessage: 'TOS' }),
      key: 'tos_www',
      align: 'center',
      render: (text, record) =>
        record.tos_www ? (
          <CheckOutlined style={{ color: settings.primaryColor }} />
        ) : (
          <CloseOutlined style={{ color: settings.primaryColor }} />
        ),
    },
    {
      title: formatMessage({ id: 'core.Application_state', defaultMessage: 'State' }),
      key: 'application_state',
      render: (text, record) => <span>{record.application_state}</span>,
    },
  ];

  return (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        key="accountcontactaccountscardmeta"
        title={formatMessage({
          id: 'core.Contact_applications',
          defaultMessage: 'Contact Applications',
        })}
        description={
          <Table
            key="accountcontactapplicationstable"
            rowKey={(record) => `contact_${record.id}`}
            dataSource={dataSourceApp.data}
            columns={columns_applications}
            pagination={false}
            showHeader
            size="small"
            scroll={{ x: true }}
          />
        }
      />
    </Card>
  );
};

export default connect(({ settings, kz_login, kz_children, child_account }) => ({
  settings,
  kz_login,
  kz_children,
  child_account,
}))(AccountContactApplicationsTable);
