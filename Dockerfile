FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    HOST=0.0.0.0 \
    PORT=4173 \
    AUTH_DEV_MODE=0 \
    YANSHIXIANG_DATA_DIR=/data

WORKDIR /app

RUN addgroup --system yanshixiang \
    && adduser --system --ingroup yanshixiang --home /app yanshixiang \
    && mkdir -p /data \
    && chown -R yanshixiang:yanshixiang /data

COPY --chown=yanshixiang:yanshixiang tools/serve_site.py /app/tools/serve_site.py
COPY --chown=yanshixiang:yanshixiang 燕食乡网站 /app/燕食乡网站

USER yanshixiang

EXPOSE 4173

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:4173/api/health', timeout=3)"

CMD ["python", "tools/serve_site.py"]
