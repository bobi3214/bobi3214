"use client";

import L from "leaflet";
import { Marker, Popup } from "react-leaflet";
import type { SearchListing } from "../types";
import { ListingPopup } from "./listing-popup";

const icon = L.divIcon({
  className: "atithi-marker",
  html: '<span aria-hidden="true">⌂</span>',
  iconSize: [38, 38],
  iconAnchor: [19, 38],
});

export function ListingMarker({ listing }: { listing: SearchListing }) {
  if (!listing.approximateCoordinates) return null;
  return (
    <Marker
      position={[
        listing.approximateCoordinates.latitude,
        listing.approximateCoordinates.longitude,
      ]}
      icon={icon}
      title={listing.title}
    >
      <Popup>
        <ListingPopup listing={listing} />
      </Popup>
    </Marker>
  );
}
