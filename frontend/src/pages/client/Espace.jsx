import { Link } from "react-router-dom";

export default function Espace() {
  return (
    <main className="min-h-screen bg-[#f8f6f1] px-4 py-10 md:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-[#172b4d]">Mon espace</h1>


        {/* Fidélité et codes promo */}
        <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">

          {/* Fidélité */}
          <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#f5efe3]">
              <span className="text-2xl text-[#b08b50]">★</span>
            </div>

            <h2 className="mb-3 text-xl font-bold text-[#172b4d]">
              Mes points de fidélité
            </h2>

            <p className="mb-6 text-gray-500">
              Consultez votre solde de points et suivez votre fidélité chez AuraCar.
            </p>

            <Link
              to="/client/fidelite"
              className="inline-block rounded-lg bg-[#172b4d] px-5 py-3 font-bold text-white transition hover:bg-[#263f68]"
            >
              Consulter mes points →
            </Link>
          </div>

          {/* Codes promo */}
          <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#f5efe3]">
              <span className="text-2xl text-[#b08b50]">%</span>
            </div>

            <h2 className="mb-3 text-xl font-bold text-[#172b4d]">
              Codes promo
            </h2>

            <p className="mb-6 text-gray-500">
              Découvrez les réductions et les offres promotionnelles disponibles.
            </p>

            <Link
              to="/client/codes-promo"
              className="inline-block rounded-lg bg-[#172b4d] px-5 py-3 font-bold text-white transition hover:bg-[#263f68]"
            >
              Voir les codes promo →
            </Link>
          </div>

        </section>

      </div>
    </main>
  );
}