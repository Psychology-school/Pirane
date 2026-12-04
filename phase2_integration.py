# در apps/api/app/main.py بسته پایه این موارد را اضافه کنید:
# from . import phase2_models  # ثبت مدل‌ها در metadata
# from .phase2_routes import router as phase2_router
# app.include_router(phase2_router)
# نکته: import مدل‌ها باید قبل از Base.metadata.create_all انجام شود.
