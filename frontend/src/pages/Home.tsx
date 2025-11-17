import Nav from "../components/Nav";


const Home = () => {
  return (
    <div className="relative min-h-screen bg-linear-to-br from-slate-950 via-blue-950 to-slate-950">

        {/* === Animated Gradient Orbs === */}
        <div className="absolute inset-0 z-0 overflow-hidden backdrop-blur-2xl">
          <div className="absolute top-1/4 -left-48 w-96 h-96 bg-blue-400/30 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse-slower" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-400/10 rounded-full blur-3xl animate-spin-slow" />
        </div>

        {/* === Background Image with Gradient Overlays === */}
        <div className="absolute top-0 left-0 h-full w-full overflow-hidden ">
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{
                backgroundImage: `url(/images/global.jpg)`,
                filter: 'brightness(0.65) contrast(1.15) saturate(1.1)',
              }}
            />
            <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/70 to-transparent" />
            <div className="absolute inset-0 bg-linear-to-b from-blue-900/20 via-transparent to-slate-950/80" />
            <div className="absolute inset-0 bg-linear-to-r from-blue-400/5 via-transparent to-blue-500/5" />

            <div className="absolute top-0 left-0 h-full w-full z-10 backdrop-blur-lg"></div>
        </div>

        {/* === Noise Overlay === */}
        <div className="absolute inset-0 z-10 opacity-5 pointer-events-none ">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%226%22 height=%226%22 viewBox=%220 0 6 6%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.05%22%3E%3Cpath d=%22M0 0h6v6H0z%22/%3E%3C/g%3E%3C/svg%3E')] bg-repeat" />
        </div>

        {/* === Grid Overlay === */}
        <div className="absolute inset-0 z-10 opacity-[0.02] pointer-events-none">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.1)_1px,transparent_1px)] bg-size-[50px_50px]" />
        </div>

        <Nav />

        <header className="gap-row relative h-screen overflow-hidden z-20 max-[564px]:px-6 ">
            <div className="text-white gap-row gap-col max-[1032px]:p-0 min-h-[900px] max-[1032px]:min-h-screen relative max-[1032px]:static overflow-hidden rounded-2xl flex flex-col justify-center">


                <div className="relative z-10 flex">
                    <div className="max-w-[1000px]">
                        <h1 className="capitalize text-7xl max-[1032px]:text-6xl max-[564px]:text-5xl max-[564px]:leading-16 max-[1032px]:leading-20 font-bold leading-24">
                            Bridging Talent, Knowledge, and Opportunities Across Borders
                        </h1>

                        <p className="leading-8 my-6 mt-2">
                            At Bridge Breach Consult (BBC), we connect educational institutions with the right resources, talent, and expertise from Ghana to meet global needs. From consultancy to human resource solutions and tailored tutorial services, we exist to build sustainable educational excellence across nations.
                        </p>

                        <div className="flex-row justify-start gap-6 my-4 max-[700px]:flex-col">
                            <button className="btn-outline hover:bg-blue-400/20 hover:border-blue-400/50 transition-all duration-300 w-[170px] max-[700px]:w-full py-6">
                                Learn More
                            </button>
                            <button className="btn bg-linear-to-r from-blue-400 to-blue-400 hover:from-blue-300 hover:to-blue-300 shadow-lg shadow-blue-400/50 transition-all duration-300 w-[170px] max-[700px]:w-full py-6">
                                Join Us
                            </button>
                        </div>
                    </div>
                </div>

            </div>
            <div className="absolute -bottom-20 right-0 h-[115%] w-[900px] max-[1534px]:w-[600px] max-[1320px]:hidden">
                <img src="/images/student.png" alt="" className="h-full w-full object-contain" />
            </div>
        </header>

        {/* === Scoped Animations === */}
        <style>{`
          @keyframes pulse-slow {
            0%, 100% { opacity: 0.3; transform: scale(1); }
            50% { opacity: 0.5; transform: scale(1.05); }
          }
          .animate-pulse-slow {
            animation: pulse-slow 8s ease-in-out infinite;
          }

          @keyframes pulse-slower {
            0%, 100% { opacity: 0.2; transform: scale(1); }
            50% { opacity: 0.4; transform: scale(1.08); }
          }
          .animate-pulse-slower {
            animation: pulse-slower 12s ease-in-out infinite;
          }

          @keyframes spin-slow {
            0% { transform: translate(-50%, -50%) rotate(0deg); }
            100% { transform: translate(-50%, -50%) rotate(360deg); }
          }
          .animate-spin-slow {
            animation: spin-slow 30s linear infinite;
          }

          /* Reduce motion */
          @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: 0.01ms !important;
            }
          }
        `}</style>

    </div>
  )
}

export default Home
