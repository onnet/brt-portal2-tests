import { zbrts } from '@/pages/brt-portal/services/zbrt';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { SaveOutlined, UndoOutlined } from '@ant-design/icons';
import { Button, Card } from 'antd';
import { Fragment, useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import { connect, useIntl } from 'umi';

const AccountRatesCard = (props) => {
  const [rates, setRates] = useState(false);
  const [updatedRates, setUpdatedRates] = useState(false);

  const { kz_login, kz_account, child_account, brt_child_account } = props;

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
          <ReactJson
            collapsed={1}
            src={rates}
            onEdit={
              kz_login?.data?.is_master_account
                ? (event) => {
                    console.log('ReactJson onEdit event: ', event);
                    setUpdatedRates(event.updated_src);
                  }
                : false
            }
            onAdd={
              kz_login?.data?.is_master_account
                ? (event) => {
                    console.log('ReactJson onAdd event: ', event);
                    setUpdatedRates(event.updated_src);
                  }
                : false
            }
            onDelete={
              kz_login?.data?.is_master_account
                ? (event) => {
                    console.log('ReactJson onDelete event: ', event);
                    setUpdatedRates(event.updated_src);
                  }
                : false
            }
          />
        }
      />
    </Card>
  ) : null;
};

export default connect(({ kz_login, kz_account, child_account, brt_child_account }) => ({
  kz_login,
  kz_account,
  child_account,
  brt_child_account,
}))(AccountRatesCard);
