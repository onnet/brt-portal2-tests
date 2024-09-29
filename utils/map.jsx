import React, {
  useCallback,
  useRef,
  useState,
  useEffect,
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

function Map(props) {
  const {terminal_point, point1, point2} = props
  console.log(props);
  const [location, setLocation] = useState(LOCATION);
  const [ymap, setYmap] = useState();

  const onUpdate = React.useCallback(({ location, mapInAction }) => {
    if (!mapInAction) {
      const t_point = terminal_point.split(",");
      console.log(t_point, [t_point[1],t_point[0]]);
      setLocation({
        //center: location.center,
        center: [t_point[1],t_point[0]],
        zoom: location.zoom,
      });
    }
  }, []);
  useEffect(() => {
    if(point1 === "" && point2 === ""){
      setLocation({
        //center: location.center,
        center: terminal_point.split(","),
        zoom: location.zoom,
      });
    }
    if(point1 !== "" && point2 === ""){
      setLocation({
        //center: location.center,
        center: terminal_point.split(","),
        zoom: location.zoom,
        point1: point1.split(","),
      });
    }
    if(point1 !== "" && point2 !== ""){
      const r_point1 = point1.split(",");
      const r_point2 = point2.split(",");
      setLocation({
        //center: location.center,
        center: terminal_point.split(","),
        zoom: location.zoom,
        point1: point1.split(","),
        point2: point2.split(",")
      });
    }
  }, [terminal_point, point1, point2]);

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
          <YMapDefaultMarker coordinates={location.center} />
          {location.point1 ?
            <YMapDefaultMarker coordinates={location.point1} />
            : <></>
          }
          {location.point2 ?
            <YMapDefaultMarker coordinates={location.point2} />
            : <></>
          }
        </YMap>
      </YMapComponentsProvider>
    </div>
  );
}

export default Map;
