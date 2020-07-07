import React, { useState } from 'react';
import { zbrtsDailyFeeDoc } from '../../services/zbrt';
import download from 'downloadjs';
import { DownloadOutlined } from '@ant-design/icons';
import { Button } from 'antd';

const DownloadDoc = props => {
  const [isLoading, setIsLoading] = useState(false);

  const { record, account_id, doc_id, filename } = props;

  const downloadDoc = rec => {
    setIsLoading(true);
    zbrtsDailyFeeDoc({
      account_id,
      doc_id,
      filename,
    })
      .then(response => {
        download(response, filename, 'application/pdf');
        setIsLoading(false);
      })
      .catch(error => {
        console.log(error);
        setIsLoading(false);
      });
  };

  return (
    <Button
      type="link"
      shape="circle"
      icon={<DownloadOutlined />}
      loading={isLoading}
      onClick={() => downloadDoc(record)}
    />
  );
};

export default DownloadDoc;
