from git import Repo, GitCommandError
from pathlib import Path
from typing import List
from src.config import settings


class GitService:
    def __init__(self):
        self.repo_path = Path(settings.git_repo_path)
        self.repo = Repo(self.repo_path)
        self._configure_git()

    def _configure_git(self):
        """Configure git user for commits"""
        with self.repo.config_writer() as git_config:
            git_config.set_value('user', 'name', settings.git_user_name)
            git_config.set_value('user', 'email', settings.git_user_email)

    def pull(self) -> str:
        """Pull latest changes from remote"""
        try:
            origin = self.repo.remote('origin')
            pull_info = origin.pull()
            return f"Pulled {len(pull_info)} changes"
        except GitCommandError as e:
            raise Exception(f"Git pull failed: {str(e)}")

    def has_changes(self) -> bool:
        """Check if there are uncommitted changes"""
        return self.repo.is_dirty() or len(self.repo.untracked_files) > 0

    def get_changed_files(self) -> List[str]:
        """Get list of changed files"""
        changed = [item.a_path for item in self.repo.index.diff(None)]
        changed.extend(self.repo.untracked_files)
        return changed

    def commit(self, message: str, files: List[str] = None) -> str:
        """Commit changes to git"""
        try:
            # Add specific files or all changes
            if files:
                self.repo.index.add(files)
            else:
                self.repo.git.add(A=True)

            # Check if there are changes to commit
            if not self.repo.index.diff("HEAD") and not self.repo.untracked_files:
                return "No changes to commit"

            # Create commit
            commit = self.repo.index.commit(message)
            return f"Created commit: {commit.hexsha[:7]}"

        except GitCommandError as e:
            raise Exception(f"Git commit failed: {str(e)}")

    def push(self) -> str:
        """Push commits to remote"""
        try:
            origin = self.repo.remote('origin')
            push_info = origin.push()
            return f"Pushed to remote: {push_info[0].summary}"
        except GitCommandError as e:
            raise Exception(f"Git push failed: {str(e)}")

    def commit_and_push(self, message: str, files: List[str] = None) -> str:
        """Commit and push changes in one operation"""
        commit_result = self.commit(message, files)
        if "No changes" in commit_result:
            return commit_result

        push_result = self.push()
        return f"{commit_result}\n{push_result}"

    def get_recent_commits(self, count: int = 5) -> List[dict]:
        """Get recent commit history"""
        commits = []
        for commit in list(self.repo.iter_commits())[:count]:
            commits.append({
                'sha': commit.hexsha[:7],
                'message': commit.message.strip(),
                'author': str(commit.author),
                'date': commit.committed_datetime.isoformat()
            })
        return commits

    def revert_last_commit(self) -> str:
        """Revert the last commit (safety feature)"""
        try:
            self.repo.git.revert('HEAD', no_edit=True)
            return "Reverted last commit"
        except GitCommandError as e:
            raise Exception(f"Git revert failed: {str(e)}")
