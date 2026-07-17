import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchAllCountries,
  searchCountriesByName,
  selectSearchText,
  setSearchText,
} from "../features/countries/countrySlice";

function SearchBar() {
  const dispatch = useDispatch();

  const reduxSearchText = useSelector(selectSearchText);

  const [inputValue, setInputValue] = useState(reduxSearchText);

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedValue = inputValue.trim();

    dispatch(setSearchText(trimmedValue));

    if (!trimmedValue) {
      dispatch(fetchAllCountries());
      return;
    }

    dispatch(searchCountriesByName(trimmedValue));
  }

  function handleClear() {
    setInputValue("");
    dispatch(setSearchText(""));
    dispatch(fetchAllCountries());
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={inputValue}
        placeholder="Ölkə adı daxil edin..."
        onChange={(event) => setInputValue(event.target.value)}
      />

      {inputValue && (
        <button
          type="button"
          className="clear-search-button"
          onClick={handleClear}
        >
          ×
        </button>
      )}

      <button type="submit" className="search-button">
        Axtar
      </button>
    </form>
  );
}

export default SearchBar;
