import { zbrt_system_monitor } from '@/pages/brt-portal/services/zbrt';
import { PageContainer } from '@ant-design/pro-components';
import { Fragment, useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import PageContainerExtra from '../../brt/components/page-container-extra';
import PortalStakeholders from './portal-stakeholders';

const DSSyncPortal = (props) => {
  const [syncInfo, setSyncInfo] = useState(false);

  const { formatMessage } = useIntl();

  const { kz_account } = props;

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
      getFreshCyncInfo();
    }
  }, [kz_account]);

  function getFreshCyncInfo() {
    setSyncInfo(false);
    zbrt_system_monitor({
      account_id: kz_account.data.id,
      doc_id: 'brt_dbs_sync_info',
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrt_system_monitor resp: ', resp);
        setSyncInfo(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
  }

  return syncInfo ? (
    <PageContainer
      breadcrumb={false}
      title={formatMessage({
        id: 'menu.dbsync.portal_mdm',
        defaultMessage: 'Portal - MDM',
      })}
      extra={<PageContainerExtra />}
      key="pagewrapperaappp"
    >
      <Fragment>
        <PortalStakeholders syncInfo={syncInfo} />
      </Fragment>
    </PageContainer>
  ) : null;
};

export default connect(({ kz_account }) => ({
  kz_account,
}))(DSSyncPortal);
