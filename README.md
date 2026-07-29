# 🚀 Production-Ready CRUD Application on AWS

> A production-inspired deployment of a Dockerized CRUD Application on AWS using **Amazon ECR**, **Amazon EC2 Auto Scaling Group**, **Application Load Balancer**, and **Amazon RDS MySQL**. The application is designed to demonstrate scalability, high availability, and cloud deployment best practices.

---

## 🏗️ Architecture Diagram

The following architecture illustrates the production-inspired deployment of the Dockerized CRUD application on AWS. The application is deployed on Amazon EC2 instances managed by an Auto Scaling Group behind an Application Load Balancer, with Docker images stored in Amazon ECR and application data persisted in Amazon RDS MySQL. Amazon CloudWatch monitors CPU utilization and automatically scales the application when utilization exceeds the configured threshold, ensuring high availability and improved performance.

<p align="center">
  <img src="./images/architecture-diagram_ prod1.png" alt="CRUD Application AWS Architecture" width="100%">
</p>
## 📖 Project Overview

This project demonstrates how to deploy a containerized **Node.js CRUD Application** in a scalable AWS environment.

The application is packaged using **Docker**, stored securely in **Amazon Elastic Container Registry (ECR)**, and deployed on **Amazon EC2 instances** managed by an **Auto Scaling Group (ASG)**. Traffic is distributed through an **Application Load Balancer (ALB)**, while application data is stored in **Amazon RDS MySQL**.

To improve availability, **Amazon CloudWatch** continuously monitors CPU utilization. Whenever CPU usage exceeds **50%**, the Auto Scaling Group automatically launches a new EC2 instance, pulls the latest Docker image from Amazon ECR, and registers the instance with the Application Load Balancer to handle additional traffic.

---

# 🏗 Architecture Flow

```text
                           Internet Users
                                  │
                                  ▼
                    Application Load Balancer (ALB)
                                  │
                ┌─────────────────┴─────────────────┐
                │                                   │
        EC2 Instance (Docker)               EC2 Instance (Docker)
        Availability Zone A                Availability Zone B
                │                                   │
                └──────── Auto Scaling Group ───────┘
                               ▲
                               │
                 CloudWatch Monitoring (CPU > 50%)
                               │
                     Launch New EC2 Instance
                               │
                               ▼
                    Pull Docker Image from ECR

                               │
                               ▼
                     Amazon RDS MySQL Database

Amazon ECR
     │
     └──────────── Stores Docker Images
```

---

# ☁ AWS Services Used

| Service | Purpose |
|----------|----------|
| Amazon EC2 | Hosts Docker containers |
| Docker | Containerizes the CRUD application |
| Amazon ECR | Stores Docker images |
| Application Load Balancer | Distributes incoming traffic |
| Auto Scaling Group | Automatically scales EC2 instances |
| Amazon RDS MySQL | Stores application data |
| Amazon CloudWatch | Monitors CPU utilization and triggers scaling |
| IAM | Secure access to AWS resources |
| VPC | Provides isolated networking |
| Security Groups | Control network traffic |

---

# ⚙ Infrastructure Components

### 🐳 Docker

- Containerizes the Node.js CRUD application.
- Ensures portability across environments.
- Keeps application dependencies consistent.

### 📦 Amazon ECR

- Stores the Docker image in a private repository.
- EC2 instances pull the latest image during deployment or scaling events.

### 🖥 Amazon EC2

- Hosts the Docker container.
- Runs the CRUD application.
- Connects securely to Amazon RDS.

### 📈 Auto Scaling Group

- Maintains the desired number of EC2 instances.
- Automatically launches new instances when CPU utilization exceeds **50%**.
- Replaces unhealthy instances automatically.

### ⚖ Application Load Balancer

- Receives incoming HTTP requests.
- Performs health checks.
- Routes traffic only to healthy EC2 instances.
- Balances requests across multiple Availability Zones.

### 🗄 Amazon RDS MySQL

- Stores CRUD application data.
- Provides managed relational database services.
- Used as the backend database.

### 📊 Amazon CloudWatch

Monitors:

- CPU Utilization
- EC2 Health
- Auto Scaling Events
- ALB Health Checks

When CPU usage exceeds **50%**, CloudWatch triggers the Auto Scaling policy.

---

# 🔄 Deployment Workflow

1. Build the Docker image locally.
2. Push the Docker image to Amazon ECR.
3. Launch EC2 instances through the Auto Scaling Group.
4. EC2 instances pull the Docker image from Amazon ECR.
5. Docker starts the CRUD application.
6. The application connects to Amazon RDS using environment variables.
7. Users access the application through the Application Load Balancer.
8. CloudWatch continuously monitors CPU utilization.
9. If CPU utilization exceeds **50%**, Auto Scaling launches another EC2 instance.
10. The new instance automatically joins the Load Balancer and starts serving requests.

---

# 🔐 Security

- Docker images are stored in a private Amazon ECR repository.
- Amazon RDS is deployed in a private subnet.
- Security Groups restrict communication between resources.
- IAM roles provide secure AWS permissions.
- Database credentials are passed using environment variables instead of hardcoding them.

---

# 🌍 Environment Variables

```bash
DB_HOST=<RDS_ENDPOINT>
DB_USER=<DATABASE_USER>
DB_PASSWORD=<DATABASE_PASSWORD>
DB_NAME=<DATABASE_NAME>
PORT=4000
```

Example:

```bash
docker run -d \
-p 4000:4000 \
-e DB_HOST=<RDS_ENDPOINT> \
-e DB_USER=admin \
-e DB_PASSWORD=******** \
-e DB_NAME=cruddb \
<your-ecr-image>
```

---

# 📈 Auto Scaling Policy

| Metric | Value |
|----------|--------|
| Monitoring Service | Amazon CloudWatch |
| Scaling Trigger | CPU Utilization |
| Threshold | 50% |
| Action | Launch New EC2 Instance |
| Result | Instance joins ALB automatically |

---

# ✨ Key Features

- Dockerized CRUD Application
- Amazon ECR Image Repository
- Amazon EC2 Deployment
- Application Load Balancer
- Auto Scaling Group
- Amazon RDS MySQL
- CloudWatch Monitoring
- Environment Variable Configuration
- High Availability
- Automatic Horizontal Scaling
- Production-Inspired AWS Architecture

---

# 🛠 Tech Stack

- Node.js
- Express.js
- MySQL
- Docker
- Amazon EC2
- Amazon ECR
- Amazon RDS MySQL
- Application Load Balancer
- Auto Scaling Group
- Amazon CloudWatch
- IAM
- VPC
- Security Groups

---

# 🎯 Learning Outcomes

This project helped me gain hands-on experience with:

- Docker containerization
- Amazon ECR image management
- Deploying applications on EC2
- Configuring Application Load Balancers
- Implementing Auto Scaling Groups
- Connecting applications to Amazon RDS MySQL
- Passing runtime configuration using environment variables
- Monitoring infrastructure using Amazon CloudWatch
- Designing scalable and highly available AWS architectures

---

## ⭐ Future Improvements

- HTTPS using AWS Certificate Manager
- Custom domain with Amazon Route 53
- CI/CD using GitHub Actions
- Infrastructure as Code using Terraform
- AWS Secrets Manager for database credentials
- Deployment on Amazon ECS or Amazon EKS
