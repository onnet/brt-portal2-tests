import React from 'react';
import { getDvaApp } from 'umi';
import { Modal, Input } from 'antd';
import { zbrtVariables } from '@/pages/brt-portal/services/zbrt';
import * as _ from 'lodash';

const { TextArea } = Input;

export default function funEditComment(info_details, reseller_id) {
  console.log('funEditComment info_details: ', info_details);
  console.log('funEditComment reseller_id: ', reseller_id);
  console.log('funEditComment info_details?.comment: ', info_details?.comment);
  Modal.confirm({
    title: 'Edit comment',
    width: '30%',
    maskClosable: false,
    content: (
      <TextArea id="edit_comment_area" maxLength={100} defaultValue={info_details?.comment} />
    ),
    onOk() {
      const updatedText = document.getElementById('edit_comment_area').value;
      if (info_details?.comment !== updatedText) {
        return new Promise((resolve, reject) => {
          const data = {};
          _.set(data, 'comment', updatedText);
          zbrtVariables({
            method: 'PATCH',
            account_id: info_details.id,
            data,
          })
            .then((resp) => {
              console.log('Otvet na PATCH: ', resp?.data?.comment);
              getDvaApp()._store.dispatch({
                type: 'brt_children/refresh',
                payload: { account_id: reseller_id, method: 'GET' },
              });
            })
            .then(resolve)
            .catch(reject);
        });
      }
      return null;
    },
    onCancel() {},
  });
}
