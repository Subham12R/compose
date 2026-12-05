#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
docker compose up --build --detach --wait
port=$(docker compose port web 3000)
curl --fail --silent --show-error --retry 10 --retry-all-errors --retry-delay 2 --output /dev/null "http://$port/api/sponsors"
