<?php

namespace App\Http\Controllers;

use App\Models\Policy;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PolicyController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('hr/policies/Index', [
            'policies' => Policy::orderBy('sort_order')->get(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('hr/policies/Form', [
            'policy' => null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:policies,slug',
            'description' => 'nullable|string|max:500',
            'content' => 'nullable|string',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'boolean',
        ]);

        Policy::create($data);

        return redirect()->route('hr.policies.index')->with('success', 'Policy created.');
    }

    public function edit(Policy $policy): Response
    {
        return Inertia::render('hr/policies/Form', [
            'policy' => $policy,
        ]);
    }

    public function update(Request $request, Policy $policy): RedirectResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => ['required', 'string', 'max:255', Rule::unique('policies', 'slug')->ignore($policy->id)],
            'description' => 'nullable|string|max:500',
            'content' => 'nullable|string',
            'sort_order' => 'nullable|integer|min:0',
            'is_active' => 'boolean',
        ]);

        $policy->update($data);

        return redirect()->route('hr.policies.index')->with('success', 'Policy updated.');
    }

    public function destroy(Policy $policy): RedirectResponse
    {
        $policy->delete();

        return redirect()->route('hr.policies.index')->with('success', 'Policy deleted.');
    }

    public function show(string $slug): Response
    {
        $policy = Policy::where('slug', $slug)->active()->firstOrFail();

        return Inertia::render('policies/Show', [
            'policy' => $policy,
        ]);
    }
}
