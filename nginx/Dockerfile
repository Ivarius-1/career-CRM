FROM nginx:alpine

COPY --from=career-crm-frontend /frontend/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/nginx.conf