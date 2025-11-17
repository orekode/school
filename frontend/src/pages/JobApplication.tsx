import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Link2,
  Upload,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Building,
  DollarSign
} from 'lucide-react';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { jobService } from '@/services/jobService';
import { applicationService } from '@/services/applicationService';
import { useAuth } from '@/contexts/AuthContext';
import type { Job } from '@/types/api';

const JobApplication = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('id');
  const { user, isAuthenticated } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    job_id: jobId || '',
    cover_letter: '',
    portfolio_url: '',
    experience: [] as Array<{ title: string; company: string; duration: string }>,
    education: [] as Array<{ degree: string; institution: string; year: string }>,
    skills: [] as string[],
    availability: '',
    // Resume will be handled separately
  });

  const [experienceInput, setExperienceInput] = useState({ title: '', company: '', duration: '' });
  const [educationInput, setEducationInput] = useState({ degree: '', institution: '', year: '' });
  const [skillInput, setSkillInput] = useState('');
  const [resume, setResume] = useState<File | null>(null);

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/jobs/apply?id=${jobId}`);
      return;
    }

    if (!jobId) {
      navigate('/jobs');
      return;
    }

    fetchJob();
  }, [jobId, isAuthenticated]);

  const fetchJob = async () => {
    try {
      setLoading(true);
      const response = await jobService.getById(Number(jobId));
      console.log(response, "over here")
      setJob(response);
      setFormData(prev => ({ ...prev, job_id: jobId || '' }));
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const addExperience = () => {
    if (experienceInput.title && experienceInput.company && experienceInput.duration) {
      setFormData(prev => ({
        ...prev,
        experience: [...prev.experience, experienceInput]
      }));
      setExperienceInput({ title: '', company: '', duration: '' });
    }
  };

  const removeExperience = (index: number) => {
    setFormData(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  const addEducation = () => {
    if (educationInput.degree && educationInput.institution && educationInput.year) {
      setFormData(prev => ({
        ...prev,
        education: [...prev.education, educationInput]
      }));
      setEducationInput({ degree: '', institution: '', year: '' });
    }
  };

  const removeEducation = (index: number) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  const validateStep = (step: number) => {
    const newErrors: {[key: string]: string} = {};

    if (step === 1) {
      if (!formData.cover_letter.trim()) {
        newErrors.cover_letter = 'Cover letter is required';
      }
      if (!resume) {
        newErrors.resume = 'Resume is required';
      }
    }

    if (step === 2) {
      if (formData.experience.length === 0) {
        newErrors.experience = 'Please add at least one work experience';
      }
      if (formData.education.length === 0) {
        newErrors.education = 'Please add at least one education entry';
      }
    }

    if (step === 3) {
      if (formData.skills.length === 0) {
        newErrors.skills = 'Please add at least one skill';
      }
      if (!formData.availability.trim()) {
        newErrors.availability = 'Availability is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep(3)) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Get CSRF cookie first
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';
      await axios.get(`${backendUrl}/sanctum/csrf-cookie`, {
        withCredentials: true,
      });

      const formDataToSend = new FormData();
      formDataToSend.append('job_id', formData.job_id);
      formDataToSend.append('cover_letter', formData.cover_letter);

      // Only append portfolio_url if it's not empty and looks like a URL
      if (formData.portfolio_url && formData.portfolio_url.trim()) {
        formDataToSend.append('portfolio_url', formData.portfolio_url.trim());
      }

      // Send arrays as JSON strings (Laravel will parse them)
      formDataToSend.append('experience', JSON.stringify(formData.experience));
      formDataToSend.append('education', JSON.stringify(formData.education));
      formDataToSend.append('skills', JSON.stringify(formData.skills));
      formDataToSend.append('availability', formData.availability);

      if (resume) {
        formDataToSend.append('resume', resume);
      }

      await applicationService.create(formDataToSend);
      setSubmitSuccess(true);

      setTimeout(() => {
        navigate('/jobs');
      }, 3000);
    } catch (err: any) {
      // Extract user-friendly error messages
      const errorResponse = err.response?.data;

      if (errorResponse?.errors) {
        // Get the first error from each field
        const errorMessages = Object.entries(errorResponse.errors)
          .map(([field, messages]) => {
            const fieldName = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            const message = Array.isArray(messages) ? messages[0] : messages;
            return `${fieldName}: ${message}`;
          })
          .join('\n');

        setError(errorMessages);
      } else {
        setError(errorResponse?.message || 'Failed to submit application. Please check your information and try again.');
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setResume(e.target.files[0]);
      if (errors.resume) {
        setErrors(prev => ({ ...prev, resume: '' }));
      }
    }
  };

  if (loading) return <LoadingSpinner message="Loading job details..." />;
  if (error && !job) return <ErrorMessage message={error} onRetry={fetchJob} />;
  if (!job) return <ErrorMessage message="Job not found" onRetry={() => navigate('/jobs')} />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-blue-600 pb-20">
        <Nav />
      </div>

      <div className="px-6 sm:px-8 lg:px-12 xl:px-16 -mt-10 pb-16 relative z-10">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={() => navigate('/jobs')}
            className="mb-6 flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back to Jobs</span>
          </button>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-red-900 mb-1">Application Error</h3>
                  <div className="text-sm text-red-700 whitespace-pre-line">{error}</div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-br from-blue-600 to-blue-500 p-8">
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                      <Briefcase className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h1 className="text-3xl font-bold text-white">Apply for Position</h1>
                      <p className="text-blue-100">Submit your application</p>
                    </div>
                  </div>

                  {/* Progress Steps */}
                  <div className="flex items-center justify-between">
                    {[
                      { num: 1, label: 'Cover & Resume' },
                      { num: 2, label: 'Experience' },
                      { num: 3, label: 'Skills' }
                    ].map((step, index) => (
                      <React.Fragment key={step.num}>
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                              currentStep >= step.num
                                ? 'bg-white text-blue-600 shadow-lg'
                                : 'bg-white/20 text-white'
                            }`}
                          >
                            {currentStep > step.num ? (
                              <CheckCircle2 className="w-6 h-6" />
                            ) : (
                              step.num
                            )}
                          </div>
                          <span className="text-white text-xs mt-2 font-medium hidden sm:block">
                            {step.label}
                          </span>
                        </div>
                        {index < 2 && (
                          <div
                            className={`flex-1 h-1 mx-2 rounded transition-all ${
                              currentStep > step.num ? 'bg-white' : 'bg-white/20'
                            }`}
                          />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="p-8">
                  {submitSuccess ? (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-10 h-10 text-green-600" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-3">Application Submitted!</h2>
                      <p className="text-gray-600 mb-6">
                        Thank you for applying. We'll review your application and get back to you soon.
                      </p>
                      <div className="inline-block bg-blue-50 border border-blue-200 rounded-xl px-6 py-3">
                        <p className="text-sm text-blue-700">Redirecting to jobs...</p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit}>
                      {/* Step 1: Cover Letter & Resume */}
                      {currentStep === 1 && (
                        <div className="space-y-6">
                          <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Cover Letter & Resume</h2>
                            <p className="text-gray-600">Tell us why you're interested</p>
                          </div>

                          <div>
                            <label htmlFor="cover_letter" className="block text-sm font-semibold text-gray-700 mb-2">
                              Cover Letter
                            </label>
                            <textarea
                              id="cover_letter"
                              name="cover_letter"
                              value={formData.cover_letter}
                              onChange={handleChange}
                              rows={8}
                              className={`w-full px-4 py-3 rounded-xl border-2 transition-all resize-none ${
                                errors.cover_letter
                                  ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                                  : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                              } focus:outline-none focus:ring-2`}
                              placeholder="Explain why you're interested in this position and what makes you a great fit..."
                            />
                            {errors.cover_letter && (
                              <div className="mt-2 flex items-center space-x-1 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <p className="text-sm">{errors.cover_letter}</p>
                              </div>
                            )}
                          </div>

                          <div>
                            <label htmlFor="portfolio_url" className="block text-sm font-semibold text-gray-700 mb-2">
                              Portfolio URL (Optional)
                            </label>
                            <div className="relative">
                              <Link2 className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                              <input
                                type="url"
                                id="portfolio_url"
                                name="portfolio_url"
                                value={formData.portfolio_url}
                                onChange={handleChange}
                                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-200 focus:outline-none focus:ring-2 transition-all"
                                placeholder="https://yourportfolio.com"
                              />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="resume" className="block text-sm font-semibold text-gray-700 mb-2">
                              Resume/CV <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                              <Upload className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                              <input
                                type="file"
                                id="resume"
                                name="resume"
                                onChange={handleFileChange}
                                accept=".pdf,.doc,.docx"
                                className={`w-full pl-12 pr-4 py-3 rounded-xl border-2 transition-all ${
                                  errors.resume
                                    ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                                    : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                                } focus:outline-none focus:ring-2 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100`}
                              />
                            </div>
                            {resume && (
                              <p className="mt-2 text-sm text-green-600 flex items-center space-x-1">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Selected: {resume.name}</span>
                              </p>
                            )}
                            {errors.resume && (
                              <div className="mt-2 flex items-center space-x-1 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <p className="text-sm">{errors.resume}</p>
                              </div>
                            )}
                            <p className="mt-2 text-xs text-gray-500">Accepted formats: PDF, DOC, DOCX (Max 5MB)</p>
                          </div>
                        </div>
                      )}

                      {/* Step 2: Experience & Education */}
                      {currentStep === 2 && (
                        <div className="space-y-6">
                          <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Experience & Education</h2>
                            <p className="text-gray-600">Share your background</p>
                          </div>

                          {/* Experience */}
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Work Experience</label>
                            <div className="space-y-3 mb-3">
                              {formData.experience.map((exp, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                  <div>
                                    <p className="font-semibold text-gray-900">{exp.title}</p>
                                    <p className="text-sm text-gray-600">{exp.company} • {exp.duration}</p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => removeExperience(index)}
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    Remove
                                  </button>
                                </div>
                              ))}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <input
                                type="text"
                                placeholder="Job Title"
                                value={experienceInput.title}
                                onChange={(e) => setExperienceInput(prev => ({ ...prev, title: e.target.value }))}
                                className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-200 focus:outline-none focus:ring-2"
                              />
                              <input
                                type="text"
                                placeholder="Company"
                                value={experienceInput.company}
                                onChange={(e) => setExperienceInput(prev => ({ ...prev, company: e.target.value }))}
                                className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-200 focus:outline-none focus:ring-2"
                              />
                              <input
                                type="text"
                                placeholder="Duration"
                                value={experienceInput.duration}
                                onChange={(e) => setExperienceInput(prev => ({ ...prev, duration: e.target.value }))}
                                className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-200 focus:outline-none focus:ring-2"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={addExperience}
                              className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-semibold"
                            >
                              + Add Experience
                            </button>
                            {errors.experience && (
                              <div className="mt-2 flex items-center space-x-1 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <p className="text-sm">{errors.experience}</p>
                              </div>
                            )}
                          </div>

                          {/* Education */}
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Education</label>
                            <div className="space-y-3 mb-3">
                              {formData.education.map((edu, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                  <div>
                                    <p className="font-semibold text-gray-900">{edu.degree}</p>
                                    <p className="text-sm text-gray-600">{edu.institution} • {edu.year}</p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => removeEducation(index)}
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    Remove
                                  </button>
                                </div>
                              ))}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <input
                                type="text"
                                placeholder="Degree"
                                value={educationInput.degree}
                                onChange={(e) => setEducationInput(prev => ({ ...prev, degree: e.target.value }))}
                                className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-200 focus:outline-none focus:ring-2"
                              />
                              <input
                                type="text"
                                placeholder="Institution"
                                value={educationInput.institution}
                                onChange={(e) => setEducationInput(prev => ({ ...prev, institution: e.target.value }))}
                                className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-200 focus:outline-none focus:ring-2"
                              />
                              <input
                                type="text"
                                placeholder="Year"
                                value={educationInput.year}
                                onChange={(e) => setEducationInput(prev => ({ ...prev, year: e.target.value }))}
                                className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-200 focus:outline-none focus:ring-2"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={addEducation}
                              className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-semibold"
                            >
                              + Add Education
                            </button>
                            {errors.education && (
                              <div className="mt-2 flex items-center space-x-1 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <p className="text-sm">{errors.education}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Step 3: Skills & Availability */}
                      {currentStep === 3 && (
                        <div className="space-y-6">
                          <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Skills & Availability</h2>
                            <p className="text-gray-600">Final details</p>
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Skills</label>
                            <div className="flex flex-wrap gap-2 mb-3">
                              {formData.skills.map((skill, index) => (
                                <span
                                  key={index}
                                  className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium"
                                >
                                  {skill}
                                  <button
                                    type="button"
                                    onClick={() => removeSkill(skill)}
                                    className="text-blue-700 hover:text-blue-900"
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Add a skill"
                                value={skillInput}
                                onChange={(e) => setSkillInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                                className="flex-1 px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-200 focus:outline-none focus:ring-2"
                              />
                              <button
                                type="button"
                                onClick={addSkill}
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                              >
                                Add
                              </button>
                            </div>
                            {errors.skills && (
                              <div className="mt-2 flex items-center space-x-1 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <p className="text-sm">{errors.skills}</p>
                              </div>
                            )}
                          </div>

                          <div>
                            <label htmlFor="availability" className="block text-sm font-semibold text-gray-700 mb-2">
                              When can you start?
                            </label>
                            <input
                              type="text"
                              id="availability"
                              name="availability"
                              value={formData.availability}
                              onChange={handleChange}
                              className={`w-full px-4 py-3 rounded-xl border-2 transition-all ${
                                errors.availability
                                  ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                                  : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                              } focus:outline-none focus:ring-2`}
                              placeholder="e.g., Immediately, 2 weeks notice, 1 month"
                            />
                            {errors.availability && (
                              <div className="mt-2 flex items-center space-x-1 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <p className="text-sm">{errors.availability}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Navigation Buttons */}
                      <div className="mt-8 flex items-center justify-between">
                        {currentStep > 1 && (
                          <button
                            type="button"
                            onClick={handleBack}
                            className="px-6 py-3 border-2 border-gray-200 rounded-xl font-semibold text-gray-700 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
                          >
                            Back
                          </button>
                        )}
                        {currentStep < 3 ? (
                          <button
                            type="button"
                            onClick={handleNext}
                            className="ml-auto px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-all duration-200 shadow-lg hover:shadow-xl"
                          >
                            Continue
                          </button>
                        ) : (
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="ml-auto px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center space-x-2 shadow-lg hover:shadow-xl"
                          >
                            {isSubmitting ? (
                              <>
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span>Submitting...</span>
                              </>
                            ) : (
                              <span>Submit Application</span>
                            )}
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>

            {/* Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden sticky top-6">
                <div className="bg-gradient-to-br from-blue-600 to-blue-500 p-6">
                  <h3 className="text-xl font-bold text-white mb-1">Job Details</h3>
                  <p className="text-blue-100 text-sm">Position you're applying for</p>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                      <Briefcase className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 mb-1">{job.title}</h4>
                      <p className="text-sm text-gray-600 flex items-center space-x-1">
                        <Building className="w-4 h-4" />
                        <span>{job.company}</span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Job Type</span>
                      <span className="font-semibold text-gray-900 capitalize">{job.type}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Location</span>
                      <span className="font-semibold text-gray-900">{job.location}</span>
                    </div>
                    {job.salary && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Salary</span>
                        <span className="font-semibold text-gray-900">{job.salary}</span>
                      </div>
                    )}
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <p className="text-sm font-semibold text-gray-900 mb-2">Required Skills:</p>
                    <div className="flex flex-wrap gap-2">
                      {job.requirements.slice(0, 5).map((req, index) => (
                        <span key={index} className="px-2 py-1 bg-white text-gray-700 rounded text-xs font-medium">
                          {req}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default JobApplication;
