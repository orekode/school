<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Category;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            // Job Categories
            [
                'name' => 'Software Development',
                'slug' => 'software-development',
                'description' => 'Software engineering, programming, and development positions',
                'type' => 'job',
                'icon' => 'code',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'name' => 'Design',
                'slug' => 'design',
                'description' => 'UI/UX, graphic design, and creative roles',
                'type' => 'job',
                'icon' => 'palette',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'name' => 'Marketing',
                'slug' => 'marketing',
                'description' => 'Marketing, advertising, and content creation',
                'type' => 'job',
                'icon' => 'megaphone',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'name' => 'Business',
                'slug' => 'business',
                'description' => 'Business development, management, and operations',
                'type' => 'job',
                'icon' => 'briefcase',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'name' => 'Data Science',
                'slug' => 'data-science',
                'description' => 'Data analysis, machine learning, and AI',
                'type' => 'job',
                'icon' => 'chart-bar',
                'sort_order' => 5,
                'is_active' => true,
            ],

            // Service Categories
            [
                'name' => 'Web Development',
                'slug' => 'web-development',
                'description' => 'Website development and maintenance services',
                'type' => 'service',
                'icon' => 'globe',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'name' => 'Mobile Development',
                'slug' => 'mobile-development',
                'description' => 'Mobile app development for iOS and Android',
                'type' => 'service',
                'icon' => 'smartphone',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'name' => 'Cloud Services',
                'slug' => 'cloud-services',
                'description' => 'Cloud infrastructure and deployment services',
                'type' => 'service',
                'icon' => 'cloud',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'name' => 'Consulting',
                'slug' => 'consulting',
                'description' => 'Technical consulting and advisory services',
                'type' => 'service',
                'icon' => 'users',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'name' => 'DevOps',
                'slug' => 'devops',
                'description' => 'DevOps, CI/CD, and infrastructure automation',
                'type' => 'service',
                'icon' => 'cog',
                'sort_order' => 5,
                'is_active' => true,
            ],

            // Tutorial Categories
            [
                'name' => 'Programming',
                'slug' => 'programming',
                'description' => 'Programming languages and software development',
                'type' => 'tutorial',
                'icon' => 'code',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'name' => 'Web Development Tutorials',
                'slug' => 'web-development-tutorial',
                'description' => 'Frontend and backend web development',
                'type' => 'tutorial',
                'icon' => 'globe',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'name' => 'Mobile Development Tutorials',
                'slug' => 'mobile-development-tutorial',
                'description' => 'iOS and Android app development',
                'type' => 'tutorial',
                'icon' => 'smartphone',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'name' => 'Data Science Tutorials',
                'slug' => 'data-science-tutorial',
                'description' => 'Data analysis, ML, and AI tutorials',
                'type' => 'tutorial',
                'icon' => 'chart-bar',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'name' => 'Cloud Computing',
                'slug' => 'cloud-computing',
                'description' => 'AWS, Azure, GCP, and cloud technologies',
                'type' => 'tutorial',
                'icon' => 'cloud',
                'sort_order' => 5,
                'is_active' => true,
            ],
            [
                'name' => 'DevOps Tutorials',
                'slug' => 'devops-tutorial',
                'description' => 'CI/CD, containers, and automation',
                'type' => 'tutorial',
                'icon' => 'cog',
                'sort_order' => 6,
                'is_active' => true,
            ],
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(
                ['slug' => $category['slug']],
                $category
            );
        }
    }
}
