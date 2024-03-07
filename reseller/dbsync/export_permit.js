import { zbrtCustomsInside } from '@/pages/brt-portal/services/zbrt';
import { PageContainer } from '@ant-design/pro-components';
import * as _ from 'lodash';
import { useEffect, useState } from 'react';
import { connect, getDvaApp, useIntl } from 'umi';
import PageContainerExtra from '../../brt/components/PageContainerExtra';

const ExportPermit = (props) => {
  const { kz_account, authority } = props;
  const { formatMessage } = useIntl();

  const paginationJObj = {
    position: 'bottom',
    defaultPageSize: 100,
    showSizeChanger: true,
    pageSizeOptions: ['50', '100', '500'],
  };

  const [dataSource, setDataSource] = useState([]);
  const [dataSales, setDataSales] = useState([]);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
      getFreshRebuilds();
    }
  }, [kz_account, authority]);

  function getFreshRebuilds() {
    setDataSourceLoading(true);
    zbrtCustomsInside({
      account_id: kz_account.data.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtExportInside resp: ', resp.data);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const onSearchChange = (value) => {
    console.log('Value: ', value);
    if (value.length > 1) {
      const searchRes = _.filter(dataSales, (o) =>
        _.includes(_.toString(Object.values(o)).toLowerCase(), value.toLowerCase()),
      );
      setDataSource(searchRes);
    } else {
      setDataSource(dataSales);
    }
  };

  const redux_state = getDvaApp()._store.getState();

  return (
    <PageContainer
      breadcrumb={false}
      title={formatMessage({
        id: 'menu.svh.export_permit',
        defaultMessage: 'Export permit',
      })}
      extra={<PageContainerExtra />}
      key="pagewrapperaappp"
    >
      <div>
        <h1>
          <b>СТРАНИЦА В СТАДИИ РАЗРАБОТКИ</b>
        </h1>
      </div>
    </PageContainer>
  );
};

export default connect(({ settings, kz_account, brt_children, brt_account, authority }) => ({
  settings,
  kz_account,
  brt_children,
  brt_account,
  authority,
}))(ExportPermit);
