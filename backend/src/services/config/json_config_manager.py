import json
from pathlib import Path
from typing import List, Dict, Any
from src.config import settings
from src.models.target import Target


class JsonConfigManager:
    def __init__(self):
        self.repo_path = Path(settings.git_repo_path)

    def _get_file_path(self, filename: str) -> Path:
        """Get full path to JSON config file"""
        return self.repo_path / filename

    def read(self, filename: str) -> List[Dict[str, Any]]:
        """Read JSON config file and return as list of dicts"""
        file_path = self._get_file_path(filename)
        if not file_path.exists():
            return []

        with open(file_path, 'r') as f:
            data = json.load(f)
            return data if isinstance(data, list) else []

    def write(self, filename: str, data: List[Dict[str, Any]]) -> None:
        """Write data to JSON config file"""
        file_path = self._get_file_path(filename)
        with open(file_path, 'w') as f:
            json.dump(data, f, indent=2)

    def add_target(self, filename: str, target: Dict[str, Any]) -> None:
        """Add a new target to JSON file"""
        data = self.read(filename)
        data.append(target)
        self.write(filename, data)

    def update_target(self, filename: str, index: int, target: Dict[str, Any]) -> None:
        """Update target at specific index"""
        data = self.read(filename)
        if index < 0 or index >= len(data):
            raise IndexError(f"Target index {index} out of range")
        data[index] = target
        self.write(filename, data)

    def remove_target(self, filename: str, index: int) -> None:
        """Remove target at specific index"""
        data = self.read(filename)
        if index < 0 or index >= len(data):
            raise IndexError(f"Target index {index} out of range")
        data.pop(index)
        self.write(filename, data)

    def get_targets(self, filename: str) -> List[Target]:
        """Get all targets from a JSON file as Target objects"""
        data = self.read(filename)
        return [Target(**item) for item in data]

    def find_duplicate(self, filename: str, target_string: str) -> bool:
        """Check if a target already exists in the file"""
        data = self.read(filename)
        for item in data:
            if target_string in item.get('targets', []):
                return True
        return False
