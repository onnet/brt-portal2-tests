import React, { useState } from 'react';
import { bp1cAttachment } from '../../services/zbrt';
import download from 'downloadjs';
import { Button } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';

const DownloadDoc = props => {
  const [isLoading, setIsLoading] = useState(false);

  const { record, account_id, doc_id, filename } = props;

  const downloadDoc = () => {
    setIsLoading(true);
    bp1cAttachment({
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
      onClick={() => downloadDoc()}
    />
  );
};

export default DownloadDoc;
