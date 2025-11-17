import { HomeIcon, Menu, X, LogOut, User as UserIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const navs = [
    {
        name: "Home",
        icon: <HomeIcon />,
        link: "/"
    },
    {
        name: "About Us",
        icon: <HomeIcon />,
        link: "/about"
    },
    {
        name: "Tutorials",
        icon: <HomeIcon />,
        link: "/tutorials"
    },
    {
        name: "Services",
        icon: <HomeIcon />,
        link: "/services"
    },
    {
        name: "Jobs",
        icon: <HomeIcon />,
        link: "/jobs"
    },
    {
        name: "Contact Us",
        icon: <HomeIcon />,
        link: "/contact"
    },
];

const Nav = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const { user, isAuthenticated, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    return (
        <nav className={`flex-row px-12 py-3 relative z-10 max-[1032px]:bg-[#00000079] text-white max-[1032px]:fixed max-[1032px]:w-full transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
            <div className="flex-row max-w">
                <div className="logo h-[70px] w-[70px]">
                    <img className="h-full w-full object-contain" src="/images/logo.png" />
                </div>

                {/* Desktop Navigation */}
                <div className="navs flex-row gap-16 max-[1032px]:hidden">
                    <div className="flex-row gap-12">
                        {navs.map(item =>
                            <Link to={item.link} key={item.name} className="item flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 hover:-translate-y-1 hover:text-blue-600">
                                {item.name}
                            </Link>
                        )}
                    </div>

                    <div className="flex-row gap-3">
                        {isAuthenticated ? (
                            <>
                                <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm">
                                    <UserIcon className="w-5 h-5" />
                                    <span className="font-medium">{user?.name}</span>
                                </div>
                                {isAdmin && (
                                    <Link to={'/admin'} className="btn-outline text-white border-white transition-all duration-300 hover:scale-105 hover:shadow-lg">
                                        Dashboard
                                    </Link>
                                )}
                                <button onClick={handleLogout} className="btn-outline text-white border-white transition-all duration-300 hover:scale-105 hover:shadow-lg flex items-center gap-2">
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to={'/login'} className="btn-outline text-white border-white transition-all duration-300 hover:scale-105 hover:shadow-lg">
                                    Log In
                                </Link>
                                <Link to={'/signup'} className="btn transition-all duration-300 hover:scale-105 hover:shadow-lg">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Mobile Menu Toggle */}
                <button
                    className="hidden max-[1032px]:block ml-auto transition-transform duration-300 hover:scale-110 active:scale-95"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                >
                    <div className={`transition-transform duration-300 ${isMenuOpen ? 'rotate-90' : 'rotate-0'}`}>
                        {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
                    </div>
                </button>
            </div>

            {/* Mobile Navigation */}
            <div className={`hidden max-[1032px]:block absolute top-full left-0 w-full bg-[#00000079] backdrop-blur-sm overflow-hidden transition-all duration-500 ${isMenuOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="flex flex-col gap-4 px-12 py-6">
                    {navs.map((item, index) =>
                        <div
                            key={item.name}
                            className={`item flex items-center py-2 cursor-pointer transition-all duration-500 hover:translate-x-2 hover:text-blue-400 ${isMenuOpen ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}
                            style={{ transitionDelay: isMenuOpen ? `${index * 100}ms` : '0ms' }}
                        >
                            {item.name}
                        </div>
                    )}
                    <div className={`flex flex-col gap-3 mt-4 transition-all duration-500 ${isMenuOpen ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: isMenuOpen ? '500ms' : '0ms' }}>
                        {isAuthenticated ? (
                            <>
                                <div className="flex items-center gap-2 px-4 py-3 bg-white/10 rounded-lg backdrop-blur-sm">
                                    <UserIcon className="w-5 h-5" />
                                    <span className="font-medium">{user?.name}</span>
                                </div>
                                {isAdmin && (
                                    <Link to={'/admin'} className="btn-outline text-white border-white w-full py-3">
                                        Dashboard
                                    </Link>
                                )}
                                <button onClick={handleLogout} className="btn-outline text-white border-white w-full py-3 flex items-center justify-center gap-2">
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to={'/login'} className="btn-outline text-white border-white w-full py-3">
                                    Log In
                                </Link>
                                <Link to={'/signup'} className="btn w-full py-3">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Nav;
