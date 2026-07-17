import { useDispatch, useSelector } from "react-redux";

import {
  fetchCountriesByRegion,
  selectSelectedRegion,
  setSearchText,
  setSelectedRegion,
} from "../features/countries/countrySlice";

const regions = [
  {
    value: "all",
    label: "Bütün regionlar",
  },
  {
    value: "africa",
    label: "Afrika",
  },
  {
    value: "americas",
    label: "Amerika",
  },
  {
    value: "asia",
    label: "Asiya",
  },
  {
    value: "europe",
    label: "Avropa",
  },
  {
    value: "oceania",
    label: "Okeaniya",
  },
];

function RegionFilter() {
  const dispatch = useDispatch();

  const selectedRegion = useSelector(selectSelectedRegion);

  function handleRegionChange(event) {
    const region = event.target.value;

    dispatch(setSelectedRegion(region));
    dispatch(setSearchText(""));
    dispatch(fetchCountriesByRegion(region));
  }

  return (
    <select
      className="region-select"
      value={selectedRegion}
      onChange={handleRegionChange}
    >
      {regions.map((region) => (
        <option key={region.value} value={region.value}>
          {region.label}
        </option>
      ))}
    </select>
  );
}

export default RegionFilter;
