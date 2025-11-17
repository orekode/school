import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Heart,
  Star,
  Bookmark,
  Clock,
  CheckCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { serviceService } from '@/services/serviceService';
import type { Service } from '@/types/api';

const Services = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [likedServices, setLikedServices] = useState(new Set());
  const [bookmarkedServices, setBookmarkedServices] = useState(new Set());

  const categories = [
    { name: 'All', icon: null },
    { name: 'tutoring', icon: '📚', label: 'Tutoring' },
    { name: 'consulting', icon: '💼', label: 'Consulting' },
    { name: 'design', icon: '🎨', label: 'Design' },
    { name: 'development', icon: '💻', label: 'Development' }
  ];

  useEffect(() => {
    fetchServices();
  }, [selectedCategory, searchQuery]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const params: any = { status: 'available' };

      if (selectedCategory !== 'All') {
        params.category = selectedCategory;
      }

      if (searchQuery) {
        params.search = searchQuery;
      }

      const response = await serviceService.getAll(params);
      // response is PaginatedResponse, response.data contains the services array
      setServices(response.data || []);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const toggleLike = (serviceId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newLikes = new Set(likedServices);
    if (newLikes.has(serviceId)) {
      newLikes.delete(serviceId);
    } else {
      newLikes.add(serviceId);
    }
    setLikedServices(newLikes);
  };

  const toggleBookmark = (serviceId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newBookmarks = new Set(bookmarkedServices);
    if (newBookmarks.has(serviceId)) {
      newBookmarks.delete(serviceId);
    } else {
      newBookmarks.add(serviceId);
    }
    setBookmarkedServices(newBookmarks);
  };

  if (loading) return <LoadingSpinner message="Loading services..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchServices} />;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <div className="bg-blue-600 pb-32">
        <Nav />
      </div>

      {/* Search Section */}
      <div className="bg-white shadow-xl rounded-3xl mx-6 sm:mx-8 lg:mx-12 xl:mx-16 -mt-20 mb-8 relative z-10 border border-gray-100">
        <div className="px-6 sm:px-8 lg:px-12 py-8">
          <div className="relative">
            <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for services, providers, or categories..."
              className="w-full pl-14 pr-14 py-4 text-lg border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-700 placeholder-gray-400"
            />
            <button className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition-colors shadow-md">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="px-6 sm:px-8 lg:px-12 xl:px-16 mb-10">
        <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() => setSelectedCategory(category.name)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl whitespace-nowrap transition-all duration-300 font-semibold ${
                selectedCategory === category.name
                  ? 'bg-blue-600 text-white shadow-xl shadow-blue-300/50 scale-105'
                  : 'bg-white text-gray-700 hover:bg-blue-50 hover:shadow-lg border border-gray-200'
              }`}
            >
              {category.icon && <span className="text-lg">{category.icon}</span>}
              <span>{category.label || category.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="px-6 sm:px-8 lg:px-12 xl:px-16 pb-16">
        {/* Section Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            {selectedCategory === 'All' ? 'All Services' : `${categories.find(c => c.name === selectedCategory)?.label || selectedCategory} Services`}
          </h1>
          <p className="text-lg text-gray-600">
            Showing {services.length} {services.length === 1 ? 'service' : 'services'}
          </p>
        </div>

        {/* Services Grid */}
        {services.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No services found matching your criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-8">
            {services.map((service) => (
              <Link
                to={`/services/book?id=${service.id}`}
                key={service.id}
                className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden group border border-gray-100 hover:border-blue-400 hover:-translate-y-3 cursor-pointer block"
              >
                <div className="relative overflow-hidden">
                  <div className="w-full h-64 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                    <span className="text-6xl font-bold text-blue-600">
                      {service.title.charAt(0)}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  {/* Category Badge */}
                  {service.category && (
                    <div className="absolute top-4 left-4 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold text-sm shadow-lg">
                      {typeof service.category === 'object' && 'name' in service.category
                        ? service.category.name
                        : String(service.category).charAt(0).toUpperCase() + String(service.category).slice(1)}
                    </div>
                  )}

                  <button
                    onClick={(e) => toggleLike(service.id, e)}
                    className="absolute top-4 right-4 bg-white/95 backdrop-blur-md p-3 rounded-xl shadow-lg hover:bg-white transition-all duration-200 hover:scale-125 active:scale-95"
                  >
                    <Heart
                      className={`w-5 h-5 transition-all duration-200 ${
                        likedServices.has(service.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'
                      }`}
                    />
                  </button>
                  <button
                    onClick={(e) => toggleBookmark(service.id, e)}
                    className="absolute top-16 right-4 bg-white/95 backdrop-blur-md p-3 rounded-xl shadow-lg hover:bg-white transition-all duration-200 hover:scale-125 active:scale-95"
                  >
                    <Bookmark
                      className={`w-5 h-5 transition-all duration-200 ${
                        bookmarkedServices.has(service.id) ? 'fill-blue-600 text-blue-600' : 'text-gray-600'
                      }`}
                    />
                  </button>
                  <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform group-hover:translate-y-0 translate-y-2">
                    <button className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all duration-200 shadow-xl text-base">
                      Book Now
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 text-xl group-hover:text-blue-600 transition-colors duration-300">
                    {service.title}
                  </h3>
                  <p className="text-base text-gray-600 mb-4 font-medium">{service.provider}</p>

                  {/* Service Details */}
                  <div className="flex items-center space-x-4 mb-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{service.duration || 'Flexible'}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>{service.status === 'available' ? 'Available' : 'Unavailable'}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 mb-5">
                    <div className="flex items-center bg-yellow-50 px-3 py-1.5 rounded-lg border border-yellow-200">
                      <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      <span className="text-base font-bold ml-1.5 text-gray-800">
                        {service.rating || 4.5}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      ({service.bookings_count || 0} bookings)
                    </span>
                  </div>

                  <p className="text-gray-600 mb-4 leading-relaxed line-clamp-2">
                    {service.description}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t-2 border-gray-100">
                    <div className="flex items-center space-x-2">
                      <span className="text-3xl font-bold text-blue-600">
                        ${service.price}
                      </span>
                    </div>
                    {service.category && (
                      <span className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200">
                        {typeof service.category === 'object' && 'name' in service.category
                          ? service.category.name
                          : String(service.category).charAt(0).toUpperCase() + String(service.category).slice(1)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Services;
