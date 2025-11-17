import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Calendar, Send, Trash2, AlertCircle, CheckCircle } from 'lucide-react';
import { messageService } from '@/services/messageService';

const MessageDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    if (id) {
      fetchMessage();
    }
  }, [id]);

  const fetchMessage = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await messageService.getById(Number(id));
      setMessage(data);

      // Mark as read if unread
      if (!data.is_read) {
        await messageService.toggleRead(Number(id));
      }
    } catch (err: any) {
      console.error('Failed to fetch message:', err);
      setError(err.response?.data?.message || 'Failed to load message');
    } finally {
      setLoading(false);
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) return;

    try {
      setSendingReply(true);
      await messageService.reply(Number(id), replyText);
      setReplyText('');
      alert('Reply sent successfully!');
      navigate('/admin/messages');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to send reply');
    } finally {
      setSendingReply(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;

    try {
      await messageService.delete(Number(id));
      navigate('/admin/messages');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete message');
    }
  };

  const handleToggleRead = async () => {
    try {
      await messageService.toggleRead(Number(id));
      fetchMessage();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update message status');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading message...</p>
        </div>
      </div>
    );
  }

  if (error || !message) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-2">{error || 'Message not found'}</p>
          <button
            onClick={() => navigate('/admin/messages')}
            className="text-blue-600 hover:text-blue-700 font-semibold"
          >
            Back to Messages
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
            onClick={() => navigate('/admin/messages')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Messages</span>
          </button>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleToggleRead}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{message.is_read ? 'Mark as Unread' : 'Mark as Read'}</span>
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

        {/* Message Card */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-8 text-white">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold mb-2">{message.subject || 'No Subject'}</h1>
                <div className="flex items-center space-x-4 text-blue-100">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm">
                      {message.created_at ? new Date(message.created_at).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                  <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                    message.is_read ? 'bg-white/20' : 'bg-yellow-400 text-yellow-900'
                  }`}>
                    {message.is_read ? 'Read' : 'Unread'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Sender Information */}
          <div className="p-8 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Sender Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-semibold text-gray-600 mb-1 block">Name</label>
                <p className="text-gray-900 font-medium">{message.name || 'Unknown'}</p>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-600 mb-1 block">Email</label>
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <a
                    href={`mailto:${message.email}`}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    {message.email || 'N/A'}
                  </a>
                </div>
              </div>

              {message.phone && (
                <div>
                  <label className="text-sm font-semibold text-gray-600 mb-1 block">Phone</label>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <a
                      href={`tel:${message.phone}`}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      {message.phone}
                    </a>
                  </div>
                </div>
              )}

              <div>
                <label className="text-sm font-semibold text-gray-600 mb-1 block">Received On</label>
                <p className="text-gray-900">
                  {message.created_at ? new Date(message.created_at).toLocaleString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Message Content */}
          <div className="p-8 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Message</h2>
            <div className="bg-gray-50 rounded-xl p-6">
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {message.message || 'No message content'}
              </p>
            </div>
          </div>

          {/* Reply Section */}
          <div className="p-8 bg-gray-50">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Send Reply</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  Reply Message
                </label>
                <textarea
                  rows={6}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Type your reply here... This will be sent to the sender's email address."
                  disabled={sendingReply}
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setReplyText('')}
                  className="px-6 py-3 border-2 border-gray-200 rounded-xl hover:bg-gray-100 transition-colors font-medium"
                  disabled={sendingReply}
                >
                  Clear
                </button>
                <button
                  onClick={handleSendReply}
                  disabled={!replyText.trim() || sendingReply}
                  className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                >
                  <Send className="w-5 h-5" />
                  <span>{sendingReply ? 'Sending...' : 'Send Reply'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageDetail;
