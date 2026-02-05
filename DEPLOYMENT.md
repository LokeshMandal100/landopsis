# Landopsis Deployment Guide

## Deployment Architecture

### Local Development
- Docker Compose (9 services + infrastructure)
- PostgreSQL, Redis, RabbitMQ in containers

### Production (AWS/Kubernetes)
- Kubernetes clusters (EKS)
- RDS PostgreSQL
- ElastiCache Redis
- MQ service for RabbitMQ (or self-managed)
- Application Load Balancer (ALB)

---

## 1. Docker Deployment (Local/Staging)

### Build Docker Images

```bash
# Build all services
docker-compose -f infra/docker/docker-compose.yml build

# Build specific service
docker build -f infra/docker/Dockerfile -t landopsis:auth-service services/auth-service
```

### Run All Services

```bash
# Start services
docker-compose -f infra/docker/docker-compose.yml up -d

# Verify services are running
docker-compose -f infra/docker/docker-compose.yml ps

# View logs
docker-compose -f infra/docker/docker-compose.yml logs -f

# Stop services
docker-compose -f infra/docker/docker-compose.yml down

# Clean up (remove volumes)
docker-compose -f infra/docker/docker-compose.yml down -v
```

### Environment Configuration

Create `.env` file from template:

```bash
cp infra/docker/.env.example infra/docker/.env
# Edit .env with your values
```

Key variables:
```bash
NODE_ENV=production
DB_HOST=postgres
DB_PORT=5432
DB_NAME=landopsis
DB_USER=postgres
DB_PASSWORD=<strong-password>
JWT_SECRET=<generate-random-secret>
ENCRYPTION_KEY=<generate-random-key>
```

---

## 2. Kubernetes Deployment (AWS EKS)

### Prerequisites

```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure AWS credentials
aws configure

# Install kubectl
curl -o kubectl https://amazon-eks.s3.us-west-2.amazonaws.com/1.27.0/2023-02-14/bin/linux/amd64/kubectl
chmod +x ./kubectl
sudo mv ./kubectl /usr/local/bin

# Install Helm
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
```

### Create EKS Cluster

```bash
# Create cluster (takes ~10 minutes)
aws eks create-cluster \
  --name landopsis-prod \
  --version 1.27 \
  --role-arn arn:aws:iam::ACCOUNT_ID:role/eks-service-role \
  --resources-vpc-config subnetIds=subnet-xxxxx,subnet-yyyyy

# Wait for cluster to be ACTIVE
aws eks describe-cluster --name landopsis-prod --query cluster.status

# Update kubeconfig
aws eks update-kubeconfig --region us-east-1 --name landopsis-prod

# Verify connection
kubectl get nodes
```

### Create Kubernetes Manifests

Create `infra/kubernetes/` directory with the following files:

#### 1. Namespace

```yaml
# infra/kubernetes/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: landopsis
```

#### 2. ConfigMap (non-sensitive config)

```yaml
# infra/kubernetes/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: landopsis-config
  namespace: landopsis
data:
  NODE_ENV: "production"
  DB_HOST: "postgres-service"
  DB_PORT: "5432"
  DB_NAME: "landopsis"
  REDIS_URL: "redis://redis-service:6379"
  RABBITMQ_URL: "amqp://guest:guest@rabbitmq-service:5672"
```

#### 3. Secrets (sensitive data)

```yaml
# infra/kubernetes/secrets.yaml
apiVersion: v1
kind: Secret
metadata:
  name: landopsis-secrets
  namespace: landopsis
type: Opaque
stringData:
  DB_USER: "postgres"
  DB_PASSWORD: "<base64-encoded-password>"
  JWT_SECRET: "<base64-encoded-jwt-secret>"
  ENCRYPTION_KEY: "<base64-encoded-encryption-key>"
  RAZORPAY_KEY_ID: "<razorpay-key>"
  RAZORPAY_KEY_SECRET: "<razorpay-secret>"
  STRIPE_API_KEY: "<stripe-api-key>"
  SENDGRID_API_KEY: "<sendgrid-api-key>"
  TWILIO_ACCOUNT_SID: "<twilio-sid>"
  TWILIO_AUTH_TOKEN: "<twilio-token>"
```

#### 4. PostgreSQL Deployment

```yaml
# infra/kubernetes/postgres.yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: landopsis
spec:
  serviceName: postgres-service
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
      - name: postgres
        image: postgres:15-alpine
        env:
        - name: POSTGRES_DB
          valueFrom:
            configMapKeyRef:
              name: landopsis-config
              key: DB_NAME
        - name: POSTGRES_USER
          valueFrom:
            secretKeyRef:
              name: landopsis-secrets
              key: DB_USER
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: landopsis-secrets
              key: DB_PASSWORD
        ports:
        - containerPort: 5432
        volumeMounts:
        - name: postgres-storage
          mountPath: /var/lib/postgresql/data
        livenessProbe:
          exec:
            command: ["pg_isready", "-U", "postgres"]
          initialDelaySeconds: 30
          periodSeconds: 10
  volumeClaimTemplates:
  - metadata:
      name: postgres-storage
    spec:
      accessModes: ["ReadWriteOnce"]
      resources:
        requests:
          storage: 50Gi
---
apiVersion: v1
kind: Service
metadata:
  name: postgres-service
  namespace: landopsis
spec:
  clusterIP: None
  selector:
    app: postgres
  ports:
  - port: 5432
    targetPort: 5432
```

