import { AccountSMTPLog } from '@/pages/onnet-portal/core/services/kazoo';
import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps, reactJsonProps } from '@/pages/onnet-portal/core/utils/props';
import { gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import { Card, Collapse, Spin } from 'antd';
import { useEffect, useState } from 'react';
import ReactJson from 'react-json-view';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';

const { Panel } = Collapse;

const SMTPLogsDrawerAccordion = (props) => {
  const [logs, setLogs] = useState(false);

  const { settings, kz_account, child_account, brt_child_account } = props;

  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      setLogs(false);
      AccountSMTPLog({
        account_id: child_account?.data?.id ? child_account.data.id : kz_account.data.id,
        method: 'GET',
      })
        .then((resp) => {
          console.log('AccountSMTPLog resp: ', resp);
          setLogs(resp.data);
        })
        .catch(() => console.log('Oops errors!'));
      //    }
    }
  }, [kz_account, brt_child_account, child_account]);

  return logs ? (
    <Collapse accordion>
      {logs?.map((message) => (
        <Panel
          header={
            <span>
              <Moment format="DD.MM.YYYY HH:mm">{gregorianToDate(message.created)}</Moment>
              <span style={{ paddingLeft: '1em', color: settings.primaryColor }}>
                {message.subject}
              </span>
            </span>
          }
          key={`panel_${message.created}_${message.template_id}`}
        >
          <Card
            hoverable
            className={styles.card}
            {...cardProps}
            key={`card_${message.created}_${message.template_id}`}
          >
            <Card.Meta description={<ReactJson src={message} {...reactJsonProps} />} />
          </Card>
        </Panel>
      ))}
    </Collapse>
  ) : (
    <div className="centerspin">
      <Spin size="large" />
    </div>
  );
};

export default connect(({ settings, kz_account, child_account, brt_child_account }) => ({
  settings,
  kz_account,
  child_account,
  brt_child_account,
}))(SMTPLogsDrawerAccordion);
