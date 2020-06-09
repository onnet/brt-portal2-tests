import React, { useState } from 'react';
import { zbrtContainersCsv } from '../../services/zbrt';
import download from 'downloadjs';
import { FileExcelOutlined, FilePdfOutlined } from '@ant-design/icons';
import { Button } from 'antd';

const DownloadCntListCSV = props => {
  const [isLoading, setIsLoading] = useState(false);

  const { account_id, cnt_lookup_key, created_from, created_to, filename } = props;

  const downloadDoc = () => {
    setIsLoading(true);
    zbrtContainersCsv({
      account_id,
      cnt_lookup_key,
      created_from,
      created_to,
      filename,
    })
      .then(response => {
        download(response, filename, 'text/csv');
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
      icon={<FileExcelOutlined />}
      loading={isLoading}
      onClick={() => downloadDoc()}
    />
  );
};

export default DownloadCntListCSV;
