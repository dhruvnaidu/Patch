import urllib.request
import os

urls = {
    "settings.html": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1Mjc1OGE0YmEyMTIwODhlYmNiMTNkMGMxZjZjEgsSBxCl0KquihEYAZIBIwoKcHJvamVjdF9pZBIVQhM0OTg4OTk1MjM5MjU5MTg0NTMx&filename=&opi=89354086",
    "gameplay_advanced.html": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2VmMzVhNTJlM2IwNTRkYTQ5NDNmMmNkN2U4NjM3NWU3EgsSBxCl0KquihEYAZIBIwoKcHJvamVjdF9pZBIVQhM0OTg4OTk1MjM5MjU5MTg0NTMx&filename=&opi=89354086",
    "rewards.html": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1Mjc1OGEwMDgzN2YwOTEwNGNhZTc2MzZiMTBkEgsSBxCl0KquihEYAZIBIwoKcHJvamVjdF9pZBIVQhM0OTg4OTk1MjM5MjU5MTg0NTMx&filename=&opi=89354086",
    "gameplay.html": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1Mjc1OGE4MWQyOTEwOTI1YzM1MzRiMGY4NzFmEgsSBxCl0KquihEYAZIBIwoKcHJvamVjdF9pZBIVQhM0OTg4OTk1MjM5MjU5MTg0NTMx&filename=&opi=89354086",
    "main_menu_updated.html": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzQxMDY0NTI1OTRlYjQ0ODhhNDlhMmE5MDc4ZTg1ZDgzEgsSBxCl0KquihEYAZIBIwoKcHJvamVjdF9pZBIVQhM0OTg4OTk1MjM5MjU5MTg0NTMx&filename=&opi=89354086",
    "level_selection.html": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1Mjc1OGEzNjE5MmIwODE2Yzg2ZjVkMDZhZmJhEgsSBxCl0KquihEYAZIBIwoKcHJvamVjdF9pZBIVQhM0OTg4OTk1MjM5MjU5MTg0NTMx&filename=&opi=89354086",
    "progress_overview.html": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1Mjc1OGEyNjg3YmUwNzc5YjE5NWJiMDUxYmJhEgsSBxCl0KquihEYAZIBIwoKcHJvamVjdF9pZBIVQhM0OTg4OTk1MjM5MjU5MTg0NTMx&filename=&opi=89354086",
    "main_menu.html": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzAwMDY1Mjc1OGEwZmMxYjQwODlhZjVmZGMxM2Q3OGNiEgsSBxCl0KquihEYAZIBIwoKcHJvamVjdF9pZBIVQhM0OTg4OTk1MjM5MjU5MTg0NTMx&filename=&opi=89354086"
}

output_dir = "d:/AGENT/scratch"
os.makedirs(output_dir, exist_ok=True)

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
}

for name, url in urls.items():
    print(f"Downloading {name}...")
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req) as response:
            content = response.read().decode('utf-8')
            with open(os.path.join(output_dir, name), "w", encoding="utf-8") as f:
                f.write(content)
        print(f"Successfully downloaded {name}")
    except Exception as e:
        print(f"Failed to download {name}: {e}")
