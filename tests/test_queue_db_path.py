"""Verify that each ComfyUI launch can choose a private Queue Manager database."""

import threading

from src.comfyui_queue_manager import qm_db


def test_default_database_is_the_extension_database(monkeypatch):
    monkeypatch.delenv("COMFYUI_QUEUE_DB_PATH", raising=False)
    assert qm_db.get_db_path() == qm_db.DEFAULT_DB_PATH


def test_configured_database_creates_an_independent_queue(monkeypatch, tmp_path):
    for instance in ("dev", "worker"):
        db_path = tmp_path / instance / "queue.sqlite3"
        monkeypatch.setenv("COMFYUI_QUEUE_DB_PATH", str(db_path))
        monkeypatch.setattr(qm_db, "_local", threading.local())

        conn = qm_db.get_conn()
        try:
            qm_db.init_schema()
            assert db_path.is_file()
            assert qm_db.read_single("SELECT COUNT(*) FROM queue")[0] == 0
            qm_db.write_query("INSERT INTO queue (prompt_id) VALUES (?)", (instance,))
        finally:
            conn.close()
