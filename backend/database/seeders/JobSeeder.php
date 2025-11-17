<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Job;
use App\Models\User;
use App\Models\Category;

class JobSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first();

        // Get job categories
        $categories = Category::where('type', 'job')->get()->keyBy('slug');

        $jobs = [
            // Software Development Jobs
            [
                'title' => 'Senior Full Stack Developer',
                'slug' => 'senior-full-stack-developer-techwave',
                'company' => 'TechWave Solutions',
                'location' => 'Remote',
                'type' => 'full-time',
                'salary' => '$90,000 - $140,000',
                'description' => 'We are looking for an experienced Full Stack Developer to join our growing team. You will be responsible for developing and maintaining web applications using modern technologies.',
                'requirements' => [
                    '5+ years of web development experience',
                    'Proficiency in React and Node.js',
                    'Experience with TypeScript',
                    'Strong understanding of RESTful APIs',
                    'Experience with SQL and NoSQL databases',
                    'Git version control',
                ],
                'responsibilities' => [
                    'Design and develop scalable web applications',
                    'Collaborate with cross-functional teams',
                    'Write clean, maintainable code',
                    'Participate in code reviews',
                    'Mentor junior developers',
                ],
                'benefits' => [
                    'Health insurance',
                    'Flexible working hours',
                    'Remote work options',
                    '401(k) matching',
                    'Professional development budget',
                ],
                'status' => 'active',
                'posted_at' => now()->subDays(2),
                'expires_at' => now()->addDays(28),
                'created_by' => $admin?->id,
                'category_id' => $categories['software-development']->id ?? null,
            ],
            [
                'title' => 'Frontend Developer (React)',
                'slug' => 'frontend-developer-react-innovate',
                'company' => 'Innovate Labs',
                'location' => 'San Francisco, CA',
                'type' => 'full-time',
                'salary' => '$75,000 - $110,000',
                'description' => 'Join our dynamic team as a Frontend Developer. You will work on cutting-edge web applications using React and modern JavaScript.',
                'requirements' => [
                    '3+ years React experience',
                    'Strong CSS and HTML skills',
                    'Experience with Redux or Context API',
                    'Understanding of responsive design',
                    'Experience with REST APIs',
                ],
                'responsibilities' => [
                    'Build responsive user interfaces',
                    'Implement designs from Figma',
                    'Optimize application performance',
                    'Work with backend teams on API integration',
                ],
                'benefits' => [
                    'Competitive salary',
                    'Health and dental insurance',
                    'Stock options',
                    'Gym membership',
                ],
                'status' => 'active',
                'posted_at' => now()->subDays(5),
                'expires_at' => now()->addDays(25),
                'created_by' => $admin?->id,
                'category_id' => $categories['software-development']->id ?? null,
            ],
            [
                'title' => 'Python Backend Developer',
                'slug' => 'python-backend-developer-datacore',
                'company' => 'DataCore Systems',
                'location' => 'Austin, TX',
                'type' => 'full-time',
                'salary' => '$85,000 - $125,000',
                'description' => 'We need a talented Python developer to build and maintain our backend services and APIs.',
                'requirements' => [
                    '4+ years Python experience',
                    'Experience with Django or FastAPI',
                    'PostgreSQL or MySQL knowledge',
                    'Docker and containerization',
                    'AWS or GCP experience',
                ],
                'responsibilities' => [
                    'Develop and maintain RESTful APIs',
                    'Design database schemas',
                    'Implement security best practices',
                    'Write unit and integration tests',
                ],
                'benefits' => [
                    'Health insurance',
                    'Unlimited PTO',
                    '401(k) with matching',
                    'Learning stipend',
                ],
                'status' => 'active',
                'posted_at' => now()->subDays(1),
                'expires_at' => now()->addDays(29),
                'created_by' => $admin?->id,
                'category_id' => $categories['software-development']->id ?? null,
            ],

            // Design Jobs
            [
                'title' => 'Senior UX/UI Designer',
                'slug' => 'senior-ux-ui-designer-creative-hub',
                'company' => 'Creative Hub',
                'location' => 'New York, NY',
                'type' => 'full-time',
                'salary' => '$80,000 - $120,000',
                'description' => 'We are seeking a talented UX/UI Designer to create exceptional user experiences for our digital products.',
                'requirements' => [
                    '5+ years of UX/UI design experience',
                    'Proficiency in Figma and Adobe XD',
                    'Strong portfolio demonstrating UX process',
                    'Experience with design systems',
                    'User research and testing experience',
                ],
                'responsibilities' => [
                    'Create user flows and wireframes',
                    'Design high-fidelity mockups',
                    'Conduct user research and testing',
                    'Collaborate with developers',
                    'Maintain design system',
                ],
                'benefits' => [
                    'Health insurance',
                    'Flexible schedule',
                    'Creative workspace',
                    'Conference attendance',
                ],
                'status' => 'active',
                'posted_at' => now()->subDays(3),
                'expires_at' => now()->addDays(27),
                'created_by' => $admin?->id,
                'category_id' => $categories['design']->id ?? null,
            ],
            [
                'title' => 'Graphic Designer',
                'slug' => 'graphic-designer-bright-media',
                'company' => 'Bright Media Co.',
                'location' => 'Los Angeles, CA',
                'type' => 'part-time',
                'salary' => '$35 - $50/hour',
                'description' => 'Looking for a creative graphic designer to work on various marketing materials and brand assets.',
                'requirements' => [
                    '3+ years graphic design experience',
                    'Adobe Creative Suite expertise',
                    'Strong typography skills',
                    'Brand identity experience',
                ],
                'responsibilities' => [
                    'Design marketing materials',
                    'Create social media graphics',
                    'Develop brand guidelines',
                    'Collaborate with marketing team',
                ],
                'benefits' => [
                    'Flexible hours',
                    'Remote work',
                    'Portfolio building opportunities',
                ],
                'status' => 'active',
                'posted_at' => now()->subDays(4),
                'expires_at' => now()->addDays(26),
                'created_by' => $admin?->id,
                'category_id' => $categories['design']->id ?? null,
            ],

            // Marketing Jobs
            [
                'title' => 'Digital Marketing Manager',
                'slug' => 'digital-marketing-manager-growth-co',
                'company' => 'Growth Co.',
                'location' => 'Chicago, IL',
                'type' => 'full-time',
                'salary' => '$70,000 - $95,000',
                'description' => 'Lead our digital marketing efforts and drive growth through strategic campaigns.',
                'requirements' => [
                    '4+ years digital marketing experience',
                    'SEO and SEM expertise',
                    'Google Analytics proficiency',
                    'Social media marketing',
                    'Content strategy experience',
                ],
                'responsibilities' => [
                    'Develop marketing strategies',
                    'Manage ad campaigns',
                    'Analyze performance metrics',
                    'Lead marketing team',
                ],
                'benefits' => [
                    'Competitive salary',
                    'Performance bonuses',
                    'Health benefits',
                    'Professional development',
                ],
                'status' => 'active',
                'posted_at' => now()->subDays(6),
                'expires_at' => now()->addDays(24),
                'created_by' => $admin?->id,
                'category_id' => $categories['marketing']->id ?? null,
            ],
            [
                'title' => 'Content Marketing Specialist',
                'slug' => 'content-marketing-specialist-contentify',
                'company' => 'Contentify',
                'location' => 'Remote',
                'type' => 'full-time',
                'salary' => '$55,000 - $75,000',
                'description' => 'Create compelling content that drives engagement and conversions.',
                'requirements' => [
                    '2+ years content marketing',
                    'Excellent writing skills',
                    'SEO knowledge',
                    'CMS experience',
                ],
                'responsibilities' => [
                    'Write blog posts and articles',
                    'Create email campaigns',
                    'Manage content calendar',
                    'Analyze content performance',
                ],
                'benefits' => [
                    'Remote work',
                    'Flexible schedule',
                    'Health insurance',
                    'Learning budget',
                ],
                'status' => 'active',
                'posted_at' => now()->subDay(),
                'expires_at' => now()->addDays(29),
                'created_by' => $admin?->id,
                'category_id' => $categories['marketing']->id ?? null,
            ],

            // Data Science Jobs
            [
                'title' => 'Data Scientist',
                'slug' => 'data-scientist-analytics-pro',
                'company' => 'Analytics Pro',
                'location' => 'Boston, MA',
                'type' => 'full-time',
                'salary' => '$95,000 - $145,000',
                'description' => 'Join our data science team to extract insights from large datasets and build predictive models.',
                'requirements' => [
                    'MS or PhD in relevant field',
                    'Python and R proficiency',
                    'Machine learning expertise',
                    'SQL and data warehousing',
                    'Statistical analysis skills',
                ],
                'responsibilities' => [
                    'Build predictive models',
                    'Analyze large datasets',
                    'Present findings to stakeholders',
                    'Develop data pipelines',
                ],
                'benefits' => [
                    'Competitive salary',
                    'Cutting-edge projects',
                    'Conference attendance',
                    'Comprehensive benefits',
                ],
                'status' => 'active',
                'posted_at' => now()->subDays(7),
                'expires_at' => now()->addDays(23),
                'created_by' => $admin?->id,
                'category_id' => $categories['data-science']->id ?? null,
            ],
            [
                'title' => 'Machine Learning Engineer',
                'slug' => 'ml-engineer-ai-innovations',
                'company' => 'AI Innovations',
                'location' => 'Seattle, WA',
                'type' => 'full-time',
                'salary' => '$110,000 - $160,000',
                'description' => 'Work on cutting-edge ML projects and deploy models at scale.',
                'requirements' => [
                    '5+ years ML experience',
                    'Deep learning frameworks (TensorFlow, PyTorch)',
                    'Cloud platforms (AWS, GCP)',
                    'MLOps experience',
                    'Strong programming skills',
                ],
                'responsibilities' => [
                    'Design ML systems',
                    'Deploy models to production',
                    'Optimize model performance',
                    'Research new techniques',
                ],
                'benefits' => [
                    'Top-tier compensation',
                    'Stock options',
                    'Latest hardware',
                    'Research time',
                ],
                'status' => 'active',
                'posted_at' => now()->subDays(3),
                'expires_at' => now()->addDays(27),
                'created_by' => $admin?->id,
                'category_id' => $categories['data-science']->id ?? null,
            ],

            // Business Jobs
            [
                'title' => 'Business Analyst',
                'slug' => 'business-analyst-corp-solutions',
                'company' => 'Corp Solutions',
                'location' => 'Denver, CO',
                'type' => 'full-time',
                'salary' => '$65,000 - $90,000',
                'description' => 'Analyze business processes and provide data-driven recommendations.',
                'requirements' => [
                    '3+ years business analysis',
                    'SQL and Excel expertise',
                    'Tableau or Power BI',
                    'Process improvement experience',
                ],
                'responsibilities' => [
                    'Gather business requirements',
                    'Create reports and dashboards',
                    'Identify process improvements',
                    'Facilitate stakeholder meetings',
                ],
                'benefits' => [
                    'Health insurance',
                    'Retirement plan',
                    'Professional certifications',
                    'Work-life balance',
                ],
                'status' => 'active',
                'posted_at' => now()->subDays(5),
                'expires_at' => now()->addDays(25),
                'created_by' => $admin?->id,
                'category_id' => $categories['business']->id ?? null,
            ],

            // Internship
            [
                'title' => 'Software Engineering Intern',
                'slug' => 'software-engineering-intern-tech-start',
                'company' => 'Tech Start Inc.',
                'location' => 'San Francisco, CA',
                'type' => 'internship',
                'salary' => '$25 - $35/hour',
                'description' => 'Summer internship opportunity for aspiring software engineers.',
                'requirements' => [
                    'Currently pursuing CS degree',
                    'Knowledge of at least one programming language',
                    'Strong problem-solving skills',
                    'Eagerness to learn',
                ],
                'responsibilities' => [
                    'Assist in software development',
                    'Write clean code',
                    'Participate in team meetings',
                    'Learn industry best practices',
                ],
                'benefits' => [
                    'Mentorship program',
                    'Real-world experience',
                    'Networking opportunities',
                    'Potential full-time offer',
                ],
                'status' => 'active',
                'posted_at' => now()->subDays(2),
                'expires_at' => now()->addDays(28),
                'created_by' => $admin?->id,
                'category_id' => $categories['software-development']->id ?? null,
            ],

            // Contract Position
            [
                'title' => 'Mobile App Developer (Contract)',
                'slug' => 'mobile-app-developer-contract-appworks',
                'company' => 'AppWorks',
                'location' => 'Remote',
                'type' => 'contract',
                'salary' => '$80 - $120/hour',
                'description' => '6-month contract to develop a new mobile application for iOS and Android.',
                'requirements' => [
                    'React Native or Flutter experience',
                    'Published apps in App Store/Play Store',
                    '4+ years mobile development',
                    'RESTful API integration',
                ],
                'responsibilities' => [
                    'Develop cross-platform mobile app',
                    'Implement UI/UX designs',
                    'Write tests',
                    'Deploy to app stores',
                ],
                'benefits' => [
                    'Flexible schedule',
                    'Remote work',
                    'Competitive hourly rate',
                    'Portfolio piece',
                ],
                'status' => 'active',
                'posted_at' => now()->subDay(),
                'expires_at' => now()->addDays(14),
                'created_by' => $admin?->id,
                'category_id' => $categories['software-development']->id ?? null,
            ],
        ];

        foreach ($jobs as $jobData) {
            Job::updateOrCreate(
                ['slug' => $jobData['slug']],
                $jobData
            );
        }

        $this->command->info('✅ Created ' . count($jobs) . ' job listings');
    }
}
