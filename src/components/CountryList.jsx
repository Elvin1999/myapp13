import CountryCard from "./CountryCard";
import EmptyState from "./EmptyState";

function CountryList({ countries }) {
  if (!countries.length) {
    return (
      <EmptyState
        icon="🔎"
        title="Ölkə tapılmadı"
        message="Axtarış və ya filter dəyərini dəyişin."
      />
    );
  }

  return (
    <section className="country-grid">
      {countries.map((country) => (
        <CountryCard key={country.cca3} country={country} />
      ))}
    </section>
  );
}

export default CountryList;
