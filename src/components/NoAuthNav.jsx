import React from 'react';
import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Menu, ChevronRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet';
import logo from '../assets/vbuilderlogo.png';
import { useAuth } from '../utils/AuthContext';
import Navbar from './Navbar';

export default function NoAuthNav() {
  const [mounted, setMounted] = useState(false);
  const headerRef = useRef();
  const { user } = useAuth();
  const [showCoreProducts, setShowCoreProducts] = React.useState(false);

  const menus = [
    {
      id: 1,
      title: 'Home',
      url: 'https://vpublisher.vlearned.com/',
      dropdown: false,
    },
    {
      id: 2,
      title: 'Core',
      url: 'https://app.vlearned.com/',
      dropdown: true,
      items: [
        {
          id: 21,
          title: 'Vpublisher',
          url: 'https://vpublisher.vlearned.com/',
        },
        {
          id: 22,
          title: 'Vbuilder',
          url: 'https://vbuilder.vlearned.com/',
        },
        {
          id: 23,
          title: 'Vlive',
          url: 'https://vlive.vlearned.com/',
        },
        {
          id: 23,
          title: 'VSupport',
          url: 'https://support.vlearned.com/',
        },
      ],
    },
    {
      id: 4,
      title: 'Features',
      url: '#features',
      dropdown: false,
      scrollTo: 'features',
    },
    {
      id: 5,
      title: 'Join Us',
      url: '#cta',
      dropdown: false,
      scrollTo: 'cta',
    },
  ];

  useEffect(() => {
    setMounted(true);
    gsap.registerPlugin(ScrollTrigger);

    ScrollTrigger.create({
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      onToggle: ({ isActive }) => {
        if (headerRef.current) {
          gsap.to(headerRef.current, {
            duration: 0.3,
            ease: 'power2.inOut',
            background: isActive ? 'rgba(255, 255, 255, 0.95)' : 'transparent',
            immediateRender: false,
          });

          headerRef.current.style.position = isActive ? 'absolute' : 'fixed';
        }
      },
    });
  }, []);

  if (!mounted) {
    return null;
  }
  return (
    <div
      ref={headerRef}
      className="relative shadow-lg top-0 left-0 z-50 w-full transition-colors duration-300 backdrop-blur-lg"
    >
      <header className="bg-white" id="header">
        {/* Top bar */}
        {/*
        <div className="bg-black border-b dark:border-zinc-800 dark:bg-yellow-500">
          <div className="container px-4 mx-auto">
            <div className="flex items-center justify-between h-12">
              <div className="flex items-center gap-6">
                <a
                  to="mailto:hrvzt@gmail.com"
                  className="flex items-center gap-2 text-sm dark:text-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-900"
                >
                  <Mail className="w-4 h-4 text-yellow-500 dark:text-zinc-900" />
                  <span className="hidden text-white md:flex dark:text-zinc-900">
                    hrvzt@gmail.com
                  </span>
                </a>
                <a
                  to="tel:+17785647834"
                  className="flex items-center gap-2 text-sm dark:text-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-900"
                >
                  <Phone className="w-4 h-4 text-yellow-500 dark:text-zinc-900" />
                  <span className="hidden text-white md:flex dark:text-zinc-900">
                    +1-778564783
                  </span>
                </a>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-4">
                  <a
                    to="#"
                    className="text-white dark:text-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-900"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a
                    to="#"
                    className="text-white dark:text-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-900"
                    >
                    <Facebook className="w-4 h-4" />
                  </a>
                  <a
                    to="#"
                    className="text-white dark:text-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-900"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                  <a
                    to="#"
                    className="text-white dark:text-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-900"
                  >
                    <Twitter className="w-4 h-4" />
                  </a>
                  <a
                    to="#"
                    className="text-white dark:text-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-900"
                  >
                    <Youtube className="w-4 h-4" />
                  </a>
                </div>

                <Select defaultValue="en">
                  <SelectTrigger className="px-4 border-0 focus:ring-0">
                    <SelectValue>
                      <div className="flex items-center gap-2">
                        <img
                          src="/assets/icons/usa-flag.svg"
                          alt="US Flag"
                          className="w-5 h-3"
                          width={5}
                          height={3}
                          />
                        <span className="text-white dark:text-zinc-900">
                          En
                        </span>
                      </div>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">
                      <div className="flex items-center gap-2">
                        <img
                          src="/assets/icons/usa-flag.svg"
                          alt="US Flag"
                          className="w-5 h-3"
                          width={5}
                          height={3}
                        />
                        English
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>


                      <div className="px-4 pt-4">
                        <Select defaultValue="en">
                          <SelectTrigger className="w-full border-0 focus:ring-0">
                            <SelectValue>
                              <div className="flex items-center gap-2">
                                <img
                                  src="/assets/icons/usa-flag.svg"
                                  alt="US Flag"
                                  className="w-5 h-3"
                                  width={20}
                                  height={12}
                                />
                                English
                              </div>
                            </SelectValue>
                          </SelectTrigger>
                        </Select>
                      </div>
                        */}

        {/* Main navigation */}
        <div className="container px-4 mx-auto bg-white/75 dark:bg-black/75">
          <div className="flex items-center justify-between h-20">
            {/* Logo - left side */}
            <Link to="/" className="flex-shrink-0 text-3xl font-bold">
              <img src={logo} alt="Publisher logo" className="w-full h-16" />{' '}
            </Link>

            {/* Center navigation - hidden on mobile */}
            <Navbar list={menus} />

            {/* Right side - register & theme */}
            <div className="flex items-center flex-shrink-0 gap-4">
              {/* Desktop Register & Theme */}
              <div className="items-center hidden gap-4 md:flex">
                {user ? (
                  <Link to="/home">
                    <Button className="text-white bg-amber-500 dark:text-zinc-900 dar hover:bg-amber-800">
                      Dashboard
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/signup">
                      <Button className="text-white bg-amber-500 dark:text-zinc-900 hover:bg-amber-800">
                        Register
                      </Button>
                    </Link>
                    <Link to="/login">
                      <Button className="text-black bg-transparent border-amber-500 hover:bg-amber-500/25 dark:text-white">
                        Login
                      </Button>
                    </Link>
                  </>
                )}
              </div>

              {/* Mobile Elements */}
              <div className="flex items-center gap-4 md:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Menu className="w-6 h-6" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent
                    side="left"
                    className="w-full max-w-[300px] h-full bg-white/75 dark:bg-black/75 backdrop-blur-lg"
                  >
                    <nav className="flex flex-col gap-2 pt-8">
                      {/* Core Products Dropdown */}
                      <div className="px-4">
                        <button
                          onClick={() => setShowCoreProducts(!showCoreProducts)}
                          className="flex items-center justify-between w-full py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          <span className="font-medium">Core Products</span>
                          <ChevronRight
                            className={`h-4 w-4 transition-transform duration-200 ${
                              showCoreProducts ? 'rotate-90' : ''
                            }`}
                          />
                        </button>

                        <div
                          className={`overflow-hidden transition-all duration-300 ${
                            showCoreProducts ? 'max-h-96' : 'max-h-0'
                          }`}
                        >
                          <div className="pl-2 space-y-1">
                            <SheetClose asChild>
                              <a
                                href="http://app.vlearned.com/"
                                className="flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
                              >
                                Core
                              </a>
                            </SheetClose>
                            <SheetClose asChild>
                              <a
                                href="http://vpublisher.vlearned.com"
                                className="flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
                              >
                                VPublisher
                              </a>
                            </SheetClose>
                            <SheetClose asChild>
                              <a
                                href="http://vbuilder.vlearned.com"
                                className="flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
                              >
                                VBuilder
                              </a>
                            </SheetClose>
                            <SheetClose asChild>
                              <a
                                href="https://vlive.vlearned.com"
                                className="flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
                              >
                                Vlive
                              </a>
                            </SheetClose>
                          </div>
                        </div>
                      </div>

                      {/* Main Navigation Links */}
                      {menus.map(
                        (item) =>
                          !item.dropdown && (
                            <SheetClose key={item.id} asChild>
                              <button
                                onClick={() => {
                                  const target = document.getElementById(
                                    item.scrollTo,
                                  );
                                  if (target) {
                                    setTimeout(() => {
                                      // Add slight delay
                                      target.scrollIntoView({
                                        behavior: 'smooth',
                                        block: 'start',
                                      });
                                    }, 300); // Matches sheet close animation duration
                                  }
                                }}
                                className="w-full px-4 py-3 text-left rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
                              >
                                {item.title}
                              </button>
                            </SheetClose>
                          ),
                      )}

                      {/* Mobile Register/Dashboard Button */}
                      <div className="px-4 pt-4">
                        <SheetClose asChild>
                          {user ? (
                            <Link to="/home">
                              <Button className="w-full text-white bg-amber-500 hover:bg-amber-600">
                                Dashboard
                              </Button>
                            </Link>
                          ) : (
                            <>
                              <Link to="/signup">
                                <Button className="w-full text-white bg-amber-500 hover:bg-amber-600">
                                  Register
                                </Button>
                              </Link>
                              <Link to="/login">
                                <Button className="w-full text-black bg-transparent border-amber-500 hover:bg-amber-500/25 dark:text-white">
                                  Login
                                </Button>
                              </Link>
                            </>
                          )}
                        </SheetClose>
                      </div>
                    </nav>
                  </SheetContent>
                </Sheet>
              </div>
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}