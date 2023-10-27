import { zbrtDailyFeeManualDiscount } from '@/pages/brt-portal/services/zbrt';
import { DeleteOutlined, SaveOutlined, UndoOutlined } from '@ant-design/icons';
import { Button, InputNumber, Popconfirm } from 'antd';
import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';

const ServiceDiscountField = (props) => {
  const {
    settings,
    amount,
    child_account,
    daily_fee_doc_id,
    nomenclature_key,
    set_sales_state,
    noDiscountCostMoney,
  } = props;
  const [stateAmount, setStateAmount] = useState(amount);

  const { formatMessage } = useIntl();

  const saveValue = () => {
    console.log('saveValue: ', stateAmount);
  };

  const undoValue = (value) => {
    console.log('undoValue: ', value);
    setStateAmount(amount);
  };

  useEffect(() => {
    setStateAmount(amount);
  }, [amount]);

  return (
    <>
      <Popconfirm
        title={`${formatMessage({
          id: 'core.SaveThisDiscount',
          defaultMessage: 'Save this discount',
        })}?`}
        okText={formatMessage({ id: 'core.Save', defaultMessage: 'Save' })}
        cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
        onConfirm={() => {
          zbrtDailyFeeManualDiscount({
            method: 'POST',
            account_id: child_account.data?.id,
            daily_fee_doc_id: daily_fee_doc_id,
            nomenclature_key: nomenclature_key,
            data: {
              nomenclature_key: nomenclature_key,
              amount: stateAmount,
            },
          }).then((res) => {
            console.log('zbrtDailyFeeManualDiscount res: ', res);
            set_sales_state();
          });
        }}
      >
        <Button type="link">
          <SaveOutlined
            style={{ color: settings.primaryColor, marginRight: '0.2em' }}
            onClick={saveValue}
          />
        </Button>
      </Popconfirm>
      <UndoOutlined
        style={{ color: settings.primaryColor, marginRight: '0.2em' }}
        onClick={undoValue}
      />
      <InputNumber
        min={1}
        max={noDiscountCostMoney * 0.2}
        value={stateAmount}
        bordered={false}
        onChange={(value) => setStateAmount(value)}
      />

      <Popconfirm
        title={`${formatMessage({
          id: 'core.DeleteThisDiscount',
          defaultMessage: 'Delete this discount',
        })}?`}
        okText={formatMessage({ id: 'core.Delete', defaultMessage: 'Delete' })}
        cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
        onConfirm={() => {
          zbrtDailyFeeManualDiscount({
            method: 'DELETE',
            account_id: child_account.data?.id,
            daily_fee_doc_id: daily_fee_doc_id,
            nomenclature_key: nomenclature_key,
          }).then((res) => {
            console.log('zbrtDailyFeeManualDiscount DELETE res: ', res);
            set_sales_state();
          });
        }}
      >
        <Button type="link">
          <DeleteOutlined style={{ color: settings.primaryColor }} />
        </Button>
      </Popconfirm>
    </>
  );
};

export default connect(({ child_account }) => ({
  child_account,
}))(ServiceDiscountField);
