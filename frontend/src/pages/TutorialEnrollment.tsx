import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import {
  User,
  Mail,
  Phone,
  CreditCard,
  Calendar,
  GraduationCap,
  Clock,
  Star,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Shield,
  BookOpen
} from 'lucide-react';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
import { enrollmentService } from '@/services/enrollmentService';
import { useAuth } from '@/contexts/AuthContext';

const TutorialEnrollment = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tutorialId = searchParams.get('id');
  const { isAuthenticated, user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [tutorial, setTutorial] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    // Educational Background
    currentEducation: '',
    experience: '',
    learningGoals: '',
    // Payment
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    agreeToTerms: false
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Fetch tutorial details
  useEffect(() => {
    const fetchTutorial = async () => {
      if (!tutorialId) {
        navigate('/tutorials');
        return;
      }

      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/tutorials/${tutorialId}`);
        setTutorial(response.data);
      } catch (error) {
        console.error('Failed to fetch tutorial:', error);
        setErrors({ fetch: 'Failed to load tutorial details. Please try again.' });
      } finally {
        setLoading(false);
      }
    };

    fetchTutorial();
  }, [tutorialId, navigate]);

  const validateStep = (step: number) => {
    const newErrors: {[key: string]: string} = {};

    if (step === 1) {
      if (!formData.currentEducation) {
        newErrors.currentEducation = 'Please select your current education level';
      }
      if (!formData.learningGoals.trim()) {
        newErrors.learningGoals = 'Please tell us about your learning goals';
      }
    }

    if (step === 2) {
      if (!formData.cardNumber) {
        newErrors.cardNumber = 'Card number is required';
      } else if (!/^\d{16}$/.test(formData.cardNumber.replace(/\s/g, ''))) {
        newErrors.cardNumber = 'Please enter a valid 16-digit card number';
      }
      if (!formData.cardName.trim()) {
        newErrors.cardName = 'Cardholder name is required';
      }
      if (!formData.expiryDate) {
        newErrors.expiryDate = 'Expiry date is required';
      }
      if (!formData.cvv) {
        newErrors.cvv = 'CVV is required';
      } else if (!/^\d{3,4}$/.test(formData.cvv)) {
        newErrors.cvv = 'Please enter a valid CVV';
      }
      if (!formData.agreeToTerms) {
        newErrors.agreeToTerms = 'You must agree to the terms and conditions';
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

      // Create enrollment
      await enrollmentService.create({
        tutorial_id: Number(tutorialId),
        current_education: formData.currentEducation,
        experience: formData.experience,
        learning_goals: formData.learningGoals,
        payment_method: 'credit_card',
      });

      setSubmitSuccess(true);
      setTimeout(() => {
        navigate('/tutorials');
      }, 3000);
    } catch (err: any) {
      const errorResponse = err.response?.data;
      if (errorResponse?.errors) {
        const errorMessages = Object.entries(errorResponse.errors)
          .map(([field, messages]) => {
            const fieldName = field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            const message = Array.isArray(messages) ? messages[0] : messages;
            return `${fieldName}: ${message}`;
          })
          .join('\n');
        setErrors({ submit: errorMessages });
      } else {
        setErrors({ submit: errorResponse?.message || 'Failed to create enrollment. Please try again.' });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
    return formatted;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <div className="bg-blue-600 pb-20">
        <Nav />
      </div>

      {/* Main Content */}
      <div className="px-6 sm:px-8 lg:px-12 xl:px-16 -mt-10 pb-16 relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* Back Button */}
          <button
            onClick={() => navigate('/tutorials')}
            className="mb-6 flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back to Tutorials</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-br from-blue-600 to-blue-500 p-8">
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                      <GraduationCap className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h1 className="text-3xl font-bold text-white">Enroll in Course</h1>
                      <p className="text-blue-100">Complete your registration</p>
                    </div>
                  </div>

                  {/* Progress Steps */}
                  <div className="flex items-center justify-between">
                    {[
                      { num: 1, label: 'Background' },
                      { num: 2, label: 'Payment' }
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
                        {index < 1 && (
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

                {/* Form Content */}
                <div className="p-8">
                  {errors.fetch && (
                    <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start space-x-3">
                      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-red-800 font-semibold">Error</p>
                        <p className="text-red-700 text-sm">{errors.fetch}</p>
                      </div>
                    </div>
                  )}
                  {loading ? (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading tutorial details...</p>
                    </div>
                  ) : submitSuccess ? (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-10 h-10 text-green-600" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-3">Enrollment Successful!</h2>
                      <p className="text-gray-600 mb-6">
                        Welcome aboard! Check your email for course access details.
                      </p>
                      <div className="inline-block bg-blue-50 border border-blue-200 rounded-xl px-6 py-3">
                        <p className="text-sm text-blue-700">Redirecting to tutorials...</p>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit}>
                      {errors.submit && (
                        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start space-x-3">
                          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-red-800 font-semibold">Submission Error</p>
                            <p className="text-red-700 text-sm whitespace-pre-line">{errors.submit}</p>
                          </div>
                        </div>
                      )}

                      {/* Step 1: Educational Background */}
                      {currentStep === 1 && (
                        <div className="space-y-6">
                          <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Educational Background</h2>
                            <p className="text-gray-600">Help us understand your experience</p>
                          </div>

                          <div>
                            <label htmlFor="currentEducation" className="block text-sm font-semibold text-gray-700 mb-2">
                              Current Education Level
                            </label>
                            <select
                              id="currentEducation"
                              name="currentEducation"
                              value={formData.currentEducation}
                              onChange={handleChange}
                              className={`w-full px-4 py-3 rounded-xl border-2 transition-all ${
                                errors.currentEducation
                                  ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                                  : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                              } focus:outline-none focus:ring-2`}
                            >
                              <option value="">Select your education level</option>
                              <option value="high-school">High School</option>
                              <option value="undergraduate">Undergraduate</option>
                              <option value="graduate">Graduate</option>
                              <option value="postgraduate">Postgraduate</option>
                              <option value="other">Other</option>
                            </select>
                            {errors.currentEducation && (
                              <div className="mt-2 flex items-center space-x-1 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <p className="text-sm">{errors.currentEducation}</p>
                              </div>
                            )}
                          </div>

                          <div>
                            <label htmlFor="experience" className="block text-sm font-semibold text-gray-700 mb-2">
                              Relevant Experience (Optional)
                            </label>
                            <select
                              id="experience"
                              name="experience"
                              value={formData.experience}
                              onChange={handleChange}
                              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-blue-200 focus:outline-none focus:ring-2 transition-all"
                            >
                              <option value="">Select your experience level</option>
                              <option value="beginner">Complete Beginner</option>
                              <option value="some-knowledge">Some Knowledge</option>
                              <option value="intermediate">Intermediate</option>
                              <option value="advanced">Advanced</option>
                            </select>
                          </div>

                          <div>
                            <label htmlFor="learningGoals" className="block text-sm font-semibold text-gray-700 mb-2">
                              What are your learning goals?
                            </label>
                            <textarea
                              id="learningGoals"
                              name="learningGoals"
                              value={formData.learningGoals}
                              onChange={handleChange}
                              rows={4}
                              className={`w-full px-4 py-3 rounded-xl border-2 transition-all resize-none ${
                                errors.learningGoals
                                  ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                                  : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                              } focus:outline-none focus:ring-2`}
                              placeholder="Tell us what you hope to achieve with this course..."
                            />
                            {errors.learningGoals && (
                              <div className="mt-2 flex items-center space-x-1 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <p className="text-sm">{errors.learningGoals}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Step 2: Payment */}
                      {currentStep === 2 && (
                        <div className="space-y-6">
                          <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Information</h2>
                            <p className="text-gray-600">Secure payment processing</p>
                          </div>

                          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start space-x-3">
                            <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-blue-700">
                              Your payment information is encrypted and secure. We never store your card details.
                            </p>
                          </div>

                          <div>
                            <label htmlFor="cardNumber" className="block text-sm font-semibold text-gray-700 mb-2">
                              Card Number
                            </label>
                            <div className="relative">
                              <CreditCard className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                              <input
                                type="text"
                                id="cardNumber"
                                name="cardNumber"
                                value={formatCardNumber(formData.cardNumber)}
                                onChange={(e) => {
                                  const cleaned = e.target.value.replace(/\s/g, '');
                                  if (cleaned.length <= 16 && /^\d*$/.test(cleaned)) {
                                    handleChange(e);
                                  }
                                }}
                                className={`w-full pl-12 pr-4 py-3 rounded-xl border-2 transition-all ${
                                  errors.cardNumber
                                    ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                                    : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                                } focus:outline-none focus:ring-2`}
                                placeholder="1234 5678 9012 3456"
                                maxLength={19}
                              />
                            </div>
                            {errors.cardNumber && (
                              <div className="mt-2 flex items-center space-x-1 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <p className="text-sm">{errors.cardNumber}</p>
                              </div>
                            )}
                          </div>

                          <div>
                            <label htmlFor="cardName" className="block text-sm font-semibold text-gray-700 mb-2">
                              Cardholder Name
                            </label>
                            <input
                              type="text"
                              id="cardName"
                              name="cardName"
                              value={formData.cardName}
                              onChange={handleChange}
                              className={`w-full px-4 py-3 rounded-xl border-2 transition-all ${
                                errors.cardName
                                  ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                                  : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                              } focus:outline-none focus:ring-2`}
                              placeholder="John Doe"
                            />
                            {errors.cardName && (
                              <div className="mt-2 flex items-center space-x-1 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <p className="text-sm">{errors.cardName}</p>
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-6">
                            <div>
                              <label htmlFor="expiryDate" className="block text-sm font-semibold text-gray-700 mb-2">
                                Expiry Date
                              </label>
                              <input
                                type="text"
                                id="expiryDate"
                                name="expiryDate"
                                value={formData.expiryDate}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 rounded-xl border-2 transition-all ${
                                  errors.expiryDate
                                    ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                                    : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                                } focus:outline-none focus:ring-2`}
                                placeholder="MM/YY"
                                maxLength={5}
                              />
                              {errors.expiryDate && (
                                <div className="mt-2 flex items-center space-x-1 text-red-600">
                                  <AlertCircle className="w-4 h-4" />
                                  <p className="text-sm">{errors.expiryDate}</p>
                                </div>
                              )}
                            </div>

                            <div>
                              <label htmlFor="cvv" className="block text-sm font-semibold text-gray-700 mb-2">
                                CVV
                              </label>
                              <input
                                type="text"
                                id="cvv"
                                name="cvv"
                                value={formData.cvv}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 rounded-xl border-2 transition-all ${
                                  errors.cvv
                                    ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                                    : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
                                } focus:outline-none focus:ring-2`}
                                placeholder="123"
                                maxLength={4}
                              />
                              {errors.cvv && (
                                <div className="mt-2 flex items-center space-x-1 text-red-600">
                                  <AlertCircle className="w-4 h-4" />
                                  <p className="text-sm">{errors.cvv}</p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div>
                            <label className="flex items-start space-x-3 cursor-pointer group">
                              <input
                                type="checkbox"
                                name="agreeToTerms"
                                checked={formData.agreeToTerms}
                                onChange={handleChange}
                                className={`mt-1 w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer ${
                                  errors.agreeToTerms ? 'border-red-500' : ''
                                }`}
                              />
                              <span className="text-sm text-gray-700 group-hover:text-gray-900">
                                I agree to the{' '}
                                <Link to="/terms" className="font-semibold text-blue-600 hover:underline">
                                  Terms and Conditions
                                </Link>
                                {' '}and{' '}
                                <Link to="/refund-policy" className="font-semibold text-blue-600 hover:underline">
                                  Refund Policy
                                </Link>
                              </span>
                            </label>
                            {errors.agreeToTerms && (
                              <div className="mt-2 flex items-center space-x-1 text-red-600">
                                <AlertCircle className="w-4 h-4" />
                                <p className="text-sm">{errors.agreeToTerms}</p>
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
                        {currentStep < 2 ? (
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
                                <span>Processing...</span>
                              </>
                            ) : (
                              <>
                                <span>Complete Enrollment</span>
                              </>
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
                  <h3 className="text-xl font-bold text-white mb-1">Order Summary</h3>
                  <p className="text-blue-100 text-sm">Review your enrollment</p>
                </div>

                <div className="p-6 space-y-6">
                  {/* Course Info */}
                  {loading ? (
                    <div className="text-center py-8">
                      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <p className="text-gray-600 mt-2">Loading...</p>
                    </div>
                  ) : tutorial ? (
                    <>
                      <div>
                        <div className="flex items-start space-x-3 mb-4">
                          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <BookOpen className="w-6 h-6 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900 mb-1">{tutorial.title}</h4>
                            <p className="text-sm text-gray-600">by {tutorial.instructor}</p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 mb-3">
                          <div className="flex items-center bg-yellow-50 px-2 py-1 rounded-lg border border-yellow-200">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-bold ml-1 text-gray-800">{tutorial.rating || '4.9'}</span>
                          </div>
                          <span className="text-xs text-gray-500">({tutorial.enrollments_count || 0} enrolled)</span>
                        </div>

                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>{tutorial.duration || 'Self-paced'}</span>
                        </div>
                      </div>

                      <div className="border-t border-gray-200 pt-6 space-y-3">
                        <div className="border-t border-gray-200 pt-3 flex items-center justify-between">
                          <span className="text-lg font-bold text-gray-900">Total</span>
                          <span className="text-2xl font-bold text-blue-600">${tutorial.price}</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-2" />
                      <p className="text-red-600">Failed to load tutorial details</p>
                    </div>
                  )}

                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-2">
                    <p className="text-sm font-semibold text-gray-900">What's included:</p>
                    <ul className="space-y-2 text-sm text-gray-700">
                      <li className="flex items-center space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        <span>Full lifetime access</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        <span>Certificate of completion</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        <span>30-day money-back guarantee</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        <span>Access on mobile and desktop</span>
                      </li>
                    </ul>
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

export default TutorialEnrollment;
