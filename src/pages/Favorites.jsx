import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import CountryList from "../components/CountryList";
import EmptyState from "../components/EmptyState";

import {
  clearFavorites,
  selectFavorites,
} from "../features/countries/countrySlice";

function Favorites() {
  const dispatch = useDispatch();

  const favorites = useSelector(selectFavorites);

  const sortedFavorites = [...favorites].sort((a, b) =>
    a.name.common.localeCompare(b.name.common)
  );

  if (!favorites.length) {
    return (
      <div className="page-container">
        <EmptyState
          icon="☆"
          title="Favorilər siyahısı boşdur"
          message="Ölkə kartındakı ulduz düyməsinə basaraq ölkəni favorilərə əlavə edin."
        >
          <Link to="/" className="primary-link">
            Ölkələrə bax
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="page-container">
      <section className="page-heading">
        <div>
          <p className="hero-label">Seçilmiş ölkələr</p>
          <h1>Favorilərim</h1>

          <p>
            Favorilərə əlavə etdiyiniz ölkələrin sayı:{" "}
            <strong>{favorites.length}</strong>
          </p>
        </div>

        <button
          type="button"
          className="danger-button"
          onClick={() => dispatch(clearFavorites())}
        >
          Hamısını sil
        </button>
      </section>

      <CountryList countries={sortedFavorites} />
    </div>
  );
}

export default Favorites;
