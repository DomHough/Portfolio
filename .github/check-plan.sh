#!/usr/bin/env bash
# Fails if a Terraform plan (as JSON) would delete or replace a resource, so
# that merging a pull request can never take a hostname offline by accident.
set -euo pipefail

deletes=$(jq -r '.resource_changes[]? | select(.change.actions | index("delete")) | .address' "$1")
if [ -n "$deletes" ]; then
  echo "::error::This plan deletes or replaces resources. Run it by hand if that is intended."
  echo "$deletes"
  exit 1
fi
