import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import {
  selectIsFavorite,
  toggleFavorite,
} from "../features/countries/countrySlice";

function CountryCard({ country }) {
  const dispatch = useDispatch();

  const isFavorite = useSelector(selectIsFavorite(country.cca3));

  const capital = country.capital?.[0] ?? "Məlum deyil";

  function handleFavoriteClick(event) {
    event.preventDefault();
    event.stopPropagation();

    dispatch(toggleFavorite(country));
  }

  return (
    <article className="country-card">
      <Link to={`/country/${country.cca3}`} className="country-card-link">
        <div className="flag-container">
          <img
            src={country.flags?.svg || country.flags?.png}
            alt={country.flags?.alt || `${country.name.common} bayrağı`}
          />

          <button
            type="button"
            className={
              isFavorite ? "favorite-button selected" : "favorite-button"
            }
            onClick={handleFavoriteClick}
            title={isFavorite ? "Favorilərdən çıxar" : "Favorilərə əlavə et"}
          >
            {isFavorite ? "★" : "☆"}
          </button>
        </div>

        <div className="country-card-content">
          <h2>{country.name.common}</h2>

          <p>
            <strong>Paytaxt:</strong> {capital}
          </p>

          <p>
            <strong>Region:</strong> {country.region}
          </p>

          <p>
            <strong>Əhali:</strong> {country.population.toLocaleString()}
          </p>
        </div>
      </Link>
    </article>
  );
}

export default CountryCard;
