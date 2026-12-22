<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up():void {
        foreach(['documents','photos','archives'] as $name){
            Schema::create($name,function(Blueprint $table){
                $table->string('name')->primary();
                $table->longText('value');
            });
        }
        Schema::create('tokens',function(Blueprint $table){
            $table->string('digest')->primary();
            $table->string('account');
            $table->unsignedBigInteger('expires');
        });
    }
    public function down():void {
        foreach(['tokens','photos','archives','documents'] as $table) Schema::dropIfExists($table);
    }
};
