import React, { useRef, useState } from 'react';
import { useIntl, connect } from 'umi';
import { AutoComplete, Input, Popconfirm, message, Modal } from 'antd';
import {
  PlusCircleOutlined,
  DownloadOutlined,
  ExclamationCircleOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import useMergeValue from 'use-merge-value';
import download from 'downloadjs';
import numeral from 'numeral';
import { AutoCompleteProps } from 'antd/es/auto-complete';
import { zbrtsAPPI, zbrtsAPPIDoc } from '@/pages/brt-portal/services/zbrt';

import classNames from 'classnames';
import styles from './index.less';

const AddInvoice = (props) => {
  const [appiCreating, setAPPICreating] = useState(false);

  const { kz_account, loadInvoices } = props;

  const inputRef = useRef(null);
  const { formatMessage } = useIntl();

  const [value, setValue] = useMergeValue('', {
    value: props.value,
  });

  const [searchMode, setSearchMode] = useMergeValue('', {
    value: props.open,
  });

  const inputClass = classNames(styles.input, {
    [styles.show]: searchMode,
  });

  const { confirm } = Modal;

  const onInputChange = (val) => {
    const reg = /^-?\d*(\.\d*)?$/;
    if ((!isNaN(val) && reg.test(val)) || val === '' || val === '-') {
      setValue(val);
    } else {
      message.error(`${val} is not a number`);
    }
  };

  const MaybeInvoice = () => {
    confirm({
      title: formatMessage({
        id: 'core.do_you_want_to_create_invoice',
        defaultMessage: 'Do you want to create an invoice?',
      }),
      icon: <ExclamationCircleOutlined />,
      content: `${formatMessage({ id: 'core.Amount', defaultMessage: 'Amount' })}: ${numeral(value)
        .format('0,0.00')
        .replace(/,/g, ' ')}`,
      onOk() {
        console.log('OK');
        setAPPICreating(true);
        zbrtsAPPI({
          account_id: kz_account.data.id,
          method: 'PUT',
          data: { appi_amount: value },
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
              setValue('');
              loadInvoices();
            });
          })
          .catch(() => console.log('Oops zbrtsAPPI PUT errors!'));
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };

  return (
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
      {!value ? (
        <PlusCircleOutlined
          key="Icon"
          style={{
            cursor: 'pointer',
          }}
        />
      ) : appiCreating ? (
        <LoadingOutlined
          key="Icon"
          style={{
            cursor: 'pointer',
          }}
        />
      ) : (
        <DownloadOutlined
          key="Icon"
          style={{
            cursor: 'pointer',
          }}
          onClick={MaybeInvoice}
        />
      )}
      <AutoComplete
        key="AutoComplete"
        className={inputClass}
        value={value}
        style={{
          height: 26,
          marginTop: -6,
        }}
        onChange={onInputChange}
      >
        <Input
          ref={inputRef}
          placeholder={formatMessage({ id: 'core.InputAmount', defaultMessage: 'Input amount' })}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              console.log('onKeyDown Enter', value);
              MaybeInvoice();
            }
          }}
          onBlur={() => {
            console.log('onBlur', value);
            if (value) console.log('onBlur value.length', value.length);
            if (!value || value.length === 0) setSearchMode(false);
          }}
        />
      </AutoComplete>
    </div>
  );
};

export default connect(({ kz_account, brt_account }) => ({
  kz_account,
  brt_account,
}))(AddInvoice);
