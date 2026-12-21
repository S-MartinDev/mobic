<!-- written: Claude (an AI), from the OCR H446 specification -->

# Databases

## Flat file and relational databases
- **Flat file:** one table. Simple, but repeats data (redundancy), so it wastes space and causes inconsistencies when data changes.
- **Relational:** several linked tables, reducing duplication and keeping data consistent, and allowing complex queries.

Terms: **field** (column), **record** (row), **table**.
- **Primary key:** uniquely identifies each record in a table.
- **Foreign key:** a field that is the primary key of another table, which creates the link.
- **Secondary key:** a field indexed to speed up searches that are not on the primary key.
- **Index:** a lookup structure that lets the database find records quickly without scanning the whole table. Searching is faster, but adding or changing records is slower and the index uses space.

## Entity-relationship diagrams
Show entities and the relationships between them: **one-to-one (1:1)**, **one-to-many (1:M)** and **many-to-many (M:M)**. A many-to-many relationship is resolved by adding a **link table** that holds the keys of both.

## Normalisation
A process that organises data to remove redundancy.
- **1NF:** no repeating groups, each field holds a single (atomic) value, and there is a primary key.
- **2NF:** in 1NF and **no partial dependencies** (every non-key field depends on the *whole* primary key). Only matters with composite keys.
- **3NF:** in 2NF and **no non-key field depends on another non-key field** (no transitive dependencies).
Benefits: less duplicated data, easier updates, fewer anomalies.

## Referential integrity
Every foreign key must match an existing primary key. This stops "orphan" records (for example an order for a customer that does not exist) and is enforced by the database when records are added or deleted.

## SQL
SQL is the standard language for relational databases.
```
SELECT name, mark FROM Student WHERE mark >= 50 ORDER BY mark DESC;
INSERT INTO Student (name, mark) VALUES ('Sam', 72);
UPDATE Student SET mark = 80 WHERE name = 'Sam';
DELETE FROM Student WHERE mark < 10;
SELECT s.name, c.title FROM Student s INNER JOIN Course c ON s.courseID = c.ID;
```
Know `SELECT ... FROM ... WHERE`, `ORDER BY`, `INSERT INTO`, `UPDATE ... SET`, `DELETE FROM`, `JOIN`, and the Boolean operators AND, OR and NOT.

## Capturing, selecting and exchanging data
- **Capturing:** forms, OCR, OMR, sensors.
- **Selecting:** queries (Query by Example, SQL) using criteria, sorting and Boolean logic.
- **Managing:** adding, editing, deleting and calculating.
- **Exchanging:** electronic (memory stick, email) or paper; formats such as **CSV** and **JSON**.

## Transaction processing and ACID
A **transaction** is a set of operations that must all succeed or none (a bank transfer). Problems include lost updates when two users change the same record.
- **Atomicity:** all or nothing.
- **Consistency:** the database moves from one valid state to another.
- **Isolation:** concurrent transactions do not interfere.
- **Durability:** once committed, the result survives a crash.
**Record locking** stops others editing a record while it is in use, which prevents overwriting, but can cause delays and **deadlock**. **Redundancy** (copies of data) helps recovery.
