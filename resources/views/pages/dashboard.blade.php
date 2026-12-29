@extends('layouts.app')

@section('content')
    @include('partials.dashboard.hero')
    @include('partials.dashboard.mood-cards')
    @include('partials.catalog')
    @include('partials.dashboard.bottom-banner')
@endsection
