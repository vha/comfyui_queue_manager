## Local Notes

Machine-specific setup belongs in `AGENTS.local.md`. That file is gitignored and can include local service names, absolute paths, private reference checkouts, or personal workflow notes.

## ComfyUI Frontends

Treat ComfyUI node UI work as targeting two frontends: LiteGraph v1 canvas nodes and Vue Nodes 2.0. DOM widgets, sizing, redraws, and node metadata can behave differently between them, so verify frontend node changes in both modes when touching visible node UI.

