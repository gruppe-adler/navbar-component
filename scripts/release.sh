#!/usr/bin/env bash
# Release helper. master only accepts pull requests, so a release takes two steps:
#
#   scripts/release.sh prepare <patch|minor|major|x.y.z>
#       bumps the version on a release/x.y.z branch and opens a PR for it
#   scripts/release.sh tag
#       once that PR is merged: tags master with its version, which runs the publish workflow
#
# The published version still has to be approved on npm afterwards (see README.md).
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

readonly MAIN=master
readonly PUBLISH_WORKFLOW=publish.yml

die() { echo "error: $*" >&2; exit 1; }
info() { echo "==> $*"; }

usage() {
  sed -n '2,9s/^# \{0,1\}//p' "$0"
  exit "${1:-0}"
}

require_tools() {
  local tool
  for tool in git gh node npm; do
    command -v "$tool" >/dev/null || die "$tool is not installed"
  done
  gh auth status >/dev/null 2>&1 || die "gh is not logged in (run: gh auth login)"
}

# switches to an up-to-date, clean master
sync_main() {
  [ -z "$(git status --porcelain)" ] || die "working tree is not clean"
  info "updating $MAIN"
  git switch --quiet "$MAIN"
  git pull --quiet --ff-only origin "$MAIN"
}

current_version() {
  node -p "require('./package.json').version"
}

is_version() {
  [[ "$1" =~ ^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]]
}

tag_exists() {
  git rev-parse --quiet --verify "refs/tags/$1" >/dev/null \
    || [ -n "$(git ls-remote --tags origin "refs/tags/$1")" ]
}

# prints the version a bump leads to
next_version() {
  local bump=$1 current major minor patch
  current=$(current_version)
  is_version "$current" || die "package.json version $current is not x.y.z"
  IFS=. read -r major minor patch <<<"$current"
  case $bump in
    patch) echo "$major.$minor.$((patch + 1))" ;;
    minor) echo "$major.$((minor + 1)).0" ;;
    major) echo "$((major + 1)).0.0" ;;
    *)
      # only plain x.y.z tags trigger the publish workflow, so no pre-releases
      is_version "$bump" || die "expected patch, minor, major or a version like 1.2.3, got: $bump"
      echo "$bump"
      ;;
  esac
}

cmd_prepare() {
  [ $# -eq 1 ] || usage 1
  require_tools
  sync_main

  local version branch
  version=$(next_version "$1")
  branch="release/$version"

  [ "$version" != "$(current_version)" ] || die "package.json is already at $version"
  ! tag_exists "$version" || die "tag $version already exists"
  ! git rev-parse --quiet --verify "refs/heads/$branch" >/dev/null || die "branch $branch already exists locally"
  [ -z "$(git ls-remote --heads origin "$branch")" ] || die "branch $branch already exists on origin"

  info "bumping $(current_version) -> $version on $branch"
  git switch --quiet --create "$branch"
  npm version "$version" --no-git-tag-version >/dev/null
  git commit --quiet --message "$version" -- package.json package-lock.json
  git push --quiet --set-upstream origin "$branch"

  info "opening the release PR"
  gh pr create --base "$MAIN" --head "$branch" --title "$version" --body ""

  echo
  echo "Once the PR is merged, run: $0 tag"
}

cmd_tag() {
  [ $# -eq 0 ] || usage 1
  require_tools
  sync_main

  local version
  version=$(current_version)
  is_version "$version" || die "package.json version $version is not x.y.z"
  ! tag_exists "$version" || die "$version is already tagged: merge the release PR first (or run: $0 prepare ...)"

  info "tagging $(git log -1 --format='%h %s') as $version"
  git tag "$version"
  git push --quiet origin "refs/tags/$version"

  # the tag push starts the publish workflow; wait for its run to show up, then follow it
  info "waiting for the publish workflow"
  local run_id="" attempt
  for attempt in $(seq 1 12); do
    run_id=$(gh run list --workflow "$PUBLISH_WORKFLOW" --branch "$version" --limit 1 --json databaseId --jq '.[0].databaseId // empty')
    [ -n "$run_id" ] && break
    sleep 5
  done

  if [ -z "$run_id" ]; then
    echo "The publish run did not show up yet: check the Actions tab of the repository."
  elif ! gh run watch "$run_id" --exit-status; then
    die "the publish workflow failed: gh run view $run_id --log-failed"
  fi

  local name
  name=$(node -p "require('./package.json').name")
  echo
  echo "$version is staged on npm. Approve it with 2FA under \"Staged Packages\" on npmjs.com, or with:"
  echo "  npm stage list $name"
  echo "  npm stage approve <stage-id>"
}

case "${1:-}" in
  prepare) shift; cmd_prepare "$@" ;;
  tag) shift; cmd_tag "$@" ;;
  -h | --help | help) usage ;;
  *) usage 1 ;;
esac
