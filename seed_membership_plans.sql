-- Amounts are stored in IRR (rial). 1 toman = 10 rial. Plans are six months.
INSERT INTO membership_plans (code, title, duration_days, price_minor, currency, active)
VALUES
 ('client_6m', 'عضویت شش‌ماهه مراجع', 180, 10000000, 'IRR', TRUE),
 ('therapist_6m', 'عضویت شش‌ماهه درمانگر', 180, 30000000, 'IRR', TRUE)
ON CONFLICT (code) DO UPDATE SET title=EXCLUDED.title, duration_days=EXCLUDED.duration_days, price_minor=EXCLUDED.price_minor, currency=EXCLUDED.currency, active=EXCLUDED.active;
