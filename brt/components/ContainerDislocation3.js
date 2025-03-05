import { isugdpDislocation } from '@/pages/brt-portal/services/zbrt';
import { Flex, Spin } from 'antd';
import leaflet from 'leaflet';
import { Fragment, useEffect, useRef, useState } from 'react';
import { connect, useIntl } from 'umi';

const boxStyle = {
  width: '100%',
  height: 120,
  //borderRadius: 6,
  //border: '1px solid #40a9ff',
};

const ContainerDislocation3 = (props) => {
  const [dislocationObj, setDislocationObj] = useState(false);
  const [dislocationUrl, setDislocationUrl] = useState(false);

  const { settings, kz_account, child_account, selectedContainer, expDataSourceLoading } = props;

  const { formatMessage } = useIntl();

  const mapRef = useRef();
  const userMarkerRef = useRef();

  const [userPosition, setUserPosition] = useState(false);
  //  const [userPosition, setUserPosition] = useState({
  //    latitude: 0,
  //    longitude: 0,
  //  });

  const [nearbyMarkers, setNearbyMarkers] = useState([]);

  const location = userPosition;

  useEffect(() => {
    if (kz_account.data) {
      //console.log('Hello cnt', selectedContainer);
      console.log('Hello cnt id', selectedContainer?.id);
      setDislocationUrl(false);
      isugdpDislocation({
        account_id: child_account?.data?.id,
        cnt_id: selectedContainer?.id,
        method: 'GET',
      })
        .then((resp) => {
          console.log('zbrts resp: ', resp);
          setDislocationObj(resp.data);
          console.log('zbrts resp.data.osm_url: ', resp.data.osm_url);
          setDislocationUrl(resp.data.osm_url);
          const Lat = resp.data?.local?.ydx_data?.latitude
            ? resp.data?.local?.ydx_data?.latitude
            : 0;
          const Lon = resp.data?.local?.ydx_data?.longitude
            ? resp.data?.local?.ydx_data?.longitude
            : 0;
          setUserPosition({
            latitude: Lat,
            longitude: Lon,
          });

          console.log('Lat: ', Lat);
          console.log('Lon: ', Lon);
          mapRef.current = leaflet
            .map('map', { attributionControl: false })
            .setView([Lat, Lon], 12);

          leaflet.control.attribution({ prefix: '' }).addTo(mapRef.current);

          leaflet
            .tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              maxZoom: 19,
              attribution: 'Leaflet | &copy; <a href="http://osm.org/copyright">OpenStreetMap</a>',
            })
            .addTo(mapRef.current);

          nearbyMarkers.forEach(({ latitude, longitude }) => {
            leaflet
              .marker([latitude, longitude])
              .addTo(mapRef.current)
              .bindPopup(`lat: ${latitude.toFixed(2)}, long: ${longitude.toFixed(2)}`);
          });

          mapRef.current.addEventListener('click', (e) => {
            const { lat: latitude, lng: longitude } = e.latlng;
            leaflet
              .marker([latitude, longitude])
              .addTo(mapRef.current)
              .bindPopup(`lat: ${latitude.toFixed(2)}, long: ${longitude.toFixed(2)}`);

            setNearbyMarkers((prevMarkers) => [...prevMarkers, { latitude, longitude }]);
          });

          setUserPosition({ ...userPosition });

          if (userMarkerRef.current) {
            mapRef.current.removeLayer(userMarkerRef.current);
          }

          userMarkerRef.current = leaflet
            .marker([Lat, Lon])
            .addTo(mapRef.current)
            .bindPopup('User');

          const el = userMarkerRef.current.getElement();
          if (el) {
            el.style.filter = 'hue-rotate(120deg)';
          }

          mapRef.current.setView([Lat, Lon]);
        })
        .catch(() => {
          console.log('Oops errors!');
          setDislocationUrl('error');
        });
    }
  }, [kz_account, child_account, selectedContainer]);

  //  useEffect(() => {
  //    setUserPosition({ ...userPosition });
  //
  //    if (userMarkerRef.current) {
  //      mapRef.current.removeLayer(userMarkerRef.current);
  //    }
  //
  //    userMarkerRef.current = leaflet
  //      .marker([location.latitude, location.longitude])
  //      .addTo(mapRef.current)
  //      .bindPopup('User');
  //
  //    const el = userMarkerRef.current.getElement();
  //    if (el) {
  //      el.style.filter = 'hue-rotate(120deg)';
  //    }
  //
  //    mapRef.current.setView([location.latitude, location.longitude]);
  //  }, [location, userPosition.latitude, userPosition.longitude]);

  return (
    <Fragment>
      <div id="map" ref={mapRef}>
        <div width="100%">
          <Flex gap="middle" align="start" vertical>
            <Flex style={boxStyle} justify={'center'} align={'center'}>
              <Spin size="large" />
            </Flex>
          </Flex>
        </div>
      </div>
      <div>
        <div>
          Пункт назначения: {dislocationObj?.local?.ydx_data?.title}
          <br />
          Расстояние (осталось): {dislocationObj?.isugdp?.rast_ost} км
        </div>
      </div>
    </Fragment>
  );

  //  return <div id="map" ref={mapRef}></div>;
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(ContainerDislocation3);
