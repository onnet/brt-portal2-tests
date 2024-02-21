import { zbrtCustomsJdPodachaRaw } from '@/pages/brt-portal/services/zbrt';
import { gregorianToDate } from '@/pages/onnet-portal/core/utils/subroutine';
import {
  CheckCircleTwoTone,
  MinusCircleTwoTone, MinusOutlined,
  PlusCircleTwoTone,
  PlusOutlined,
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import { Collapse, DatePicker, Space, Table, Button, Modal, Card } from 'antd';
import moment from 'moment';
import { Fragment, useEffect, useState } from 'react';
import Moment from 'react-moment';
import { connect, useIntl } from 'umi';
import PageContainerExtra from '../../brt/components/PageContainerExtra';
import ContainerImage from '../../brt/components/ContainerImage';
import s from '../module_styles/railway_feed.module.css';

const RailwayFeed = (props) => {
  const { kz_account } = props;
  const { formatMessage } = useIntl();

  const [dataJd, setDataJd] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [dataSourceLoading, setDataSourceLoading] = useState(true);
  const [isImageVisible, setIsImageVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(false);
  const [collapseTable, setCollapseTable] = useState(false)
  const [collapseList, setCollapseList] = useState(false)

  useEffect(() => {
    if (kz_account.data?.is_reseller) {
      getFreshRebuilds();
    }

  }, [kz_account]);

  function getFreshRebuilds() {
    setDataSourceLoading(true);
    zbrtCustomsJdPodachaRaw({
      account_id: kz_account?.data?.id,
      method: 'GET',
    })
      .then((resp) => {
        console.log('zbrtCustomsJdPodacha resp: ', resp);
        setDataJd(resp.data);
        setDataSourceLoading(false);
      })
      .catch(() => console.log('Oops errors!'));
  }

  const onImageOpen = (record) => {
    console.log('onImageOpen record: ', record);
    console.log('onImageOpen record?.img_ref: ', record?.img_ref);
    console.log(
      'onImageOpen encodeURIComponent(record?.img_ref): ',
      encodeURIComponent(record?.img_ref),
    );

    setSelectedImage(encodeURIComponent(record?.img_ref))
    setIsImageVisible(true)
  };

  const onImageClose = () => {
    setIsImageVisible(false);
    setSelectedImage(false);
  };

  let groupDataJd;

  if (dataJd) {
    groupDataJd = dataJd.reduce((result, item) => {
      const existingGroup = result.find(
        (group) =>
          group.real_process_start === item.real_process_start &&
          group.train_name === item.train_name &&
          group.train_way === item.train_way
      );

      if (existingGroup) {
        const existingWagon = existingGroup.wagons.find(
          (wagon) => wagon.train_waggon_id === item.train_waggon_id,
        );

        if (existingWagon) {
          existingWagon.containers.push({
            id: item.id,
            is_radioactive: item.is_radioactive,
            act_gu23: item.act_gu23,
            name: item.name,
            customs_controlled: item.customs_controlled,
            real_discharge_finish: item.real_discharge_finish,
            cnt_length_fact: item.cnt_length_fact,
          });
        } else {
          existingGroup.wagons.push({
            train_waggon_id: item.train_waggon_id,
            train_waggon: item.train_waggon,
            img_ref: item.img_ref,
            containers: [
              {
                id: item.id,
                is_radioactive: item.is_radioactive,
                act_gu23: item.act_gu23,
                name: item.name,
                customs_controlled: item.customs_controlled,
                real_discharge_finish: item.real_discharge_finish,
                cnt_length_fact: item.cnt_length_fact,
              },
            ],
          });
        }
      } else {
        result.push({
          real_process_start: item.real_process_start,
          train_name: item.train_name,
          train_way: item.train_way,
          wagons: [
            {
              train_waggon_id: item.train_waggon_id,
              train_waggon: item.train_waggon,
              img_ref: item.img_ref,
              containers: [
                {
                  id: item.id,
                  is_radioactive: item.is_radioactive,
                  act_gu23: item.act_gu23,
                  name: item.name,
                  customs_controlled: item.customs_controlled,
                  real_discharge_finish: item.real_discharge_finish,
                  cnt_length_fact: item.cnt_length_fact,
                },
              ],
            },
          ],
        });
      }

      return result;
    }, []);
  }

  const onChange = (value) => {
    console.log('Selected Date: ', value);
    setSelectedDate(value);
  };

  const columns = [
    {
      title: formatMessage({
        id: 'reseller_portal.container_number',
        defaultMessage: 'Сontainer number',
      }),
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      width: 150,
    },
    {
      title: formatMessage({
        id: 'reseller_portal.container_size',
        defaultMessage: 'Container size',
      }),
      dataIndex: 'cnt_length_fact',
      key: 'cnt_length_fact',
      align: 'center',
      width: 150,
    },
    {
      title: formatMessage({
        id: 'reseller_portal.signs_of_a_container',
        defaultMessage: 'Signs of a container',
      }),
      dataIndex: 'container_signs',
      key: 'container_signs',
      align: 'center',
      children: [
        {
          title: formatMessage({ id: 'reseller_portal.gu_23', defaultMessage: 'GU-23' }),
          dataIndex: 'act_gu23',
          key: 'act_gu23',
          align: 'center',
          width: 150,
          render: (value) =>
            value === 'f' ? (
              <Space>
                <CheckCircleTwoTone twoToneColor="#52c41a"/>
              </Space>
            ) : (
              <MinusCircleTwoTone twoToneColor="red"/>
            ),
        },
        {
          title: formatMessage({ id: 'reseller_portal.radiation', defaultMessage: 'Radiation' }),
          dataIndex: 'is_radioactive',
          key: 'is_radioactive',
          align: 'center',
          width: 150,
          render: (value) =>
            value === 'f' ? (
              <Space>
                <CheckCircleTwoTone twoToneColor="#52c41a"/>
              </Space>
            ) : (
              <MinusCircleTwoTone twoToneColor="red"/>
            ),
        },
        {
          title: formatMessage({
            id: 'reseller_portal.customs_cargo',
            defaultMessage: 'Customs cargo',
          }),
          dataIndex: 'customs_controlled',
          key: 'customs_controlled',
          align: 'center',
          width: 150,
          render: (value) => (value === 't' ? 'Да' : 'Нет'),
        },
      ],
    },
    {
      title: formatMessage({
        id: 'reseller_portal.unload_end_time',
        defaultMessage: 'Unload end time',
      }),
      dataIndex: 'real_discharge_finish',
      key: 'real_discharge_finish',
      align: 'center',
      width: 150,
      render: (text, record) => {
        if (record.real_discharge_finish) {
          const date = gregorianToDate(text);
          const dateWithOffset = moment(date).subtract(3, 'hours').utcOffset(moment().utcOffset());
          return <Moment format="DD-MM-YYYY | HH:mm">{ dateWithOffset }</Moment>;
        }
        return null;
      },
    },
  ];

  if (groupDataJd) {
    groupDataJd.sort((a, b) => {
      const dateA = moment(gregorianToDate(a.real_process_start)).subtract(3, 'hours');
      const dateB = moment(gregorianToDate(b.real_process_start)).subtract(3, 'hours');
      return dateB - dateA;
    });
  }

  const customExpandIconForGeneralCollapse = () => {
    return collapseList ? <MinusOutlined className={ s.brtPlusOutlined }/> : <PlusOutlined className={ s.brtPlusOutlined }/>
  }

  const customExpandIconForSecondCollapse = () => {
    return collapseTable
      ? <MinusCircleTwoTone className={ s.brtRightCircleTwoTone }/>
      : <PlusCircleTwoTone className={ s.brtRightCircleTwoTone }/>
  }

  const collapseTableHandler = () => setCollapseTable(!collapseTable)
  const collapseListHandler = () => setCollapseList(!collapseList)

  return (
    <PageContainer
      breadcrumb={ false }
      title={ formatMessage({
        id: 'menu.svh.railway_feed',
        defaultMessage: 'Railway feed',
      }) }
      extra={ <PageContainerExtra/> }
      key="pagewrapperaappp"
    >
      <Fragment>
        <Space direction="vertical">
          <DatePicker onChange={ onChange } picker="days" format={ 'DD-MM-YYYY' }/>
        </Space>
        <div className={ s.brtRailwayFeedForDiv }></div>
        { groupDataJd && groupDataJd.length > 0
          ? groupDataJd
            .filter((el) => {
              const elDate = moment(gregorianToDate(el.real_process_start))
                .subtract(3, 'hours')
                .utcOffset(moment().utcOffset())
                .format('DD-MM-YYYY');
              return selectedDate ? elDate === selectedDate.format('DD-MM-YYYY') : true;
            })
            .map((el) => (
              <Collapse key={ `collapse_${ el.train_name }` }
                        className={ s.brtCollapse }
                        expandIcon={ customExpandIconForGeneralCollapse }
                        onChange={collapseListHandler}
              >
                <Collapse.Panel
                  key={ `panel_${ el.train_name }` }
                  header={
                    <div className={ s.brtGridContainer }>
                      <Card className={ s.brtCard }
                            title={
                              <div className={ s.brtCardTitle }>
                                { formatMessage({
                                  id: 'reseller_portal.feed_number',
                                  defaultMessage: 'Feed №',
                                }) }
                              </div>
                            }
                            bordered={ false }>
                        <div className={ s.brtContainerInformation }>
                          { el.train_name }
                        </div>
                      </Card>
                      <Card className={ s.brtCard }
                            title={
                              <div className={ s.brtCardTitle }>
                                { formatMessage({
                                  id: 'reseller_portal.date',
                                  defaultMessage: 'Date',
                                }) }
                              </div>
                            }
                            bordered={ false }>
                        <div className={ s.brtContainerInformation }>
                          <Moment format="DD-MM-YYYY | HH:mm">
                            { moment(gregorianToDate(el.real_process_start))
                              .subtract(3, 'hours')
                              .utcOffset(moment().utcOffset()) }
                          </Moment>
                        </div>
                      </Card>
                      <Card className={ s.brtCard }
                            title={
                              <div className={ s.brtCardTitle }>
                                { formatMessage({
                                  id: 'reseller_portal.train_way',
                                  defaultMessage: 'Train way',
                                }) }
                              </div>
                            }
                            bordered={ false }>
                        <div className={ s.brtContainerInformation }>
                          { el.train_way }
                        </div>
                      </Card>
                      <Card className={ s.brtCard }
                            title={
                              <div className={ s.brtCardTitle }>
                                { formatMessage({
                                  id: 'reseller_portal.count_of_wagons',
                                  defaultMessage: 'Count of wagons',
                                }) }
                              </div>
                            }
                            bordered={ false }>
                        <div className={ s.brtContainerInformation }>
                          { el.wagons.length }
                        </div>
                      </Card>
                    </div>
                  }
                >
                  { el.wagons.map((wagon) => (
                    <Collapse
                      key={ `wagon_collapse_${ wagon.train_waggon_id }` }
                      expandIcon={ customExpandIconForSecondCollapse }
                      onChange={ collapseTableHandler }
                    >
                      <Collapse.Panel
                        collapsible={ 'icon' }
                        header={
                          <h2 style={ { marginTop: 7 } }>
                            { formatMessage({
                              id: 'reseller_portal.number_of_carriage',
                              defaultMessage: 'Number of carriage',
                            }) }
                            { ': ' }
                            { wagon.train_waggon }
                            <Button
                              key={ `button_${ wagon.train_waggon_id }` }
                              className={ s.brtButton }
                              type="primary"
                              onClick={ () => onImageOpen(wagon) }>
                              { formatMessage({
                                id: 'reseller_portal.img_ref',
                                defaultMessage: 'Wagon photo',
                              }) }
                            </Button>
                          </h2>
                        }
                        key={ `wagon_panel_${ wagon.train_waggon_id }` }
                        style={ {
                          background: wagon.containers.some(
                            (container) =>
                              container.act_gu23 === 't' ||
                              container.is_radioactive === 't' ||
                              container.customs_controlled === 'f',
                          )
                            ? '#FFCCCC'
                            : '#EEFFEE',
                        } }
                      >
                        <Table
                          rowKey="id"
                          columns={ columns }
                          dataSource={ wagon.containers }
                          bordered={ true }
                          pagination={ false }
                          loading={ dataSourceLoading }
                        />
                      </Collapse.Panel>
                    </Collapse>
                  )) }
                </Collapse.Panel>
              </Collapse>
            ))
          :
          <b className={ s.brtPadding }>
            { formatMessage({
              id: 'reseller_portal.data_is_loading',
              defaultMessage: 'Please wait, data is loading'
            }) }
          </b>
        }
      </Fragment>
      <ContainerImage
        selectedImage={ selectedImage }
        onImageClose={ onImageClose }
        isImageVisible={ isImageVisible }
        setIsImageVisible={ setIsImageVisible }
      />
    </PageContainer>
  );
};

export default connect(({ settings, kz_account, brt_children, brt_account, authority }) => ({
  settings,
  kz_account,
  brt_children,
  brt_account,
  authority,
}))(RailwayFeed);
