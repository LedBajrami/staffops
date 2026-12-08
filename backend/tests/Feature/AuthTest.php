<?php

namespace Tests\Feature;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_log_in_and_receives_token(): void
    {
        User::factory()->create(['email' => 'a@staffops.test']);

        $this->postJson('/api/login', ['email' => 'a@staffops.test', 'password' => 'password'])
            ->assertOk()
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'is_active', 'role' => ['id', 'key', 'name'], 'permissions']])
            ->assertJsonPath('user.role.key', 'employee')
            ->assertJsonPath('user.permissions', [])
            ->assertJsonMissingPath('user.password');
    }

    public function test_wrong_password_returns_422(): void
    {
        User::factory()->create(['email' => 'a@staffops.test']);

        $this->postJson('/api/login', ['email' => 'a@staffops.test', 'password' => 'wrong'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_unknown_email_returns_same_error_as_wrong_password(): void
    {
        $this->postJson('/api/login', ['email' => 'nobody@staffops.test', 'password' => 'password'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_inactive_user_cannot_log_in(): void
    {
        User::factory()->inactive()->create(['email' => 'a@staffops.test']);

        $this->postJson('/api/login', ['email' => 'a@staffops.test', 'password' => 'password'])
            ->assertStatus(422);
    }

    public function test_login_requires_email_and_password(): void
    {
        $this->postJson('/api/login', [])->assertStatus(422)->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_me_requires_authentication(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
    }

    public function test_me_returns_the_user_with_role_and_permissions(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $user = User::factory()->withRole('hr_admin')->create(['email' => 'hr@staffops.test']);
        $token = $user->createToken('api')->plainTextToken;

        $response = $this->withToken($token)->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'hr@staffops.test')
            ->assertJsonPath('data.role.key', 'hr_admin');

        $this->assertContains('users.manage', $response->json('data.permissions'));
        $this->assertNotContains('roles.manage', $response->json('data.permissions'));
    }

    public function test_logout_revokes_the_token(): void
    {
        $token = User::factory()->create()->createToken('api')->plainTextToken;

        $this->withToken($token)->postJson('/api/logout')->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);
        // The guard caches the resolved user inside a test process, so reset it.
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/me')->assertUnauthorized();
    }

    public function test_permission_middleware_allows_holders_and_blocks_others(): void
    {
        Route::middleware(['auth:sanctum', 'permission:companies.manage'])
            ->get('/api/_test/companies', fn () => response()->json(['ok' => true]));

        $role = Role::create(['key' => 'custom', 'name' => 'Custom']);
        $role->permissions()->attach(Permission::create(['key' => 'companies.manage']));
        $allowed = User::factory()->create(['role_id' => $role->id]);
        $blocked = User::factory()->create();

        $this->actingAs($allowed, 'sanctum')->getJson('/api/_test/companies')->assertOk();
        $this->actingAs($blocked, 'sanctum')->getJson('/api/_test/companies')
            ->assertForbidden()
            ->assertJsonStructure(['message']);
    }

    public function test_permissions_follow_changes_made_to_the_role(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $hr = User::factory()->withRole('hr_admin')->create();
        $this->assertTrue($hr->hasPermission('users.manage'));

        $hr->role->permissions()->detach(Permission::where('key', 'users.manage')->value('id'));

        $this->assertFalse($hr->fresh()->hasPermission('users.manage'));
    }

    public function test_seeder_gives_super_admin_every_permission_and_is_repeatable(): void
    {
        $this->seed(RolePermissionSeeder::class);
        $this->seed(RolePermissionSeeder::class);

        $super = Role::where('key', 'super_admin')->first();
        $this->assertCount(count(RolePermissionSeeder::PERMISSIONS), $super->permissions);
        $this->assertSame(3, Role::count());
    }
}
