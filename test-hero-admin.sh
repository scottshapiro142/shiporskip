#!/bin/bash

# Hero Admin Integration Test Script
# This script tests the complete hero banner admin system

echo "================================"
echo "Hero Admin Integration Tests"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
PASS=0
FAIL=0

# Function to check if server is running
check_server() {
    echo -e "${YELLOW}Checking if dev server is running...${NC}"
    if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
        echo -e "${GREEN}✓ Dev server is running${NC}"
        ((PASS++))
        return 0
    else
        echo -e "${RED}✗ Dev server is not running${NC}"
        ((FAIL++))
        return 1
    fi
}

# Function to check admin page is accessible
check_admin_page() {
    echo -e "\n${YELLOW}Checking admin page accessibility...${NC}"
    STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/admin/hero)
    if [ "$STATUS" = "200" ] || [ "$STATUS" = "302" ]; then
        echo -e "${GREEN}✓ Admin page is accessible (status: $STATUS)${NC}"
        ((PASS++))
        return 0
    else
        echo -e "${RED}✗ Admin page returned unexpected status: $STATUS${NC}"
        ((FAIL++))
        return 1
    fi
}

# Function to test API routes
test_api_routes() {
    echo -e "\n${YELLOW}Testing API routes...${NC}"

    # Test getting hero config
    echo "Testing GET /api/hero/config..."
    STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/hero/config)
    if [ "$STATUS" = "200" ]; then
        echo -e "${GREEN}✓ GET /api/hero/config returns 200${NC}"
        ((PASS++))
    else
        echo -e "${RED}✗ GET /api/hero/config returned $STATUS${NC}"
        ((FAIL++))
    fi

    # Test getting analytics
    echo "Testing GET /api/hero/analytics..."
    STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/hero/analytics)
    if [ "$STATUS" = "200" ]; then
        echo -e "${GREEN}✓ GET /api/hero/analytics returns 200${NC}"
        ((PASS++))
    else
        echo -e "${RED}✗ GET /api/hero/analytics returned $STATUS${NC}"
        ((FAIL++))
    fi

    # Test getting variants
    echo "Testing GET /api/hero/variants..."
    STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/hero/variants)
    if [ "$STATUS" = "200" ]; then
        echo -e "${GREEN}✓ GET /api/hero/variants returns 200${NC}"
        ((PASS++))
    else
        echo -e "${RED}✗ GET /api/hero/variants returned $STATUS${NC}"
        ((FAIL++))
    fi
}

# Function to test Server Actions
test_server_actions() {
    echo -e "\n${YELLOW}Testing Server Actions availability...${NC}"

    # Check if the actions file exists and is properly exported
    if [ -f "src/app/admin/hero/actions.ts" ]; then
        echo -e "${GREEN}✓ Hero actions file exists${NC}"
        ((PASS++))

        # Check for key action exports
        if grep -q "export async function getHeroConfig" src/app/admin/hero/actions.ts; then
            echo "✓ getHeroConfig action found"
        fi
        if grep -q "export async function createHeroConfiguration" src/app/admin/hero/actions.ts; then
            echo "✓ createHeroConfiguration action found"
        fi
        if grep -q "export async function getHeroAnalytics" src/app/admin/hero/actions.ts; then
            echo "✓ getHeroAnalytics action found"
        fi
    else
        echo -e "${RED}✗ Hero actions file not found${NC}"
        ((FAIL++))
    fi
}

# Function to check admin page components
check_admin_components() {
    echo -e "\n${YELLOW}Checking admin page components...${NC}"

    local components=(
        "src/app/admin/hero/page.tsx"
        "src/app/admin/hero/components/overview-tab.tsx"
        "src/app/admin/hero/components/tools-pool.tsx"
        "src/app/admin/hero/components/awards-pool.tsx"
        "src/app/admin/hero/components/variants-tab.tsx"
        "src/app/admin/hero/components/schedule-tab.tsx"
        "src/app/admin/hero/components/analytics-tab.tsx"
    )

    for component in "${components[@]}"; do
        if [ -f "$component" ]; then
            echo -e "${GREEN}✓ $component exists${NC}"
            ((PASS++))
        else
            echo -e "${RED}✗ $component missing${NC}"
            ((FAIL++))
        fi
    done
}

