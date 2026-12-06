#!/usr/bin/env python3
import re
import os

ROOT = r"C:\Users\William\Desktop\Projects\long18.github.io\packages\engine-world\src"

def update_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    original = content

    # Replace relative imports from engine-core
    content = re.sub(r'from\s+[\'"]\.\./\.\./\.\./engine/core/([^\'"]+)[\'"]', r'from "@long18/engine-core/\1"', content)
    content = re.sub(r'from\s+[\'"]\.\./\.\./core/([^\'"]+)[\'"]', r'from "@long18/engine-core/\1"', content)
    content = re.sub(r'import\s+\{([^}]+)\}\s+from\s+[\'"]\.\./\.\./\.\./engine/core/([^\'"]+)[\'"]', r'import {\1} from "@long18/engine-core/\2"', content)
    content = re.sub(r'import\s+\{([^}]+)\}\s+from\s+[\'"]\.\./\.\./core/([^\'"]+)[\'"]', r'import {\1} from "@long18/engine-core/\2"', content)

    # Replace relative imports from engine-world sets/actors
    content = re.sub(r'from\s+[\'"]\.\./\.\./\.\./engine/world/sets/([^\'"]+)[\'"]', r'from "@long18/engine-world/sets/\1"', content)
    content = re.sub(r'from\s+[\'"]\.\./\.\./\.\./engine/world/actors/([^\'"]+)[\'"]', r'from "@long18/engine-world/actors/\1"', content)

    # Replace relative imports within package
    content = re.sub(r'from\s+[\'"]\.\./\.\./sets/([^\'"]+)[\'"]', r'from "@long18/engine-world/sets/\1"', content)
    content = re.sub(r'from\s+[\'"]\.\./\.\./actors/([^\'"]+)[\'"]', r'from "@long18/engine-world/actors/\1"', content)
    content = re.sub(r'from\s+[\'"]\.\./sets/([^\'"]+)[\'"]', r'from "@long18/engine-world/sets/\1"', content)
    content = re.sub(r'from\s+[\'"]\.\./actors/([^\'"]+)[\'"]', r'from "@long18/engine-world/actors/\1"', content)

    return content, content != original

def main():
    count = 0
    for root, dirs, files in os.walk(ROOT):
        for file in files:
            if file.endswith('.ts'):
                filepath = os.path.join(root, file)
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()

                new_content, changed = update_file(filepath)
                if changed:
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(new_content)
                    print(f"Updated: {filepath}")
                    count += 1

    print(f"Total files updated: {count}")

if __name__ == '__main__':
    main()