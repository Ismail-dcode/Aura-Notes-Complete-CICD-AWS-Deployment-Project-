# 🚀 Production-Ready CRUD Application on AWS
### EC2 Auto Scaling | Application Load Balancer | Docker | Amazon ECR | Amazon RDS MySQL | CloudWatch

A highly available and scalable production-style CRUD application deployed on AWS using Docker containers running on Amazon EC2 Auto Scaling Group behind an Application Load Balancer (ALB). The application stores data in Amazon RDS MySQL and automatically scales based on CPU utilization using Amazon CloudWatch.

---

# 📌 Project Architecture

<p align="center"> 
  <img src="./images/architecture-diagram_ prod1.png" alt="CRUD Application AWS Architecture" width="100%"> 
</p>

# 📖 Project Overview

This project demonstrates how a production environment is designed on AWS.

Instead of deploying a single EC2 instance, the application is deployed using an **Auto Scaling Group** that automatically launches or terminates EC2 instances depending on incoming traffic.

Traffic is distributed through an **Application Load Balancer**, ensuring high availability and fault tolerance.

The application itself runs inside Docker containers, and container images are stored in **Amazon ECR**.

Application data is stored in **Amazon RDS MySQL**, allowing all EC2 instances to share the same database.

Amazon CloudWatch continuously monitors CPU utilization and automatically triggers scaling policies.

---

## 🚀 Access the Application

Once the Auto Scaling Group and Application Load Balancer were configured, the application became available through the ALB DNS endpoint. The load balancer automatically distributes incoming requests across healthy EC2 instances.

```text
http://<ALB-DNS-Name>
```

Example:

```text
http://crud-app-alb-123456789.us-east-1.elb.amazonaws.com
```

## 📷 Screenshot – Application via Load Balancer

![Application via ALB](./screenshots/alb-output.png)

> CRUD application successfully accessed through the Application Load Balancer endpoint.

# 🏗️ AWS Services Used

- Amazon EC2
- Auto Scaling Group
- Launch Template
- Application Load Balancer (ALB)
- Amazon RDS MySQL
- Amazon ECR
- Amazon CloudWatch
- IAM
- VPC
- Public & Private Subnets
- Security Groups
- Docker

---

# 🏛️ Architecture Flow

Users
↓
Application Load Balancer
↓
Auto Scaling Group
↓
Multiple EC2 Instances
↓
Docker Container
↓
Amazon RDS MySQL

CloudWatch monitors CPU utilization and automatically increases or decreases the number of EC2 instances.

---

# 🚀 Deployment Steps

---

# Step 1 — Build Docker Image

Clone the repository

```bash
git clone <repository-url>
cd project
```

Build Docker Image

```bash
docker build -t crud-app .
```

Test locally

```bash
docker run -d -p 4000:4000 crud-app
```

---

## 📷 Screenshot 1 – Docker Image Built Successfully

![Docker Build](./images/docker-build.png)

> Shows the Docker image created successfully and the container running locally.
---

# Step 2 — Push Docker Image to Amazon ECR

Authenticate Docker

```bash
aws ecr get-login-password --region us-east-1 \
| docker login --username AWS --password-stdin <account>.dkr.ecr.us-east-1.amazonaws.com
```

Tag Image

```bash
docker tag crud-app:latest <ecr-uri>:latest
```

Push Image

```bash
docker push <ecr-uri>:latest
```

---

## 📷 Screenshot 2 – Amazon ECR Repository

![Amazon ECR](./images/ecr-repository.png)

> Docker image successfully pushed to Amazon Elastic Container Registry (ECR).
---

# Step 3 — Create Amazon RDS MySQL

Create an Amazon RDS MySQL instance.

Configure:

- Database Name
- Username
- Password
- Security Group

Update the application to connect using the RDS endpoint through environment variables.

---

## 📷 Screenshot 3 – Amazon RDS MySQL

![Amazon RDS](./images/rds-instance.png)

> Running Amazon RDS MySQL database instance used by the CRUD application.
---

# Step 4 — Launch EC2 Using Launch Template

Create a Launch Template that includes:

