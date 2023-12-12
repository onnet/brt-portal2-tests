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
import schemaSVX from "@/pages/brt-portal/assets/warehouse_layout.jpg";
import { Modal } from "antd";

const KPI = (props) => {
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
        console.log('zbrtCustomsInside resp: ', resp.data);
        setDataSales(resp.data);
        setDataSource(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  return (
    <PageContainer
      className={styles.kpiPage}
      breadcrumb={ false }
      title={ formatMessage({
        id: 'menu.kpi',
        defaultMessage: 'KPI',
      }) }
      extra={ <PageContainerExtra/> }
      key="pagewrapperaappp"
    >
      <div className={ styles.gallery }>
        <img
          src={ instructions }
          alt="#"
        />
        <img
          src={ finances }
          alt="#"
        />
        <img
          src={ investments }
          alt="#"
        />
        <img
          src={ production }
          alt="#"
        />
        <img
          src={ railway }
          alt="#"
        />
        <img
          src={ resources }
          alt="#"
        />
        <img
          src={ warehouse_status }
          alt="#"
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
