<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Resident;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ResidentController extends Controller
{
    /**
     * Display all residents with search and status filters.
     */
    public function index(Request $request)
    {
        $query = Resident::with([
            'activeAllocation.room.floor'
        ]);

        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'ILIKE', "%{$search}%")
                    ->orWhere('resident_code', 'ILIKE', "%{$search}%")
                    ->orWhere('email', 'ILIKE', "%{$search}%");
            });
        }

        if (
            $request->filled('status') &&
            strtoupper($request->status) !== 'ALL'
        ) {
            $query->where('status', strtoupper($request->status));
        }

        $residents = $query
            ->orderByDesc('resident_id')
            ->get()
            ->map(fn ($resident) => $this->formatResident($resident));

        return response()->json([
            'success' => true,
            'data' => $residents,
        ]);
    }

    /**
     * Display one resident.
     */
    public function show($id)
    {
        $resident = Resident::with([
            'activeAllocation.room.floor'
        ])->find($id);

        if (!$resident) {
            return response()->json([
                'success' => false,
                'message' => 'Resident not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $this->formatResident($resident),
        ]);
    }

    /**
     * Create a resident.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'resident_code' => [
                'required',
                'string',
                'max:20',
                'unique:residents,resident_code',
            ],
            'full_name' => ['required', 'string', 'max:100'],
            'email' => [
                'required',
                'email',
                'max:100',
                'unique:residents,email',
            ],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $resident = Resident::create([
            ...$validated,
            'status' => 'ACTIVE',
            'created_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Resident created successfully.',
            'data' => $this->formatResident($resident),
        ], 201);
    }

    /**
     * Update resident details.
     */
    public function update(Request $request, $id)
    {
        $resident = Resident::find($id);

        if (!$resident) {
            return response()->json([
                'success' => false,
                'message' => 'Resident not found.',
            ], 404);
        }

        $validated = $request->validate([
            'resident_code' => [
                'required',
                'string',
                'max:20',
                Rule::unique('residents', 'resident_code')
                    ->ignore($resident->resident_id, 'resident_id'),
            ],
            'full_name' => ['required', 'string', 'max:100'],
            'email' => [
                'required',
                'email',
                'max:100',
                Rule::unique('residents', 'email')
                    ->ignore($resident->resident_id, 'resident_id'),
            ],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $resident->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Resident updated successfully.',
            'data' => $this->formatResident($resident->fresh()),
        ]);
    }

    /**
     * Activate or deactivate a resident.
     */
    public function updateStatus(Request $request, $id)
    {
        $resident = Resident::find($id);

        if (!$resident) {
            return response()->json([
                'success' => false,
                'message' => 'Resident not found.',
            ], 404);
        }

        $validated = $request->validate([
            'status' => ['required', Rule::in(['ACTIVE', 'INACTIVE'])],
        ]);

        $resident->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Resident status updated successfully.',
            'data' => $this->formatResident($resident->fresh()),
        ]);
    }

    /**
     * Format resident data for the frontend.
     */
    private function formatResident($resident)
    {
        $allocation = $resident->activeAllocation;
        $room = $allocation?->room;
        $floor = $room?->floor;

        return [
            'id' => $resident->resident_id,
            'code' => $resident->resident_code,
            'name' => $resident->full_name,
            'email' => $resident->email,
            'phone' => $resident->phone,
            'status' => $resident->status,
            'joined' => $resident->created_at,
            'room' => $room?->room_number ?? 'Not Assigned',
            'floor' => $floor?->floor_name ?? 'Not Assigned',
        ];
    }
}
