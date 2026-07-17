import {
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";
import axios from "axios";
 
const BASE_URL =
  "https://api.restcountries.com/countries/v5";
 
const API_TOKEN ="";
 
/*
  Free plan üçün bir request-də maksimum 100 nəticə götürürük.
  Bütün ölkələri gətirmək üçün pagination istifadə olunacaq.
*/
const PAGE_LIMIT = 100;
 
/*
  Bu sahələr Country Explorer layihəsində istifadə olunur.
 
  response_fields vasitəsilə yalnız bizə lazım olan məlumatları
  API-dən istəyirik.
*/
const RESPONSE_FIELDS = [
  "names.common",
  "names.official",
  "names.native",
  "codes.alpha_2",
  "codes.alpha_3",
  "capitals",
  "region",
  "subregion",
  "population",
  "flag",
  "currencies",
  "languages",
  "borders",
  "area",
  "links.google_maps",
  "links.open_street_maps",
  "timezones",
].join(",");
 
/*
  Axios instance.
 
  Beləliklə hər thunk daxilində Authorization header-i
  təkrar yazmağa ehtiyac qalmır.
*/
const countriesApi = axios.create({
  baseURL: BASE_URL,
 
  headers: {
    Authorization: `Bearer ${API_TOKEN}`,
  },
});
 
/*
  V5 API-dən gələn country obyektini əvvəlki component-lərin
  istifadə etdiyi V3 formasına çeviririk.
 
  Bunun sayəsində component-lərdə bunlar işləməyə davam edir:
 
  country.name.common
  country.cca3
  country.flags.svg
  country.capital[0]
  country.currencies
  country.languages
  country.maps.googleMaps
*/
function normalizeCountry(country) {
  const normalizedCurrencies = {};
 
  if (Array.isArray(country.currencies)) {
    country.currencies.forEach((currency) => {
      if (!currency?.code) {
        return;
      }
 
      normalizedCurrencies[currency.code] = {
        name: currency.name ?? currency.code,
        symbol: currency.symbol ?? "",
      };
    });
  }
 
  const normalizedLanguages = {};
 
  if (Array.isArray(country.languages)) {
    country.languages.forEach((language, index) => {
      const key =
        language.bcp47 ||
        language.iso639_1 ||
        language.iso639_2 ||
        `language_${index}`;
 
      normalizedLanguages[key] =
        language.name ?? "Unknown";
    });
  }
 
  const normalizedNativeNames = {};
 
  if (
    country.names?.native &&
    typeof country.names.native === "object"
  ) {
    Object.entries(country.names.native).forEach(
      ([languageCode, nativeName]) => {
        normalizedNativeNames[languageCode] = {
          common:
            nativeName?.common ??
            country.names?.common ??
            "",
          official:
            nativeName?.official ??
            country.names?.official ??
            "",
        };
      }
    );
  }
 
  const capitals = Array.isArray(country.capitals)
    ? country.capitals
        .map((capital) => {
          if (typeof capital === "string") {
            return capital;
          }
 
          return capital?.name;
        })
        .filter(Boolean)
    : [];
 
  const area =
    typeof country.area === "number"
      ? country.area
      : country.area?.kilometers ?? 0;
 
  return {
    /*
      V3-ə uyğunlaşdırılmış əsas sahələr
    */
    name: {
      common: country.names?.common ?? "Unknown",
      official:
        country.names?.official ??
        country.names?.common ??
        "Unknown",
      nativeName: normalizedNativeNames,
    },
 
    cca2: country.codes?.alpha_2 ?? "",
    cca3: country.codes?.alpha_3 ?? "",
 
    capital: capitals,
 
    region: country.region ?? "",
    subregion: country.subregion ?? "",
 
    population: country.population ?? 0,
 
    flags: {
      svg: country.flag?.url_svg ?? "",
      png: country.flag?.url_png ?? "",
      alt: country.flag?.alt ?? `${
        country.names?.common ?? "Country"
      } flag`,
      emoji: country.flag?.emoji ?? "",
    },
 
    currencies: normalizedCurrencies,
    languages: normalizedLanguages,
 
    borders: Array.isArray(country.borders)
      ? country.borders
      : [],
 
    area,
 
    maps: {
      googleMaps:
        country.links?.google_maps ?? "",
      openStreetMaps:
        country.links?.open_street_maps ?? "",
    },
 
    timezones: Array.isArray(country.timezones)
      ? country.timezones
      : [],
 
    /*
      V5-in orijinal sahələrini də saxlayırıq.
      Sonradan component-ləri V5-ə keçirmək istəsək istifadə edə bilərik.
    */
    names: country.names,
    codes: country.codes,
    capitals: country.capitals,
    flag: country.flag,
    links: country.links,
 
    uuid: country.uuid,
  };
}
 
function normalizeCountries(countries) {
  if (!Array.isArray(countries)) {
    return [];
  }
 
  return countries
    .map(normalizeCountry)
    .filter((country) => country.cca3);
}
 
/*
  API response daxilindən ölkə obyektlərini götürür.
 
  V5 response nümunəsi:
 
  {
    data: {
      objects: [],
      meta: {}
    }
  }
*/
function getResponseObjects(response) {
  return response?.data?.data?.objects ?? [];
}
 
function getResponseMeta(response) {
  return response?.data?.data?.meta ?? {};
}
 
/*
  API xəta mesajını təhlükəsiz şəkildə çıxarır.
*/
function getApiErrorMessage(
  error,
  defaultMessage
) {
  const responseData = error?.response?.data;
 
  if (
    Array.isArray(responseData?.errors) &&
    responseData.errors.length > 0
  ) {
    return (
      responseData.errors[0]?.message ??
      defaultMessage
    );
  }
 
  return (
    responseData?.message ||
    error?.message ||
    defaultMessage
  );
}
 
function getFavoritesFromLocalStorage() {
  try {
    const savedFavorites = localStorage.getItem(
      "countryFavorites"
    );
 
    return savedFavorites
      ? JSON.parse(savedFavorites)
      : [];
  } catch (error) {
    console.error(
      "Favorilər oxuna bilmədi:",
      error
    );
 
    return [];
  }
}
 
function saveFavoritesToLocalStorage(favorites) {
  try {
    localStorage.setItem(
      "countryFavorites",
      JSON.stringify(favorites)
    );
  } catch (error) {
    console.error(
      "Favorilər yadda saxlanılmadı:",
      error
    );
  }
}
 
/*
  1. Bütün ölkələri gətirir.
 
  API maksimum 100 nəticə qaytardığı üçün offset artırılaraq
  bütün səhifələr oxunur.
*/
export const fetchAllCountries = createAsyncThunk(
  "countries/fetchAllCountries",
 
  async (_, thunkApi) => {
    try {
      if (!API_TOKEN) {
        return thunkApi.rejectWithValue(
          "REST Countries API token tapılmadı. .env faylını yoxlayın."
        );
      }
 
      const allCountries = [];
 
      let offset = 0;
      let hasMore = true;
 
      while (hasMore) {
        const response = await countriesApi.get("", {
          params: {
            limit: PAGE_LIMIT,
            offset,
            response_fields: RESPONSE_FIELDS,
          },
        });
 
        const objects =
          getResponseObjects(response);
 
        const meta = getResponseMeta(response);
 
        allCountries.push(...objects);
 
        /*
          API meta.more göndərirsə onu istifadə edirik.
 
          Göndərməsə, gələn nəticələrin sayına əsasən
          pagination-u davam etdiririk.
        */
        if (typeof meta.more === "boolean") {
          hasMore = meta.more;
        } else {
          hasMore =
            objects.length === PAGE_LIMIT;
        }
 
        offset += PAGE_LIMIT;
 
        /*
          Sonsuz dövrəyə qarşı əlavə müdafiə.
          Ölkə sayı 1000-dən çox olmamalıdır.
        */
        if (offset >= 1000) {
          hasMore = false;
        }
      }
 
      return normalizeCountries(allCountries);
    } catch (error) {
      return thunkApi.rejectWithValue(
        getApiErrorMessage(
          error,
          "Ölkələr gətirilərkən xəta baş verdi."
        )
      );
    }
  }
);
 
/*
  2. Ölkə adına görə axtarış.
 
  Nümunə:
  GET /countries/v5?q=azerbaijan
*/
export const searchCountriesByName =
  createAsyncThunk(
    "countries/searchCountriesByName",
 
    async (countryName, thunkApi) => {
      try {
        const trimmedName =
          countryName?.trim() ?? "";
 
        if (!trimmedName) {
          return thunkApi
            .dispatch(fetchAllCountries())
            .unwrap();
        }
 
        const response = await countriesApi.get(
          "",
          {
            params: {
              q: trimmedName,
              limit: PAGE_LIMIT,
              response_fields:
                RESPONSE_FIELDS,
            },
          }
        );
 
        const countries = getResponseObjects(
          response
        );
 
        return normalizeCountries(countries);
      } catch (error) {
        return thunkApi.rejectWithValue(
          getApiErrorMessage(
            error,
            "Ölkə axtarışı zamanı xəta baş verdi."
          )
        );
      }
    }
  );
 
/*
  3. Regiona görə ölkələri gətirir.
 
  Nümunə:
  GET /countries/v5?region=Europe
*/
export const fetchCountriesByRegion =
  createAsyncThunk(
    "countries/fetchCountriesByRegion",
 
    async (region, thunkApi) => {
      try {
        if (!region || region === "all") {
          return thunkApi
            .dispatch(fetchAllCountries())
            .unwrap();
        }
 
        const response = await countriesApi.get(
          "",
          {
            params: {
              region,
              limit: PAGE_LIMIT,
              response_fields:
                RESPONSE_FIELDS,
            },
          }
        );
 
        const countries = getResponseObjects(
          response
        );
 
        return normalizeCountries(countries);
      } catch (error) {
        return thunkApi.rejectWithValue(
          getApiErrorMessage(
            error,
            "Region üzrə ölkələr gətirilə bilmədi."
          )
        );
      }
    }
  );
 
/*
  4. Ölkəni ISO alpha-3 koduna görə gətirir.
 
  Nümunə:
  GET /countries/v5/codes.alpha_3/AZE
*/
export const fetchCountryByCode =
  createAsyncThunk(
    "countries/fetchCountryByCode",
 
    async (countryCode, thunkApi) => {
      try {
        const normalizedCode =
          countryCode?.trim().toUpperCase();
 
        if (!normalizedCode) {
          return thunkApi.rejectWithValue(
            "Ölkə kodu daxil edilməyib."
          );
        }
 
        const response = await countriesApi.get(
          `/codes.alpha_3/${encodeURIComponent(
            normalizedCode
          )}`,
          {
            params: {
              response_fields:
                RESPONSE_FIELDS,
            },
          }
        );
 
        const countries = getResponseObjects(
          response
        );
 
        if (!countries.length) {
          return thunkApi.rejectWithValue(
            "Ölkə tapılmadı."
          );
        }
 
        return normalizeCountry(countries[0]);
      } catch (error) {
        return thunkApi.rejectWithValue(
          getApiErrorMessage(
            error,
            "Ölkə məlumatları gətirilə bilmədi."
          )
        );
      }
    }
  );
 
const initialState = {
  countries: [],
  selectedCountry: null,
 
  favorites: getFavoritesFromLocalStorage(),
 
  loading: false,
  detailsLoading: false,
 
  error: null,
 
  searchText: "",
  selectedRegion: "all",
};
 
const countrySlice = createSlice({
  name: "countries",
 
  initialState,
 
  reducers: {
    setSearchText: (state, action) => {
      state.searchText = action.payload;
    },
 
    setSelectedRegion: (state, action) => {
      state.selectedRegion = action.payload;
    },
 
    clearSelectedCountry: (state) => {
      state.selectedCountry = null;
    },
 
    clearError: (state) => {
      state.error = null;
    },
 
    toggleFavorite: (state, action) => {
      const country = action.payload;
 
      if (!country?.cca3) {
        return;
      }
 
      /*
        Burada mütləq === olmalıdır.
 
        Sənin əvvəlki kodunda !== yazılmışdı və buna görə
        favorite yoxlaması yanlış işləyirdi.
      */
      const countryExists =
        state.favorites.some(
          (favorite) =>
            favorite.cca3 === country.cca3
        );
 
      if (countryExists) {
        state.favorites =
          state.favorites.filter(
            (favorite) =>
              favorite.cca3 !== country.cca3
          );
      } else {
        state.favorites.push(country);
      }
 
      saveFavoritesToLocalStorage(
        state.favorites
      );
    },
 
    clearFavorites: (state) => {
      state.favorites = [];
 
      saveFavoritesToLocalStorage([]);
    },
  },
 
  extraReducers: (builder) => {
    builder
      /*
        Bütün ölkələr
      */
      .addCase(
        fetchAllCountries.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
 
      .addCase(
        fetchAllCountries.fulfilled,
        (state, action) => {
          state.loading = false;
          state.countries = action.payload;
          state.error = null;
        }
      )
 
      .addCase(
        fetchAllCountries.rejected,
        (state, action) => {
          state.loading = false;
          state.countries = [];
 
          state.error =
            action.payload ||
            "Ölkələr gətirilə bilmədi.";
        }
      )
 
      /*
        Ada görə axtarış
      */
      .addCase(
        searchCountriesByName.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
 
      .addCase(
        searchCountriesByName.fulfilled,
        (state, action) => {
          state.loading = false;
          state.countries = action.payload;
          state.error = null;
        }
      )
 
      .addCase(
        searchCountriesByName.rejected,
        (state, action) => {
          state.loading = false;
          state.countries = [];
 
          state.error =
            action.payload ||
            "Axtarış uğursuz oldu.";
        }
      )
 
      /*
        Regiona görə filter
      */
      .addCase(
        fetchCountriesByRegion.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
 
      .addCase(
        fetchCountriesByRegion.fulfilled,
        (state, action) => {
          state.loading = false;
          state.countries = action.payload;
          state.error = null;
        }
      )
 
      .addCase(
        fetchCountriesByRegion.rejected,
        (state, action) => {
          state.loading = false;
          state.countries = [];
 
          state.error =
            action.payload ||
            "Region üzrə məlumat gətirilə bilmədi.";
        }
      )
 
      /*
        Ölkə detail
      */
      .addCase(
        fetchCountryByCode.pending,
        (state) => {
          state.detailsLoading = true;
          state.selectedCountry = null;
          state.error = null;
        }
      )
 
      .addCase(
        fetchCountryByCode.fulfilled,
        (state, action) => {
          state.detailsLoading = false;
          state.selectedCountry =
            action.payload;
          state.error = null;
        }
      )
 
      .addCase(
        fetchCountryByCode.rejected,
        (state, action) => {
          state.detailsLoading = false;
          state.selectedCountry = null;
 
          state.error =
            action.payload ||
            "Ölkə məlumatı gətirilə bilmədi.";
        }
      );
  },
});
 
export const {
  setSearchText,
  setSelectedRegion,
  clearSelectedCountry,
  clearError,
  toggleFavorite,
  clearFavorites,
} = countrySlice.actions;
 
/*
  Selector-lar
*/
 
export const selectCountries = (state) =>
  state.countries.countries;
 
export const selectSelectedCountry = (state) =>
  state.countries.selectedCountry;
 
export const selectFavorites = (state) =>
  state.countries.favorites;
 
export const selectCountriesLoading = (state) =>
  state.countries.loading;
 
export const selectDetailsLoading = (state) =>
  state.countries.detailsLoading;
 
export const selectCountriesError = (state) =>
  state.countries.error;
 
export const selectSearchText = (state) =>
  state.countries.searchText;
 
export const selectSelectedRegion = (state) =>
  state.countries.selectedRegion;
 
export const selectFavoriteCount = (state) =>
  state.countries.favorites.length;
 
export const selectIsFavorite =
  (countryCode) => (state) =>
    state.countries.favorites.some(
      (country) =>
        country.cca3 === countryCode
    );
 
export default countrySlice.reducer;