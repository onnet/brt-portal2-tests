import { zbrtUserTOS } from '@/pages/brt-portal/services/zbrt';
import { useNavigate } from 'react-router-dom';
import { connect } from 'umi';

const BRTPaymentsRefunds = (props) => {
  const { kz_user, kz_account } = props;
  const navigate = useNavigate();

  if (!kz_user) return null;

  const reqPayload = {
    account_id: kz_account?.data?.id,
    owner_id: kz_user?.data?.id,
  };

  zbrtUserTOS(reqPayload).then((resp) => {
    console.log(
      'zbrtUserTOS resp: ',
      `https://tosweb.brterminal.ru:8443/webbrt/sso?token=${resp?.data?.data?.token}`,
    );
    window.open(`https://tosweb.brterminal.ru:8443/webbrt/sso?token=${resp?.data?.data?.token}`);
    navigate(-1);
  });

  return null;
};

export default connect(({ kz_user, kz_account }) => ({
  kz_user,
  kz_account,
}))(BRTPaymentsRefunds);
