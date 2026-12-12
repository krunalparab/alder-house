$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
$root = Join-Path (Get-Location) 'public/library'
$assets=@('herringbone_parquet','oak_veneer_03','rough_linen','marble_01','oak_veneer_01','white_plaster_02','brown_leather','residential_garden','dining_chair_02','modern_arm_chair_01','potted_plant_02','shrub_02','sofa_03','tree_small_02','white_sandstone_bricks_03','grass_ground','concrete_pavers')
$assets | Where-Object {$_ -ne 'tree_small_02' -or !(Test-Path 'public/library/tree_small_02/garden.bin')} | ForEach-Object -Parallel {
 $asset=$_
 $ErrorActionPreference='Stop'
 $ProgressPreference='SilentlyContinue'
 function Receive-Map($entry,$path){
 if(!$entry.url.StartsWith('https://dl.polyhaven.org/file/ph-assets/') -or $path.Contains('..') -or $path -notmatch '^[a-zA-Z0-9_./-]+$'){throw 'Unexpected asset path'}
 $out=Join-Path $using:root $path
 New-Item -ItemType Directory -Force -Path (Split-Path $out) | Out-Null
 if(!(Test-Path $out) -or (Get-FileHash $out -Algorithm MD5).Hash -ne $entry.md5){
 Invoke-WebRequest $entry.url -OutFile $out -TimeoutSec 45 -MaximumRetryCount 2
 }
 if((Get-FileHash $out -Algorithm MD5).Hash -ne $entry.md5){throw "Invalid $path"}
 }
 try{
 $j=Invoke-RestMethod "https://api.polyhaven.com/files/$asset" -Headers @{'User-Agent'='AlderHouse/1.0 archviz'} -TimeoutSec 20 -MaximumRetryCount 2
 if($j.hdri){Receive-Map $j.hdri.'2k'.hdr "$asset.hdr"}
 elseif($j.gltf.'1k'.gltf.url -like '*/Models/*'){
 $g=$j.gltf.'1k'.gltf
 Receive-Map $g "$asset/$asset.gltf"
 foreach($file in $g.include.psobject.properties){Receive-Map $file.Value ($asset+'/'+$file.Name)}
 }else{
 foreach($m in 'Diffuse','arm','nor_gl'){
 $res=if($m -eq 'Diffuse' -and $asset -in @('herringbone_parquet','oak_veneer_03','marble_tiles')){'2k'}else{'1k'}
 $file=$j.$m.$res.jpg
 if($file){Receive-Map $file "$asset-$m.jpg"}else{Write-Output "$asset missing $m"}
 }
 }
 Write-Output "$asset OK"
 }catch{Write-Output "$asset $_"}
} -ThrottleLimit 4
