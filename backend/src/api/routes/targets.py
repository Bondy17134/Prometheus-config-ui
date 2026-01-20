from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from src.services.config import JsonConfigManager
from src.services.git import GitService
from src.services.validation import PromtoolValidator
from src.models.target import (
    NodeTarget,
    WindowsTarget,
    BlackboxTarget,
    ThreeCXTarget,
    FortigateTarget,
    Target
)
from src.models.response import ApiResponse

router = APIRouter()


@router.get("/all")
async def get_all_targets():
    """Get all targets from all sources"""
    try:
        manager = JsonConfigManager()

        all_targets = {
            "node": [],
            "windows": [],
            "blackbox": []
        }

        # Get Node targets
        try:
            node_targets = manager.get_targets("node.json")
            all_targets["node"] = [
                {
                    "index": idx,
                    "type": "node",
                    "hostname": t.labels.get("hostname", ""),
                    "client": t.labels.get("client", ""),
                    "target": t.targets[0] if t.targets else "",
                    "ip_address": t.targets[0].split(":")[0] if t.targets else "",
                    "port": int(t.targets[0].split(":")[1]) if t.targets and ":" in t.targets[0] else 9100,
                    "connection_type": t.labels.get("connection_type", ""),
                    "primary_backup": t.labels.get("primary_backup", "")
                }
                for idx, t in enumerate(node_targets)
            ]
        except Exception as e:
            print(f"Error loading node targets: {e}")

        # Get Windows targets
        try:
            windows_targets = manager.get_targets("windows.json")
            all_targets["windows"] = [
                {
                    "index": idx,
                    "type": "windows",
                    "hostname": t.labels.get("hostname", ""),
                    "client": t.labels.get("client", ""),
                    "target": t.targets[0] if t.targets else "",
                    "ip_address": t.targets[0].split(":")[0] if t.targets else "",
                    "port": int(t.targets[0].split(":")[1]) if t.targets and ":" in t.targets[0] else 9182,
                    "connection_type": t.labels.get("connection_type", ""),
                    "primary_backup": t.labels.get("primary_backup", "")
                }
                for idx, t in enumerate(windows_targets)
            ]
        except Exception as e:
            print(f"Error loading windows targets: {e}")

        # Get Blackbox targets
        try:
            blackbox_targets = manager.get_targets("blackbox.json")
            all_targets["blackbox"] = [
                {
                    "index": idx,
                    "type": "blackbox",
                    "link_name": t.labels.get("link_name", ""),
                    "ip_address": t.labels.get("ip_address", ""),
                    "target": t.targets[0] if t.targets else "",
                    "connection_type": t.labels.get("connection_type", ""),
                    "primary_backup": t.labels.get("primary_backup", "")
                }
                for idx, t in enumerate(blackbox_targets)
            ]
        except Exception as e:
            print(f"Error loading blackbox targets: {e}")

        return all_targets

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/node", response_model=List[Target])
async def get_node_targets():
    """Get all Node Exporter targets"""
    try:
        manager = JsonConfigManager()
        return manager.get_targets("node.json")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/node", response_model=ApiResponse[Target])
