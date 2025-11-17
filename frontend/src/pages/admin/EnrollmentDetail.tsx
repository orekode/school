import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  BookOpen,
  Calendar,
  DollarSign,
  Clock,
  CheckCircle,
  PlayCircle,
  Award,
  Mail,
  Phone
} from 'lucide-react';

const EnrollmentDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  // Mock enrollment data - in real app this would be fetched based on id
  const enrollment = {
    id: 1,
    student: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+1 (555) 123-4567',
      avatar: 'https://ui-avatars.com/api/?name=John+Doe&size=200'
    },
    tutorial: {
      title: '90 Days Become UX Designer',
      instructor: 'Sarah Johnson',
      category: 'Design',
      duration: '12 weeks',
      totalLessons: 45
    },
    enrolledDate: '2024-01-15',
    lastActive: '2024-02-10',
    progress: 45,
    completedLessons: 20,
    timeSpent: '28 hours',
    status: 'active',
    payment: {
      amount: 120,
      method: 'Credit Card',
      transactionId: 'TXN-2024-0115-001',
      paidDate: '2024-01-15'
    },
    certificates: [],
    quizScores: [
      { quiz: 'Introduction to UX', score: 92, date: '2024-01-20' },
      { quiz: 'Design Thinking Basics', score: 88, date: '2024-01-25' },
      { quiz: 'User Research Methods', score: 95, date: '2024-02-01' }
    ],
    curriculum: [
      {
        section: 'Getting Started',
        lessons: [
          { title: 'Welcome to UX Design', completed: true, duration: '15 min' },
          { title: 'What is UX?', completed: true, duration: '20 min' },
          { title: 'Design Process Overview', completed: true, duration: '25 min' }
        ]
      },
      {
        section: 'User Research',
        lessons: [
          { title: 'Understanding Your Users', completed: true, duration: '30 min' },
          { title: 'Conducting Interviews', completed: true, duration: '45 min' },
          { title: 'Creating User Personas', completed: false, duration: '40 min' }
        ]
      },
      {
        section: 'Design Principles',
        lessons: [
          { title: 'Visual Hierarchy', completed: false, duration: '35 min' },
          { title: 'Color Theory', completed: false, duration: '40 min' },
          { title: 'Typography Basics', completed: false, duration: '30 min' }
        ]
      }
    ]
  };

  const getStatusColor = (status: string) => {
    const colors: {[key: string]: string} = {
      active: 'bg-blue-100 text-blue-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 75) return 'bg-green-600';
    if (progress >= 50) return 'bg-blue-600';
    if (progress >= 25) return 'bg-yellow-600';
    return 'bg-red-600';
  };

  const averageQuizScore = enrollment.quizScores.reduce((sum, quiz) => sum + quiz.score, 0) / enrollment.quizScores.length;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button onClick={() => navigate('/admin/enrollments')} className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 mb-4">
          <ArrowLeft className="w-5 h-5" />
          <span className="font-semibold">Back to Enrollments</span>
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Enrollment Details</h1>
            <p className="text-gray-600 mt-1">Detailed view of student enrollment</p>
          </div>
          <span className={`px-4 py-2 rounded-xl font-semibold capitalize ${getStatusColor(enrollment.status)}`}>
            {enrollment.status}
          </span>
        </div>
      </div>

      {/* Student & Tutorial Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student Info */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <User className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">Student Information</h2>
          </div>
          <div className="flex items-center space-x-4 mb-4">
            <img src={enrollment.student.avatar} alt={enrollment.student.name} className="w-16 h-16 rounded-full" />
            <div>
              <h3 className="text-lg font-bold text-gray-900">{enrollment.student.name}</h3>
              <button
                onClick={() => navigate(`/admin/users/${enrollment.id}`)}
                className="text-sm text-blue-600 hover:underline"
              >
                View full profile
              </button>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-gray-600">
              <Mail className="w-4 h-4" />
              <span>{enrollment.student.email}</span>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Phone className="w-4 h-4" />
              <span>{enrollment.student.phone}</span>
            </div>
          </div>
        </div>

        {/* Tutorial Info */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <BookOpen className="w-5 h-5 text-purple-600" />
            <h2 className="text-xl font-bold text-gray-900">Tutorial Information</h2>
          </div>
          <div className="space-y-3">
            <div>
              <h3 className="text-lg font-bold text-gray-900">{enrollment.tutorial.title}</h3>
              <p className="text-sm text-gray-600">by {enrollment.tutorial.instructor}</p>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg font-medium">
                {enrollment.tutorial.category}
              </span>
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>{enrollment.tutorial.duration}</span>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              <p><strong>Total Lessons:</strong> {enrollment.tutorial.totalLessons}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center space-x-2 text-blue-600 mb-2">
            <PlayCircle className="w-5 h-5" />
            <p className="text-sm font-semibold">Progress</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">{enrollment.progress}%</p>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
            <div
              className={`h-2 rounded-full ${getProgressColor(enrollment.progress)}`}
              style={{ width: `${enrollment.progress}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center space-x-2 text-green-600 mb-2">
            <CheckCircle className="w-5 h-5" />
            <p className="text-sm font-semibold">Completed</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {enrollment.completedLessons}/{enrollment.tutorial.totalLessons}
          </p>
          <p className="text-sm text-gray-600 mt-1">lessons</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center space-x-2 text-purple-600 mb-2">
            <Clock className="w-5 h-5" />
            <p className="text-sm font-semibold">Time Spent</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">{enrollment.timeSpent}</p>
          <p className="text-sm text-gray-600 mt-1">total learning time</p>
        </div>

        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center space-x-2 text-orange-600 mb-2">
            <Award className="w-5 h-5" />
            <p className="text-sm font-semibold">Avg. Quiz Score</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">{Math.round(averageQuizScore)}%</p>
          <p className="text-sm text-gray-600 mt-1">{enrollment.quizScores.length} quizzes taken</p>
        </div>
      </div>

      {/* Enrollment & Payment Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enrollment Timeline */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Calendar className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-900">Enrollment Timeline</h2>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Enrolled Date:</span>
              <span className="font-semibold text-gray-900">{enrollment.enrolledDate}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Last Active:</span>
              <span className="font-semibold text-gray-900">{enrollment.lastActive}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Days Enrolled:</span>
              <span className="font-semibold text-gray-900">
                {Math.floor((new Date().getTime() - new Date(enrollment.enrolledDate).getTime()) / (1000 * 60 * 60 * 24))} days
              </span>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <DollarSign className="w-5 h-5 text-green-600" />
            <h2 className="text-xl font-bold text-gray-900">Payment Information</h2>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Amount Paid:</span>
              <span className="font-bold text-green-600 text-lg">${enrollment.payment.amount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Payment Method:</span>
              <span className="font-semibold text-gray-900">{enrollment.payment.method}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Transaction ID:</span>
              <span className="font-mono text-sm text-gray-900">{enrollment.payment.transactionId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Payment Date:</span>
              <span className="font-semibold text-gray-900">{enrollment.payment.paidDate}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz Performance */}
      <div className="bg-white rounded-2xl border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Quiz Performance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Quiz Name</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Score</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Completed Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">Performance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {enrollment.quizScores.map((quiz, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-900">{quiz.quiz}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-blue-600">{quiz.score}%</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{quiz.date}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                      quiz.score >= 90 ? 'bg-green-100 text-green-700' :
                      quiz.score >= 70 ? 'bg-blue-100 text-blue-700' :
                      quiz.score >= 50 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {quiz.score >= 90 ? 'Excellent' :
                       quiz.score >= 70 ? 'Good' :
                       quiz.score >= 50 ? 'Fair' : 'Needs Improvement'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Curriculum Progress */}
      <div className="bg-white rounded-2xl border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Curriculum Progress</h2>
        </div>
        <div className="p-6 space-y-6">
          {enrollment.curriculum.map((section, index) => (
            <div key={index}>
              <h3 className="font-bold text-gray-900 mb-3 text-lg">{section.section}</h3>
              <div className="space-y-2">
                {section.lessons.map((lesson, lessonIndex) => (
                  <div key={lessonIndex} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {lesson.completed ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                      )}
                      <span className={`${lesson.completed ? 'text-gray-900' : 'text-gray-600'}`}>
                        {lesson.title}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-sm text-gray-600">{lesson.duration}</span>
                      {lesson.completed && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
                          Completed
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EnrollmentDetail;
