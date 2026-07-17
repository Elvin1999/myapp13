import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";

import Loader from "../components/Loader";

import {
  clearSelectedCountry,
  fetchCountryByCode,
  selectCountriesError,
  selectDetailsLoading,
  selectIsFavorite,
  selectSelectedCountry,
  toggleFavorite,
} from "../features/countries/countrySlice";

function CountryDetails() {
  const { countryCode } = useParams();

  const dispatch = useDispatch();

  const country = useSelector(selectSelectedCountry);
  const loading = useSelector(selectDetailsLoading);
  const error = useSelector(selectCountriesError);

  const isFavorite = useSelector(selectIsFavorite(countryCode));

  useEffect(() => {
    dispatch(fetchCountryByCode(countryCode));

    return () => {
      dispatch(clearSelectedCountry());
    };
  }, [dispatch, countryCode]);

  if (loading) {
    return <Loader text="Ölkə məlumatları yüklənir..." />;
  }

  if (error || !country) {
    return (
      <div className="page-container">
        <div className="error-message">
          <span>⚠️</span>
          <h2>Ölkə göstərilə bilmədi</h2>
          <p>{error || "Ölkə məlumatı tapılmadı."}</p>

          <Link to="/" className="primary-link">
            Əsas səhifəyə qayıt
          </Link>
        </div>
      </div>
    );
  }

  const currencies = country.currencies
    ? Object.values(country.currencies)
        .map((currency) => {
          const symbol = currency.symbol ? ` (${currency.symbol})` : "";

          return `${currency.name}${symbol}`;
        })
        .join(", ")
    : "Məlum deyil";

  const languages = country.languages
    ? Object.values(country.languages).join(", ")
    : "Məlum deyil";

  const nativeNames = country.name.nativeName
    ? Object.values(country.name.nativeName)
        .map((name) => name.common)
        .join(", ")
    : country.name.common;

  return (
    <div className="page-container">
      <Link to="/" className="back-link">
        ← Ölkələrə qayıt
      </Link>

      <section className="country-details">
        <div className="details-flag">
          <img
            src={country.flags?.svg || country.flags?.png}
            alt={country.flags?.alt || `${country.name.common} bayrağı`}
          />
        </div>

        <div className="details-content">
          <div className="details-title">
            <div>
              <p className="details-label">Ölkə məlumatları</p>
              <h1>{country.name.common}</h1>
            </div>

            <button
              type="button"
              className={
                isFavorite ? "details-favorite selected" : "details-favorite"
              }
              onClick={() => dispatch(toggleFavorite(country))}
            >
              {isFavorite ? "★ Favorilərdən çıxar" : "☆ Favorilərə əlavə et"}
            </button>
          </div>

          <div className="details-grid">
            <div className="detail-item">
              <span>Rəsmi adı</span>
              <strong>{country.name.official}</strong>
            </div>

            <div className="detail-item">
              <span>Yerli adı</span>
              <strong>{nativeNames}</strong>
            </div>

            <div className="detail-item">
              <span>Paytaxt</span>
              <strong>{country.capital?.join(", ") || "Məlum deyil"}</strong>
            </div>

            <div className="detail-item">
              <span>Region</span>
              <strong>{country.region}</strong>
            </div>

            <div className="detail-item">
              <span>Alt region</span>
              <strong>{country.subregion || "Məlum deyil"}</strong>
            </div>

            <div className="detail-item">
              <span>Əhali</span>
              <strong>{country.population.toLocaleString()}</strong>
            </div>

            <div className="detail-item">
              <span>Ərazi</span>
              <strong>{country.area?.toLocaleString() || 0} km²</strong>
            </div>

            <div className="detail-item">
              <span>Valyuta</span>
              <strong>{currencies}</strong>
            </div>

            <div className="detail-item">
              <span>Dillər</span>
              <strong>{languages}</strong>
            </div>

            <div className="detail-item">
              <span>Saat qurşaqları</span>
              <strong>{country.timezones?.join(", ") || "Məlum deyil"}</strong>
            </div>
          </div>

          {country.maps?.googleMaps && (
            <a
              href={country.maps.googleMaps}
              target="_blank"
              rel="noreferrer"
              className="map-link"
            >
              Google Maps-də göstər
            </a>
          )}
        </div>
      </section>
    </div>
  );
}

export default CountryDetails;
