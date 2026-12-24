#!/usr/bin/env bash
# PostToolUse hook for Claude Code and Codex: keep pnpm-lock.yaml in sync with
# the two files CI's frozen install compares it with.
# Claude names the edited file in tool_input.file_path. Codex sends a patch in
# tool_input.command, with paths relative to the payload's cwd.
set -euo pipefail

input=$(cat)
base=$(printf '%s' "$input" | jq -r '.cwd // "."')
files=$(printf '%s' "$input" | jq -r '.tool_input | .file_path //
  (.command // "" | split("\n")[] | capture("^\\*\\*\\* (Add|Update) File: (?<path>.+)").path)')

while IFS= read -r file; do
  case "$file" in
    */package.json|package.json|*/pnpm-workspace.yaml|pnpm-workspace.yaml)
      # The edited file's own directory, so an edit in a worktree updates that
      # worktree's lockfile rather than the main checkout's.
      cd "$base"
      cd "$(dirname "$file")"
      echo "$(basename "$file") edited - refreshing pnpm-lock.yaml" >&2
      # Exit 2 is the only code whose stderr reaches the agent.
      pnpm install --lockfile-only --ignore-scripts >&2 || exit 2
      echo "pnpm-lock.yaml synced" >&2
      ;;
  esac
done <<< "$files"
