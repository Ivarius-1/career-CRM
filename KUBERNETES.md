# Kubernetes Commands

## Start / Stop

```bash
minikube start --nodes 3
minikube stop
minikube node stop minikube-m02   # остановить конкретную ноду
minikube node start minikube-m02  # запустить ноду обратно
```

## Deploy

```bash
# загрузить локальный образ в minikube
minikube image load career-crm-app:latest
minikube image load career-crm-nginx:latest

# применить манифест
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/redis-deployment.yaml
kubectl apply -f k8s/postgres-deployment.yaml
kubectl apply -f k8s/app-deployment.yaml
kubectl apply -f k8s/nginx-deployment.yaml

# применить все манифесты сразу
kubectl apply -f k8s/

# перезапустить деплоймент (после обновления образа)
kubectl rollout restart deployment app
kubectl rollout restart deployment nginx
```

## Pods

```bash
# список подов
kubectl get pods

# список подов с нодами
kubectl get pods -o wide

# наблюдение в реальном времени
kubectl get pods -w

# логи пода
kubectl logs <pod-name>

# логи предыдущего запуска
kubectl logs <pod-name> --previous

# удалить под (kubernetes создаст новый)
kubectl delete pod <pod-name>
```

## Services

```bash
kubectl get services

# получить url сервиса
minikube service nginx --url

# пробросить порт локально
kubectl port-forward service/nginx 8080:80
```

## Debug

```bash
# детальная информация о поде
kubectl describe pod <pod-name>

# зайти внутрь контейнера
kubectl exec -it <pod-name> -- /bin/sh

# список нод
kubectl get nodes
```
