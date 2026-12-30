"""
Incremental Vedic Astrology PDF Knowledge Base Indexer for Silent RAG.
Skips already-indexed unchanged PDFs in milliseconds and ONLY extracts newly added
or modified PDFs from frontend1/pdf into backend/rag/vedic_knowledge_index.json.
"""
import os
import re
import sys
import json
from pypdf import PdfReader

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

PDF_DIR = r"D:\Astro Consult-Vedic Astrology\Astrology - run\frontend1\pdf"
OUT_PATH = r"D:\Astro Consult-Vedic Astrology\Astrology - run\backend\rag\vedic_knowledge_index.json"

SKIP_PATTERNS = [
    "- Copy", "(2)", "Astrological-Matrix-Report", "Vedic Astrology App", "वैदिक ज्योतिष ऐप"
]

CHUNK_SIZE = 750
CHUNK_OVERLAP = 120
MAX_CHUNKS_PER_BOOK = 180


def clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def extract_chunks_from_pdf(filepath: str, filename: str):
    chunks = []
    try:
        reader = PdfReader(filepath)
        total_pages = len(reader.pages)
        buffer = ""
        for idx, page in enumerate(reader.pages):
            if len(chunks) >= MAX_CHUNKS_PER_BOOK:
                break
            try:
                txt = clean_text(page.extract_text() or "")
            except Exception:
                continue
            if len(txt) < 60:
                continue
            buffer += " " + txt
            while len(buffer) >= CHUNK_SIZE and len(chunks) < MAX_CHUNKS_PER_BOOK:
                piece = buffer[:CHUNK_SIZE].strip()
                chunks.append({
                    "id": f"{filename[:28]}_p{idx+1}_{len(chunks)}",
                    "source": filename,
                    "text": piece
                })
                buffer = buffer[CHUNK_SIZE - CHUNK_OVERLAP:]
        if len(buffer.strip()) >= 120 and len(chunks) < MAX_CHUNKS_PER_BOOK:
            chunks.append({
                "id": f"{filename[:28]}_end_{len(chunks)}",
                "source": filename,
                "text": buffer.strip()[:CHUNK_SIZE]
            })
        print(f"Indexed {len(chunks):3d} chunks ({total_pages:4d} pages) <- {filename}")
    except Exception as e:
        print(f"Skipped {filename}: {e}")
    return chunks


def main():
    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)

    # Load existing index for incremental caching
    prev_manifest = {}
    prev_chunks_by_source = {}
    if os.path.exists(OUT_PATH):
        try:
            with open(OUT_PATH, "r", encoding="utf-8") as f:
                old_data = json.load(f)
            prev_manifest = old_data.get("indexed_files", {})
            for ch in old_data.get("chunks", []):
                src = ch.get("source")
                if src:
                    prev_chunks_by_source.setdefault(src, []).append(ch)
        except Exception:
            prev_manifest = {}
            prev_chunks_by_source = {}

    all_chunks = []
    new_manifest = {}
    cached_count = 0
    newly_indexed = 0

    for root, _, files in os.walk(PDF_DIR):
        for fname in sorted(files):
            if not fname.lower().endswith(".pdf"):
                continue
            if any(pat.lower() in fname.lower() for pat in SKIP_PATTERNS):
                continue
            fpath = os.path.join(root, fname)
            try:
                st = os.stat(fpath)
                sig = {"size": st.st_size, "mtime": int(st.st_mtime)}
            except Exception:
                continue

            if fname in prev_manifest and prev_manifest[fname] == sig:
                reused = prev_chunks_by_source.get(fname, [])
                all_chunks.extend(reused)
                new_manifest[fname] = sig
                cached_count += 1
            else:
                extracted = extract_chunks_from_pdf(fpath, fname)
                all_chunks.extend(extracted)
                new_manifest[fname] = sig
                newly_indexed += 1

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(
            {
                "total_chunks": len(all_chunks),
                "indexed_files": new_manifest,
                "chunks": all_chunks
            },
            f,
            ensure_ascii=False
        )
    print(f"\nDONE! Total: {len(all_chunks)} chunks (Cached PDFs: {cached_count}, Newly Indexed: {newly_indexed})")


if __name__ == "__main__":
    main()
