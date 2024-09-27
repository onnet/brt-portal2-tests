import React, {
  useCallback,
  useRef,
  useState,
  useContext,
  useMemo,
} from "react";
import "./styles.css";
import {
  YMap,
  YMapComponentsProvider,
  YMapDefaultSchemeLayer,
  YMapDefaultFeaturesLayer,
  YMapListener,
  YMapFeature,
  YMapCollection,
  YMapControls,
  YMapGeolocationControl,
  YMapZoomControl,
  YMapHint,
  YMapDefaultMarker,
  YMapContainer,
  YMapControlButton,
  YMapHintContext,
  YMapMarker,
  YMapClusterer,
} from "ymap3-components";
import { location as LOCATION, features, apiKey } from "./helpers";
//import * as YMaps from "@yandex/ymaps3-types";
//import { LngLat } from "@yandex/ymaps3-types";

function MyHint() {
  const hint = useContext(YMapHintContext);

  return (
    <div className="hint">
      <div className="hint-header">{hint?.hint}</div>
      <div className="hint-hint">{hint?.hint}</div>
      <div className="hint-desc">{hint?.hint}</div>
    </div>
  );
}

const MapLocation = ({ location }) => {
  return (
    <div className="map-info">
      <div className="map-info-header">Center</div>
      <div className="map-info-text">lat: {location.center[0].toFixed(2)}</div>
      <div className="map-info-text">long: {location.center[1].toFixed(2)}</div>
      <div className="map-info-header">Zoom</div>
      <div className="map-info-text">zoom: {location.zoom.toFixed(2)}</div>
    </div>
  );
};

function Map() {
  const [location, setLocation] = useState(LOCATION);
  const [ymap, setYmap] = useState();

  const onUpdate = React.useCallback(({ location, mapInAction }) => {
    if (!mapInAction) {
      setLocation({
        center: location.center,
        zoom: location.zoom,
      });
    }
  }, []);

  const getHint = useCallback((object) => object?.properties?.hint, []);
 console.log("apiKey: ", apiKey);
 console.log("location: ", location);
  return (
    <div className="App">
      {/* <MapLocation location={location} /> */}
      <YMapComponentsProvider apiKey={apiKey} lang="en_EN">
        <YMap
          key="map"
          ref={(ymap) => {
            setYmap(ymap);
            console.log(ymap);
          }}
          location={location}
          mode="vector"
          theme="dark"
        >
          <YMapDefaultSchemeLayer />
          <YMapDefaultFeaturesLayer />
        </YMap>
      </YMapComponentsProvider>
    </div>
  );
}

export default Map;
