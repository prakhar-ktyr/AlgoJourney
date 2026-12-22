---
title: "Container Orchestration with Kubernetes"
---

# Container Orchestration with Kubernetes

In this lesson, you will learn why container orchestration matters, how **Kubernetes (K8s)** — the industry-standard orchestration platform — works under the hood, and how to deploy, scale, and manage containerized applications in production.

---

## Why Container Orchestration?

Running a single container with `docker run` works fine for development. But in production you need to answer harder questions:

| Challenge             | What You Need                           |
| --------------------- | --------------------------------------- |
| A container crashes   | Automatic restart                       |
| Traffic spikes        | Scale from 3 to 20 replicas             |
| Deploy a new version  | Zero-downtime rolling update            |
| Multiple services     | Service discovery and load balancing    |
| Secrets and config    | Centralized configuration management    |
| Resource limits       | CPU/memory allocation per container     |
| Multi-host deployment | Scheduling across a cluster of machines |

**Container orchestration** automates all of this. Kubernetes is the most widely adopted solution.

---

## What Is Kubernetes?

**Kubernetes** (Greek for "helmsman") is an open-source container orchestration platform originally designed by Google, now maintained by the Cloud Native Computing Foundation (CNCF).

### Key Features

- **Self-healing:** Restarts failed containers automatically
- **Horizontal scaling:** Add or remove replicas based on load
- **Rolling updates:** Deploy new versions with zero downtime
- **Service discovery:** Built-in DNS for container communication
- **Storage orchestration:** Mount cloud volumes automatically
- **Secret management:** Store and inject sensitive data securely
- **Declarative configuration:** Define desired state in YAML; K8s ensures reality matches

---

## Kubernetes Architecture

A Kubernetes cluster consists of a **Control Plane** (the brain) and one or more **Worker Nodes** (the muscle).

```
┌─────────────────────────────────────────────────────────────┐
│                      CONTROL PLANE                          │
│  ┌────────────┐ ┌──────────┐ ┌───────────┐ ┌────────────┐  │
│  │ API Server │ │  etcd    │ │ Scheduler │ │ Controller │  │
│  │            │ │ (store)  │ │           │ │  Manager   │  │
│  └─────┬──────┘ └──────────┘ └───────────┘ └────────────┘  │
│        │                                                    │
└────────┼────────────────────────────────────────────────────┘
         │
    ┌────▼───────────────────────────────────────────────┐
    │                   WORKER NODES                     │
    │  ┌──────────────────┐   ┌──────────────────┐      │
    │  │   Node 1         │   │   Node 2         │      │
    │  │  ┌─────────────┐ │   │  ┌─────────────┐ │      │
    │  │  │  kubelet    │ │   │  │  kubelet    │ │      │
    │  │  │  kube-proxy │ │   │  │  kube-proxy │ │      │
    │  │  │  Container  │ │   │  │  Container  │ │      │
    │  │  │  Runtime    │ │   │  │  Runtime    │ │      │
    │  │  ├─────────────┤ │   │  ├─────────────┤ │      │
    │  │  │ Pod │ Pod   │ │   │  │ Pod │ Pod   │ │      │
    │  │  └─────────────┘ │   │  └─────────────┘ │      │
    │  └──────────────────┘   └──────────────────┘      │
    └────────────────────────────────────────────────────┘
```

### Control Plane Components

| Component                                          | Role                                                                                                                             |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **API Server** (`kube-apiserver`)                  | Front door to Kubernetes. All commands go through it. RESTful API.                                                               |
| **etcd**                                           | Distributed key-value store. Holds the entire cluster state. The "source of truth."                                              |
| **Scheduler** (`kube-scheduler`)                   | Decides which node should run a new pod based on resources, constraints, and affinity rules.                                     |
| **Controller Manager** (`kube-controller-manager`) | Runs controller loops: Deployment controller, ReplicaSet controller, Node controller, etc. Ensures desired state = actual state. |

### Worker Node Components

| Component             | Role                                                                             |
| --------------------- | -------------------------------------------------------------------------------- |
| **kubelet**           | Agent on each node. Ensures containers in pods are running and healthy.          |
| **kube-proxy**        | Maintains network rules. Handles service-level load balancing on each node.      |
| **Container Runtime** | Software that runs containers (containerd, CRI-O). Docker was used historically. |