#### 5. Redis Deployment

```yaml
# infra/kubernetes/redis.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: landopsis
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      containers:
      - name: redis
        image: redis:7-alpine
        ports:
        - containerPort: 6379
        resources:
          requests:
            memory: "256Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          exec:
            command: ["redis-cli", "ping"]
          initialDelaySeconds: 30
          periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: redis-service
  namespace: landopsis
spec:
  selector:
    app: redis
  ports:
  - port: 6379
    targetPort: 6379
```

#### 6. Microservice Deployment (Example: Auth Service)

```yaml
# infra/kubernetes/auth-service.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: auth-service
  namespace: landopsis
spec:
  replicas: 3
  selector:
    matchLabels:
      app: auth-service
  template:
    metadata:
      labels:
        app: auth-service
    spec:
      containers:
      - name: auth-service
        image: landopsis:auth-service
        ports:
        - containerPort: 3001
        env:
        - name: PORT
          value: "3001"
        - name: NODE_ENV
          valueFrom:
            configMapKeyRef:
              name: landopsis-config
              key: NODE_ENV
        - name: DB_HOST
          valueFrom:
            configMapKeyRef:
              name: landopsis-config
              key: DB_HOST
        - name: DB_USER
          valueFrom:
            secretKeyRef:
              name: landopsis-secrets
              key: DB_USER
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: landopsis-secrets
              key: DB_PASSWORD
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: landopsis-secrets
              key: JWT_SECRET
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 10
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: auth-service
  namespace: landopsis
spec:
  selector:
    app: auth-service
  ports:
  - port: 3001
    targetPort: 3001
  type: ClusterIP
```

#### 7. API Gateway (Kong)

```yaml
# infra/kubernetes/kong.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: kong-config
  namespace: landopsis
data:
  kong.conf: |
    database = postgres
    pg_host = postgres-service
    pg_user = kong
    pg_password = kong
    proxy_listen = 0.0.0.0:8000
    admin_listen = 0.0.0.0:8001
    log_level = info
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kong
  namespace: landopsis
spec:
  replicas: 2
  selector:
    matchLabels:
      app: kong
  template:
    metadata:
      labels:
        app: kong
    spec:
      containers:
      - name: kong
        image: kong:3.3
        ports:
        - containerPort: 8000
          name: proxy
        - containerPort: 8001
          name: admin
        env:
        - name: KONG_DATABASE
          value: "postgres"
        - name: KONG_PG_HOST
          value: "postgres-service"
        - name: KONG_PG_USER
          value: "kong"
        - name: KONG_PG_PASSWORD
          valueFrom:
            secretKeyRef:
              name: landopsis-secrets
              key: KONG_PG_PASSWORD
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
---
apiVersion: v1
kind: Service
metadata:
  name: kong-gateway
  namespace: landopsis
spec:
  type: LoadBalancer
  selector:
    app: kong
  ports:
  - port: 80
    targetPort: 8000
    name: proxy
  - port: 8001
    targetPort: 8001
    name: admin
```

#### 8. Ingress

```yaml
# infra/kubernetes/ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: landopsis-ingress
  namespace: landopsis
  annotations:
    kubernetes.io/ingress.class: alb
    alb.ingress.kubernetes.io/scheme: internet-facing
    alb.ingress.kubernetes.io/target-type: ip
spec:
  rules:
  - host: api.landopsis.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: kong-gateway
            port:
              number: 80
  - host: auth.landopsis.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: auth-service
            port:
              number: 3001
```

### Deploy to Kubernetes

```bash
# Create namespace
kubectl apply -f infra/kubernetes/namespace.yaml

# Create configmaps and secrets
kubectl apply -f infra/kubernetes/configmap.yaml
kubectl apply -f infra/kubernetes/secrets.yaml

# Deploy infrastructure (postgres, redis)
kubectl apply -f infra/kubernetes/postgres.yaml
kubectl apply -f infra/kubernetes/redis.yaml

# Wait for postgres and redis to be ready
kubectl wait --for=condition=ready pod -l app=postgres -n landopsis --timeout=300s
kubectl wait --for=condition=ready pod -l app=redis -n landopsis --timeout=300s

# Deploy microservices
kubectl apply -f infra/kubernetes/auth-service.yaml
# ... repeat for all 9 services

# Deploy API Gateway
kubectl apply -f infra/kubernetes/kong.yaml

# Deploy Ingress
kubectl apply -f infra/kubernetes/ingress.yaml

# Verify deployments
kubectl get deployments -n landopsis
kubectl get services -n landopsis
kubectl get ingress -n landopsis
```

### Monitor Deployments

```bash
# Check pod status
kubectl get pods -n landopsis
kubectl describe pod <pod-name> -n landopsis

# View logs
kubectl logs -f deployment/auth-service -n landopsis

# Check service status
kubectl get svc -n landopsis

# Scale a service
kubectl scale deployment auth-service --replicas=5 -n landopsis

# Watch deployments
kubectl rollout status deployment/auth-service -n landopsis
```

