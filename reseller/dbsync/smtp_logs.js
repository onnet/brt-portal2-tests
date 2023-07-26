import styles from '@/pages/onnet-portal/core/style.less';
import { cardProps } from '@/pages/onnet-portal/core/utils/props';
import { PageContainer } from '@ant-design/pro-components';
import { Card } from 'antd';
import { useIntl } from 'umi';
import PageContainerExtra from '../../brt/components/PageContainerExtra';
import SMTPLogsDrawerAccordion from '../../brt/services_provided/SMTPLogsDrawerAccordion';

const SMTPLogs = () => {
  const { formatMessage } = useIntl();

  return (
    <PageContainer
      breadcrumb={false}
      title={formatMessage({
        id: 'menu.dbsync.smtp_logs',
        defaultMessage: 'SMTP logs',
      })}
      extra={<PageContainerExtra />}
      key="pagewrapperaappp"
    >
      <Card hoverable className={styles.card} {...cardProps} key="smtplogscardkey">
        <Card.Meta
          description={
            <SMTPLogsDrawerAccordion
              onServiceSelect={() => console.log('SMTPLogsDrawerAccordion onServiceSelect')}
            />
          }
        />
      </Card>
    </PageContainer>
  );
};

export default SMTPLogs;
