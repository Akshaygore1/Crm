#!/bin/bash

#######################################
# Healthcare CRM - Post-Deployment Verification Script
# Run this after deployment to verify everything is working
#######################################

set -e

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================"
echo -e "Healthcare CRM Deployment Verification"
echo -e "========================================${NC}"
echo ""

# Get VPS IP
VPS_IP="${1:-$(curl -s ifconfig.me)}"
echo -e "Testing deployment at: ${BLUE}http://$VPS_IP${NC}"
echo ""

# Test counters
TESTS_PASSED=0
TESTS_FAILED=0

# Test function
test_check() {
    local test_name="$1"
    local test_command="$2"
    
    echo -n "Testing: $test_name ... "
    
    if eval "$test_command" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ PASSED${NC}"
        ((TESTS_PASSED++))
        return 0
    else
        echo -e "${RED}✗ FAILED${NC}"
        ((TESTS_FAILED++))
        return 1
    fi
}

# Container tests
echo -e "${BLUE}=== Container Status ===${NC}"
test_check "PostgreSQL container running" "docker ps | grep -q healthcare-crm-db"
test_check "API container running" "docker ps | grep -q healthcare-crm-api"
test_check "Web container running" "docker ps | grep -q healthcare-crm-web"
test_check "Proxy container running" "docker ps | grep -q healthcare-crm-proxy"
echo ""

# Health check tests
echo -e "${BLUE}=== API Health Checks ===${NC}"
test_check "API health endpoint responding" "curl -f -s http://$VPS_IP/health"
test_check "API returns valid JSON" "curl -s http://$VPS_IP/health | grep -q 'status'"
echo ""

# Frontend tests
echo -e "${BLUE}=== Frontend Checks ===${NC}"
test_check "Frontend accessible (HTTP 200)" "curl -f -s -o /dev/null -w '%{http_code}' http://$VPS_IP | grep -q 200"
test_check "Frontend returns HTML" "curl -s http://$VPS_IP | grep -q '<html'"
echo ""

# Database tests
echo -e "${BLUE}=== Database Checks ===${NC}"
test_check "Database accepting connections" "docker exec healthcare-crm-db psql -U crm_user -d crm_db -c 'SELECT 1'"
test_check "Users table exists" "docker exec healthcare-crm-db psql -U crm_user -d crm_db -c '\dt users'"
test_check "Patients table exists" "docker exec healthcare-crm-db psql -U crm_user -d crm_db -c '\dt patients'"
test_check "Appointments table exists" "docker exec healthcare-crm-db psql -U crm_user -d crm_db -c '\dt appointments'"
echo ""

# Network tests
echo -e "${BLUE}=== Network Configuration ===${NC}"
test_check "Port 80 is open" "netstat -tulpn | grep -q ':80'"
test_check "Firewall is active" "ufw status | grep -q 'Status: active'"
test_check "SSH allowed through firewall" "ufw status | grep -q '22'"
test_check "HTTP allowed through firewall" "ufw status | grep -q '80'"
echo ""

# Security tests
echo -e "${BLUE}=== Security Checks ===${NC}"
test_check "Fail2ban service running" "systemctl is-active --quiet fail2ban"
test_check ".env file exists" "test -f .env"
test_check ".env has restricted permissions" "test $(stat -c '%a' .env) = '600' || test $(stat -c '%a' .env) = '640'"
echo ""

# Resource tests
echo -e "${BLUE}=== Resource Usage ===${NC}"
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
MEMORY_USAGE=$(free | awk 'NR==2 {printf "%.0f", $3/$2 * 100}')

echo -n "Disk usage under 80% ... "
if [ "$DISK_USAGE" -lt 80 ]; then
    echo -e "${GREEN}✓ PASSED${NC} (${DISK_USAGE}% used)"
    ((TESTS_PASSED++))
else
    echo -e "${YELLOW}⚠ WARNING${NC} (${DISK_USAGE}% used - consider cleanup)"
    ((TESTS_FAILED++))
fi

echo -n "Memory usage under 90% ... "
if [ "$MEMORY_USAGE" -lt 90 ]; then
    echo -e "${GREEN}✓ PASSED${NC} (${MEMORY_USAGE}% used)"
    ((TESTS_PASSED++))
else
    echo -e "${YELLOW}⚠ WARNING${NC} (${MEMORY_USAGE}% used)"
    ((TESTS_FAILED++))
fi

echo ""

# Docker resource check
echo -e "${BLUE}=== Docker Container Resources ===${NC}"
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}" | head -5
echo ""

# Summary
echo -e "${BLUE}========================================"
echo "Verification Summary"
echo -e "========================================${NC}"
echo -e "Tests Passed: ${GREEN}$TESTS_PASSED${NC}"
echo -e "Tests Failed: ${RED}$TESTS_FAILED${NC}"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed! Your deployment is healthy.${NC}"
    echo ""
    echo "Access your application:"
    echo -e "  ${BLUE}http://$VPS_IP${NC}"
    echo ""
    echo "Next steps:"
    echo "  1. Register your first admin user"
    echo "  2. Configure domain name (optional)"
    echo "  3. Set up SSL certificate (optional)"
    echo "  4. Set up automated backups"
    exit 0
else
    echo -e "${YELLOW}⚠️  Some tests failed. Please review the output above.${NC}"
    echo ""
    echo "Troubleshooting commands:"
    echo "  View all logs: docker compose -f docker-compose.prod.yml logs -f"
    echo "  Check API logs: docker logs healthcare-crm-api -f"
    echo "  Check containers: docker ps -a"
    echo "  Restart services: docker compose -f docker-compose.prod.yml restart"
    exit 1
fi
