<?php
namespace App;

class Media extends Editor
{
    private function encode(\GdImage $image,int $limit,int $quality):string
    {
        $w=imagesx($image);
        $h=imagesy($image);
        $scale=min(1,$limit/max($w,$h));
        $width=max(1,round($w*$scale));
        $height=max(1,round($h*$scale));
        $out=imagecreatetruecolor($width,$height);
        imagealphablending($out,false);
        imagesavealpha($out,true);
        imagecopyresampled($out,$image,0,0,0,0,$width,$height,$w,$h);
        ob_start();
        try {
            if(!imagewebp($out,null,$quality))throw new \RuntimeException('WebP');
            return ob_get_contents();
        } finally {ob_end_clean();}
    }

    private function saveImage($file,string $kind):?string
    {
        $info=@getimagesize($file->path());
        if(!$info||!in_array($info[2],[IMAGETYPE_JPEG,IMAGETYPE_PNG,IMAGETYPE_WEBP],true)||$info[0]*$info[1]>50000000)return null;
        $image=@imagecreatefromstring($file->get());
        if(!$image)return null;
        if($info[2]===IMAGETYPE_JPEG && function_exists('exif_read_data')){
            $orientation=@exif_read_data($file->path())['Orientation']??1;
            if(in_array($orientation,[2,4,5,7]))imageflip($image,IMG_FLIP_HORIZONTAL);
            $angle=match($orientation){3,4=>180,5,8=>90,6,7=>-90,default=>0};
            if($angle)$image=imagerotate($image,$angle,0);
        }
        $id=$this->uuid();
        $limit=match($kind){'staff'=>800,'logo'=>512,'portrait'=>1200,default=>2200};
        Store::putPhoto($id.'.webp',$this->encode($image,$limit,88));
        if(in_array($kind,['photo','facilities','clubs','achievements'],true))
            Store::putPhoto($id.'-sm.webp',$this->encode($image,880,81));
        return $id;
    }

    public function change(string $resource):string
    {
        $media=Store::get('media');
        $basic=$resource==='media';
        $kind=$basic?$this->f('kind'):$resource;
        if($basic&&!in_array($kind,['hero','logo','portrait','about','photo'],true))return 'invalid';
        $brand=$basic&&$kind!=='photo';
        $key=$basic?'photos':$resource;
        $rows=$media[$key]??[];
        $id=$this->f('id');
        $remove=$this->f('action')===($basic?'remove':'delete');
        if(!$remove&&$this->f('action')!=='save')return 'invalid';
        if($remove&&(!$id||$this->f('confirm')!=='yes'))return $basic?'invalid':'confirm';
        $old=null;
        if($brand){
            if($id!==($media[$kind]??''))return 'conflict';
        }elseif($id){
            $index=array_search($id,array_column($rows,'id'),true);
            if($index===false||$rows[$index]['version']!==$this->f('version'))return 'conflict';
            $old=$rows[$index];
            unset($rows[$index]);
        }
        $previous=$basic?$id:($old['image']??null);
        $image=null;
        if(!$remove){
            $fields=match($kind){
                'photo'=>$this->fields(['title'=>110,'date'=>10,'category'=>40]),
                'staff'=>$this->fields(['group'=>30,'name'=>150,'position'=>120,'subject'=>200],['subject']),
                'clubs'=>$this->fields(['name'=>120,'description'=>3000,'advisor'=>200,'schedule'=>600]),
                'facilities'=>$this->fields(['name'=>120,'description'=>3000]),
                'achievements'=>$this->fields(['student'=>200,'competition'=>240,'rank'=>80,'level'=>100,'date'=>10]),
                default=>[]
            };
            if($fields===null||isset($fields['date'])&&!$this->date($fields['date']))return 'invalid';
            if($kind==='photo'&&!in_array($fields['category'],['Kegiatan','Akademik','Olahraga','Seni dan budaya','Ekstrakurikuler','Prestasi'],true))return 'invalid';
            if($kind==='staff'&&!in_array($fields['group'],['Guru','Tenaga Kependidikan'],true))return 'invalid';
            $file=$this->r->file('image');
            $clear=$kind==='staff'&&$this->f('clearPhoto')==='yes';
            if($clear&&$file)return 'choice';
            if($file){
                if(is_array($file)||!$file->isValid()||$file->getSize()>8388608)return 'size';
                $image=$this->saveImage($file,$kind);
                if(!$image)return 'image';
            }elseif(!$brand&&!$clear)$image=$previous;
            if(!$image&&$kind!=='staff')return 'image';
            if(!$brand){
                $row=$fields+['id'=>$basic?$image:($id?:$this->uuid()),'version'=>$this->uuid()];
                if(!$basic&&$image)$row['image']=$image;
                if(isset($old['section']))$row['section']=$old['section'];
                $rows[]=$row;
                if($basic)usort($rows,fn($a,$b)=>strcmp($b['date'],$a['date']));
            }
        }
        if(!$brand)$media[$key]=array_values($rows);
        elseif($remove)unset($media[$kind]);
        else $media[$kind]=$image;
        // Keep article covers and drafts in sync in the same transaction.
        if($kind==='photo' && $previous && $image!==$previous){
            $posts=Store::get('posts');
            $changed=false;
            foreach($posts as $index=>$post){
                if(($post['photoId']??null)!==$previous) continue;
                if($image) $posts[$index]['photoId']=$image;
                else unset($posts[$index]['photoId']);
                $posts[$index]['version']=$this->uuid();
                $changed=true;
            }
            if($changed) Store::save('posts',$posts);
        }
        Store::save('media',$media);
        if($previous&&$image!==$previous)Store::forgetPhoto($previous);
        return $remove?($brand?'reset':'deleted'):($basic?'saved':($old?'edited':'added'));
    }
}
