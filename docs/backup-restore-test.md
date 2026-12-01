# Backup restore test (the owner runs it, from Windows PowerShell)

Why: a backup nobody has restored is an assumption. This proves the whole
database can be taken out of Railway and put back into a working database,
which is what a disaster needs. About 30 minutes. Nothing here changes the
live database: `pg_dump` only reads it.

Written 2026-12-01. The commands were rehearsed on a local PostgreSQL 16
(dump, restore, counts matching); the Railway clicks were not, because a
cloud session cannot reach Railway or its documentation.

## Do not press Restore on the live database

Railway's Postgres service has a Backups tab. Check that backups are switched
on and that there are recent ones, and stop there. Whether its Restore button
replaces the live data in place could not be read from here, so it is not part
of this test.

## 1. Two numbers from Railway

1. Open the project with the database, then the **Postgres** service,
   **Settings**: note the version in the image name (for example `:16`).
2. In the same project: **+ New**, **Database**, **PostgreSQL**. Name it
   `restore-test`. Note its version the same way.
3. In each of the two, **Variables** has `DATABASE_PUBLIC_URL`. You will paste
   them in step 3. Never into a chat.

## 2. The PostgreSQL command line tools

From postgresql.org, Download, Windows, the installer. Pick the HIGHER of the
two version numbers from step 1 (newer tools read older databases, not the
other way round), and in the component list tick only **Command Line Tools**.

## 3. Copy, restore, compare

```powershell
$pg = "C:\Program Files\PostgreSQL\16\bin"   # the version you installed
New-Item -ItemType Directory -Force $HOME\trimio-restore-test | Out-Null
cd $HOME\trimio-restore-test
$live = Read-Host "Live DATABASE_PUBLIC_URL"
$test = Read-Host "restore-test DATABASE_PUBLIC_URL"

& "$pg\pg_dump.exe" --format=custom --no-owner --no-privileges --file trimio-backup.dump $live
& "$pg\pg_restore.exe" --no-owner --no-privileges --dbname $test trimio-backup.dump

$q = "select (select count(*) from users) as users, (select count(*) from subscriptions) as subscriptions, (select count(*) from information_schema.tables where table_schema = 'public') as tables"
& "$pg\psql.exe" $live -c $q
& "$pg\psql.exe" $test -c $q
```

`Read-Host` keeps the two addresses out of PowerShell's history. The folder is
outside the repository, so the dump can never be committed.

PASSED when the two count lines match (live may be one or two higher if
somebody signed up in the minute between). A `pg_restore` error, or a count of
0 in the restore-test line, is a FAIL: send the error text, not the addresses.

## 4. Clean up, both steps

1. `Remove-Item $HOME\trimio-restore-test\trimio-backup.dump`. It holds every
   user's email and data.
2. In Railway: `restore-test`, **Settings**, delete the service. It costs money
   while it exists.
