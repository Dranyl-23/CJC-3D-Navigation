<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function __construct(private readonly AuditLogger $audit) {}

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'max:255'],
            'device_name' => ['sometimes', 'string', 'max:100'],
        ]);

        $user = User::with('role')->where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'message' => 'The provided credentials are incorrect.',
            ], 401);
        }

        if ($user->role_id === null) {
            return response()->json([
                'message' => 'Account does not have an assigned administrative role.',
            ], 403);
        }

        $token = $user->createToken($credentials['device_name'] ?? 'admin-api-client')->plainTextToken;

        $this->audit->record(
            $user,
            'auth.login',
            'user',
            (string) $user->id,
            null,
            ['role_id' => $user->role_id],
            $request
        );

        return response()->json([
            'token' => $token,
            'tokenType' => 'Bearer',
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role_id,
                'permissions' => $user->role?->permissions_json ?? [],
            ],
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user()->load('role');

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role_id,
                'permissions' => $user->role?->permissions_json ?? [],
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $user->currentAccessToken()?->delete();

        $this->audit->record(
            $user,
            'auth.logout',
            'user',
            (string) $user->id,
            null,
            null,
            $request
        );

        return response()->json(['message' => 'Logged out successfully.']);
    }
}
