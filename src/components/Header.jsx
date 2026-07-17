import { useSelector } from "react-redux";
import { NavLink } from "react-router-dom";

import { selectFavoriteCount } from "../features/countries/countrySlice";

function Header() {
  const favoriteCount = useSelector(selectFavoriteCount);

  return (
    <header className="header">
      <div className="header-container">
        <NavLink to="/" className="logo">
          🌍 Country Explorer
        </NavLink>

        <nav className="navigation">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Ölkələr
          </NavLink>

          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            Favorilər
            <span className="favorite-count">{favoriteCount}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Header;
