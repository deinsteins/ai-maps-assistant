import type { Place } from "../../types/place";

interface Props {
  place: Place;
}

export default function MapCard({ place }: Props) {
  return (
    <article className="map-card">
      <div className="map-card__header">
        <div>
          <p className="map-card__eyebrow">Suggested place</p>
          <h3>{place.name}</h3>
        </div>
        <a
          className="map-card__link"
          href={place.direction}
          target="_blank"
          rel="noopener noreferrer"
        >
          Directions
        </a>
      </div>

      <p className="map-card__address">{place.address}</p>

      <iframe
        className="map-card__frame"
        src={place.map_embed}
        width="100%"
        height="250"
        loading="lazy"
        title={place.name}
      />
    </article>
  );
}