---

## 3. CI/CD Pipeline (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Kubernetes

on:
  push:
    branches:
      - main
  workflow_dispatch:

env:
  REGISTRY: ghcr.io
  CLUSTER_NAME: landopsis-prod
  AWS_REGION: us-east-1

jobs:
  build-and-push:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2
      
      - name: Log in to Container Registry
        uses: docker/login-action@v2
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Build and push Docker images
        run: |
          docker build -f infra/docker/Dockerfile -t ${{ env.REGISTRY }}/landopsis/auth-service:${{ github.sha }} services/auth-service
          docker push ${{ env.REGISTRY }}/landopsis/auth-service:${{ github.sha }}
          # Repeat for all 9 services
  
  deploy:
    needs: build-and-push
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ env.AWS_REGION }}
      
      - name: Update kubeconfig
        run: |
          aws eks update-kubeconfig --region ${{ env.AWS_REGION }} --name ${{ env.CLUSTER_NAME }}
      
      - name: Deploy to Kubernetes
        run: |
          kubectl set image deployment/auth-service auth-service=${{ env.REGISTRY }}/landopsis/auth-service:${{ github.sha }} -n landopsis
          # Repeat for all services
          kubectl rollout status deployment/auth-service -n landopsis
```

---

## 4. Monitoring & Logging

### CloudWatch (AWS)

```bash
# View logs
aws logs tail /aws/eks/landopsis-prod --follow

# Create log group
aws logs create-log-group --log-group-name /landopsis/app
```

### Prometheus & Grafana

```yaml
# infra/kubernetes/prometheus.yaml
apiVersion: v1
kind: Service
metadata:
  name: prometheus
  namespace: landopsis
spec:
  selector:
    app: prometheus
  ports:
  - port: 9090
    targetPort: 9090
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: prometheus
  namespace: landopsis
spec:
  replicas: 1
  selector:
    matchLabels:
      app: prometheus
  template:
    metadata:
      labels:
        app: prometheus
    spec:
      containers:
      - name: prometheus
        image: prom/prometheus:latest
        ports:
        - containerPort: 9090
        volumeMounts:
        - name: config
          mountPath: /etc/prometheus
      volumes:
      - name: config
        configMap:
          name: prometheus-config
```

### Health Checks

All services expose `/health` endpoint:

```bash
curl http://localhost:3001/health
```

Response:
```json
{
  "status": "ok",
  "service": "auth-service",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

---

## 5. Security Best Practices

### Secrets Management

```bash
# Use AWS Secrets Manager
aws secretsmanager create-secret --name landopsis/db-password --secret-string "password"

# Reference in Kubernetes
valueFrom:
  secretKeyRef:
    name: landopsis-secrets
    key: DB_PASSWORD
```

### Network Security

```yaml
# infra/kubernetes/network-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: deny-all
  namespace: landopsis
spec:
  podSelector: {}
  policyTypes:
  - Ingress
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-services
  namespace: landopsis
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector: {}
```

### SSL/TLS

```bash
# Create certificate
kubectl create secret tls tls-secret --cert=cert.pem --key=key.pem -n landopsis

# Use in ingress
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: landopsis-ingress-tls
spec:
  tls:
  - hosts:
    - api.landopsis.com
    secretName: tls-secret
```

---

## 6. Rollback & Updates

### Zero-downtime Deployment

```bash
# Update image
kubectl set image deployment/auth-service auth-service=landopsis:auth-service:v2 -n landopsis

# Wait for rollout
kubectl rollout status deployment/auth-service -n landopsis

# Check history
kubectl rollout history deployment/auth-service -n landopsis

# Rollback if needed
kubectl rollout undo deployment/auth-service -n landopsis
```

---

## 7. Backup & Disaster Recovery

### Database Backup

```bash
# Create backup
kubectl exec -it postgres-0 -n landopsis -- pg_dump -U postgres landopsis > backup.sql

# Restore from backup
kubectl exec -it postgres-0 -n landopsis -- psql -U postgres landopsis < backup.sql

# Automated backups with AWS RDS
aws rds create-db-snapshot --db-instance-identifier landopsis-prod --db-snapshot-identifier landopsis-backup-$(date +%Y%m%d)
```

---

## Troubleshooting

### Pod Crash Loop

```bash
# Check logs
kubectl logs <pod-name> -n landopsis --previous

# Check events
kubectl describe pod <pod-name> -n landopsis

# Common causes:
# - Database not accessible
# - Missing environment variables
# - OOM (out of memory) - increase resource limits
```

### Service Communication Issues

```bash
# Test service DNS
kubectl exec -it <pod> -n landopsis -- nslookup postgres-service

# Test connectivity
kubectl run -it --rm debug --image=busybox --restart=Never -- sh
# Inside pod: nc -zv postgres-service 5432
```

### Persistent Volume Issues

```bash
# Check PVC status
kubectl get pvc -n landopsis

# Check PV status
kubectl get pv
```

---

**Last Updated**: 2024
