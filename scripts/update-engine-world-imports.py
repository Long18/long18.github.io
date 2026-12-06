#!/usr/bin/env python3
"""
Update engine-world imports to use @long18/engine-world/* subpath exports
and @long18/engine-core/* subpath exports instead of relative paths.
"""

import os
import re
from pathlib import Path

ROOT = Path(r"C:\Users\William\Desktop\Projects\long18.github.io\packages\engine-world\src")

# Files that are exported from subpath indexes
SUBPATH_EXPORTS = {
    # actors
    "actor-props": "actors",
    "actor-types": "actors",
    "measure-anchors": "actors",
    "read-layout": "actors",
    # camera - each has its own subpath
    "camera-shot": "camera-shot",
    "camera-path": "camera-path",
    "camera-rig": "camera-rig",
    "default-shots": "default-shots",
    # effects
    "point-pool": "effects",
    "sprite-textures": "effects",
    # loader-game
    "camera-ray": "loader-game",
    # props
    "coin-mesh-params": "props",
    "dispose-tree": "props",
    "zero-human-hand": "props",
    "zero-video-plane": "props",
    # sets (only what sets/index.ts exports)
    "set-host": "sets",
    "world-set": "sets",
    # zero
    "zero-assets": "zero",
    "zero-ktx2": "zero",
    "zero-rig": "zero",
    "zero-skin": "zero",
    "zero-hand-ripple": "zero",
    "zero-radial-pull": "zero",
    "zero-grade": "zero",
    "zero-dual-radial": "zero",
    "zero-text-canvas": "zero",
    "zero-text-lines": "zero",
    "zero-text-shader": "zero",
    "zero-text-specs": "zero",
    "zero-text-tiers": "zero",
    "zero-texts": "zero",
}

# Files only exported from main index (not from subpath indexes)
MAIN_INDEX_EXPORTS = {
    "ground-texture",
    "screen-to-ground",
    "warm-gpu",
    "world-lights",
    "world-layer",
    "display-font",
    "world-set",     # also in sets
}

# Files in sets subfolders that are NOT exported from sets/index.ts
# These should remain as relative imports
SETS_SUBFOLDER_FILES = {
    "explore": [
        "explore-building-geometry",
        "explore-building",
        "explore-district-plan",
        "explore-districts-mesh",
        "explore-geometry",
        "explore-instances",
        "explore-landmarks",
        "explore-map-data",
        "explore-map-materials",
        "explore-map-mesh",
        "explore-map-uv",
        "explore-media-url",
        "explore-milestone",
        "explore-palette",
        "explore-pan-bridge",
        "explore-part",
        "explore-pin-override",
        "explore-pin-project",
        "explore-pin-scale",
        "explore-rng",
        "explore-road-curve",
        "explore-road-ends",
        "explore-road-mesh",
        "explore-scatter",
        "explore-set",
        "explore-shape",
        "explore-sign-goal",
        "explore-sign-lod",
        "explore-terrain",
        "explore-texture-cache",
        "explore-time-road-layout",
        "explore-town",
    ],
    "player": [
        "player-coins",
        "player-garden",
        "player-hands",
        "player-petal-shader",
        "player-petals",
        "player-portal",
        "player-set",
    ],
    "press-start": [
        "press-start-set",
    ],
    "shipped": [
        "shipped-gate",
        "shipped-glass",
        "shipped-set",
        "shipped-shards",
    ],
    "stack": [
        "stack-burn-shader",
        "stack-certificates",
        "stack-clip-shader",
        "stack-clippings",
        "stack-coin-mesh",
        "stack-dust",
        "stack-embers",
        "stack-money",
        "stack-set",
        "stack-shred-shader",
        "stack-tunnel-shader",
        "stack-tunnel",
    ],
    "timeline": [
        "timeline-clouds",
        "timeline-set",
        "timeline-sheet",
    ],
}

# Root src imports that should be converted to @long18/* path mappings
ROOT_SRC_IMPORTS = {
    "content": "@long18/content",
    "styles": "@long18/styles",
    "i18n": "@long18/i18n",
    "stages": "@long18/stages",
}

# Entry point files that should keep relative imports for their subfolder files
# These files are the package.json exports entry points
ENTRY_POINT_FILES = {
    "actors.ts": "actors",
    "camera.ts": "camera",
    "zero.ts": "zero",
    "sets.ts": "sets",
    "props.ts": "props",
    "effects.ts": "effects",
    "loader-game.ts": "loader-game",
    "ground-texture.ts": "ground-texture",
    "screen-to-ground.ts": "screen-to-ground",
    "display-font.ts": "display-font",
    "default-shots.ts": "default-shots",
    "camera-rig.ts": "camera-rig",
    "camera-path.ts": "camera-path",
    "camera-shot.ts": "camera-shot",
    "warm-gpu.ts": "warm-gpu",
    "world-layer.ts": "world-layer",
    "world-lights.ts": "world-lights",
    "world-set.ts": "world-set",
    "index.ts": "index",  # Main package entry point
}

