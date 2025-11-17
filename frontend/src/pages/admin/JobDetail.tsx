import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Briefcase, MapPin, DollarSign, Clock, Calendar, Building, Users, Edit, Trash2, AlertCircle, FileText } from 'lucide-react';
import { jobService } from '@/services/jobService';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchJob();
    }
  }, [id]);

  const fetchJob = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await jobService.getById(Number(id));
      setJob(data);
    } catch (err: any) {
      console.error('Failed to fetch job:', err);
      setError(err.response?.data?.message || 'Failed to load job');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this job posting? This action cannot be undone.')) return;

    try {
      await jobService.delete(Number(id));
      navigate('/admin/jobs');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete job');
    }
  };

  const getTypeColor = (type: string) => {
    const colors: {[key: string]: string} = {
      'full-time': 'bg-blue-100 text-blue-700',
      'part-time': 'bg-green-100 text-green-700',
      'contract': 'bg-purple-100 text-purple-700',
      'internship': 'bg-orange-100 text-orange-700',
      'remote': 'bg-indigo-100 text-indigo-700'
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-2">{error || 'Job not found'}</p>
          <button
            onClick={() => navigate('/admin/jobs')}
            className="text-blue-600 hover:text-blue-700 font-semibold"
          >
            Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/admin/jobs')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Jobs</span>
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate(`/admin/jobs/edit/${job.id}`)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>Edit Job</span>
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        {/* Job Card */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-8 text-white">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold mb-2">{job.title}</h1>
                <div className="flex items-center space-x-4 text-blue-100">
                  <div className="flex items-center space-x-2">
                    <Building className="w-4 h-4" />
                    <span className="text-sm">{job.company}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">{job.location}</span>
                  </div>
                </div>
              </div>
              <div className={`px-4 py-2 rounded-xl text-sm font-medium capitalize ${getTypeColor(job.type)}`}>
                {job.type}
              </div>
            </div>
          </div>

          {/* Job Information */}
          <div className="p-8 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Job Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {job.salary && (
                <div>
                  <label className="text-sm font-semibold text-gray-600 mb-1 block">Salary Range</label>
                  <div className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    <p className="font-semibold text-gray-900">{job.salary}</p>
                  </div>
                </div>
              )}

              {job.deadline && (
                <div>
                  <label className="text-sm font-semibold text-gray-600 mb-1 block">Application Deadline</label>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <p className="font-semibold text-gray-900">
                      {new Date(job.deadline).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}

              {job.category && (
                <div>
                  <label className="text-sm font-semibold text-gray-600 mb-1 block">Category</label>
                  <p className="font-semibold text-gray-900 capitalize">
                    {typeof job.category === 'object' && 'name' in job.category
                      ? job.category.name
                      : String(job.category)}
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div>
                <label className="text-sm font-semibold text-gray-600 mb-1 block">Posted On</label>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <p className="text-gray-900">
                    {job.created_at ? new Date(job.created_at).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-600 mb-1 block">Total Applications</label>
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-gray-400" />
                  <p className="font-semibold text-gray-900">{job.applications_count || 0}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="p-8 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Job Description</h2>
            <div className="bg-gray-50 rounded-xl p-6">
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {job.description || 'No description provided'}
              </p>
            </div>
          </div>

          {/* Requirements */}
          {job.requirements && (
            <div className="p-8 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Requirements</h2>
              <div className="bg-gray-50 rounded-xl p-6">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {job.requirements}
                </p>
              </div>
            </div>
          )}

          {/* Responsibilities */}
          {job.responsibilities && (
            <div className="p-8 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Responsibilities</h2>
              <div className="bg-gray-50 rounded-xl p-6">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {job.responsibilities}
                </p>
              </div>
            </div>
          )}

          {/* Benefits */}
          {job.benefits && (
            <div className="p-8 bg-gray-50">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Benefits</h2>
              <div className="bg-white rounded-xl p-6">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {job.benefits}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Applications Section */}
        {job.applications_count > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Applications</h2>
              <span className="text-sm text-gray-600">{job.applications_count} total applications</span>
            </div>
            <button
              onClick={() => navigate('/admin/applications', { state: { jobId: job.id } })}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors"
            >
              <FileText className="w-5 h-5" />
              <span className="font-semibold">View All Applications</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobDetail;
