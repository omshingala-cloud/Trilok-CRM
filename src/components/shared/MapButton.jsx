import { memo } from "react";
import { MapPin } from "lucide-react";
import { T } from "../../theme.js";

const MapButton = memo(({ location }) => {
  if (!location) return null;
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" title="Show on Map" style={{ display: "inline-flex", alignItems: "center", gap: 4, background: `${T.green}15`, border: `1px solid ${T.green}30`, borderRadius: 6, padding: "3px 8px", cursor: "pointer", color: T.green, fontSize: 11, fontWeight: 600, textDecoration: "none" }}>
      <MapPin size={11} /> Map
    </a>
  );
});

export default MapButton;
