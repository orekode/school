import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Bookmark,
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  Users
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { jobService } from '@/services/jobService';
import { categoryService } from '@/services/categoryService';
import type { Job, Category } from '@/types/api';

const Jobs = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | number>('all');
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedJobs, setBookmarkedJobs] = useState(new Set());

  const jobTypes = [
    { name: 'all', icon: null, label: 'All Types' },
    { name: 'full-time', icon: '⏰', label: 'Full-Time' },
    { name: 'part-time', icon: '📅', label: 'Part-Time' },
    { name: 'internship', icon: '🎓', label: 'Internship' },
    { name: 'contract', icon: '📝', label: 'Contract' }
  ];

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [selectedCategory, selectedType, searchQuery]);

  const fetchCategories = async () => {
    try {
      const response = await categoryService.getAll({ type: 'job', active: true });
      setCategories(response.data);
    } catch (err: any) {
      console.error('Failed to load categories:', err);
    }
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params: any = { status: 'active' };

      if (selectedCategory !== 'all') {
        params.category_id = selectedCategory;
      }

      if (selectedType !== 'all') {
        params.type = selectedType;
      }

      if (searchQuery) {
        params.search = searchQuery;
      }

      const response = await jobService.getAll(params);
      // response is PaginatedResponse, response.data contains the jobs array
      setJobs(response.data || []);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const toggleBookmark = (jobId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newBookmarks = new Set(bookmarkedJobs);
    if (newBookmarks.has(jobId)) {
      newBookmarks.delete(jobId);
    } else {
      newBookmarks.add(jobId);
    }
    setBookmarkedJobs(newBookmarks);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  };

  if (loading) return <LoadingSpinner message="Loading jobs..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchJobs} />;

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
              placeholder="Search for jobs, companies, or locations..."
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
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Job Categories</h3>
        <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`flex items-center space-x-2 px-6 py-3 rounded-xl whitespace-nowrap transition-all duration-300 font-semibold ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white shadow-xl shadow-blue-300/50 scale-105'
                : 'bg-white text-gray-700 hover:bg-blue-50 hover:shadow-lg border border-gray-200'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories && categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl whitespace-nowrap transition-all duration-300 font-semibold ${
                selectedCategory === category.id
                  ? 'bg-blue-600 text-white shadow-xl shadow-blue-300/50 scale-105'
                  : 'bg-white text-gray-700 hover:bg-blue-50 hover:shadow-lg border border-gray-200'
              }`}
            >
              {category.icon && <span className="text-lg">{category.icon}</span>}
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Job Type Filters */}
      <div className="px-6 sm:px-8 lg:px-12 xl:px-16 mb-10">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Job Types</h3>
        <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-hide">
          {jobTypes.map((type) => (
            <button
              key={type.name}
              onClick={() => setSelectedType(type.name)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl whitespace-nowrap transition-all duration-300 font-semibold ${
                selectedType === type.name
                  ? 'bg-green-600 text-white shadow-xl shadow-green-300/50 scale-105'
                  : 'bg-white text-gray-700 hover:bg-green-50 hover:shadow-lg border border-gray-200'
              }`}
            >
              {type.icon && <span className="text-lg">{type.icon}</span>}
              <span>{type.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="px-6 sm:px-8 lg:px-12 xl:px-16 pb-16">
        {/* Section Header */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            {selectedCategory === 'all'
              ? 'All Jobs'
              : `${categories?.find(c => c.id === selectedCategory)?.name || 'Category'} Jobs`
            }
          </h1>
          <p className="text-lg text-gray-600">
            Showing {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'}
          </p>
        </div>

        {/* Jobs List */}
        {jobs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No jobs found matching your criteria</p>
          </div>
        ) : (
          <div className="space-y-6">
            {jobs.map((job) => (
              <Link
                to={`/jobs/apply?id=${job.id}`}
                key={job.id}
                className="bg-white rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-blue-400 group cursor-pointer overflow-hidden block"
              >
                <div className="flex flex-col lg:flex-row">
                  {/* Left Section - Company Info */}
                  <div className="lg:w-64 p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-gray-100 bg-gradient-to-br from-blue-50 to-white flex flex-col items-center lg:items-start justify-center">
                    <div className="w-20 h-20 mb-4 rounded-2xl overflow-hidden shadow-lg ring-2 ring-blue-100 bg-blue-600 flex items-center justify-center">
                      <span className="text-3xl font-bold text-white">
                        {job.company.charAt(0)}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1 text-center lg:text-left">{job.company}</h3>
                    <div className="flex items-center text-sm text-gray-600 mb-3">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{job.location}</span>
                    </div>
                    <div className="text-sm text-gray-500">{formatDate(job.posted_at)}</div>
                  </div>

                  {/* Middle Section - Job Details */}
                  <div className="flex-1 p-6 lg:p-8">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                          {job.title}
                        </h2>
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                          <span className="inline-flex items-center px-3 py-1 rounded-lg bg-blue-50 text-blue-700 text-sm font-semibold">
                            <Briefcase className="w-4 h-4 mr-1" />
                            {job.type.charAt(0).toUpperCase() + job.type.slice(1)}
                          </span>
                          {job.salary && (
                            <span className="inline-flex items-center px-3 py-1 rounded-lg bg-green-50 text-green-700 text-sm font-semibold">
                              <DollarSign className="w-4 h-4 mr-1" />
                              {job.salary}
                            </span>
                          )}
                          <span className="inline-flex items-center px-3 py-1 rounded-lg bg-purple-50 text-purple-700 text-sm font-semibold">
                            <Clock className="w-4 h-4 mr-1" />
                            {job.status === 'active' ? 'Active' : 'Closed'}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => toggleBookmark(job.id, e)}
                        className="ml-4 p-3 rounded-xl bg-gray-50 hover:bg-blue-50 transition-all duration-200 hover:scale-110 active:scale-95"
                      >
                        <Bookmark
                          className={`w-6 h-6 transition-all duration-200 ${
                            bookmarkedJobs.has(job.id) ? 'fill-blue-600 text-blue-600' : 'text-gray-600'
                          }`}
                        />
                      </button>
                    </div>

                    <p className="text-gray-600 mb-4 leading-relaxed line-clamp-2">
                      {job.description}
                    </p>

                    {job.requirements && job.requirements.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">Required Skills:</h4>
                        <div className="flex flex-wrap gap-2">
                          {job.requirements.slice(0, 6).map((req, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium"
                            >
                              {req}
                            </span>
                          ))}
                          {job.requirements.length > 6 && (
                            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                              +{job.requirements.length - 6} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center text-sm text-gray-600">
                        <Users className="w-4 h-4 mr-2" />
                        <span>{job.applications_count} applicants</span>
                      </div>
                      <button className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 active:scale-95">
                        Apply Now
                      </button>
                    </div>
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

export default Jobs;
