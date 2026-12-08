import type React from "react";
import { FaFacebook, FaInstagram } from "react-icons/fa";

const FacebookIcon = FaFacebook as React.ComponentType;
const InstagramIcon = FaInstagram as React.ComponentType;

export default function RedesSociales() {
  return (
    <>
      <a
        href="https://www.facebook.com/ciemhcaviuna/?locale=es_LA"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook"
        className="text-white hover:text-[#009EE2] text-xl"
      >
        <FacebookIcon />
      </a>
      <a
        href="https://www.instagram.com/ciemhcavi_una/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        className="text-white hover:text-pink-400 text-xl"
      >
        <InstagramIcon />
      </a>
    </>
  );
}
