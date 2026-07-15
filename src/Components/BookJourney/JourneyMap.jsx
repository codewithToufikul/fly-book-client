import React from "react";
import { GoogleMap, useJsApiLoader, PolylineF, MarkerF, InfoWindowF } from "@react-google-maps/api";
import { computeBookStats } from "../../data/bookJourneyDemoData";

const STEP_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const mapContainerStyle = { width: "100%", height: "100%" };

const mapOptions = {
  mapTypeId: "roadmap",
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: true,
  styles: [
    { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
    { featureType: "transit", elementType: "labels", stylers: [{ visibility: "off" }] },
  ],
};

// Custom SVG marker for each step
const buildMarkerIcon = (step, isLast, color) => {
  if (typeof window === "undefined" || !window.google) return null;
  return {
    url: `data:image/svg+xml;utf-8,${encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" width="${isLast ? 52 : 40}" height="${isLast ? 52 : 40}" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r="${isLast ? 24 : 18}" fill="${color}" opacity="0.18"/>
        <circle cx="26" cy="26" r="${isLast ? 18 : 13}" fill="${color}"/>
        <text x="26" y="32" text-anchor="middle" font-size="${isLast ? '15' : '12'}" font-weight="bold" fill="white" font-family="Arial">${step}</text>
      </svg>
    `)}`,
    scaledSize: new window.google.maps.Size(isLast ? 52 : 40, isLast ? 52 : 40),
    anchor: new window.google.maps.Point(isLast ? 26 : 20, isLast ? 26 : 20),
  };
};

const JourneyMap = ({ book, activeStep, onStepClick }) => {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: ["geometry"],
  });

  const mapRef = React.useRef(null);

  const stats = React.useMemo(() => computeBookStats(book), [book]);

  // Fit map bounds to all journey points
  const onLoad = React.useCallback(
    (map) => {
      mapRef.current = map;
      if (book.journey.length > 1 && window.google) {
        const bounds = new window.google.maps.LatLngBounds();
        book.journey.forEach((j) => bounds.extend(j.coordinates));
        map.fitBounds(bounds, { top: 60, right: 60, bottom: 60, left: 60 });
      }
    },
    [book]
  );

  // Center on selected step from timeline
  React.useEffect(() => {
    if (activeStep !== null && mapRef.current) {
      const point = book.journey[activeStep];
      mapRef.current.panTo(point.coordinates);
      mapRef.current.setZoom(12);
    }
  }, [activeStep, book]);

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full bg-base-200 rounded-2xl">
        <span className="loading loading-spinner loading-lg text-primary"></span>
        <span className="ml-3 text-base-content/60">Loading Map...</span>
      </div>
    );
  }

  const polylinePath = book.journey.map((j) => j.coordinates);

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      options={mapOptions}
      onLoad={onLoad}
      center={book.journey[0].coordinates}
      zoom={7}
    >
      {/* Animated dashed polyline */}
      <PolylineF
        path={polylinePath}
        options={{
          strokeColor: "#6366f1",
          strokeOpacity: 0.35,
          strokeWeight: 3,
        }}
      />
      {/* Solid animated line overlay */}
      <PolylineF
        path={polylinePath}
        options={{
          strokeColor: "#6366f1",
          strokeOpacity: 0,
          strokeWeight: 0,
          icons: [
            {
              icon: {
                path: "M 0,-1 0,1",
                strokeOpacity: 1,
                strokeColor: "#6366f1",
                scale: 3,
              },
              offset: "0",
              repeat: "22px",
            },
          ],
        }}
      />

      {/* Markers for each journey step */}
      {book.journey.map((point, idx) => {
        const isLast = idx === book.journey.length - 1;
        const color = STEP_COLORS[idx % STEP_COLORS.length];
        const iconData = buildMarkerIcon(idx + 1, isLast, color);
        return (
          <MarkerF
            key={idx}
            position={point.coordinates}
            icon={iconData || undefined}
            onClick={() => onStepClick(idx)}
            zIndex={isLast ? 10 : idx + 1}
          >
            {activeStep === idx && (
              <InfoWindowF
                position={point.coordinates}
                onCloseClick={() => onStepClick(idx)}
              >
                <div className="min-w-[200px] p-1 font-sans">
                  <div className="flex items-center gap-2 mb-2">
                    <img
                      src={point.ownerAvatar}
                      alt={point.ownerName}
                      className="w-10 h-10 rounded-full border-2 object-cover"
                      style={{ borderColor: color }}
                    />
                    <div>
                      <p className="font-bold text-sm text-gray-800">{point.ownerName}</p>
                      <p className="text-xs text-gray-500">{point.location}</p>
                    </div>
                  </div>
                  <div className="text-xs text-gray-600 space-y-1">
                    <p>
                      <span className="font-semibold">Step:</span> #{idx + 1}{" "}
                      {isLast ? "🔴 Current Owner" : ""}
                    </p>
                    <p>
                      <span className="font-semibold">Transferred:</span>{" "}
                      {new Date(point.transferDate).toLocaleDateString("bn-BD")}
                    </p>
                    {idx < book.journey.length - 1 && (
                      <p>
                        <span className="font-semibold">Distance to next:</span>{" "}
                        {stats.segmentDistances[idx]} km
                      </p>
                    )}
                    {point.note && (
                      <p className="italic text-gray-500 mt-1 border-t pt-1">{point.note}</p>
                    )}
                  </div>
                </div>
              </InfoWindowF>
            )}
          </MarkerF>
        );
      })}
    </GoogleMap>
  );
};

export default JourneyMap;