### How It Works Together

1. You submit a deployment to the **API Server** (via `kubectl`)
2. The **API Server** validates it and stores it in **etcd**
3. The **Controller Manager** notices the new deployment and creates its pods
4. The **Scheduler** picks the best node for each pod
5. The **kubelet** on that node pulls the image and starts the container
6. **kube-proxy** routes traffic to the pods

If a pod fails later, the controllers create a new one, so the actual state keeps matching the desired state.

---

## Core Kubernetes Concepts

### Pods

A **Pod** is the smallest deployable unit in Kubernetes. It wraps one or more containers that share networking and storage.

```yaml
# pod.yaml
apiVersion: v1
kind: Pod
metadata:
  name: my-app
  labels:
    app: web
spec:
  containers:
    - name: web
      image: nginx:1.25
      ports:
        - containerPort: 80
```

> **Note:** You rarely create Pods directly. Instead, you use **Deployments** which manage Pods for you.

### Deployments

A **Deployment** manages a set of identical Pods, handles rolling updates, and maintains the desired replica count.

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-app
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: my-app:2.0
          ports:
            - containerPort: 3000
          resources:
            requests:
              cpu: "100m"
              memory: "128Mi"
            limits:
              cpu: "500m"
              memory: "256Mi"
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 10
            periodSeconds: 15
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 10
```

### Services

A **Service** provides a stable network endpoint to access a set of Pods. Pods are ephemeral — Services are permanent.

```yaml
# service.yaml
apiVersion: v1
kind: Service
metadata:
  name: web-service
spec:
  selector:
    app: web
  type: ClusterIP
  ports:
    - port: 80
      targetPort: 3000
```

#### Service Types

| Type             | Description                                | Access                |
| ---------------- | ------------------------------------------ | --------------------- |
| **ClusterIP**    | Internal-only (default)                    | Within the cluster    |
| **NodePort**     | Exposes on each node's IP at a static port | `<NodeIP>:<NodePort>` |
| **LoadBalancer** | Provisions a cloud load balancer           | External internet     |
| **ExternalName** | Maps to a DNS name                         | DNS alias             |

### Namespaces

**Namespaces** provide logical isolation within a cluster — think of them as virtual sub-clusters.

```bash
# List namespaces
kubectl get namespaces

# Create a namespace
kubectl create namespace staging

# Deploy to a specific namespace
kubectl apply -f deployment.yaml -n staging
```

Common namespaces:

| Namespace     | Purpose                                         |
| ------------- | ----------------------------------------------- |
| `default`     | Where resources go if no namespace is specified |
| `kube-system` | Kubernetes system components                    |
| `kube-public` | Publicly accessible data                        |

### ConfigMaps

Store **non-sensitive** configuration as key-value pairs.

```yaml
# configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  DATABASE_HOST: "db.example.com"
  LOG_LEVEL: "info"
  MAX_CONNECTIONS: "100"
```

Use in a Pod:

```yaml
spec:
  containers:
    - name: web
      image: my-app:1.0
      envFrom:
        - configMapRef:
            name: app-config
```

### Secrets

Store **sensitive** data (passwords, API keys, certificates) encoded in base64.

```yaml
# secret.yaml
apiVersion: v1
kind: Secret
metadata:
  name: db-credentials
type: Opaque
data:
  username: YWRtaW4= # base64 of "admin"
  password: cEBzc3cwcmQ= # base64 of "p@ssw0rd"
```

Or create it from the command line, which does the encoding for you:

```bash
kubectl create secret generic db-credentials \
  --from-literal=username=admin \
  --from-literal=password='p@ssw0rd'
```

> **Warning:** Base64 is encoding, not encryption. Use tools like **Sealed Secrets** or **External Secrets Operator** for production secret management.

Use in a Pod:

```yaml
spec:
  containers:
    - name: web
      image: my-app:1.0
      env:
        - name: DB_USERNAME
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: username
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: password
```

---

## YAML Manifest Structure

Every Kubernetes resource follows this structure:

```yaml
apiVersion: <API version> # v1, apps/v1, networking.k8s.io/v1
kind: <Resource type> # Pod, Deployment, Service, etc.
metadata:
  name: <resource name> # Unique within namespace
  namespace: <namespace> # Optional (default: "default")
  labels: # Key-value pairs for selection
    app: my-app
    env: production
