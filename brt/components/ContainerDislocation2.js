import { useEffect, useState } from 'react';
import { connect, useIntl } from 'umi';
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

const ContainerDisposition = (props) => {
  const [fees, setFees] = useState(false);
  const [servicesLoading, setServicesLoading] = useState(false);

  const { settings, kz_account, child_account, selectedContainer, expDataSourceLoading } = props;

  const { formatMessage } = useIntl();

  useEffect(() => {
    if (kz_account.data) {
      console.log('Hello cnt id' , selectedContainer?.id);
    }
  }, [kz_account, child_account, selectedContainer]);

  return (
    <MapContainer center={[51.505, -0.09]} zoom={13} scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[51.505, -0.09]}>
        <Popup>
          This is a popup
        </Popup>
      </Marker>
    </MapContainer>
  );
};

export default connect(({ settings, kz_account, child_account }) => ({
  settings,
  kz_account,
  child_account,
}))(ContainerDisposition);
