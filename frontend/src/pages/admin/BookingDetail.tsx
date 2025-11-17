import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, DollarSign, User, Wrench, MapPin, Phone, Mail, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { bookingService } from '@/services/bookingService';

const BookingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchBooking();
    }
  }, [id]);

  const fetchBooking = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await bookingService.getById(Number(id));
      setBooking(data);
    } catch (err: any) {
      console.error('Failed to fetch booking:', err);
      setError(err.response?.data?.message || 'Failed to load booking');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!confirm('Mark this booking as completed?')) return;

    try {
      await bookingService.complete(Number(id));
      fetchBooking();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to complete booking');
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await bookingService.cancel(Number(id));
      fetchBooking();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: {[key: string]: string} = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-blue-100 text-blue-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading booking...</p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-2">{error || 'Booking not found'}</p>
          <button
            onClick={() => navigate('/admin/bookings')}
            className="text-blue-600 hover:text-blue-700 font-semibold"
          >
            Back to Bookings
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
            onClick={() => navigate('/admin/bookings')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Bookings</span>
          </button>

          <div className="flex items-center space-x-3">
            <span className={`px-4 py-2 rounded-xl text-sm font-medium capitalize ${getStatusColor(booking.status)}`}>
              {booking.status}
            </span>
            {booking.status === 'confirmed' && (
              <button
                onClick={handleComplete}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Mark as Completed</span>
              </button>
            )}
            {(booking.status === 'pending' || booking.status === 'confirmed') && (
              <button
                onClick={handleCancel}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
              >
                <XCircle className="w-4 h-4" />
                <span>Cancel Booking</span>
              </button>
            )}
          </div>
        </div>

        {/* Booking Card */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-8 text-white">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold mb-2">Booking Details</h1>
                <div className="flex items-center space-x-4 text-blue-100">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">
                      {booking.booking_date ? new Date(booking.booking_date).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">{booking.time_slot || 'N/A'}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-blue-100 text-sm mb-1">Amount Paid</p>
                <p className="text-3xl font-bold">${booking.amount_paid}</p>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="p-8 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Customer Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-semibold text-gray-600 mb-1 block">Name</label>
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <button
                    onClick={() => navigate(`/admin/users/${booking.user_id}`)}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    {booking.user?.name || 'Unknown User'}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-600 mb-1 block">Email</label>
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <a
                    href={`mailto:${booking.user?.email}`}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    {booking.user?.email || 'N/A'}
                  </a>
                </div>
              </div>

              {booking.user?.phone && (
                <div>
                  <label className="text-sm font-semibold text-gray-600 mb-1 block">Phone</label>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <a
                      href={`tel:${booking.user.phone}`}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      {booking.user.phone}
                    </a>
                  </div>
                </div>
              )}

              {booking.user?.location && (
                <div>
                  <label className="text-sm font-semibold text-gray-600 mb-1 block">Location</label>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-900">{booking.user.location}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Service Information */}
          <div className="p-8 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Service Details</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-600 mb-1 block">Service Name</label>
                <div className="flex items-center space-x-2">
                  <Wrench className="w-5 h-5 text-blue-600" />
                  <p className="text-lg font-bold text-gray-900">{booking.service?.title || 'Unknown Service'}</p>
                </div>
              </div>

              {booking.service?.description && (
                <div>
                  <label className="text-sm font-semibold text-gray-600 mb-1 block">Description</label>
                  <p className="text-gray-700">{booking.service.description}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {booking.service?.price && (
                  <div>
                    <label className="text-sm font-semibold text-gray-600 mb-1 block">Service Price</label>
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <p className="font-semibold text-gray-900">${booking.service.price}</p>
                    </div>
                  </div>
                )}

                {booking.service?.duration && (
                  <div>
                    <label className="text-sm font-semibold text-gray-600 mb-1 block">Duration</label>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <p className="font-semibold text-gray-900">{booking.service.duration}</p>
                    </div>
                  </div>
                )}

                {booking.service?.category && (
                  <div>
                    <label className="text-sm font-semibold text-gray-600 mb-1 block">Category</label>
                    <p className="font-semibold text-gray-900 capitalize">
                      {typeof booking.service.category === 'object' && 'name' in booking.service.category
                        ? booking.service.category.name
                        : String(booking.service.category)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking Timeline */}
          <div className="p-8 bg-gray-50">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Booking Timeline</h2>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                <div>
                  <p className="font-semibold text-gray-900">Booking Created</p>
                  <p className="text-sm text-gray-600">
                    {booking.created_at ? new Date(booking.created_at).toLocaleString() : 'N/A'}
                  </p>
                </div>
              </div>

              {booking.updated_at && booking.updated_at !== booking.created_at && (
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-600 rounded-full mt-2"></div>
                  <div>
                    <p className="font-semibold text-gray-900">Last Updated</p>
                    <p className="text-sm text-gray-600">
                      {new Date(booking.updated_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-purple-600 rounded-full mt-2"></div>
                <div>
                  <p className="font-semibold text-gray-900">Scheduled Date</p>
                  <p className="text-sm text-gray-600">
                    {booking.booking_date ? new Date(booking.booking_date).toLocaleDateString() : 'N/A'} at {booking.time_slot || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Notes */}
          {booking.notes && (
            <div className="p-8 border-t border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Additional Notes</h2>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-gray-700 whitespace-pre-wrap">{booking.notes}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingDetail;
