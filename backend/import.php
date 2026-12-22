<?php
// One-time import into a new database only. No credentials or browser sessions.
require __DIR__.'/vendor/autoload.php';
$app=require __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
use Illuminate\Support\Facades\DB;
use App\Store;
$root=realpath($argv[1]??'');
if(!$root || !is_file("$root/media/index.json")) throw new RuntimeException('Provide original storage directory');
DB::transaction(function()use($root){
    if(DB::table('documents')->exists())throw new RuntimeException('Database already initialized');
    foreach(['posts','agenda','profile','media/index','traffic'] as $name){
        $file="$root/$name.json";
        if(!is_file($file)) continue;
        $data=json_decode(file_get_contents($file),true,512,JSON_THROW_ON_ERROR);
        if($name==='traffic') $data['keys']=[];
        Store::save($name==='media/index'?'media':$name,$data);
    }
    $media=Store::get('media');
    $ids=[];
    foreach(['logo','hero','portrait','about'] as $key) if(isset($media[$key]))$ids[]=$media[$key];
    foreach(['photos','staff','facilities','clubs','achievements'] as $key)
        foreach($media[$key]??[] as $row) $ids[]=$key==='photos'?$row['id']:($row['image']??'');
    foreach(array_unique(array_filter($ids)) as $id){
        if(!preg_match('/^[a-f0-9-]{36}$/D',$id))throw new RuntimeException('Invalid media identifier');
        foreach(['.webp','-sm.webp'] as $suffix){
            $path="$root/media/$id$suffix";
            if(is_file($path))Store::putPhoto($id.$suffix,file_get_contents($path));
            elseif($suffix==='.webp')throw new RuntimeException("Missing $id");
        }
    }
    echo DB::table('photos')->count()." media files imported\n";
});
