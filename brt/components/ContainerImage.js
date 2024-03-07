import { Collapse, Image } from 'antd';
import { useEffect, useState } from 'react';
import { useMediaQuery } from 'react-responsive';
import { connect, useIntl } from 'umi';

import { zbrtsIssImg } from '@/pages/brt-portal/services/zbrt';

const { Panel } = Collapse;
const dateFormat = 'YYYY-MM-DD';

const ContainerImage = (props) => {
  const [expDataSourceLoading, setExpDataSourceLoading] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);
  const [imgURL, setImgURL] = useState('/brtp/img/spinning-circles.svg');
  const [selectedImageBlob, setSelectedImageBlob] = useState(false);
  const [scaleStep, setScaleStep] = useState(0.5);

  const {
    settings,
    kz_account,
    maybe_account_id,
    selectedImage,
    isImageVisible,
    setIsImageVisible,
  } = props;

  const isSmallDevice = useMediaQuery({ maxWidth: 991 });
  const { formatMessage } = useIntl();

  useEffect(() => {
    if (selectedImage) {
      setImgURL('/brtp/img/spinning-circles.svg');
      zbrtsIssImg({
        account_id: kz_account.data?.id,
        img_path: encodeURI(selectedImage),
        //     content_type: 'application/json; charset=utf-8',
        content_type: 'image/jpeg',
        accept: 'image/jpeg',
        method: 'GET',
      })
        .then((resp) => {
          console.log('ContainerImage zbrtsIssImg: ', resp);
          setImgURL(URL.createObjectURL(resp));
        })
        .catch(() => {
          console.log('Oops errors!');
          setImgURL('/brtp/img/noimage.png');
        });
    }

    console.log('Inside useEffect selectedImage', selectedImage);
  }, [kz_account, selectedImage]);

  if (!selectedImage) return;

  console.log('imgURL: ', imgURL);

  return (
    <>
      <Image
        width={200}
        style={{
          display: 'none',
        }}
        src="/brtp/img/spinning-circles.svg"
        preview={{
          visible: isImageVisible,
          scaleStep,
          src: imgURL,
          onVisibleChange: (value) => {
            console.log('onVisibleChange value: ', value);
            setIsImageVisible(value);
          },
        }}
      />
    </>
  );
};

export default connect(({ settings, kz_account }) => ({
  settings,
  kz_account,
}))(ContainerImage);