spec: # Desired state (varies by resource)
  ...
```

### Complete Example: Deploy a Web App

```yaml
# 1. Namespace
apiVersion: v1
kind: Namespace
metadata:
  name: my-project
---
# 2. ConfigMap
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
  namespace: my-project
data:
  PORT: "3000"
---
# 3. Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-server
  namespace: my-project
spec:
  replicas: 2
  selector:
    matchLabels:
      app: api
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
        - name: api
          image: my-api:1.0
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef:
                name: app-config
---
# 4. Service
apiVersion: v1
kind: Service
metadata:
  name: api-service
  namespace: my-project
spec:
  selector:
    app: api
  type: LoadBalancer
  ports:
    - port: 80
      targetPort: 3000
```

---

## Managed Kubernetes Services

Running your own control plane is complex. Managed services handle it for you:

| Service        | Provider  | Key Benefits                                      |
| -------------- | --------- | ------------------------------------------------- |
| **Amazon EKS** | AWS       | Deep AWS integration, Fargate for serverless pods |
| **Azure AKS**  | Microsoft | Free control plane, Azure AD integration          |
| **Google GKE** | Google    | Autopilot mode, originated from Borg              |

### Comparison

| Feature            | EKS                | AKS              | GKE                                     |
| ------------------ | ------------------ | ---------------- | --------------------------------------- |
| Control plane cost | $0.10/hr (~$73/mo) | Free             | $0.10/hr (free tier covers one cluster) |
| Default CNI        | AWS VPC CNI        | Azure CNI        | Calico / GKE Dataplane                  |
| Serverless pods    | Fargate            | Virtual Nodes    | GKE Autopilot                           |
| Max nodes/cluster  | 5,000              | 5,000            | 15,000                                  |
| Best for           | AWS-heavy shops    | Azure/.NET shops | K8s-native teams                        |

---

## Essential kubectl Commands

`kubectl` is the CLI for interacting with Kubernetes.

### Cluster Information

```bash
# View cluster info
kubectl cluster-info

# View nodes
kubectl get nodes

# View all resources in a namespace
kubectl get all -n my-project
```

### Working with Resources

```bash
# Apply a manifest
kubectl apply -f deployment.yaml

# Get resources
kubectl get pods
kubectl get deployments
kubectl get services

# Describe a resource (detailed info + events)
kubectl describe pod my-app-abc123

# View logs
kubectl logs my-app-abc123
kubectl logs -f my-app-abc123          # follow (stream)
kubectl logs my-app-abc123 -c sidecar  # specific container

# Execute a command in a pod
kubectl exec -it my-app-abc123 -- /bin/sh

# Delete resources
kubectl delete -f deployment.yaml
kubectl delete pod my-app-abc123
```

### Debugging

```bash
# View events (great for troubleshooting)
kubectl get events --sort-by='.lastTimestamp'

# Check why a pod isn't starting
kubectl describe pod <pod-name>

# Get YAML of a running resource
kubectl get deployment web-app -o yaml

# Port-forward for local debugging
kubectl port-forward pod/my-app-abc123 8080:3000
# Now visit http://localhost:8080
```

---

## Scaling

### Horizontal Pod Autoscaler (HPA)

Automatically scales the number of pods based on CPU/memory usage or custom metrics.

```yaml
# hpa.yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: web-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web-app
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
```

```bash
# Quick HPA via CLI
kubectl autoscale deployment web-app \
  --min=2 --max=10 --cpu-percent=70

# Check HPA status
kubectl get hpa
```

### Vertical Pod Autoscaler (VPA)

Automatically adjusts **resource requests and limits** (CPU/memory) for pods.

```yaml
apiVersion: autoscaling.k8s.io/v1
kind: VerticalPodAutoscaler
metadata:
  name: web-vpa
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: web-app
  updatePolicy:
    updateMode: "Auto"
