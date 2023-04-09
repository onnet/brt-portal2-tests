import { zbrtsAPPIDoc } from '@/pages/brt-portal/services/zbrt';
import { DownloadOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import download from 'downloadjs';
import { useState } from 'react';

const DownloadDoc = (props) => {
  const [isLoading, setIsLoading] = useState(false);

  const { account_id, doc_id } = props;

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
