import { Facebook, Linkedin, Twitter } from 'lucide-react';
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Footer = () => {
  const year = new Date().getFullYear();
  const location = useLocation();
  const isDashboard = (pathPrefix) => location.pathname.startsWith(pathPrefix);

  // Arrays for links and titles
  const socialMedia = [
    { href: 'https://aismartuallearning.com/', icon: <Facebook className="size-6" /> },
    { href: 'https://aismartuallearning.com/', icon: <Twitter className="size-6" /> },
    { href: 'https://aismartuallearning.com/', icon: <Linkedin className="size-6" /> },
  ];
  const products = [
    { title: 'Vbuilder', link: 'http://vbuilder.vlearned.com/' },
    { title: 'Vpoll', link: 'https://www.example.com' },
    { title: 'Vsupport', link: 'https://www.example.com' },
    { title: 'Vlive', link: 'https://vlive.vlearned.com/' },
    { title: 'Vforum', link: 'https://www.example.com' },
    { title: 'Vlab', link: 'https://www.example.com' },
    { title: 'Vvirtual', link: 'https://www.example.com' },
  ];

  const explore = [
    { title: 'Design', link: 'https://www.example.com' },
    { title: 'Collaboration', link: 'https://www.example.com' },
    { title: 'aismartuallearning', link: 'https://www.example.com' },
    { title: 'School Management System', link: 'https://www.example.com' },
    { title: 'Collaboration Features', link: 'https://www.example.com' },
    { title: 'Design Process', link: 'https://www.example.com' },
    { title: 'Vsustain', link: 'https://www.example.com' },
  ];

  const resources = [
    { title: 'Vcommunity', link: 'https://www.example.com' },
    { title: 'Best practices', link: 'https://www.example.com' },
    { title: 'Laboratory', link: 'https://www.example.com' },
    { title: 'Support', link: 'https://www.example.com' },
    { title: 'Developers', link: 'https://www.example.com' },
    { title: 'Resource library', link: 'https://www.example.com' },
  ];

  const sections = [
    { title: 'Our Products', links: products },
    { title: 'Explore', links: explore },
    { title: 'Resources', links: resources }
  ];

  return (
    <section className={`${isDashboard ? "" : "py-32"} bg-background`}>
      <div className="container mx-auto">
        <footer className='p-2 px-4'>
          {!isDashboard && <div className="flex flex-col items-center justify-between gap-10 lg:flex-row">
            {/* Logo and Social */}
            <div className="flex w-full max-w-96 flex-col items-center gap-6 lg:items-start">
              <div className="text-center lg:text-left">
                <Link to="/" className="flex items-center justify-center gap-4 lg:justify-start">
                  <img
                    src="https://aismartuallearning.com/wp-content/uploads/2024/07/AISL_logo_colored_325x145.png"
                    alt="AI Smartual Learning logo"
                    className="h-16"
                  />
                </Link>
                <p className="mt-6 text-sm text-zinc-600">
                  Empowering digital publishing through innovative solutions and collaborative tools.
                </p>
              </div>
              <ul className="flex items-center space-x-6 text-zinc-600">
                {socialMedia.map((social, index) => (
                  <li key={index} className="hover:text-primary">
                    <a href={social.href}>{social.icon}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Links Grid */}
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              {sections.map((section, index) => (
                <div key={index}>
                  <h3 className="mb-6 text-lg font-bold">{section.title}</h3>
                  <ul className="space-y-4 text-sm text-zinc-600">
                    {section.links.map((link, idx) => (
                      <li key={idx} className="hover:text-primary">
                        <a
                          href={link.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="transition-colors"
                        >
                          {link.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>}

          {/* Copyright */}
          <div className={`${isDashboard ? "" : "mt-20"} flex flex-col items-center justify-between gap-4 border-t pt-8 text-sm text-zinc-600 lg:flex-row`}>
            <p>© {year} Vbuilder. All rights reserved.</p>
            <ul className="flex gap-4">
              <li className="hover:text-primary">
                <a href="#">Terms and Conditions</a>
              </li>
              <li className="hover:text-primary">
                <a href="#">Privacy Policy</a>
              </li>
            </ul>
          </div>
        </footer>
      </div>
    </section>
  );
};

export default Footer;