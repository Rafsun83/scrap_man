# RecycleRider landing page: static files served by nginx. Independent of the BhangariWala apps; it only shares
# the repo's lockfile. Build from the repo root:
#   docker build -f docker/recycle-rider/Dockerfile -t recycle-rider .
#   docker run -p 8082:8080 recycle-rider
FROM node:22-bookworm-slim AS build
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH CI=true
RUN corepack enable
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/recycle-rider/package.json apps/recycle-rider/
RUN pnpm install --frozen-lockfile --filter "@recycle-rider/landing" --ignore-scripts
COPY apps/recycle-rider apps/recycle-rider
# Optional settings (see apps/recycle-rider/.env.example); empty ones hide their part of the page.
ARG VITE_WAITLIST_URL=""
ARG VITE_CONTACT_EMAIL=""
ARG VITE_CONTACT_PHONE=""
ARG VITE_LINKEDIN_URL=""
ARG VITE_FACEBOOK_URL=""
ENV VITE_WAITLIST_URL=$VITE_WAITLIST_URL VITE_CONTACT_EMAIL=$VITE_CONTACT_EMAIL VITE_CONTACT_PHONE=$VITE_CONTACT_PHONE \
    VITE_LINKEDIN_URL=$VITE_LINKEDIN_URL VITE_FACEBOOK_URL=$VITE_FACEBOOK_URL
RUN pnpm --filter @recycle-rider/landing exec vite build

FROM nginx:1.27-alpine AS runtime
COPY docker/recycle-rider/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/recycle-rider/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --retries=5 CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
