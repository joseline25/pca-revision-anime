#!/bin/sh
# Reconstruit les figures Anatomy (clair et sombre). Nécessite Node et le skill Anatomy (variable ANATOMY_SKILL).
set -e
cd "$(dirname "$0")"
for f in gke gcs lb vpn iam pubsub bdd metier technique calcul stockage reseaux migration run; do node $f/build.mjs; node $f/build.mjs --dark; done
