#!/bin/bash

# Test script for the AISIA backend server

echo "🧪 Testing AISIA Backend Server"
echo "================================"
echo ""

# Test 1: Health check
echo "Test 1: Health Check"
echo "--------------------"
curl -s http://localhost:9345/health | jq
echo ""
echo ""

# Test 2: Extract products
echo "Test 2: Extract Recommended Products"
echo "-------------------------------------"

TEST_HTML='<tbody class="recommended_scheme_Table_table-body"><tr class="first-level"><td rowspan="11">Group</td><td><img src="test.jpg"></td><td>Test Product</td><td>Efficacy1|Efficacy2</td><td>$10.00</td></tr></tbody>'

curl -s -X POST http://localhost:9345/extract-recommended-products \
  -H "Content-Type: application/json" \
  -d "{\"html\":\"$TEST_HTML\"}" | jq

echo ""
echo "✅ Tests completed!"
