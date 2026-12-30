<?php
use App\Api;
use Illuminate\Support\Facades\Route;
Route::get('school',[Api::class,'school']);
Route::get('media/{name}',[Api::class,'photo'])->where('name','[a-f0-9-]{36}(-sm)?\.webp');
Route::post('login',[Api::class,'login']);
Route::post('logout',[Api::class,'logout']);
Route::get('dashboard',[Api::class,'dashboard']);
Route::get('archives/{name}',[Api::class,'download']);
Route::post('visit',[Api::class,'visit']);
Route::post('manage/{resource}',[Api::class,'manage']);

Route::match(['get','post'],'services',[Api::class,'services']);
Route::post('apply',[Api::class,'apply']);

Route::post('track',[Api::class,'track']);

Route::match(['get','post'],'webpush',[Api::class,'webpush']);
