import { DeleteOutlined, SaveOutlined, UndoOutlined } from '@ant-design/icons';
import { InputNumber, Typography } from 'antd';
import { useState } from 'react';
import { connect } from 'umi';

const { Paragraph } = Typography;

const ServiceDiscountField = (props) => {
  const { settings, amount, child_account } = props;
  const [stateAmount, setStateAmount] = useState(amount);

  const saveValue = () => {
    console.log('saveValue: ', stateAmount);
  };

  const undoValue = (value) => {
    console.log('undoValue: ', value);
    setStateAmount(amount);
  };

  return (
    <>
      <SaveOutlined
        style={{ color: settings.primaryColor, marginRight: '0.2em' }}
        onClick={saveValue}
      />
      <UndoOutlined
        style={{ color: settings.primaryColor, marginRight: '0.2em' }}
        onClick={undoValue}
      />
      <InputNumber
        min={1}
        max={999999999}
        value={stateAmount}
        bordered={false}
        onChange={(value) => setStateAmount(value)}
      />
      <DeleteOutlined style={{ color: settings.primaryColor }} />
    </>
  );
};

export default connect(({ child_account }) => ({
  child_account,
}))(ServiceDiscountField);
