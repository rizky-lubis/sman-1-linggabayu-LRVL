param([ValidateSet('backend','frontend','test')][string]$Service='frontend')
$ErrorActionPreference='Stop'
$root=$PSScriptRoot
if($Service -ne 'frontend'){
    $php=(Get-ChildItem "$HOME/AppData/Local/Microsoft/WinGet/Packages/PHP.PHP.8.3*/php.exe" -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
    if(!$php){$php=(Get-Command php.exe).Source}
    $env:Path=(Split-Path $php)+";"+$env:Path
}
if($Service -eq 'backend'){
    Set-Location "$root/backend"
    $options=@('-d','memory_limit=512M','-d','max_execution_time=180','-d','upload_max_filesize=9M','-d','post_max_size=12M','-d','display_errors=Off')
    $modules=& $php -m
    if($modules -notcontains 'Zend OPcache'){$options+=@('-d','zend_extension=opcache')}
    if($modules -notcontains 'exif'){$options+=@('-d','extension=exif')}
    & $php @options -d opcache.enable_cli=1 -S 127.0.0.1:8017 -t public public/index.php
}else{
    Set-Location "$root/frontend"
    if($Service -eq 'test'){node scripts/check.mjs}
    else{npm.cmd start}
}
exit $LASTEXITCODE
