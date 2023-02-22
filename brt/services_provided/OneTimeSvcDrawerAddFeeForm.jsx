import React, { useState, useEffect, Fragment, forwardRef } from 'react';
import * as _ from 'lodash';
import Moment from 'react-moment';
import { useMediaQuery } from 'react-responsive';
import { useIntl, connect } from 'umi';
import moment from 'moment';
import numeral from 'numeral';
import {
  DatePicker,
  Drawer,
  Card,
  Table,
  Button,
  Form,
  InputNumber,
  Switch,
  Popconfirm,
} from 'antd';
import { PlusCircleOutlined, DeleteOutlined } from '@ant-design/icons';
import { gregorianToDate, dateToGregorian } from 'onnet-portal/core/utils/subroutine';
import {
  ledgers_by_source,
  zbrtLedgersDebit,
  zbrtLedgers,
  zbrtDailyFeeManualService,
} from '@/pages/brt-portal/services/zbrt';
import { cardProps } from 'onnet-portal/core/utils/props';
import styles from 'onnet-portal/core/style.less';
import HeaderSearch from 'onnet-portal/core/components/HeaderSearch';
import gh_styles from 'onnet-portal/core/components/HeaderSearch/globhead.less';

let OneTimeSvcDrawerAddFeeForm = (props) => {
  const {
    child_account,
    today,
    setDataSourceLoading,
    selectedService,
    setLedgersState,
    SetSalesState,
    setSelectedService,
    createdFrom,
    createdTo,
    dailyFeeDocId,
    dailyFeeDocDate,
  } = props;

  const [form] = Form.useForm();

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    console.log('Inside Form useEffect 2');
  }, [today]);

  const handleSubmit = (values) => {
    console.log('Submit values: ', values);
    console.log(
      'Submit blank df doc id: ',
      `${values.feedate.format('YYYYMMDD')}-dailyfee-00000000000000000000000000000000`,
    );
    setDataSourceLoading(true);
    zbrtDailyFeeManualService({
      method: 'POST',
      account_id: child_account.data?.id,
      daily_fee_doc_id: dailyFeeDocId
        ? dailyFeeDocId
        : `${values.feedate.format('YYYYMMDD')}-dailyfee-00000000000000000000000000000000`,
      nomenclature_key: selectedService.nomenclature_key,
      data: {
        nomenclature_key: selectedService.nomenclature_key,
        quantity: values.quantity,
        rate_jobj: selectedService,
      },
    })
      //    zbrtLedgersDebit({
      //      method: 'PUT',
      //      account_id: child_account.data?.id,
      //      data: {
      //        amount: selectedService.rate * values.quantity,
      //        description: selectedService.nomenclature_key,
      //        metadata: {
      //          rate_jobj: selectedService,
      //        },
      //        source: {
      //          service: 'manual_addons',
      //          id: selectedService.nomenclature_key,
      //        },
      //        usage: {
      //          type: 'manual_addon',
      //          quantity: values.quantity,
      //          unit: 'unit',
      //        },
      //        period: {
      //          start: dateToGregorian(values.feedate.toDate()),
      //        },
      //      },
      //    })
      .then((res) => {
        //      console.log('zberLedgersDebit res: ', res);
        console.log('zbrtDailyFeeManualService res: ', res);
        setLedgersState();
        SetSalesState();
        setDataSourceLoading(false);
        form.resetFields();
      });
    form.resetFields();
    setSelectedService(false);
  };

  const handleReset = () => {
    form.resetFields();
    setSelectedService(false);
  };

  return (
    <Form
      form={form}
      name="horizontal_login"
      layout="inline"
      onFinish={handleSubmit}
      initialValues={{ quantity: 1, feedate: today }}
    >
      <Form.Item
        name="quantity"
        label={<span>{formatMessage({ id: 'core.Quantity', defaultMessage: 'Quantity' })}</span>}
      >
        <InputNumber min={1} max={10000} />
      </Form.Item>

      <Form.Item
        name="feedate"
        label={<span>{formatMessage({ id: 'core.FeeDate', defaultMessage: 'Fee date' })}</span>}
      >
        <DatePicker
          format="DD.MM.YYYY"
          style={{ marginLeft: '1em', display: 'inline-flex' }}
          disabled={dailyFeeDocId ? true : false}
          disabledDate={(current) => {
            return createdFrom >= current || createdTo <= current;
          }}
        />
      </Form.Item>

      <Form.Item shouldUpdate>
        {() => (
          <Button type="primary" htmlType="submit">
            {formatMessage({ id: 'core.AddFee2', defaultMessage: 'Add fee2' })}
          </Button>
        )}
      </Form.Item>
      <Form.Item>
        <Button type="primary" onClick={handleReset}>
          {formatMessage({ id: 'core.Cancel', defaultMessage: 'Cancel' })}
        </Button>
      </Form.Item>
    </Form>
  );
};

export default connect(({ child_account }) => ({
  child_account,
}))(OneTimeSvcDrawerAddFeeForm);
