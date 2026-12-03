#!/bin/bash

# Replace this with your GitHub username
USERNAME="GeorgeT94"

for repo in $(gh repo list $USERNAME --limit 100 --json name --jq '.[].name')
do
  gh repo edit "$USERNAME/$repo" --visibility private --accept-visibility-change-consequences
done
