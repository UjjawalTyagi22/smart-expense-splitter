import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Users, DollarSign, Home, Shield } from 'lucide-react';
import Login from './Login';
import Register from './Register';

const AuthLayout = () => {
  const [isLogin, setIsLogin] = useState(true);

  const features = [
    {
      icon: <DollarSign className="w-8 h-8" />,
      title: "Smart Expense Analytics",
      description: "AI powered insights with predictive spending patterns and real time categorization",
      gradient: "from-blue-400/20 to-cyan-400/20",
      iconGradient: "from-blue-500/20 to-cyan-500/20",
      iconColor: "bg-blue-400"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Collaborative Groups", 
      description: "Seamlessly manage shared expenses with intelligent splitting algorithms",
      gradient: "from-purple-400/20 to-pink-400/20",
      iconGradient: "from-purple-500/20 to-pink-500/20",
      iconColor: "bg-purple-400"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Enterprise Security",
      description: "Bank-grade encryption with advanced fraud detection and secure transactions",
      gradient: "from-green-400/20 to-emerald-400/20",
      iconGradient: "from-green-500/20 to-emerald-500/20", 
      iconColor: "bg-green-400"
    }
  ];

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      {/* Main Container Box with subtle luminous border */}
      <div className="w-full max-w-5xl h-fit bg-gray-50 rounded-3xl shadow-2xl overflow-hidden relative">
        {/* Subtle luminous effect around the container */}
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-100/30 via-purple-100/30 to-pink-100/30 rounded-3xl blur-sm opacity-30"></div>
        
        <div className="relative grid grid-cols-1 lg:grid-cols-2 h-full min-h-[600px] max-h-[700px]">
          
          {/* Left Side - Features Panel with Luminous Effects */}
          <div className="bg-gradient-to-br from-gray-800 via-gray-900 to-black p-8 flex flex-col justify-center relative overflow-hidden rounded-l-3xl">
            {/* Background luminous effects */}
            <div className="absolute top-20 left-20 w-32 h-32 bg-blue-400/8 rounded-full blur-3xl"></div>
            <div className="absolute bottom-32 right-16 w-24 h-24 bg-purple-400/8 rounded-full blur-2xl"></div>
            <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-cyan-400/8 rounded-full blur-xl"></div>
            
            <div className="relative z-10">
              {/* Brand Header */}
              <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">Hisaab</h1>
                <p className="text-gray-400 text-lg">A smart expense splitter</p>
              </div>

              <div className="space-y-8">
                {features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + index * 0.15, duration: 0.6 }}
                    className="relative group"
                  >
                    {/* Subtle hover glow effect */}
                    <div className={`absolute -inset-2 bg-gradient-to-r ${feature.gradient} rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-all duration-500`}></div>
                    
                    <div className="relative bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300">
                      <div className="flex items-start space-x-4">
                        <div className="flex-shrink-0 relative">
                          <div className={`w-12 h-12 bg-gradient-to-br ${feature.iconGradient} rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/20 relative`}>
                            <div className={`w-6 h-6 ${feature.iconColor} rounded-lg flex items-center justify-center`}>
                              <span className="text-white text-xs">
                                {feature.title === "Smart Expense Analytics" && "+"}
                                {feature.title === "Collaborative Groups" && "👥"}
                                {feature.title === "Enterprise Security" && "🔒"}
                              </span>
                            </div>
                            {/* Very subtle icon glow */}
                            <div className={`absolute inset-0 ${feature.iconColor}/15 rounded-xl blur-md`}></div>
                          </div>
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                          <p className="text-gray-300 text-sm leading-relaxed">{feature.description}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Trust Indicator */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 0.8 }}
                className="mt-12 text-center"
              >
                <p className="text-gray-500 text-sm">Trusted by 50,000+ professionals worldwide</p>
              </motion.div>
            </div>
          </div>

          {/* Right Side - Login Form on Gray Background */}
          <div className="bg-gray-50 p-8 flex items-center justify-center rounded-r-3xl">
            <div className="w-full max-w-sm">
              <AnimatePresence mode="wait">
                {isLogin ? (
                  <Login key="login" setIsLogin={setIsLogin} />
                ) : (
                  <Register key="register" setIsLogin={setIsLogin} />
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Brand Header - Only visible on small screens */}
      <div className="lg:hidden absolute top-8 left-8 z-20">
        <div className="flex items-center">
          <div className="relative p-3 rounded-xl mr-4">
            <div className="absolute inset-0 bg-gray-800/20 rounded-xl blur-lg"></div>
            <div className="relative bg-gray-800/10 backdrop-blur-sm rounded-xl p-2 border border-gray-800/20">
              <Home className="w-6 h-6 text-gray-800" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Hisaab</h1>
            <p className="text-sm font-light text-gray-600">A smart expense splitter</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;

