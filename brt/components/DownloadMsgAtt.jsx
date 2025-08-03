import { zbrtMessagesAtt } from '@/pages/brt-portal/services/zbrt';
import { DownloadOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import download from 'downloadjs';
import { useState } from 'react';

const DownloadMsgAtt = (props) => {
  const [isLoading, setIsLoading] = useState(false);

  const {
    account_id,
    doc_id,
    filename,
    comment_id,
    attachment_id,
    attachment_id2,
    attachment_id3,
    content_type,
  } = props;

  const downloadDoc = () => {
    setIsLoading(true);
    zbrtMessagesAtt({
      content_type: 'application/json; charset=utf-8',
      accept: content_type,
      account_id,
      doc_id,
      comment_id,
      attachment_id,
      attachment_id2,
      attachment_id3,
    })
      .then((response) => {
        //        download(response, `${doc_id}.pdf`, 'application/pdf');
        download(response, filename, content_type);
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
    >
      {filename}
    </Button>
  );
};

export default DownloadMsgAtt;