- Amazon Linux
- Docker Installation
- Docker Login
- Pull Image from Amazon ECR
- Run Docker Container
- Environment Variables
- Security Group

User Data automatically performs all deployment steps during instance launch.

---

## 📷 Screenshot 4 – EC2 Launch Template

![Launch Template](./images/launch-template.png)

> Launch Template configured to automatically pull the Docker image from Amazon ECR and start the application.
---

# Step 5 — Create Auto Scaling Group

Create an Auto Scaling Group using the Launch Template.

Configuration:

- Minimum Instances: 2
- Desired Capacity: 2
- Maximum Instances: 4

Deploy instances across multiple Availability Zones.

---

## 📷 Screenshot 5 – Auto Scaling Group

![Auto Scaling Group](./images/auto-scaling-group.png)

> Auto Scaling Group maintaining the desired number of EC2 instances across multiple Availability Zones.
---

# Step 6 — Configure Application Load Balancer

Create an Internet-facing Application Load Balancer.

Configure:

- Listener (HTTP :80)
- Target Group
- Health Check
- Register Auto Scaling Group

The ALB distributes traffic evenly across all running instances.

---

## 📷 Screenshot 6 – Application Load Balancer

![Application Load Balancer](./images/application-load-balancer.png)

> Application Load Balancer distributing incoming traffic across healthy EC2 instances.
---

# Step 7 — Configure CloudWatch Scaling Policy

Create Target Tracking Scaling Policy.

Configuration:

Target CPU Utilization

```
50%
```

When CPU usage exceeds 50%, CloudWatch automatically launches a new EC2 instance.

When CPU usage decreases, Auto Scaling removes unnecessary instances.

---

## 📷 Screenshot 7 – CloudWatch Scaling Policy

![CloudWatch Alarm](./images/cloudwatch-alarm.png)

> CloudWatch Target Tracking policy configured to trigger Auto Scaling when CPU utilization exceeds 50%.
---

# Step 8 — Verify Auto Scaling

Generate CPU load on the running EC2 instance.

Example:

```bash
sudo yum install stress -y

stress --cpu 4 --timeout 300
```

Observe:

- CPU utilization increases
- CloudWatch alarm triggers
- New EC2 instance launches automatically
- ALB begins routing traffic to the new instance


# 📊 High Availability Demonstration

Normal Traffic

```
2 EC2 Instances Running
```

↓

Traffic Spike

```
CPU > 50%
```

↓

CloudWatch Alarm

↓

Auto Scaling Launches New Instance

↓

Application Load Balancer Automatically Routes Traffic

↓

```
3 EC2 Instances Running
```

---

# 📂 Project Features

- Dockerized CRUD Application
- Amazon ECR Image Repository
- Highly Available Infrastructure
- Multi-AZ Deployment
- Auto Scaling
- Load Balancing
- Shared Amazon RDS Database
- Automatic Instance Recovery
- CloudWatch Monitoring
- Production-Style Architecture

---

# 🛠️ Tech Stack

| Component | Technology |
|------------|------------|
| Backend | Node.js |
| Database | MySQL |
| Containerization | Docker |
| Container Registry | Amazon ECR |
| Compute | Amazon EC2 |
| Scaling | Auto Scaling Group |
| Load Balancing | Application Load Balancer |
| Monitoring | Amazon CloudWatch |
| Cloud Platform | AWS |

---

# 📈 Result

This project successfully demonstrates a production-ready cloud deployment where:

- Docker containers are automatically deployed on EC2 instances.
- Images are securely stored in Amazon ECR.
- Application traffic is distributed through an Application Load Balancer.
- Data is stored centrally in Amazon RDS MySQL.
- CloudWatch continuously monitors CPU utilization.
- Auto Scaling automatically launches or terminates EC2 instances based on application load.
- The architecture provides high availability, scalability, and fault tolerance.

---

# 👨‍💻 Author

**Shaikh Ismail Sardar**

Cloud & DevOps Enthusiast

GitHub: https://github.com/Ismail-dcode

Portfolio: https://ismailshaikh.in