def get_subpath_for_import(import_path: str, current_file: Path) -> str | None:
    """Determine the subpath export for a given import path."""
    # Check if import starts with ../ (parent folder) - these should be converted to package imports
    is_parent_import = import_path.startswith("../")

    # Remove ./ or ../ prefix
    clean_path = import_path.lstrip("./")
    # Also remove ../ prefix
    while clean_path.startswith("../"):
        clean_path = clean_path[3:]

    # Check if current file is an entry point that should keep relative imports for its subfolder
    current_file_name = current_file.name
    if current_file_name in ENTRY_POINT_FILES:
        entry_subfolder = ENTRY_POINT_FILES[current_file_name]
        # If importing from the same subfolder, keep as relative
        if clean_path.startswith(f"{entry_subfolder}/") or clean_path == entry_subfolder:
            return None  # Keep as relative
        # For index.ts (main entry point), keep all local imports as relative
        if current_file_name == "index.ts":
            # All local files (not starting with @long18/ or three) should remain relative
            if not clean_path.startswith("@long18/") and not clean_path.startswith("three"):
                return None  # Keep as relative
        # Also check if the base name is a file in the same subfolder
        base_name = clean_path.split("/")[-1]
        # For entry points like camera.ts, the sibling files (camera-shot, camera-path, etc.)
        # should remain as relative imports
        if current_file_name == "camera.ts" and base_name in ["camera-shot", "camera-path", "camera-rig", "default-shots"]:
            return None
        if current_file_name == "actors.ts" and base_name in ["actor-props", "actor-types", "build-jelly-person", "ink-shell", "jelly-kit", "jelly-person", "joint-pose", "measure-anchors", "read-layout", "walk-phase"]:
            return None
        if current_file_name == "effects.ts" and base_name in ["point-pool", "sprite-textures"]:
            return None
        if current_file_name == "loader-game.ts" and base_name in ["camera-ray"]:
            return None
        if current_file_name == "props.ts" and base_name in ["coin-mesh-params", "dispose-tree", "zero-human-hand", "zero-video-plane"]:
            return None
        if current_file_name == "sets.ts" and base_name in ["set-host", "world-set"]:
            return None
        if current_file_name == "zero.ts" and base_name in ["zero-assets", "zero-ktx2", "zero-rig", "zero-skin", "zero-hand-ripple", "zero-radial-pull", "zero-grade", "zero-dual-radial", "zero-text-canvas", "zero-text-lines", "zero-text-shader", "zero-text-specs", "zero-text-tiers", "zero-texts"]:
            return None

    # Also keep relative imports for sibling files in the same folder as entry points
    # e.g., camera-path.ts importing from ./camera-shot
    # But NOT for parent folder imports (../)
    current_file_parent = current_file.parent.name
    if current_file_parent in ["camera", "actors", "effects", "loader-game", "props", "sets", "zero"] and not is_parent_import:
        # Check if this is a sibling import (same folder, starts with ./ or no prefix)
        if clean_path.startswith("./") or ("/" not in clean_path and not clean_path.startswith("..")):
            base_name = clean_path.lstrip("./").split("/")[-1]
            # These are sibling files in the same folder, keep as relative
            sibling_files = {
                "camera": ["camera-shot", "camera-path", "camera-rig", "default-shots"],
                "actors": ["actor-props", "actor-types", "build-jelly-person", "ink-shell", "jelly-kit", "jelly-person", "joint-pose", "measure-anchors", "read-layout", "walk-phase"],
                "effects": ["point-pool", "sprite-textures"],
                "loader-game": ["camera-ray"],
                "props": ["coin-mesh-params", "dispose-tree", "zero-human-hand", "zero-video-plane"],
                "sets": ["set-host", "world-set"],
                "zero": ["zero-assets", "zero-ktx2", "zero-rig", "zero-skin", "zero-hand-ripple", "zero-radial-pull", "zero-grade", "zero-dual-radial", "zero-text-canvas", "zero-text-lines", "zero-text-shader", "zero-text-specs", "zero-text-tiers", "zero-texts"],
            }
            if current_file_parent in sibling_files and base_name in sibling_files[current_file_parent]:
                return None  # Keep as relative

    # Check if it's a root src import (should be converted to @long18/* path mapping)
    for root_import, mapping in ROOT_SRC_IMPORTS.items():
        if clean_path.startswith(root_import + "/"):
            # Convert to path mapping
            rest = clean_path[len(root_import) + 1:]
            return mapping + "/" + rest

    # Check if it's a sets subfolder file (should remain relative)
    for subfolder, files in SETS_SUBFOLDER_FILES.items():
        for file in files:
            if clean_path.startswith(f"sets/{subfolder}/{file}") or clean_path == f"sets/{subfolder}/{file}":
                return None  # Keep as relative

    # Extract the base filename (without extension)
    base_name = clean_path.split("/")[-1]

    # Check SUBPATH_EXPORTS
    if base_name in SUBPATH_EXPORTS:
        return SUBPATH_EXPORTS[base_name]

    # Check MAIN_INDEX_EXPORTS
    if base_name in MAIN_INDEX_EXPORTS:
        return "."  # Main package entry point

    return None