```

| Autoscaler             | Scales                           | When to Use                                    |
| ---------------------- | -------------------------------- | ---------------------------------------------- |
| **HPA**                | Number of pods (horizontal)      | Stateless apps with variable traffic           |
| **VPA**                | Pod resource requests (vertical) | Apps where right-sizing resources is important |
| **Cluster Autoscaler** | Number of nodes                  | When you need more/fewer VMs in your cluster   |

> **Warning:** Don't use HPA and VPA together on the same metric (e.g., both targeting CPU). They will conflict.

---

## Helm Charts

**Helm** is the package manager for Kubernetes — like `npm` for K8s.

### Key Concepts

| Concept        | Description                        |
| -------------- | ---------------------------------- |
| **Chart**      | A package of K8s YAML templates    |
| **Release**    | An installed instance of a chart   |
| **Repository** | A collection of charts             |
| **Values**     | Configuration to customize a chart |

### Chart Structure

```
my-chart/
├── Chart.yaml          # Chart metadata
├── values.yaml         # Default configuration values
├── templates/
│   ├── deployment.yaml # Deployment template
│   ├── service.yaml    # Service template
│   ├── configmap.yaml  # ConfigMap template
│   ├── _helpers.tpl    # Template helpers
│   └── NOTES.txt       # Post-install notes
└── charts/             # Dependencies
```

### Using Helm

```bash
# Add a chart repository
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update

# Search for charts
helm search repo nginx

# Install a chart
helm install my-nginx bitnami/nginx

# Install with custom values
helm install my-nginx bitnami/nginx \
  --set replicaCount=3 \
  --set service.type=LoadBalancer

# Install with a values file
helm install my-nginx bitnami/nginx -f my-values.yaml

# List releases
helm list

# Upgrade a release
helm upgrade my-nginx bitnami/nginx --set replicaCount=5

# Rollback
helm rollback my-nginx 1

# Uninstall
helm uninstall my-nginx
```

### Example `values.yaml`

```yaml
replicaCount: 3

image:
  repository: my-app
  tag: "2.0"

service:
  type: LoadBalancer
  port: 80

resources:
  requests:
    cpu: 100m
    memory: 128Mi
  limits:
    cpu: 500m
    memory: 256Mi

autoscaling:
  enabled: true
  minReplicas: 2
  maxReplicas: 10
```

---

## Service Mesh Introduction

A **service mesh** adds a dedicated infrastructure layer for service-to-service communication.

### What It Provides

- **Mutual TLS (mTLS):** Encrypt all traffic between services automatically
- **Traffic management:** Canary deployments, A/B testing, retries, timeouts
- **Observability:** Distributed tracing, metrics, access logs
- **Policy enforcement:** Rate limiting, access control

### Istio — The Most Popular Service Mesh

```
┌──────────────────────────────────────────┐
│              Data Plane                   │
│  ┌────────────────┐  ┌────────────────┐  │
│  │  Pod A         │  │  Pod B         │  │
│  │ ┌────┐ ┌─────┐│  │ ┌────┐ ┌─────┐│  │
│  │ │App │ │Envoy││──│►│App │ │Envoy││  │
│  │ └────┘ │Proxy││  │ └────┘ │Proxy││  │
│  │        └─────┘│  │        └─────┘│  │
│  └────────────────┘  └────────────────┘  │
│              ▲                ▲           │
│              └────────┬───────┘           │
│                       │                   │
│              ┌────────▼────────┐          │
│              │  Control Plane  │          │
│              │  (istiod)       │          │
│              └─────────────────┘          │
└──────────────────────────────────────────┘
```

### Example: Traffic Splitting (Canary)

```yaml
# Route 90% to v1, 10% to v2
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: my-app
spec:
  hosts:
    - my-app
  http:
    - route:
        - destination:
            host: my-app
            subset: v1
          weight: 90
        - destination:
            host: my-app
            subset: v2
          weight: 10
```

The subsets `v1` and `v2` are defined in a `DestinationRule`, which maps each of them to the pods with that version label.

> **When to use a service mesh:** Large-scale microservices (20+ services) with complex communication patterns. For smaller systems, K8s built-in networking is usually sufficient.

---

## Hands-On Exercise

### Task: Deploy a Scalable App on Kubernetes

Assuming you have `kubectl` configured (try [minikube](https://minikube.sigs.k8s.io/) for local setup):

1. **Create the deployment:**

```bash
kubectl create deployment hello-k8s \
  --image=nginx:1.25 \
  --replicas=3
```

2. **Expose it as a service:**

```bash
kubectl expose deployment hello-k8s \
  --port=80 --type=NodePort
