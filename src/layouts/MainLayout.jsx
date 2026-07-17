import { Outlet } from "react-router-dom";
import Header from "../components/Header";

function MainLayout() {
  return (
    <>
      <Header />

      <main className="main-content">
        <Outlet />
      </main>
    </>
  );
}

export default MainLayout;
