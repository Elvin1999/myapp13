import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import CountryList from "../components/CountryList";
import Loader from "../components/Loader";
import RegionFilter from "../components/RegionFilter";
import SearchBar from "../components/SearchBar";

import {
  clearError,
  fetchAllCountries,
  selectCountries,
  selectCountriesError,
  selectCountriesLoading,
  selectSelectedRegion,
} from "../features/countries/countrySlice";

function Home() {
  const dispatch = useDispatch();

  const countries = useSelector(selectCountries);
  const loading = useSelector(selectCountriesLoading);
  const error = useSelector(selectCountriesError);
  const selectedRegion = useSelector(selectSelectedRegion);

  useEffect(() => {
    if (countries.length === 0 && !error) {
      dispatch(fetchAllCountries());
    }
  }, [dispatch, countries.length, error]);

  function handleRetry() {
    dispatch(clearError());

    if (selectedRegion === "all") {
      dispatch(fetchAllCountries());
    }
  }

  const sortedCountries = [...countries].sort((a, b) =>
    a.name.common.localeCompare(b.name.common)
  );

  return (
    <div className="page-container">
      <section className="hero-section">
        <p className="hero-label">Dünyanı kəşf et</p>

        <h1>Ölkələr haqqında məlumat əldə et</h1>

        <p>
          Ölkələri axtar, regionlara görə filter et və sevdiyin ölkələri
          favorilər siyahısında saxla.
        </p>
      </section>

      <section className="toolbar">
        <SearchBar />
        <RegionFilter />
      </section>

      {!loading && !error && (
        <p className="result-count">
          Nəticə: <strong>{countries.length}</strong> ölkə
        </p>
      )}

      {loading && <Loader />}

      {!loading && error && (
        <div className="error-message">
          <span>⚠️</span>
          <h2>Xəta baş verdi</h2>
          <p>{error}</p>

          <button type="button" onClick={handleRetry}>
            Yenidən yoxla
          </button>
        </div>
      )}

      {!loading && !error && <CountryList countries={sortedCountries} />}
    </div>
  );
}

export default Home;
