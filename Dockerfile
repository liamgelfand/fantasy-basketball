# syntax=docker/dockerfile:1

# --- Build the web client ---
FROM node:20-slim AS web
WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

# --- Runtime: Python app + Node + Claude Code CLI (the Claude Agent SDK shells out to it) ---
FROM python:3.11-slim
ENV PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl ca-certificates gnupg git \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && npm install -g @anthropic-ai/claude-code \
    && apt-get purge -y gnupg && apt-get autoremove -y \
    && rm -rf /var/lib/apt/lists/* /root/.npm

WORKDIR /app
COPY requirements.txt ./
RUN pip install -r requirements.txt

COPY pyproject.toml ./
COPY fbb/ fbb/
COPY --from=web /web/dist web/dist

# Chats, notes and agent transcripts live in .fbb/: mount a volume there. Runs unprivileged.
RUN useradd --create-home --uid 1000 app && mkdir -p .fbb && chown -R app:app .fbb
USER app
VOLUME /app/.fbb

EXPOSE 8000
CMD ["python", "-m", "fbb", "serve", "--host", "0.0.0.0", "--no-browser"]
