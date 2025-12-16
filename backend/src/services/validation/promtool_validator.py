import subprocess
import tempfile
import shutil
from pathlib import Path
from typing import List
from src.config import settings
from src.models.response import ValidationResult


class PromtoolValidator:
    def __init__(self):
        self.promtool_path = settings.promtool_path

    def validate_config_file(self, config_path: Path) -> ValidationResult:
        """
        Validate a Prometheus configuration file using promtool

        Args:
            config_path: Path to prometheus.yml file

        Returns:
            ValidationResult with validation status and errors
        """
        try:
            # Run promtool check config
            result = subprocess.run(
                [self.promtool_path, 'check', 'config', str(config_path)],
                capture_output=True,
                text=True,
                timeout=30
            )

            # Parse output
            if result.returncode == 0:
                return ValidationResult(valid=True, errors=[])
            else:
                errors = self._parse_errors(result.stderr + result.stdout)
                return ValidationResult(valid=False, errors=errors)

        except FileNotFoundError:
            return ValidationResult(
                valid=False,
                errors=[f"Promtool not found at: {self.promtool_path}. Please install Prometheus."]
            )
        except subprocess.TimeoutExpired:
            return ValidationResult(
                valid=False,
                errors=["Validation timeout - configuration may be too large"]
            )
        except Exception as e:
            return ValidationResult(
                valid=False,
                errors=[f"Validation error: {str(e)}"]
            )

    def validate_current_config(self) -> ValidationResult:
        """Validate the current prometheus.yml in the git repo"""
        config_path = Path(settings.git_repo_path) / "prometheus.yml"
        return self.validate_config_file(config_path)

    def validate_with_temp_files(self, prometheus_yml_content: str, json_files: dict = None) -> ValidationResult:
        """
        Validate configuration by creating temporary files

        Args:
            prometheus_yml_content: Content of prometheus.yml
            json_files: Dict of filename -> content for JSON files

        Returns:
            ValidationResult
        """
        temp_dir = None
        try:
            # Create temporary directory
            temp_dir = Path(tempfile.mkdtemp(prefix="prometheus_validate_"))

            # Write prometheus.yml
            prom_config_path = temp_dir / "prometheus.yml"
            with open(prom_config_path, 'w') as f:
                f.write(prometheus_yml_content)

            # Write JSON files if provided
            if json_files:
                for filename, content in json_files.items():
                    json_path = temp_dir / filename
                    with open(json_path, 'w') as f:
                        f.write(content)

            # Validate the temporary config
            return self.validate_config_file(prom_config_path)

        finally:
            # Cleanup temporary directory
            if temp_dir and temp_dir.exists():
                shutil.rmtree(temp_dir)

    def _parse_errors(self, output: str) -> List[str]:
        """Parse promtool error output into list of error messages"""
        errors = []
        lines = output.split('\n')

        for line in lines:
            line = line.strip()
            if line and ('error' in line.lower() or 'failed' in line.lower()):
                errors.append(line)

        # If no specific errors found but output exists, include the output
        if not errors and output.strip():
            errors.append(output.strip())

        return errors if errors else ["Unknown validation error"]

    def check_promtool_installed(self) -> bool:
        """Check if promtool is available"""
        try:
            result = subprocess.run(
                [self.promtool_path, '--version'],
                capture_output=True,
                timeout=5
            )
            return result.returncode == 0
        except:
            return False
