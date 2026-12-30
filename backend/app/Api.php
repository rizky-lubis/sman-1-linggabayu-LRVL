<?php
namespace App;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class Api {
    private function bridge(Request $r):void {
        $secret=(string)config('school.bridge');
        abort_unless(strlen($secret)>=32 && hash_equals($secret,(string)$r->header('X-Bridge')),403);
    }
    public function webpush(Request $r):Response {
        $this->bridge($r);
        return DB::transaction(function()use($r){
            DB::table('documents')->where('name','webpush')->lockForUpdate()->first();
            $state=Store::get('webpush');
            $version=hash('sha256',json_encode($state));
            if($r->isMethod('post')){
                abort_if($r->input('version')!==$version,409);
                Store::save('webpush',json_decode($r->input('state'),true,512,JSON_THROW_ON_ERROR));
                return response()->noContent();
            }
            return response()->json(['state'=>(object)$state,'version'=>$version])->header('Cache-Control','private, no-store');
        });
    }
    public function services(Request $r):Response {
        $this->bridge($r);
        return DB::transaction(function()use($r){
            DB::table('documents')->where('name','services')->lockForUpdate()->first();
            $data=Store::get('services');
            $version=hash('sha256',json_encode($data));
            $actor=$this->actor($r);
            if($r->isMethod('post')){
                abort_unless($actor,403);
                abort_if($version!==$r->input('version'),409);
                $next=json_decode($r->input('state'),true,512,JSON_THROW_ON_ERROR);
                if($actor['role']==='editor'){
                    $data['log']=array_slice([$next['log'][0],...($data['log']??[])],0,300);
                    $next=$data;
                }
                Store::save('services',$next);
                return response()->noContent();
            }
            if(!$actor || $actor['role']==='editor')$data=array_intersect_key($data,['docs'=>true,'open'=>true,'panorama'=>true,'translations'=>true]);
            if(!$actor)unset($data['log']);
            return response()->json(['version'=>$version,'state'=>(object)$data])->header('Cache-Control','private, no-store');
        });
    }
    public function track(Request $r):Response {
        $this->bridge($r);
        $code=$r->input('code');
        abort_unless(is_string($code)&&preg_match('/^LB-[A-F0-9]{32}$/D',$code),400);
        $status='missing';
        foreach(Store::get('services')['students']??[] as $row){
            if(($row['code']??null)===$code){
                $status=$row['progress']??($row['reviewed']?'review':'new');
                break;
            }
        }
        return response()->json(['status'=>$status])->header('Cache-Control','private, no-store');
    }
    public function apply(Request $r):Response {
        $this->bridge($r);
        return DB::transaction(function()use($r){
            DB::table('documents')->where('name','services')->lockForUpdate()->first();
            $data=Store::get('services');
            $students=$data['students']??[];
            $name=trim((string)$r->input('name'));
            $origin=trim((string)$r->input('origin'));
            $contact=preg_replace('/[ -]/','',trim((string)$r->input('contact')));
            if(empty($data['open'])||$r->input('consent')!=='yes'||$r->filled('website')||!$name||!$origin||mb_strlen($name)>100||mb_strlen($origin)>120||!preg_match('/^\+?\d{9,16}$/D',$contact)||count($students)>=1500)return response()->json(['status'=>'invalid']);
            foreach($students as $row)if($row['contact']===$contact && mb_strtolower($row['name'])===mb_strtolower($name) && $row['origin']===$origin)return response()->json(['status'=>'duplicate']);
            $code='LB-'.strtoupper(bin2hex(random_bytes(16)));
 array_unshift($students,['code'=>$code,'id'=>(string)Str::uuid(),'name'=>$name,'origin'=>$origin,'contact'=>$contact,'reviewed'=>false,'time'=>now()->toISOString()]);
            $data['students']=$students;
            Store::save('services',$data);
            return response()->json(['status'=>$code]);
        });
    }
    public function school():Response {
        $data=Store::content();
        $data['posts']=array_values(array_filter($data['posts'],fn($p)=>$p['published'] && ($p['publishAt']??'')<=gmdate('Y-m-d\TH:i:s.000\Z')));
        $data['services']=(object)array_intersect_key(Store::get('services'),['docs'=>true,'open'=>true,'panorama'=>true,'translations'=>true]);
        $data['hasAccounts']=count(Store::get('accounts'))>0;
        return response()->json($data)->header('Cache-Control','no-store');
    }
    public function photo(Request $r,string $name):Response {
        $bytes=DB::table('photos')->where('name',$name)->value('value');
        abort_if(!$bytes,404);
        $out=response(base64_decode($bytes),200,['Content-Type'=>'image/webp','X-Content-Type-Options'=>'nosniff','Cache-Control'=>'private, no-cache']);
        $out->setEtag($name);
        $out->isNotModified($r);
        return $out;
    }
    private function actor(Request $r):?array {
        $token=DB::table('tokens')->where('digest',hash('sha256',$r->bearerToken()??''))->where('expires','>',time())->first();
        if(!$token)return null;
        if($token->account==='owner')return ['name'=>'Pemilik','role'=>'owner'];
        foreach(Store::get('accounts') as $account)
            if($account['id']===$token->account)return ['name'=>$account['name'],'role'=>$account['role']];
        return null;
    }
    public function login(Request $r):Response {
        $this->bridge($r);
        $key=(string)config('school.key');
        $name=Str::lower(trim((string)$r->input('username')));
        $password=(string)$r->input('key');
        $mode=$r->input('access');
        if($mode==='owner')$name='';
        $limit='login:'.hash('sha256',$name);
        if(RateLimiter::tooManyAttempts($limit,10))return response()->json(['status'=>'limited'],429);
        $id=null;
        if($name===''&&$mode!=='account'&&strlen($key)>=32&&hash_equals($key,trim($password)))$id='owner';
        elseif($name!=='')foreach(Store::get('accounts') as $a)
            if($a['name']===$name&&password_verify($password,$a['hash']))$id=$a['id'];
        if(!$id){RateLimiter::hit($limit,60);return response()->json(['status'=>'gagal'],401);}
        RateLimiter::clear($limit);
        $token=bin2hex(random_bytes(32));
        DB::table('tokens')->where('expires','<=',time())->delete();
        DB::table('tokens')->insert(['digest'=>hash('sha256',$token),'account'=>$id,'expires'=>time()+3600]);
        return response()->json(['token'=>$token])->header('Cache-Control','no-store');
    }
    public function logout(Request $r):Response {
        $this->bridge($r);
        DB::table('tokens')->where('digest',hash('sha256',$r->bearerToken()??''))->delete();
        return response()->json(['status'=>'ok']);
    }
    public function dashboard(Request $r):Response {
        $actor=$this->actor($r);
        abort_if(!$actor,401);
        $data=['user'=>$actor,'posts'=>Store::get('posts'),'traffic'=>Store::get('traffic')['days']??[]];
        if($actor['role']==='owner'){
            $data['accounts']=array_map(fn($account)=>array_diff_key($account,['hash'=>1]),Store::get('accounts'));
            $data['backups']=DB::table('archives')->orderByDesc('name')->pluck('name');
        }
        return response()->json($data)->header('Cache-Control','private, no-store');
    }
    public function download(Request $r,string $name):Response {
        abort_unless(($this->actor($r)['role']??null)==='owner',403);
        $blob=DB::table('archives')->where('name',$name)->value('value');
        abort_if(!$blob,404);
        return response(base64_decode($blob),200,['Content-Type'=>'application/gzip','Cache-Control'=>'private, no-store']);
    }
    public function visit(Request $r):Response {
        $this->bridge($r);
        $id=(string)$r->input('id');
        abort_unless(preg_match('/^\d{4}-\d\d-\d\d\.[a-f0-9]{32}$/D',$id),400);
        DB::transaction(function()use($id){
            $t=Store::get('traffic');
            $date=Store::today();
            if(($t['date']??'')!==$date){$t['date']=$date;$t['keys']=[];}
            $t['days'][$date]??=['unique'=>0,'views'=>0];
            $t['days'][$date]['views']++;
            $hash=hash('sha256',$date.$id);
            if(!in_array($hash,$t['keys'],true)){$t['keys'][]=$hash;$t['days'][$date]['unique']++;}
            $t['days']=array_slice($t['days'],-30,null,true);
            Store::save('traffic',$t);
        });
        return response()->noContent();
    }
    public function manage(Request $r,string $resource):Response {
        $this->bridge($r);
        return DB::transaction(function()use($r,$resource){
            $actor=$this->actor($r);
            abort_if(!$actor,401);
            $role=$actor['role'];
            if(in_array($resource,['accounts','backup'],true))abort_unless($role==='owner',403);
            if($role==='editor')abort_unless(in_array($resource,['posts','agenda'],true),403);
            if($resource==='posts' && $r->input('action')==='delete')abort_if($role==='editor',403);
            $editor=new Editor($r);
            $status=match($resource){
                'profile'=>$editor->profile(),
                'posts'=>$editor->post(),
                'agenda','accounts'=>$editor->office($resource),
                'backup'=>$editor->backup(),
                'media','facilities','staff','achievements','clubs'=>(new Media($r))->change($resource),
                default=>abort(404)
            };
            return response()->json(['status'=>$status]);
        });
    }
}
