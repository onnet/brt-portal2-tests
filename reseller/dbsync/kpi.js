import { zbrtCustomsInside } from '@/pages/brt-portal/services/zbrt';
import { PageContainer } from '@ant-design/pro-components';
import React, { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import PageContainerExtra from '../../brt/components/PageContainerExtra';
import finances from '../../assets/finances.png'
import instructions from '../../assets/instructions.png'
import investments from '../../assets/investments.png'
import production from '../../assets/production.png'
import railway from '../../assets/railway.png'
import resources from '../../assets/resources.png'
import warehouse_status from '../../assets/warehouse_status.png'
import styles from '../styles.module.css'

const KPI = (props) => {
  const { kz_account, authority } = props;
  const { formatMessage } = useIntl();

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
        console.log('zbrtCustomsInside resp: ', resp.data);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  return (
    <PageContainer
      breadcrumb={ false }
      title={ formatMessage({
        id: 'menu.kpi',
        defaultMessage: 'KPI',
      }) }
      extra={ <PageContainerExtra/> }
      key="pagewrapperaappp"
    >
      <div className={ styles.brtKpiHexagon }>
        <img
          src={ instructions }
          alt="instructions"
        />
        <img
          src={ finances }
          alt="finances"
        />
        <img
          src={ investments }
          alt="investments"
        />
        <img
          src={ production }
          alt="production"
        />
        <img
          src={ railway }
          alt="railway"
        />
        <img
          src={ resources }
          alt="resources"
        />
        <img
          src={ warehouse_status }
          alt="warehouse_status"
        />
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
}))(KPI);
