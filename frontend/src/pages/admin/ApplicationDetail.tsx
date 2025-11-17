import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { applicationService } from '@/services/applicationService';
import {
  ArrowLeft,
  User,
  Briefcase,
  Calendar,
  Mail,
  Phone,
  MapPin,
  FileText,
  Download,
  CheckCircle,
  XCircle,
  Clock,
  Building
} from 'lucide-react';

const ApplicationDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [application, setApplication] = useState<any>(null);

  useEffect(() => {
    if (id) {
      fetchApplication();
    }
  }, [id]);

  const fetchApplication = async () => {
    try {
      setLoading(true);
      const data = await applicationService.getById(Number(id));
      setApplication(data);
    } catch (err: any) {
      console.error('Failed to fetch application:', err);
      setError(err.response?.data?.message || 'Failed to load application');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!confirm(`Change status to ${newStatus}?`)) return;

    try {
      await applicationService.updateStatus(Number(id), { status: newStatus });
      fetchApplication();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading application...</p>
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-red-800">{error || 'Application not found'}</p>
        </div>
        <button onClick={() => navigate('/admin/applications')} className="mt-4 text-blue-600 hover:underline">
          Back to Applications
        </button>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const colors: {[key: string]: string} = {
      pending: 'bg-yellow-100 text-yellow-700',
      reviewing: 'bg-blue-100 text-blue-700',
      accepted: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button onClick={() => navigate('/admin/applications')} className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 mb-4">
          <ArrowLeft className="w-5 h-5" />
          <span className="font-semibold">Back to Applications</span>
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Application Details</h1>
            <p className="text-gray-600 mt-1">Review and manage job application</p>
          </div>
          <div className="flex items-center space-x-3">
            <span className={`px-4 py-2 rounded-xl font-semibold capitalize ${getStatusColor(application.status)}`}>
              {application.status}
            </span>
            {application.status !== 'accepted' && application.status !== 'rejected' && (
            <div className="flex space-x-2">
              <button
                onClick={() => handleStatusChange('accepted')}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 shadow-lg"
              >
                <CheckCircle className="w-5 h-5" />
                <span className="font-semibold">Accept</span>
              </button>
              <button
                onClick={() => handleStatusChange('rejected')}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 shadow-lg"
              >
                <XCircle className="w-5 h-5" />
                <span className="font-semibold">Reject</span>
              </button>
            </div>
            )}
          </div>
        </div>
      </div>

      {/* Applicant & Job Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Applicant Info */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <User className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">Applicant Information</h2>
          </div>
          <div className="flex items-center space-x-4 mb-4">
            <img src={application.user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(application.user?.name || 'User')}`} alt={application.user?.name} className="w-16 h-16 rounded-full" />
            <div>
              <h3 className="text-lg font-bold text-gray-900">{application.user?.name || 'Unknown'}</h3>
              <button
                onClick={() => navigate(`/admin/users/${application.user_id}`)}
                className="text-sm text-blue-600 hover:underline"
              >
                View full profile
              </button>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-gray-600">
              <Mail className="w-4 h-4" />
              <a href={`mailto:${application.user?.email}`} className="hover:text-blue-600">
                {application.user?.email}
              </a>
            </div>
            {application.user?.phone && (
              <div className="flex items-center space-x-2 text-gray-600">
                <Phone className="w-4 h-4" />
                <a href={`tel:${application.user.phone}`} className="hover:text-blue-600">
                  {application.user.phone}
                </a>
              </div>
            )}
            {application.user?.location && (
              <div className="flex items-center space-x-2 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{application.user.location}</span>
              </div>
            )}
            <div className="flex items-center space-x-2 text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>Applied on {new Date(application.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Job Info */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Briefcase className="w-5 h-5 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">Job Information</h2>
          </div>
          <div className="space-y-3">
            <div>
              <h3 className="text-lg font-bold text-gray-900">{application.job?.title || 'Unknown Job'}</h3>
              <div className="flex items-center space-x-2 text-gray-600 mt-1">
                <Building className="w-4 h-4" />
                <span>{application.job?.company || 'N/A'}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-600">Location</p>
                <p className="font-semibold text-gray-900">{application.job?.location || 'N/A'}</p>
              </div>
              <div>
                <p className="text-gray-600">Job Type</p>
                <p className="font-semibold text-gray-900 capitalize">{application.job?.type || 'N/A'}</p>
              </div>
              {application.job?.salary && (
                <div className="col-span-2">
                  <p className="text-gray-600">Salary Range</p>
                  <p className="font-semibold text-gray-900">{application.job.salary}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Resume & Portfolio */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {application.resume_path && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h2 className="text-xl font-bold text-gray-900">Resume</h2>
              </div>
              <button
                onClick={async () => {
                  try {
                    const blob = await applicationService.downloadResume(application.id);
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `resume-${application.user?.name || application.id}.pdf`;
                    link.click();
                    window.URL.revokeObjectURL(url);
                  } catch (err: any) {
                    alert('Failed to download resume');
                  }
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
              >
                <Download className="w-4 h-4" />
                <span className="font-semibold">Download</span>
              </button>
            </div>
            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
              <FileText className="w-8 h-8 text-gray-400" />
              <div>
                <p className="font-semibold text-gray-900">{application.resume_path?.split('/').pop() || 'resume.pdf'}</p>
                <p className="text-sm text-gray-600">PDF Document</p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Clock className="w-5 h-5 text-green-600" />
            <h2 className="text-xl font-bold text-gray-900">Additional Information</h2>
          </div>
          <div className="space-y-3">
            {application.portfolio_url && (
              <div>
                <p className="text-gray-600 text-sm">Portfolio</p>
                <a href={application.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-semibold">
                  {application.portfolio_url}
                </a>
              </div>
            )}
            <div>
              <p className="text-gray-600 text-sm">Availability</p>
              <p className="font-semibold text-gray-900">{application.availability || 'Not specified'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Cover Letter */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <FileText className="w-5 h-5 text-purple-600" />
          <h2 className="text-xl font-bold text-gray-900">Cover Letter</h2>
        </div>
        <div className="bg-gray-50 rounded-lg p-6">
          <p className="text-gray-700 whitespace-pre-line leading-relaxed">{application.coverLetter}</p>
        </div>
      </div>

      {/* Experience */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Briefcase className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900">Work Experience</h2>
        </div>
        <div className="space-y-4">
          {Array.isArray(application.experience) && application.experience.length > 0 ? (
            application.experience.map((exp: any, index: number) => (
              <div key={index} className="border-l-4 border-blue-600 pl-4 py-2">
                <h3 className="font-bold text-gray-900">{exp.title}</h3>
                <p className="text-sm text-gray-600">{exp.company} • {exp.duration}</p>
                {exp.description && <p className="text-gray-700 mt-2">{exp.description}</p>}
              </div>
            ))
          ) : (
            <p className="text-gray-500">No experience information provided</p>
          )}
        </div>
      </div>

      {/* Education & Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Education */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <FileText className="w-5 h-5 text-green-600" />
            <h2 className="text-xl font-bold text-gray-900">Education</h2>
          </div>
          <div className="space-y-3">
            {Array.isArray(application.education) && application.education.length > 0 ? (
              application.education.map((edu: any, index: number) => (
                <div key={index} className="border-l-4 border-green-600 pl-4 py-2">
                  <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                  <p className="text-sm text-gray-600">{edu.institution}</p>
                  <p className="text-sm text-gray-600">Graduated: {edu.year}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No education information provided</p>
            )}
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircle className="w-5 h-5 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">Skills</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {Array.isArray(application.skills) && application.skills.length > 0 ? (
              application.skills.map((skill: string, index: number) => (
                <span key={index} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-gray-500">No skills listed</p>
            )}
          </div>
        </div>
      </div>

      {/* Notes Section */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <FileText className="w-5 h-5 text-gray-600" />
          <h2 className="text-xl font-bold text-gray-900">Internal Notes</h2>
        </div>
        <textarea
          placeholder="Add notes about this application..."
          rows={4}
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          defaultValue={application.admin_notes || ''}
        />
        <div className="mt-3 flex justify-end">
          <button className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-semibold">
            Save Notes
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetail;
