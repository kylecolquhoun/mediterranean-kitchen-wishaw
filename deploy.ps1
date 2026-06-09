# Deploy Mediterranean Kitchen to Cloudflare Pages
# Run after: npx wrangler login  (one-time, opens browser)

$ProjectName = "mediterranean-kitchen-wishaw"
$SiteDir = $PSScriptRoot

Write-Host "Deploying to Cloudflare Pages project: $ProjectName" -ForegroundColor Cyan
npx wrangler pages deploy $SiteDir --project-name=$ProjectName --branch=production --commit-dirty=true

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "Live at: https://$ProjectName.pages.dev" -ForegroundColor Green
}
