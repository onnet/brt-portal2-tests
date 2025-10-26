import { zbrtUserTOS } from '@/pages/brt-portal/services/zbrt';
import { useNavigate } from 'react-router-dom';
import { connect, getLocale } from 'umi';

const TOS_WWW = (props) => {
  const { kz_user, kz_account } = props;
  const navigate = useNavigate();
  const selectedLang = getLocale();

  if (!kz_user) return null;

  const reqPayload = {
    account_id: kz_account?.data?.id,
    owner_id: kz_user?.data?.id,
  };

  zbrtUserTOS(reqPayload).then((resp) => {
    const Url = `https://tosweb.brterminal.ru:8443/webbrt/sso?token=${
      resp?.data?.data?.token
    }&language=${selectedLang.split('-')[0]}`;
    console.log('zbrtUserTOS resp: ', Url);
    window.open(Url);
    navigate(-1);
  });

  return null;
};

export default connect(({ kz_user, kz_account }) => ({
  kz_user,
  kz_account,
}))(TOS_WWW);
