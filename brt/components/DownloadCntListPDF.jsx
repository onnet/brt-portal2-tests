import React, { useState } from 'react';
import download from 'downloadjs';
import { Button } from 'antd';
import { FilePdfOutlined } from '@ant-design/icons';
import { zbrtContainersPdf } from '../../services/zbrt';

const DownloadCntListPDF = (props) => {
  const [isLoading, setIsLoading] = useState(false);

  const { account_id, cnt_lookup_key, created_from, created_to, lookup_field, filename } = props;

  const downloadDoc = () => {
    setIsLoading(true);
    zbrtContainersPdf({
      account_id,
      cnt_lookup_key,
      lookup_field,
      created_from,
      created_to,
      filename,
    })
      .then((response) => {
        download(response, filename, 'application/pdf');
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
      icon={<FilePdfOutlined />}
      loading={isLoading}
      onClick={() => downloadDoc()}
    />
  );
};

export default DownloadCntListPDF;
