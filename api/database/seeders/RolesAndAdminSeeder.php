<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RolesAndAdminSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'id' => Role::SUPER_ADMIN,
                'name' => 'SuperAdmin',
                'description' => 'Full institutional access including publishing, verification, graph publication, and audit logs.',
                'permissions_json' => ['*'],
            ],
            [
                'id' => Role::REVIEWER,
                'name' => 'Reviewer',
                'description' => 'Reviews draft submissions, promotes publication status and verification confidence, publishes navigation graphs, and inspects audit logs.',
                'permissions_json' => [
                    'admin.read',
                    'content.write',
                    'content.publish',
                    'content.verify',
                    'graph.publish',
                    'assets.upload',
                    'audit.read',
                ],
            ],
            [
                'id' => Role::EDITOR,
                'name' => 'Editor',
                'description' => 'Creates and edits draft and in-review campus records and uploads media assets without direct publishing privileges.',
                'permissions_json' => [
                    'admin.read',
                    'content.write',
                    'assets.upload',
                ],
            ],
            [
                'id' => Role::VIEWER,
                'name' => 'Viewer',
                'description' => 'Read-only access to administrative drafts and audit summaries.',
                'permissions_json' => [
                    'admin.read',
                    'audit.read',
                ],
            ],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(['id' => $role['id']], $role);
        }

        if (! app()->isProduction()) {
            $email = (string) env('CJC_SEED_ADMIN_EMAIL', 'admin@cjc.edu.ph');
            $password = (string) env('CJC_SEED_ADMIN_PASSWORD', 'ChangeMe-Dev-Only-2026!');

            $user = User::firstOrNew(['email' => $email]);
            $user->name = 'CJC Campus Administrator (Dev Seed)';
            if (! $user->exists) {
                $user->password = Hash::make($password);
            }
            $user->role_id = Role::SUPER_ADMIN;
            $user->email_verified_at = $user->email_verified_at ?? now();
            $user->save();
        }
    }
}