```

3. **Verify:**

```bash
kubectl get pods
kubectl get services
```

4. **Scale up:**

```bash
kubectl scale deployment hello-k8s --replicas=5
kubectl get pods -w   # watch pods come up
```

5. **Rolling update:**

```bash
kubectl set image deployment/hello-k8s \
  nginx=nginx:1.26
kubectl rollout status deployment/hello-k8s
```

6. **Rollback:**

```bash
kubectl rollout undo deployment/hello-k8s
```

7. **Clean up:**

```bash
kubectl delete deployment hello-k8s
kubectl delete service hello-k8s
```

---

## Exercises

### Exercise 1: Create a Deployment

Write a Kubernetes Deployment manifest for a Node.js application with:

- 3 replicas
- Image: `node-api:v1.0`
- Container port: 3000
- CPU request: 100m, limit: 500m
- A readiness probe on `/health`

:::details Solution

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: node-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: node-api
  template:
    metadata:
      labels:
        app: node-api
    spec:
      containers:
        - name: api
          image: node-api:v1.0
          ports:
            - containerPort: 3000
          resources:
            requests:
              cpu: "100m"
            limits:
              cpu: "500m"
          readinessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 10
```

:::

### Exercise 2: Expose with a Service

Create a LoadBalancer Service that routes external traffic on port 80 to the pods from Exercise 1 on port 3000.

:::details Solution

```yaml
apiVersion: v1
kind: Service
metadata:
  name: node-api-service
spec:
  selector:
    app: node-api
  type: LoadBalancer
  ports:
    - port: 80
      targetPort: 3000
      protocol: TCP
```

:::

### Exercise 3: ConfigMap and Secret

Create a ConfigMap with `LOG_LEVEL=debug` and a Secret with `API_KEY=supersecret123`. Then modify the deployment to inject both as environment variables.

:::details Solution

```bash
kubectl create configmap app-config --from-literal=LOG_LEVEL=debug
kubectl create secret generic app-secret --from-literal=API_KEY=supersecret123
```

Add to deployment container spec:

```yaml
env:
  - name: LOG_LEVEL
    valueFrom:
      configMapKeyRef:
        name: app-config
        key: LOG_LEVEL
  - name: API_KEY
    valueFrom:
      secretKeyRef:
        name: app-secret
        key: API_KEY
```

:::

---

## Quick Reference

### kubectl Cheat Sheet

```bash
kubectl get <resource>              # List resources
kubectl describe <resource> <name>  # Details + events
kubectl apply -f <file>             # Create/update
kubectl delete -f <file>            # Delete
kubectl logs <pod>                  # View logs
kubectl exec -it <pod> -- sh       # Shell access
kubectl port-forward <pod> H:C     # Local access
kubectl scale deploy <n> --replicas=X
kubectl rollout status deploy <n>
kubectl rollout undo deploy <n>
```

### Resource Hierarchy

```
Cluster
  └── Namespace
        ├── Deployment
        │     └── ReplicaSet
        │           └── Pod
        │                 └── Container
        ├── Service
        ├── ConfigMap
        ├── Secret
        └── HPA
```

---

## Key Takeaways

| Concept                  | Summary                                                             |
| ------------------------ | ------------------------------------------------------------------- |
| **Kubernetes**           | Open-source container orchestration for production workloads        |
| **Control Plane**        | API Server, etcd, Scheduler, Controller Manager — the cluster brain |
| **Worker Nodes**         | kubelet, kube-proxy, container runtime — where pods actually run    |
| **Pod**                  | Smallest deployable unit; wraps one or more containers              |
| **Deployment**           | Manages replicas, rolling updates, and rollbacks                    |
| **Service**              | Stable network endpoint to reach a set of pods                      |
| **ConfigMaps / Secrets** | Externalize configuration and sensitive data                        |
| **HPA**                  | Auto-scale pods based on CPU/memory/custom metrics                  |
| **Helm**                 | Package manager for Kubernetes (charts, releases, values)           |
| **Service Mesh**         | Infrastructure layer for secure service-to-service communication    |

---

## What's Next?

In the next lesson, you'll learn about **Microservices Architecture** — the application design pattern that makes containers and Kubernetes truly powerful, including communication patterns, design patterns, and observability.