# Function to test homepage integration
test_homepage_integration() {
    echo -e "\n${YELLOW}Testing homepage integration...${NC}"

    # Check if homepage component uses live hero config
    if [ -f "src/app/page.tsx" ]; then
        if grep -q "getLiveHeroConfig" src/app/page.tsx; then
            echo -e "${GREEN}✓ Homepage uses live hero config${NC}"
            ((PASS++))
        else
            echo -e "${YELLOW}⚠ Homepage may not be using live hero config${NC}"
        fi

        # Check if analytics tracking is present
        if grep -q "trackHeroView" src/app/page.tsx || grep -q "trackHeroClick" src/app/page.tsx; then
            echo -e "${GREEN}✓ Homepage has analytics tracking${NC}"
            ((PASS++))
        else
            echo -e "${YELLOW}⚠ Homepage may be missing analytics tracking${NC}"
        fi
    else
        echo -e "${YELLOW}⚠ Homepage file not found at src/app/page.tsx${NC}"
    fi
}

# Function to check admin link in navigation
check_admin_link() {
    echo -e "\n${YELLOW}Checking admin navigation link...${NC}"

    if grep -r "admin/hero" src/components/ 2>/dev/null | grep -q "href"; then
        echo -e "${GREEN}✓ Admin link exists in navigation${NC}"
        ((PASS++))
    else
        echo -e "${RED}✗ Admin link not found in navigation${NC}"
        ((FAIL++))
    fi
}

# Function to test cron endpoint
test_cron_endpoint() {
    echo -e "\n${YELLOW}Testing cron endpoint...${NC}"

    STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/cron/hero-publish)
    if [ "$STATUS" = "200" ] || [ "$STATUS" = "401" ]; then
        echo -e "${GREEN}✓ Cron endpoint is accessible (status: $STATUS)${NC}"
        ((PASS++))
    else
        echo -e "${YELLOW}⚠ Cron endpoint returned unexpected status: $STATUS${NC}"
    fi
}

# Function to check database schema
check_database_schema() {
    echo -e "\n${YELLOW}Checking database schema...${NC}"

    if [ -f "src/lib/db/schema/hero.ts" ]; then
        echo -e "${GREEN}✓ Database schema file exists${NC}"
        ((PASS++))

        # Check for key tables
        if grep -q "hero_configurations" src/lib/db/schema/hero.ts; then
            echo "✓ hero_configurations table defined"
        fi
        if grep -q "hero_items" src/lib/db/schema/hero.ts; then
            echo "✓ hero_items table defined"
        fi
        if grep -q "hero_variants" src/lib/db/schema/hero.ts; then
            echo "✓ hero_variants table defined"
        fi
        if grep -q "hero_analytics" src/lib/db/schema/hero.ts; then
            echo "✓ hero_analytics table defined"
        fi
    else
        echo -e "${RED}✗ Database schema file not found${NC}"
        ((FAIL++))
    fi
}

# Function to check hero variant components
check_hero_variants() {
    echo -e "\n${YELLOW}Checking hero variant components...${NC}"

    local variants=(
        "src/components/hero/variants/classic-hero.tsx"
        "src/components/hero/variants/editorial-hero.tsx"
        "src/components/hero/variants/verdict-first-hero.tsx"
        "src/components/hero/variants/stacked-hero.tsx"
        "src/components/hero/variants/single-line-hero.tsx"
        "src/components/hero/variants/centered-hero.tsx"
    )

    for variant in "${variants[@]}"; do
        if [ -f "$variant" ]; then
            echo -e "${GREEN}✓ $(basename $variant) exists${NC}"
            ((PASS++))
        else
            echo -e "${YELLOW}⚠ $(basename $variant) not found${NC}"
        fi
    done
}

# Run all tests
main() {
    check_server
    check_admin_page
    test_api_routes
    test_server_actions
    check_admin_components
    test_homepage_integration
    check_admin_link
    test_cron_endpoint
    check_database_schema
    check_hero_variants

    echo ""
    echo "================================"
    echo "Test Results Summary"
    echo "================================"
    echo -e "${GREEN}Passed: $PASS${NC}"
    echo -e "${RED}Failed: $FAIL${NC}"
    echo "Total: $((PASS + FAIL))"
    echo ""

    if [ $FAIL -eq 0 ]; then
        echo -e "${GREEN}All automated tests passed!${NC}"
        echo ""
        echo "Manual testing still required for:"
        echo "  - Step 1: Complete workflow (create draft, add items, publish)"
        echo "  - Step 2: Variant override (force variant in UI)"
        echo "  - Step 3: Analytics tracking (views and clicks)"
        echo "  - Step 4: Rollback functionality"
        echo "  - Step 5: Accessibility (Lighthouse audit)"
        echo ""
        echo "Visit http://localhost:3000/admin/hero to begin manual testing"
        exit 0
    else
        echo -e "${RED}Some tests failed. Please review the issues above.${NC}"
        echo "Note: Some failures may be expected if components are in different locations."
        exit 1
    fi
}

main
