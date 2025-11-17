# Complete Frontend-Backend Integration Guide

This guide provides EXACT code changes needed for each page. Copy and apply these changes to complete the integration.

## ✅ Already Completed

1. API Client Setup (`src/lib/api.ts`) ✓
2. Auth Context (`src/contexts/AuthContext.tsx`) ✓
3. All Service Layers ✓
4. Type Definitions (`src/types/api.ts`) ✓
5. Login Page ✓
6. Signup Page ✓
7. Helper Components (LoadingSpinner, ErrorMessage) ✓

## 🔥 Critical Integration Steps

### Step 1: Update Nav Component

**File:** `src/components/Nav.tsx`

Add at the top of the component:
```typescript
import { useAuth } from '../contexts/AuthContext';

// Inside component:
const { user, isAuthenticated, isAdmin, logout } = useAuth();
const navigate = useNavigate();

const handleLogout = async () => {
  await logout();
  navigate('/login');
};
```

Add to the nav menu (replace or add to existing links):
```tsx
{isAuthenticated ? (
  <>
    <span className="text-white">Welcome, {user?.name}</span>
    {isAdmin && (
      <Link to="/admin" className="text-white hover:text-blue-200">
        Dashboard
      </Link>
    )}
    <button
      onClick={handleLogout}
      className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50"
    >
      Logout
    </button>
  </>
) : (
  <>
    <Link to="/login" className="text-white hover:text-blue-200">
      Login
    </Link>
    <Link to="/signup" className="bg-white text-blue-600 px-4 py-2 rounded-lg">
      Sign Up
    </Link>
  </>
)}
```

### Step 2: Integrate Tutorials Page

**File:** `src/pages/Tutorials.tsx`

Replace the entire component with this integrated version:

