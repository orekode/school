import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Heart,
  Star,
  Bookmark,
  BookOpen,
  Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { tutorialService } from '@/services/tutorialService';
import type { Tutorial } from '@/types/api';

const Tutorials = () => {
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [likedCourses, setLikedCourses] = useState(new Set());
  const [bookmarkedCourses, setBookmarkedCourses] = useState(new Set());

  const categories = [
    { name: 'All', icon: null },
    { name: 'programming', icon: '💻', label: 'Programming' },
    { name: 'design', icon: '🎨', label: 'Design' },
    { name: 'business', icon: '📊', label: 'Business' },
    { name: 'music', icon: '🎵', label: 'Music' },
    { name: 'language', icon: '🗣️', label: 'Language' }
  ];

  const levels = [
    { name: 'All', label: 'All Levels' },
    { name: 'beginner', label: 'Beginner' },
    { name: 'intermediate', label: 'Intermediate' },
    { name: 'advanced', label: 'Advanced' }
  ];

  useEffect(() => {
    fetchTutorials();
  }, [selectedCategory, selectedLevel, searchQuery]);

  const fetchTutorials = async () => {
    try {
      setLoading(true);
      const params: any = { status: 'published' };

      if (selectedCategory !== 'All') {
        params.category = selectedCategory;
      }

      if (selectedLevel !== 'All') {
        params.level = selectedLevel;
      }

      if (searchQuery) {
        params.search = searchQuery;
      }

      const response = await tutorialService.getAll(params);
      // response is PaginatedResponse, response.data contains the tutorials array
      setTutorials(response.data || []);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load tutorials');
    } finally {
      setLoading(false);
    }
  };

  const toggleLike = (tutorialId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newLikes = new Set(likedCourses);
    if (newLikes.has(tutorialId)) {
      newLikes.delete(tutorialId);
    } else {
      newLikes.add(tutorialId);
    }
    setLikedCourses(newLikes);
  };

  const toggleBookmark = (tutorialId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newBookmarks = new Set(bookmarkedCourses);
    if (newBookmarks.has(tutorialId)) {
      newBookmarks.delete(tutorialId);
    } else {
      newBookmarks.add(tutorialId);
    }
    setBookmarkedCourses(newBookmarks);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'intermediate':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'advanced':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  if (loading) return <LoadingSpinner message="Loading tutorials..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchTutorials} />;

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
              placeholder="Search for courses, instructors, or topics..."
              className="w-full pl-14 pr-14 py-4 text-lg border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-700 placeholder-gray-400"
            />
            <button className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition-colors shadow-md">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="px-6 sm:px-8 lg:px-12 xl:px-16 mb-6">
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

      {/* Level Filters */}
      <div className="px-6 sm:mx-8 lg:px-12 xl:px-16 mb-10">
        <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-hide">
          {levels.map((level) => (
            <button
              key={level.name}
              onClick={() => setSelectedLevel(level.name)}
              className={`px-5 py-2 rounded-lg whitespace-nowrap transition-all duration-300 font-medium text-sm ${
                selectedLevel === level.name
                  ? 'bg-blue-100 text-blue-700 border-2 border-blue-300'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {level.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="px-6 sm:px-8 lg:px-12 xl:px-16 pb-16">
        {/* Section Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            {selectedCategory === 'All' ? 'All Tutorials' : `${categories.find(c => c.name === selectedCategory)?.label || selectedCategory} Tutorials`}
          </h1>
          <p className="text-lg text-gray-600">
            Showing {tutorials.length} {tutorials.length === 1 ? 'tutorial' : 'tutorials'}
          </p>
        </div>

        {/* Tutorials Grid */}
        {tutorials.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No tutorials found matching your criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-8">
            {tutorials.map((tutorial) => (
              <Link
                to={`/tutorials/enroll?id=${tutorial.id}`}
                key={tutorial.id}
                className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden group border border-gray-100 hover:border-blue-400 hover:-translate-y-3 cursor-pointer block"
              >
                <div className="relative overflow-hidden">
                  <div className="w-full h-64 bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center">
                    <span className="text-6xl font-bold text-blue-600">
                      {tutorial.title.charAt(0)}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  {/* Level Badge */}
                  <div className={`absolute top-4 right-4 px-3 py-1.5 rounded-lg font-semibold text-xs shadow-lg border ${getLevelColor(tutorial.level)}`}>
                    {tutorial.level.charAt(0).toUpperCase() + tutorial.level.slice(1)}
                  </div>

                  <button
                    onClick={(e) => toggleLike(tutorial.id, e)}
                    className="absolute top-4 left-4 bg-white/95 backdrop-blur-md p-3 rounded-xl shadow-lg hover:bg-white transition-all duration-200 hover:scale-125 active:scale-95"
                  >
                    <Heart
                      className={`w-5 h-5 transition-all duration-200 ${
                        likedCourses.has(tutorial.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'
                      }`}
                    />
                  </button>
                  <button
                    onClick={(e) => toggleBookmark(tutorial.id, e)}
                    className="absolute top-16 left-4 bg-white/95 backdrop-blur-md p-3 rounded-xl shadow-lg hover:bg-white transition-all duration-200 hover:scale-125 active:scale-95"
                  >
                    <Bookmark
                      className={`w-5 h-5 transition-all duration-200 ${
                        bookmarkedCourses.has(tutorial.id) ? 'fill-blue-600 text-blue-600' : 'text-gray-600'
                      }`}
                    />
                  </button>
                  <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform group-hover:translate-y-0 translate-y-2">
                    <button className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all duration-200 shadow-xl text-base">
                      Enroll Now
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="font-bold text-gray-900 mb-2 line-clamp-2 text-xl group-hover:text-blue-600 transition-colors duration-300">
                    {tutorial.title}
                  </h3>
                  <p className="text-base text-gray-600 mb-4 font-medium">{tutorial.instructor}</p>

                  {/* Tutorial Details */}
                  <div className="flex items-center space-x-4 mb-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <BookOpen className="w-4 h-4" />
                      <span>{tutorial.total_lessons} lessons</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{tutorial.duration}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 mb-5">
                    <div className="flex items-center bg-yellow-50 px-3 py-1.5 rounded-lg border border-yellow-200">
                      <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                      <span className="text-base font-bold ml-1.5 text-gray-800">
                        {parseFloat(tutorial.rating).toFixed(1)}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      ({tutorial.reviews_count.toLocaleString()} reviews)
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t-2 border-gray-100">
                    <div className="flex items-center space-x-2">
                      <span className="text-3xl font-bold text-blue-600">
                        ${parseFloat(tutorial.price).toFixed(0)}
                      </span>
                      {tutorial.original_price && (
                        <span className="text-base text-gray-400 line-through">
                          ${parseFloat(tutorial.original_price).toFixed(0)}
                        </span>
                      )}
                    </div>
                    {tutorial.discount_percentage > 0 && (
                      <span className="text-sm font-bold text-green-600 bg-green-50 px-3 py-1.5 rounded-lg border border-green-200">
                        {tutorial.discount_percentage}% OFF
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

export default Tutorials;