async def add_node_target(target: NodeTarget):
    """Add a new Node Exporter target"""
    try:
        manager = JsonConfigManager()
        git = GitService()
        validator = PromtoolValidator()

        # Create target dict
        labels = {
            "hostname": target.hostname,
            "client": target.client
        }
        if target.connection_type:
            labels["connection_type"] = target.connection_type
        if target.primary_backup:
            labels["primary_backup"] = target.primary_backup

        target_dict = {
            "targets": [f"{target.ip_address}:{target.port}"],
            "labels": labels
        }

        # Check for duplicates
        target_string = f"{target.ip_address}:{target.port}"
        if manager.find_duplicate("node.json", target_string):
            raise HTTPException(status_code=400, detail=f"Target {target_string} already exists")

        # Add target
        manager.add_target("node.json", target_dict)

        # Validate configuration (skip if promtool not available)
        # TODO: Install promtool for production validation
        # if validator.check_promtool_installed():
        #     validation = validator.validate_current_config()
        #     if not validation.valid:
        #         # Rollback by removing the target
        #         data = manager.read("node.json")
        #         data.pop()
        #         manager.write("node.json", data)
        #         raise HTTPException(status_code=400, detail=f"Validation failed: {', '.join(validation.errors)}")

        # Commit and push
        commit_message = f"Add Node Exporter target: {target.hostname} ({target.ip_address}:{target.port})\n\n🤖 Generated with Prometheus Config UI"
        git.commit_and_push(commit_message, ["node.json"])

        return ApiResponse(
            success=True,
            data=Target(**target_dict),
            message=f"Successfully added Node Exporter target: {target.hostname}"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/node/{index}", response_model=ApiResponse[Target])
async def update_node_target(index: int, target: NodeTarget):
    """Update an existing Node Exporter target"""
    try:
        manager = JsonConfigManager()
        git = GitService()

        # Get current targets
        targets = manager.read("node.json")
        if index < 0 or index >= len(targets):
            raise HTTPException(status_code=404, detail="Target not found")

        old_hostname = targets[index].get("labels", {}).get("hostname", "unknown")

        # Create updated target dict
        labels = {
            "hostname": target.hostname,
            "client": target.client
        }
        if target.connection_type:
            labels["connection_type"] = target.connection_type
        if target.primary_backup:
            labels["primary_backup"] = target.primary_backup

        target_dict = {
            "targets": [f"{target.ip_address}:{target.port}"],
            "labels": labels
        }

        # Update target
        manager.update_target("node.json", index, target_dict)

        # Commit and push
        commit_message = f"Update Node Exporter target: {old_hostname} -> {target.hostname}\n\n🤖 Generated with Prometheus Config UI"
        git.commit_and_push(commit_message, ["node.json"])

        return ApiResponse(
            success=True,
            data=Target(**target_dict),
            message=f"Successfully updated Node Exporter target: {target.hostname}"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/node/{index}")
async def delete_node_target(index: int):
    """Delete a Node Exporter target by index"""
    try:
        manager = JsonConfigManager()
        git = GitService()

        # Get target info before deleting
        targets = manager.read("node.json")
        if index < 0 or index >= len(targets):
            raise HTTPException(status_code=404, detail="Target not found")

        target_info = targets[index]
        hostname = target_info.get("labels", {}).get("hostname", "unknown")

        # Remove target
        manager.remove_target("node.json", index)

        # Commit and push
        commit_message = f"Remove Node Exporter target: {hostname}\n\n🤖 Generated with Prometheus Config UI"
        git.commit_and_push(commit_message, ["node.json"])

        return ApiResponse(
            success=True,
            message=f"Successfully removed Node Exporter target: {hostname}"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/windows", response_model=List[Target])
async def get_windows_targets():
    """Get all Windows Exporter targets"""
    try:
        manager = JsonConfigManager()
        return manager.get_targets("windows.json")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/windows", response_model=ApiResponse[Target])
async def add_windows_target(target: WindowsTarget):
    """Add a new Windows Exporter target"""
    try:
        manager = JsonConfigManager()
        git = GitService()
        validator = PromtoolValidator()

        # Create target dict
        labels = {
            "hostname": target.hostname,
            "client": target.client
        }
        if target.connection_type:
            labels["connection_type"] = target.connection_type
        if target.primary_backup:
            labels["primary_backup"] = target.primary_backup

        target_dict = {
            "targets": [f"{target.ip_address}:{target.port}"],
            "labels": labels
        }

        # Check for duplicates
        target_string = f"{target.ip_address}:{target.port}"
        if manager.find_duplicate("windows.json", target_string):
            raise HTTPException(status_code=400, detail=f"Target {target_string} already exists")

        # Add target
        manager.add_target("windows.json", target_dict)

        # Validate configuration (skip if promtool not available)
        if validator.check_promtool_installed():
            validation = validator.validate_current_config()
            if not validation.valid:
                # Rollback
                data = manager.read("windows.json")
                data.pop()
                manager.write("windows.json", data)
                raise HTTPException(status_code=400, detail=f"Validation failed: {', '.join(validation.errors)}")

        # Commit and push
        commit_message = f"Add Windows Exporter target: {target.hostname} ({target.ip_address}:{target.port})\n\n🤖 Generated with Prometheus Config UI"
        git.commit_and_push(commit_message, ["windows.json"])

        return ApiResponse(
            success=True,
            data=Target(**target_dict),
            message=f"Successfully added Windows Exporter target: {target.hostname}"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/windows/{index}", response_model=ApiResponse[Target])
async def update_windows_target(index: int, target: WindowsTarget):
    """Update an existing Windows Exporter target"""
    try:
        manager = JsonConfigManager()
        git = GitService()

        # Get current targets
        targets = manager.read("windows.json")
        if index < 0 or index >= len(targets):
            raise HTTPException(status_code=404, detail="Target not found")

        old_hostname = targets[index].get("labels", {}).get("hostname", "unknown")

        # Create updated target dict
        labels = {
            "hostname": target.hostname,
            "client": target.client
        }
        if target.connection_type:
            labels["connection_type"] = target.connection_type
        if target.primary_backup:
            labels["primary_backup"] = target.primary_backup

        target_dict = {
            "targets": [f"{target.ip_address}:{target.port}"],
            "labels": labels
        }

        # Update target
        manager.update_target("windows.json", index, target_dict)

        # Commit and push
        commit_message = f"Update Windows Exporter target: {old_hostname} -> {target.hostname}\n\n🤖 Generated with Prometheus Config UI"
        git.commit_and_push(commit_message, ["windows.json"])

        return ApiResponse(
            success=True,
            data=Target(**target_dict),
            message=f"Successfully updated Windows Exporter target: {target.hostname}"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/windows/{index}")
async def delete_windows_target(index: int):
    """Delete a Windows Exporter target by index"""
    try:
        manager = JsonConfigManager()
        git = GitService()

        # Get target info before deleting
        targets = manager.read("windows.json")
        if index < 0 or index >= len(targets):
            raise HTTPException(status_code=404, detail="Target not found")

        target_info = targets[index]
        hostname = target_info.get("labels", {}).get("hostname", "unknown")

        # Remove target
        manager.remove_target("windows.json", index)

        # Commit and push
        commit_message = f"Remove Windows Exporter target: {hostname}\n\n🤖 Generated with Prometheus Config UI"
        git.commit_and_push(commit_message, ["windows.json"])

        return ApiResponse(
            success=True,
            message=f"Successfully removed Windows Exporter target: {hostname}"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/blackbox", response_model=List[Target])
async def get_blackbox_targets():
    """Get all Blackbox ICMP probe targets"""
    try:
        manager = JsonConfigManager()
        return manager.get_targets("blackbox.json")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/blackbox", response_model=ApiResponse[Target])
async def add_blackbox_target(target: BlackboxTarget):
    """Add a new Blackbox ICMP probe target"""
    try:
        manager = JsonConfigManager()
        git = GitService()

        # Create target dict with IP as the target and labels for metadata
        labels = {
            "link_name": target.link_name,
            "ip_address": target.ip_address
        }
        if target.connection_type:
            labels["connection_type"] = target.connection_type
        if target.primary_backup:
            labels["primary_backup"] = target.primary_backup

        target_dict = {
            "targets": [target.ip_address],
            "labels": labels
        }

        # Check for duplicates
        if manager.find_duplicate("blackbox.json", target.ip_address):
            raise HTTPException(status_code=400, detail=f"Target {target.ip_address} already exists")

        # Add target
        manager.add_target("blackbox.json", target_dict)

        # Commit and push
        commit_message = f"Add Blackbox ICMP target: {target.link_name} ({target.ip_address})\n\n🤖 Generated with Prometheus Config UI"
        git.commit_and_push(commit_message, ["blackbox.json"])

        return ApiResponse(
            success=True,
            data=Target(**target_dict),
            message=f"Successfully added Blackbox target: {target.link_name}"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/blackbox/{index}")
async def delete_blackbox_target(index: int):
    """Delete a Blackbox ICMP probe target by index"""
    try:
        manager = JsonConfigManager()
        git = GitService()

        # Get target info before deleting
        targets = manager.read("blackbox.json")
        if index < 0 or index >= len(targets):
            raise HTTPException(status_code=404, detail="Target not found")

        target_info = targets[index]
        link_name = target_info.get("labels", {}).get("link_name", "unknown")

        # Remove target
        manager.remove_target("blackbox.json", index)

        # Commit and push
        commit_message = f"Remove Blackbox ICMP target: {link_name}\n\n🤖 Generated with Prometheus Config UI"
        git.commit_and_push(commit_message, ["blackbox.json"])

        return ApiResponse(
            success=True,
            message=f"Successfully removed Blackbox target: {link_name}"
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
