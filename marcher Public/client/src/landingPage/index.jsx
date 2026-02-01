"use client";

import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  FaArrowRight,
  FaSearch,
  FaFacebook,
  FaYoutube,
  FaLinkedin,
  FaTwitter,
  FaPhoneAlt,
  FaUser,
  FaLocationArrow,
} from "react-icons/fa";

import AOS from "aos";
import "aos/dist/aos.css";

import bg from "../../public/assets/bg.jpg";
import logo from "../../public/assets/FullLogoUHBC.jpg";
import rectorat from "../../public/assets/rectorat.jpg";
import serviceBg from "../../public/assets/pre.jpg";
import presentationImg from "../../public/assets/rectorat_UHBC.jpg";

export default function LandingPage() {
  useEffect(() => {
    AOS.init({ duration: 800, once: true, easing: "ease-out" });
  }, []);

  return (
    <div className="w-full overflow-x-hidden font-inter">

      {/* ================= TOP BAR ================= */}
      <div className="bg-gradient-to-r from-blue-800 to-blue-500 text-white text-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center px-4 py-2 gap-2">
          <div className="flex flex-col md:flex-row gap-2 md:gap-6">
            <span className="flex items-center gap-2">
              <FaPhoneAlt /> +213 (0)27727061
            </span>
            <span className="flex items-center gap-2">
              <FaPhoneAlt /> +213 (0)44 35 49 78
            </span>
          </div>
          <select className="bg-white/10 border border-white/30 rounded-full px-3 py-1 text-white">
            <option>Langue</option>
            <option>Arabe</option>
            <option>Français</option>
            <option>UHBC</option>
          </select>
        </div>
      </div>

      {/* ================= NAVBAR ================= */}
<nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b">
  <div className="max-w-7xl mx-auto flex justify-between items-center h-16 px-4">
    <NavLink to="/home">
      <img src={logo} alt="logo" className="h-10" />
    </NavLink>

    <ul className="hidden md:flex gap-6 text-gray-700 font-medium">
      {["Accueil", "Présentation", "Services", "Contact"].map((item) => (
        <li key={item}>
          <a
            href={`#${item.toLowerCase()}`}
            className="hover:text-blue-500 relative after:block after:h-[2px] after:w-0 hover:after:w-4/5 after:bg-blue-500 after:mx-auto after:transition-all"
          >
            {item}
          </a>
        </li>
      ))}
    </ul>

    {/* Connexion / Inscription Buttons */}
    <div className="hidden md:flex gap-3">
      <NavLink
        to="/login"
        className="px-4 py-2 text-gray-700 font-semibold border border-gray-300 rounded-lg hover:bg-blue-500 hover:text-white transition"
      >
        Connexion
      </NavLink>
      <NavLink
        to="/register"
        className="px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition"
      >
        Inscription
      </NavLink>
    </div>

    {/* Mobile user menu (optional) */}
    <div className="flex md:hidden items-center gap-2 bg-slate-100 px-3 py-2 rounded-xl">
      <FaUser className="text-gray-500" />
      <span className="text-sm font-medium text-gray-700">Utilisateur</span>
    </div>
  </div>
</nav>

      {/* ================= HERO ================= */}
      <section
        className="relative h-screen flex items-center justify-center text-white"
        style={{
          backgroundImage: `url(${bg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 to-emerald-500/60"></div>

        <div className="relative z-10 max-w-4xl text-center bg-white/10 backdrop-blur-xl p-10 rounded-3xl border border-white/20 shadow-2xl">
          <h1 className="text-4xl md:text-6xl font-bold">
            Plateforme Universitaire des Marchés Publics
          </h1>
          <p className="mt-6 text-lg md:text-xl text-white/90">
            Découvrez toutes les opportunités d'approvisionnement de l'Université Hassiba Benbouali en un seul endroit. Accédez facilement aux appels d'offres et sécurisez vos contrats.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <NavLink
              to="/Annonces"
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-blue-500 to-blue-700"
            >
              <FaSearch /> Voir les Appels d'Offres
            </NavLink>

            <a
              href="#presentation"
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/20 border border-white/30"
            >
              En Savoir Plus <FaArrowRight />
            </a>
          </div>
        </div>
      </section>

      {/* ================= PRESENTATION ================= */}
      <section id="presentation" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 px-4 items-center">
          <div data-aos="fade-up">
            <h2 className="text-3xl font-bold mb-4">QUI SOMMES-NOUS ?</h2>
            <p className="mb-4">
              <strong>L'Université Hassiba Benbouali de Chlef</strong> vous propose une plateforme moderne et efficace qui facilite l'accès aux marchés publics et privés en Algérie.
            </p>
            <p className="mb-4">
              Notre système assure un suivi complet du cycle de vie des projets, incluant les avis d'appels d'offres, les attributions, annulations, échecs d'attribution, mises en demeure, résiliations et prorogations de délais.
            </p>
            <p className="mb-6">
              Notre équipe de professionnels expérimentés en veille économique vous accompagne dans la recherche et l'obtention de vos marchés en Algérie.
            </p>

            <div className="flex gap-8">
              <div>
                <span className="text-3xl font-bold text-blue-600">500+</span>
                <p>Appels d'Offres</p>
              </div>
              <div>
                <span className="text-3xl font-bold text-blue-600">1000+</span>
                <p>Entreprises</p>
              </div>
              <div>
                <span className="text-3xl font-bold text-blue-600">15+</span>
                <p>Années d'Expérience</p>
              </div>
            </div>
          </div>

          <img src={presentationImg} alt="Université Hassiba Benbouali de Chlef" className="rounded-xl shadow-xl" data-aos="fade-left" />
        </div>
      </section>

      {/* ================= SERVICES ================= */}
      <section id="services" className="relative py-32 text-white">
        <img src={serviceBg} alt="Background" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-blue-900/70"></div>

        <div className="relative max-w-6xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold mb-6" data-aos="fade-up">NOS SERVICES</h2>
          <p className="text-lg text-white/90 mb-12" data-aos="fade-up" data-aos-delay="200">
            Notre plateforme vous offre la possibilité de rester informé en quelques clics de tous les appels d'offres pertinents pour vos secteurs d'activité, ainsi que des annonces importantes telles que <b>Avis de prorogation de délais</b>, <b>Avis d'annulation ou d'infructuosité</b>, <b>Avis d'attribution</b>.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white/10 p-6 rounded-xl shadow-lg" data-aos="fade-up" data-aos-delay="300">
              <h3 className="text-xl font-bold mb-2">Veille des Appels d'Offres</h3>
              <p>Ne manquez plus aucun appel d'offres pertinent pour votre secteur d'activité. Nous surveillons en temps réel les opportunités disponibles et vous alertons instantanément.</p>
            </div>
            <div className="bg-white/10 p-6 rounded-xl shadow-lg" data-aos="fade-up" data-aos-delay="400">
              <h3 className="text-xl font-bold mb-2">Gestion des Appels d'Offres</h3>
              <p>Facilitez la gestion de vos appels d'offres avec notre plateforme intuitive. Organisez, suivez et analysez tous vos projets en cours pour maximiser vos chances de succès.</p>
            </div>
            <div className="bg-white/10 p-6 rounded-xl shadow-lg" data-aos="fade-up" data-aos-delay="500">
              <h3 className="text-xl font-bold mb-2">Accompagnement Personnalisé</h3>
              <p>Bénéficiez d'un accompagnement personnalisé tout au long de votre processus d'appels d'offres. Notre équipe d'experts est là pour répondre à vos questions et vous aider à optimiser vos soumissions.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= LOCALISATION ================= */}
      <section className="py-20 bg-slate-100">
        <h2 className="text-center text-4xl font-bold mb-12">Localisation</h2>
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 px-4">
          <img src={rectorat} alt="rectorat" className="rounded-xl shadow-xl" />
          <iframe className="w-full h-[400px] rounded-xl shadow-xl" loading="lazy" src="https://maps.google.com/maps?q=Université%20Hassiba%20Benbouali%20de%20Chlef&output=embed" />
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-slate-800 text-slate-300 py-12">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-3 gap-8">
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2">
              <li>Présentation</li>
              <li>Service</li>
              <li>Location</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Get Help</h4>
            <ul className="space-y-2">
              <li>FAQ</li>
              <li>Shipping</li>
              <li>Returns</li>
              <li>Order Status</li>
              <li>Payment Options</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Follow Us</h4>
            <div className="flex gap-4">
              {[FaFacebook, FaLinkedin, FaYoutube, FaTwitter, FaLocationArrow].map((Icon, i) => (
                <a key={i} href="#" className="w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-blue-600 transition">
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
