import { FilePdfOutlined } from '@ant-design/icons';
import { Button, Tooltip } from 'antd';
import download from 'downloadjs';
import { useState } from 'react';
import { zbrtCorrectionsAttachment } from '../../services/zbrt';

const DownloadCorrectionsPDF = (props) => {
  const [isLoading, setIsLoading] = useState(false);

  const { account_id, doc_id, filename, type } = props;

  const downloadDoc = () => {
    setIsLoading(true);
    zbrtCorrectionsAttachment({
      account_id,
      doc_id,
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
    <Tooltip title={type}>
      <Button
        type="link"
        shape="circle"
        icon={<FilePdfOutlined />}
        loading={isLoading}
        onClick={() => downloadDoc()}
      />
    </Tooltip>
  );
};

export default DownloadCorrectionsPDF;
