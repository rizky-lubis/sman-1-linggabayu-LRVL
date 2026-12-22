<?php
namespace App;
use Illuminate\Support\Facades\DB;

class Store {
    public static function get(string $name):array {
        $value=DB::table('documents')->where('name',$name)->value('value');
        return $value===null ? ($name==='media'?['photos'=>[]]:[]) : json_decode($value,true,512,JSON_THROW_ON_ERROR);
    }
    public static function save(string $name,array $data):void {
        DB::table('documents')->updateOrInsert(['name'=>$name],['value'=>json_encode($data,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE)]);
    }
    public static function putPhoto(string $name,string $bytes):void {
        DB::table('photos')->insert(['name'=>$name,'value'=>base64_encode($bytes)]);
    }
    public static function forgetPhoto(?string $id):void {
        if($id) DB::table('photos')->whereIn('name',[$id.'.webp',$id.'-sm.webp'])->delete();
    }
    public static function content():array {
        $data=[];
        foreach(['profile','media','agenda','posts'] as $name) $data[$name]=self::get($name);
        return $data;
    }
    public static function today():string {return now('Asia/Jakarta')->toDateString();}
}
