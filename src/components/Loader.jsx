function Loader({ text = "Məlumatlar yüklənir..." }) {
  return (
    <div className="loader-container">
      <div className="loader" />
      <p>{text}</p>
    </div>
  );
}

export default Loader;
