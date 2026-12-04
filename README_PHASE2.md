# روانلاین — توسعه فاز دوم

این بسته یک لایه توسعه برای پروژه پایه روانلاین است و APIهای اولیه رضایت، ممیزی، عضویت، کیف پول، ثبت‌نام رویداد، ارزیابی، مدرسه، باشگاه و چارچوب agent را اضافه می‌کند.

## ادغام
پوشه `apps/api/app` را روی مسیر مشابه در بسته پایه کپی کنید. سپس در `main.py` بسته پایه، مدل‌ها و router فاز دوم را وارد کنید؛ نمونه‌ی لازم در `phase2_integration.py` قرار دارد.

## APIهای افزوده
- `GET/POST /consents`
- `GET /membership/plans`, `POST /membership/subscribe`
- `GET /wallet`, `GET /wallet/ledger`, `POST /wallet/credit` (مدیر)
- `POST /events/{event_id}/registrations`
- `GET/POST /assessments`, `POST /assessments/{id}/responses`
- `GET/POST /school/courses`, `POST /school/courses/{id}/enroll`
- `GET/POST /club/groups`
- `POST /agent/tasks`, `POST /agent/tasks/{id}/approve`
- `POST /ai/chat` عمداً تا تنظیم provider و کنترل رضایت، پاسخ 503 می‌دهد.

## هشدار تولید
این فاز هنوز آماده‌ی استفاده عمومی نیست. پرداخت واقعی و webhook امضاشده، migrations با Alembic، MFA، rate limiting، RBAC/ABAC کامل، آزمون امنیت، پشتیبان‌گیری و بررسی حقوقی/حریم خصوصی باید پیش از انتشار تکمیل شوند. endpoint کیف پول صرفاً دفترکل اولیه است و جایگزین دفترکل دوبل و تطبیق مالی نیست. آزمون‌ها هیچ نمره‌گذاری یا تشخیصی انجام نمی‌دهند؛ ابزارهای روان‌سنجی باید دارای مجوز و راهنمای معتبر باشند. اطلاعات بالینی، کودک و زوجین را تا طراحی مجزای دسترسی و رضایت در این مدل‌ها ذخیره نکنید.
