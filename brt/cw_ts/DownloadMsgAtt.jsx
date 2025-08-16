import { zbrtMessagesAtt } from '@/pages/brt-portal/services/zbrt';
import { DownloadOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useState } from 'react';
import download from 'downloadjs';
import {
  ztsCustomsWarehouseApplicationAttachment,
} from '../../services/zbrt';

const DownloadMsgAtt = (props) => {
  const [isLoading, setIsLoading] = useState(false);

  const {
    account_id,
    doc_id,
    filename,
    file,
  //  filebase64,
    content_type,
  } = props;

  const downloadDoc = () => {
    setIsLoading(true);
    ztsCustomsWarehouseApplicationAttachment({
      account_id: account_id,
      method: 'GET',
      application_id: doc_id,
      filename: file,
    })
      .then((resp) => {
      //  console.log('ztsCustomsWarehouseApplicationAttachment resp: ', resp);
      //  console.log('ztsCustomsWarehouseApplicationAttachment resp: ', resp.data?.filebase64);
        const byteCharacters = atob(resp.data?.filebase64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const fileBlob = new Blob([byteArray], { type: `${content_type};base64` });
        download(fileBlob, filename, content_type);
        setIsLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setIsLoading(false);
      });
    setIsLoading(false);
  };

  return (
    <Button
      style={{justifyContent: 'flex-start'}}
      type="link"
      shape="circle"
      icon={<DownloadOutlined />}
      loading={isLoading}
      onClick={() => {
        downloadDoc()
      }}
    >
      {filename}
    </Button>
  );
};

export default DownloadMsgAtt;
