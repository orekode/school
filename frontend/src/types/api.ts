// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

// User Types
export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  location: string | null;
  role: 'student' | 'instructor' | 'admin';
  status: 'active' | 'suspended' | 'pending';
  avatar: string | null;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  enrollments?: Enrollment[];
  applications?: Application[];
  bookings?: Booking[];
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Category Types
export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  type: 'job' | 'service' | 'tutorial';
  icon: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  jobs_count?: number;
  services_count?: number;
  tutorials_count?: number;
}

// Tutorial Types
export interface Tutorial {
  id: number;
  category_id: number | null;
  title: string;
  slug: string;
  description: string;
  instructor: string;
  price: string;
  original_price: string | null;
  duration: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  total_lessons: number;
  image_url: string | null;
  video_url: string | null;
  rating: string;
  reviews_count: number;
  enrollments_count: number;
  curriculum: CurriculumSection[];
  requirements: string[];
  learning_outcomes: string[];
  features: string[] | null;
  status: 'draft' | 'published' | 'archived';
  published_at: string | null;
  created_by: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  discount_percentage: number;
  creator?: User;
  category?: Category;
}

export interface CurriculumSection {
  title: string;
  lessons: string[];
}

// Service Types
export interface Service {
  id: number;
  category_id: number | null;
  title: string;
  slug: string;
  description: string;
  provider: string;
  price: string;
  original_price: string | null;
  duration: string;
  delivery_time: string | null;
  image_url: string | null;
  rating: string;
  reviews_count: number;
  bookings_count: number;
  features: string[];
  requirements: string[] | null;
  status: 'available' | 'unavailable' | 'draft';
  created_by: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  discount_percentage: number;
  creator?: User;
  category?: Category;
}

// Job Types
export interface Job {
  id: number;
  category_id: number | null;
  title: string;
  slug: string;
  company: string;
  company_logo_url: string | null;
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'internship';
  salary: string | null;
  salary_range?: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  benefits: string[];
  applications_count: number;
  status: 'active' | 'closed' | 'draft';
  posted_at: string | null;
  expires_at: string | null;
  created_by: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  creator?: User;
  category?: Category;
}

// Enrollment Types
export interface Enrollment {
  id: number;
  user_id: number;
  tutorial_id: number;
  payment_method: string;
  payment_status: 'pending' | 'completed' | 'failed';
  amount_paid: string;
  progress: number;
  progress_percentage: number;
  status: 'active' | 'completed' | 'cancelled';
  completed_lesson_ids: string[];
  quiz_scores: QuizScore[];
  time_spent_minutes: number;
  started_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  tutorial?: Tutorial;
  user?: User;
  time_spent_formatted?: string;
  average_quiz_score?: number;
}

export interface QuizScore {
  quiz: string;
  score: number;
  date: string;
}

// Booking Types
export interface Booking {
  id: number;
  user_id: number;
  service_id: number;
  booking_date: string;
  time_slot: string;
  requirements: string | null;
  payment_method: string;
  payment_status: 'pending' | 'completed' | 'failed';
  amount_paid: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  confirmed_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  service?: Service;
  user?: User;
}

// Application Types
export interface Application {
  id: number;
  user_id: number;
  job_id: number;
  cover_letter: string;
  resume_path: string;
  portfolio_url: string | null;
  experience: Experience[];
  education: Education[];
  skills: string[];
  availability: string;
  status: 'pending' | 'reviewing' | 'accepted' | 'rejected';
  admin_notes: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  job?: Job;
  user?: User;
}

export interface Experience {
  title: string;
  company: string;
  duration: string;
  description?: string;
}

export interface Education {
  degree: string;
  institution: string;
  year: string;
}

// Message Types
export interface Message {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  reply: string | null;
  is_read: boolean;
  replied_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

// Dashboard Stats Types
export interface DashboardStats {
  users: {
    total: number;
    new_this_month: number;
  };
  enrollments: {
    total: number;
    active: number;
    revenue: number;
  };
  applications: {
    total: number;
    pending: number;
  };
  bookings: {
    total: number;
    upcoming: number;
    revenue: number;
  };
  messages: {
    total: number;
    unread: number;
  };
}

export interface TutorialStats {
  total: number;
  published: number;
  draft: number;
  total_enrollments: number;
  total_revenue: number;
}

export interface ServiceStats {
  total: number;
  available: number;
  total_bookings: number;
  total_revenue: number;
}

export interface JobStats {
  total: number;
  active: number;
  total_applications: number;
  average_applications?: number;
}

export interface UserStats {
  total: number;
  students: number;
  instructors: number;
  admins: number;
  active: number;
  suspended: number;
  pending: number;
}

export interface MessageStats {
  total: number;
  unread: number;
  read?: number;
  replied: number;
}

export interface EnrollmentStats {
  total: number;
  active: number;
  completed: number;
  cancelled: number;
  total_revenue: number;
}

export interface BookingStats {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  total_revenue: number;
}

export interface ApplicationStats {
  total: number;
  pending: number;
  reviewing: number;
  accepted: number;
  rejected: number;
}