def update_imports_in_file(file_path: Path) -> bool:
    """Update imports in a single file. Returns True if changed."""
    content = file_path.read_text(encoding="utf-8")
    original_content = content

    # Pattern to match import statements
    # import ... from '...'
    # import ... from "..."
    import_pattern = re.compile(r"(import\s+(?:{[^}]*}|\*\s+as\s+\w+|\w+)\s+from\s+)(['\"])([^'\"]+)(['\"])")

    def replace_import(match):
        prefix = match.group(1)
        quote = match.group(2)
        import_path = match.group(3)
        end_quote = match.group(4)

        # Skip if already a package import
        if import_path.startswith("@long18/") or import_path.startswith("three") or import_path.startswith(".") == False:
            return match.group(0)

        subpath = get_subpath_for_import(import_path, file_path)
        if subpath is None:
            return match.group(0)  # Keep as relative

        if subpath == ".":
            new_path = "@long18/engine-world"
        elif subpath.startswith("@long18/"):
            new_path = subpath  # Already a full path mapping
        else:
            new_path = f"@long18/engine-world/{subpath}"

        return f"{prefix}{quote}{new_path}{end_quote}"

    content = import_pattern.sub(replace_import, content)

    # Also handle type-only imports: import type ... from '...'
    type_import_pattern = re.compile(r"(import\s+type\s+(?:{[^}]*}|\w+)\s+from\s+)(['\"])([^'\"]+)(['\"])")

    def replace_type_import(match):
        prefix = match.group(1)
        quote = match.group(2)
        import_path = match.group(3)
        end_quote = match.group(4)

        if import_path.startswith("@long18/") or import_path.startswith("three") or import_path.startswith(".") == False:
            return match.group(0)

        subpath = get_subpath_for_import(import_path, file_path)
        if subpath is None:
            return match.group(0)

        if subpath == ".":
            new_path = "@long18/engine-world"
        elif subpath.startswith("@long18/"):
            new_path = subpath  # Already a full path mapping
        else:
            new_path = f"@long18/engine-world/{subpath}"

        return f"{prefix}{quote}{new_path}{end_quote}"

    content = type_import_pattern.sub(replace_type_import, content)

    # Also handle export ... from '...' statements
    export_from_pattern = re.compile(r"(export\s+(?:\*\s+from\s+|{[^}]*}\s+from\s+|type\s+{[^}]*}\s+from\s+))(['\"])([^'\"]+)(['\"])")

    def replace_export_from(match):
        prefix = match.group(1)
        quote = match.group(2)
        import_path = match.group(3)
        end_quote = match.group(4)

        if import_path.startswith("@long18/") or import_path.startswith("three") or import_path.startswith(".") == False:
            return match.group(0)

        subpath = get_subpath_for_import(import_path, file_path)
        if subpath is None:
            return match.group(0)

        if subpath == ".":
            new_path = "@long18/engine-world"
        elif subpath.startswith("@long18/"):
            new_path = subpath  # Already a full path mapping
        else:
            new_path = f"@long18/engine-world/{subpath}"

        return f"{prefix}{quote}{new_path}{end_quote}"

    content = export_from_pattern.sub(replace_export_from, content)

    if content != original_content:
        file_path.write_text(content, encoding="utf-8")
        return True

    return False


def main():
    changed_files = []

    for file_path in ROOT.rglob("*.ts"):
        if update_imports_in_file(file_path):
            changed_files.append(file_path.relative_to(ROOT.parent.parent))

    print(f"Changed {len(changed_files)} files:")
    for f in changed_files:
        print(f"  {f}")


if __name__ == "__main__":
    main()
