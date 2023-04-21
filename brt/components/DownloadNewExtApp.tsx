import { zbrtNewStakeholderAttachment } from '@/pages/brt-portal/services/zbrt';
import { DownloadOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import download from 'downloadjs';
import { useState } from 'react';

const DownloadNewExtApp = (props) => {
  const [isLoading, setIsLoading] = useState(false);

  const { account_id, doc_id, filename, attachment_id, content_type } = props;

  const downloadDoc = () => {
    setIsLoading(true);
    zbrtNewStakeholderAttachment({
      content_type: 'application/json; charset=utf-8',
      accept: content_type,
      account_id,
      doc_id,
      attachment_id,
    })
      .then((response) => {
        download(response, filename, content_type);
        setIsLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setIsLoading(false);
      });
  };

  return (
    filename ?
      <Button
        type="link"
        shape="circle"
        icon={<DownloadOutlined />}
        loading={isLoading}
        onClick={() => downloadDoc()}
      />
    : null
  );
};

export default DownloadNewExtApp;
