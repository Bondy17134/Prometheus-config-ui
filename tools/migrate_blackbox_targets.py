#!/usr/bin/env python3
"""
Blackbox Target Migration Script
Migrates Blackbox ICMP targets from prometheus.yml to blackbox.json
"""

import json
import sys
from pathlib import Path
from ruamel.yaml import YAML

def parse_target_string(target_string):
    """
    Parse a target string in format 'Name/IPAddress'
    Returns tuple of (link_name, ip_address)
    """
    if '/' in target_string:
        parts = target_string.split('/', 1)
        link_name = parts[0].strip()
        ip_address = parts[1].strip()
    else:
        # Fallback if no slash - use IP as both name and address
        link_name = target_string.strip()
        ip_address = target_string.strip()

    return link_name, ip_address


def extract_blackbox_targets_from_yaml(yaml_file_path):
    """
    Extract blackbox targets from prometheus.yml backup
    """
    yaml = YAML()
    yaml.preserve_quotes = True

    with open(yaml_file_path, 'r') as f:
        config = yaml.load(f)

    # Find blackbox job
    blackbox_targets = []
    for job in config.get('scrape_configs', []):
        if job.get('job_name') == 'blackbox':
            # Extract targets from static_configs
            static_configs = job.get('static_configs', [])
            for static_config in static_configs:
                targets = static_config.get('targets', [])
                blackbox_targets.extend(targets)
            break

    return blackbox_targets


def convert_to_json_format(target_strings):
    """
    Convert target strings to JSON format
    """
    json_targets = []

    for target_string in target_strings:
        link_name, ip_address = parse_target_string(target_string)

        json_target = {
            "targets": [ip_address],
            "labels": {
                "link_name": link_name,
                "ip_address": ip_address
            }
        }

        json_targets.append(json_target)

    return json_targets


def main():
    print("=" * 60)
    print("Blackbox ICMP Target Migration Tool")
    print("=" * 60)
    print()

    # Get file paths from user or use defaults
    if len(sys.argv) > 1:
        yaml_backup_path = sys.argv[1]
    else:
        yaml_backup_path = input("Enter path to prometheus.yml.backup (or press Enter for default): ").strip()
        if not yaml_backup_path:
            yaml_backup_path = "prometheus.yml.backup"

    if len(sys.argv) > 2:
        output_json_path = sys.argv[2]
    else:
        output_json_path = input("Enter output path for blackbox.json (or press Enter for default): ").strip()
        if not output_json_path:
            output_json_path = "blackbox_migrated.json"

    # Check if yaml backup exists
    yaml_path = Path(yaml_backup_path)
    if not yaml_path.exists():
        print(f"\n❌ Error: File not found: {yaml_backup_path}")
        print("\nPlease provide the correct path to your prometheus.yml.backup file")
        print("Example: python migrate_blackbox_targets.py /etc/prometheus/prometheus.yml.backup")
        sys.exit(1)

    print(f"\n📄 Reading targets from: {yaml_backup_path}")

    # Extract targets
    try:
        target_strings = extract_blackbox_targets_from_yaml(yaml_path)
        print(f"✅ Found {len(target_strings)} blackbox targets")
    except Exception as e:
        print(f"\n❌ Error reading YAML file: {e}")
        sys.exit(1)

    if not target_strings:
        print("\n⚠️  No blackbox targets found in the YAML file")
        sys.exit(0)

    # Show preview
    print(f"\n📋 Preview of targets to migrate:")
    print("-" * 60)
    for i, target in enumerate(target_strings[:5], 1):
        print(f"  {i}. {target}")
    if len(target_strings) > 5:
        print(f"  ... and {len(target_strings) - 5} more")
    print("-" * 60)

    # Confirm
    confirm = input("\nDo you want to proceed with migration? (yes/no): ").strip().lower()
    if confirm not in ['yes', 'y']:
        print("❌ Migration cancelled")
        sys.exit(0)

    # Convert to JSON format
    print(f"\n🔄 Converting to JSON format...")
    json_targets = convert_to_json_format(target_strings)

    # Write to output file
    output_path = Path(output_json_path)
    print(f"💾 Writing to: {output_path}")

    try:
        with open(output_path, 'w') as f:
            json.dump(json_targets, f, indent=2)
        print(f"✅ Successfully migrated {len(json_targets)} targets")
    except Exception as e:
        print(f"\n❌ Error writing JSON file: {e}")
        sys.exit(1)

    # Show summary
    print("\n" + "=" * 60)
    print("✅ Migration Complete!")
    print("=" * 60)
    print(f"\nMigrated: {len(json_targets)} targets")
    print(f"Output file: {output_path}")
    print(f"\n📝 Next steps:")
    print(f"  1. Review the generated file: {output_path}")
    print(f"  2. Copy it to your server:")
    print(f"     scp {output_path} admin@netmon.2gen.com.au:/tmp/blackbox.json")
    print(f"  3. On the server, replace the file:")
    print(f"     sudo cp /tmp/blackbox.json /etc/prometheus/blackbox.json")
    print(f"     sudo chown prometheus:prometheus /etc/prometheus/blackbox.json")
    print(f"  4. Commit and push the changes to Git")
    print(f"  5. Prometheus will auto-detect within 30 seconds!")
    print()


if __name__ == "__main__":
    main()