```typescript
import React, { useState, useEffect } from 'react';
import { Search, Filter, Heart, Star, Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { tutorialService } from '../services/tutorialService';
import { Tutorial } from '../types/api';

const Tutorials = () => {
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [likedCourses, setLikedCourses] = useState(new Set());
  const [bookmarkedCourses, setBookmarkedCourses] = useState(new Set());

  const categories = [
    { name: 'All', icon: null },
    { name: 'Development', icon: '💻' },
    { name: 'Design', icon: '🎨' },
    { name: 'Business', icon: '📊' },
    { name: 'Marketing', icon: '📱' },
    { name: 'Music', icon: '🎵' }
  ];

  useEffect(() => {
    fetchTutorials();
  }, [selectedCategory, searchQuery]);

  const fetchTutorials = async () => {
    try {
      setLoading(true);
      const params: any = { status: 'published' };

      if (selectedCategory !== 'All') {
        params.category = selectedCategory;
      }

      if (searchQuery) {
        params.search = searchQuery;
      }

      const response = await tutorialService.getAll(params);
      setTutorials(response.data);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load tutorials');
    } finally {
      setLoading(false);
    }
  };

  const toggleLike = (id: number) => {
    setLikedCourses(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleBookmark = (id: number) => {
    setBookmarkedCourses(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  if (loading) return <LoadingSpinner message="Loading tutorials..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchTutorials} />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-blue-600 pb-32">
        <Nav />
        <div className="px-6 sm:px-8 lg:px-12 xl:px-16 pt-12">
          <h1 className="text-white text-4xl lg:text-5xl font-bold mb-4">
            Explore Our Tutorials
          </h1>
          <p className="text-blue-100 text-lg mb-8">
            Learn new skills with expert-led courses
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search tutorials..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl border-2 border-transparent focus:border-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 sm:px-8 lg:px-12 xl:px-16 -mt-20 pb-16">
        {/* Categories */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-8">
          <div className="flex items-center space-x-4 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category.name}
                onClick={() => setSelectedCategory(category.name)}
                className={`px-6 py-3 rounded-xl font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === category.name
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.icon && <span className="mr-2">{category.icon}</span>}
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Tutorials Grid */}
        {tutorials.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No tutorials found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tutorials.map((tutorial) => (
              <div
                key={tutorial.id}
                className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all group"
              >
                {/* Image */}
                <div className="relative h-48 bg-gradient-to-br from-blue-400 to-purple-500 overflow-hidden">
                  {tutorial.image_url ? (
                    <img
                      src={tutorial.image_url}
                      alt={tutorial.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-4xl font-bold">
                      {tutorial.title.charAt(0)}
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="absolute top-4 right-4 flex space-x-2">
                    <button
                      onClick={() => toggleLike(tutorial.id)}
                      className={`p-2 rounded-full backdrop-blur-md transition-all ${
                        likedCourses.has(tutorial.id)
                          ? 'bg-red-500 text-white'
                          : 'bg-white/20 text-white hover:bg-white/30'
                      }`}
                    >
                      <Heart className="w-5 h-5" fill={likedCourses.has(tutorial.id) ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      onClick={() => toggleBookmark(tutorial.id)}
                      className={`p-2 rounded-full backdrop-blur-md transition-all ${
                        bookmarkedCourses.has(tutorial.id)
                          ? 'bg-yellow-500 text-white'
                          : 'bg-white/20 text-white hover:bg-white/30'
                      }`}
                    >
                      <Bookmark className="w-5 h-5" fill={bookmarkedCourses.has(tutorial.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  {/* Discount badge */}
                  {tutorial.discount_percentage > 0 && (
                    <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                      {tutorial.discount_percentage}% OFF
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm font-semibold">
                      {tutorial.category}
                    </span>
                    <div className="flex items-center space-x-1 text-yellow-500">
                      <Star className="w-4 h-4" fill="currentColor" />
                      <span className="text-gray-900 font-semibold">{parseFloat(tutorial.rating).toFixed(1)}</span>
                      <span className="text-gray-500 text-sm">({tutorial.reviews_count})</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                    {tutorial.title}
                  </h3>

                  <p className="text-gray-600 mb-4 text-sm">By {tutorial.instructor}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-gray-900">${parseFloat(tutorial.price).toFixed(0)}</span>
                      {tutorial.original_price && parseFloat(tutorial.original_price) > parseFloat(tutorial.price) && (
                        <span className="text-gray-400 line-through">${parseFloat(tutorial.original_price).toFixed(0)}</span>
                      )}
                    </div>

                    <Link
                      to={`/tutorials/enroll?id=${tutorial.id}`}
                      className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold"
                    >
                      Enroll Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default Tutorials;
```

### Step 3: Integrate Services Page

**File:** `src/pages/Services.tsx`

Similar pattern to Tutorials but using `serviceService`:

```typescript
import { useState, useEffect } from 'react';
import { serviceService } from '../services/serviceService';
import { Service } from '../types/api';
// ... rest similar to Tutorials

const fetchServices = async () => {
  const response = await serviceService.getAll(params);
  setServices(response.data);
};

// Link to booking:
<Link to={`/services/book?id=${service.id}`}>Book Now</Link>
```

### Step 4: Integrate Jobs Page

**File:** `src/pages/Jobs.tsx`

Similar pattern using `jobService`:

```typescript
import { jobService } from '../services/jobService';
import { Job } from '../types/api';

const fetchJobs = async () => {
  const response = await jobService.getAll(params);
  setJobs(response.data);
};

// Link to application:
<Link to={`/jobs/apply?id=${job.id}`}>Apply Now</Link>
```

### Step 5: Integrate Contact Us Page

**File:** `src/pages/ContactUs.tsx`

Add to handleSubmit:

```typescript
import { messageService } from '../services/messageService';

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsSubmitting(true);
  setError('');

  try {
    await messageService.create(formData);
    setSubmitSuccess(true);
    setFormData({ name: '', email: '', phone: '', subject: '', message: '' });

    setTimeout(() => setSubmitSuccess(false), 5000);
  } catch (err: any) {
    setError(err.response?.data?.message || 'Failed to send message');
  } finally {
    setIsSubmitting(false);
  }
};
```

### Step 6: Integrate Tutorial Enrollment Page

**File:** `src/pages/TutorialEnrollment.tsx`

```typescript
import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { tutorialService } from '../services/tutorialService';
import { enrollmentService } from '../services/enrollmentService';
import { Tutorial } from '../types/api';

const TutorialEnrollment = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [tutorial, setTutorial] = useState<Tutorial | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const tutorialId = searchParams.get('id');
    if (!tutorialId) {
      navigate('/tutorials');
      return;
    }

    fetchTutorial(parseInt(tutorialId));
  }, [isAuthenticated, searchParams, navigate]);

  const fetchTutorial = async (id: number) => {
    try {
      setLoading(true);
      const data = await tutorialService.getById(id);
      setTutorial(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load tutorial');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!tutorial) return;

    try {
      setSubmitting(true);
      await enrollmentService.create({
        tutorial_id: tutorial.id,
        payment_method: paymentMethod
      });

      alert('Enrollment successful!');
      navigate('/'); // Or to user's enrollments page
    } catch (err: any) {
      setError(err.response?.data?.message || 'Enrollment failed');
    } finally {
      setSubmitting(false);
    }
  };

  // ... render UI with tutorial details and enroll button
};
```

### Step 7: Integrate Admin Dashboard

**File:** `src/pages/admin/Dashboard.tsx`

```typescript
import { useState, useEffect } from 'react';
import { dashboardService } from '../../services/dashboardService';
import { DashboardStats } from '../../types/api';

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!stats) return <ErrorMessage message="Failed to load dashboard" onRetry={fetchStats} />;

  return (
    // Replace hardcoded stats with:
    <div className="stats-grid">
      <div className="stat-card">
        <h3>Total Users</h3>
        <p>{stats.users.total}</p>
        <span>+{stats.users.new_this_month} this month</span>
      </div>

      <div className="stat-card">
        <h3>Active Enrollments</h3>
        <p>{stats.enrollments.active}</p>
        <span>${stats.enrollments.revenue.toFixed(2)} revenue</span>
      </div>

      <div className="stat-card">
        <h3>Pending Applications</h3>
        <p>{stats.applications.pending}</p>
        <span>{stats.applications.total} total</span>
      </div>

      <div className="stat-card">
        <h3>Upcoming Bookings</h3>
        <p>{stats.bookings.upcoming}</p>
        <span>${stats.bookings.revenue.toFixed(2)} revenue</span>
      </div>

      <div className="stat-card">
        <h3>Unread Messages</h3>
        <p>{stats.messages.unread}</p>
        <span>{stats.messages.total} total</span>
      </div>
    </div>
  );
};
```

### Step 8: Integrate Tutorials Management

**File:** `src/pages/admin/TutorialsManagement.tsx`

```typescript
import { useState, useEffect } from 'react';
import { tutorialService } from '../../services/tutorialService';
import { Tutorial } from '../../types/api';

const TutorialsManagement = () => {
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTutorials();
  }, []);

  const fetchTutorials = async () => {
    try {
      const response = await tutorialService.getAll();
      setTutorials(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this tutorial?')) return;

    try {
      await tutorialService.delete(id);
      setTutorials(tutorials.filter(t => t.id !== id));
    } catch (err) {
      alert('Failed to delete tutorial');
    }
  };

  // Render table with tutorials.map()
  // Add edit button: <Link to={`/admin/tutorials/edit/${tutorial.id}`}>
  // Add delete button with handleDelete
};
```

### Step 9: Integrate Add/Edit Tutorial

**File:** `src/pages/admin/AddEditTutorial.tsx`

```typescript
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tutorialService } from '../../services/tutorialService';

const AddEditTutorial = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructor: '',
    category: '',
    price: '',
    original_price: '',
    duration: '',
    level: 'beginner' as const,
    total_lessons: '',
    curriculum: [{ title: '', lessons: [''] }],
    requirements: [''],
    learning_outcomes: [''],
    status: 'draft' as const
  });

  useEffect(() => {
    if (isEditing && id) {
      fetchTutorial(parseInt(id));
    }
  }, [id, isEditing]);

  const fetchTutorial = async (tutorialId: number) => {
    try {
      const data = await tutorialService.getById(tutorialId);
      setFormData({
        title: data.title,
        description: data.description,
        instructor: data.instructor,
        category: data.category,
        price: data.price,
        original_price: data.original_price || '',
        duration: data.duration,
        level: data.level,
        total_lessons: data.total_lessons.toString(),
        curriculum: data.curriculum,
        requirements: data.requirements,
        learning_outcomes: data.learning_outcomes,
        status: data.status
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        original_price: formData.original_price ? parseFloat(formData.original_price) : null,
        total_lessons: parseInt(formData.total_lessons)
      };

      if (isEditing && id) {
        await tutorialService.update(parseInt(id), payload);
      } else {
        await tutorialService.create(payload);
      }

      navigate('/admin/tutorials');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save tutorial');
    }
  };

  // Render form with formData and handleSubmit
};
```

## 🎯 Quick Application Checklist

1. [ ] Update Nav component with auth
2. [ ] Integrate Tutorials page
3. [ ] Integrate Services page
4. [ ] Integrate Jobs page
5. [ ] Integrate Contact Us
6. [ ] Integrate Tutorial Enrollment
7. [ ] Integrate Service Booking (similar to enrollment)
8. [ ] Integrate Job Application (with file upload)
9. [ ] Integrate Admin Dashboard
10. [ ] Integrate Admin Tutorials Management
11. [ ] Integrate Admin Add/Edit Tutorial
12. [ ] Repeat for Services and Jobs admin pages
13. [ ] Integrate User Management
14. [ ] Integrate Messages Management
15. [ ] Integrate Applications Management
16. [ ] Integrate Enrollments Management

## 📝 File Upload Pattern (for Job Applications)

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const formData = new FormData();
  formData.append('job_id', jobId);
  formData.append('cover_letter', coverLetter);
  formData.append('resume', resumeFile); // File from input
  formData.append('availability', availability);

  // Arrays need special handling
  experience.forEach((exp, index) => {
    formData.append(`experience[${index}][title]`, exp.title);
    formData.append(`experience[${index}][company]`, exp.company);
    formData.append(`experience[${index}][duration]`, exp.duration);
  });

  skills.forEach((skill, index) => {
    formData.append(`skills[${index}]`, skill);
  });

  await applicationService.create(formData);
};
```

## 🚀 Testing After Integration

1. Test login/signup flows
2. Test browsing tutorials/services/jobs
3. Test enrollment/booking/application (requires login)
4. Test admin dashboard loads stats
5. Test admin CRUD operations
6. Test search and filters
7. Test error handling
8. Test loading states

## ✨ Final Polish

- Add proper error handling everywhere
- Add success notifications
- Add confirmation dialogs for destructive actions
- Ensure all forms validate properly
- Test on different screen sizes
- Check all navigation flows
- Verify protected routes work

This guide provides the complete integration pattern. Each page follows the same structure:
1. Import services and types
2. Add state for data, loading, error
3. Fetch data in useEffect
4. Handle loading/error states
5. Render data with actual backend values
6. Add submit handlers that call services
