import React, { useState, useEffect, Fragment } from 'react';
import ReactJson from 'react-json-view';
import * as _ from 'lodash';
import { useMediaQuery } from 'react-responsive';
import numeral from 'numeral';
import { useIntl, connect } from 'umi';
import { Drawer, Collapse, Card, Button, Table } from 'antd';
import { SyncOutlined, UndoOutlined, SaveOutlined } from '@ant-design/icons';
import { zbrts } from '@/pages/brt-portal/services/zbrt';
import { reactJsonProps } from 'onnet-portal/core/utils/props';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import { branchEndObjects } from '@/pages/onnet-portal/core/utils/subroutine';

const { Panel } = Collapse;

const AccountRatesCard = (props) => {
  const [rates, setRates] = useState(false);
  const [updatedRates, setUpdatedRates] = useState(false);

  const { settings, kz_login, kz_account, child_account, brt_child_account } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      if (child_account.data) {
        getFreshRates();
      }
    }
  }, [kz_account, brt_child_account, child_account]);

  function getFreshRates() {
    setRates(false);
    zbrts({
      account_id: child_account.data.id,
      doc_id: 'zbrt_rates',
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrts resp: ', resp);
        setRates(resp.data);
      })
      .catch(() => console.log('Oops errors!'));
  }

  // is_master_account

  //  const onEdit = () => {
  //    if (kz_login?.data?.is_master_account) {
  //  };

  const render2Content = (value, row, index) => {
    console.log(row);
    const obj = {
      children: value,
      props: {},
    };
    if (row.tree_num === '1.' || row.tree_num === '1.1') {
      console.log('inside 1.');
      obj.props.colSpan = 4;
    }
    console.log('obj: ', obj);
    return obj;
  };

  const render31Content = (value, row, index) => {
    console.log(row);
    const obj = {
      children: value,
      props: {},
    };
    if (row.tree_num === '1.' || row.tree_num === '1.1') {
      obj.props.colSpan = 0;
    }
    return obj;
  };

  const columns = [
    {
      title: '№',
      dataIndex: 'tree_num',
    },
    {
      title: 'Прайс-лист на услуги ООО «ТЛЦ «Белый Раст»',
      colSpan: 2,
      dataIndex: 'service_name',
      render: render2Content,
    },
    {
      title: 'Тарифы в руб, с НДС',
      children: [
        {
          title: '20 фут',
          dataIndex: 'companyAddress',
          key: '20ft',
          width: 200,
          render: render31Content,
        },
        {
          title: '40 фут',
          dataIndex: 'companyName',
          key: '40ft',
          render: render31Content,
        },
      ],
    },
  ];

  const data = [];

  data.push({
    key: '1.',
    tree_num: '1.',
    service_name: 'Комплекс терминальных услуг',
    colSpan: 4,
  });
  data.push({
    key: '1.1',
    tree_num: '1.1',
    service_name: 'По прибытию',
    colSpan: 4,
  });
  data.push({
    key: '1.1.1',
    tree_num: '1.1.1',
    service_name: 'Универсальные контейнеры',
    colSpan: 4,
  });

  console.log(data);

  return rates ? (
    <Card hoverable className={styles.card} {...cardProps}>
      <Card.Meta
        title={
          <Fragment>
            {formatMessage({
              id: 'core.Rates',
              defaultMessage: 'Rates',
            })}
            {kz_login?.data?.is_master_account ? (
              <Button
                type="link"
                style={{ float: 'right' }}
                onClick={() => {
                  console.log('UndoOutlined clicked');
                  setUpdatedRates(false);
                  getFreshRates();
                }}
                disabled={!updatedRates}
              >
                <UndoOutlined />
              </Button>
            ) : null}
            {kz_login?.data?.is_master_account ? (
              <Button
                type="link"
                style={{ float: 'right' }}
                onClick={() => {
                  console.log('SaveOutlined clicked updatedRates: ', updatedRates);
                  zbrts({
                    account_id: child_account.data.id,
                    doc_id: 'zbrt_rates',
                    method: 'POST',
                    data: updatedRates,
                  })
                    .then((resp) => {
                      console.log('zbrts resp: ', resp);
                      setRates(resp.data);
                      setUpdatedRates(false);
                    })
                    .catch(() => console.log('Oops errors!'));
                }}
                disabled={!updatedRates}
              >
                <SaveOutlined />
              </Button>
            ) : null}
          </Fragment>
        }
        description={
          <Fragment>
            <Table columns={columns} dataSource={data} bordered />
          </Fragment>
        }
      />
    </Card>
  ) : null;
};

export default connect(({ settings, kz_login, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_login,
  kz_account,
  child_account,
  brt_child_account,
}))(AccountRatesCard);
