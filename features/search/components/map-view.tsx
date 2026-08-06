"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import type { SearchListing } from "../types";
import { ListingMarker } from "./listing-marker";

export default function MapView({
  listings,
  className = "h-[560px]",
}: {
  listings: SearchListing[];
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-3xl ${className}`}
      aria-label="Approximate listing locations"
    >
      <MapContainer
        center={[28.25, 84]}
        zoom={7}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MarkerClusterGroup chunkedLoading>
          {listings.map((listing) => (
            <ListingMarker key={listing.id} listing={listing} />
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
}
