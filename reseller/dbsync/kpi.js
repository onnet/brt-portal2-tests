import { zbrtCustomsInside } from '@/pages/brt-portal/services/zbrt';
import { PageContainer } from '@ant-design/pro-components';
import React, { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import PageContainerExtra from '../../brt/components/PageContainerExtra';
import dashboard from '../../assets/klipartz.com.png'
import style from '../styles.module.css'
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

  const [isModalOpen, setIsModalOpen] = useState(false);
  const showModal = () => {
    setIsModalOpen(true);
  };
  const handleOk = () => {
    setIsModalOpen(false);
  };
  const handleCancel = () => {
    setIsModalOpen(false);
  };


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
      <div className={ style.gallery }>
        <img
          src="https://standoffarena.com/assets/images/users/680595.jpg?cache=1698151168"
          alt="#"
        />
        <img
          onClick={
            showModal
          }
          src="https://sun1-86.userapi.com/s/v1/ig2/F9PK3SAtNJu18SwuJVgR1fQf0QEDTw5bkluPwIrLSPfPx90NGZVbgN_1_kFSjX0WnIWGEin2YAFN0yt_CzNwgdhJ.jpg?size=200x200&quality=95&crop=104,0,417,417&ava=1"
          alt="#"
        />
        <Modal title="Basic Modal" open={isModalOpen} onOk={handleOk} onCancel={handleCancel}>
          <p>Some contents...</p>
          <p>Some contents...</p>
          <p>Some contents...</p>
        </Modal>
        <img
          src="https://standoffarena.com/assets/images/users/680595.jpg?cache=1698151168"
          alt="#"
        />
        <img
          src="https://standoffarena.com/assets/images/users/680595.jpg?cache=1698151168"
          alt="#"
        />
        <img
          src="https://standoffarena.com/assets/images/users/680595.jpg?cache=1698151168"
          alt="#"
        />
        <img
          src="https://standoffarena.com/assets/images/users/680595.jpg?cache=1698151168"
          alt="#"
        />
        <img
          src="https://standoffarena.com/assets/images/users/680595.jpg?cache=1698151168"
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
