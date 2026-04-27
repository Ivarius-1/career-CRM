Загрузить локальные образы в minikube

minikube image load career-crm-app:latest
minikube image load career-crm-nginx:latest

Добавить файлы конфигурации 

kubectl apply -f secrets.yaml
kubectl apply -f postgres-deployment.yaml
kubectl apply -f redis-deployment.yaml
kubectl apply -f app-deployment.yaml
kubectl apply -f nginx-deployment.yaml