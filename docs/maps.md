# Maps

Atithi uses Leaflet, React-Leaflet, marker clustering, and OpenStreetMap raster tiles with attribution. The map is dynamically imported so Leaflet is not rendered during server-side rendering.

`MapView`, `ListingMarker`, and `ListingPopup` are reusable. Markers cluster at lower zoom levels, popups contain a public listing preview, and previews link to canonical listing pages.

The map centers on Nepal and receives only published listings from active, non-deleted hosts. Marker payloads contain no address, house number, private notes, contact details, or stored coordinate values.

Nearby search accepts latitude, longitude, and a radius of 2, 5, 10, 25, or 50 kilometres. A bounded set is calculated with the Haversine formula. A high-volume deployment can replace this with PostGIS while preserving the API contract.
