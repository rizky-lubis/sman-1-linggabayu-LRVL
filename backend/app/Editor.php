<?php
namespace App;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
class Editor {
    public function __construct(protected Request $r){}
    protected function f(string $key):string {
        $v=$this->r->input($key);
        return is_string($v)?trim(str_replace(["\r\n","\r"],"\n",$v)):'';
    }
    protected function fields(array $limits,array $optional=[]):?array {
        $out=[];
        foreach($limits as $name=>$max){
            $value=$this->f($name);
            if(mb_strlen($value)>$max || ($value===''&&!in_array($name,$optional,true)))return null;
            $out[$name]=$value;
        }
        return $out;
    }
    protected function date(string $day):bool {
        return preg_match('/^\d{4}-\d\d-\d\d$/D',$day)&&checkdate((int)substr($day,5,2),(int)substr($day,8),(int)$day);
    }
    protected function uuid():string {return (string)Str::uuid();}
    public function profile():string {
        $section=$this->f('section');
        $limits=match($section){
            'identitas'=>['name'=>90,'motto'=>160,'description'=>1800,'npsn'=>8,'akreditasi'=>35,'naungan'=>120,'luasTanah'=>60],
            'kontak'=>['address'=>500,'village'=>80,'region'=>80,'email'=>180,'lat'=>20,'lng'=>20],
            'sambutan'=>['principal'=>150,'welcome'=>20000],
            'sejarah'=>['history'=>30000],
            'visi-misi'=>['visi'=>2000,'misi'=>12000],
            default=>[]
        };
        $p=Store::get('profile');
        if(($p['versions'][$section]??'initial')!==$this->f('version'))return 'conflict';
        $v=$this->fields($limits,['principal']);
        if(!$v)return 'invalid';
        if(isset($v['npsn'])&&!preg_match('/^\d{8}$/D',$v['npsn']))return 'npsn';
        if(isset($v['email'])){
            if(!filter_var($v['email'],FILTER_VALIDATE_EMAIL)||strpbrk($v['email'],'?&#'))return 'email';
            foreach(['lat'=>90,'lng'=>180] as $k=>$bound)
                if(!preg_match('/^-?\d+(\.\d+)?$/D',$v[$k])||abs((float)$v[$k])>$bound)return 'coords';
        }
        if(isset($v['misi']))$v['misi']=implode("\n",array_filter(array_map('trim',explode("\n",$v['misi'])),'strlen'));
        $p['versions'][$section]=$this->uuid();
        Store::save('profile',$v+$p);
        return 'saved';
    }
    public function post():string {
        $posts=Store::get('posts');
        $slug=$this->f('slug');
        $old=collect($posts)->firstWhere('slug',$slug);
        if($slug!==''&&(!$old||$old['version']!==$this->f('version')))return 'konflik';
        if($this->f('action')==='delete'){
            if(!$old || $this->f('confirm')!=='yes')return 'invalid';
            Store::save('posts',array_values(array_filter($posts,fn($post)=>$post['slug']!==$slug)));
            return 'deleted';
        }
        $v=$this->fields(['title'=>150,'body'=>15000,'category'=>30]);
        $action=$this->f('action');
        if(!$v||!in_array($v['category'],['Berita','Pengumuman','Prestasi','Ekstrakurikuler'])||!in_array($action,['publish','draft']))return 'invalid';
        $schedule=$this->f('publishAt');
 if($schedule && $action==='publish'){
 $time=\DateTimeImmutable::createFromFormat('!Y-m-d\TH:i',$schedule,new \DateTimeZone('Asia/Jakarta'));
 if(!$time||$time->format('Y-m-d\TH:i')!==$schedule)return 'invalid';
 $v['publishAt']=$time->setTimezone(new \DateTimeZone('UTC'))->format('Y-m-d\TH:i:s.000\Z');
 $v['date']=$time->format('Y-m-d');
 }
 $photo=$this->r->has('photoId')?$this->f('photoId'):($old['photoId']??'');
        if($photo&&!in_array($photo,array_column(Store::get('media')['photos'],'id'),true))return 'invalid';
        $v+=['slug'=>$slug?:substr(Str::slug($v['title']),0,55).'-'.substr($this->uuid(),0,8),
            'version'=>$this->uuid(),'published'=>$action==='publish','date'=>($old['published']??false)?$old['date']:Store::today()];
        if($photo)$v['photoId']=$photo;
        if(isset($old['source']))$v['source']=$old['source'];
        Store::save('posts',[$v,...array_values(array_filter($posts,fn($x)=>$x['slug']!==$slug))]);
        if(($v['publishAt']??'')>gmdate('Y-m-d\TH:i:s.000\Z'))return 'scheduled';
 return $v['published']?'terbit':'draf';
    }
    public function office(string $type):string {
        $rows=Store::get($type);
        $id=$this->f('id');
        $old=collect($rows)->firstWhere('id',$id);
        if($id!==''&&(!$old||$old['version']!==$this->f('version')))return 'conflict';
        $rows=array_values(array_filter($rows,fn($x)=>$x['id']!==$id));
        $remove=$this->f('action')==='delete';
        if($remove){
            if(!$old||$this->f('confirm')!=='on')return 'invalid';
        }else{
            if($type==='accounts'){
                $name=strtolower($this->f('username'));
                $password=(string)$this->r->input('password');
                $role=$this->f('role');
                if(!preg_match('/^[a-z0-9][a-z0-9._-]{2,31}$/D',$name)||$name==='owner'||!in_array($role,['admin','editor']))return 'invalid';
                if(in_array($name,array_column($rows,'name'),true))return 'duplicate';
                if((!$old||$password!=='')&&(mb_strlen(trim($password))<12||mb_strlen($password)>128))return 'invalid';
                $hash=$password===''?$old['hash']:password_hash($password,PASSWORD_ARGON2ID);
                $row=compact('name','role','hash');
            }else{
                $row=$this->fields(['date'=>10,'title'=>140,'time'=>5,'place'=>140,'note'=>1500],['time','place','note']);
                if(!$row||!$this->date($row['date'])||!str_starts_with($row['date'],'20')||($row['time']&&!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/D',$row['time'])))return 'invalid';
            }
            $rows[]=$row+['id'=>$id?:$this->uuid(),'version'=>$this->uuid()];
        }
        if($type==='accounts'&&$old)DB::table('tokens')->where('account',$id)->delete();
        Store::save($type,$rows);
        return $remove?'deleted':'saved';
    }
    private function snapshot(string $kind):void {
        $data=Store::content();
        $data['files']=DB::table('photos')->pluck('value','name')->all();
        $blob=json_encode($data,JSON_THROW_ON_ERROR|JSON_UNESCAPED_SLASHES);
        $name=now()->getTimestampMs().'-'.$kind.'-'.$this->uuid().'.json.gz';
        DB::table('archives')->insert(['name'=>$name,'value'=>base64_encode(gzencode($blob,1))]);
    }
    public function backup():string {
        $action=$this->f('action');
        if($action==='create'){$this->snapshot('manual');return 'saved';}
        $query=DB::table('archives')->where('name',$this->f('id'));
        $value=$query->value('value');
        if(!$value||$this->f('confirm')!=='on')return 'invalid';
        if($action==='delete'){$query->delete();return 'deleted';}
        if($action!=='restore')return 'invalid';
        $data=json_decode(gzdecode(base64_decode($value)),true,512,JSON_THROW_ON_ERROR);
        $this->snapshot('auto');
        foreach(['media','profile','posts','agenda'] as $key)Store::save($key,$data[$key]);
        DB::table('photos')->delete();
        foreach($data['files'] as $name=>$bytes)DB::table('photos')->insert(['name'=>$name,'value'=>$bytes]);
        return 'restored';
    }
}
