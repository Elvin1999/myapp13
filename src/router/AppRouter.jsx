import { Route, Routes } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import CountryDetails from "../pages/CountryDetails";
import Favorites from "../pages/Favorites";
import Home from "../pages/Home";
import NotFound from "../pages/NotFound";

function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />

        <Route path="/country/:countryCode" element={<CountryDetails />} />

        <Route path="/favorites" element={<Favorites />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default AppRouter;
