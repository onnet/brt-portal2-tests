import { useState, useEffect, useRef } from "react";
import leaflet from "leaflet";

export default function Map() {
  const mapRef = useRef();
  const userMarkerRef = useRef();

  const [userPosition, setUserPosition] = useState({
    latitude: 50,
    longitude: 40,
  });

  const [nearbyMarkers, setNearbyMarkers] = useState([]);

  const location = userPosition;

  useEffect(() => {
    mapRef.current = leaflet
  //    .map("map")
      .map("map", {attributionControl: false})
      .setView([userPosition.latitude, userPosition.longitude], 13);

	  leaflet.control.attribution({prefix: ''}).addTo(mapRef.current);

 // leaflet.map("map").attributionControl.setPrefix(false).addTo(mapRef.current);

    leaflet
      .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          'Leaflet|&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors',
      })
      .addTo(mapRef.current);

    nearbyMarkers.forEach(({ latitude, longitude }) => {
      leaflet
        .marker([latitude, longitude])
        .addTo(mapRef.current)
        .bindPopup(
          `lat: ${latitude.toFixed(2)}, long: ${longitude.toFixed(2)}`
        );
    });

    mapRef.current.addEventListener("click", (e) => {
      const { lat: latitude, lng: longitude } = e.latlng;
      leaflet
        .marker([latitude, longitude])
        .addTo(mapRef.current)
        .bindPopup(
          `lat: ${latitude.toFixed(2)}, long: ${longitude.toFixed(2)}`
        );

      setNearbyMarkers((prevMarkers) => [
        ...prevMarkers,
        { latitude, longitude },
      ]);
    });
  }, []);

  useEffect(() => {
    setUserPosition({ ...userPosition });

    if (userMarkerRef.current) {
      mapRef.current.removeLayer(userMarkerRef.current);
    }

    userMarkerRef.current = leaflet
      .marker([location.latitude, location.longitude])
      .addTo(mapRef.current)
      .bindPopup("User");

    const el = userMarkerRef.current.getElement();
    if (el) {
      el.style.filter = "hue-rotate(120deg)";
    }

    mapRef.current.setView([location.latitude, location.longitude]);
  }, [location, userPosition.latitude, userPosition.longitude]);
  return <div id="map" ref={mapRef}></div>;
}

