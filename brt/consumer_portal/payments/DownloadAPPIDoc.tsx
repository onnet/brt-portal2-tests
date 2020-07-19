import React, { useState } from 'react';
import download from 'downloadjs';
import { Button } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { zbrtsAPPIDoc } from '@/pages/brt-portal/services/zbrt';


const DownloadDoc = (props) => {
  const [isLoading, setIsLoading] = useState(false);

  const { account_id, doc_id, filename } = props;

  const downloadDoc = () => {
    setIsLoading(true);
    zbrtsAPPIDoc({
      account_id,
      doc_id,
    })
      .then((response) => {
        download(response, `${doc_id}.pdf`, 'application/pdf');
        setIsLoading(false);
      })
      .catch((error) => {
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
