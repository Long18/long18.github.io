#!/usr/bin/env python3
import re
import os

ROOT = r"C:\Users\William\Desktop\Projects\long18.github.io\packages\engine-world\src"

patterns = [
    r'\.\./\.\./sets',
    r'\.\./\.\./actors',
    r'\.\./sets',
    r'\.\./actors',
]

for root, dirs, files in os.walk(ROOT):
    for file in files:
        if file.endswith('.ts'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()

            for pattern in patterns:
                matches = re.findall(rf'from\s+[\'"]{re.escape(pattern)}[^\'"]*[\'"]', content)
                if matches:
                    print(f"{filepath}: {matches}")