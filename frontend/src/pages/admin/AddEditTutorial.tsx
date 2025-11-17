import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Upload,
  X,
  Plus,
  AlertCircle
} from 'lucide-react';
import { tutorialService } from '@/services/tutorialService';
import { categoryService } from '@/services/categoryService';
import type { Category } from '@/types/api';

const AddEditTutorial = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    instructor: '',
    category: '',
    category_id: '',
    description: '',
    price: '',
    original_price: '',
    duration: '',
    level: 'beginner',
    total_lessons: '1',
    status: 'draft',
    requirements: [''],
    learning_outcomes: ['']
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
    if (isEdit && id) {
      fetchTutorial();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAll({ type: 'tutorial' });
      setCategories(data.data || []);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const fetchTutorial = async () => {
    try {
      setLoading(true);
      const tutorial = await tutorialService.getById(Number(id));

      setFormData({
        title: tutorial.title || '',
        instructor: tutorial.instructor || '',
        category: typeof tutorial.category === 'object' && tutorial.category ? tutorial.category.name : (tutorial.category || ''),
        category_id: tutorial.category_id?.toString() || '',
        description: tutorial.description || '',
        price: tutorial.price?.toString() || '',
        original_price: tutorial.original_price?.toString() || '',
        duration: tutorial.duration || '',
        level: tutorial.level || 'beginner',
        total_lessons: tutorial.total_lessons?.toString() || '1',
        status: tutorial.status || 'draft',
        requirements: Array.isArray(tutorial.requirements) && tutorial.requirements.length > 0
          ? tutorial.requirements
          : [''],
        learning_outcomes: Array.isArray(tutorial.learning_outcomes) && tutorial.learning_outcomes.length > 0
          ? tutorial.learning_outcomes
          : ['']
      });

      if (tutorial.image_url) {
        setImagePreview(tutorial.image_url);
      }
    } catch (err: any) {
      console.error('Failed to fetch tutorial:', err);
      setError(err.response?.data?.message || 'Failed to load tutorial');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2048 * 1024) {
        setErrors(prev => ({ ...prev, image: 'Image must be less than 2MB' }));
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setErrors(prev => ({ ...prev, image: '' }));
    }
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 51200 * 1024) {
        setErrors(prev => ({ ...prev, video: 'Video must be less than 50MB' }));
        return;
      }
      setVideoFile(file);
      setErrors(prev => ({ ...prev, video: '' }));
    }
  };

  const handleArrayChange = (field: 'requirements' | 'learning_outcomes', index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field: 'requirements' | 'learning_outcomes') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayItem = (field: 'requirements' | 'learning_outcomes', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.instructor.trim()) newErrors.instructor = 'Instructor name is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.price) newErrors.price = 'Price is required';
    if (!formData.duration.trim()) newErrors.duration = 'Duration is required';
    if (!formData.total_lessons || Number(formData.total_lessons) < 1) newErrors.total_lessons = 'Total lessons must be at least 1';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      setError('Please fix the errors before submitting');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const formDataToSubmit = new FormData();

      // Add all form fields
      formDataToSubmit.append('title', formData.title);
      formDataToSubmit.append('instructor', formData.instructor);
      formDataToSubmit.append('category', formData.category);
      if (formData.category_id) formDataToSubmit.append('category_id', formData.category_id);
      formDataToSubmit.append('description', formData.description);
      formDataToSubmit.append('price', formData.price);
      if (formData.original_price) formDataToSubmit.append('original_price', formData.original_price);
      formDataToSubmit.append('duration', formData.duration);
      formDataToSubmit.append('level', formData.level);
      formDataToSubmit.append('total_lessons', formData.total_lessons);
      formDataToSubmit.append('status', formData.status);

      // Add arrays
      formData.requirements.forEach((req, index) => {
        if (req.trim()) formDataToSubmit.append(`requirements[${index}]`, req);
      });

      formData.learning_outcomes.forEach((outcome, index) => {
        if (outcome.trim()) formDataToSubmit.append(`learning_outcomes[${index}]`, outcome);
      });

      // Add files
      if (imageFile) {
        formDataToSubmit.append('image', imageFile);
      }

      if (videoFile) {
        formDataToSubmit.append('video', videoFile);
      }

      if (isEdit && id) {
        await tutorialService.update(Number(id), formDataToSubmit);
      } else {
        await tutorialService.create(formDataToSubmit);
      }

      navigate('/admin/tutorials');
    } catch (err: any) {
      console.error('Failed to save tutorial:', err);
      setError(err.response?.data?.message || 'Failed to save tutorial');

      if (err.response?.data?.errors) {
        const apiErrors: {[key: string]: string} = {};
        Object.entries(err.response.data.errors).forEach(([key, messages]) => {
          apiErrors[key] = Array.isArray(messages) ? messages[0] : messages as string;
        });
        setErrors(apiErrors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading tutorial...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin/tutorials')}
          className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 mb-4 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-semibold">Back to Tutorials</span>
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEdit ? 'Edit Tutorial' : 'Add New Tutorial'}
        </h1>
        <p className="text-gray-600 mt-1">
          {isEdit ? 'Update tutorial information' : 'Create a new tutorial for your platform'}
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-800 font-semibold mb-2">Error</p>
              <p className="text-red-700 text-sm mb-3">{error}</p>

              {/* Display validation errors if they exist */}
              {Object.keys(errors).length > 0 && (
                <div className="space-y-2">
                  <p className="text-red-800 font-medium text-sm">Validation Errors:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {Object.entries(errors).map(([field, message]) => (
                      <li key={field} className="text-red-700 text-sm">
                        <span className="font-medium capitalize">{field.replace(/_/g, ' ')}</span>: {message}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <button
              onClick={() => {
                setError(null);
                setErrors({});
              }}
              className="text-red-600 hover:text-red-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Tutorial Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.title ? 'border-red-300' : 'border-gray-200'
                }`}
                placeholder="e.g., Complete Web Development Bootcamp"
              />
              {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Instructor Name *</label>
                <input
                  type="text"
                  name="instructor"
                  value={formData.instructor}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.instructor ? 'border-red-300' : 'border-gray-200'
                  }`}
                  placeholder="e.g., John Doe"
                />
                {errors.instructor && <p className="mt-1 text-sm text-red-600">{errors.instructor}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={(e) => {
                    handleChange(e);
                    const selectedCategory = categories.find(c => c.name === e.target.value);
                    if (selectedCategory) {
                      setFormData(prev => ({ ...prev, category_id: selectedCategory.id.toString() }));
                    }
                  }}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.category ? 'border-red-300' : 'border-gray-200'
                  }`}
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                  errors.description ? 'border-red-300' : 'border-gray-200'
                }`}
                placeholder="Provide a detailed description of the tutorial..."
              />
              {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Level</label>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Duration *</label>
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.duration ? 'border-red-300' : 'border-gray-200'
                  }`}
                  placeholder="e.g., 12 weeks"
                />
                {errors.duration && <p className="mt-1 text-sm text-red-600">{errors.duration}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Total Lessons *</label>
                <input
                  type="number"
                  name="total_lessons"
                  value={formData.total_lessons}
                  onChange={handleChange}
                  min="1"
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.total_lessons ? 'border-red-300' : 'border-gray-200'
                  }`}
                  placeholder="20"
                />
                {errors.total_lessons && <p className="mt-1 text-sm text-red-600">{errors.total_lessons}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Price ($) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.price ? 'border-red-300' : 'border-gray-200'
                }`}
                placeholder="120.00"
              />
              {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Original Price ($)</label>
              <input
                type="number"
                name="original_price"
                value={formData.original_price}
                onChange={handleChange}
                step="0.01"
                min="0"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="220.00"
              />
            </div>
          </div>
          {formData.price && formData.original_price && Number(formData.original_price) > Number(formData.price) && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
              <p className="text-sm text-green-700">
                Discount: <span className="font-bold">
                  {Math.round(((Number(formData.original_price) - Number(formData.price)) / Number(formData.original_price)) * 100)}%
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Media */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Media</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Cover Image</label>
              <div className="flex items-center space-x-4">
                <label className="flex-1 cursor-pointer">
                  <div className="flex items-center justify-center space-x-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 transition-colors">
                    <Upload className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">{imageFile ? imageFile.name : 'Choose image file'}</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>
              {errors.image && <p className="mt-1 text-sm text-red-600">{errors.image}</p>}
              {imagePreview && (
                <div className="mt-4 relative">
                  <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview('');
                    }}
                    className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Promo Video (Optional)</label>
              <label className="flex-1 cursor-pointer block">
                <div className="flex items-center justify-center space-x-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 transition-colors">
                  <Upload className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-600">{videoFile ? videoFile.name : 'Choose video file'}</span>
                </div>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoChange}
                  className="hidden"
                />
              </label>
              {errors.video && <p className="mt-1 text-sm text-red-600">{errors.video}</p>}
            </div>
          </div>
        </div>

        {/* Requirements */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Requirements</h2>
            <button
              type="button"
              onClick={() => addArrayItem('requirements')}
              className="flex items-center space-x-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
            >
              <Plus className="w-4 h-4" />
              <span>Add Requirement</span>
            </button>
          </div>
          <div className="space-y-3">
            {formData.requirements.map((req, index) => (
              <div key={index} className="flex space-x-2">
                <input
                  type="text"
                  value={req}
                  onChange={(e) => handleArrayChange('requirements', index, e.target.value)}
                  className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Basic knowledge of programming"
                />
                {formData.requirements.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArrayItem('requirements', index)}
                    className="p-3 text-red-600 hover:bg-red-50 rounded-xl"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Learning Outcomes */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Learning Outcomes</h2>
            <button
              type="button"
              onClick={() => addArrayItem('learning_outcomes')}
              className="flex items-center space-x-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
            >
              <Plus className="w-4 h-4" />
              <span>Add Outcome</span>
            </button>
          </div>
          <div className="space-y-3">
            {formData.learning_outcomes.map((outcome, index) => (
              <div key={index} className="flex space-x-2">
                <input
                  type="text"
                  value={outcome}
                  onChange={(e) => handleArrayChange('learning_outcomes', index, e.target.value)}
                  className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Build complete web applications"
                />
                {formData.learning_outcomes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeArrayItem('learning_outcomes', index)}
                    className="p-3 text-red-600 hover:bg-red-50 rounded-xl"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Status */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Publication Status</h2>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="draft">Draft (Not visible to users)</option>
            <option value="published">Published (Active and visible)</option>
            <option value="archived">Archived (Hidden from listings)</option>
          </select>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-4 sticky bottom-0 bg-gray-50 p-6 border-t border-gray-200 -mx-6 -mb-6 rounded-b-2xl">
          <button
            type="button"
            onClick={() => navigate('/admin/tutorials')}
            className="px-6 py-3 border-2 border-gray-200 rounded-xl font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>{isEdit ? 'Update Tutorial' : 'Create Tutorial'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddEditTutorial;
