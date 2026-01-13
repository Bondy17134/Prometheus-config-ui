# Blackbox ICMP Target Migration Guide

This guide explains how to migrate Blackbox ICMP targets from `prometheus.yml` to file-based service discovery using `blackbox.json`.

## Overview

Previously, Blackbox ICMP targets were stored directly in `prometheus.yml` under `static_configs`, requiring a Prometheus reload after every change. Now they use file-based service discovery (like Node and Windows targets), which Prometheus detects automatically every 30 seconds.

## Benefits

- **Consistency**: All target types (Node, Windows, Blackbox) now use the same JSON-based approach
- **No Manual Reloads**: Prometheus auto-detects changes within 30 seconds
- **Simpler Code**: Removed all Prometheus reload logic from backend
- **Better Reliability**: No dependency on Prometheus reload endpoint
- **Easier Troubleshooting**: All targets in JSON files, not mixed in prometheus.yml

## Migration Steps

### Step 1: Create blackbox.json File

On your Prometheus server, create `/etc/prometheus/blackbox.json`:

```json
[]
```

Start with an empty array. The UI will populate it as you add targets.

### Step 2: Update prometheus.yml

Find the `blackbox` job in your `prometheus.yml` and update it from:

**OLD (static_configs):**
```yaml
- job_name: 'blackbox'
  metrics_path: /probe
  params:
    module: [icmp]
  static_configs:
    - targets:
      - LinkName1/192.168.1.1
      - LinkName2/8.8.8.8
  relabel_configs:
    - source_labels: [__address__]
      target_label: __param_target
    - source_labels: [__param_target]
      target_label: instance
    - target_label: __address__
      replacement: blackbox-exporter:9115
```

**NEW (file_sd_configs):**
```yaml
- job_name: 'blackbox'
  metrics_path: /probe
  params:
    module: [icmp]
  file_sd_configs:
    - files:
        - /etc/prometheus/blackbox.json
      refresh_interval: 30s
  relabel_configs:
    - source_labels: [__address__]
      target_label: __param_target
    - source_labels: [link_name]
      target_label: link_name
    - source_labels: [__address__]
      target_label: instance
    - target_label: __address__
      replacement: blackbox-exporter:9115
```

### Step 3: Migrate Existing Targets (Optional)

If you have existing Blackbox targets in `prometheus.yml`, migrate them to `blackbox.json`:

**From prometheus.yml:**
```yaml
targets:
  - MyRouter/192.168.1.1
  - GoogleDNS/8.8.8.8
```

**To blackbox.json:**
```json
[
  {
    "targets": ["192.168.1.1"],
    "labels": {
      "link_name": "MyRouter",
      "ip_address": "192.168.1.1"
    }
  },
  {
    "targets": ["8.8.8.8"],
    "labels": {
      "link_name": "GoogleDNS",
      "ip_address": "8.8.8.8"
    }
  }
]
```

### Step 4: Reload Prometheus (One Time Only)

After updating `prometheus.yml`, reload Prometheus configuration:

```bash
curl -X POST http://localhost:9090/-/reload
```

Or restart Prometheus:
```bash
sudo systemctl restart prometheus
```

### Step 5: Verify Migration

1. Check Prometheus targets page: `http://your-prometheus:9090/targets`
2. Verify `blackbox` job shows targets from `blackbox.json`
3. Test adding a new target through the UI

## Data Structure

### blackbox.json Format

```json
[
  {
    "targets": ["<IP_ADDRESS>"],
    "labels": {
      "link_name": "<DISPLAY_NAME>",
      "ip_address": "<IP_ADDRESS>"
    }
  }
]
```

**Example:**
```json
[
  {
    "targets": ["192.168.1.1"],
    "labels": {
      "link_name": "Office Router",
      "ip_address": "192.168.1.1"
    }
  },
  {
    "targets": ["10.0.0.1"],
    "labels": {
      "link_name": "Data Center Gateway",
      "ip_address": "10.0.0.1"
    }
  }
]
```

## How It Works

1. **Add Target**: UI writes to `blackbox.json` → Git commit → Prometheus detects change (30s)
2. **Delete Target**: UI removes from `blackbox.json` → Git commit → Prometheus detects change (30s)
3. **Auto-Discovery**: Prometheus checks file modification time every 30 seconds

## Troubleshooting

### Targets not appearing in Prometheus

1. Check file permissions: `ls -la /etc/prometheus/blackbox.json`
2. Verify JSON syntax: `cat /etc/prometheus/blackbox.json | jq .`
3. Check Prometheus logs: `journalctl -u prometheus -f`
4. Verify `file_sd_configs` path in prometheus.yml

### Git commit fails

Ensure the backend container has proper Git configuration:
```dockerfile
RUN git config --global --add safe.directory /grafana-repo
```

### File not updating

1. Check Docker volume mount in `docker-compose.yml`:
   ```yaml
   volumes:
     - /etc/prometheus:/grafana-repo
   ```
2. Verify backend can write to the file:
   ```bash
   sudo docker exec prometheus-ui-backend ls -la /grafana-repo/blackbox.json
   ```

## Backend Changes Summary

### Modified Files

1. **backend/src/api/routes/targets.py**
   - Changed Blackbox endpoints to use `JsonConfigManager` instead of `PrometheusConfigService`
   - Removed all `PrometheusReloadService.reload()` calls
   - Updated data structure to match Node/Windows pattern
   - Removed unused imports

### Removed Dependencies

- `PrometheusConfigService` (for Blackbox only - still used elsewhere)
- `PrometheusReloadService` (completely removed from Blackbox endpoints)

### New Behavior

- Add/Delete operations now write to `blackbox.json`
- Git commits reference `blackbox.json` instead of `prometheus.yml`
- No HTTP calls to Prometheus reload endpoint
- Consistent with Node and Windows target management

## Rollback Plan

If you need to rollback to the old approach:

1. Restore old `prometheus.yml` configuration with `static_configs`
2. Revert backend code changes in `targets.py`
3. Delete `blackbox.json`
4. Reload Prometheus

## Additional Notes

- File-based service discovery is a Prometheus built-in feature
- Changes are detected using file modification time (mtime)
- No performance impact - Prometheus checks files efficiently
- Recommended by Prometheus for dynamic target management
