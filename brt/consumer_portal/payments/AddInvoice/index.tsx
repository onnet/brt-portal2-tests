import { zbrtsAPPI, zbrtsAPPIDoc } from '@/pages/brt-portal/services/zbrt';
import { PlusCircleOutlined } from '@ant-design/icons';
import { Form, InputNumber, Modal, Select, message } from 'antd';
import download from 'downloadjs';
import { useRef, useState } from 'react';
import { connect, useIntl } from 'umi';

import classNames from 'classnames';
import styles from './index.less';

const AddInvoice = (props) => {
  const [appiCreating, setAPPICreating] = useState(false);
  const [buttonDisabled, setButtonDisabled] = useState(true);
  const [form] = Form.useForm();

  const { kz_account, loadInvoices } = props;

  const inputRef = useRef(null);
  const { formatMessage } = useIntl();

  const [amount, setAmount] = useState(false);
  const [agrmType, setAgrmType] = useState(false);
  const [searchMode, setSearchMode] = useState(false);

  const inputClass = classNames(styles.input, {
    [styles.show]: searchMode,
  });

  const { confirm } = Modal;

  const onInputChange = (val) => {
    const reg = /^-?\d*(\.\d*)?$/;
    console.log('onInputChange2 val: ', val);
    if ((!Number.isNaN(val) && reg.test(val)) || val === '' || val === '-') {
      setAmount(val);
    } else {
      message.error(`${val} is not a number`);
    }
  };

  const [open, setOpen] = useState(false);
  const showModal = () => {
    setOpen(true);
    form.resetFields();
    setButtonDisabled(true);
  };
  const hideModal = () => {
    setOpen(false);
    setAgrmType(false);
    setAmount(false);
  };

  const handleChange = (val) => {
    console.log('handleChange val: ', val);
    setAgrmType(val);
    console.log('handleChange props: ', props);
  };

  const createInvoice = () => {
    setOpen(false);
    console.log('OK');
    setAPPICreating(true);
    zbrtsAPPI({
      account_id: kz_account.data.id,
      method: 'PUT',
      data: { appi_amount: amount, agrm_type: agrmType },
    })
      .then((resp) => {
        console.log('zbrtsAPPI PUT resp: ', resp);
        zbrtsAPPIDoc({
          account_id: kz_account.data.id,
          doc_id: resp.data.id,
        }).then((resp2) => {
          console.log('zbrtsAPPIDoc PUT resp2: ', resp2);
          download(resp2, `${resp.data.id}.pdf`, 'application/pdf');
          setAPPICreating(false);
          setAgrmType(false);
          setAmount(false);
          loadInvoices();
        });
      })
      .catch(() => console.log('Oops zbrtsAPPI PUT errors!'));
  };

  const onFormFieldsChange = () => {
    const hasErrors =
      !amount || !agrmType || form.getFieldsError().some((field) => field.errors.length > 0);
    setButtonDisabled(hasErrors);
  };

  return (
    <>
      <div
        className={styles.headerSearch}
        style={props.style}
        onClick={() => {
          setSearchMode(true);
          if (inputRef.current) {
            inputRef.current.focus();
          }
        }}
      >
        <PlusCircleOutlined
          key="Icon"
          style={{
            cursor: 'pointer',
          }}
          onClick={showModal}
        />
      </div>
      <Modal
        title={formatMessage({
          id: 'core.Prepayment_invoice',
          defaultMessage: 'Prepayment invoice',
        })}
        width={405}
        open={open}
        onOk={createInvoice}
        onCancel={hideModal}
        okText={formatMessage({ id: 'core.Create', defaultMessage: 'Create' })}
        okButtonProps={{ disabled: buttonDisabled }}
        cancelText={formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
      >
        <Form form={form} onFieldsChange={onFormFieldsChange}>
          <Form.Item
            label={formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' })}
            rules={[{ required: true, message: 'Please input amount!' }]}
            name="amount"
          >
            <InputNumber
              //  ref={inputRef}
              onChange={onInputChange}
              placeholder={formatMessage({
                id: 'core.InputAmount',
                defaultMessage: 'Input amount',
              })}
              style={{ marginLeft: '8.2em', width: '170px' }}
              min={1}
            />
          </Form.Item>
          <Form.Item
            label={formatMessage({
              id: 'core.select_agrm_type',
              defaultMessage: 'Select agreement type',
            })}
            //  style={{ width: '170px' }}
            rules={[{ required: true, message: 'Please select agreement type!' }]}
            name="agrm_type"
          >
            <Select
              key="agrmSelectTYpeKey"
              value={agrmType}
              placeholder={formatMessage({
                id: 'core.select_agrm_type',
                defaultMessage: 'Select agreement type',
              })}
              style={{ marginLeft: '1em', width: '170px' }}
              defaultActiveFirstOption={false}
              filterOption={false}
              onChange={handleChange}
              onSelect={handleChange}
            >
              <Select.Option key="teo">Услуги ТЛЦ ТЭО</Select.Option>
              <Select.Option key="ts">Услуги ТЛЦ ТС</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default connect(({ kz_account, brt_account }) => ({
  kz_account,
  brt_account,
}))(AddInvoice);
