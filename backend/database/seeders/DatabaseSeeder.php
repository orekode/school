<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Tutorial;
use App\Models\Service;
use App\Models\Job;
use App\Models\Enrollment;
use App\Models\Booking;
use App\Models\Application;
use App\Models\Message;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create Admin User
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'phone' => '+1 555-0100',
            'location' => 'New York, NY',
            'role' => 'admin',
            'status' => 'active',
        ]);

        // Create Student
        $student = User::create([
            'name' => 'John Doe',
            'email' => 'student@example.com',
            'password' => Hash::make('password'),
            'phone' => '+1 555-0200',
            'location' => 'Chicago, IL',
            'role' => 'student',
            'status' => 'active',
        ]);

        // Create Tutorials
        $tutorial = Tutorial::create([
            'title' => '90 Days Become UX Designer',
            'description' => 'Comprehensive UX design course',
            'instructor' => 'Sarah Johnson',
            'category' => 'Design',
            'price' => 120.00,
            'original_price' => 150.00,
            'duration' => '12 weeks',
            'level' => 'beginner',
            'total_lessons' => 45,
            'rating' => 4.8,
            'reviews_count' => 245,
            'curriculum' => [
                ['title' => 'Getting Started', 'lessons' => ['Welcome', 'What is UX']]
            ],
            'requirements' => ['Basic computer skills'],
            'learning_outcomes' => ['Master UX principles'],
            'status' => 'published',
            'published_at' => now(),
            'created_by' => $admin->id,
        ]);

        // Create Service
        $service = Service::create([
            'title' => 'Business Strategy Consulting',
            'description' => 'Expert business consultation',
            'provider' => 'Marcus Chen',
            'category' => 'Consulting',
            'price' => 150.00,
            'duration' => '2 hours',
            'rating' => 5.0,
            'reviews_count' => 234,
            'features' => ['One-on-one consultation'],
            'status' => 'available',
            'created_by' => $admin->id,
        ]);

        // Create Job
        $job = Job::create([
            'title' => 'Senior Product Designer',
            'company' => 'TechCorp Inc.',
            'location' => 'Remote',
            'type' => 'full-time',
            'salary' => '$80,000 - $120,000',
            'description' => 'Join our design team',
            'requirements' => ['5+ years experience'],
            'responsibilities' => ['Lead design projects'],
            'benefits' => ['Health insurance'],
            'status' => 'active',
            'posted_at' => now(),
            'created_by' => $admin->id,
        ]);

        $this->command->info('Database seeded!');
        $this->command->info('Admin: admin@example.com / password');
        $this->command->info('Student: student@example.com / password');
    }
}
