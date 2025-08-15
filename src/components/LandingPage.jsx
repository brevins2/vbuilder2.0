import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useAuth } from '../utils/AuthContext';
import logo from '../assets/vbuilderlogo.png';
import Footer from './Footer';

// Lucide icons instead of React icons
import {
  HelpCircle,
  FlaskConical,
  BarChart3,
  LogOut,
  ChevronRight,
  User
} from 'lucide-react';

// Shadcn UI components
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { SparklesCore } from "@/components/ui/sparkles"

const LandingPage = ({ handleLogout }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [path, setPath] = useState('/login');

  const menuItems = [
    { name: 'Features', href: '#' },
    { name: 'Solution', href: '#' },
    { name: 'Pricing', href: '#' },
    { name: 'About', href: '#' },
  ]

  useEffect(() => {
    if (user) {
      if (user.role === 'Administrator' || user.role === 'user') {
        setPath(`/account/organization/${user.user}`);
      } else {
        setPath(`/account/home/${user.user}`);
      }
    } else {
      setPath('/login');
    }
  }, [user]);

  const handleGetToAccount = () => navigate(path);

  // Define FeatureCard component inside the parent component
  const FeatureCard = ({ Icon, title, description }) => (
    <Card className="bg-white border-none shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group py-6 px-4 ">
      <div className="absolute h-1 bg-primary w-0 group-hover:w-full transition-all duration-500 top-0 left-0"></div>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-center w-14 h-14 mx-auto mb-4 text-primary bg-amber-500/10 rounded-full">
          <Icon className="h-7 w-7" />
        </div>
        <CardTitle className="text-center font-medium text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-center text-base">{description}</p>
      </CardContent>
      <CardFooter className="justify-center pt-0">
        <Button variant="ghost" size="lg" className="group-hover:text-primary group-hover:translate-x-1 transition-all duration-200 text-amber-500 text-lg">
          Learn more <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );

  // Add prop validations for FeatureCard
  FeatureCard.propTypes = {
    Icon: PropTypes.elementType.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired
  };

  return (
    <div className="flex flex-col min-h-screen bg-amber-100 text-foreground">
      {/* Header 





                     <header className='w-f'>
                <nav
                    data-state={menuState && 'active'}
                    className="group fixed z-20 w-full border-b border-dashed bg-white backdrop-blur md:relative dark:bg-zinc-950/50 lg:dark:bg-transparent">
                    <div className="m-auto max-w-5xl px-6">
                        <div
                            className="flex flex-wrap items-center justify-between gap-6 py-3 lg:gap-0 lg:py-4">
                            <div className="flex w-full justify-between lg:w-auto">
                                <Link href="/" aria-label="home" className="flex items-center space-x-2">
                                <img src={logo} alt="VBuilder Logo" className="h-8" />
                                </Link>

                                <button
                                    onClick={() => setMenuState(!menuState)}
                                    aria-label={menuState == true ? 'Close Menu' : 'Open Menu'}
                                    className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden">
                                    <Menu
                                        className="group-data-[state=active]:rotate-180 group-data-[state=active]:scale-0 group-data-[state=active]:opacity-0 m-auto size-6 duration-200" />
                                    <X
                                        className="group-data-[state=active]:rotate-0 group-data-[state=active]:scale-100 group-data-[state=active]:opacity-100 absolute inset-0 m-auto size-6 -rotate-180 scale-0 opacity-0 duration-200" />
                                </button>
                            </div>

                            <div
                                className="bg-background group-data-[state=active]:block lg:group-data-[state=active]:flex mb-6 hidden w-full flex-wrap items-center justify-end space-y-8 rounded-3xl border p-6 shadow-2xl shadow-zinc-300/20 md:flex-nowrap lg:m-0 lg:flex lg:w-fit lg:gap-6 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none dark:shadow-none dark:lg:bg-transparent">
                                <div className="lg:pr-4">
                                    <ul className="space-y-6 text-base lg:flex lg:gap-8 lg:space-y-0 lg:text-sm">
                                        {menuItems.map((item, index) => (
                                            <li key={index}>
                                                <Link
                                                    href={item.href}
                                                    className="text-muted-foreground hover:text-accent-foreground block duration-150">
                                                    <span>{item.name}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div
                                    className="flex w-full flex-col space-y-3 sm:flex-row sm:gap-3 sm:space-y-0 md:w-fit lg:border-l lg:pl-6">
                                    <Button asChild variant="outline" size="sm">
                                        <Link href="#">
                                            <span>Login</span>
                                        </Link>
                                    </Button>
                                    <Button asChild size="sm">
                                        <Link href="#">
                                            <span>Login</span>
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </nav>
            </header>
              */}


      <header className="sticky top-0 z-50 w-full border-b bg-amber-100/80 backdrop-blur-sm shadow-sm mx-auto">
        <div className="container flex h-24 py-4 items-center justify-between mx-auto">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="VBuilder Logo" className="h-8" />
          </Link>

          <div className="lg:pr-4">{/*
            <ul className="space-y-6 text-base lg:flex lg:gap-8 lg:space-y-0 lg:text-sm">
                                        {menuItems.map((item, index) => (
                                          <li key={index}>
                                                <Link
                                                    href={item.href}
                                                    className="text-muted-foreground hover:text-accent-foreground block duration-150">
                                                    <span>{item.name}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                    */
          }
          </div>

          {user ? (
            <div className="flex gap-2">
              <Button
                onClick={handleGetToAccount}
                variant="outline"
                className="gap-2"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">My Account</span>
              </Button>
              <Button
                onClick={handleLogout}
                variant="destructive"
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          ) : (
            <Button onClick={handleGetToAccount} className="gap-2 bg-amber-500">
              <User className="h-4 w-4" />
              <span>Login</span>
            </Button>
          )}
        </div>
      </header>


      <main>
        {/* Hero Section */}
        <section className="relative py-20 md:py-48 border-b  mx-auto">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-24 items-center">
              <div className="space-y-6">
                <div className="inline-block rounded-lg">
                  Welcome to VLearned Builder
                </div>
                <h1 className="text-3xl font-medium tracking-tighter sm:text-4xl md:text-5xl">
                  Powerful Assessment Building for <span className="text-primary">Educators</span>
                </h1>
                <p className="text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-lg/relaxed">
                  Build and manage assessments with ease. Get insightful feedback to track student progress and improve learning outcomes.
                </p>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button
                    onClick={handleGetToAccount}
                    size="lg"
                    className="gap-2 bg-amber-500"
                  >
                    Get Started
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="lg" className='border-black/75 bg-amber-100'>Learn More</Button>
                </div>
              </div>
              <div className="mx-auto lg:mx-0 relative w-full max-w-[500px]">
                <div className='absolute top-1/2 left-1/2 translate-x-[-50%] translate-y-[-50%] bg-purple-500/25 h-[180%] w-[120%] -z-1 rounded-full opacity-50'></div>
                <img
                  src="https://www.openaccessgovernment.org/wp-content/uploads/2022/07/dreamstime_xxl_134207290-scaled.jpg"
                  alt="Students in Class"
                  className="relative rounded-xl shadow-xl w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 md:py-32 mx-auto">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-medium tracking-tighter sm:text-4xl md:text-5xl mb-4">What We Offer</h2>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
                Explore our features designed to enhance your teaching and assessment experience.
              </p>
              <Separator className="mt-8 max-w-[100px] mx-auto bg-primary/50" />
            </div>
            <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
              <FeatureCard
                Icon={FlaskConical}
                title="Live Tests"
                description="Access live tests anytime, anywhere to evaluate and improve your students' skills."
              />
              <FeatureCard
                Icon={HelpCircle}
                title="High Yield Questions"
                description="Create curated questions designed to maximize learning and retention of critical concepts."
              />
              <FeatureCard
                Icon={BarChart3}
                title="Insightful Analytics"
                description="Gain insights into student progress and identify areas for improvement with detailed analytics."
              />
            </div>
          </div>
        </section>



        <div className="h-[40rem] relative w-full bg-amber-100 flex flex-col items-center justify-center overflow-hidden rounded-md">
          <div className="w-full absolute inset-0 h-screen">
            <SparklesCore
              id="tsparticlescolorful"
              background="transparent"
              minSize={0.6}
              maxSize={1.4}
              particleDensity={100}
              className="w-full h-full"
              particleColor="#a855f7"
              speed={0.5}
            />
          </div>
          <div className="flex flex-col items-center justify-center gap-4 relative z-20">
            <h1 className="md:text-7xl text-3xl lg:text-9xl font-medium text-center">
              Ready to Transform Your Assessments?        </h1>
            <p className="cursor-default text-center">
              Join thousands of educators who have already improved their assessment processes and student outcomes.
            </p>
            <Button
              onClick={handleGetToAccount}
              size="lg"
              className="gap-2 bg-amber-500"
            >
              Get Started Today
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

// Adding prop validations
LandingPage.propTypes = {
  handleLogout: PropTypes.func.isRequired
};

export default LandingPage;
