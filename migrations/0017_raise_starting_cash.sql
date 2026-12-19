-- One-time grant for every PaperStreet member registered when this migration runs.
-- Shift the performance baseline by the same amount so existing returns are preserved.
-- D1 records applied migrations, so this grant is not repeated on subsequent deploys.
UPDATE players
SET cash_cents = cash_cents + 900000,
    starting_cash_cents = starting_cash_cents + 900000;
