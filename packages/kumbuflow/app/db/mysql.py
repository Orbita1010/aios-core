"""MySQL connection helpers."""

from contextlib import contextmanager
from typing import Iterator

import mysql.connector
from mysql.connector import MySQLConnection
from mysql.connector.cursor import MySQLCursorDict

from app.core.config import settings


def create_mysql_connection() -> MySQLConnection:
    return mysql.connector.connect(
        host=settings.db_host,
        port=settings.db_port,
        user=settings.db_user,
        password=settings.db_password,
        database=settings.db_name,
        autocommit=False,
    )


@contextmanager
def mysql_connection() -> Iterator[MySQLConnection]:
    connection = create_mysql_connection()
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


@contextmanager
def mysql_cursor() -> Iterator[MySQLCursorDict]:
    with mysql_connection() as connection:
        cursor = connection.cursor(dictionary=True)
        try:
            yield cursor
        finally:
            cursor.close()


def ping_database() -> bool:
    try:
        connection = create_mysql_connection()
        connection.ping(reconnect=False, attempts=1, delay=0)
        connection.close()
        return True
    except Exception:
        return False
