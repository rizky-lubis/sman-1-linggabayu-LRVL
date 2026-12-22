<?php
return ['default'=>'sqlite','connections'=>['sqlite'=>[
    'driver'=>'sqlite','database'=>env('SCHOOL_DB',database_path('school.sqlite')),
    'prefix'=>'','foreign_key_constraints'=>true,'busy_timeout'=>10000,
    'transaction_mode'=>'IMMEDIATE'
]]];
