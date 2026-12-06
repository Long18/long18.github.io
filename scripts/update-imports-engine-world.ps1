$files = Get-ChildItem C:\Users\William\Desktop\Projects\long18.github.io\packages\engine-world\src -Recurse -Filter "*.ts" | Select-Object -ExpandProperty FullName
$count = 0

foreach ($file in $files) {
    $content = Get-Content $file -Raw
    $original = $content

    # Replace relative imports from engine-core (../../../engine/core/...)
    $content = $content -replace 'from\s+[\'"]\.\./\.\./\.\./engine/core/([^\'"]+)[\'"]', 'from "@long18/engine-core/$1"'
    $content = $content -replace 'from\s+[\'"]\.\./\.\./core/([^\'"]+)[\'"]', 'from "@long18/engine-core/$1"'
    $content = $content -replace 'import\s+\{([^}]+)\}\s+from\s+[\'"]\.\./\.\./\.\./engine/core/([^\'"]+)[\'"]', 'import {$1} from "@long18/engine-core/$2"'
    $content = $content -replace 'import\s+\{([^}]+)\}\s+from\s+[\'"]\.\./\.\./core/([^\'"]+)[\'"]', 'import {$1} from "@long18/engine-core/$2"'

    # Replace relative imports from engine-world sets (../../../engine/world/sets/...)
    $content = $content -replace 'from\s+[\'"]\.\./\.\./\.\./engine/world/sets/([^\'"]+)[\'"]', 'from "@long18/engine-world/sets/$1"'
    $content = $content -replace 'from\s+[\'"]\.\./\.\./\.\./engine/world/actors/([^\'"]+)[\'"]', 'from "@long18/engine-world/actors/$1"'

    # Replace relative imports within package (../../sets/..., ../../actors/...)
    $content = $content -replace 'from\s+[\'"]\.\./\.\./sets/([^\'"]+)[\'"]', 'from "@long18/engine-world/sets/$1"'
    $content = $content -replace 'from\s+[\'"]\.\./\.\./actors/([^\'"]+)[\'"]', 'from "@long18/engine-world/actors/$1"'
    $content = $content -replace 'from\s+[\'"]\.\./sets/([^\'"]+)[\'"]', 'from "@long18/engine-world/sets/$1"'
    $content = $content -replace 'from\s+[\'"]\.\./actors/([^\'"]+)[\'"]', 'from "@long18/engine-world/actors/$1"'

    if ($content -ne $original) {
        Set-Content $file $content -Encoding UTF8
        $count++
        Write-Host "Updated: $file"
    }
}

Write-Host "Total files updated: $count"