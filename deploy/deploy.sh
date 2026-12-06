#!/usr/bin/env bash
# Builds the demo locally and publishes it on the VPS behind Caddy.
#   ./deploy/deploy.sh            -> https://asas.framecasts.com
# Needs the "framecast" host in ~/.ssh/config.
set -euo pipefail

APP=asas
HOST=${HOST:-asas.framecasts.com}
SERVER=${SERVER:-framecast}
REMOTE=/srv/apps/$APP

cd "$(dirname "$0")/.."

VITE_USE_MOCKS=true npm run build

ssh "$SERVER" "mkdir -p $REMOTE/build/site"
rsync -az --delete build/ "$SERVER:$REMOTE/build/site/"
rsync -az deploy/nginx.conf "$SERVER:$REMOTE/build/nginx.conf"
rsync -az deploy/Dockerfile.prebuilt "$SERVER:$REMOTE/build/Dockerfile"

ssh "$SERVER" bash -s <<REMOTE_SCRIPT
set -euo pipefail
# files copied from macOS can arrive owner-only; nginx runs as a non-root user
chmod -R a+rX $REMOTE/build
if [ ! -f $REMOTE/compose.yml ]; then
  sed 's/APP_NAME/$APP/g' /srv/apps/_template/compose.yml > $REMOTE/compose.yml
fi
/srv/apps/bin/app-deploy $APP
/srv/apps/bin/app-site $APP $HOST 8080
REMOTE_SCRIPT
