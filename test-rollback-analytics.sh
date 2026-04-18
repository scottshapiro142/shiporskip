#!/bin/bash

# Test script to verify rollback and analytics functionality

echo "=== Testing Rollback and Analytics Implementation ==="
echo ""

# 1. Check if files exist
echo "1. Checking if required files exist..."
FILES=(
  "src/app/admin/hero/actions.ts"
  "src/app/admin/hero/components/overview-tab.tsx"
  "src/lib/analytics/hero.ts"
  "src/app/api/analytics/hero/route.ts"
)

for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    echo "✓ $file exists"
  else
    echo "✗ $file missing"
  fi
done
echo ""

# 2. Check TypeScript compilation
echo "2. Checking TypeScript compilation..."
npx tsc --noEmit 2>&1 | grep -q "error"
if [ $? -eq 0 ]; then
  echo "✗ TypeScript errors found"
  npx tsc --noEmit 2>&1 | grep "error" | head -5
else
  echo "✓ No TypeScript errors"
fi
echo ""

# 3. Check for required functions
echo "3. Checking for required functions..."
if grep -q "restorePreviousHero" src/app/admin/hero/actions.ts; then
  echo "✓ restorePreviousHero function found in actions.ts"
else
  echo "✗ restorePreviousHero function missing"
fi

if grep -q "restorePreviousHero" src/app/admin/hero/components/overview-tab.tsx; then
  echo "✓ restorePreviousHero imported in overview-tab.tsx"
else
  echo "✗ restorePreviousHero not imported"
fi

if grep -q "trackHeroEvent" src/lib/analytics/hero.ts; then
  echo "✓ trackHeroEvent function found"
else
  echo "✗ trackHeroEvent function missing"
fi

if [ -f "src/app/api/analytics/hero/route.ts" ]; then
  echo "✓ Analytics API route exists"
else
  echo "✗ Analytics API route missing"
fi
echo ""

# 4. Check database queries in analytics API
echo "4. Checking analytics API implementation..."
if grep -q "heroAnalytics" src/app/api/analytics/hero/route.ts; then
  echo "✓ Analytics table imported"
else
  echo "✗ Analytics table not imported"
fi

if grep -q "db.insert" src/app/api/analytics/hero/route.ts; then
  echo "✓ Database insert found"
else
  echo "✗ Database insert missing"
fi
echo ""

# 5. Check UI components
echo "5. Checking UI components..."
if grep -q "History" src/app/admin/hero/components/overview-tab.tsx; then
  echo "✓ History icon imported"
else
  echo "✗ History icon not imported"
fi

if grep -q "Restore previous" src/app/admin/hero/components/overview-tab.tsx; then
  echo "✓ Restore button text found"
else
  echo "✗ Restore button missing"
fi
echo ""

echo "=== Implementation Check Complete ==="
