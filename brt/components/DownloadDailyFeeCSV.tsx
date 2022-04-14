import React, { useState } from 'react';
import download from 'downloadjs';
import { Button } from 'antd';
import { FileExcelOutlined } from '@ant-design/icons';
import { zbrtsDailyFeeCsv } from '../../services/zbrt';

const DownloadCntListCSV = (props) => {
  const [isLoading, setIsLoading] = useState(false);

  const { account_id, doc_id, registry_type, filename } = props;

  const downloadDoc = () => {
    setIsLoading(true);
    zbrtsDailyFeeCsv({
      account_id,
      doc_id,
      registry_type,
      filename,
    })
      .then((response) => {
        download(response, filename, 'text/csv');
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
      icon={<FileExcelOutlined />}
      loading={isLoading}
      onClick={() => downloadDoc()}
    />
  );
};

export default DownloadCntListCSV;
