#!/bin/bash
    echo "===================================="
    echo " Cloudflare PostgreSQL TCP Tunnel "
    echo "===================================="
    echo "Starting Postgres tunnel → postgres.4mindia.com"

    cloudflared access tcp   --hostname pg-gramunnati.4mindia.com   --url localhost:5433