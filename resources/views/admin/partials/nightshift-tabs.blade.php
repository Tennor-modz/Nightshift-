@php
    $nightshiftTabs = [
        ['label' => 'Dashboard', 'route' => 'admin.index', 'icon' => 'fa-dashboard'],
        ['label' => 'Servers', 'route' => 'admin.servers', 'icon' => 'fa-server'],
        ['label' => 'Nodes', 'route' => 'admin.nodes', 'icon' => 'fa-sitemap'],
        ['label' => 'Nests', 'route' => 'admin.nests', 'icon' => 'fa-cubes'],
        ['label' => 'Users', 'route' => 'admin.users', 'icon' => 'fa-users'],
        ['label' => 'Locations', 'route' => 'admin.locations', 'icon' => 'fa-map-marker'],
        ['label' => 'Database', 'route' => 'admin.database', 'icon' => 'fa-database'],
        ['label' => 'Settings', 'route' => 'admin.settings', 'icon' => 'fa-cogs'],
    ];
@endphp
<div class="nightshift-tabbar" role="tablist" aria-label="Admin sections">
    @foreach ($nightshiftTabs as $tab)
        @if (Route::has($tab['route']))
            <a href="{{ route($tab['route']) }}"
               class="nightshift-tab {{ request()->routeIs($tab['route']) ? 'is-active' : '' }}"
               role="tab"
               aria-selected="{{ request()->routeIs($tab['route']) ? 'true' : 'false' }}">
                <i class="fa {{ $tab['icon'] }}" aria-hidden="true"></i>
                <span>{{ $tab['label'] }}</span>
            </a>
        @endif
    @endforeach
</div>
