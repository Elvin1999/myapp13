import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="not-found-page">
      <span>404</span>
      <h1>Səhifə tapılmadı</h1>

      <p>Axtardığınız səhifə silinmiş və ya mövcud olmaya bilər.</p>

      <Link to="/" className="primary-link">
        Əsas səhifəyə qayıt
      </Link>
    </div>
  );
}

export default NotFound;
