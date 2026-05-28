#!/usr/bin/env python3
"""Quick validation test for KumbuFlow improvements."""

import sys
from pathlib import Path

# Add project to path
PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

print("=" * 70)
print("KumbuFlow - Validation Test Suite")
print("=" * 70)

# Test 1: Import base_repository
print("\n[TEST 1] Importing BaseRepository...")
try:
    from app.db.base_repository import BaseRepository
    print("  [PASS] BaseRepository imported successfully")
except Exception as e:
    print(f"  [FAIL] {e}")
    sys.exit(1)

# Test 2: Import pagination
print("\n[TEST 2] Importing PaginatedResponse...")
try:
    from app.core.pagination import PaginatedResponse
    print("  [PASS] PaginatedResponse imported successfully")
except Exception as e:
    print(f"  [FAIL] {e}")
    sys.exit(1)

# Test 3: Import validators
print("\n[TEST 3] Importing Custom Validators...")
try:
    from app.core.validators import CustomerValidators, ProductValidators
    print("  [PASS] Validators imported successfully")
except Exception as e:
    print(f"  [FAIL] {e}")
    sys.exit(1)

# Test 4: Import updated schemas
print("\n[TEST 4] Importing Updated Schemas...")
try:
    from app.modules.customers.schemas import (
        CreateCustomerRequest,
        CustomerResponse,
        UpdateCustomerRequest
    )
    from app.modules.inventory.schemas import (
        StockMovementCreate,
        StockMovementResponse
    )
    print("  [PASS] All schemas imported successfully")
except Exception as e:
    print(f"  [FAIL] {e}")
    sys.exit(1)

# Test 5: Test Pydantic validation
print("\n[TEST 5] Testing Pydantic Validators...")
try:
    req = CreateCustomerRequest(
        customer_code="c-001",
        name="Test Company",
        nif="500000001"
    )
    assert req.customer_code == "C-001"
    print("  [PASS] Customer code validator works")
except Exception as e:
    print(f"  [FAIL] {e}")
    sys.exit(1)

# Test 6: Test repository inheritance
print("\n[TEST 6] Testing Repository Inheritance...")
try:
    from app.modules.customers.repository import CustomersRepository
    from app.modules.inventory.repository import StockMovementsRepository
    
    # Check inheritance
    assert issubclass(CustomersRepository, BaseRepository)
    assert issubclass(StockMovementsRepository, BaseRepository)
    print("  [PASS] Repositories inherit from BaseRepository")
except Exception as e:
    print(f"  [FAIL] {e}")
    sys.exit(1)

print("\n" + "=" * 70)
print("[SUCCESS] ALL TESTS PASSED!")
print("=" * 70)
