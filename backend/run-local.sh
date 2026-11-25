#!/usr/bin/env sh
set -eu
SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
ENV_FILE="$SCRIPT_DIR/../.env"
set -a
[ ! -f "$ENV_FILE" ] || . "$ENV_FILE"
set +a
cd "$SCRIPT_DIR"
./mvnw spring-boot:run
