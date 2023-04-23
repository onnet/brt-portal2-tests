import { FilePdfOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import download from 'downloadjs';
import { useState } from 'react';
import { zbrtDailyFeesStatePdf } from '../../services/zbrt';

const DownloadDailyFeesStatePDF = (props) => {
  const [isLoading, setIsLoading] = useState(false);

  const { account_id, created_from, created_to, filename } = props;

  const downloadDoc = () => {
    setIsLoading(true);
    zbrtDailyFeesStatePdf({
      account_id,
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

export default DownloadDailyFeesStatePDF;
